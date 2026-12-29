CREATE TABLE public.claim_app_recipients (owner_user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE, enabled boolean NOT NULL DEFAULT true);
GRANT ALL ON public.claim_app_recipients TO service_role;
ALTER TABLE public.claim_app_recipients ENABLE ROW LEVEL SECURITY;
INSERT INTO public.claim_app_recipients(owner_user_id,enabled) SELECT owner_user_id,enabled FROM public.claim_app_connection ON CONFLICT DO NOTHING;
CREATE TABLE public.claim_app_deliveries (send_id text NOT NULL,kind text NOT NULL,owners uuid[] NOT NULL,PRIMARY KEY(send_id,kind));
GRANT ALL ON public.claim_app_deliveries TO service_role;
ALTER TABLE public.claim_app_deliveries ENABLE ROW LEVEL SECURITY;
CREATE OR REPLACE FUNCTION public.receive_claim_app_owner_batch(p_owner uuid,p_send text,p_kind text,p_batch integer,p_total integer,p_rows jsonb) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $fn$
DECLARE s public.claim_app_sends; n integer; r uuid; net text; runs jsonb := '[]'::jsonb;
BEGIN
 IF NOT EXISTS(SELECT 1 FROM public.claim_app_recipients WHERE enabled AND owner_user_id=p_owner) THEN RAISE EXCEPTION 'connection unavailable'; END IF;
 IF length(p_send) NOT BETWEEN 1 AND 120 OR p_kind NOT IN ('whitelisted','notWhitelisted') OR p_total NOT BETWEEN 1 AND 200 OR p_batch NOT BETWEEN 1 AND p_total OR jsonb_typeof(p_rows) <> 'array' OR jsonb_array_length(p_rows) NOT BETWEEN 1 AND 500 THEN RAISE EXCEPTION 'invalid batch'; END IF;
 INSERT INTO public.claim_app_sends(owner_user_id,send_id,kind,total_batches) VALUES(p_owner,p_send,p_kind,p_total) ON CONFLICT(owner_user_id,send_id,kind) DO NOTHING;
 SELECT * INTO s FROM public.claim_app_sends WHERE owner_user_id=p_owner AND send_id=p_send AND kind=p_kind FOR UPDATE;
 IF s.total_batches <> p_total THEN RAISE EXCEPTION 'batch count mismatch'; END IF;
 IF EXISTS(SELECT 1 FROM public.claim_app_batches WHERE send_id=s.id AND batch=p_batch) THEN RETURN jsonb_build_object('received',0,'runs','[]'::jsonb); END IF;
 IF s.dispatched THEN RAISE EXCEPTION 'send closed'; END IF;
 INSERT INTO public.claim_app_keys(send_id,wallet_address,encrypted_key) SELECT s.id,x->>'address',x->>'encrypted' FROM jsonb_array_elements(p_rows) x ON CONFLICT(send_id,wallet_address) DO NOTHING;
 GET DIAGNOSTICS n=ROW_COUNT;
 INSERT INTO public.claim_app_batches(send_id,batch,received) VALUES(s.id,p_batch,n);
 IF (SELECT count(*) FROM public.claim_app_batches WHERE send_id=s.id)=p_total THEN
  IF p_kind='whitelisted' THEN
   FOREACH net IN ARRAY ARRAY['celo','xdc'] LOOP
    INSERT INTO public.daily_claim_runs(owner_user_id,run_date,network,phase,total) SELECT p_owner,(now() AT TIME ZONE 'Asia/Dhaka')::date,net,'claiming',count(*) FROM public.claim_app_keys WHERE send_id=s.id RETURNING id INTO r;
    INSERT INTO public.daily_claim_run_items(run_id,owner_user_id,network,wallet_address,encrypted_key) SELECT r,p_owner,net,wallet_address,encrypted_key FROM public.claim_app_keys WHERE send_id=s.id;
    INSERT INTO public.claim_app_runs(send_id,network,run_id) VALUES(s.id,net,r);
    runs=runs||jsonb_build_array(r);
   END LOOP;
  END IF;
  UPDATE public.claim_app_sends SET dispatched=true WHERE id=s.id;
 END IF;
 RETURN jsonb_build_object('received',n,'runs',runs);
