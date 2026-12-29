import { createFileRoute } from "@tanstack/react-router";
import { verifyFirebaseBearer } from "@/lib/gas-loader/auth.server";
import { cancelOwnerGasJob } from "@/lib/gas-loader/worker.server";

export const Route = createFileRoute("/api/gas-loader-cancel")({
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

        let jobId = "";
        try {
          const body = (await request.json()) as { jobId?: unknown; job_id?: unknown };
          jobId = String(body.jobId ?? body.job_id ?? "").trim();
        } catch {
          return Response.json({ error: "invalid json" }, { status: 400 });
        }

        if (!jobId || !/^[0-9a-f-]{36}$/i.test(jobId)) {
          return Response.json({ error: "invalid jobId" }, { status: 400 });
        }

        const result = cancelOwnerGasJob(user.uid, jobId);
        if (!result) {
          return Response.json({ error: "not found" }, { status: 404 });
        }

        return Response.json(result, {
          status: 200,
          headers: { "Cache-Control": "no-store" },
        });
      },
    },
  },
});
