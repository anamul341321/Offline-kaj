CREATE FUNCTION public.create_base_eth(p_owner uuid,p_client uuid,p_receiver text,p_amount text) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE j public.base_eth_jobs; BEGIN
IF p_owner IS NULL OR p_client IS NULL OR p_receiver !~ '^0x[0-9a-fA-F]{40}$' OR p_amount !~ '^[0-9]+$' OR p_amount::numeric<=0 OR p_amount::numeric>=power(2::numeric,256) THEN RAISE EXCEPTION 'Invalid batch'; END IF;
SELECT * INTO j FROM public.base_eth_jobs WHERE owner_user_id=p_owner AND client_id=p_client;
IF j.id IS NOT NULL THEN IF lower(j.receiver)<>lower(p_receiver) OR j.amount_wei<>p_amount::numeric THEN RAISE EXCEPTION 'Batch settings changed'; END IF; RETURN j.id; END IF;
INSERT INTO public.base_eth_jobs(owner_user_id,client_id,receiver,amount_wei) VALUES(p_owner,p_client,p_receiver,p_amount::numeric) RETURNING id INTO j.id; RETURN j.id; END; $$;
REVOKE ALL ON FUNCTION public.create_base_eth(uuid,uuid,text,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.create_base_eth(uuid,uuid,text,text) TO service_role;