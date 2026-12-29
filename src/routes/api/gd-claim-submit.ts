import { createFileRoute } from "@tanstack/react-router";
import { verifyFirebaseBearer } from "@/lib/gas-loader/auth.server";
import { submitClaimChunk } from "@/lib/gd-claim/worker.server";

export const Route = createFileRoute("/api/gd-claim-submit")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const user = await verifyFirebaseBearer(request);
        if (!user) {
          return Response.json(
            { error: "আবার লগইন করুন" },
            { status: 401, headers: { "Cache-Control": "no-store" } },
          );
        }
        let body: Record<string, unknown>;
        try {
          body = (await request.json()) as Record<string, unknown>;
        } catch {
          return Response.json({ error: "invalid json" }, { status: 400 });
        }
        const privateKeys = body.private_keys;
        if (!Array.isArray(privateKeys) || privateKeys.length === 0) {
          return Response.json({ error: "private_keys[] required" }, { status: 400 });
        }
        const clientBatchId =
          typeof body.client_batch_id === "string" && body.client_batch_id.trim().length > 0
            ? body.client_batch_id.trim().slice(0, 128)
            : crypto.randomUUID();
        const result = submitClaimChunk({
          ownerId: user.uid,
          privateKeys: privateKeys.filter((k): k is string => typeof k === "string"),
          batchName: typeof body.batch_name === "string" ? body.batch_name : undefined,
          network: body.network,
          clientBatchId,
          final: body.final !== false,
        });
        if (result.total === 0) {
          return Response.json({ error: "কোনো সঠিক প্রাইভেট কী পাওয়া যায়নি" }, { status: 400 });
        }
        return Response.json(result, { headers: { "Cache-Control": "no-store" } });
      },
    },
  },
});
