ALTER TABLE public.base_eth_items ADD COLUMN end_retry boolean NOT NULL DEFAULT false;
COMMENT ON COLUMN public.base_eth_items.end_retry IS 'true once a failed, never-sent wallet has had its one end-of-batch second try';

CREATE OR REPLACE FUNCTION public.write_base_eth(p_item uuid, p_lease uuid, p_patch jsonb)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$ DECLARE i public.base_eth_items; j public.base_eth_jobs; keep boolean; BEGIN
SELECT b.* INTO j FROM public.base_eth_jobs b JOIN public.base_eth_items q ON q.job_id=b.id WHERE q.id=p_item FOR UPDATE OF b;
SELECT * INTO i FROM public.base_eth_items WHERE id=p_item AND lease_id=p_lease AND lease_until>now() FOR UPDATE;
IF i.id IS NULL THEN RETURN false; END IF;
IF p_patch->>'signed_tx' IS NOT NULL AND i.signed_tx IS NULL AND j.status<>'running' THEN RETURN false; END IF;
IF i.signed_tx IS NOT NULL AND p_patch->>'signed_tx' IS NOT NULL AND i.signed_tx<>p_patch->>'signed_tx' THEN RETURN false; END IF;
-- A wallet that failed before anything was signed keeps its key for one
-- end-of-batch second try (see reserve_base_eth); nothing was sent, so a
-- retry cannot pay twice.
keep:=coalesce(p_patch->>'status'='failed' AND i.signed_tx IS NULL AND p_patch->>'signed_tx' IS NULL AND i.encrypted_key IS NOT NULL AND NOT i.end_retry AND j.status='running',false);
UPDATE public.base_eth_items SET status=coalesce(p_patch->>'status',status),signed_tx=CASE WHEN p_patch ? 'signed_tx' THEN p_patch->>'signed_tx' ELSE signed_tx END,tx_hash=coalesce(p_patch->>'tx_hash',tx_hash),encrypted_key=CASE WHEN keep THEN encrypted_key WHEN p_patch ? 'encrypted_key' THEN p_patch->>'encrypted_key' ELSE encrypted_key END,error_message=CASE WHEN p_patch ? 'error_message' THEN p_patch->>'error_message' ELSE error_message END,available_at=coalesce((p_patch->>'available_at')::timestamptz,available_at),lease_until=CASE WHEN p_patch ? 'lease_until' THEN (p_patch->>'lease_until')::timestamptz ELSE lease_until END WHERE id=i.id; RETURN true; END; $function$;

CREATE OR REPLACE FUNCTION public.reserve_base_eth()
 RETURNS SETOF base_eth_items
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$ DECLARE j public.base_eth_jobs; d record; slots integer; picked_ids uuid[]; new_n integer; BEGIN
PERFORM pg_advisory_xact_lock(84530042);
-- End of batch: every failed wallet that was never sent gets one more try.
FOR d IN SELECT b.id FROM public.base_eth_jobs b WHERE b.status='running' AND NOT EXISTS(SELECT 1 FROM public.base_eth_items a WHERE a.job_id=b.id AND a.status IN ('pending','processing','confirming')) LOOP
 WITH ordered AS (SELECT i.id,row_number() OVER(ORDER BY i.position)-1 AS pos FROM public.base_eth_items i WHERE i.job_id=d.id AND i.status='failed' AND i.encrypted_key IS NOT NULL AND i.signed_tx IS NULL AND NOT i.end_retry
  AND NOT EXISTS(SELECT 1 FROM public.base_eth_items o WHERE o.wallet_address=i.wallet_address AND o.id<>i.id AND o.status IN ('pending','processing','confirming')))
 UPDATE public.base_eth_items i SET status='pending',end_retry=true,attempts=0,error_message='ব্যাচের শেষে আবার চেষ্টা হচ্ছে',lease_id=NULL,lease_until=NULL,available_at=now()+(o.pos/125)*interval '1 minute' FROM ordered o WHERE i.id=o.id;
END LOOP;
WITH fin AS (UPDATE public.base_eth_jobs b SET status=CASE WHEN b.status='stopping' THEN 'stopped' ELSE 'completed' END,finished_at=now() WHERE b.status IN ('running','stopping') AND NOT EXISTS(SELECT 1 FROM public.base_eth_items i WHERE i.job_id=b.id AND i.status IN ('pending','processing','confirming')) RETURNING b.id)
 UPDATE public.base_eth_items i SET encrypted_key=NULL FROM fin WHERE i.job_id=fin.id AND i.encrypted_key IS NOT NULL;
