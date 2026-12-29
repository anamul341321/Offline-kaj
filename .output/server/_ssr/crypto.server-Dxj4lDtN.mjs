import processModule from "node:process";
import { Buffer } from "node:buffer";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
// node_modules/.nitro/vite/services/ssr/assets/crypto.server-Dxj4lDtN.js
/** Network-node hiccups (not wallet problems) that are safe to retry on another node. */
function isTransientRpcError(msg) {
	const m = (msg || "").toLowerCase();
	return /server response (5\d\d|429)|bad gateway|service unavailable|internal server error|timeout|timed out|missing response|network error|econnreset|socket hang up|failed to detect network|could not coalesce|missing revert data|rate limit|usage limit|header not found|cannot parse json-rpc|receipt pending|nonce too low|already known|replacement/.test(m);
}
/**
* A retry is safe even after a broadcast: the earlier transaction is looked up
* first, and the contract refuses a second claim in the same period.
*/
function shouldRequeueClaim(status, error, attemptsBefore) {
	return status === "failed" && isTransientRpcError(error) && attemptsBefore + 1 < 5;
}
var cachedRawKey = "";
var cachedDerivedKey = null;
function readEncryptionKey() {
	let raw = processModule.env.DAILY_CLAIM_ENCRYPTION_KEY?.trim() ?? "";
	if (!raw) try {
		const envPath = path.resolve(processModule.cwd(), ".env.local");
		if (fs.existsSync(envPath)) {
			const text = fs.readFileSync(envPath, "utf8");
			for (const line of text.split(/\r?\n/)) {
				const t = line.trim();
				if (t.startsWith("DAILY_CLAIM_ENCRYPTION_KEY=")) {
					raw = t.slice(27).trim();
					if (raw && !processModule.env.DAILY_CLAIM_ENCRYPTION_KEY) processModule.env.DAILY_CLAIM_ENCRYPTION_KEY = raw;
					break;
				}
			}
		}
	} catch {}
	if (!raw) throw new Error("DAILY_CLAIM_ENCRYPTION_KEY is not configured");
	if (cachedDerivedKey && cachedRawKey === raw) return cachedDerivedKey;
	cachedRawKey = raw;
	cachedDerivedKey = crypto.createHash("sha256").update(raw).digest();
	return cachedDerivedKey;
}
function encryptOwnerSecret(ownerUid, plaintext) {
	const key = readEncryptionKey();
	const iv = crypto.randomBytes(12);
	const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
	cipher.setAAD(Buffer.from(`uid:${ownerUid}`, "utf8"));
	const enc = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
	const tag = cipher.getAuthTag();
	return `v1:${iv.toString("base64url")}.${tag.toString("base64url")}.${enc.toString("base64url")}`;
}
function decryptOwnerSecret(ownerUid, ciphertext) {
	try {
		if (!ciphertext.startsWith("v1:")) return null;
		const parts = ciphertext.slice(3).split(".");
		if (parts.length !== 3) return null;
		const iv = Buffer.from(parts[0], "base64url");
		const tag = Buffer.from(parts[1], "base64url");
		const enc = Buffer.from(parts[2], "base64url");
		const key = readEncryptionKey();
		const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
		decipher.setAAD(Buffer.from(`uid:${ownerUid}`, "utf8"));
		decipher.setAuthTag(tag);
		return Buffer.concat([decipher.update(enc), decipher.final()]).toString("utf8");
	} catch {
		return null;
	}
}
export { shouldRequeueClaim as i, encryptOwnerSecret as n, isTransientRpcError as r, decryptOwnerSecret as t };
