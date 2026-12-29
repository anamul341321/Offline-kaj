import { createFileRoute } from "@tanstack/react-router";
import { verifyFirebaseBearer } from "@/lib/gas-loader/auth.server";
import {
  checkCeloBalances,
  getCeloBatchStatus,
  getLatestCeloSweep,
  quoteCeloBatchJob,
  stopCeloBatchJob,
  stopCeloSweep,
  submitCeloBatchJob,
  submitCeloSweep,
} from "@/lib/celo-tools/worker.server";

export const Route = createFileRoute("/api/celo-tools")({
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
            case "balance_check": {
              const inputs = Array.isArray(body.inputs) ? body.inputs.map(String) : [];
              return Response.json(await checkCeloBalances(inputs), {
                headers: { "Cache-Control": "no-store" },
              });
            }
            case "sweep_submit": {
              const keys = Array.isArray(body.keys) ? body.keys.map(String) : [];
              const receiver = typeof body.receiver === "string" ? body.receiver : "";
              const res = submitCeloSweep(user.uid, keys, receiver);
              return Response.json(res, { status: "error" in res ? 400 : 200 });
            }
            case "sweep_status": {
              const jobId = typeof body.job_id === "string" ? body.job_id : null;
              return Response.json(getLatestCeloSweep(user.uid, jobId), {
                headers: { "Cache-Control": "no-store" },
              });
            }
            case "sweep_stop": {
              const jobId = typeof body.job_id === "string" ? body.job_id : "";
              const res = stopCeloSweep(user.uid, jobId);
              return Response.json(res, { status: "error" in res ? 404 : 200 });
            }
            case "batch_quote": {
              const key = typeof body.key === "string" ? body.key : "";
              const recipients = Array.isArray(body.recipients) ? body.recipients.map(String) : [];
              const amount = typeof body.amount === "string" ? body.amount : "";
              return Response.json(await quoteCeloBatchJob(key, recipients, amount), {
                headers: { "Cache-Control": "no-store" },
              });
            }
            case "batch_submit": {
              const key = typeof body.key === "string" ? body.key : "";
              const recipients = Array.isArray(body.recipients) ? body.recipients.map(String) : [];
              const amount = typeof body.amount === "string" ? body.amount : "";
              const clientId = typeof body.clientId === "string" ? body.clientId : "";
              return Response.json(
                submitCeloBatchJob(user.uid, key, recipients, amount, clientId),
                { headers: { "Cache-Control": "no-store" } },
              );
            }
            case "batch_status": {
              const jobId = typeof body.job_id === "string" ? body.job_id : null;
              return Response.json(getCeloBatchStatus(user.uid, jobId), {
                headers: { "Cache-Control": "no-store" },
              });
            }
            case "batch_stop": {
              const jobId = typeof body.job_id === "string" ? body.job_id : "";
              const res = stopCeloBatchJob(user.uid, jobId);
              return Response.json(res, { status: "error" in res ? 404 : 200 });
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
