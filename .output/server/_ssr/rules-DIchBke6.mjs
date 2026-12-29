import { f as parseEther, s as getAddress } from "../_libs/ethers.mjs";
// node_modules/.nitro/vite/services/ssr/assets/rules-DIchBke6.js
var BASE_ETH_CHAIN_ID = 8453;
var BASE_ETH_DEFAULT_AMOUNT = "0.00001";
var BASE_ETH_MAIN_RPCS = ["https://base-rpc.publicnode.com", "https://base-mainnet.public.blastapi.io"];
var BASE_ETH_RPCS = [
	...BASE_ETH_MAIN_RPCS,
	"https://base.drpc.org",
	"https://mainnet.base.org",
	"https://base-public.nodies.app"
];
/** A real wallet or contract answer: asking another network node cannot change it. */
function baseEthDefiniteError(error) {
	const code = typeof error === "object" && error !== null && "code" in error ? String(error.code) : "";
	const message = error instanceof Error ? error.message : String(error);
	return [
		"CALL_EXCEPTION",
		"INSUFFICIENT_FUNDS",
		"NONCE_EXPIRED",
		"REPLACEMENT_UNDERPRICED"
	].includes(code) || /insufficient funds|CALL_EXCEPTION|execution reverted|nonce has already been used|nonce too low|already known/i.test(message);
}
/** Node order for one try: a rotating reliable node first, then the other reliable node, then the fallbacks. */
function baseEthNodeOrder(start) {
	const n = BASE_ETH_MAIN_RPCS.length, first = (start % n + n) % n;
	return [...Array.from({ length: n }, (_, i) => BASE_ETH_MAIN_RPCS[(first + i) % n]), ...BASE_ETH_RPCS.slice(n)];
}
/**
* Fee offer for one transfer, from the network's real numbers only. A missing
* answer is an error to retry, never a guessed (far too high) fee that would
* make a funded wallet look short of balance.
*/
function baseEthFees(baseFeePerGas, tip) {
	if (baseFeePerGas === null || baseFeePerGas === void 0 || tip === null || tip === void 0 || baseFeePerGas < 0n || tip < 0n) throw new Error("Fee unavailable");
	return {
		maxFeePerGas: baseFeePerGas * 2n + tip,
		maxPriorityFeePerGas: tip
	};
}
function baseEthAmount(value) {
	const clean = value.trim();
	if (!/^\d+(\.\d{1,18})?$/.test(clean)) throw new Error("ETH পরিমাণ সঠিকভাবে দিন; সর্বোচ্চ ১৮ ঘর দশমিক");
	const amount = parseEther(clean);
	if (amount <= 0n || amount >= 1n << 256n) throw new Error("শূন্যের বেশি সঠিক ETH পরিমাণ দিন");
	return amount;
}
function baseEthReceiver(value) {
	const address = getAddress(value.trim());
	if (address === "0x0000000000000000000000000000000000000000") throw new Error("শূন্য ঠিকানায় পাঠানো যাবে না");
	return address;
}
/** Format/deduplicate without deriving thousands of addresses on the main thread. */
function baseEthKeys(text) {
	const keys = /* @__PURE__ */ new Set();
	for (const raw of text.split(/[\s,;]+/).filter(Boolean)) {
		if (!/^(0x)?[a-f\d]{64}$/i.test(raw)) throw new Error("তালিকায় ভুল কী রয়েছে");
		keys.add("0x" + raw.replace(/^0x/i, "").toLowerCase());
		if (keys.size > 1e5) throw new Error("এক ব্যাচে সর্বোচ্চ ১,০০,০০০টি কী দিন");
	}
	if (!keys.size) throw new Error("অন্তত একটি কী দিন");
	return [...keys];
}
function baseEthDurationMinutes(count) {
	return Math.ceil(count / 125);
}
function baseEthTransferProven(tx, sender, receiver, amount, receiptStatus) {
	return receiptStatus === 1 && tx.chainId === BigInt(8453) && tx.from?.toLowerCase() === sender.toLowerCase() && tx.to?.toLowerCase() === receiver.toLowerCase() && tx.value === amount && tx.data === "0x";
}
export { baseEthDurationMinutes as a, baseEthNodeOrder as c, baseEthDefiniteError as i, baseEthReceiver as l, BASE_ETH_DEFAULT_AMOUNT as n, baseEthFees as o, baseEthAmount as r, baseEthKeys as s, BASE_ETH_CHAIN_ID as t, baseEthTransferProven as u };
