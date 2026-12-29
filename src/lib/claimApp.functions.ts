import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { claimResultRequest, failureReason } from './claim-app-results';

export type ClaimAppToday = {
  connected: boolean;
  lists: { kind: 'whitelisted' | 'notWhitelisted'; received: number }[];
  runs: { id: string; network: string; phase: string; total: number; paused?: boolean; received_at: string | null; delivery_slot: string | null;
    success: number; already_claimed: number; failed_gas: number; failed_kyc: number; failed_other: number; pending: number; gas_requested?: number; gas_loaded?: number; gas_load_failed?: number }[];
};
export const claimAppToday = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<ClaimAppToday> => {
    const { data, error } = await context.supabase.rpc('claim_app_today');
    if (error) throw new Error('আজকের হিসাব পাওয়া যায়নি');
    return data as unknown as ClaimAppToday;
  });

export const claimAppKeys = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator(input => claimResultRequest.parse(input))
  .handler(async ({ data, context }) => {
    const { data: owned, error } = await context.supabase.from('daily_claim_runs').select('id')
      .eq('id', data.runId).eq('owner_user_id', context.userId).maybeSingle();
    if (error || !owned) throw new Error('এই তালিকা পাওয়া যায়নি');
    const { supabaseAdmin: admin } = await import('@/integrations/supabase/client.server');
    // A run can be linked to several deliveries when GoodApp repeats a list; read keys from any of them.
    const { data: mappings, error: mapError } = await admin.from('claim_app_runs').select('send_id')
      .eq('run_id', data.runId).limit(50);
    if (mapError || !mappings?.length) throw new Error('এই তালিকা পাওয়া যায়নি');
    const { data: sends } = await admin.from('claim_app_sends').select('id')
      .in('id', mappings.map(mapping => mapping.send_id)).eq('owner_user_id', context.userId);
    if (!sends?.length) throw new Error('এই তালিকা পাওয়া যায়নি');
    let query = admin.from('daily_claim_run_items').select('id,wallet_address,final_status,phase1_error,phase2_error')
      .eq('run_id', data.runId).eq('owner_user_id', context.userId).order('wallet_address').order('id')
      .range(data.offset, data.offset + 199);
    if (data.status === 'pending') query = query.not('final_status', 'in', '(success,already_claimed,failed_gas,failed_kyc,failed_other)');
    else if (data.status !== 'all') query = query.eq('final_status', data.status);
    const { data: items, error: itemError } = await query;
    if (itemError) throw new Error('চাবি পাওয়া যায়নি');
    if (!items?.length) return { keys: [], nextOffset: null };
    const { data: keys, error: keyError } = await admin.from('claim_app_keys').select('wallet_address,encrypted_key')
      .in('send_id', sends.map(send => send.id)).in('wallet_address', items.map(item => item.wallet_address));
    if (keyError || !keys) throw new Error('সব চাবি পাওয়া যায়নি, আবার চেষ্টা করুন');
    const { decryptCollectionKey } = await import('@/lib/collection/crypto.server');
    const keyMap = new Map(keys.map(key => [key.wallet_address, key.encrypted_key]));
    const results = [];
    for (const item of items) {
      const encrypted = keyMap.get(item.wallet_address);
      if (!encrypted) throw new Error('চাবি পাওয়া যায়নি');
      results.push({ wallet_address: item.wallet_address, status: item.final_status, reason: item.final_status === 'success' || item.final_status === 'already_claimed' ? null : failureReason(item.phase2_error ?? item.phase1_error), private_key: await decryptCollectionKey(encrypted) });
    }
    return { keys: results, nextOffset: items.length === 200 ? data.offset + items.length : null };
  });