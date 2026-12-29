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
-- Two wallets per callback: one wallet needs about 14 outgoing requests and a
-- single callback has a small outgoing-request allowance, so six at once left
-- most of them cut off mid-way.
SELECT array_agg(id) INTO picked_ids FROM (SELECT i.id FROM public.base_eth_items i WHERE i.job_id=j.id AND i.available_at<=now() AND (i.lease_until IS NULL OR i.lease_until<=now()) AND ((i.status='confirming' AND i.signed_tx IS NOT NULL) OR (i.status IN ('pending','processing') AND (j.status='stopping' OR slots>0))) ORDER BY (i.signed_tx IS NULL),i.available_at,i.position FOR UPDATE SKIP LOCKED LIMIT least(2,CASE WHEN slots>0 THEN slots ELSE 2 END)) q;
SELECT count(*) INTO new_n FROM public.base_eth_items WHERE id=ANY(picked_ids) AND signed_tx IS NULL;
UPDATE public.base_eth_jobs SET release_count=release_count+new_n WHERE id=j.id;
-- The worker reads the returned "attempts" two ways: 3 means give up on an
-- unsent wallet, and (value-1) picks the network node. The real retry budget
-- lives here (12 tries for connection failures); every other try reports 2.
RETURN QUERY WITH u AS (
 UPDATE public.base_eth_items i SET status=CASE WHEN i.signed_tx IS NULL THEN 'processing' ELSE 'confirming' END,lease_id=gen_random_uuid(),lease_until=now()+interval '2 minutes',attempts=i.attempts+1 WHERE i.id=ANY(picked_ids) RETURNING i.*)
 SELECT u.id,u.job_id,u.owner_user_id,u.wallet_address,u.encrypted_key,u.position,u.status,u.signed_tx,u.tx_hash,u.error_message,
  (CASE WHEN u.signed_tx IS NULL AND u.attempts>=12 THEN 3 ELSE 2 END)::integer,
  u.lease_id,u.lease_until,u.available_at,u.created_at FROM u; END; $function$;

CREATE OR REPLACE FUNCTION public.tick_base_eth()
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'cron', 'net'
AS $function$ DECLARE secret text; n integer; BEGIN
IF NOT EXISTS(SELECT 1 FROM public.base_eth_jobs WHERE status IN ('running','stopping')) THEN PERFORM cron.unschedule(jobid) FROM cron.job WHERE jobname='base-eth-active'; RETURN; END IF;
SELECT token INTO secret FROM public.gd_collection_callback_config WHERE id=true; IF secret IS NULL THEN RETURN; END IF;
FOR n IN 1..20 LOOP PERFORM net.http_post(url:='https://gasless-goodies.lovable.app/api/public/hooks/base-eth',headers:=jsonb_build_object('Content-Type','application/json','x-collection-token',secret),body:='{}'::jsonb,timeout_milliseconds:=55000); END LOOP; END; $function$;