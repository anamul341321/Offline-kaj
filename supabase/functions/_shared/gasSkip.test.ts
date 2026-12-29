import { describe, expect, it } from "vitest";
import { gasSkipDays, splitAlreadyDelivered, GAS_SKIPPED_NOTE } from "./gasSkip.ts";

describe("skip wallets that already got gas", () => {
  it("does not request gas again for a wallet that already received it", () => {
    const { fresh, skipped } = splitAlreadyDelivered(["0xAAA", "0xbbb", "0xCcc"], ["0xaaa", "0xccc"]);
    expect(fresh).toEqual(["0xbbb"]);
    expect(skipped).toEqual(["0xAAA", "0xCcc"]);
  });
  it("requests every wallet when none received gas before", () => {
    expect(splitAlreadyDelivered(["0x1", "0x2"], []).fresh).toEqual(["0x1", "0x2"]);
  });
  it("skips on Base only, where the faucet pays once per 30 days", () => {
    expect(gasSkipDays("base")).toBe(30);
    expect(gasSkipDays("celo")).toBe(0);
    expect(gasSkipDays("xdc")).toBe(0);
  });
  it("marks skipped wallets so they are never retried", () => {
    expect(GAS_SKIPPED_NOTE.startsWith("ENOUGH_GAS:")).toBe(true);
  });
});
