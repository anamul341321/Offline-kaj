import { z } from 'zod';
import { CLAIM_APP_NETWORKS } from './claim-app-rules';

// Actions GoodApp may perform with the shared token. None of them can read keys,
// addresses or delete anything; they only steer GoodApp-delivered claim runs.
export const claimAppControlAction = z.discriminatedUnion('action', [
  z.object({ action: z.literal('pause') }).strict(),
  z.object({ action: z.literal('resume') }).strict(),
  z.object({ action: z.literal('setNetworks'), networks: z.array(z.enum(CLAIM_APP_NETWORKS)).min(1).max(4) }).strict(),
  z.object({ action: z.literal('retryGasFailed'), runId: z.string().uuid().optional() }).strict(),
]);
export type ClaimAppControlAction = z.infer<typeof claimAppControlAction>;

/** Stable, de-duplicated network list in canonical order. */
export function normalizeNetworks(networks: readonly string[]) {
  return CLAIM_APP_NETWORKS.filter(network => networks.includes(network));
}

/** Pause/network values to apply for an action; null leaves a setting unchanged. */
export function controlChange(input: ClaimAppControlAction): { paused: boolean | null; networks: string[] | null } | null {
  if (input.action === 'pause') return { paused: true, networks: null };
  if (input.action === 'resume') return { paused: false, networks: null };
  if (input.action === 'setNetworks') return { paused: null, networks: normalizeNetworks(input.networks) };
  return null;
}
