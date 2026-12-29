import { a as array, d as object, f as string, p as uuid } from "../_libs/@lovable.dev/mcp-js+[...].mjs";
import { t as createServerRpc } from "./createServerRpc-BlpjvCme.mjs";
import { i as createServerFn } from "./server-BRxPw4fF.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-cWRqY7-5.mjs";
import { i as MAX_CELO_RECIPIENTS } from "./rules-EjEONGH9.mjs";
// node_modules/.nitro/vite/services/ssr/assets/celoBatch.functions-Dy8oEW42.js
var sendSchema = object({
	key: string().regex(/^(0x)?[a-fA-F0-9]{64}$/),
	recipients: array(string().max(42)).min(1).max(MAX_CELO_RECIPIENTS),
	amount: string().max(80)
});
var quoteCeloBatch_createServerFn_handler = createServerRpc({
	id: "c0f2e532a017b9af280b225c795af040e85003ec77e518a445c40acd52ecb4e8",
	name: "quoteCeloBatch",
	filename: "src/lib/celoBatch.functions.ts"
}, (opts) => quoteCeloBatch.__executeServer(opts));
var quoteCeloBatch = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(sendSchema).handler(quoteCeloBatch_createServerFn_handler, async ({ data }) => {
	const { estimateCeloSend } = await import("./transfer.server-vnFpVOyk.mjs");
	return estimateCeloSend(data.key.startsWith("0x") ? data.key : "0x" + data.key, data.recipients, data.amount);
});
var submitCeloBatch_createServerFn_handler = createServerRpc({
	id: "dc83184ac0a7a91557462fb07984d98e95d6e198ef51a4be3d28bb1fa40ebd8b",
	name: "submitCeloBatch",
	filename: "src/lib/celoBatch.functions.ts"
}, (opts) => submitCeloBatch.__executeServer(opts));
var submitCeloBatch = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(sendSchema.extend({ clientId: uuid() })).handler(submitCeloBatch_createServerFn_handler, async ({ data, context }) => {
	const { data: existing, error: existingError } = await context.supabase.from("celo_batch_jobs").select("id").eq("owner_user_id", context.userId).eq("client_id", data.clientId).maybeSingle();
	if (existingError) throw new Error("আগের অনুরোধ পরীক্ষা করা যায়নি");
	if (existing) return { id: existing.id };
	const key = data.key.startsWith("0x") ? data.key : "0x" + data.key;
	const { estimateCeloSend } = await import("./transfer.server-vnFpVOyk.mjs");
	const quote = await estimateCeloSend(key, data.recipients, data.amount);
	if (!quote.sufficient) throw new Error(`মূল ওয়ালেটে অন্তত ${quote.required} CELO প্রয়োজন; গ্যাসের খরচসহ`);
	const { encryptCollectionKey } = await import("./crypto.server-B6j_son8.mjs");
	const encrypted = await encryptCollectionKey(key);
	const { supabaseAdmin } = await import("./client.server-Crc7fIyN.mjs");
	const { data: id, error } = await supabaseAdmin.rpc("create_celo_batch", {
		p_owner: context.userId,
		p_client: data.clientId,
		p_sender: quote.sender,
		p_key: encrypted,
		p_amount: quote.amount,
		p_recipients: quote.recipients
	});
	if (error || !id) throw new Error("ব্যাচ চালু হয়নি; এই মূল ওয়ালেটে অন্য ব্যাচ চলছে কি না দেখুন");
	const { processCeloWave } = await import("./worker.server-C58RALEe.mjs");
	await processCeloWave();
	return { id };
});
var celoBatchStatus_createServerFn_handler = createServerRpc({
	id: "e70cd097e5bddba56d24d2b2d031e3a38ea8cb67af304650376664ddeb2e549d",
	name: "celoBatchStatus",
	filename: "src/lib/celoBatch.functions.ts"
}, (opts) => celoBatchStatus.__executeServer(opts));
var celoBatchStatus = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(object({ jobId: uuid().optional() })).handler(celoBatchStatus_createServerFn_handler, async ({ data, context }) => {
	let query = context.supabase.from("celo_batch_jobs").select("id,sender_address,amount,total,status,last_error,created_at,finished_at").eq("owner_user_id", context.userId);
	if (data.jobId) query = query.eq("id", data.jobId);
	const { data: job, error } = await query.order("created_at", { ascending: false }).limit(1).maybeSingle();
	if (error) throw new Error("ফলাফল দেখা যাচ্ছে না");
	if (!job) return {
		job: null,
		chunks: []
	};
	const { data: chunks, error: readError } = await context.supabase.from("celo_batch_chunks").select("id,position,recipients,status,tx_hash,error_message").eq("job_id", job.id).eq("owner_user_id", context.userId).order("position").limit(200);
	if (readError) throw new Error("প্রাপকদের ফলাফল দেখা যাচ্ছে না");
	return {
		job,
		chunks: chunks ?? []
	};
});
var stopCeloBatch_createServerFn_handler = createServerRpc({
	id: "fdb14f140544da781e4fee742af40e6ecaf73e82d33122a50a6830bf6e180af0",
	name: "stopCeloBatch",
	filename: "src/lib/celoBatch.functions.ts"
}, (opts) => stopCeloBatch.__executeServer(opts));
var stopCeloBatch = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(object({ jobId: uuid() })).handler(stopCeloBatch_createServerFn_handler, async ({ data, context }) => {
	const { data: stopped, error } = await context.supabase.rpc("stop_celo_batch", { p_job: data.jobId });
	if (error || !stopped) throw new Error("এই ব্যাচ থামানো যায়নি");
	return { stopped: true };
});
export { celoBatchStatus_createServerFn_handler, quoteCeloBatch_createServerFn_handler, stopCeloBatch_createServerFn_handler, submitCeloBatch_createServerFn_handler };
