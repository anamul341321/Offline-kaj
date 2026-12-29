import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const rules = readFileSync("firestore.rules", "utf8");

describe("firestore.rules hardened invariants", () => {
  it("uses rules_version 2 and default-deny catch-all", () => {
    expect(rules).toContain("rules_version = '2';");
    expect(rules).toMatch(/match \/\{document=\*\*\} \{\s*allow read, write: if false;\s*\}/);
  });

  it("enforces path ID hardening, email verification, and admin lookup without trusting unverified claims", () => {
    expect(rules).toContain("function isValidId(id)");
    expect(rules).toContain("^[a-zA-Z0-9_\\\\-]+$");
    expect(rules).toContain("request.auth.token.email_verified == true");
    expect(rules).toContain("exists(/databases/$(database)/documents/admins/$(request.auth.uid))");
  });

  it("declares validation blueprints for every active collection and gates every update with them", () => {
    for (const fn of [
      "isValidProfile",
      "isValidPublicSettings",
      "isValidClaimGroup",
      "isValidClaimWallet",
      "isValidClaimBatch",
      "isValidClaimRun",
      "isValidSweepJob",
    ]) {
      expect(rules).toContain(`function ${fn}(`);
    }
    expect(rules).toContain("affectedKeys().hasOnly(");
    expect(rules).toContain("request.time");
  });

  it("isolates PII and enforces owner-scoped list queries", () => {
    expect(rules).toContain("match /profiles/{userId}");
    expect(rules).toContain("match /daily_claim_groups/{groupId}");
    expect(rules).toContain("match /wallets/{walletId}");
    expect(rules).toContain("match /gd_claim_batches/{batchId}");
    expect(rules).toContain("match /daily_claim_runs/{runId}");
    expect(rules).toContain("match /celo_sweep_jobs/{jobId}");
    expect(rules).toContain("existing().ownerId == request.auth.uid");
    expect(rules).toContain("get(/databases/$(database)/documents/daily_claim_groups/$(groupId)).data.ownerId");
  });

  it("locks terminal statuses for non-admins", () => {
    expect(rules).toContain("isTerminalBatchStatus");
    expect(rules).toContain("isTerminalRunPhase");
    expect(rules).toContain("isTerminalSweepStatus");
  });
});
