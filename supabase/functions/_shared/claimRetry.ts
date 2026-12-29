// Decides when a manual claim that ended in a network-node failure goes back
// to the line instead of being shown as failed. Runtime-independent (tested).

/** Total tries per wallet, counting the first one. */
export const MAX_CLAIM_ATTEMPTS = 5;

/** Network-node hiccups (not wallet problems) that are safe to retry on another node. */
export function isTransientRpcError(msg?: string | null): boolean {
  const m = (msg || "").toLowerCase();
  return /server response (5\d\d|429)|bad gateway|service unavailable|internal server error|timeout|timed out|missing response|network error|econnreset|socket hang up|failed to detect network|could not coalesce|missing revert data|rate limit|usage limit|header not found|cannot parse json-rpc|receipt pending|nonce too low|already known|replacement/.test(m);
}

/**
 * A retry is safe even after a broadcast: the earlier transaction is looked up
 * first, and the contract refuses a second claim in the same period.
 */
export function shouldRequeueClaim(status: string, error: string | null | undefined, attemptsBefore: number): boolean {
  return status === "failed" && isTransientRpcError(error) && attemptsBefore + 1 < MAX_CLAIM_ATTEMPTS;
}

/** Total tries per wallet for the CELO sweep, counting the first one. */
export const MAX_SWEEP_ATTEMPTS = 3;

/** A CELO sweep that hit a network-node failure is tried again; real wallet problems are not. */
export function shouldRetrySweep(error: string | null | undefined, attemptsBefore: number): boolean {
  return isTransientRpcError(error) && attemptsBefore + 1 < MAX_SWEEP_ATTEMPTS;
}
