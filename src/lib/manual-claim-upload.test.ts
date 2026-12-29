import { describe, expect, it } from "vitest";
import { ManualClaimUploadError, uploadManualClaimKeys } from "./manual-claim-upload";

const keys = (count: number) => Array.from({ length: count }, (_, i) => `key-${i}`);
const options = (count: number, request: typeof fetch) => ({
  keys: keys(count),
  batchName: "Large batch",
  network: "celo",
  token: "test-token",
  endpoint: "https://example.test/submit",
  resume: null,
  request,
  retryDelayMs: 0,
});

describe("manual claim unlimited chunked upload", () => {
  it("accepts 13,075 keys as one batch in fourteen bounded requests", async () => {
    const bodies: any[] = [];
    const request = (async (_input: RequestInfo | URL, init?: RequestInit) => {
      const body = JSON.parse(String(init?.body));
      bodies.push(body);
      return Response.json({ job_id: "job-1", total: 13075, complete: body.final });
    }) as typeof fetch;

    const result = await uploadManualClaimKeys(options(13075, request));
    expect(result).toEqual({ jobId: "job-1", total: 13075 });
    expect(bodies).toHaveLength(14);
    expect(bodies[0].private_keys).toHaveLength(1000);
    expect(bodies[13].private_keys).toHaveLength(75);
    expect(bodies.slice(0, 13).every((body) => body.final === false)).toBe(true);
    expect(bodies[13].final).toBe(true);
    expect(new Set(bodies.map((body) => body.client_batch_id)).size).toBe(1);
  });

  it("retries the identical chunk after a temporary HTTP 546", async () => {
    const bodies: any[] = [];
    let calls = 0;
    const request = (async (_input: RequestInfo | URL, init?: RequestInit) => {
      calls++;
      const body = JSON.parse(String(init?.body));
      bodies.push(body);
      if (calls === 2) return Response.json({ error: "CPU time exceeded" }, { status: 546 });
      return Response.json({ job_id: "job-1", complete: body.final });
    }) as typeof fetch;

    await uploadManualClaimKeys(options(1001, request));
    expect(calls).toBe(3);
    expect(bodies[1]).toEqual(bodies[2]);
  });

  it("resumes after the last saved chunk instead of creating a duplicate batch", async () => {
    let fail = true;
    const request = (async (_input: RequestInfo | URL, init?: RequestInit) => {
      const body = JSON.parse(String(init?.body));
      if (fail && body.private_keys[0] === "key-1000") {
        return Response.json({ error: "save failed" }, { status: 400 });
      }
      return Response.json({ job_id: "job-1", complete: body.final });
    }) as typeof fetch;

    const first = uploadManualClaimKeys(options(2001, request));
    const error = await first.catch((value) => value) as ManualClaimUploadError;
    expect(error).toBeInstanceOf(ManualClaimUploadError);
    expect(error.state.nextChunk).toBe(1);

    fail = false;
    const resumedBodies: any[] = [];
    const resumedRequest = (async (_input: RequestInfo | URL, init?: RequestInit) => {
      const body = JSON.parse(String(init?.body));
      resumedBodies.push(body);
      return Response.json({ job_id: "job-1", complete: body.final });
    }) as typeof fetch;
    await uploadManualClaimKeys({ ...options(2001, resumedRequest), resume: error.state });
    expect(resumedBodies).toHaveLength(2);
    expect(resumedBodies[0].private_keys[0]).toBe("key-1000");
    expect(resumedBodies[0].client_batch_id).toBe(error.state.clientBatchId);
  });
});
