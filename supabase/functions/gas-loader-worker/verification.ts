export function hasGasIncrease(before: bigint | null, after: bigint | null): boolean {
  return before !== null && after !== null && after > before;
}

export function faucetRejection(body: Record<string, unknown>): string | null {
  const message = typeof body.error === "string" ? body.error : typeof body.message === "string" ? body.message : "";
  if (body.ok === false || body.ok === 0 || body.ok === -1 || body.success === false || body.error) {
    return message || "GoodDollar rejected the gas request";
  }
  if (/\b(enough|sufficient)\s+(gas|balance|funds)\b|\b(balance|gas)\s+is\s+(enough|sufficient)\b/i.test(message)) {
    return `GoodDollar says gas is sufficient; no new gas transfer: ${message}`;
  }
  return null;
}

// GoodDollar's server replies {ok:1} WITHOUT sending gas when the wallet can
// afford to call the faucet contract itself. In that case the wallet must sign
// faucet.topWallet(self). The call is sent with a gas limit 5% above the
// estimate; a wider margin locks out wallets GoodDollar already refuses to fund.
export function selfTopUpGasLimit(estimate: bigint): bigint {
  return (estimate * 105n) / 100n;
}

export function canAffordSelfTopUp(balance: bigint | null, gasLimit: bigint, gasPrice: bigint): boolean {
  if (balance === null || gasLimit <= 0n || gasPrice <= 0n) return false;
  return balance >= selfTopUpGasLimit(gasLimit) * gasPrice;
}

// GoodDollar answered {ok:1} and sent nothing: by its own rule the wallet
// already has enough gas. Retrying with another IP cannot change that answer.
export const ENOUGH_GAS_PREFIX = "ENOUGH_GAS:";
export function isEnoughGasNote(message?: string | null): boolean {
  return (message || "").startsWith(ENOUGH_GAS_PREFIX);
}

// Same {ok:1}-and-nothing answer, but the wallet is empty: it cannot "already
// have gas". GoodDollar simply gave none (fund empty or wallet not eligible).
export const NO_GAS_SENT_PREFIX = "NO_GAS_SENT:";
/** Marker for a no-send answer, chosen from the wallet's balance after the request (wei, as text). */
export function noSendPrefix(balanceAfter: string | null): string {
  return balanceAfter === "0" ? NO_GAS_SENT_PREFIX : ENOUGH_GAS_PREFIX;
}
// GoodDollar refuses a wallet that sent its coin out in the last 3 days and
// bans it for 3 more days on every request made in that window. Such a wallet
// is not asked at all, so asking never extends the ban.
export const RECENT_SEND_PREFIX = "RECENT_SEND:";
/** GoodDollar's own refusal for the same reason; asking again only renews the ban. */
export const FAUCET_ABUSE_PREFIX = "faucet abuse";
export const FAUCET_BLOCK_MS = 3 * 24 * 60 * 60 * 1000;
const FAUCET_BLOCK_MARGIN_MS = 15 * 60 * 1000;
/**
 * When the wallet may ask again (ms), or null when it may ask now: the later of
 * the faucet's on-chain ban end (seconds) and 3 days after its last recorded coin send.
 */
export function gasBlockedUntil(banUntilSec: bigint | null, lastSendMs: number | null, nowMs: number): number | null {
  const ban = banUntilSec === null ? 0 : Number(banUntilSec) * 1000;
  const send = lastSendMs === null ? 0 : lastSendMs + FAUCET_BLOCK_MS + FAUCET_BLOCK_MARGIN_MS;
  const until = Math.max(ban, send);
  return until > nowMs ? until : null;
}
export function recentSendNote(untilMs: number): string {
  return `${RECENT_SEND_PREFIX} কয়েন তোলার ৩ দিন হয়নি বা GoodDollar আটকে রেখেছে — নতুন করে চাওয়া হয়নি (until=${new Date(untilMs).toISOString()})`;
}
/** Failed rows another IP could still help: no-send answers and blocked wallets are never retried. */
export const RETRYABLE_FAILED_FILTER =
  `status=eq.failed&error_message=not.like.${encodeURIComponent(ENOUGH_GAS_PREFIX)}*&error_message=not.like.${encodeURIComponent(NO_GAS_SENT_PREFIX)}*` +
  `&error_message=not.like.${encodeURIComponent(RECENT_SEND_PREFIX)}*&error_message=not.like.${encodeURIComponent(FAUCET_ABUSE_PREFIX)}*`;

/** The proxy refused to open a tunnel, so the request never reached the faucet. */
export function isProxyTunnelFailure(e: unknown): boolean {
  const m = String((e as { message?: string })?.message || e);
  return /unsuccessful tunnel|tunnel failed|proxy|\b402\b|407/i.test(m);
}

