import { it, expect } from 'vitest';
import { shouldRequeueClaim, MAX_CLAIM_ATTEMPTS, shouldRetrySweep, MAX_SWEEP_ATTEMPTS } from './claimRetry';

it('network-node failures send the wallet back to the line instead of failing it', () => {
  for (const e of [
    'missing response for request',
    'server response 500 Internal Server Error',
    'gas estimate timeout',
    'receipt pending — tx may have succeeded, check explorer',
    'could not coalesce error',
    'missing revert data',
  ]) expect(shouldRequeueClaim('failed', e, 0)).toBe(true);
});
it('real wallet results are never retried', () => {
  expect(shouldRequeueClaim('failed', 'tx reverted', 0)).toBe(false);
  expect(shouldRequeueClaim('failed', 'Claim unconfirmed: no verified G$ transfer received', 0)).toBe(false);
  expect(shouldRequeueClaim('failed_gas', 'gas estimate timeout', 0)).toBe(false);
  expect(shouldRequeueClaim('already_claimed', 'timeout', 0)).toBe(false);
});
it('stops retrying after the attempt limit', () => {
  expect(shouldRequeueClaim('failed', 'gas estimate timeout', MAX_CLAIM_ATTEMPTS - 2)).toBe(true);
  expect(shouldRequeueClaim('failed', 'gas estimate timeout', MAX_CLAIM_ATTEMPTS - 1)).toBe(false);
});
it('CELO sweep retries network-node failures, then shows failed; wallet problems fail at once', () => {
  expect(shouldRetrySweep('server response 500 Internal Server Error', 0)).toBe(true);
  expect(shouldRetrySweep('request timeout', MAX_SWEEP_ATTEMPTS - 2)).toBe(true);
  expect(shouldRetrySweep('request timeout', MAX_SWEEP_ATTEMPTS - 1)).toBe(false);
  expect(shouldRetrySweep('insufficient funds for intrinsic transaction cost', 0)).toBe(false);
  expect(shouldRetrySweep('balance too low to cover gas', 0)).toBe(false);
});
