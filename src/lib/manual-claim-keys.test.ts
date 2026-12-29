import { describe, expect, it } from "vitest";
import { parseClaimKeys } from "./manual-claim-keys";

describe("large manual claim key parsing", () => {
  it("accepts 13,075 unique keys without deriving wallet addresses", () => {
    const input = Array.from({ length: 13075 }, (_, i) => (i + 1).toString(16).padStart(64, "0")).join("\n");
    const result = parseClaimKeys(input);
    expect(result.keys).toHaveLength(13075);
    expect(result.invalid).toBe(0);
    expect(result.keys[0]).toBe(`0x${"0".repeat(63)}1`);
  });

  it("rejects the unusable all-zero key", () => {
    const result = parseClaimKeys("0".repeat(64));
    expect(result.keys).toHaveLength(0);
    expect(result.invalid).toBe(1);
  });

  it("deduplicates prefix and letter-case variants of the same private key", () => {
    const key = "a".repeat(64);
    const result = parseClaimKeys(`${key}\n0x${key.toUpperCase()}\nnot-a-key`);
    expect(result.keys).toEqual([`0x${key}`]);
    expect(result.invalid).toBe(1);
  });
});
