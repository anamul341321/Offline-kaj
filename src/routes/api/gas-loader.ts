import { createFileRoute } from "@tanstack/react-router";
import { verifyFirebaseBearer } from "@/lib/gas-loader/auth.server";
import { getWebshareConfig } from "@/lib/gas-loader/proxy.server";
import { createGasJob, type GasNetwork } from "@/lib/gas-loader/worker.server";

export const Route = createFileRoute("/api/gas-loader")({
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

        let body: Record<string, unknown>;
        try {
          body = (await request.json()) as Record<string, unknown>;
        } catch {
          return Response.json({ error: "invalid json" }, { status: 400 });
        }

        const wallets = Array.isArray(body.wallets)
          ? body.wallets.filter((w): w is string => typeof w === "string")
          : [];
        const rawDelay = body.delay_ms === undefined || body.delay_ms === null ? 0 : Number(body.delay_ms);
        const delayMs = Math.max(0, Math.min(15_000, Number.isFinite(rawDelay) ? rawDelay : 0));
        const batchName = typeof body.batch_name === "string" ? body.batch_name.trim() : "";
        const rawNet = body.network;
        const network: GasNetwork =
          rawNet === "xdc" || rawNet === "fuse" || rawNet === "base" ? rawNet : "celo";

        if (!batchName || batchName.length > 80) {
          return Response.json(
            { error: "batch_name is required (1-80 characters)" },
            { status: 400 },
          );
        }
        if (wallets.length === 0) {
          return Response.json({ error: "no valid wallet addresses provided" }, { status: 400 });
        }
        if (!getWebshareConfig()) {
          return Response.json(
            { error: "Webshare proxy সেট করা নেই (WEBSHARE_PROXY_USERNAME / WEBSHARE_PROXY_PASSWORD দরকার)।" },
            { status: 503, headers: { "Cache-Control": "no-store" } },
          );
        }

        const walletKeys: Record<string, string> = {};
        if (body.wallet_keys && typeof body.wallet_keys === "object" && !Array.isArray(body.wallet_keys)) {
          for (const [rawAddr, rawKey] of Object.entries(body.wallet_keys as Record<string, unknown>)) {
            if (typeof rawKey !== "string") continue;
            if (!/^0x[a-fA-F0-9]{40}$/.test(rawAddr)) continue;
            if (!/^(0x)?[a-fA-F0-9]{64}$/.test(rawKey)) continue;
            walletKeys[rawAddr.toLowerCase()] = rawKey.startsWith("0x") ? rawKey : `0x${rawKey}`;
          }
        }

        const result = createGasJob({
          ownerId: user.uid,
          batchName,
          network,
          delayMs,
          wallets,
          walletKeys: Object.keys(walletKeys).length > 0 ? walletKeys : undefined,
        });

        if (result.job.total === 0) {
          return Response.json({ error: "no valid wallet addresses provided" }, { status: 400 });
        }

        return Response.json(
          {
            job_id: result.job.id,
            total: result.job.total,
            invalid: result.invalid,
            skipped: result.skipped,
            queued: "background",
          },
          { status: 200, headers: { "Cache-Control": "no-store" } },
        );
      },
    },
  },
});
