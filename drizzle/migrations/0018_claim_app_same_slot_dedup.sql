ALTER TABLE public.claim_app_sends ADD COLUMN IF NOT EXISTS list_digest text;
ALTER TABLE public.claim_app_sends ADD COLUMN IF NOT EXISTS delivery_slot text;
UPDATE public.claim_app_sends s SET list_digest=(SELECT md5(string_agg(lower(k.wallet_address),',' ORDER BY lower(k.wallet_address))) FROM public.claim_app_keys k WHERE k.send_id=s.id), delivery_slot=to_char((s.received_at AT TIME ZONE 'Asia/Dhaka') - CASE WHEN extract(hour FROM s.received_at AT TIME ZONE 'Asia/Dhaka')<6 THEN interval '1 day' ELSE interval '0 day' END,'YYYY-MM-DD') || ':' || CASE WHEN extract(hour FROM s.received_at AT TIME ZONE 'Asia/Dhaka')<6 THEN '18' WHEN extract(hour FROM s.received_at AT TIME ZONE 'Asia/Dhaka')<16 THEN '06' WHEN extract(hour FROM s.received_at AT TIME ZONE 'Asia/Dhaka')<18 THEN '16' ELSE '18' END WHERE s.dispatched AND s.list_digest IS NULL;
CREATE INDEX IF NOT EXISTS claim_app_sends_list_slot ON public.claim_app_sends(owner_user_id,kind,delivery_slot,list_digest) WHERE dispatched;
CREATE INDEX IF NOT EXISTS daily_claim_items_owner_result_page ON public.daily_claim_run_items(run_id,owner_user_id,final_status,wallet_address,id);
CREATE OR REPLACE FUNCTION public.receive_claim_app_owner_batch(p_owner uuid,p_send text,p_kind text,p_batch integer,p_total integer,p_rows jsonb) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $fn$
DECLARE s public.claim_app_sends; n integer; r uuid; net text; runs jsonb := '[]'::jsonb; fingerprint text; slot text; previous uuid; local_now timestamp := now() AT TIME ZONE 'Asia/Dhaka';
BEGIN
 IF NOT EXISTS(SELECT 1 FROM public.claim_app_recipients WHERE enabled AND owner_user_id=p_owner) THEN RAISE EXCEPTION 'connection unavailable'; END IF;
 IF length(p_send) NOT BETWEEN 1 AND 120 OR p_kind NOT IN ('whitelisted','notWhitelisted') OR p_total NOT BETWEEN 1 AND 200 OR p_batch NOT BETWEEN 1 AND p_total OR jsonb_typeof(p_rows) <> 'array' OR jsonb_array_length(p_rows) NOT BETWEEN 1 AND 500 THEN RAISE EXCEPTION 'invalid batch'; END IF;
 INSERT INTO public.claim_app_sends(owner_user_id,send_id,kind,total_batches) VALUES(p_owner,p_send,p_kind,p_total) ON CONFLICT(owner_user_id,send_id,kind) DO NOTHING;
 SELECT * INTO s FROM public.claim_app_sends WHERE owner_user_id=p_owner AND send_id=p_send AND kind=p_kind FOR UPDATE;
 IF s.total_batches <> p_total THEN RAISE EXCEPTION 'batch count mismatch'; END IF;
 IF EXISTS(SELECT 1 FROM public.claim_app_batches WHERE send_id=s.id AND batch=p_batch) THEN RETURN jsonb_build_object('received',0,'runs','[]'::jsonb); END IF;
 IF s.dispatched THEN RAISE EXCEPTION 'send closed'; END IF;
 INSERT INTO public.claim_app_keys(send_id,wallet_address,encrypted_key) SELECT s.id,lower(x->>'address'),x->>'encrypted' FROM jsonb_array_elements(p_rows) x ON CONFLICT(send_id,wallet_address) DO NOTHING;
 GET DIAGNOSTICS n=ROW_COUNT;
 INSERT INTO public.claim_app_batches(send_id,batch,received) VALUES(s.id,p_batch,n);
 IF (SELECT count(*) FROM public.claim_app_batches WHERE send_id=s.id)=p_total THEN
  SELECT md5(string_agg(wallet_address,',' ORDER BY wallet_address)) INTO fingerprint FROM public.claim_app_keys WHERE send_id=s.id;
  slot := to_char(local_now - CASE WHEN extract(hour FROM local_now)<6 THEN interval '1 day' ELSE interval '0 day' END,'YYYY-MM-DD') || ':' || CASE WHEN extract(hour FROM local_now)<6 THEN '18' WHEN extract(hour FROM local_now)<16 THEN '06' WHEN extract(hour FROM local_now)<18 THEN '16' ELSE '18' END;
  PERFORM pg_advisory_xact_lock(hashtextextended(p_owner::text || ':' || p_kind || ':' || slot,0));
  SELECT id INTO previous FROM public.claim_app_sends WHERE owner_user_id=p_owner AND kind=p_kind AND delivery_slot=slot AND list_digest=fingerprint AND dispatched AND id<>s.id ORDER BY received_at LIMIT 1;
  IF p_kind='whitelisted' THEN
   FOREACH net IN ARRAY ARRAY['celo','xdc'] LOOP
    r := NULL;
    IF previous IS NOT NULL THEN SELECT run_id INTO r FROM public.claim_app_runs WHERE send_id=previous AND network=net; END IF;
    IF r IS NULL THEN
     INSERT INTO public.daily_claim_runs(owner_user_id,run_date,network,phase,total) SELECT p_owner,local_now::date,net,'claiming',count(*) FROM public.claim_app_keys WHERE send_id=s.id RETURNING id INTO r;
     INSERT INTO public.daily_claim_run_items(run_id,owner_user_id,network,wallet_address,encrypted_key) SELECT r,p_owner,net,wallet_address,encrypted_key FROM public.claim_app_keys WHERE send_id=s.id;
     runs=runs||jsonb_build_array(r);
    END IF;
    INSERT INTO public.claim_app_runs(send_id,network,run_id) VALUES(s.id,net,r);
   END LOOP;
  END IF;
  UPDATE public.claim_app_sends SET dispatched=true,list_digest=fingerprint,delivery_slot=slot WHERE id=s.id;
 END IF;
 RETURN jsonb_build_object('received',n,'runs',runs);
