import processModule from "node:process";
// node_modules/.nitro/vite/services/ssr/assets/crypto.server-B6j_son8.js
async function encryptionKey() {
	const material = processModule.env["DAILY_CLAIM_ENCRYPTION_KEY"];
	if (!material) throw new Error("কী সুরক্ষার ব্যবস্থা পাওয়া যাচ্ছে না");
	const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(material));
	return crypto.subtle.importKey("raw", hash, "AES-GCM", false, ["encrypt", "decrypt"]);
}
async function encryptCollectionKey(value) {
	return encryptWithKey(value, await encryptionKey());
}
async function encryptWithKey(value, key) {
	const iv = crypto.getRandomValues(/* @__PURE__ */ new Uint8Array(12));
	const encrypted = new Uint8Array(await crypto.subtle.encrypt({
		name: "AES-GCM",
		iv
	}, key, new TextEncoder().encode(value)));
	const bytes = new Uint8Array(iv.length + encrypted.length);
	bytes.set(iv);
	bytes.set(encrypted, iv.length);
	return "v1:" + btoa(Array.from(bytes, (v) => String.fromCharCode(v)).join(""));
}
async function encryptCollectionKeys(values) {
	const key = await encryptionKey();
	const output = [];
	for (let start = 0; start < values.length; start += 32) output.push(...await Promise.all(values.slice(start, start + 32).map((value) => encryptWithKey(value, key))));
	return output;
}
async function decryptCollectionKey(value) {
	if (!value.startsWith("v1:")) throw new Error("Invalid encrypted key");
	const bytes = Uint8Array.from(atob(value.slice(3)), (c) => c.charCodeAt(0));
	return new TextDecoder().decode(await crypto.subtle.decrypt({
		name: "AES-GCM",
		iv: bytes.slice(0, 12)
	}, await encryptionKey(), bytes.slice(12)));
}
export { decryptCollectionKey, encryptCollectionKey, encryptCollectionKeys };
