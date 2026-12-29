CREATE OR REPLACE FUNCTION public.receive_claim_app_owner_batch(p_owner uuid,p_send text,p_kind text,p_batch integer,p_total integer,p_rows jsonb) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $fn$
DECLARE s public.claim_app_sends; n integer; r uuid; net text; runs jsonb := '[]'::jsonb; fingerprint text; slot text; fresh integer; local_now timestamp := now() AT TIME ZONE 'Asia/Dhaka';
BEGIN
 IF NOT EXISTS(SELECT 1 FROM public.claim_app_recipients WHERE enabled AND owner_user_id=p_owner) THEN RAISE EXCEPTION 'connection unavailable'; END IF;
 IF length(p_send) NOT BETWEEN 1 AND 120 OR p_kind NOT IN ('whitelisted','notWhitelisted') OR p_total NOT BETWEEN 1 AND 200 OR p_batch NOT BETWEEN 1 AND p_total OR jsonb_typeof(p_rows) <> 'array' OR jsonb_array_length(p_rows) NOT BETWEEN 1 AND 1000 THEN RAISE EXCEPTION 'invalid batch'; END IF;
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
  IF p_kind='whitelisted' THEN
   FOREACH net IN ARRAY ARRAY['celo','xdc'] LOOP
    -- Wallets already queued by an earlier delivery in this same slot are never queued twice.
    CREATE TEMP TABLE IF NOT EXISTS pg_temp.claim_app_fresh(wallet_address text, encrypted_key text) ON COMMIT DROP;
    TRUNCATE pg_temp.claim_app_fresh;
    INSERT INTO pg_temp.claim_app_fresh SELECT k.wallet_address,k.encrypted_key FROM public.claim_app_keys k WHERE k.send_id=s.id AND NOT EXISTS(
      SELECT 1 FROM public.claim_app_sends p JOIN public.claim_app_runs m ON m.send_id=p.id JOIN public.daily_claim_run_items i ON i.run_id=m.run_id AND i.wallet_address=k.wallet_address
      WHERE p.owner_user_id=p_owner AND p.kind=p_kind AND p.delivery_slot=slot AND p.dispatched AND p.id<>s.id AND m.network=net);
    GET DIAGNOSTICS fresh=ROW_COUNT;
    r := NULL;
    IF fresh=0 THEN
     -- Link the repeat delivery to the earliest same-slot run that holds these wallets.
     SELECT m.run_id INTO r FROM public.claim_app_sends p JOIN public.claim_app_runs m ON m.send_id=p.id
      WHERE p.owner_user_id=p_owner AND p.kind=p_kind AND p.delivery_slot=slot AND p.dispatched AND p.id<>s.id AND m.network=net
        AND EXISTS(SELECT 1 FROM public.daily_claim_run_items i JOIN public.claim_app_keys k ON k.send_id=s.id AND k.wallet_address=i.wallet_address WHERE i.run_id=m.run_id)
      ORDER BY p.received_at LIMIT 1;
    END IF;
    IF r IS NULL THEN
     INSERT INTO public.daily_claim_runs(owner_user_id,run_date,network,phase,total) VALUES(p_owner,local_now::date,net,'claiming',fresh) RETURNING id INTO r;
     INSERT INTO public.daily_claim_run_items(run_id,owner_user_id,network,wallet_address,encrypted_key) SELECT r,p_owner,net,wallet_address,encrypted_key FROM pg_temp.claim_app_fresh;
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