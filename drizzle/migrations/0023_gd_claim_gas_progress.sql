CREATE OR REPLACE FUNCTION public.get_gd_claim_gas_progress(p_job_id uuid)
RETURNS TABLE(total bigint, success bigint, failed bigint, pending bigint)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
SELECT count(*),
  count(*) FILTER (WHERE q.status='success'),
  count(*) FILTER (WHERE q.status='failed'),
  count(*) FILTER (WHERE q.status NOT IN ('success','failed'))
FROM public.gd_claim_jobs j
JOIN public.gas_load_queue q ON q.job_id = j.gas_job_id
WHERE j.id = p_job_id AND auth.uid() IS NOT NULL AND j.owner_user_id = auth.uid();
$$;
REVOKE ALL ON FUNCTION public.get_gd_claim_gas_progress(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_gd_claim_gas_progress(uuid) TO authenticated;