import { describe, expect, it, vi } from "vitest";
import { baseGasHasPriority } from "./gasPriority";

describe("temporary Base gas priority", () => {
  it("pauses other claims while an active ETH gas batch is prioritized", async () => {
    const request = vi.fn<typeof fetch>().mockResolvedValue(new Response(JSON.stringify([{ id: "base" }])));
    expect(await baseGasHasPriority("https://example.test", {}, request)).toBe(true);
    expect(request.mock.calls[0]?.[0]).toBe("https://example.test/rest/v1/gas_load_jobs?network=eq.base&status=in.(pending,running)&exclusive_priority=eq.true&select=id&limit=1");
  });
  it("automatically resumes other claims after every priority batch finishes", async () => {
    const request = vi.fn<typeof fetch>().mockResolvedValue(new Response("[]"));
    expect(await baseGasHasPriority("https://example.test", {}, request)).toBe(false);
  });
  it("does not resume from a failed priority read", async () => {
    const request = vi.fn<typeof fetch>().mockResolvedValue(new Response("unavailable", { status: 503 }));
    await expect(baseGasHasPriority("https://example.test", {}, request)).rejects.toThrow("Gas priority unavailable");
  });
});