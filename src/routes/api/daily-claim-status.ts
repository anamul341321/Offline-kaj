import { createFileRoute } from "@tanstack/react-router";
import { verifyFirebaseBearer } from "@/lib/gas-loader/auth.server";
import { getDailyGroupDetail, getDailyStatus } from "@/lib/daily-claim/worker.server";

export const Route = createFileRoute("/api/daily-claim-status")({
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
          body = {};
        }

        const detailGroupId =
          typeof body.detail_group_id === "string" ? body.detail_group_id.trim() : "";
        if (detailGroupId) {
          const rawKind = body.detail_kind;
          const kind =
            rawKind === "items" || rawKind === "failed" || rawKind === "success" || rawKind === "all"
              ? rawKind
              : "all";
          const detail = getDailyGroupDetail(user.uid, detailGroupId, kind);
          if (!detail) {
            return Response.json({ error: "not found" }, { status: 404 });
          }
          return Response.json(detail, { headers: { "Cache-Control": "no-store" } });
        }

        return Response.json(getDailyStatus(user.uid), {
          headers: { "Cache-Control": "no-store" },
        });
      },
      GET: async ({ request }) => {
        const user = await verifyFirebaseBearer(request);
        if (!user) {
          return Response.json(
            { error: "unauthorized" },
            { status: 401, headers: { "Cache-Control": "no-store" } },
          );
        }
        return Response.json(getDailyStatus(user.uid), {
          headers: { "Cache-Control": "no-store" },
        });
      },
    },
  },
});
