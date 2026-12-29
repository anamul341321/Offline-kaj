ALTER TABLE public.gd_claim_jobs
  ADD COLUMN IF NOT EXISTS client_batch_id uuid;

CREATE UNIQUE INDEX IF NOT EXISTS gd_claim_jobs_client_batch_unique
  ON public.gd_claim_jobs(owner_user_id, client_batch_id)
  WHERE client_batch_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS gd_claim_queue_job_wallet_idx
  ON public.gd_claim_queue(job_id, wallet_address);

CREATE OR REPLACE FUNCTION public.append_gd_claim_chunk(
  p_owner uuid,
  p_owner_label text,
  p_client_batch uuid,
  p_batch_name text,
  p_network text,
  p_final boolean,
  p_rows jsonb
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  j public.gd_claim_jobs;
  inserted_count integer;
  total_count integer;
BEGIN
  IF p_owner IS NULL OR p_client_batch IS NULL OR jsonb_typeof(p_rows) <> 'array'
     OR jsonb_array_length(p_rows) NOT BETWEEN 1 AND 1000 THEN
    RAISE EXCEPTION 'invalid claim chunk';
  END IF;

  INSERT INTO public.gd_claim_jobs(
    owner_user_id, owner_label, client_batch_id, batch_name,
    network, total, status
  ) VALUES (
    p_owner, left(coalesce(p_owner_label, ''), 160), p_client_batch,
    left(coalesce(nullif(p_batch_name, ''), 'Claim'), 80),
    p_network, 0, 'uploading'
  ) ON CONFLICT DO NOTHING
  RETURNING * INTO j;

  IF j.id IS NULL THEN
    SELECT * INTO j
    FROM public.gd_claim_jobs
    WHERE owner_user_id = p_owner AND client_batch_id = p_client_batch
    FOR UPDATE;
  END IF;

  IF j.id IS NULL THEN
    RAISE EXCEPTION 'claim batch unavailable';
  END IF;
  IF j.network <> p_network THEN
    RAISE EXCEPTION 'claim batch network mismatch';
  END IF;

  IF j.status <> 'uploading' THEN
    IF NOT p_final THEN
      RAISE EXCEPTION 'claim batch already closed';
    END IF;
    SELECT count(*) INTO total_count FROM public.gd_claim_queue WHERE job_id = j.id;
    RETURN jsonb_build_object('job_id', j.id, 'total', total_count, 'received', 0, 'complete', true);
  END IF;

  INSERT INTO public.gd_claim_queue(job_id, wallet_address, private_key, status)
  SELECT j.id, lower(x->>'address'), x->>'key', 'pending'
  FROM jsonb_array_elements(p_rows) AS x
  WHERE NOT EXISTS (
    SELECT 1 FROM public.gd_claim_queue q
    WHERE q.job_id = j.id AND q.wallet_address = lower(x->>'address')
  );
  GET DIAGNOSTICS inserted_count = ROW_COUNT;

  SELECT count(*) INTO total_count FROM public.gd_claim_queue WHERE job_id = j.id;
  UPDATE public.gd_claim_jobs
  SET total = total_count,
      status = CASE WHEN p_final THEN 'pending' ELSE 'uploading' END,
      finished_at = NULL
  WHERE id = j.id;

  RETURN jsonb_build_object(
    'job_id', j.id, 'total', total_count,
    'received', inserted_count, 'complete', p_final
  );
END;
$function$;

REVOKE ALL ON FUNCTION public.append_gd_claim_chunk(uuid, text, uuid, text, text, boolean, jsonb) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.append_gd_claim_chunk(uuid, text, uuid, text, text, boolean, jsonb) TO service_role;

CREATE OR REPLACE FUNCTION public.gd_claim_job_aggregate(p_job uuid)
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT jsonb_build_object(
    'done', count(*) FILTER (WHERE status = 'success'),
    'failed', count(*) FILTER (WHERE status IN ('failed_gas', 'already_claimed', 'failed_kyc', 'failed')),
    'needsGas', count(*) FILTER (WHERE status = 'failed_gas'),
    'allDone', count(*) > 0 AND count(*) FILTER (
      WHERE status NOT IN ('success', 'failed_gas', 'already_claimed', 'failed_kyc', 'failed')
    ) = 0
  )
  FROM public.gd_claim_queue
  WHERE job_id = p_job;
$function$;

REVOKE ALL ON FUNCTION public.gd_claim_job_aggregate(uuid) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.gd_claim_job_aggregate(uuid) TO service_role;