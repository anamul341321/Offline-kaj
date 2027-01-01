import { createFileRoute } from "@tanstack/react-router";
import { verifyFirebaseBearer } from "@/lib/gas-loader/auth.server";
import {
  createBaseEthJob,
  getBaseEthStatus,
  startBaseEthJob,
  stopBaseEthJob,
  uploadBaseEthChunk,
} from "@/lib/base-eth/local-worker.server";

export const Route = createFileRoute("/api/base-eth")({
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
          return Response.json(
            { error: "invalid json" },
            { status: 400, headers: { "Cache-Control": "no-store" } },
          );
        }

        const action = typeof body.action === "string" ? body.action : "";
        try {
          switch (action) {
            case "status": {
              const jobId = typeof body.jobId === "string" ? body.jobId : null;
              const page = typeof body.page === "number" ? body.page : 0;
              return Response.json(getBaseEthStatus(user.uid, jobId, page), {
                headers: { "Cache-Control": "no-store" },
              });
            }
            case "create": {
              const clientId = typeof body.clientId === "string" ? body.clientId.trim() : "";
              const receiver = typeof body.receiver === "string" ? body.receiver.trim() : "";
              const amount = typeof body.amount === "string" ? body.amount.trim() : "";
              if (!clientId) {
                return Response.json(
                  { error: "clientId required" },
                  { status: 400, headers: { "Cache-Control": "no-store" } },
                );
              }
              return Response.json(createBaseEthJob(user.uid, clientId, receiver, amount), {
                headers: { "Cache-Control": "no-store" },
              });
            }
            case "upload": {
              const jobId = typeof body.jobId === "string" ? body.jobId.trim() : "";
              const keys = Array.isArray(body.keys)
                ? body.keys.filter((k): k is string => typeof k === "string")
                : [];
              if (!jobId || keys.length === 0) {
                return Response.json(
                  { error: "jobId and keys required" },
                  { status: 400, headers: { "Cache-Control": "no-store" } },
                );
              }
              return Response.json(uploadBaseEthChunk(user.uid, jobId, keys), {
                headers: { "Cache-Control": "no-store" },
              });
            }
            case "start": {
              const jobId = typeof body.jobId === "string" ? body.jobId.trim() : "";
              if (!jobId) {
                return Response.json(
                  { error: "jobId required" },
                  { status: 400, headers: { "Cache-Control": "no-store" } },
                );
              }
              return Response.json(startBaseEthJob(user.uid, jobId), {
                headers: { "Cache-Control": "no-store" },
              });
            }
            case "stop": {
              const jobId = typeof body.jobId === "string" ? body.jobId.trim() : "";
              if (!jobId) {
                return Response.json(
                  { error: "jobId required" },
                  { status: 400, headers: { "Cache-Control": "no-store" } },
                );
              }
              return Response.json(stopBaseEthJob(user.uid, jobId), {
                headers: { "Cache-Control": "no-store" },
              });
            }
            default:
              return Response.json(
                { error: "invalid action" },
                { status: 400, headers: { "Cache-Control": "no-store" } },
              );
          }
        } catch (e) {
          return Response.json(
            { error: e instanceof Error ? e.message : "Base ETH error" },
            { status: 400, headers: { "Cache-Control": "no-store" } },
          );
        }
      },
    },
  },
});
