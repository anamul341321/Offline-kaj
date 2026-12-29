ALTER TABLE public.gd_collection_items ADD COLUMN end_retry boolean NOT NULL DEFAULT false;
COMMENT ON COLUMN public.gd_collection_items.end_retry IS 'true once a failed, never-sent wallet has had its one end-of-batch second try';

-- A wallet that failed before anything was signed keeps its key for one
-- end-of-batch second try; nothing was sent, so a retry cannot pay twice.
CREATE OR REPLACE FUNCTION public.keep_gd_collection_retry_key() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $function$ BEGIN
IF NEW.status='failed' AND OLD.status<>'failed' AND OLD.signed_tx IS NULL AND NEW.signed_tx IS NULL AND OLD.encrypted_key IS NOT NULL AND NEW.encrypted_key IS NULL AND NOT OLD.end_retry
 AND EXISTS(SELECT 1 FROM public.gd_collection_jobs j WHERE j.id=NEW.job_id AND j.status='running') THEN NEW.encrypted_key:=OLD.encrypted_key; END IF;
RETURN NEW; END; $function$;
REVOKE EXECUTE ON FUNCTION public.keep_gd_collection_retry_key() FROM public, anon, authenticated;
CREATE TRIGGER gd_collection_keep_retry_key BEFORE UPDATE OF status ON public.gd_collection_items FOR EACH ROW EXECUTE FUNCTION public.keep_gd_collection_retry_key();

CREATE OR REPLACE FUNCTION public.reserve_gd_collection_items(p_limit integer DEFAULT 6)
 RETURNS SETOF gd_collection_items
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE active_count integer; available_slots integer; selected_owner uuid; owner_slots integer; owner_count integer; d record;
BEGIN
 PERFORM pg_advisory_xact_lock(20042220);
 -- End of batch: every failed wallet that was never sent gets one more try.
 FOR d IN SELECT j.id FROM public.gd_collection_jobs j WHERE j.status='running' AND NOT EXISTS(SELECT 1 FROM public.gd_collection_items i WHERE i.job_id=j.id AND i.status IN ('pending','processing','confirming')) LOOP
  UPDATE public.gd_collection_items SET status='pending',end_retry=true,attempts=0,error_message='ব্যাচের শেষে আবার চেষ্টা হচ্ছে',lease_id=NULL,lease_until=NULL,updated_at=now() WHERE job_id=d.id AND status='failed' AND encrypted_key IS NOT NULL AND signed_tx IS NULL AND NOT end_retry;
 END LOOP;
 WITH fin AS (UPDATE public.gd_collection_jobs j SET status='stopped',finished_at=now() WHERE status='stopping' AND NOT EXISTS(SELECT 1 FROM public.gd_collection_items i WHERE i.job_id=j.id AND i.status IN ('processing','confirming')) RETURNING j.id)
  UPDATE public.gd_collection_items i SET encrypted_key=NULL FROM fin WHERE i.job_id=fin.id AND i.encrypted_key IS NOT NULL;
 WITH fin AS (UPDATE public.gd_collection_jobs j SET status='completed',finished_at=now() WHERE status='running' AND NOT EXISTS(SELECT 1 FROM public.gd_collection_items i WHERE i.job_id=j.id AND i.status IN ('pending','processing','confirming')) RETURNING j.id)
  UPDATE public.gd_collection_items i SET encrypted_key=NULL FROM fin WHERE i.job_id=fin.id AND i.encrypted_key IS NOT NULL;
 SELECT count(*) INTO active_count FROM public.gd_collection_items WHERE status IN ('processing','confirming') AND lease_until>now();
 available_slots := greatest(0,least(greatest(1,least(p_limit,6)),1000-active_count));
 IF available_slots=0 THEN RETURN; END IF;
 SELECT count(DISTINCT j.owner_user_id) INTO owner_count FROM public.gd_collection_jobs j WHERE j.status IN ('running','stopping');
 WITH ready AS (
  SELECT i.owner_user_id,min(i.updated_at) oldest FROM public.gd_collection_items i JOIN public.gd_collection_jobs j ON j.id=i.job_id
  WHERE ((j.status='running' AND i.status IN ('pending','processing','confirming')) OR (j.status='stopping' AND i.status IN ('processing','confirming')))
  AND (i.lease_until IS NULL OR i.lease_until<=now()) GROUP BY i.owner_user_id
 ), active AS (
  SELECT owner_user_id,count(*)::integer busy,max(updated_at) last_reserved FROM public.gd_collection_items
  WHERE status IN ('processing','confirming') AND lease_until>now() GROUP BY owner_user_id
 ) SELECT r.owner_user_id,public.gd_collection_owner_slots(coalesce(a.busy,0),owner_count)
 INTO selected_owner,owner_slots FROM ready r LEFT JOIN active a USING(owner_user_id)
 WHERE public.gd_collection_owner_slots(coalesce(a.busy,0),owner_count)>0
 ORDER BY coalesce(a.busy,0),a.last_reserved NULLS FIRST,r.oldest,r.owner_user_id LIMIT 1;
 IF selected_owner IS NULL THEN RETURN; END IF;
 RETURN QUERY WITH picked AS (
  SELECT i.id FROM public.gd_collection_items i JOIN public.gd_collection_jobs j ON j.id=i.job_id
  WHERE i.owner_user_id=selected_owner AND ((j.status='running' AND i.status IN ('pending','processing','confirming')) OR (j.status='stopping' AND i.status IN ('processing','confirming')))
  AND (i.lease_until IS NULL OR i.lease_until<=now()) ORDER BY i.updated_at,i.id FOR UPDATE OF i SKIP LOCKED LIMIT least(available_slots,owner_slots)
 ) UPDATE public.gd_collection_items i SET status=CASE WHEN i.signed_tx IS NOT NULL THEN 'confirming' ELSE 'processing' END,lease_id=gen_random_uuid(),lease_until=now()+interval '2 minutes',attempts=i.attempts+1,updated_at=now() FROM picked WHERE i.id=picked.id RETURNING i.*;
END;
$function$;

CREATE OR REPLACE FUNCTION public.stop_gd_collection(p_job uuid)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
 UPDATE public.gd_collection_jobs SET status='stopping' WHERE id=p_job AND owner_user_id=auth.uid() AND status IN ('uploading','running');
 IF NOT FOUND THEN RETURN false; END IF;
 UPDATE public.gd_collection_items SET status='cancelled',encrypted_key=NULL,updated_at=now() WHERE job_id=p_job AND status='pending';
 -- Stopping also drops the keys kept for the end-of-batch second try.
 UPDATE public.gd_collection_items SET encrypted_key=NULL WHERE job_id=p_job AND status='failed' AND encrypted_key IS NOT NULL;
 UPDATE public.gd_collection_jobs SET status='stopped',finished_at=now() WHERE id=p_job AND NOT EXISTS(SELECT 1 FROM public.gd_collection_items WHERE job_id=p_job AND status IN ('processing','confirming'));
 RETURN true;
END;
$function$;