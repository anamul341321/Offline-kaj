# Security Specification — Firestore Rules

## Data Invariants

1. Every user-owned document (`profiles`, `daily_claim_groups`, `wallets`, `gd_claim_batches`, `daily_claim_runs`, `celo_sweep_jobs`) MUST have `ownerId == request.auth.uid` on create and keep `ownerId` immutable on update.
2. All writes by standard users require a verified email (`request.auth.token.email_verified == true`).
3. Every single-document path ID (`userId`, `groupId`, `walletId`, `batchId`, `runId`, `jobId`, `adminId`, `settingId`) MUST match `^[a-zA-Z0-9_\-]+$` and be `<= 128` characters.
4. Subcollection `/daily_claim_groups/{groupId}/wallets/{walletId}` MUST verify the parent group exists and belongs to `request.auth.uid` via `get()`.
5. PII in `/profiles/{userId}` MUST be readable and writable only by the owner (`request.auth.uid == userId`) or a verified admin.
6. Only `/settings/public` is readable without authentication (non-PII `all_tools_enabled` and `notice_message`); only a verified admin can mutate it.
7. `/admins/{adminId}` is readable only by its owner or an admin and is never client-writable.
8. Every `allow list` rule enforces `resource.data.ownerId == request.auth.uid || isAdmin()` — never trusting client filters.
9. Every `create` enforces `hasAll` + `hasOnly`, every `update` enforces `isValid[Entity]` + `affectedKeys().hasOnly(...)`.
10. Terminal statuses (`completed`, `failed`, `cancelled`) on `gd_claim_batches`, `daily_claim_runs`, and `celo_sweep_jobs` cannot be mutated by non-admins.
11. All timestamps (`createdAt`, `updatedAt`) MUST equal `request.time` on creation/update; `createdAt` is immutable on update.
12. All strings and numbers enforce strict type and size/range bounds.

## Dirty Dozen Adversarial Payloads (Expected: PERMISSION_DENIED)

1. Unauthenticated write to `/profiles/user1`
2. Unauthenticated read of `/profiles/user1` (PII leak attempt)
3. Authenticated user spoofing `ownerId: "victim-uid"` on `/daily_claim_groups/g1`
4. Shadow field injection `{ ...validGroup, isAdmin: true }` on create
5. Unverified email spoof with admin email string (`email_verified: false`) writing `/settings/public`
6. Invalid oversized document ID (`"a".repeat(200)`) on `/daily_claim_groups/{id}`
7. Creating `/daily_claim_groups/otherGroup/wallets/w1` under another user's group
8. Non-owner updating `/gd_claim_batches/b1`
9. Updating `ownerId` or `createdAt` on an existing `/daily_claim_groups/g1`
10. Mutating a terminal batch (`status: "completed"`) as a non-admin user
11. Passing a client-forged `createdAt` timestamp instead of `serverTimestamp()`
12. Value poisoning: writing `notice_message` > 1000 chars or non-boolean `all_tools_enabled` on `/settings/public`
