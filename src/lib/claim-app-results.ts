import { z } from 'zod';

export const claimResultStatus = z.enum(['all', 'success', 'already_claimed', 'failed_gas', 'failed_kyc', 'failed_other', 'pending']);
export const claimResultRequest = z.object({ runId: z.string().uuid(), status: claimResultStatus, offset: z.number().int().min(0).max(100000) });
export type ClaimKeyResult = { wallet_address: string; private_key: string; status: string; reason?: string | null };
export const RESULT_LABELS: Record<string, string> = {
  success: 'ক্লেম সফল', already_claimed: 'আগেই ক্লেম করা', failed_gas: 'গ্যাসের জন্য চূড়ান্ত ব্যর্থ',
  failed_kyc: 'ভেরিফাই নেই', failed_other: 'অন্যান্য ব্যর্থ', pending: 'অপেক্ষায়',
};
export function uniqueWalletKeys<T extends { wallet_address: string }>(rows: T[]): T[] {
  const seen = new Set<string>();
  return rows.filter(row => { const address = row.wallet_address.toLowerCase(); if (seen.has(address)) return false; seen.add(address); return true; });
}

/** Turns a worker error into a short, plain Bengali reason shown next to a failed key. */
export function failureReason(error: string | null | undefined): string | null {
  if (!error) return null;
  if (/no entitlement/i.test(error)) return 'এখন তোলার মতো G$ নেই — হয়তো অন্য জায়গা থেকে আগেই ক্লেম হয়েছে, কিন্তু প্রমাণ মেলেনি';
  if (/claim unconfirmed/i.test(error)) return 'ক্লেম পাঠানো হয়েছিল, কিন্তু G$ আসার প্রমাণ মেলেনি';
  if (/whitelist|kyc|verif/i.test(error)) return 'এই নেটওয়ার্কে ভেরিফাই নেই';
  if (/insufficient|enough_gas|gas/i.test(error)) return 'গ্যাস কম ছিল, গ্যাস আসেনি';
  return 'নেটওয়ার্কের সমস্যা';
}

/** "2026-11-19:16" → which scheduled GoodApp delivery a run belongs to. */
export function deliverySlotLabel(slot: string | null | undefined): string {
  const hour = slot?.split(':').pop();
  return ({ '06': 'সকাল ৬টার তালিকা', '16': 'বিকেল ৪টার তালিকা', '18': 'সন্ধ্যা ৬টার তালিকা' } as Record<string, string>)[hour ?? ''] ?? 'অন্য সময়ের তালিকা';
}
