ALTER TABLE public.daily_claim_runs ADD COLUMN IF NOT EXISTS paused_at timestamptz;

CREATE TABLE IF NOT EXISTS public.claim_app_settings (
  id boolean PRIMARY KEY DEFAULT true CHECK (id),
  paused boolean NOT NULL DEFAULT false,
  networks text[] NOT NULL DEFAULT ARRAY['celo','xdc'] CHECK (cardinality(networks) > 0 AND networks <@ ARRAY['celo','xdc']),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.claim_app_settings TO service_role;
ALTER TABLE public.claim_app_settings ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.claim_app_current_settings() RETURNS public.claim_app_settings LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $fn$
  SELECT COALESCE((SELECT s FROM public.claim_app_settings s WHERE id), ROW(true,false,ARRAY['celo','xdc'],now())::public.claim_app_settings);
$fn$;
REVOKE ALL ON FUNCTION public.claim_app_current_settings() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.claim_app_current_settings() TO service_role;

-- Applies the GoodApp pause/network setting to every unfinished GoodApp-delivered run.
-- Resumed runs get an old updated_at so the minute scheduler restarts them promptly.
CREATE OR REPLACE FUNCTION public.claim_app_apply_control(p_paused boolean, p_networks text[]) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $fn$
DECLARE cfg public.claim_app_settings; paused_n integer; resumed_n integer;
BEGIN
  INSERT INTO public.claim_app_settings(id,paused,networks,updated_at) VALUES(true,false,ARRAY['celo','xdc'],now()) ON CONFLICT(id) DO NOTHING;
  UPDATE public.claim_app_settings SET paused=COALESCE(p_paused,paused), networks=COALESCE(p_networks,networks), updated_at=now() WHERE id RETURNING * INTO cfg;
  WITH target AS (
    SELECT DISTINCT r.id, (cfg.paused OR NOT (r.network = ANY(cfg.networks))) AS stop
    FROM public.daily_claim_runs r JOIN public.claim_app_runs m ON m.run_id=r.id
    WHERE r.phase <> 'completed'
  ), p AS (
    UPDATE public.daily_claim_runs r SET paused_at=now() FROM target t WHERE r.id=t.id AND t.stop AND r.paused_at IS NULL RETURNING r.id
  ), q AS (
    UPDATE public.daily_claim_runs r SET paused_at=NULL, updated_at=now() - interval '5 minutes' FROM target t WHERE r.id=t.id AND NOT t.stop AND r.paused_at IS NOT NULL RETURNING r.id
  )
  SELECT (SELECT count(*) FROM p),(SELECT count(*) FROM q) INTO paused_n,resumed_n;
  RETURN jsonb_build_object('paused',cfg.paused,'networks',to_jsonb(cfg.networks),'runsPaused',paused_n,'runsResumed',resumed_n);
END;$fn$;
REVOKE ALL ON FUNCTION public.claim_app_apply_control(boolean,text[]) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.claim_app_apply_control(boolean,text[]) TO service_role;

-- Count-only report for GoodApp; never returns wallet addresses or keys.
CREATE OR REPLACE FUNCTION public.claim_app_report() RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $fn$
  WITH cfg AS (SELECT * FROM public.claim_app_current_settings()),
  today AS (SELECT ((now() AT TIME ZONE 'Asia/Dhaka')::date::timestamp AT TIME ZONE 'Asia/Dhaka') AS start_at),
  runs AS (
    SELECT DISTINCT r.id, r.owner_user_id, r.network, r.phase, r.total, r.paused_at, min(s.received_at) OVER (PARTITION BY r.id) AS received_at
    FROM public.claim_app_sends s JOIN public.claim_app_runs m ON m.send_id=s.id JOIN public.daily_claim_runs r ON r.id=m.run_id AND r.owner_user_id=s.owner_user_id, today
    WHERE s.received_at >= today.start_at OR r.phase <> 'completed'
  ), counted AS (
    SELECT u.id, u.owner_user_id, u.network, u.phase, u.total, u.paused_at, u.received_at,
      count(*) FILTER (WHERE i.final_status='success') AS success,
      count(*) FILTER (WHERE i.final_status='already_claimed') AS already_claimed,
      count(*) FILTER (WHERE i.final_status='failed_gas') AS failed_gas,
      count(*) FILTER (WHERE i.final_status='failed_kyc') AS not_whitelisted,
      count(*) FILTER (WHERE i.final_status='failed_other') AS failed_other,
      count(*) FILTER (WHERE i.final_status='pending') AS pending
    FROM (SELECT DISTINCT * FROM runs) u LEFT JOIN public.daily_claim_run_items i ON i.run_id=u.id AND i.owner_user_id=u.owner_user_id
    GROUP BY u.id, u.owner_user_id, u.network, u.phase, u.total, u.paused_at, u.received_at
  )
  SELECT jsonb_build_object(
    'paused', (SELECT paused FROM cfg),
    'networks', (SELECT to_jsonb(networks) FROM cfg),
    'runs', COALESCE((SELECT jsonb_agg(jsonb_build_object(
      'runId', c.id, 'account', regexp_replace(COALESCE(p.email,'account'), '^(.{2}).*(@.*)$', '\1***\2'),
      'network', c.network, 'phase', CASE WHEN c.paused_at IS NOT NULL THEN 'paused' ELSE c.phase END,
      'receivedAt', c.received_at, 'total', c.total, 'success', c.success, 'alreadyClaimed', c.already_claimed,
      'gasFailed', c.failed_gas, 'notWhitelisted', c.not_whitelisted, 'otherFailed', c.failed_other, 'pending', c.pending,
      'canRetryGas', c.phase='completed' AND c.failed_gas > 0
    ) ORDER BY c.received_at DESC, c.network) FROM counted c LEFT JOIN public.profiles p ON p.id=c.owner_user_id), '[]'::jsonb)
  );
$fn$;
REVOKE ALL ON FUNCTION public.claim_app_report() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.claim_app_report() TO service_role;

-- New deliveries follow the GoodApp network choice and start paused while GoodApp paused claims.
CREATE OR REPLACE FUNCTION public.receive_claim_app_owner_batch(p_owner uuid,p_send text,p_kind text,p_batch integer,p_total integer,p_rows jsonb) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $fn$
DECLARE s public.claim_app_sends; n integer; r uuid; net text; runs jsonb := '[]'::jsonb; fingerprint text; slot text; fresh integer; local_now timestamp := now() AT TIME ZONE 'Asia/Dhaka'; cfg public.claim_app_settings;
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
  cfg := public.claim_app_current_settings();
  SELECT md5(string_agg(wallet_address,',' ORDER BY wallet_address)) INTO fingerprint FROM public.claim_app_keys WHERE send_id=s.id;
  slot := to_char(local_now - CASE WHEN extract(hour FROM local_now)<6 THEN interval '1 day' ELSE interval '0 day' END,'YYYY-MM-DD') || ':' || CASE WHEN extract(hour FROM local_now)<6 THEN '18' WHEN extract(hour FROM local_now)<16 THEN '06' WHEN extract(hour FROM local_now)<18 THEN '16' ELSE '18' END;
  PERFORM pg_advisory_xact_lock(hashtextextended(p_owner::text || ':' || p_kind || ':' || slot,0));
  IF p_kind='whitelisted' THEN
   FOREACH net IN ARRAY cfg.networks LOOP
    CREATE TEMP TABLE IF NOT EXISTS pg_temp.claim_app_fresh(wallet_address text, encrypted_key text) ON COMMIT DROP;
    TRUNCATE pg_temp.claim_app_fresh;
    INSERT INTO pg_temp.claim_app_fresh SELECT k.wallet_address,k.encrypted_key FROM public.claim_app_keys k WHERE k.send_id=s.id AND NOT EXISTS(
      SELECT 1 FROM public.claim_app_sends p JOIN public.claim_app_runs m ON m.send_id=p.id JOIN public.daily_claim_run_items i ON i.run_id=m.run_id AND i.wallet_address=k.wallet_address
      WHERE p.owner_user_id=p_owner AND p.kind=p_kind AND p.delivery_slot=slot AND p.dispatched AND p.id<>s.id AND m.network=net);
    GET DIAGNOSTICS fresh=ROW_COUNT;
    r := NULL;
    IF fresh=0 THEN
     SELECT m.run_id INTO r FROM public.claim_app_sends p JOIN public.claim_app_runs m ON m.send_id=p.id
      WHERE p.owner_user_id=p_owner AND p.kind=p_kind AND p.delivery_slot=slot AND p.dispatched AND p.id<>s.id AND m.network=net
        AND EXISTS(SELECT 1 FROM public.daily_claim_run_items i JOIN public.claim_app_keys k ON k.send_id=s.id AND k.wallet_address=i.wallet_address WHERE i.run_id=m.run_id)
      ORDER BY p.received_at LIMIT 1;
    END IF;
    IF r IS NULL THEN
     INSERT INTO public.daily_claim_runs(owner_user_id,run_date,network,phase,total,paused_at) VALUES(p_owner,local_now::date,net,'claiming',fresh,CASE WHEN cfg.paused THEN now() END) RETURNING id INTO r;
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

CREATE OR REPLACE FUNCTION public.claim_app_today() RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $fn$
SELECT jsonb_build_object('connected',EXISTS(SELECT 1 FROM public.claim_app_recipients WHERE owner_user_id=auth.uid() AND enabled),'lists',COALESCE((SELECT jsonb_agg(row_to_json(t)) FROM (SELECT s.kind,count(DISTINCT k.wallet_address) AS received FROM public.claim_app_sends s JOIN public.claim_app_keys k ON k.send_id=s.id WHERE s.owner_user_id=auth.uid() AND s.received_at >= ((now() AT TIME ZONE 'Asia/Dhaka')::date::timestamp AT TIME ZONE 'Asia/Dhaka') GROUP BY s.kind) t),'[]'::jsonb),'runs',COALESCE((SELECT jsonb_agg(row_to_json(t)) FROM (SELECT DISTINCT ON(r.id) r.id,r.network,r.phase,r.total,r.success,r.failed_gas,r.failed_other,r.final_failed,(r.paused_at IS NOT NULL) AS paused,(SELECT count(*) FROM public.daily_claim_run_items i WHERE i.run_id=r.id AND i.owner_user_id=auth.uid() AND i.final_status='already_claimed') AS already_claimed FROM public.claim_app_sends s JOIN public.claim_app_runs m ON m.send_id=s.id JOIN public.daily_claim_runs r ON r.id=m.run_id WHERE s.owner_user_id=auth.uid() AND r.owner_user_id=auth.uid() AND s.received_at >= ((now() AT TIME ZONE 'Asia/Dhaka')::date::timestamp AT TIME ZONE 'Asia/Dhaka') ORDER BY r.id) t),'[]'::jsonb));$fn$;