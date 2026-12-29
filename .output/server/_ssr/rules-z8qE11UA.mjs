import { s as getAddress, t as Wallet } from "../_libs/ethers.mjs";
// node_modules/.nitro/vite/services/ssr/assets/rules-z8qE11UA.js
var COLLECTION_NETWORKS = {
	celo: {
		chainId: 42220,
		rpc: "https://forno.celo.org",
		rpcs: ["https://forno.celo.org", "https://rpc.ankr.com/celo"],
		token: "0x62B8B11039FcfE5aB0C56E502b1C372A3d2a9c7A",
		explorer: "https://celoscan.io/tx/"
	},
	xdc: {
		chainId: 50,
		rpc: "https://erpc.xdcrpc.com",
		rpcs: [
			"https://erpc.xdcrpc.com",
			"https://rpc.ankr.com/xdc",
			"https://xdc.public-rpc.com"
		],
		token: "0xEC2136843a983885AebF2feB3931F73A8eBEe50c",
		explorer: "https://xdcscan.com/tx/"
	}
};
/** Rotate network endpoints across retries so one dead public endpoint cannot fail a whole batch. */
function collectionRpc(network, attempt) {
	return network.rpcs[Math.max(0, attempt - 1) % network.rpcs.length];
}
/** A signed transfer that the network no longer knows, whose nonce is already used, can never be mined. */
function signedTransferSuperseded(txNonce, confirmedNonce, knownToNetwork) {
	return !knownToNetwork && confirmedNonce > txNonce;
}
function receiverAddress(value) {
	const address = getAddress(value.trim().replace(/^xdc/i, "0x"));
	if (address === "0x0000000000000000000000000000000000000000") throw new Error("শূন্য ঠিকানায় পাঠানো যাবে না");
	return address;
}
function parseCollectionKeys(text) {
	const lines = text.split(/[\s,;]+/).filter(Boolean);
	if (!lines.length || lines.length > 1e4) throw new Error("১ থেকে ১০,০০০টি কী দিন");
	const seen = /* @__PURE__ */ new Set();
	return lines.flatMap((line, index) => {
		if (!/^(0x)?[a-f\d]{64}$/i.test(line)) throw new Error(`${index + 1} নম্বর কী সঠিক নয়`);
		const key = line.startsWith("0x") ? line : `0x${line}`;
		let wallet;
		try {
			wallet = new Wallet(key);
		} catch {
			throw new Error(`${index + 1} নম্বর কী সঠিক নয়`);
		}
		const address = wallet.address.toLowerCase();
		if (seen.has(address)) return [];
		seen.add(address);
		return [{
			key,
			address
		}];
	});
}
function transferProven(logs, token, sender, receiver, amount, transferTopic) {
	return logs.some((log) => log.address.toLowerCase() === token.toLowerCase() && log.topics[0] === transferTopic && log.topics[1]?.slice(-40).toLowerCase() === sender.slice(2).toLowerCase() && log.topics[2]?.slice(-40).toLowerCase() === receiver.slice(2).toLowerCase() && BigInt(log.data) === amount);
}
/** Low gas is a real wallet problem and fails at once; a connection failure is retried up to the limit. */
function collectionGivesUp(gasFailure, attempts) {
	return gasFailure || attempts >= 12;
}
export { receiverAddress as a, parseCollectionKeys as i, collectionGivesUp as n, signedTransferSuperseded as o, collectionRpc as r, transferProven as s, COLLECTION_NETWORKS as t };