END;$fn$;
REVOKE ALL ON FUNCTION public.receive_claim_app_owner_batch(uuid,text,text,integer,integer,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.receive_claim_app_owner_batch(uuid,text,text,integer,integer,jsonb) TO service_role;
CREATE OR REPLACE FUNCTION public.receive_claim_app_batch(p_owner uuid,p_send text,p_kind text,p_batch integer,p_total integer,p_rows jsonb) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $fn$
DECLARE recipients uuid[]; recipient uuid; result jsonb; runs jsonb := '[]'::jsonb; received integer := 0;
BEGIN
 IF NOT EXISTS(SELECT 1 FROM public.claim_app_recipients WHERE owner_user_id=p_owner AND enabled) THEN RAISE EXCEPTION 'connection unavailable'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(p_send || ':' || p_kind,0));
 INSERT INTO public.claim_app_deliveries(send_id,kind,owners) SELECT p_send,p_kind,array_agg(owner_user_id ORDER BY owner_user_id) FROM public.claim_app_recipients WHERE enabled ON CONFLICT DO NOTHING;
 SELECT owners INTO recipients FROM public.claim_app_deliveries WHERE send_id=p_send AND kind=p_kind;
 FOREACH recipient IN ARRAY recipients LOOP
  IF EXISTS(SELECT 1 FROM public.claim_app_recipients WHERE owner_user_id=recipient AND enabled) THEN
   result := public.receive_claim_app_owner_batch(recipient,p_send,p_kind,p_batch,p_total,p_rows);
   received := greatest(received,(result->>'received')::integer);
   runs := runs || (result->'runs');
  END IF;
 END LOOP;
 RETURN jsonb_build_object('received',received,'runs',runs);
END;$fn$;
REVOKE ALL ON FUNCTION public.receive_claim_app_batch(uuid,text,text,integer,integer,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.receive_claim_app_batch(uuid,text,text,integer,integer,jsonb) TO service_role;
CREATE OR REPLACE FUNCTION public.claim_app_today() RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $fn$
SELECT jsonb_build_object('connected',EXISTS(SELECT 1 FROM public.claim_app_recipients WHERE owner_user_id=auth.uid() AND enabled),'lists',COALESCE((SELECT jsonb_agg(row_to_json(t)) FROM (SELECT s.kind,sum((SELECT count(*) FROM public.claim_app_keys k WHERE k.send_id=s.id)) AS received FROM public.claim_app_sends s WHERE s.owner_user_id=auth.uid() AND s.received_at >= ((now() AT TIME ZONE 'Asia/Dhaka')::date::timestamp AT TIME ZONE 'Asia/Dhaka') GROUP BY s.kind) t),'[]'::jsonb),'runs',COALESCE((SELECT jsonb_agg(row_to_json(t)) FROM (SELECT r.id,r.network,r.phase,r.total,r.success,r.failed_gas,r.failed_other,r.final_failed,(SELECT count(*) FROM public.daily_claim_run_items i WHERE i.run_id=r.id AND i.final_status='already_claimed') AS already_claimed FROM public.claim_app_sends s JOIN public.claim_app_runs m ON m.send_id=s.id JOIN public.daily_claim_runs r ON r.id=m.run_id WHERE s.owner_user_id=auth.uid() AND r.owner_user_id=auth.uid() AND s.received_at >= ((now() AT TIME ZONE 'Asia/Dhaka')::date::timestamp AT TIME ZONE 'Asia/Dhaka')) t),'[]'::jsonb));$fn$;
COMMENT ON TABLE public.claim_app_connection IS 'Deprecated recipient selector; replaced by claim_app_recipients. Retained for deployment compatibility.';