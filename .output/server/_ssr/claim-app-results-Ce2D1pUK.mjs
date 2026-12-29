import { d as object, f as string, i as _enum, u as number } from "../_libs/@lovable.dev/mcp-js+[...].mjs";
// node_modules/.nitro/vite/services/ssr/assets/claim-app-results-Ce2D1pUK.js
var claimResultStatus = _enum([
	"all",
	"success",
	"already_claimed",
	"failed_gas",
	"failed_kyc",
	"failed_other",
	"pending"
]);
var claimResultRequest = object({
	runId: string().uuid(),
	status: claimResultStatus,
	offset: number().int().min(0).max(1e5)
});
function uniqueWalletKeys(rows) {
	const seen = /* @__PURE__ */ new Set();
	return rows.filter((row) => {
		const address = row.wallet_address.toLowerCase();
		if (seen.has(address)) return false;
		seen.add(address);
		return true;
	});
}
/** Turns a worker error into a short, plain Bengali reason shown next to a failed key. */
function failureReason(error) {
	if (!error) return null;
	if (/no entitlement/i.test(error)) return "এখন তোলার মতো G$ নেই — হয়তো অন্য জায়গা থেকে আগেই ক্লেম হয়েছে, কিন্তু প্রমাণ মেলেনি";
	if (/claim unconfirmed/i.test(error)) return "ক্লেম পাঠানো হয়েছিল, কিন্তু G$ আসার প্রমাণ মেলেনি";
	if (/whitelist|kyc|verif/i.test(error)) return "এই নেটওয়ার্কে ভেরিফাই নেই";
	if (/insufficient|enough_gas|gas/i.test(error)) return "গ্যাস কম ছিল, গ্যাস আসেনি";
	return "নেটওয়ার্কের সমস্যা";
}
/** "2026-11-19:16" → which scheduled GoodApp delivery a run belongs to. */
function deliverySlotLabel(slot) {
	return {
		"06": "সকাল ৬টার তালিকা",
		"16": "বিকেল ৪টার তালিকা",
		"18": "সন্ধ্যা ৬টার তালিকা"
	}[slot?.split(":").pop() ?? ""] ?? "অন্য সময়ের তালিকা";
}
export { uniqueWalletKeys as i, deliverySlotLabel as n, failureReason as r, claimResultRequest as t };