END;$fn$;
REVOKE ALL ON FUNCTION public.receive_claim_app_owner_batch(uuid,text,text,integer,integer,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.receive_claim_app_owner_batch(uuid,text,text,integer,integer,jsonb) TO service_role;
CREATE OR REPLACE FUNCTION public.claim_app_today() RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $fn$
SELECT jsonb_build_object('connected',EXISTS(SELECT 1 FROM public.claim_app_recipients WHERE owner_user_id=auth.uid() AND enabled),'lists',COALESCE((SELECT jsonb_agg(row_to_json(t)) FROM (SELECT s.kind,count(DISTINCT k.wallet_address) AS received FROM public.claim_app_sends s JOIN public.claim_app_keys k ON k.send_id=s.id WHERE s.owner_user_id=auth.uid() AND s.received_at >= ((now() AT TIME ZONE 'Asia/Dhaka')::date::timestamp AT TIME ZONE 'Asia/Dhaka') GROUP BY s.kind) t),'[]'::jsonb),'runs',COALESCE((SELECT jsonb_agg(row_to_json(t)) FROM (SELECT DISTINCT ON(r.id) r.id,r.network,r.phase,r.total,r.success,r.failed_gas,r.failed_other,r.final_failed,(SELECT count(*) FROM public.daily_claim_run_items i WHERE i.run_id=r.id AND i.owner_user_id=auth.uid() AND i.final_status='already_claimed') AS already_claimed FROM public.claim_app_sends s JOIN public.claim_app_runs m ON m.send_id=s.id JOIN public.daily_claim_runs r ON r.id=m.run_id WHERE s.owner_user_id=auth.uid() AND r.owner_user_id=auth.uid() AND s.received_at >= ((now() AT TIME ZONE 'Asia/Dhaka')::date::timestamp AT TIME ZONE 'Asia/Dhaka') ORDER BY r.id) t),'[]'::jsonb));$fn$;