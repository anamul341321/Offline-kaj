# goodapp2.live → Claim app

Receiver URL after publishing this project:
`https://gasless-goodies.lovable.app/api/public/receive-keys`

Configure the source app to send at **06:00, 16:00, and 18:00 Asia/Dhaka** (00:00, 10:00, and 12:00 UTC). The receiver does not pull from the source website: the supplied integration contract is push-only.

Use POST with `Authorization: Bearer <CLAIM_APP_TOKEN>` and JSON:
```json
{"sendId":"2026-11-19-06-whitelisted","kind":"whitelisted","batch":1,"totalBatches":1,"keys":["<wallet-private-key>"]}
```

- Send only from the source server over HTTPS. Never include wallet keys or the shared token in browser code, chat, logs, error reports, or analytics.
- Share the same `CLAIM_APP_TOKEN` through each project's secure secret form; do not paste the value in chat.
- Use up to 1,000 keys per request (about 4 requests for 4,000 keys) and up to 200 batches per send. Batch numbers start at 1. Up to 3 batches may be sent at the same time; wait up to 60 seconds for each reply.
- A reply of `{"received":0,"duplicate":true}` means that batch was already saved — treat it as success, do not resend.
- Use a new sendId for each scheduled delivery and reuse the same sendId and batch on retries. Do not reuse sendId between days or scheduled times.
- Whitelisted keys trigger separate Celo and XDC runs only after every batch arrives. Network whitelist and prior-claim evidence are checked by the existing worker, not trusted from the source tag.
- Non-whitelisted keys use `kind: "notWhitelisted"`; keep them separate and do not send transactions for this list.
- Admin grants delivery to existing email or connected-wallet accounts. Each send snapshots all permitted recipients at its first batch and creates separate owner-scoped copies; later grants do not receive earlier sends. Each owner sees only their current-day summary. Revoked accounts receive no further batches.
- Each send's duplicates are removed by wallet address, and a wallet already queued earlier in the same time slot is never queued again (repeat lists add only new wallets); later scheduled sends are allowed, and proven current-period claims are skipped without requesting or spending gas.
- The current-day summary counts received unique keys per delivery, not globally unique wallets across all three deliveries.
- Shared secret, recipient binding, publication, source scheduling and a real source-delivery check are still required.
## Control from GoodApp
URL: `https://gasless-goodies.lovable.app/api/public/claim-app-control` with the same `Authorization: Bearer <CLAIM_APP_TOKEN>` header, called only from the GoodApp server.

- `GET` → `{ paused, networks, runs: [{ runId, account, network, phase, receivedAt, total, success, alreadyClaimed, gasFailed, notWhitelisted, otherFailed, pending, canRetryGas }] }` for today's deliveries and any still running. Count-only: no addresses or keys.
- `POST {"action":"pause"}` / `{"action":"resume"}` — stops or restarts GoodApp claim lists (takes effect within about 1–2 minutes). New deliveries while paused are saved and wait.
- `POST {"action":"setNetworks","networks":["celo"]}` (or `["xdc"]`, `["celo","xdc"]`) — unfinished lists on a removed network pause; new deliveries only use the chosen networks.
- `POST {"action":"retryGasFailed"}` (optional `"runId"`) — finished lists with gas failures claim again and request gas automatically.
