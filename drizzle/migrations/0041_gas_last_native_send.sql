create index if not exists idx_celo_sweep_queue_wallet_lower on public.celo_sweep_queue (lower(wallet_address));
create index if not exists idx_base_eth_items_wallet_lower on public.base_eth_items (lower(wallet_address));

create or replace function public.gas_last_native_send(p_wallet text)
returns timestamptz
language sql
stable
set search_path = public
as $$
  select max(t) from (
    select max(s.processed_at) as t
    from public.celo_sweep_queue s
    where lower(s.wallet_address) = lower(p_wallet)
      and s.tx_hash is not null
      and s.processed_at > now() - interval '4 days'
    union all
    select max(coalesce(j.finished_at, now())) as t
    from public.base_eth_items i
    join public.base_eth_jobs j on j.id = i.job_id
    where lower(i.wallet_address) = lower(p_wallet)
      and i.status = 'success'
      and i.tx_hash is not null
      and coalesce(j.finished_at, now()) > now() - interval '4 days'
  ) x
$$;

revoke execute on function public.gas_last_native_send(text) from public, anon, authenticated;
grant execute on function public.gas_last_native_send(text) to service_role;