import { f as parseEther, s as getAddress, u as formatEther } from "../_libs/ethers.mjs";
// node_modules/.nitro/vite/services/ssr/assets/rules-EjEONGH9.js
var MAX_CELO_RECIPIENTS = 1e4;
var CELO_CHAIN_ID = 42220;
var CELO_DISPERSE = "0xD152f549545093347A162Dce210e7293f1452150";
var CELO_DISPERSE_ABI = ["function disperseEther(address[] recipients,uint256[] values) payable"];
function celoRecipients(input) {
	const entries = Array.isArray(input) ? input : input.trim().split(/[\s,;]+/).filter(Boolean);
	if (!entries.length || entries.length > 1e4) throw new Error("১ থেকে ১০,০০০টি ঠিকানা দিন");
	const addresses = entries.map((entry, index) => {
		try {
			const address = getAddress(entry.trim());
			if (address === "0x0000000000000000000000000000000000000000") throw new Error();
			return address;
		} catch {
			throw new Error(`${index + 1} নম্বর ঠিকানাটি সঠিক নয়`);
		}
	});
	if (new Set(addresses.map((a) => a.toLowerCase())).size !== addresses.length) throw new Error("একই ঠিকানা একাধিকবার দেওয়া হয়েছে; অতিরিক্ত পাঠানো ঠেকাতে ঠিক করুন");
	return addresses;
}
function celoAmount(input) {
	if (!/^\d+(\.\d{1,18})?$/.test(input.trim())) throw new Error("সঠিক CELO পরিমাণ দিন; সর্বোচ্চ ১৮ ঘর দশমিক");
	const amount = parseEther(input.trim());
	if (amount <= 0n) throw new Error("CELO পরিমাণ শূন্যের বেশি হতে হবে");
	return amount;
}
function celoTotal(amount, count) {
	return formatEther(celoAmount(amount) * BigInt(count));
}
function nativeBatchProven(tx, sender, expectedData, amount, count, receiptStatus) {
	return receiptStatus === 1 && tx.chainId === BigInt(42220) && tx.to?.toLowerCase() === "0xD152f549545093347A162Dce210e7293f1452150".toLowerCase() && tx.from?.toLowerCase() === sender.toLowerCase() && tx.data === expectedData && tx.value === amount * BigInt(count);
}
export { celoAmount as a, nativeBatchProven as c, MAX_CELO_RECIPIENTS as i, CELO_DISPERSE as n, celoRecipients as o, CELO_DISPERSE_ABI as r, celoTotal as s, CELO_CHAIN_ID as t };
