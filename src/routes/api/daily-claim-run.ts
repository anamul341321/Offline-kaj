import { createFileRoute } from "@tanstack/react-router";
import { verifyFirebaseBearer } from "@/lib/gas-loader/auth.server";
import { retryDailyRunGas, triggerDailyGroupNow } from "@/lib/daily-claim/worker.server";

export const Route = createFileRoute("/api/daily-claim-run")({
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
        let body: Record<string, unknown> = {};
        try {
          body = (await request.json()) as Record<string, unknown>;
        } catch {
          return Response.json({ error: "invalid json" }, { status: 400 });
        }

        if (body.action === "retry_gas") {
          const runId = typeof body.run_id === "string" ? body.run_id : "";
          const res = retryDailyRunGas(user.uid, runId);
          return Response.json(res, { status: "error" in res ? 400 : 200 });
        }

        const groupId = typeof body.group_id === "string" ? body.group_id : "";
        const res = triggerDailyGroupNow(user.uid, groupId);
        return Response.json(res, { status: "error" in res ? 400 : 200 });
      },
    },
  },
});
