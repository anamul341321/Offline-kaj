import { a as array, d as object, f as string, p as uuid, u as number } from "../_libs/@lovable.dev/mcp-js+[...].mjs";
import { t as createServerRpc } from "./createServerRpc-Gm1yLNrS.mjs";
import { i as createServerFn } from "./server-Dqaw8piB.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-DcOrlxMG.mjs";
import { l as formatEther, t as Wallet } from "../_libs/ethers.mjs";
import { l as baseEthReceiver, r as baseEthAmount, s as baseEthKeys } from "./rules-DIchBke6.mjs";
// node_modules/.nitro/vite/services/ssr/assets/baseEth.functions-bR-Xx4mg.js
var jobInput = object({ jobId: uuid() });
var createBaseEth_createServerFn_handler = createServerRpc({
	id: "01703c9e3a5770f071218d8afa877728f29754989e3f530ede351a028f71a781",
	name: "createBaseEth",
	filename: "src/lib/baseEth.functions.ts"
}, (opts) => createBaseEth.__executeServer(opts));
var createBaseEth = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(object({
	clientId: uuid(),
	receiver: string().max(42),
	amount: string().max(90)
})).handler(createBaseEth_createServerFn_handler, async ({ data, context }) => {
	const receiver = baseEthReceiver(data.receiver);
	const amount = baseEthAmount(data.amount).toString();
	const { supabaseAdmin } = await import("./client.server-Crc7fIyN.mjs");
	const { data: id, error } = await supabaseAdmin.rpc("create_base_eth", {
		p_owner: context.userId,
		p_client: data.clientId,
		p_receiver: receiver,
		p_amount: amount
	});
	if (error || !id) throw new Error("ব্যাচ তৈরি হয়নি; আগে চলমান বা অসম্পূর্ণ ETH ব্যাচ শেষ করুন অথবা থামান");
	return { id };
});
var uploadBaseEth_createServerFn_handler = createServerRpc({
	id: "21bdace38c5c43a731488369dc22dd5f4945e9c6c340f39c04481bc3fcaf7236",
	name: "uploadBaseEth",
	filename: "src/lib/baseEth.functions.ts"
}, (opts) => uploadBaseEth.__executeServer(opts));
var uploadBaseEth = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(jobInput.extend({ keys: array(string().max(66)).min(1).max(100) })).handler(uploadBaseEth_createServerFn_handler, async ({ data, context }) => {
	const { data: job, error: readError } = await context.supabase.from("base_eth_jobs").select("id,status,receiver").eq("id", data.jobId).eq("owner_user_id", context.userId).maybeSingle();
	if (readError || !job || job.status !== "uploading") throw new Error("এই ব্যাচে কী জমা দেওয়া যাবে না");
	const wallets = baseEthKeys(data.keys.join("\n")).map((key) => {
		try {
			return {
				key,
				address: new Wallet(key).address.toLowerCase()
			};
		} catch {
			throw new Error("তালিকায় অকার্যকর কী রয়েছে");
		}
	});
	if (wallets.some((w) => w.address === job.receiver.toLowerCase())) throw new Error("গ্রহণের ঠিকানার কী তালিকা থেকে বাদ দিন");
	const { encryptCollectionKeys } = await import("./crypto.server-DlU3HA78.mjs");
	const encrypted = await encryptCollectionKeys(wallets.map((w) => w.key));
	const rows = wallets.map((w, index) => ({
		address: w.address,
		encrypted: encrypted[index] ?? ""
	}));
	const { supabaseAdmin } = await import("./client.server-Crc7fIyN.mjs");
	const { data: total, error } = await supabaseAdmin.rpc("append_base_eth", {
		p_owner: context.userId,
		p_job: job.id,
		p_rows: rows
	});
	if (error) throw new Error("কী জমা হয়নি; তালিকার কোনো ওয়ালেট অন্য ETH ব্যাচে চলতে পারে। আবার চাপলে আগের কী দ্বিতীয়বার জমা হবে না");
	return { total: total ?? 0 };
});
var startBaseEth_createServerFn_handler = createServerRpc({
	id: "8df33447359b99c75d267dd7adef3b089b683b6b864fdf2c792708fa0454b806",
	name: "startBaseEth",
	filename: "src/lib/baseEth.functions.ts"
}, (opts) => startBaseEth.__executeServer(opts));
var startBaseEth = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(jobInput).handler(startBaseEth_createServerFn_handler, async ({ data, context }) => {
	const { supabaseAdmin } = await import("./client.server-Crc7fIyN.mjs");
	const { data: total, error } = await supabaseAdmin.rpc("start_base_eth", {
		p_owner: context.userId,
		p_job: data.jobId
	});
	if (error) throw new Error("ব্যাচ চালু হয়নি; সব কী জমা হয়েছে কি না দেখুন");
	return { total: total ?? 0 };
});
var stopBaseEth_createServerFn_handler = createServerRpc({
	id: "fab75200dc1f7c56183aade908fb39a4fda05831dfb5a3dbc45c087d28a7585a",
	name: "stopBaseEth",
	filename: "src/lib/baseEth.functions.ts"
}, (opts) => stopBaseEth.__executeServer(opts));
var stopBaseEth = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(jobInput).handler(stopBaseEth_createServerFn_handler, async ({ data, context }) => {
	const { data: stopped, error } = await context.supabase.rpc("stop_base_eth", { p_job: data.jobId });
	if (error || !stopped) throw new Error("এই ব্যাচ এখন থামানো যাচ্ছে না");
	return { stopped: true };
});
var baseEthStatus_createServerFn_handler = createServerRpc({
	id: "4f6df64ba2772def37efae30df6be84b37adc50549de2297a8b1a59a590b5259",
	name: "baseEthStatus",
	filename: "src/lib/baseEth.functions.ts"
}, (opts) => baseEthStatus.__executeServer(opts));
var baseEthStatus = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(object({
	jobId: uuid().optional(),
	page: number().int().min(0).max(1e3).default(0)
})).handler(baseEthStatus_createServerFn_handler, async ({ data, context }) => {
	const { data: jobs, error } = await context.supabase.from("base_eth_jobs").select("id,receiver,amount_text,status,total,started_at,created_at,finished_at").eq("owner_user_id", context.userId).order("created_at", { ascending: false }).limit(100);
	if (error) throw new Error("ETH ব্যাচ দেখা যাচ্ছে না");
	const { data: chosen, error: chosenError } = data.jobId ? await context.supabase.from("base_eth_jobs").select("id,receiver,amount_text,status,total,started_at,created_at,finished_at").eq("owner_user_id", context.userId).eq("id", data.jobId).maybeSingle() : {
		data: jobs?.[0] ?? null,
		error: null
	};
	if (chosenError) throw new Error("ব্যাচ দেখা যাচ্ছে না");
	if (!chosen) return {
		jobs: jobs ?? [],
		job: null,
		summary: null,
		items: [],
		collected: "0"
	};
	const [{ data: summary, error: summaryError }, { data: items, error: itemError }] = await Promise.all([context.supabase.rpc("base_eth_summary", { p_job: chosen.id }), context.supabase.from("base_eth_items").select("id,wallet_address,status,tx_hash,error_message").eq("job_id", chosen.id).eq("owner_user_id", context.userId).order("position").order("id").range(data.page * 100, data.page * 100 + 99)]);
	if (summaryError || itemError) throw new Error("সম্পূর্ণ ফলাফল পড়া যায়নি");
	const counts = summary;
	return {
		jobs: jobs ?? [],
		job: chosen,
		summary: counts,
		items: items ?? [],
		collected: formatEther(counts?.collectedWei ?? "0")
	};
});
export { baseEthStatus_createServerFn_handler, createBaseEth_createServerFn_handler, startBaseEth_createServerFn_handler, stopBaseEth_createServerFn_handler, uploadBaseEth_createServerFn_handler };
