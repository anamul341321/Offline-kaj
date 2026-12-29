import { describe, expect, it } from 'vitest';
import { accountSelector, connectionRequest, uniqueAccount } from './claim-app-account';

describe('Admin claim recipient selection', () => {
  it('selects the requested Gmail account without case sensitivity', () => {
    expect(accountSelector(' Anamul341321@gmail.com ')).toEqual({ column: 'email', value: 'anamul341321@gmail.com' });
  });
  it('selects connected wallets by their complete address, including XDC notation', () => {
    expect(accountSelector(`xdc${'aB'.repeat(20)}`)).toEqual({ column: 'wallet_address', value: `0x${'ab'.repeat(20)}` });
    expect(() => accountSelector('0x1234')).toThrow();
  });
  it('does not interpret email characters as search wildcards', () => {
    expect(accountSelector('other_user@gmail.com').value).toBe('other\\_user@gmail.com');
  });
  it('rejects unknown and ambiguous accounts instead of granting a different user access', () => {
    expect(uniqueAccount([])).toBeNull();
    expect(uniqueAccount([{ id: 'one' }, { id: 'two' }])).toBeNull();
    expect(uniqueAccount([{ id: 'one' }])).toEqual({ id: 'one' });
  });
  it('rejects conflicting owner selection', () => {
    expect(connectionRequest.safeParse({ ownerId: '0296b1ad-aec7-4fe9-8d9b-63ee2924cb25', account: 'anamul341321@gmail.com' }).success).toBe(false);
  });
  it('allows admin to revoke one named recipient but not an unspecified account', () => {
    expect(connectionRequest.parse({ account: 'anamul341321@gmail.com', enabled: false }).enabled).toBe(false);
    expect(connectionRequest.safeParse({ enabled: false }).success).toBe(false);
  });
});