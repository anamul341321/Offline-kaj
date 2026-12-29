REVOKE ALL PRIVILEGES ON TABLE public.base_eth_jobs,public.base_eth_items,public.gd_collection_items FROM anon,authenticated;
GRANT SELECT(id,owner_user_id,client_id,receiver,amount_wei,amount_text,status,total,started_at,finished_at,created_at) ON public.base_eth_jobs TO authenticated;
GRANT SELECT(id,job_id,owner_user_id,wallet_address,position,status,tx_hash,error_message,created_at) ON public.base_eth_items TO authenticated;
GRANT SELECT(id,job_id,owner_user_id,wallet_address,status,amount,tx_hash,error_message,created_at,updated_at) ON public.gd_collection_items TO authenticated;
GRANT ALL ON public.base_eth_jobs,public.base_eth_items,public.gd_collection_items TO service_role;