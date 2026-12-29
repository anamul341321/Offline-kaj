CREATE TABLE public.claim_app_connection (id boolean PRIMARY KEY DEFAULT true CHECK (id), owner_user_id uuid NOT NULL, enabled boolean NOT NULL DEFAULT true);
GRANT SELECT ON public.claim_app_connection TO authenticated;
GRANT ALL ON public.claim_app_connection TO service_role;
ALTER TABLE public.claim_app_connection ENABLE ROW LEVEL SECURITY;
CREATE POLICY owner_read ON public.claim_app_connection FOR SELECT TO authenticated USING (owner_user_id = auth.uid());
CREATE TABLE public.claim_app_sends (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), owner_user_id uuid NOT NULL, send_id text NOT NULL, kind text NOT NULL CHECK(kind IN ('whitelisted','notWhitelisted')), total_batches integer NOT NULL CHECK(total_batches BETWEEN 1 AND 200), received_at timestamptz NOT NULL DEFAULT now(), dispatched boolean NOT NULL DEFAULT false, UNIQUE(owner_user_id,send_id,kind));
GRANT SELECT ON public.claim_app_sends TO authenticated;
GRANT ALL ON public.claim_app_sends TO service_role;
ALTER TABLE public.claim_app_sends ENABLE ROW LEVEL SECURITY;
CREATE POLICY owner_read ON public.claim_app_sends FOR SELECT TO authenticated USING(owner_user_id = auth.uid());
CREATE TABLE public.claim_app_batches (send_id uuid NOT NULL REFERENCES public.claim_app_sends(id), batch integer NOT NULL CHECK(batch BETWEEN 1 AND 200), received integer NOT NULL DEFAULT 0, PRIMARY KEY(send_id,batch));
GRANT ALL ON public.claim_app_batches TO service_role;
ALTER TABLE public.claim_app_batches ENABLE ROW LEVEL SECURITY;
CREATE TABLE public.claim_app_keys (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), send_id uuid NOT NULL REFERENCES public.claim_app_sends(id), wallet_address text NOT NULL, encrypted_key text, UNIQUE(send_id,wallet_address));
GRANT ALL ON public.claim_app_keys TO service_role;
ALTER TABLE public.claim_app_keys ENABLE ROW LEVEL SECURITY;
CREATE TABLE public.claim_app_runs (send_id uuid NOT NULL REFERENCES public.claim_app_sends(id), network text NOT NULL CHECK(network IN ('celo','xdc')), run_id uuid NOT NULL REFERENCES public.daily_claim_runs(id), PRIMARY KEY(send_id,network));
GRANT ALL ON public.claim_app_runs TO service_role;
ALTER TABLE public.claim_app_runs ENABLE ROW LEVEL SECURITY;
CREATE OR REPLACE FUNCTION public.receive_claim_app_batch(p_owner uuid,p_send text,p_kind text,p_batch integer,p_total integer,p_rows jsonb) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE s public.claim_app_sends; n integer; r uuid; net text; runs jsonb := '[]'::jsonb;
BEGIN
 IF NOT EXISTS(SELECT 1 FROM public.claim_app_connection WHERE id AND enabled AND owner_user_id=p_owner) THEN RAISE EXCEPTION 'connection unavailable'; END IF;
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
END; $$;
REVOKE ALL ON FUNCTION public.receive_claim_app_batch(uuid,text,text,integer,integer,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.receive_claim_app_batch(uuid,text,text,integer,integer,jsonb) TO service_role;
CREATE OR REPLACE FUNCTION public.claim_app_today() RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
SELECT jsonb_build_object('connected',EXISTS(SELECT 1 FROM public.claim_app_connection WHERE owner_user_id=auth.uid() AND enabled),'lists',COALESCE((SELECT jsonb_agg(row_to_json(t)) FROM (SELECT s.kind,sum((SELECT count(*) FROM public.claim_app_keys k WHERE k.send_id=s.id)) AS received FROM public.claim_app_sends s WHERE s.owner_user_id=auth.uid() AND s.received_at >= ((now() AT TIME ZONE 'Asia/Dhaka')::date::timestamp AT TIME ZONE 'Asia/Dhaka') GROUP BY s.kind) t),'[]'::jsonb),'runs',COALESCE((SELECT jsonb_agg(row_to_json(t)) FROM (SELECT r.id,r.network,r.phase,r.total,r.success,r.failed_gas,r.failed_other,r.final_failed,(SELECT count(*) FROM public.daily_claim_run_items i WHERE i.run_id=r.id AND i.final_status='already_claimed') AS already_claimed FROM public.claim_app_sends s JOIN public.claim_app_runs m ON m.send_id=s.id JOIN public.daily_claim_runs r ON r.id=m.run_id WHERE s.owner_user_id=auth.uid() AND r.owner_user_id=auth.uid() AND s.received_at >= ((now() AT TIME ZONE 'Asia/Dhaka')::date::timestamp AT TIME ZONE 'Asia/Dhaka')) t),'[]'::jsonb)); $$;
REVOKE ALL ON FUNCTION public.claim_app_today() FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.claim_app_today() TO authenticated;