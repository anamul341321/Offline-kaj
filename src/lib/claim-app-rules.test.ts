import { describe, it, expect } from 'vitest';
import { CLAIM_APP_MAX_BODY_BYTES, CLAIM_APP_TIMES_BD, CLAIM_APP_NETWORKS, incomingClaimBatch, secureEqual } from './claim-app-rules';

describe('GoodApp delivery rules', () => {
  it('uses exactly Bangladesh 06:00, 16:00 and 18:00', () => {
    expect(CLAIM_APP_TIMES_BD).toEqual([6, 16, 18]);
    expect(CLAIM_APP_TIMES_BD.map(hour => (hour - 6 + 24) % 24)).toEqual([0, 10, 12]);
  });
  it('claims on Celo and XDC only', () => expect(CLAIM_APP_NETWORKS).toEqual(['celo', 'xdc']));
  it('accepts 1,000 keys per request but rejects 1,001 and out-of-range batch numbers', () => {
    const body = { sendId: 'sample-send', kind: 'whitelisted', batch: 1, totalBatches: 2, keys: Array(1000).fill('1'.repeat(64)) };
    expect(incomingClaimBatch.safeParse(body).success).toBe(true);
    expect(incomingClaimBatch.safeParse({ ...body, keys: [...body.keys, '2'.repeat(64)] }).success).toBe(false);
    expect(incomingClaimBatch.safeParse({ ...body, batch: 3 }).success).toBe(false);
  });
  it('fits a full 1,000-key request inside the size limit', () => {
    const body = JSON.stringify({ sendId: 'x'.repeat(120), kind: 'notWhitelisted', batch: 200, totalBatches: 200, keys: Array(1000).fill('0x' + 'a'.repeat(64)) });
    expect(new TextEncoder().encode(body).length).toBeLessThan(CLAIM_APP_MAX_BODY_BYTES);
  });
  it('keeps whitelisted and not-whitelisted lists distinct', () => {
    const body = { sendId: 'sample', batch: 1, totalBatches: 1, keys: ['1'.repeat(64)] };
    expect(incomingClaimBatch.parse({ ...body, kind: 'notWhitelisted' }).kind).toBe('notWhitelisted');
    expect(incomingClaimBatch.safeParse({ ...body, kind: 'unknown' }).success).toBe(false);
  });
  it('requires the entire authorization value to match', async () => {
    expect(await secureEqual('Bearer example-only', 'Bearer example-only')).toBe(true);
    expect(await secureEqual('Bearer example-only-extra', 'Bearer example-only')).toBe(false);
    expect(await secureEqual('example-only', 'Bearer example-only')).toBe(false);
  });
});