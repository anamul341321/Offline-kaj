import { it, expect } from 'vitest';
import { interleaveByJob } from './fairClaimPick';

it('a new small batch gets wallets even while a huge older batch is still running', () => {
  const big = Array.from({ length: 48 }, (_, i) => `big${i}`);
  const small = ['s1', 's2', 's3'];
  const picked = interleaveByJob([big, small], 48);
  expect(picked).toContain('s1');
  expect(picked).toContain('s3');
  expect(picked.length).toBe(48);
});
it('fills the whole pick from remaining batches when one batch runs out', () => {
  expect(interleaveByJob([['a'], ['b1', 'b2', 'b3']], 4)).toEqual(['a', 'b1', 'b2', 'b3']);
});
