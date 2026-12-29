CREATE INDEX IF NOT EXISTS gas_load_queue_success_wallet ON public.gas_load_queue (lower(wallet_address)) WHERE status='success';

CREATE OR REPLACE FUNCTION public.gas_already_delivered(p_owner uuid, p_network text, p_wallets text[], p_days integer)
RETURNS SETOF text LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
 SELECT DISTINCT lower(q.wallet_address) FROM public.gas_load_queue q JOIN public.gas_load_jobs j ON j.id=q.job_id
 WHERE q.status='success' AND j.owner_user_id=p_owner AND j.network=p_network
  AND q.processed_at > now() - make_interval(days => p_days)
  AND lower(q.wallet_address) = ANY(p_wallets)
$$;
REVOKE ALL ON FUNCTION public.gas_already_delivered(uuid,text,text[],integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.gas_already_delivered(uuid,text,text[],integer) TO service_role;