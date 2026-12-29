import { describe, expect, it } from 'vitest';
import { baseEthAmount, baseEthKeys, baseEthReleaseMinute, baseEthDurationMinutes, baseEthTransferProven, BASE_ETH_DEFAULT_AMOUNT, baseEthDefiniteError, baseEthNodeOrder, baseEthFees, BASE_ETH_RPCS, BASE_ETH_MAIN_RPCS } from './rules';
describe('Base ETH exact collection and pacing', () => {
 it('defaults to exactly 0.00001 ETH without deducting gas', () => {
  expect(BASE_ETH_DEFAULT_AMOUNT).toBe('0.00001');
  expect(baseEthAmount('0.00001')).toBe(10000000000000n);
 });
 it('preserves the amount the user chooses, down to wei', () => {
  expect(baseEthAmount('0.123456789012345678')).toBe(123456789012345678n);
  expect(() => baseEthAmount('0')).toThrow();
  expect(() => baseEthAmount('0.0000000000000000001')).toThrow();
 });
 it('accepts 5000+ keys without truncation and deduplicates repeats', () => {
  const list = Array.from({length: 5001}, (_, i) => (i + 1).toString(16).padStart(64, '0'));
  expect(baseEthKeys([...list, list[0]].join('\n'))).toHaveLength(5001);
 });
 it('paces 5000 wallets over about 40 minutes, 125 new wallets a minute', () => {
  expect(baseEthReleaseMinute(124)).toBe(0);
  expect(baseEthReleaseMinute(125)).toBe(1);
  expect(baseEthReleaseMinute(4999)).toBe(39);
  expect(baseEthDurationMinutes(5000)).toBe(40);
 });
 it('accepts only a confirmed exact Base native transfer', () => {
  const sender = '0x' + '1'.repeat(40), receiver = '0x' + '2'.repeat(40);
  const tx = { from: sender, to: receiver, value: 10000000000000n, chainId: 8453n, data: '0x' };
  expect(baseEthTransferProven(tx,sender,receiver,10000000000000n,1)).toBe(true);
  expect(baseEthTransferProven(tx,sender,receiver,10000000000000n,0)).toBe(false);
  expect(baseEthTransferProven({...tx,value:999n},sender,receiver,10000000000000n,1)).toBe(false);
  expect(baseEthTransferProven({...tx,chainId:1n},sender,receiver,10000000000000n,1)).toBe(false);
  expect(baseEthTransferProven({...tx,to:sender},sender,receiver,10000000000000n,1)).toBe(false);
 });
 it('a connection failure moves on to another node; a real wallet answer does not', () => {
  expect(baseEthDefiniteError(new Error('request timeout'))).toBe(false);
  expect(baseEthDefiniteError(new Error('server response 429 Too Many Requests'))).toBe(false);
  expect(baseEthDefiniteError(new Error('insufficient funds for gas * price + value'))).toBe(true);
  expect(baseEthDefiniteError(Object.assign(new Error('revert'), { code: 'CALL_EXCEPTION' }))).toBe(true);
  const order = baseEthNodeOrder(7);
  expect(new Set(order).size).toBe(BASE_ETH_RPCS.length);
  expect(order[0]).toBe(BASE_ETH_MAIN_RPCS[7 % BASE_ETH_MAIN_RPCS.length]);
  expect(baseEthNodeOrder(8)[0]).not.toBe(order[0]);
  // The two reliable nodes are always tried before any fallback node.
  expect(new Set(order.slice(0, 2))).toEqual(new Set(BASE_ETH_MAIN_RPCS));
  // The network already has this wallet's transfer: asking another node must not resend it.
  expect(baseEthDefiniteError(new Error('nonce has already been used'))).toBe(true);
 });
});

it('offers a fee from real network numbers and never guesses one', () => {
  // Live Base numbers on 8 Dec 2026: base fee 0.005 gwei, tip 0.001 gwei.
  expect(baseEthFees(5000000n, 1000000n)).toEqual({ maxFeePerGas: 11000000n, maxPriorityFeePerGas: 1000000n });
  // A wallet holding 0.000011 ETH can pay 0.00001 ETH plus this fee.
  expect(11000000000000n >= 10000000000000n + 23100n * 11000000n).toBe(true);
  expect(() => baseEthFees(5000000n, null)).toThrow();
  expect(() => baseEthFees(null, 1000000n)).toThrow();
});
