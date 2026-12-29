import { createFileRoute } from "@tanstack/react-router";
import { verifyFirebaseBearer } from "@/lib/gas-loader/auth.server";
import {
  createGdCollectJob,
  getGdCollectStatus,
  startGdCollectJob,
  stopGdCollectJob,
  uploadGdCollectKeys,
} from "@/lib/celo-tools/worker.server";

export const Route = createFileRoute("/api/gd-collection")({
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

        try {
          switch (body.action) {
            case "create": {
              const clientId = typeof body.clientId === "string" ? body.clientId : "";
              const name = typeof body.name === "string" ? body.name : "G$ সংগ্রহ";
              const network = body.network === "xdc" ? "xdc" : "celo";
              const receiver = typeof body.receiver === "string" ? body.receiver : "";
              return Response.json(
                createGdCollectJob(user.uid, clientId, name, network, receiver),
                { headers: { "Cache-Control": "no-store" } },
              );
            }
            case "upload": {
              const jobId = typeof body.jobId === "string" ? body.jobId : "";
              const keys = Array.isArray(body.keys) ? body.keys.map(String) : [];
              return Response.json(uploadGdCollectKeys(user.uid, jobId, keys), {
                headers: { "Cache-Control": "no-store" },
              });
            }
            case "start": {
              const jobId = typeof body.jobId === "string" ? body.jobId : "";
              return Response.json(startGdCollectJob(user.uid, jobId), {
                headers: { "Cache-Control": "no-store" },
              });
            }
            case "stop": {
              const jobId = typeof body.jobId === "string" ? body.jobId : "";
              return Response.json(stopGdCollectJob(user.uid, jobId), {
                headers: { "Cache-Control": "no-store" },
              });
            }
            case "status": {
              const jobId = typeof body.jobId === "string" ? body.jobId : null;
              const page = Math.max(0, Number(body.page) || 0);
              return Response.json(getGdCollectStatus(user.uid, jobId, page), {
                headers: { "Cache-Control": "no-store" },
              });
            }
            default:
              return Response.json({ error: "invalid action" }, { status: 400 });
          }
        } catch (e) {
          return Response.json(
            { error: e instanceof Error ? e.message : "server error" },
            { status: 400, headers: { "Cache-Control": "no-store" } },
          );
        }
      },
    },
  },
});
