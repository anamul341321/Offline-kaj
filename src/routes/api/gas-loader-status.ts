import { createFileRoute } from "@tanstack/react-router";
import { verifyFirebaseBearer } from "@/lib/gas-loader/auth.server";
import { getOwnerGasJob } from "@/lib/gas-loader/worker.server";

async function handleStatus(request: Request) {
  const user = await verifyFirebaseBearer(request);
  if (!user) {
    return Response.json(
      { error: "unauthorized" },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }

  let jobId: string | null = null;
  if (request.method === "POST") {
    try {
      const body = (await request.json()) as { job_id?: unknown };
      if (typeof body.job_id === "string" && body.job_id.trim()) jobId = body.job_id.trim();
    } catch {
      // Ignore invalid body and fall back to query param / latest job.
    }
  }
  if (!jobId) {
    const url = new URL(request.url);
    jobId = url.searchParams.get("job_id") || url.searchParams.get("id");
  }

  const data = getOwnerGasJob(user.uid, jobId);
  return Response.json(data, {
    status: 200,
    headers: { "Cache-Control": "no-store" },
  });
}

export const Route = createFileRoute("/api/gas-loader-status")({
  server: {
    handlers: {
      GET: ({ request }) => handleStatus(request),
      POST: ({ request }) => handleStatus(request),
    },
  },
});
