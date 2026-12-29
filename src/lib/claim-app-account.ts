import { z } from 'zod';

export const connectionRequest = z.object({
  ownerId: z.uuid().optional(),
  account: z.string().trim().min(1).max(254).optional(),
  enabled: z.boolean().optional(),
}).strict().refine(body => !(body.ownerId && body.account)).refine(body => body.enabled === undefined || !!(body.ownerId || body.account));

export function accountSelector(account: string): { column: 'email' | 'wallet_address'; value: string } {
  const value = account.trim();
  if (/^(0x|xdc)[a-fA-F0-9]{40}$/i.test(value)) {
    return { column: 'wallet_address', value: `0x${value.replace(/^(0x|xdc)/i, '')}`.toLowerCase() };
  }
  return { column: 'email', value: z.email().parse(value).toLowerCase().replace(/[\\%_]/g, '\\$&') };
}

export function uniqueAccount<T>(accounts: T[] | null): T | null {
  return accounts?.length === 1 ? accounts[0] : null;
}