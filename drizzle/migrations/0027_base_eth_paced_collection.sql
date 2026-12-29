-- lovable-cron-fallback-reviewed: Enqueue wake plus active-only minute pacing/recovery, up to 1440 checks/day; unschedule on drain.
CREATE TABLE public.base_eth_jobs(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),owner_user_id uuid NOT NULL,client_id uuid NOT NULL,receiver text NOT NULL CHECK(receiver ~ '^0x[0-9a-fA-F]{40}$'),amount_wei numeric(78,0) NOT NULL CHECK(amount_wei>0),status text NOT NULL DEFAULT 'uploading' CHECK(status IN ('uploading','running','stopping','stopped','completed')),total integer NOT NULL DEFAULT 0,started_at timestamptz,finished_at timestamptz,created_at timestamptz NOT NULL DEFAULT now(),release_minute timestamptz,release_count integer NOT NULL DEFAULT 0,UNIQUE(owner_user_id,client_id));
GRANT SELECT ON public.base_eth_jobs TO authenticated; GRANT ALL ON public.base_eth_jobs TO service_role;
ALTER TABLE public.base_eth_jobs ENABLE ROW LEVEL SECURITY;
CREATE POLICY base_eth_own_jobs ON public.base_eth_jobs FOR SELECT TO authenticated USING(owner_user_id=auth.uid());
CREATE UNIQUE INDEX base_eth_one_active_owner ON public.base_eth_jobs(owner_user_id) WHERE status IN ('uploading','running','stopping');
CREATE TABLE public.base_eth_items(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),job_id uuid NOT NULL REFERENCES public.base_eth_jobs(id),owner_user_id uuid NOT NULL,wallet_address text NOT NULL CHECK(wallet_address ~ '^0x[0-9a-f]{40}$'),encrypted_key text,position integer NOT NULL,status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','processing','confirming','success','failed','cancelled')),signed_tx text,tx_hash text,error_message text,attempts integer NOT NULL DEFAULT 0,lease_id uuid,lease_until timestamptz,available_at timestamptz NOT NULL DEFAULT now(),created_at timestamptz NOT NULL DEFAULT now(),UNIQUE(job_id,wallet_address),UNIQUE(job_id,position));
GRANT SELECT(id,job_id,owner_user_id,wallet_address,position,status,tx_hash,error_message,created_at) ON public.base_eth_items TO authenticated; GRANT ALL ON public.base_eth_items TO service_role;
ALTER TABLE public.base_eth_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY base_eth_own_items ON public.base_eth_items FOR SELECT TO authenticated USING(owner_user_id=auth.uid());
CREATE UNIQUE INDEX base_eth_one_active_wallet ON public.base_eth_items(wallet_address) WHERE status IN ('pending','processing','confirming');
CREATE INDEX base_eth_due ON public.base_eth_items(job_id,available_at,position) WHERE status IN ('pending','processing','confirming');
CREATE INDEX base_eth_owner_history ON public.base_eth_jobs(owner_user_id,created_at DESC);
CREATE FUNCTION public.append_base_eth(p_owner uuid,p_job uuid,p_rows jsonb) RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE j public.base_eth_jobs; n integer; offset_n integer; BEGIN
SELECT * INTO j FROM public.base_eth_jobs WHERE id=p_job AND owner_user_id=p_owner FOR UPDATE;
IF j.id IS NULL OR j.status<>'uploading' OR jsonb_typeof(p_rows)<>'array' OR jsonb_array_length(p_rows) NOT BETWEEN 1 AND 100 THEN RAISE EXCEPTION 'Invalid upload'; END IF;
SELECT coalesce(max(position)+1,0) INTO offset_n FROM public.base_eth_items WHERE job_id=j.id;
INSERT INTO public.base_eth_items(job_id,owner_user_id,wallet_address,encrypted_key,position) SELECT j.id,p_owner,lower(r->>'address'),r->>'encrypted',offset_n+ord::integer-1 FROM jsonb_array_elements(p_rows) WITH ORDINALITY t(r,ord) WHERE lower(r->>'address')<>lower(j.receiver) ON CONFLICT(job_id,wallet_address) DO NOTHING;
SELECT count(*) INTO n FROM public.base_eth_items WHERE job_id=j.id; IF n>100000 THEN RAISE EXCEPTION 'Too many wallets'; END IF; RETURN n; END; $$;
REVOKE ALL ON FUNCTION public.append_base_eth(uuid,uuid,jsonb) FROM PUBLIC; GRANT EXECUTE ON FUNCTION public.append_base_eth(uuid,uuid,jsonb) TO service_role;
CREATE FUNCTION public.start_base_eth(p_owner uuid,p_job uuid) RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE j public.base_eth_jobs; n integer; BEGIN
SELECT * INTO j FROM public.base_eth_jobs WHERE id=p_job AND owner_user_id=p_owner FOR UPDATE;
IF j.id IS NULL THEN RAISE EXCEPTION 'Unavailable'; END IF; IF j.status='running' THEN RETURN j.total; END IF; IF j.status<>'uploading' THEN RAISE EXCEPTION 'Unavailable'; END IF;
SELECT count(*) INTO n FROM public.base_eth_items WHERE job_id=j.id; IF n NOT BETWEEN 1 AND 100000 THEN RAISE EXCEPTION 'Invalid count'; END IF;
WITH ordered AS (SELECT id,row_number() OVER(ORDER BY position,id)-1 AS pos FROM public.base_eth_items WHERE job_id=j.id) UPDATE public.base_eth_items i SET available_at=now()+(o.pos/42)*interval '1 minute' FROM ordered o WHERE i.id=o.id;
UPDATE public.base_eth_jobs SET status='running',total=n,started_at=now() WHERE id=j.id; RETURN n; END; $$;
REVOKE ALL ON FUNCTION public.start_base_eth(uuid,uuid) FROM PUBLIC; GRANT EXECUTE ON FUNCTION public.start_base_eth(uuid,uuid) TO service_role;
CREATE FUNCTION public.reserve_base_eth() RETURNS SETOF public.base_eth_items LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE j public.base_eth_jobs; slots integer; picked_ids uuid[]; new_n integer; BEGIN
PERFORM pg_advisory_xact_lock(84530042);
UPDATE public.base_eth_jobs b SET status=CASE WHEN b.status='stopping' THEN 'stopped' ELSE 'completed' END,finished_at=now() WHERE b.status IN ('running','stopping') AND NOT EXISTS(SELECT 1 FROM public.base_eth_items i WHERE i.job_id=b.id AND i.status IN ('pending','processing','confirming'));
SELECT b.* INTO j FROM public.base_eth_jobs b WHERE b.status IN ('running','stopping') AND EXISTS(SELECT 1 FROM public.base_eth_items i WHERE i.job_id=b.id AND i.available_at<=now() AND (i.lease_until IS NULL OR i.lease_until<=now()) AND ((i.signed_tx IS NOT NULL AND i.status='confirming') OR (b.status='running' AND i.status IN ('pending','processing')) OR (b.status='stopping' AND i.status='processing'))) ORDER BY b.release_minute NULLS FIRST,b.created_at FOR UPDATE SKIP LOCKED LIMIT 1;
IF j.id IS NULL THEN RETURN; END IF;
IF j.release_minute IS DISTINCT FROM date_trunc('minute',now()) THEN UPDATE public.base_eth_jobs SET release_minute=date_trunc('minute',now()),release_count=0 WHERE id=j.id; j.release_count:=0; END IF;
slots:=greatest(0,42-j.release_count);
SELECT array_agg(id) INTO picked_ids FROM (SELECT i.id FROM public.base_eth_items i WHERE i.job_id=j.id AND i.available_at<=now() AND (i.lease_until IS NULL OR i.lease_until<=now()) AND ((i.status='confirming' AND i.signed_tx IS NOT NULL) OR (i.status IN ('pending','processing') AND (j.status='stopping' OR slots>0))) ORDER BY (i.signed_tx IS NULL),i.available_at,i.position FOR UPDATE SKIP LOCKED LIMIT least(6,CASE WHEN slots>0 THEN slots ELSE 6 END)) q;
SELECT count(*) INTO new_n FROM public.base_eth_items WHERE id=ANY(picked_ids) AND signed_tx IS NULL;
UPDATE public.base_eth_jobs SET release_count=release_count+new_n WHERE id=j.id;
RETURN QUERY UPDATE public.base_eth_items i SET status=CASE WHEN i.signed_tx IS NULL THEN 'processing' ELSE 'confirming' END,lease_id=gen_random_uuid(),lease_until=now()+interval '2 minutes',attempts=i.attempts+1 WHERE i.id=ANY(picked_ids) RETURNING i.*; END; $$;
REVOKE ALL ON FUNCTION public.reserve_base_eth() FROM PUBLIC; GRANT EXECUTE ON FUNCTION public.reserve_base_eth() TO service_role;
CREATE FUNCTION public.write_base_eth(p_item uuid,p_lease uuid,p_patch jsonb) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE i public.base_eth_items; j public.base_eth_jobs; BEGIN
SELECT b.* INTO j FROM public.base_eth_jobs b JOIN public.base_eth_items q ON q.job_id=b.id WHERE q.id=p_item FOR UPDATE OF b;
SELECT * INTO i FROM public.base_eth_items WHERE id=p_item AND lease_id=p_lease AND lease_until>now() FOR UPDATE;
IF i.id IS NULL THEN RETURN false; END IF;
IF p_patch->>'signed_tx' IS NOT NULL AND i.signed_tx IS NULL AND j.status<>'running' THEN RETURN false; END IF;
IF i.signed_tx IS NOT NULL AND p_patch->>'signed_tx' IS NOT NULL AND i.signed_tx<>p_patch->>'signed_tx' THEN RETURN false; END IF;
UPDATE public.base_eth_items SET status=coalesce(p_patch->>'status',status),signed_tx=CASE WHEN p_patch ? 'signed_tx' THEN p_patch->>'signed_tx' ELSE signed_tx END,tx_hash=coalesce(p_patch->>'tx_hash',tx_hash),encrypted_key=CASE WHEN p_patch ? 'encrypted_key' THEN p_patch->>'encrypted_key' ELSE encrypted_key END,error_message=CASE WHEN p_patch ? 'error_message' THEN p_patch->>'error_message' ELSE error_message END,available_at=coalesce((p_patch->>'available_at')::timestamptz,available_at),lease_until=CASE WHEN p_patch ? 'lease_until' THEN (p_patch->>'lease_until')::timestamptz ELSE lease_until END WHERE id=i.id; RETURN true; END; $$;
REVOKE ALL ON FUNCTION public.write_base_eth(uuid,uuid,jsonb) FROM PUBLIC; GRANT EXECUTE ON FUNCTION public.write_base_eth(uuid,uuid,jsonb) TO service_role;
CREATE FUNCTION public.stop_base_eth(p_job uuid) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
PERFORM 1 FROM public.base_eth_jobs WHERE id=p_job AND owner_user_id=auth.uid() AND status IN ('uploading','running') FOR UPDATE; IF NOT FOUND THEN RETURN false; END IF;
UPDATE public.base_eth_jobs SET status='stopping' WHERE id=p_job;
UPDATE public.base_eth_items SET status='cancelled',encrypted_key=NULL WHERE job_id=p_job AND signed_tx IS NULL AND (status='pending' OR (status='processing' AND lease_until<now()));
UPDATE public.base_eth_jobs j SET status='stopped',finished_at=now() WHERE j.id=p_job AND NOT EXISTS(SELECT 1 FROM public.base_eth_items i WHERE i.job_id=j.id AND i.status IN ('processing','confirming')); RETURN true; END; $$;
REVOKE ALL ON FUNCTION public.stop_base_eth(uuid) FROM PUBLIC; GRANT EXECUTE ON FUNCTION public.stop_base_eth(uuid) TO authenticated;
CREATE FUNCTION public.base_eth_summary(p_job uuid) RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$ SELECT jsonb_build_object('total',count(*),'success',count(*) FILTER(WHERE i.status='success'),'failed',count(*) FILTER(WHERE i.status='failed'),'cancelled',count(*) FILTER(WHERE i.status='cancelled'),'pending',count(*) FILTER(WHERE i.status IN ('pending','processing','confirming')),'collectedWei',coalesce(sum(CASE WHEN i.status='success' THEN j.amount_wei ELSE 0 END),0)::text) FROM public.base_eth_items i JOIN public.base_eth_jobs j ON j.id=i.job_id WHERE j.id=p_job AND j.owner_user_id=auth.uid() AND i.owner_user_id=auth.uid(); $$;
REVOKE ALL ON FUNCTION public.base_eth_summary(uuid) FROM PUBLIC; GRANT EXECUTE ON FUNCTION public.base_eth_summary(uuid) TO authenticated;
CREATE FUNCTION public.tick_base_eth() RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,cron,net AS $$ DECLARE secret text; n integer; BEGIN
IF NOT EXISTS(SELECT 1 FROM public.base_eth_jobs WHERE status IN ('running','stopping')) THEN PERFORM cron.unschedule(jobid) FROM cron.job WHERE jobname='base-eth-active'; RETURN; END IF;
SELECT token INTO secret FROM public.gd_collection_callback_config WHERE id=true; IF secret IS NULL THEN RETURN; END IF;
FOR n IN 1..8 LOOP PERFORM net.http_post(url:='https://gasless-goodies.lovable.app/api/public/hooks/base-eth',headers:=jsonb_build_object('Content-Type','application/json','x-collection-token',secret),body:='{}'::jsonb,timeout_milliseconds:=55000); END LOOP; END; $$;
REVOKE ALL ON FUNCTION public.tick_base_eth() FROM PUBLIC; GRANT EXECUTE ON FUNCTION public.tick_base_eth() TO service_role;
CREATE FUNCTION public.wake_base_eth() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,cron,net AS $$ BEGIN IF NEW.status='running' AND OLD.status='uploading' THEN PERFORM cron.schedule('base-eth-active','* * * * *',$cmd$ SELECT public.tick_base_eth(); $cmd$); PERFORM public.tick_base_eth(); END IF; RETURN NEW; END; $$;
REVOKE ALL ON FUNCTION public.wake_base_eth() FROM PUBLIC;
CREATE TRIGGER base_eth_wake AFTER UPDATE OF status ON public.base_eth_jobs FOR EACH ROW EXECUTE FUNCTION public.wake_base_eth();