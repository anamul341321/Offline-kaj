import { z } from 'zod';

export const CLAIM_APP_TIMES_BD = [6, 16, 18] as const;
export const CLAIM_APP_NETWORKS = ['celo', 'xdc'] as const;
// Larger requests mean fewer round trips for 3,000–10,000 key deliveries.
export const CLAIM_APP_MAX_KEYS_PER_BATCH = 1000;
export const CLAIM_APP_MAX_BODY_BYTES = 170_000;
export const incomingClaimBatch = z.object({
  sendId: z.string().min(1).max(120).regex(/^[a-zA-Z0-9_.:-]+$/),
  kind: z.enum(['whitelisted', 'notWhitelisted']),
  batch: z.number().int().min(1).max(200),
  totalBatches: z.number().int().min(1).max(200),
  keys: z.array(z.string().regex(/^(0x)?[a-fA-F0-9]{64}$/)).min(1).max(CLAIM_APP_MAX_KEYS_PER_BATCH),
}).strict().refine(v => v.batch <= v.totalBatches);

export async function secureEqual(a: string, b: string) {
  const enc = new TextEncoder();
  const [left, right] = await Promise.all([crypto.subtle.digest('SHA-256', enc.encode(a)), crypto.subtle.digest('SHA-256', enc.encode(b))]);
  const x = new Uint8Array(left), y = new Uint8Array(right);
  let diff = 0;
  for (let i = 0; i < 32; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}