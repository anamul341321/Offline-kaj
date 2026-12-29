import { createFileRoute } from '@tanstack/react-router';
import { secureEqual } from '@/lib/claim-app-rules';
import { claimAppControlAction, controlChange } from '@/lib/claim-app-control';

const headers = { 'Cache-Control': 'no-store' };

async function authorized(request: Request) {
  const token = process.env['CLAIM_APP_TOKEN'];
  if (!token) return false;
  const authorization = request.headers.get('authorization') ?? '';
  return authorization.length <= 4096 && await secureEqual(authorization, `Bearer ${token}`);
}

async function report(admin: any) {
  const { data, error } = await admin.rpc('claim_app_report');
  if (error) throw new Error('report unavailable');
  return data as { paused: boolean; networks: string[]; runs: { runId: string; canRetryGas: boolean }[] };
}

// GoodApp control panel: GET returns count-only results; POST pauses/resumes,
// chooses networks or retries gas failures. Never returns addresses or keys.
export const Route = createFileRoute('/api/public/claim-app-control')({
  server: { handlers: {
    GET: async ({ request }) => {
      if (!await authorized(request)) return Response.json({ error: 'Unauthorized' }, { status: 401, headers });
      try {
        const { supabaseAdmin: admin } = await import('@/integrations/supabase/client.server');
        return Response.json(await report(admin), { headers });
      } catch { return Response.json({ error: 'Unable to read results' }, { status: 503, headers }); }
    },
    POST: async ({ request }) => {
      if (!await authorized(request)) return Response.json({ error: 'Unauthorized' }, { status: 401, headers });
      let body: unknown;
      try {
        const text = await request.text();
        if (text.length > 2000) return Response.json({ error: 'Request too large' }, { status: 413, headers });
        body = JSON.parse(text);
      } catch { return Response.json({ error: 'Invalid request' }, { status: 400, headers }); }
      const parsed = claimAppControlAction.safeParse(body);
      if (!parsed.success) return Response.json({ error: 'Unknown action' }, { status: 400, headers });
      try {
        const { supabaseAdmin: admin } = await import('@/integrations/supabase/client.server');
        const change = controlChange(parsed.data);
        if (change) {
          const { data, error } = await admin.rpc('claim_app_apply_control', { p_paused: change.paused as boolean, p_networks: change.networks as string[] });
          if (error) throw error;
          return Response.json({ ok: true, ...(data as object) }, { headers });
        }
        // retryGasFailed: only completed GoodApp-delivered runs listed in the report.
        const current = await report(admin);
        const onlyRun = parsed.data.action === 'retryGasFailed' ? parsed.data.runId : undefined;
        const wanted = current.runs.filter(run => run.canRetryGas && (!onlyRun || run.runId === onlyRun)).map(run => run.runId);
        if (!wanted.length) return Response.json({ ok: true, retried: 0, runs: [] }, { headers });
        const { data: owners, error } = await admin.from('daily_claim_runs').select('id, owner_user_id').in('id', wanted);
        if (error) throw error;
        const { prepareGasRetry } = await import('@/lib/daily-claim-retry');
        const results = [];
        let retried = 0;
        for (const run of owners ?? []) {
          try {
            const result = await prepareGasRetry(admin, run.id, run.owner_user_id);
            retried += result.retried;
            results.push({ runId: run.id, retried: result.retried });
          } catch { results.push({ runId: run.id, retried: 0 }); }
        }
        return Response.json({ ok: true, retried, runs: results }, { headers });
      } catch { return Response.json({ error: 'Action failed, try again' }, { status: 503, headers }); }
    },
  } },
});
