import { describe, expect, it } from "vitest";
import { selectGasJobs, spreadAcrossJobs } from "./lanes";

describe("spreadAcrossJobs", () => {
  it("starts lanes at different batches but still visits every batch", () => {
    const jobs = ["a", "b", "c", "d"];
    expect(spreadAcrossJobs(jobs, 20, () => 0)).toEqual(["a", "b", "c", "d"]);
    expect(spreadAcrossJobs(jobs, 20, () => 0.5)).toEqual(["c", "d", "a", "b"]);
    expect(spreadAcrossJobs(jobs, 20, () => 0.99)).toEqual(["d", "a", "b", "c"]);
    expect(spreadAcrossJobs(["a"], 20, () => 0.9)).toEqual(["a"]);
  });
});

describe("selectGasJobs", () => {
  it("keeps every other batch waiting while Base has exclusive priority", () => {
    const base = { id: "base", exclusive_priority: true };
    const xdc = { id: "xdc", exclusive_priority: false };
    const celo = { id: "celo", exclusive_priority: false };
    expect(selectGasJobs([xdc, base, celo])).toEqual([base]);
  });

  it("returns all active batches after the exclusive batch has completed", () => {
    const waiting = [
      { id: "xdc", exclusive_priority: false },
      { id: "celo", exclusive_priority: false },
    ];
    expect(selectGasJobs(waiting)).toEqual(waiting);
  });
});
