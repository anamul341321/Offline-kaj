import { describe, expect, it } from 'vitest';
import { claimResultRequest, deliverySlotLabel, failureReason, uniqueWalletKeys } from './claim-app-results';
describe('GoodApp result keys', () => {
  it('copies each wallet once even when retries repeat differently cased addresses', () => {
    expect(uniqueWalletKeys([{ wallet_address: '0xAbc' }, { wallet_address: '0xabc' }, { wallet_address: '0xdef' }])).toEqual([{ wallet_address: '0xAbc' }, { wallet_address: '0xdef' }]);
  });
  it('separates final gas failures from already claimed wallets', () => {
    const request = { runId: '00000000-0000-4000-8000-000000000001', offset: 0 };
    expect(claimResultRequest.parse({ ...request, status: 'failed_gas' }).status).toBe('failed_gas');
    expect(claimResultRequest.parse({ ...request, status: 'already_claimed' }).status).toBe('already_claimed');
    expect(claimResultRequest.safeParse({ ...request, status: 'unknown' }).success).toBe(false);
    expect(claimResultRequest.safeParse({ ...request, status: 'all', offset: -1 }).success).toBe(false);
  });
  it('names each scheduled delivery time', () => {
    expect(deliverySlotLabel('2026-11-19:06')).toBe('সকাল ৬টার তালিকা');
    expect(deliverySlotLabel('2026-11-19:16')).toBe('বিকেল ৪টার তালিকা');
    expect(deliverySlotLabel('2026-11-19:18')).toBe('সন্ধ্যা ৬টার তালিকা');
  });
  it('explains why an "other" failure happened', () => {
    expect(failureReason('No entitlement; prior claim unconfirmed')).toContain('প্রমাণ মেলেনি');
    expect(failureReason('insufficient XDC for gas: has 0.0015')).toBe('গ্যাস কম ছিল, গ্যাস আসেনি');
    expect(failureReason('timeout')).toBe('নেটওয়ার্কের সমস্যা');
    expect(failureReason(null)).toBeNull();
  });
});
