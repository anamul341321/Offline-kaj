import { describe, expect, it } from 'vitest';
import { gasBlockedUntil, gasGroupAddresses, keysForAddresses, type GasResultRow } from './gasResultKeys';

const rows: GasResultRow[] = [
 { wallet_address: '0xA1', status: 'success', retried: false },
 { wallet_address: '0xB2', status: 'success', retried: true },
 { wallet_address: '0xC3', status: 'failed', error_message: 'ENOUGH_GAS: balance did not increase', retried: false },
 { wallet_address: '0xD4', status: 'failed', error_message: 'error sending request', retried: true },
 { wallet_address: '0xE5', status: 'pending', retried: true },
 { wallet_address: '0xA7', status: 'failed', error_message: 'ENOUGH_GAS: Gas delivery not confirmed: GoodDollar replied {"ok":1}, but ETH balance did not increase (before=0, after=0)', retried: false },
 { wallet_address: '0xF6', status: 'failed', error_message: 'NO_GAS_SENT: balance did not increase (before=0, after=0)', retried: false },
];

describe('gas result lists', () => {
 it('keeps wallets that got gas on a repeated request in their own list', () => {
  expect(gasGroupAddresses(rows, 'retried')).toEqual(['0xB2']);
  expect(gasGroupAddresses(rows, 'success')).toEqual(['0xA1', '0xB2']);
 });
 it('separates real failures from wallets that already had gas', () => {
  expect(gasGroupAddresses(rows, 'failed')).toEqual(['0xD4']);
  expect(gasGroupAddresses(rows, 'enough')).toEqual(['0xC3']);
 });
 it('lists empty wallets GoodDollar gave nothing to apart from already-funded ones', () => {
  expect(gasGroupAddresses(rows, 'nogas')).toEqual(['0xA7', '0xF6']);
  expect(gasGroupAddresses(rows, 'enough')).toEqual(['0xC3']);
 });
 it('lists wallets GoodDollar blocks after a coin send apart from real failures, with the time they may ask again', () => {
  const blocked: GasResultRow[] = [
   ...rows,
   { wallet_address: '0x11', status: 'failed', error_message: 'faucet abuse: 0x3705ebec', retried: false },
   { wallet_address: '0x12', status: 'failed', error_message: 'RECENT_SEND: পরে দিন (until=2026-12-25T17:18:08.000Z)', retried: false },
  ];
  expect(gasGroupAddresses(blocked, 'blocked')).toEqual(['0x11', '0x12']);
  expect(gasGroupAddresses(blocked, 'failed')).toEqual(['0xD4']);
  expect(gasBlockedUntil(blocked)?.toISOString()).toBe('2026-12-25T17:18:08.000Z');
  expect(gasBlockedUntil(rows)).toBeNull();
 });
 it('returns only the keys of the chosen wallets and counts the unknown ones', () => {
  const known = new Map([['0xb2', 'key-b'], ['0xa1', 'key-a'], ['0xff', 'key-other']]);
  expect(keysForAddresses(['0xA1', '0xB2', '0xD4'], known)).toEqual({ keys: ['key-a', 'key-b'], missing: 1 });
 });
});
