import { createFileRoute } from "@tanstack/react-router";
import { verifyFirebaseBearer } from "@/lib/gas-loader/auth.server";
import { getClaimJobStatus } from "@/lib/gd-claim/worker.server";

export const Route = createFileRoute("/api/gd-claim-status")({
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
        const jobId = typeof body.job_id === "string" ? body.job_id.trim() : "";
        if (!jobId) {
          return Response.json({ error: "job_id required" }, { status: 400 });
        }
        const data = getClaimJobStatus(user.uid, jobId, body.include_wallets !== false);
        if (!data) {
          return Response.json({ job: null, wallets: [] }, { headers: { "Cache-Control": "no-store" } });
        }
        return Response.json(data, { headers: { "Cache-Control": "no-store" } });
      },
    },
  },
});
