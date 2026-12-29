-- lovable-cron-fallback-reviewed: bounded queue; scheduled only when a batch starts (wake on enqueue) and unscheduled by tick_base_eth once no batch is active; paced transfers need a timer
ALTER TABLE public.gas_load_jobs ALTER COLUMN max_retries SET DEFAULT 3;

CREATE OR REPLACE FUNCTION public.reserve_base_eth()
 RETURNS SETOF public.base_eth_items
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$ DECLARE j public.base_eth_jobs; slots integer; picked_ids uuid[]; new_n integer; BEGIN
PERFORM pg_advisory_xact_lock(84530042);
UPDATE public.base_eth_jobs b SET status=CASE WHEN b.status='stopping' THEN 'stopped' ELSE 'completed' END,finished_at=now() WHERE b.status IN ('running','stopping') AND NOT EXISTS(SELECT 1 FROM public.base_eth_items i WHERE i.job_id=b.id AND i.status IN ('pending','processing','confirming'));
SELECT b.* INTO j FROM public.base_eth_jobs b WHERE b.status IN ('running','stopping') AND EXISTS(SELECT 1 FROM public.base_eth_items i WHERE i.job_id=b.id AND i.available_at<=now() AND (i.lease_until IS NULL OR i.lease_until<=now()) AND ((i.signed_tx IS NOT NULL AND i.status='confirming') OR (b.status='running' AND i.status IN ('pending','processing')) OR (b.status='stopping' AND i.status='processing'))) ORDER BY b.release_minute NULLS FIRST,b.created_at FOR UPDATE SKIP LOCKED LIMIT 1;
IF j.id IS NULL THEN RETURN; END IF;
IF j.release_minute IS DISTINCT FROM date_trunc('minute',now()) THEN UPDATE public.base_eth_jobs SET release_minute=date_trunc('minute',now()),release_count=0 WHERE id=j.id; j.release_count:=0; END IF;
slots:=greatest(0,125-j.release_count);
SELECT array_agg(id) INTO picked_ids FROM (SELECT i.id FROM public.base_eth_items i WHERE i.job_id=j.id AND i.available_at<=now() AND (i.lease_until IS NULL OR i.lease_until<=now()) AND ((i.status='confirming' AND i.signed_tx IS NOT NULL) OR (i.status IN ('pending','processing') AND (j.status='stopping' OR slots>0))) ORDER BY (i.signed_tx IS NULL),i.available_at,i.position FOR UPDATE SKIP LOCKED LIMIT least(6,CASE WHEN slots>0 THEN slots ELSE 6 END)) q;
SELECT count(*) INTO new_n FROM public.base_eth_items WHERE id=ANY(picked_ids) AND signed_tx IS NULL;
UPDATE public.base_eth_jobs SET release_count=release_count+new_n WHERE id=j.id;
-- The worker gives up on an unsent wallet when it is told "try 3". The real
-- retry budget lives here: a network-connection failure gets 12 tries, and the
-- reported value alternates 1/2 so tries are spread over two network nodes.
RETURN QUERY WITH u AS (
 UPDATE public.base_eth_items i SET status=CASE WHEN i.signed_tx IS NULL THEN 'processing' ELSE 'confirming' END,lease_id=gen_random_uuid(),lease_until=now()+interval '2 minutes',attempts=i.attempts+1 WHERE i.id=ANY(picked_ids) RETURNING i.*)
 SELECT u.id,u.job_id,u.owner_user_id,u.wallet_address,u.encrypted_key,u.position,u.status,u.signed_tx,u.tx_hash,u.error_message,
  (CASE WHEN u.signed_tx IS NOT NULL THEN u.attempts WHEN u.attempts>=12 THEN 3 ELSE 1+((u.position+u.attempts)%2) END)::integer,
  u.lease_id,u.lease_until,u.available_at,u.created_at FROM u; END; $function$;

CREATE OR REPLACE FUNCTION public.start_base_eth(p_owner uuid, p_job uuid)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$ DECLARE j public.base_eth_jobs; n integer; BEGIN
SELECT * INTO j FROM public.base_eth_jobs WHERE id=p_job AND owner_user_id=p_owner FOR UPDATE;
IF j.id IS NULL THEN RAISE EXCEPTION 'Unavailable'; END IF; IF j.status='running' THEN RETURN j.total; END IF; IF j.status<>'uploading' THEN RAISE EXCEPTION 'Unavailable'; END IF;
SELECT count(*) INTO n FROM public.base_eth_items WHERE job_id=j.id; IF n NOT BETWEEN 1 AND 100000 THEN RAISE EXCEPTION 'Invalid count'; END IF;
WITH ordered AS (SELECT id,row_number() OVER(ORDER BY position,id)-1 AS pos FROM public.base_eth_items WHERE job_id=j.id) UPDATE public.base_eth_items i SET available_at=now()+(o.pos/125)*interval '1 minute' FROM ordered o WHERE i.id=o.id;
UPDATE public.base_eth_jobs SET status='running',total=n,started_at=now() WHERE id=j.id; RETURN n; END; $function$;

CREATE OR REPLACE FUNCTION public.tick_base_eth()
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'cron', 'net'
AS $function$ DECLARE secret text; n integer; BEGIN
IF NOT EXISTS(SELECT 1 FROM public.base_eth_jobs WHERE status IN ('running','stopping')) THEN PERFORM cron.unschedule(jobid) FROM cron.job WHERE jobname='base-eth-active'; RETURN; END IF;
SELECT token INTO secret FROM public.gd_collection_callback_config WHERE id=true; IF secret IS NULL THEN RETURN; END IF;
FOR n IN 1..7 LOOP PERFORM net.http_post(url:='https://gasless-goodies.lovable.app/api/public/hooks/base-eth',headers:=jsonb_build_object('Content-Type','application/json','x-collection-token',secret),body:='{}'::jsonb,timeout_milliseconds:=55000); END LOOP; END; $function$;

CREATE OR REPLACE FUNCTION public.wake_base_eth() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,cron,net AS $$ BEGIN IF NEW.status='running' AND OLD.status='uploading' THEN PERFORM cron.schedule('base-eth-active','10 seconds',$cmd$ SELECT public.tick_base_eth(); $cmd$); PERFORM public.tick_base_eth(); END IF; RETURN NEW; END; $$;

DO $$ BEGIN IF EXISTS(SELECT 1 FROM public.base_eth_jobs WHERE status IN ('running','stopping')) THEN PERFORM cron.schedule('base-eth-active','10 seconds',$cmd$ SELECT public.tick_base_eth(); $cmd$); END IF; END $$;