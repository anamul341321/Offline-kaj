import { t as createServerRpc } from "./createServerRpc-Gm1yLNrS.mjs";
import { i as createServerFn } from "./server-Dqaw8piB.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-DcOrlxMG.mjs";
import { prepareGasRetry } from "./daily-claim-retry-D9JKHyNJ.mjs";
// node_modules/.nitro/vite/services/ssr/assets/dailyClaim.functions-CFpa4XS4.js
var retryDailyGasFailures_createServerFn_handler = createServerRpc({
	id: "33a8beaae78853a1c59384509b4213be243da636c33e601d57689bd57b075470",
	name: "retryDailyGasFailures",
	filename: "src/lib/dailyClaim.functions.ts"
}, (opts) => retryDailyGasFailures.__executeServer(opts));
var retryDailyGasFailures = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input) => {
	if (!/^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i.test(input.runId)) throw new Error("Invalid batch");
	return input;
}).handler(retryDailyGasFailures_createServerFn_handler, async ({ data, context }) => {
	const { data: owned, error } = await context.supabase.from("daily_claim_runs").select("id").eq("id", data.runId).eq("owner_user_id", context.userId).maybeSingle();
	if (error || !owned) throw new Error("Batch not found");
	const { supabaseAdmin } = await import("./client.server-Crc7fIyN.mjs");
	const result = await prepareGasRetry(supabaseAdmin, data.runId, context.userId);
	await supabaseAdmin.functions.invoke("daily-claim-worker", { body: { run_id: result.runId } }).catch(() => void 0);
	return result;
});
export { retryDailyGasFailures_createServerFn_handler };
