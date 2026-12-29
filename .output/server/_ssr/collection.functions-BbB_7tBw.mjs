import { a as array, d as object, f as string, i as _enum, p as uuid, u as number } from "../_libs/@lovable.dev/mcp-js+[...].mjs";
import { t as createServerRpc } from "./createServerRpc-BlpjvCme.mjs";
import { i as createServerFn } from "./server-BRxPw4fF.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-cWRqY7-5.mjs";
import { a as receiverAddress, i as parseCollectionKeys } from "./rules-z8qE11UA.mjs";
// node_modules/.nitro/vite/services/ssr/assets/collection.functions-BbB_7tBw.js
var idSchema = object({ jobId: uuid() });
var createCollection_createServerFn_handler = createServerRpc({
	id: "32d02302bff2890bf11c6788cc13f6e05a2c6904ee1d56ff24d76e16a20c9f77",
	name: "createCollection",
	filename: "src/lib/collection.functions.ts"
}, (opts) => createCollection.__executeServer(opts));
var createCollection = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(object({
	clientId: uuid(),
	name: string().max(80),
	network: _enum(["celo", "xdc"]),
	receiver: string().max(60)
})).handler(createCollection_createServerFn_handler, async ({ data, context }) => {
	const receiver = receiverAddress(data.receiver);
	const { supabaseAdmin } = await import("./client.server-Crc7fIyN.mjs");
	const { data: job, error } = await supabaseAdmin.from("gd_collection_jobs").upsert({
		owner_user_id: context.userId,
		client_id: data.clientId,
		name: data.name,
		network: data.network,
		receiver
	}, {
		onConflict: "owner_user_id,client_id",
		ignoreDuplicates: true
	});
	if (error) throw new Error("ব্যাচ তৈরি হয়নি");
	const { data: existing, error: readError } = await context.supabase.from("gd_collection_jobs").select("id").eq("client_id", data.clientId).single();
	if (readError || !existing) throw new Error("ব্যাচ পাওয়া যায়নি");
	return existing;
});
var uploadCollection_createServerFn_handler = createServerRpc({
	id: "bea0245fa3c9940091568e2d6dd21b306e3b02d7ba52853f6b6f9df5cd4306d7",
	name: "uploadCollection",
	filename: "src/lib/collection.functions.ts"
}, (opts) => uploadCollection.__executeServer(opts));
var uploadCollection = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(object({
	jobId: uuid(),
	keys: array(string().max(66)).min(1).max(200)
})).handler(uploadCollection_createServerFn_handler, async ({ data, context }) => {
	const { data: job } = await context.supabase.from("gd_collection_jobs").select("id,status,receiver").eq("id", data.jobId).single();
	if (!job || job.status !== "uploading") throw new Error("এই ব্যাচে কী যোগ করা যাবে না");
	const wallets = parseCollectionKeys(data.keys.join("\n"));
	if (wallets.some((w) => w.address === job.receiver.toLowerCase())) throw new Error("সংগ্রহের ঠিকানা ও পাঠানোর ওয়ালেট একই হতে পারবে না");
	const { supabaseAdmin } = await import("./client.server-Crc7fIyN.mjs");
	const { encryptCollectionKey } = await import("./crypto.server-B6j_son8.mjs");
	const rows = await Promise.all(wallets.map(async (w) => ({
		job_id: job.id,
		owner_user_id: context.userId,
		wallet_address: w.address,
		encrypted_key: await encryptCollectionKey(w.key)
	})));
	const { error } = await supabaseAdmin.from("gd_collection_items").upsert(rows, {
		onConflict: "job_id,wallet_address",
		ignoreDuplicates: true
	});
	if (error) throw new Error("কী সেভ হয়নি; আবার চেষ্টা করুন");
	return { uploaded: rows.length };
});
var startCollection_createServerFn_handler = createServerRpc({
	id: "63728de69af90643634ad991d80bebf57b17a4f511b5e2986de879f342d6a725",
	name: "startCollection",
	filename: "src/lib/collection.functions.ts"
}, (opts) => startCollection.__executeServer(opts));
var startCollection = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(idSchema).handler(startCollection_createServerFn_handler, async ({ data, context }) => {
	const { data: owned } = await context.supabase.from("gd_collection_jobs").select("id,status").eq("id", data.jobId).single();
	if (!owned || owned.status !== "uploading") throw new Error("ব্যাচ পাওয়া যায়নি");
	const { supabaseAdmin } = await import("./client.server-Crc7fIyN.mjs");
	const { count } = await supabaseAdmin.from("gd_collection_items").select("id", {
		count: "exact",
		head: true
	}).eq("job_id", owned.id);
	if (!count || count > 1e4) throw new Error("১ থেকে ১০,০০০টি ওয়ালেট দিন");
	const { error } = await supabaseAdmin.from("gd_collection_jobs").update({
		status: "running",
		total: count
	}).eq("id", owned.id).eq("status", "uploading");
	if (error) throw new Error("চালু করা যায়নি");
	return { id: owned.id };
});
var stopCollection_createServerFn_handler = createServerRpc({
	id: "90fbe1cd13a4481183fbe14cda7368433555732320011bd847a2711c6a4ff9bd",
	name: "stopCollection",
	filename: "src/lib/collection.functions.ts"
}, (opts) => stopCollection.__executeServer(opts));
var stopCollection = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(idSchema).handler(stopCollection_createServerFn_handler, async ({ data, context }) => {
	const { data: stopped, error } = await context.supabase.rpc("stop_gd_collection", { p_job: data.jobId });
	if (error || !stopped) throw new Error("এই ব্যাচ এখন থামানো যায় না");
	return { stopped: true };
});
var collectionStatus_createServerFn_handler = createServerRpc({
	id: "dde96de7103c9269eb975dd0a078d8b661320200ef9f9d067a0b7c48e20da626",
	name: "collectionStatus",
	filename: "src/lib/collection.functions.ts"
}, (opts) => collectionStatus.__executeServer(opts));
var collectionStatus = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(object({
	jobId: uuid().optional(),
	page: number().int().min(0).max(100).default(0)
})).handler(collectionStatus_createServerFn_handler, async ({ data, context }) => {
	const { data: jobs, error } = await context.supabase.from("gd_collection_jobs").select("*").order("created_at", { ascending: false }).limit(50);
	if (error) throw new Error("ব্যাচ দেখা যাচ্ছে না");
	const job = data.jobId ? jobs?.find((j) => j.id === data.jobId) : jobs?.[0];
	if (!job) return {
		jobs: jobs ?? [],
		job: null,
		summary: null,
		items: []
	};
	const { data: summary } = await context.supabase.rpc("gd_collection_summary", { p_job: job.id });
	const { data: items } = await context.supabase.from("gd_collection_items").select("id,wallet_address,status,amount,tx_hash,error_message").eq("job_id", job.id).order("created_at").order("id").range(data.page * 100, data.page * 100 + 99);
	return {
		jobs: jobs ?? [],
		job,
		summary,
		items: items ?? []
	};
});
export { collectionStatus_createServerFn_handler, createCollection_createServerFn_handler, startCollection_createServerFn_handler, stopCollection_createServerFn_handler, uploadCollection_createServerFn_handler };
