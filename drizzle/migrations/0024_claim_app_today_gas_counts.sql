CREATE OR REPLACE FUNCTION public.claim_app_today()
 RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
WITH today AS (SELECT ((now() AT TIME ZONE 'Asia/Dhaka')::date::timestamp AT TIME ZONE 'Asia/Dhaka') AS start_at),
mine AS (
  SELECT r.id, r.network, r.phase, r.total, r.paused_at, min(s.received_at) AS received_at, min(s.delivery_slot) AS delivery_slot
  FROM public.claim_app_sends s
  JOIN public.claim_app_runs m ON m.send_id = s.id
  JOIN public.daily_claim_runs r ON r.id = m.run_id, today
  WHERE s.owner_user_id = auth.uid() AND r.owner_user_id = auth.uid()
    AND (s.received_at >= today.start_at OR r.phase <> 'completed')
  GROUP BY r.id, r.network, r.phase, r.total, r.paused_at
), counted AS (
  SELECT u.id, u.network, u.phase, u.total, u.paused_at, u.received_at, u.delivery_slot,
    count(i.id) FILTER (WHERE i.final_status = 'success') AS success,
    count(i.id) FILTER (WHERE i.final_status = 'already_claimed') AS already_claimed,
    count(i.id) FILTER (WHERE i.final_status = 'failed_gas') AS failed_gas,
    count(i.id) FILTER (WHERE i.final_status = 'failed_kyc') AS failed_kyc,
    count(i.id) FILTER (WHERE i.final_status = 'failed_other') AS failed_other,
    count(i.id) FILTER (WHERE i.final_status NOT IN ('success','already_claimed','failed_gas','failed_kyc','failed_other')) AS pending,
    count(i.id) FILTER (WHERE i.final_status = 'pending' AND i.phase1_status = 'failed_gas' AND i.gas_request_status = 'requested') AS gas_requested,
    count(i.id) FILTER (WHERE i.final_status = 'pending' AND i.phase1_status = 'failed_gas' AND i.gas_request_status = 'done') AS gas_loaded,
    count(i.id) FILTER (WHERE i.final_status = 'pending' AND i.phase1_status = 'failed_gas' AND i.gas_request_status = 'error') AS gas_load_failed
  FROM mine u
  LEFT JOIN public.daily_claim_run_items i ON i.run_id = u.id AND i.owner_user_id = auth.uid()
  GROUP BY u.id, u.network, u.phase, u.total, u.paused_at, u.received_at, u.delivery_slot
)
SELECT jsonb_build_object(
  'connected', EXISTS(SELECT 1 FROM public.claim_app_recipients WHERE owner_user_id = auth.uid() AND enabled),
  'lists', COALESCE((SELECT jsonb_agg(row_to_json(t)) FROM (
      SELECT s.kind, count(DISTINCT k.wallet_address) AS received
      FROM public.claim_app_sends s JOIN public.claim_app_keys k ON k.send_id = s.id, today
      WHERE s.owner_user_id = auth.uid() AND s.received_at >= today.start_at
      GROUP BY s.kind) t), '[]'::jsonb),
  'runs', COALESCE((SELECT jsonb_agg(jsonb_build_object(
      'id', c.id, 'network', c.network, 'phase', c.phase, 'total', c.total, 'paused', c.paused_at IS NOT NULL,
      'received_at', c.received_at, 'delivery_slot', c.delivery_slot,
      'success', c.success, 'already_claimed', c.already_claimed, 'failed_gas', c.failed_gas,
      'failed_kyc', c.failed_kyc, 'failed_other', c.failed_other, 'pending', c.pending,
      'gas_requested', c.gas_requested, 'gas_loaded', c.gas_loaded, 'gas_load_failed', c.gas_load_failed
    ) ORDER BY c.received_at DESC, c.network) FROM counted c), '[]'::jsonb)
);
$function$;