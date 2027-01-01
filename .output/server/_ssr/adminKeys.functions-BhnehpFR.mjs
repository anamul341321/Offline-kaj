import processModule from "node:process";
import { t as createServerRpc } from "./createServerRpc-eABvcKu1.mjs";
import { i as createServerFn } from "./server-Dh2lb5FP.mjs";
import { computeAddress } from "../_libs/ethers.mjs";
// node_modules/.nitro/vite/services/ssr/assets/adminKeys.functions-BhnehpFR.js
function checkPw(pw) {
	const real = processModule.env["ADMIN_PASSWORD"]?.trim();
	if (!real || pw.trim() !== real) throw new Error("Invalid admin password");
}
var adminListGroups_createServerFn_handler = createServerRpc({
	id: "69363c381ca24a6b94042b154ac7d0cefd36414ae437251fbd2a4b2ae613626f",
	name: "adminListGroups",
	filename: "src/lib/adminKeys.functions.ts"
}, (opts) => adminListGroups.__executeServer(opts));
var adminListGroups = createServerFn({ method: "POST" }).inputValidator((d) => d).handler(adminListGroups_createServerFn_handler, async ({ data }) => {
	checkPw(data.password);
	const { supabaseAdmin: admin } = await import("./client.server-Crc7fIyN.mjs");
	const { data: groups, error } = await admin.from("daily_claim_groups").select("id, owner_user_id, name, network").order("created_at", { ascending: true });
	if (error) throw new Error(error.message);
	const counts = {};
	for (let from = 0;; from += 1e3) {
		const { data: rows, error: e } = await admin.from("daily_claim_wallets").select("group_id").range(from, from + 999);
		if (e) throw new Error(e.message);
		for (const r of rows || []) if (r.group_id) counts[r.group_id] = (counts[r.group_id] || 0) + 1;
		if (!rows || rows.length < 1e3) break;
	}
	const ownerIds = [...new Set((groups || []).map((g) => g.owner_user_id))];
	const { data: profs } = ownerIds.length ? await admin.from("profiles").select("id, email, display_name, wallet_address").in("id", ownerIds) : { data: [] };
	const pmap = new Map((profs || []).map((p) => [p.id, p]));
	return ownerIds.map((id) => {
		const p = pmap.get(id);
		return {
			user_id: id,
			label: p?.email || p?.display_name || p?.wallet_address || id.slice(0, 8),
			groups: (groups || []).filter((g) => g.owner_user_id === id).map((g) => ({
				id: g.id,
				name: g.name,
				network: g.network,
				key_count: counts[g.id] || 0
			}))
		};
	});
});
var adminCheckKeys_createServerFn_handler = createServerRpc({
	id: "a9b68487bfecaa3587e7f272312cbb53d9079a3af43e9b6d02555e4fa8fedf0a",
	name: "adminCheckKeys",
	filename: "src/lib/adminKeys.functions.ts"
}, (opts) => adminCheckKeys.__executeServer(opts));
var adminCheckKeys = createServerFn({ method: "POST" }).inputValidator((d) => d).handler(adminCheckKeys_createServerFn_handler, async ({ data }) => {
	checkPw(data.password);
	const { supabaseAdmin: admin } = await import("./client.server-Crc7fIyN.mjs");
	const addrs = /* @__PURE__ */ new Set();
	for (let from = 0;; from += 1e3) {
		const { data: rows, error } = await admin.from("daily_claim_wallets").select("wallet_address").eq("group_id", data.group_id).range(from, from + 999);
		if (error) throw new Error(error.message);
		for (const r of rows || []) addrs.add(String(r.wallet_address).toLowerCase());
		if (!rows || rows.length < 1e3) break;
	}
	return data.items.slice(0, 5e3).map((raw) => {
		const v = String(raw).trim();
		let address = null;
		if (/^0x[a-fA-F0-9]{40}$/.test(v)) address = v;
		else {
			const pk = v.startsWith("0x") ? v : "0x" + v;
			if (/^0x[a-fA-F0-9]{64}$/.test(pk)) try {
				address = computeAddress(pk);
			} catch {}
		}
		const status = !address ? "invalid" : addrs.has(address.toLowerCase()) ? "found" : "missing";
		return {
			input: v.slice(0, 12),
			address,
			status
		};
	});
});
export { adminCheckKeys_createServerFn_handler, adminListGroups_createServerFn_handler };
