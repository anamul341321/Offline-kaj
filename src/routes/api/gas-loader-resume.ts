import { createFileRoute } from "@tanstack/react-router";
import { verifyFirebaseBearer } from "@/lib/gas-loader/auth.server";
import { getWebshareConfig } from "@/lib/gas-loader/proxy.server";
import {
  resumeGasJob,
  type GasNetwork,
  type GasQueueStatus,
} from "@/lib/gas-loader/worker.server";

export const Route = createFileRoute("/api/gas-loader-resume")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const user = await verifyFirebaseBearer(request);
        if (!user) {
          return Response.json(
            { error: "unauthorized" },
            { status: 401, headers: { "Cache-Control": "no-store" } },
          );
        }
        if (!getWebshareConfig()) {
          return Response.json(
            { error: "Webshare proxy সেট করা নেই।" },
            { status: 503, headers: { "Cache-Control": "no-store" } },
          );
        }

        let body: Record<string, unknown>;
        try {
          body = (await request.json()) as Record<string, unknown>;
        } catch {
          return Response.json({ error: "invalid json" }, { status: 400 });
        }

        const jobId = typeof body.job_id === "string" ? body.job_id.trim() : "";
        if (!jobId || jobId.length > 128) {
          return Response.json({ error: "job_id required" }, { status: 400 });
        }
        const batchName = typeof body.batch_name === "string" ? body.batch_name.trim() : "Resumed";
        const rawNet = body.network;
        const network: GasNetwork =
          rawNet === "xdc" || rawNet === "fuse" || rawNet === "base" ? rawNet : "celo";
        const delayMs = Math.max(0, Math.min(15_000, Number(body.delay_ms ?? 3_000)));
        const rawWallets = Array.isArray(body.wallets) ? body.wallets : [];
        if (rawWallets.length === 0) {
          return Response.json({ error: "wallets[] required" }, { status: 400 });
        }

        const wallets = rawWallets
          .filter((w): w is Record<string, unknown> => Boolean(w) && typeof w === "object")
          .map((w) => {
            const st = w.status;
            const status: GasQueueStatus =
              st === "success" || st === "failed" || st === "processing" || st === "pending"
                ? st
                : "pending";
            return {
              wallet_address: typeof w.wallet_address === "string" ? w.wallet_address : "",
              status,
              tx_hash: typeof w.tx_hash === "string" ? w.tx_hash : null,
              error_message: typeof w.error_message === "string" ? w.error_message : null,
              processed_at: typeof w.processed_at === "string" ? w.processed_at : null,
              retried: Boolean(w.retried),
            };
          });

        const result = resumeGasJob({
          ownerId: user.uid,
          jobId,
          batchName,
          network,
          delayMs,
          wallets,
        });
        if (!result) {
          return Response.json({ error: "could not resume batch" }, { status: 404 });
        }
        return Response.json(result, { headers: { "Cache-Control": "no-store" } });
      },
    },
  },
});
