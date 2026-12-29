import { it, expect } from 'vitest';
import { zeroEntitlementOutcome } from './zeroEntitlement';

it('skips a current-period claimed wallet without sending a transaction or requesting gas', async () => {
  let spent = 0;
  const ubi = { periodStart: async () => 100n, lastClaimed: async () => 150n, claim: () => { spent++; } };
  const result = await zeroEntitlementOutcome(ubi, { getBlock: async () => ({ number: 1, timestamp: 200 }) }, 'wallet');
  expect(result.status).toBe('already_claimed');
  expect(spent).toBe(0);
});
it('zero entitlement without prior-claim evidence is not already claimed or gas-failed', async () => {
  const result = await zeroEntitlementOutcome({ periodStart: async () => 100n, lastClaimed: async () => 0n }, { getBlock: async () => ({ number: 1, timestamp: 200 }) }, 'wallet');
  expect(result.status).toBe('failed_other');
});
it('unavailable evidence never authorizes gas spending or the already-claimed label', async () => {
  expect((await zeroEntitlementOutcome({}, { getBlock: async () => null }, 'wallet')).status).toBe('failed_other');
});