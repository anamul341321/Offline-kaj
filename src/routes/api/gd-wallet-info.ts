import { createFileRoute } from "@tanstack/react-router";
import { inspectWallets, type WalletInfoMode } from "@/lib/gd-claim/worker.server";

export const Route = createFileRoute("/api/gd-wallet-info")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let body: Record<string, unknown>;
        try {
          body = (await request.json()) as Record<string, unknown>;
        } catch {
          return Response.json({ error: "invalid json" }, { status: 400 });
        }
        const addresses = body.addresses;
        if (!Array.isArray(addresses) || addresses.length === 0) {
          return Response.json({ error: "addresses[] required" }, { status: 400 });
        }
        if (addresses.length > 500) {
          return Response.json({ error: "max 500 addresses per request" }, { status: 400 });
        }
        const mode: WalletInfoMode =
          body.mode === "kyc_only" || body.mode === "balance_only" ? body.mode : "full";
        try {
          const data = await inspectWallets(addresses, mode, body.network);
          return Response.json(data, { headers: { "Cache-Control": "no-store" } });
        } catch (e) {
          return Response.json(
            { error: e instanceof Error ? e.message : "wallet check failed" },
            { status: 500 },
          );
        }
      },
    },
  },
});
