import { verifyPriorClaim } from './claimEvidence.ts';

// No entitlement must never cause a gas request or a transaction, but only
// current-period evidence authorizes the "already claimed" label.
export async function zeroEntitlementOutcome(ubi: unknown, provider: unknown, address: string): Promise<{
  status: 'already_claimed' | 'failed_other'; error: string;
}> {
  if (await verifyPriorClaim(ubi, provider, address)) {
    return { status: 'already_claimed', error: 'Verified claim in current on-chain period — transaction skipped' };
  }
  return { status: 'failed_other', error: 'No entitlement; prior claim unconfirmed — transaction skipped' };
}