SELECT b.* INTO j FROM public.base_eth_jobs b WHERE b.status IN ('running','stopping') AND EXISTS(SELECT 1 FROM public.base_eth_items i WHERE i.job_id=b.id AND i.available_at<=now() AND (i.lease_until IS NULL OR i.lease_until<=now()) AND ((i.signed_tx IS NOT NULL AND i.status='confirming') OR (b.status='running' AND i.status IN ('pending','processing')) OR (b.status='stopping' AND i.status='processing'))) ORDER BY b.release_minute NULLS FIRST,b.created_at FOR UPDATE SKIP LOCKED LIMIT 1;
IF j.id IS NULL THEN RETURN; END IF;
IF j.release_minute IS DISTINCT FROM date_trunc('minute',now()) THEN UPDATE public.base_eth_jobs SET release_minute=date_trunc('minute',now()),release_count=0 WHERE id=j.id; j.release_count:=0; END IF;
slots:=greatest(0,125-j.release_count);
SELECT array_agg(id) INTO picked_ids FROM (SELECT i.id FROM public.base_eth_items i WHERE i.job_id=j.id AND i.available_at<=now() AND (i.lease_until IS NULL OR i.lease_until<=now()) AND ((i.status='confirming' AND i.signed_tx IS NOT NULL) OR (i.status IN ('pending','processing') AND (j.status='stopping' OR slots>0))) ORDER BY (i.signed_tx IS NULL),i.available_at,i.position FOR UPDATE SKIP LOCKED LIMIT least(2,CASE WHEN slots>0 THEN slots ELSE 2 END)) q;
SELECT count(*) INTO new_n FROM public.base_eth_items WHERE id=ANY(picked_ids) AND signed_tx IS NULL;
UPDATE public.base_eth_jobs SET release_count=release_count+new_n WHERE id=j.id;
-- The worker reads the returned "attempts" two ways: 3 means give up on an
-- unsent wallet, and (value-1) picks its first network node. The real retry
-- budget lives here (40 tries for connection failures); every other try
-- reports 1.
RETURN QUERY WITH u AS (
 UPDATE public.base_eth_items i SET status=CASE WHEN i.signed_tx IS NULL THEN 'processing' ELSE 'confirming' END,lease_id=gen_random_uuid(),lease_until=now()+interval '2 minutes',attempts=i.attempts+1 WHERE i.id=ANY(picked_ids) RETURNING i.*)
 SELECT u.id,u.job_id,u.owner_user_id,u.wallet_address,u.encrypted_key,u.position,u.status,u.signed_tx,u.tx_hash,u.error_message,
  (CASE WHEN u.signed_tx IS NULL AND u.attempts>=40 THEN 3 ELSE 1 END)::integer,
  u.lease_id,u.lease_until,u.available_at,u.created_at,u.end_retry FROM u; END; $function$;

CREATE OR REPLACE FUNCTION public.stop_base_eth(p_job uuid)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$ BEGIN
PERFORM 1 FROM public.base_eth_jobs WHERE id=p_job AND owner_user_id=auth.uid() AND status IN ('uploading','running') FOR UPDATE; IF NOT FOUND THEN RETURN false; END IF;
UPDATE public.base_eth_jobs SET status='stopping' WHERE id=p_job;
UPDATE public.base_eth_items SET status='cancelled',encrypted_key=NULL WHERE job_id=p_job AND signed_tx IS NULL AND (status='pending' OR (status='processing' AND lease_until<now()));
-- Stopping also drops the keys kept for the end-of-batch second try.
UPDATE public.base_eth_items SET encrypted_key=NULL WHERE job_id=p_job AND status='failed' AND encrypted_key IS NOT NULL;
UPDATE public.base_eth_jobs j SET status='stopped',finished_at=now() WHERE j.id=p_job AND NOT EXISTS(SELECT 1 FROM public.base_eth_items i WHERE i.job_id=j.id AND i.status IN ('processing','confirming')); RETURN true; END; $function$;

ALTER TABLE public.gas_load_queue ADD COLUMN retried boolean NOT NULL DEFAULT false;
COMMENT ON COLUMN public.gas_load_queue.retried IS 'true once a failed gas request was queued again';
CREATE OR REPLACE FUNCTION public.mark_gas_retried() RETURNS trigger LANGUAGE plpgsql SET search_path TO 'public' AS $function$ BEGIN
IF OLD.status='failed' AND NEW.status='pending' THEN NEW.retried:=true; END IF; RETURN NEW; END; $function$;
REVOKE EXECUTE ON FUNCTION public.mark_gas_retried() FROM public, anon, authenticated;
CREATE TRIGGER gas_load_queue_retried BEFORE UPDATE OF status ON public.gas_load_queue FOR EACH ROW EXECUTE FUNCTION public.mark_gas_retried();
UPDATE public.gas_load_queue SET retried=true WHERE job_id='beb8b0bd-a723-4925-a098-81d160ada1e6' AND (status IN ('pending','processing') OR processed_at>'2026-12-08 12:30:00+00');