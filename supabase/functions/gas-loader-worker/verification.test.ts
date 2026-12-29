import { describe, expect, it } from "vitest";
import { canAffordSelfTopUp, ENOUGH_GAS_PREFIX, faucetRejection, hasGasIncrease, isEnoughGasNote, isProxyTunnelFailure, NO_GAS_SENT_PREFIX, noSendPrefix, RETRYABLE_FAILED_FILTER, gasBlockedUntil, recentSendNote, RECENT_SEND_PREFIX } from "./verification";

describe("gas delivery evidence", () => {
  it("does not treat a plain faucet acknowledgement as gas delivery", () => {
    expect(faucetRejection({ ok: 1 })).toBeNull();
    expect(hasGasIncrease(62_200_000_000_000_000n, 62_200_000_000_000_000n)).toBe(false);
  });
  it("requires an actual increase, not an app-side 0.09 CELO threshold", () => {
    expect(hasGasIncrease(90_000_000_000_000_000n, 90_000_000_000_000_000n)).toBe(false);
    expect(hasGasIncrease(1n, 2n)).toBe(true);
  });
  it("rejects unknown or decreasing balances", () => {
    expect(hasGasIncrease(null, 2n)).toBe(false);
    expect(hasGasIncrease(2n, null)).toBe(false);
    expect(hasGasIncrease(2n, 1n)).toBe(false);
  });
  it("separates explicit gas sufficiency from new delivery", () => {
    expect(faucetRejection({ ok: 1, message: "Already has enough gas" })).toContain("no new gas transfer");
  });
  it("recognizes numeric faucet rejection", () => {
    expect(faucetRejection({ ok: 0, message: "faucet abuse" })).toBe("faucet abuse");
    expect(faucetRejection({ ok: -1, error: "not whitelisted" })).toBe("not whitelisted");
  });
  it("lets a wallet with 0.062 CELO call the faucet itself at 202.5 gwei", () => {
    // 128_804 gas * 1.2 * 202.5 gwei ≈ 0.0313 CELO
    expect(canAffordSelfTopUp(62_197_130_000_000_000n, 128_804n, 202_500_000_000n)).toBe(true);
  });
  it("lets a 0.0287 CELO wallet self-call at 202.5 gwei (GoodDollar refuses to fund it)", () => {
    expect(canAffordSelfTopUp(28_698_238_938_000_000n, 129_044n, 202_500_000_000n)).toBe(true);
  });
  it("does not self-call when the wallet cannot pay the faucet call", () => {
    expect(canAffordSelfTopUp(18_272_877_264_280_166n, 128_804n, 202_500_000_000n)).toBe(false);
    expect(canAffordSelfTopUp(null, 128_804n, 202_500_000_000n)).toBe(false);
  });
  it("marks GoodDollar's no-send answer as already-enough-gas, not a retryable failure", () => {
    expect(isEnoughGasNote(`${ENOUGH_GAS_PREFIX} Gas delivery not confirmed`)).toBe(true);
    expect(isEnoughGasNote("HTTP 500: proxy error")).toBe(false);
    expect(isEnoughGasNote(null)).toBe(false);
  });
  it("never calls an empty wallet already-funded when GoodDollar sends nothing", () => {
    expect(noSendPrefix("0")).toBe(NO_GAS_SENT_PREFIX);
    expect(noSendPrefix("870100830432")).toBe(ENOUGH_GAS_PREFIX);
    expect(noSendPrefix(null)).toBe(ENOUGH_GAS_PREFIX);
    expect(isEnoughGasNote(`${NO_GAS_SENT_PREFIX} Gas delivery not confirmed`)).toBe(false);
  });
  it("keeps both no-send answers out of the fresh-IP retry", () => {
    expect(RETRYABLE_FAILED_FILTER).toContain("not.like.ENOUGH_GAS%3A*");
    expect(RETRYABLE_FAILED_FILTER).toContain("not.like.NO_GAS_SENT%3A*");
  });
});

describe("wallets GoodDollar blocks after a coin send", () => {
  const now = Date.UTC(2026, 11, 22, 17, 0, 0);
  it("is not asked while the faucet ban lasts", () => {
    const banEnd = BigInt(Math.floor(Date.UTC(2026, 11, 25, 17, 18, 8) / 1000));
    expect(gasBlockedUntil(banEnd, null, now)).toBe(Date.UTC(2026, 11, 25, 17, 18, 8));
  });
  it("is not asked within 3 days of its last coin send", () => {
    expect(gasBlockedUntil(null, Date.UTC(2026, 11, 19, 22, 50, 0), now)).toBe(Date.UTC(2026, 11, 22, 23, 5, 0));
    expect(gasBlockedUntil(0n, Date.UTC(2026, 11, 19, 16, 0, 0), now)).toBeNull();
  });
  it("is asked normally with no ban and no recent send", () => {
    expect(gasBlockedUntil(0n, null, now)).toBeNull();
    expect(gasBlockedUntil(null, null, now)).toBeNull();
    expect(gasBlockedUntil(BigInt(Math.floor(now / 1000) - 60), null, now)).toBeNull();
  });
  it("is never sent back for a fresh-IP retry", () => {
    expect(recentSendNote(now).startsWith(RECENT_SEND_PREFIX)).toBe(true);
    expect(RETRYABLE_FAILED_FILTER).toContain("not.like.RECENT_SEND%3A*");
    expect(RETRYABLE_FAILED_FILTER).toContain("not.like.faucet%20abuse*");
  });
});

describe("proxy tunnel failures", () => {
  it("recognises a refused proxy tunnel so the faucet can be asked directly", () => {
    expect(isProxyTunnelFailure(new Error("error sending request for url (https://goodserver.gooddollar.org/verify/topWallet): client error (Connect): unsuccessful tunnel"))).toBe(true);
  });
  it("does not treat a faucet timeout as a proxy failure", () => {
    expect(isProxyTunnelFailure(new Error("Signal timed out."))).toBe(false);
  });
});
