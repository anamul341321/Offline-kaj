import { n as __exportAll } from "../_runtime.mjs";
import processModule from "node:process";
import { Buffer } from "node:buffer";
import { t as __exportAll$1 } from "./rolldown-runtime-D3KUYPsf.mjs";
import { randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { n as JsonRpcProvider, o as id, r as Contract, t as Wallet } from "../_libs/ethers.mjs";
import nodeHTTP from "node:http";
import tls from "node:tls";
// node_modules/.nitro/vite/services/ssr/assets/worker.server-wAocBhPR.js
var worker_server_wAocBhPR_exports = /* @__PURE__ */ __exportAll({ a: () => worker_server_exports });
var WEBSHARE_HOST = "p.webshare.io";
var WEBSHARE_PORT = 80;
function readEnv(key) {
	const existing = processModule.env[key];
	if (existing && existing.trim()) return existing.trim();
	try {
		const envPath = path.resolve(processModule.cwd(), ".env.local");
		if (fs.existsSync(envPath)) {
			const text = fs.readFileSync(envPath, "utf8");
			for (const rawLine of text.split(/\r?\n/)) {
				const line = rawLine.trim();
				if (!line || line.startsWith("#")) continue;
				const eq = line.indexOf("=");
				if (eq <= 0) continue;
				const k = line.slice(0, eq).trim();
				const v = line.slice(eq + 1).trim();
				if (v && !processModule.env[k]) processModule.env[k] = v;
			}
		}
	} catch {}
	return (processModule.env[key] ?? "").trim();
}
function getWebshareConfig() {
	const rawUser = readEnv("WEBSHARE_PROXY_USERNAME");
	const password = readEnv("WEBSHARE_PROXY_PASSWORD");
	if (!rawUser || !password) return null;
	return {
		username: rawUser.endsWith("-rotate") ? rawUser : `${rawUser}-rotate`,
		password
	};
}
function decodeChunkedBody(buf) {
	const out = [];
	let offset = 0;
	while (offset < buf.length) {
		const lineEnd = buf.indexOf("\r\n", offset);
		if (lineEnd === -1) break;
		const sizeHex = buf.subarray(offset, lineEnd).toString("ascii").split(";")[0].trim();
		const size = parseInt(sizeHex, 16);
		if (!Number.isFinite(size) || size <= 0) break;
		const start = lineEnd + 2;
		const end = start + size;
		if (end > buf.length) {
			out.push(buf.subarray(start));
			break;
		}
		out.push(buf.subarray(start, end));
		offset = end + 2;
	}
	return Buffer.concat(out);
}
async function proxyHttpsRequest(urlStr, options = {}) {
	const cfg = getWebshareConfig();
	if (!cfg) throw new Error("proxy not configured: WEBSHARE_PROXY_USERNAME / WEBSHARE_PROXY_PASSWORD missing");
	const parsed = new URL(urlStr);
	const host = parsed.hostname;
	const port = parsed.port ? Number(parsed.port) : 443;
	const reqPath = `${parsed.pathname}${parsed.search}`;
	const method = options.method ?? "GET";
	const bodyBuf = options.body ? Buffer.from(options.body, "utf8") : void 0;
	const timeoutMs = options.timeoutMs ?? 3e4;
	const proxyUser = cfg.username;
	const authHeader = Buffer.from(`${proxyUser}:${cfg.password}`).toString("base64");
	return new Promise((resolve, reject) => {
		let settled = false;
		let tlsSock = null;
		let tunnelReq = null;
		const cleanup = () => {
			if (options.signal) options.signal.removeEventListener("abort", onAbort);
			clearTimeout(timer);
		};
		const fail = (err) => {
			if (settled) return;
			settled = true;
			cleanup();
			try {
				tlsSock?.destroy();
			} catch {}
			try {
				tunnelReq?.destroy();
			} catch {}
			reject(err);
		};
		const succeed = (resp) => {
			if (settled) return;
			settled = true;
			cleanup();
			try {
				tlsSock?.destroy();
			} catch {}
			resolve(resp);
		};
		const onAbort = () => fail(/* @__PURE__ */ new Error("Request aborted"));
		if (options.signal?.aborted) return fail(/* @__PURE__ */ new Error("Request aborted"));
		options.signal?.addEventListener("abort", onAbort, { once: true });
		const timer = setTimeout(() => {
			fail(/* @__PURE__ */ new Error(`Request timed out after ${timeoutMs}ms`));
		}, timeoutMs);
		tunnelReq = nodeHTTP.request({
			host: WEBSHARE_HOST,
			port: WEBSHARE_PORT,
			method: "CONNECT",
			path: `${host}:${port}`,
			headers: {
				Host: `${host}:${port}`,
				"Proxy-Authorization": `Basic ${authHeader}`
			},
			timeout: timeoutMs
		});
		tunnelReq.on("response", (res) => {
			try {
				res.resume();
			} catch {}
			return fail(/* @__PURE__ */ new Error(`Unsuccessful tunnel response: HTTP ${res.statusCode ?? 0} ${res.statusMessage ?? ""}`));
		});
		tunnelReq.on("connect", (res, socket) => {
			if (res.statusCode !== 200) {
				socket.destroy();
				return fail(/* @__PURE__ */ new Error(`Unsuccessful tunnel response: HTTP ${res.statusCode} ${res.statusMessage ?? ""}`));
			}
			socket.on("error", (err) => fail(/* @__PURE__ */ new Error(`Unsuccessful tunnel socket error: ${err.message}`)));
			tlsSock = tls.connect({
				socket,
				servername: host
			}, () => {
				const hdrs = {
					Host: host,
					Connection: "close",
					...options.headers ?? {}
				};
				if (bodyBuf && !hdrs["Content-Length"]) hdrs["Content-Length"] = String(bodyBuf.length);
				const head = `${method} ${reqPath} HTTP/1.1\r\n` + Object.entries(hdrs).map(([k, v]) => `${k}: ${v}`).join("\r\n") + "\r\n\r\n";
				tlsSock.write(head);
				if (bodyBuf) tlsSock.write(bodyBuf);
			});
			const chunks = [];
			tlsSock.on("data", (chunk) => chunks.push(chunk));
			tlsSock.on("error", (err) => fail(err));
			tlsSock.on("end", () => {
				const raw = Buffer.concat(chunks);
				const sep = raw.indexOf("\r\n\r\n");
				if (sep === -1) return fail(/* @__PURE__ */ new Error("Invalid HTTP response"));
				const headerText = raw.subarray(0, sep).toString("latin1");
				const rawBody = raw.subarray(sep + 4);
				const lines = headerText.split("\r\n");
				const m = (lines[0] ?? "HTTP/1.1 500 Internal Error").match(/^HTTP\/\d\.\d\s+(\d+)\s*(.*)$/);
				const status = m ? parseInt(m[1], 10) : 500;
				const statusText = m ? m[2] : "";
				const bodyBufDecoded = lines.some((l) => /^transfer-encoding:\s*chunked/i.test(l)) ? decodeChunkedBody(rawBody) : rawBody;
				succeed({
					ok: status >= 200 && status < 300,
					status,
					statusText,
					text: bodyBufDecoded.toString("utf8")
				});
			});
		});
		tunnelReq.on("error", (err) => fail(/* @__PURE__ */ new Error(`Upstream connection error: ${err.message}`)));
		tunnelReq.on("timeout", () => fail(/* @__PURE__ */ new Error("Upstream connection timed out")));
		tunnelReq.end();
	});
}
function hasGasIncrease(before, after) {
	return before !== null && after !== null && after > before;
}
function faucetRejection(body) {
	const message = typeof body.error === "string" ? body.error : typeof body.message === "string" ? body.message : "";
	if (body.ok === false || body.ok === 0 || body.ok === -1 || body.success === false || body.error) return message || "GoodDollar rejected the gas request";
	if (/\b(enough|sufficient)\s+(gas|balance|funds)\b|\b(balance|gas)\s+is\s+(enough|sufficient)\b/i.test(message)) return `GoodDollar says gas is sufficient; no new gas transfer: ${message}`;
	return null;
}
function selfTopUpGasLimit(estimate) {
	return estimate * 105n / 100n;
}
function canAffordSelfTopUp(balance, gasLimit, gasPrice) {
	if (balance === null || gasLimit <= 0n || gasPrice <= 0n) return false;
	return balance >= selfTopUpGasLimit(gasLimit) * gasPrice;
}
var ENOUGH_GAS_PREFIX = "ENOUGH_GAS:";
var NO_GAS_SENT_PREFIX = "NO_GAS_SENT:";
/** Marker for a no-send answer, chosen from the wallet's balance after the request (wei, as text). */
function noSendPrefix(balanceAfter) {
	return balanceAfter === "0" ? NO_GAS_SENT_PREFIX : ENOUGH_GAS_PREFIX;
}
var RECENT_SEND_PREFIX = "RECENT_SEND:";
/** GoodDollar's own refusal for the same reason; asking again only renews the ban. */
var FAUCET_ABUSE_PREFIX = "faucet abuse";
var FAUCET_BLOCK_MS = 2592e5;
var FAUCET_BLOCK_MARGIN_MS = 9e5;
/**
* When the wallet may ask again (ms), or null when it may ask now: the later of
* the faucet's on-chain ban end (seconds) and 3 days after its last recorded coin send.
*/
function gasBlockedUntil(banUntilSec, lastSendMs, nowMs) {
	const ban = banUntilSec === null ? 0 : Number(banUntilSec) * 1e3;
	const send = lastSendMs === null ? 0 : lastSendMs + FAUCET_BLOCK_MS + FAUCET_BLOCK_MARGIN_MS;
	const until = Math.max(ban, send);
	return until > nowMs ? until : null;
}
function recentSendNote(untilMs) {
	return `${RECENT_SEND_PREFIX} কয়েন তোলার ৩ দিন হয়নি বা GoodDollar আটকে রেখেছে — নতুন করে চাওয়া হয়নি (until=${new Date(untilMs).toISOString()})`;
}
`${encodeURIComponent(ENOUGH_GAS_PREFIX)}${encodeURIComponent(NO_GAS_SENT_PREFIX)}${encodeURIComponent(RECENT_SEND_PREFIX)}${encodeURIComponent(FAUCET_ABUSE_PREFIX)}`;
/** The proxy refused to open a tunnel, so the request never reached the faucet. */
function isProxyTunnelFailure(e) {
	const m = String(e?.message || e);
	return /unsuccessful tunnel|tunnel failed|proxy|\b402\b|407/i.test(m);
}
function spreadAcrossJobs(jobs, lanes, rand = Math.random) {
	if (jobs.length <= 1) return jobs;
	const front = Math.min(jobs.length, Math.max(1, lanes));
	const start = Math.floor(rand() * front) % front;
	return [...jobs.slice(start), ...jobs.slice(0, start)];
}
function selectGasJobs(jobs) {
	const exclusive = jobs.filter((job) => job.exclusive_priority === true);
	return exclusive.length > 0 ? exclusive : jobs;
}
var GAS_SKIP_DAYS = { base: 30 };
var GAS_SKIPPED_NOTE = "ENOUGH_GAS: আগেই গ্যাস আনা হয়েছে — নতুন করে চাওয়া হয়নি";
function gasSkipDays(network) {
	return GAS_SKIP_DAYS[network] ?? 0;
}
/** Splits a wallet list into wallets to request and wallets that already got gas. */
function splitAlreadyDelivered(wallets, delivered) {
	const got = /* @__PURE__ */ new Set();
	for (const w of delivered) got.add(w.toLowerCase());
	const fresh = [], skipped = [];
	for (const w of wallets) (got.has(w.toLowerCase()) ? skipped : fresh).push(w);
	return {
		fresh,
		skipped
	};
}
var worker_server_exports = /* @__PURE__ */ __exportAll$1({ ensureGasWorkerBootstrapped: () => ensureGasWorkerBootstrapped });
var STATE_FILE = path.resolve(processModule.cwd(), ".data", "gas-loader-state.json");
var PROXY_RETRY_DELAY_MS = 2e4;
var MAX_PERSISTED_COMPLETED_JOBS = 10;
var MAX_CONSECUTIVE_TUNNEL_5XX = 6;
var consecutiveTunnel5xx = 0;
var persistTimer = null;
var proxyRetryTimer = null;
function writeStateSnapshot() {
	try {
		const store = globalThis.__gasLoaderStore;
		if (!store) return;
		const allJobs = Array.from(store.jobs.values());
		const activeJobs = allJobs.filter((j) => j.status === "pending" || j.status === "running");
		const completedJobs = allJobs.filter((j) => j.status === "completed").sort((a, b) => b.updated_at.localeCompare(a.updated_at)).slice(0, MAX_PERSISTED_COMPLETED_JOBS);
		const keptJobs = [...activeJobs, ...completedJobs];
		const keptIds = new Set(keptJobs.map((j) => j.id));
		fs.mkdirSync(path.dirname(STATE_FILE), { recursive: true });
		const payload = {
			jobs: keptJobs,
			queues: Array.from(store.queues.entries()).filter(([id]) => keptIds.has(id)).map(([id, items]) => [id, items.map(({ private_key: _pk, ...safe }) => safe)]),
			delivered: Array.from(store.delivered.entries()).map(([k, m]) => [k, Array.from(m.entries())])
		};
		const tmp = `${STATE_FILE}.tmp`;
		fs.writeFileSync(tmp, JSON.stringify(payload), { mode: 384 });
		fs.renameSync(tmp, STATE_FILE);
	} catch {}
}
function flushPersistNow() {
	if (persistTimer) {
		clearTimeout(persistTimer);
		persistTimer = null;
	}
	writeStateSnapshot();
}
function schedulePersist() {
	if (persistTimer) return;
	persistTimer = setTimeout(() => {
		persistTimer = null;
		writeStateSnapshot();
	}, 2500);
	persistTimer.unref?.();
}
function hookShutdownFlush() {
	if (globalThis.__gasLoaderShutdownHooked) return;
	if (typeof processModule === "undefined" || typeof processModule.once !== "function") return;
	globalThis.__gasLoaderShutdownHooked = true;
	const flush = () => {
		if (globalThis.__gasLoaderStore) flushPersistNow();
	};
	processModule.once("SIGTERM", flush);
	processModule.once("SIGINT", flush);
	processModule.once("beforeExit", flush);
}
function scheduleProxyRetry() {
	if (proxyRetryTimer) return;
	proxyRetryTimer = setTimeout(() => {
		proxyRetryTimer = null;
		const store = globalThis.__gasLoaderStore;
		if (!store || store.running) return;
		if (Array.from(store.jobs.values()).some((j) => j.status === "pending" || j.status === "running")) kickWorker();
	}, PROXY_RETRY_DELAY_MS);
	proxyRetryTimer.unref?.();
}
function hydrateFromDisk(store) {
	try {
		if (!fs.existsSync(STATE_FILE)) return false;
		const raw = JSON.parse(fs.readFileSync(STATE_FILE, "utf8"));
		const now = (/* @__PURE__ */ new Date()).toISOString();
		let hasUnfinished = false;
		if (Array.isArray(raw.jobs)) for (const job of raw.jobs) {
			if (!job?.id || !job?.owner_user_id) continue;
			store.jobs.set(job.id, job);
			if (job.status === "pending" || job.status === "running") hasUnfinished = true;
		}
		if (Array.isArray(raw.queues)) for (const [jobId, items] of raw.queues) {
			if (!store.jobs.has(jobId) || !Array.isArray(items)) continue;
			store.queues.set(jobId, items.map((item) => item.status === "processing" ? {
				...item,
				status: "pending",
				updated_at: now
			} : item));
		}
		if (Array.isArray(raw.delivered)) {
			for (const [key, entries] of raw.delivered) if (typeof key === "string" && Array.isArray(entries)) store.delivered.set(key, new Map(entries));
		}
		return hasUnfinished;
	} catch {
		return false;
	}
}
function getStore() {
	hookShutdownFlush();
	if (!globalThis.__gasLoaderStore) {
		const store = {
			jobs: /* @__PURE__ */ new Map(),
			queues: /* @__PURE__ */ new Map(),
			delivered: /* @__PURE__ */ new Map(),
			running: false,
			proxyDown: false,
			proxyError: null
		};
		globalThis.__gasLoaderStore = store;
		if (hydrateFromDisk(store)) setTimeout(() => kickWorker(), 1500).unref?.();
	}
	return globalThis.__gasLoaderStore;
}
function ensureGasWorkerBootstrapped() {
	try {
		if (!fs.existsSync(STATE_FILE)) return false;
		getStore();
		return true;
	} catch {
		return false;
	}
}
var FAUCET_ADDRESSES = {
	celo: "0x4F93Fa058b03953C851eFaA2e4FC5C34afDFAb84",
	xdc: "0x7344Da1Be296f03fbb8082aDaC5696058B5a9bd9",
	fuse: "0x01ab5966C1d742Ae0CFF7f14cC0F4D85156e83d9",
	base: "0x51A073a0F910B3902a98a584397101211F01d81F"
};
var BANS_CALL_PREFIX = id("bans(address)").slice(0, 10);
var FAUCET_ABI = ["function canTop(address) view returns (bool)", "function topWallet(address)"];
var GD_FAUCET_URL = "https://goodserver.gooddollar.org/verify/topWallet";
var CHAIN_IDS = {
	celo: 42220,
	xdc: 50,
	fuse: 122,
	base: 8453
};
var NATIVE_LABEL = {
	celo: "CELO",
	xdc: "XDC",
	fuse: "FUSE",
	base: "ETH"
};
var RPC_POOLS = {
	celo: [
		"https://celo.drpc.org",
		"https://forno.celo.org",
		"https://celo.publicnode.com",
		"https://rpc.ankr.com/celo"
	],
	xdc: ["https://xdc.drpc.org", "https://rpc.ankr.com/xdc"],
	fuse: ["https://fuse.drpc.org", "https://rpc.fuse.io"],
	base: [
		"https://base-rpc.publicnode.com",
		"https://base.drpc.org",
		"https://mainnet.base.org",
		"https://1rpc.io/base"
	]
};
var providerPool = /* @__PURE__ */ new Map();
function getPooledProvider(network, url) {
	const key = `${network}:${url}`;
	let existing = providerPool.get(key);
	if (!existing) {
		existing = new JsonRpcProvider(url, CHAIN_IDS[network], {
			staticNetwork: true,
			batchMaxCount: 1
		});
		providerPool.set(key, existing);
	}
	return existing;
}
var rpcCursor = 0;
function pickRpc(network) {
	const pool = RPC_POOLS[network];
	return pool[rpcCursor++ % pool.length];
}
var RPC_TIMEOUT_MS = 6e3;
var SELF_TOPUP_BUDGET_MS = 22e3;
var FAUCET_REQUEST_TIMEOUT_MS = 25e3;
var BALANCE_VERIFY_DELAYS_FAST_MS = [
	600,
	800,
	1e3,
	1200,
	1500,
	1500,
	1500,
	1500,
	1500
];
var BALANCE_VERIFY_DELAYS_FUNDED_MS = [
	500,
	700,
	800,
	1e3,
	1200,
	1500,
	1500
];
var BALANCE_VERIFY_DELAYS_SLOW_MS = [
	800,
	1e3,
	1200,
	1500,
	1500,
	1500,
	1500,
	1500,
	1500,
	1500
];
var PARALLEL_LANES = 32;
var activeTxScans = 0;
function isRetryableFailure(errorMsg) {
	const msg = errorMsg || "";
	if (msg.startsWith("ENOUGH_GAS:")) return false;
	if (msg.startsWith("NO_GAS_SENT:")) return false;
	if (msg.startsWith("RECENT_SEND:")) return false;
	if (msg.startsWith("faucet abuse")) return false;
	if (/not whitelisted/i.test(msg)) return false;
	return true;
}
function isFatalProxyError(e) {
	const m = String(e?.message || e);
	if (/proxy not configured|\b402\b|\b407\b|payment required|proxy authentication/i.test(m)) return true;
	return false;
}
function isTransientTunnelError(e) {
	const m = String(e?.message || e);
	return /unsuccessful tunnel.*(?:500|502|503|504|429|socket error)/i.test(m);
}
async function getNativeBalanceWei(address, network) {
	const pool = RPC_POOLS[network];
	for (let i = 0; i < pool.length; i++) {
		const url = pickRpc(network);
		try {
			const res = await fetch(url, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					jsonrpc: "2.0",
					id: 1,
					method: "eth_getBalance",
					params: [address, "latest"]
				}),
				signal: AbortSignal.timeout(RPC_TIMEOUT_MS)
			});
			const json = await res.json();
			if (res.ok && !json?.error && typeof json?.result === "string") return BigInt(json.result);
		} catch {}
	}
	return null;
}
async function getFaucetBanUntil(address, network) {
	if (network === "base") return null;
	const data = BANS_CALL_PREFIX + address.toLowerCase().replace(/^0x/, "").padStart(64, "0");
	const pool = RPC_POOLS[network];
	for (let i = 0; i < pool.length; i++) {
		const url = pickRpc(network);
		try {
			const res = await fetch(url, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					jsonrpc: "2.0",
					id: 1,
					method: "eth_call",
					params: [{
						to: FAUCET_ADDRESSES[network],
						data
					}, "latest"]
				}),
				signal: AbortSignal.timeout(RPC_TIMEOUT_MS)
			});
			const json = await res.json();
			if (res.ok && !json?.error && typeof json?.result === "string" && json.result.length > 2) return BigInt(json.result);
		} catch {}
	}
	return null;
}
async function waitForBalanceIncrease(address, before, network) {
	const delays = network === "fuse" ? BALANCE_VERIFY_DELAYS_SLOW_MS : before !== null && before > 0n ? BALANCE_VERIFY_DELAYS_FUNDED_MS : BALANCE_VERIFY_DELAYS_FAST_MS;
	let after = null;
	for (let i = 0; i < delays.length; i++) {
		await new Promise((r) => setTimeout(r, delays[i]));
		after = await getNativeBalanceWei(address, network);
		if (hasGasIncrease(before, after)) {
			if (before === null || after === null) continue;
			return {
				increased: true,
				before: before.toString(),
				after: after.toString()
			};
		}
	}
	return {
		increased: false,
		before: before === null ? null : before.toString(),
		after: after === null ? null : after.toString()
	};
}
async function findIncomingTxHash(address, network, lookback = 8) {
	try {
		const rpc = pickRpc(network);
		const head = await fetch(rpc, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				jsonrpc: "2.0",
				id: 1,
				method: "eth_blockNumber",
				params: []
			}),
			signal: AbortSignal.timeout(3500)
		}).then((r) => r.json());
		if (typeof head?.result !== "string") return null;
		const latest = parseInt(head.result, 16);
		const target = address.toLowerCase();
		for (let i = 0; i < lookback; i += 4) {
			const nums = [
				0,
				1,
				2,
				3
			].map((k) => latest - (i + k)).filter((n) => n >= 0 && latest - n < lookback);
			const blocks = await Promise.all(nums.map((num) => fetch(rpc, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					jsonrpc: "2.0",
					id: 1,
					method: "eth_getBlockByNumber",
					params: ["0x" + num.toString(16), true]
				}),
				signal: AbortSignal.timeout(3500)
			}).then((r) => r.json()).catch(() => null)));
			for (const blk of blocks) {
				const txs = blk?.result?.transactions;
				if (!Array.isArray(txs)) continue;
				for (const tx of txs) if (typeof tx?.to === "string" && tx.to.toLowerCase() === target && tx.value && tx.value !== "0x0" && tx.value !== "0x") return tx.hash || null;
			}
		}
	} catch {}
	return null;
}
async function selfTopUp(account, network, before, privateKey) {
	if (network === "base" || !privateKey || before === null || before === 0n) return null;
	try {
		const provider = getPooledProvider(network, pickRpc(network));
		const signer = new Wallet(privateKey, provider);
		if (signer.address.toLowerCase() !== account.toLowerCase()) return null;
		const faucet = new Contract(FAUCET_ADDRESSES[network], FAUCET_ABI, signer);
		const [allowed, fee] = await Promise.all([faucet.canTop(account).catch(() => true), provider.getFeeData()]);
		if (!allowed) return {
			ok: false,
			error: "GoodDollar faucet limit reached for this wallet (canTop=false)"
		};
		const gas = BigInt(await faucet.topWallet.estimateGas(account));
		const gasPrice = fee.gasPrice ?? fee.maxFeePerGas ?? 0n;
		if (!canAffordSelfTopUp(before, gas, gasPrice)) return null;
		const tx = await faucet.topWallet(account, {
			gasLimit: selfTopUpGasLimit(gas),
			gasPrice
		});
		const receipt = await tx.wait(1, 12e3);
		if (!receipt || receipt.status !== 1) return {
			ok: false,
			txHash: tx.hash,
			error: "Self faucet call reverted"
		};
		const after = await getNativeBalanceWei(account, network);
		if (!hasGasIncrease(before, after)) return {
			ok: false,
			txHash: tx.hash,
			error: `Self faucet call mined but balance did not increase (before=${before}, after=${after})`
		};
		return {
			ok: true,
			txHash: tx.hash
		};
	} catch (e) {
		return {
			ok: false,
			error: `Self faucet call failed: ${String(e?.shortMessage || e?.message || e).slice(0, 200)}`
		};
	}
}
async function callFaucet(account, network, privateKey, signal, prefetchedBefore) {
	let beforeBalance = prefetchedBefore !== void 0 ? prefetchedBefore : await getNativeBalanceWei(account, network);
	for (let r = 0; beforeBalance === null && r < 2; r++) {
		await new Promise((res) => setTimeout(res, 500 * (r + 1)));
		beforeBalance = await getNativeBalanceWei(account, network);
	}
	if (beforeBalance === null) return {
		ok: false,
		error: "RPC balance check failed before faucet request; skipped to avoid duplicate send"
	};
	const chainId = CHAIN_IDS[network];
	const nativeLabel = NATIVE_LABEL[network];
	const self = beforeBalance > 0n ? await Promise.race([selfTopUp(account, network, beforeBalance, privateKey), new Promise((r) => setTimeout(() => r({
		ok: false,
		error: "Self faucet call timed out"
	}), SELF_TOPUP_BUDGET_MS))]) : null;
	if (self?.ok) return {
		ok: true,
		txHash: self.txHash
	};
	const selfNote = self?.error ? ` | ${self.error}` : "";
	const requestHeaders = {
		"Content-Type": "application/json",
		Accept: "application/json",
		"User-Agent": "Mozilla/5.0 (Linux; Android 13; SM-A536B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36",
		Origin: "https://wallet.gooddollar.org",
		Referer: "https://wallet.gooddollar.org/"
	};
	const requestBody = JSON.stringify({
		account,
		chainId
	});
	let res = null;
	let lastReqErr = null;
	for (let attempt = 0; attempt < 3; attempt++) try {
		res = await proxyHttpsRequest(GD_FAUCET_URL, {
			method: "POST",
			headers: requestHeaders,
			body: requestBody,
			timeoutMs: FAUCET_REQUEST_TIMEOUT_MS,
			signal
		});
		consecutiveTunnel5xx = 0;
		if (!(res.status === 429 || res.status === 500 || res.status === 502 || res.status === 503 || res.status === 504) || attempt === 2) break;
		await new Promise((r) => setTimeout(r, (attempt === 0 ? 400 : 900) + Math.floor(Math.random() * 250)));
	} catch (e) {
		if (isFatalProxyError(e)) return {
			ok: false,
			proxyDown: true,
			error: String(e?.message || e)
		};
		if (isTransientTunnelError(e)) {
			consecutiveTunnel5xx += 1;
			if (consecutiveTunnel5xx >= MAX_CONSECUTIVE_TUNNEL_5XX) return {
				ok: false,
				proxyDown: true,
				error: String(e?.message || e)
			};
		} else if (isProxyTunnelFailure(e)) return {
			ok: false,
			proxyDown: true,
			error: String(e?.message || e)
		};
		lastReqErr = String(e?.message || e);
		if (attempt === 2 || signal.aborted) return {
			ok: false,
			error: lastReqErr
		};
		await new Promise((r) => setTimeout(r, (attempt === 0 ? 400 : 900) + Math.floor(Math.random() * 250)));
	}
	if (!res) return {
		ok: false,
		error: lastReqErr || "Faucet request failed"
	};
	let body = null;
	try {
		body = JSON.parse(res.text);
	} catch {
		body = { raw: res.text };
	}
	if (!res.ok) return {
		ok: false,
		error: typeof body?.error === "string" && body.error || typeof body?.message === "string" && body.message || `HTTP ${res.status}: ${res.text.slice(0, 200)}`
	};
	const resultObj = body?.result;
	const txHash = typeof body?.hash === "string" && body.hash || typeof body?.transactionHash === "string" && body.transactionHash || typeof body?.txHash === "string" && body.txHash || typeof resultObj?.transactionHash === "string" && resultObj.transactionHash || typeof resultObj?.hash === "string" && resultObj.hash || null;
	const rejection = body && typeof body === "object" ? faucetRejection(body) : null;
	if (rejection) return {
		ok: false,
		error: rejection
	};
	const confirmation = await waitForBalanceIncrease(account, beforeBalance, network);
	if (!confirmation.increased) return {
		ok: false,
		txHash: txHash || void 0,
		error: `${noSendPrefix(confirmation.after)} Gas delivery not confirmed: GoodDollar replied ${res.text.slice(0, 200)}, but ${nativeLabel} balance did not increase (before=${confirmation.before ?? "unknown"}, after=${confirmation.after ?? "unknown"})${selfNote}`
	};
	return {
		ok: true,
		txHash: txHash || void 0
	};
}
function recordDelivered(ownerId, network, walletAddress) {
	const store = getStore();
	const key = `${ownerId}:${network}`;
	let map = store.delivered.get(key);
	if (!map) {
		map = /* @__PURE__ */ new Map();
		store.delivered.set(key, map);
	}
	map.set(walletAddress.toLowerCase(), Date.now());
}
function recomputeJob(job, queue) {
	let done = 0;
	let failed = 0;
	let pending = 0;
	let processing = 0;
	for (const q of queue) if (q.status === "success") done += 1;
	else if (q.status === "failed") failed += 1;
	else if (q.status === "processing") processing += 1;
	else pending += 1;
	const now = (/* @__PURE__ */ new Date()).toISOString();
	job.done = done;
	job.failed = failed;
	job.updated_at = now;
	if (pending === 0 && processing === 0 && queue.length > 0) {
		const retryable = queue.filter((q) => q.status === "failed" && isRetryableFailure(q.error_message));
		if (retryable.length > 0 && job.retry_round < job.max_retries) {
			for (const q of retryable) {
				q.status = "pending";
				q.tx_hash = null;
				q.proxy_ip = null;
				q.error_message = null;
				q.processed_at = null;
				q.retried = true;
				q.updated_at = now;
			}
			job.failed = queue.filter((q) => q.status === "failed").length;
			job.retry_round += 1;
			job.status = "running";
			job.finished_at = null;
			schedulePersist();
			return;
		}
		for (const q of queue) q.private_key = null;
		job.status = "completed";
		job.finished_at = now;
	} else job.status = "running";
	schedulePersist();
}
function claimNextItem() {
	const store = getStore();
	const activeJobs = Array.from(store.jobs.values()).filter((j) => j.status === "pending" || j.status === "running").sort((a, b) => a.updated_at.localeCompare(b.updated_at));
	if (activeJobs.length === 0) return null;
	const ordered = spreadAcrossJobs(selectGasJobs(activeJobs), PARALLEL_LANES);
	const now = (/* @__PURE__ */ new Date()).toISOString();
	for (const job of ordered) {
		const candidates = (store.queues.get(job.id) ?? []).filter((q) => q.status === "pending").slice(0, 120);
		if (candidates.length === 0) continue;
		const item = candidates[Math.floor(Math.random() * candidates.length)];
		item.status = "processing";
		item.attempts += 1;
		item.updated_at = now;
		if (job.status === "pending") job.status = "running";
		job.updated_at = now;
		return {
			job,
			item
		};
	}
	return null;
}
function kickWorker() {
	const store = getStore();
	if (store.running) return;
	if (proxyRetryTimer) {
		clearTimeout(proxyRetryTimer);
		proxyRetryTimer = null;
	}
	store.running = true;
	store.proxyDown = false;
	store.proxyError = null;
	consecutiveTunnel5xx = 0;
	const run = async () => {
		try {
			const lane = async () => {
				let lastDelay = 0;
				let misses = 0;
				while (!store.proxyDown) {
					if (lastDelay > 0) await new Promise((r) => setTimeout(r, lastDelay));
					const claimed = claimNextItem();
					if (!claimed) {
						if (++misses >= 3) return;
						lastDelay = 300;
						continue;
					}
					misses = 0;
					const { job, item } = claimed;
					const ac = new AbortController();
					const timer = setTimeout(() => ac.abort(), 9e4);
					let result;
					try {
						const [banUntil, beforeBalance] = await Promise.all([getFaucetBanUntil(item.wallet_address, job.network), getNativeBalanceWei(item.wallet_address, job.network)]);
						const until = gasBlockedUntil(banUntil, null, Date.now());
						result = until !== null ? {
							ok: false,
							error: recentSendNote(until)
						} : await callFaucet(item.wallet_address, job.network, item.private_key, ac.signal, beforeBalance);
					} catch (e) {
						result = {
							ok: false,
							error: String(e?.message || e)
						};
					} finally {
						clearTimeout(timer);
					}
					if (result.proxyDown) {
						store.proxyDown = true;
						store.proxyError = result.error || "Webshare proxy tunnel refused the connection";
						item.status = "pending";
						item.updated_at = (/* @__PURE__ */ new Date()).toISOString();
						schedulePersist();
						scheduleProxyRetry();
						return;
					}
					const now = (/* @__PURE__ */ new Date()).toISOString();
					item.status = result.ok ? "success" : "failed";
					item.tx_hash = result.txHash ?? null;
					item.proxy_ip = result.ip ?? null;
					item.error_message = result.ok ? null : result.error || "unknown";
					item.processed_at = now;
					item.updated_at = now;
					if (result.ok) {
						item.private_key = null;
						recordDelivered(job.owner_user_id, job.network, item.wallet_address);
						if (!result.txHash && activeTxScans < 2) {
							const targetItem = item;
							const targetNetwork = job.network;
							activeTxScans += 1;
							findIncomingTxHash(targetItem.wallet_address, targetNetwork, 6).then((h) => {
								if (h && !targetItem.tx_hash) {
									targetItem.tx_hash = h;
									schedulePersist();
								}
							}).catch(() => void 0).finally(() => {
								activeTxScans = Math.max(0, activeTxScans - 1);
							});
						}
					}
					recomputeJob(job, store.queues.get(job.id) ?? []);
					lastDelay = job.delay_ms;
				}
			};
			await Promise.all(Array.from({ length: PARALLEL_LANES }, lane));
		} finally {
			store.running = false;
			if (!store.proxyDown && Array.from(store.jobs.values()).some((j) => j.status === "pending" || j.status === "running")) setTimeout(() => kickWorker(), 200);
		}
	};
	run();
}
function createGasJob(input) {
	const store = getStore();
	const seen = /* @__PURE__ */ new Set();
	const valid = [];
	for (const w of input.wallets) {
		if (typeof w !== "string" || !/^0x[a-fA-F0-9]{40}$/.test(w)) continue;
		const lower = w.toLowerCase();
		if (seen.has(lower)) continue;
		seen.add(lower);
		valid.push(w);
	}
	let fresh = valid;
	let skipped = [];
	const skipDays = gasSkipDays(input.network);
	if (skipDays > 0) {
		const cutoff = Date.now() - skipDays * 24 * 60 * 60 * 1e3;
		const delivMap = store.delivered.get(`${input.ownerId}:${input.network}`);
		const alreadyDelivered = [];
		if (delivMap) {
			for (const [addr, ts] of delivMap.entries()) if (ts >= cutoff) alreadyDelivered.push(addr);
		}
		({fresh, skipped} = splitAlreadyDelivered(valid, alreadyDelivered));
	}
	const now = (/* @__PURE__ */ new Date()).toISOString();
	const jobId = randomUUID();
	const job = {
		id: jobId,
		owner_user_id: input.ownerId,
		batch_name: input.batchName,
		network: input.network,
		total: valid.length,
		done: 0,
		failed: skipped.length,
		status: fresh.length > 0 ? "pending" : "completed",
		delay_ms: Math.max(0, Math.min(15e3, Number.isFinite(Number(input.delayMs)) ? Number(input.delayMs) : 0)),
		retry_round: 0,
		max_retries: 2,
		exclusive_priority: false,
		created_at: now,
		updated_at: now,
		finished_at: fresh.length > 0 ? null : now
	};
	const keys = input.walletKeys ?? {};
	const queue = fresh.map((w) => ({
		id: randomUUID(),
		job_id: jobId,
		wallet_address: w,
		status: "pending",
		tx_hash: null,
		proxy_ip: null,
		error_message: null,
		processed_at: null,
		retried: false,
		attempts: 0,
		created_at: now,
		updated_at: now,
		private_key: keys[w.toLowerCase()] ?? null
	}));
	for (const w of skipped) queue.push({
		id: randomUUID(),
		job_id: jobId,
		wallet_address: w,
		status: "failed",
		tx_hash: null,
		proxy_ip: null,
		error_message: GAS_SKIPPED_NOTE,
		processed_at: now,
		retried: false,
		attempts: 0,
		created_at: now,
		updated_at: now,
		private_key: null
	});
	store.jobs.set(jobId, job);
	store.queues.set(jobId, queue);
	schedulePersist();
	if (fresh.length > 0) kickWorker();
	return {
		job,
		invalid: input.wallets.length - valid.length,
		skipped: skipped.length
	};
}
function resumeGasJob(input) {
	const store = getStore();
	const existing = store.jobs.get(input.jobId);
	if (existing) {
		if (existing.owner_user_id !== input.ownerId) return null;
		const pending = (store.queues.get(input.jobId) ?? []).filter((q) => q.status === "pending" || q.status === "processing").length;
		if (pending > 0 && (existing.status === "pending" || existing.status === "running")) kickWorker();
		return {
			ok: true,
			job_id: existing.id,
			pending,
			status: existing.status
		};
	}
	const now = (/* @__PURE__ */ new Date()).toISOString();
	const seen = /* @__PURE__ */ new Set();
	const queue = [];
	let done = 0;
	let failed = 0;
	let pending = 0;
	for (const w of input.wallets) {
		if (typeof w.wallet_address !== "string" || !/^0x[a-fA-F0-9]{40}$/.test(w.wallet_address)) continue;
		const lower = w.wallet_address.toLowerCase();
		if (seen.has(lower)) continue;
		seen.add(lower);
		const status = w.status === "success" || w.status === "failed" ? w.status : "pending";
		if (status === "success") {
			done += 1;
			recordDelivered(input.ownerId, input.network, w.wallet_address);
		} else if (status === "failed") failed += 1;
		else pending += 1;
		queue.push({
			id: randomUUID(),
			job_id: input.jobId,
			wallet_address: w.wallet_address,
			status,
			tx_hash: w.tx_hash ?? null,
			proxy_ip: null,
			error_message: w.error_message ?? null,
			processed_at: w.processed_at ?? null,
			retried: Boolean(w.retried),
			attempts: 0,
			created_at: now,
			updated_at: now,
			private_key: null
		});
	}
	if (queue.length === 0) return null;
	const job = {
		id: input.jobId,
		owner_user_id: input.ownerId,
		batch_name: input.batchName.slice(0, 80) || "Resumed batch",
		network: input.network,
		total: queue.length,
		done,
		failed,
		status: pending > 0 ? "running" : "completed",
		delay_ms: Math.max(0, Math.min(15e3, Number.isFinite(Number(input.delayMs)) ? Number(input.delayMs) : 0)),
		retry_round: 0,
		max_retries: 2,
		exclusive_priority: false,
		created_at: now,
		updated_at: now,
		finished_at: pending > 0 ? null : now
	};
	store.jobs.set(input.jobId, job);
	store.queues.set(input.jobId, queue);
	schedulePersist();
	if (pending > 0) kickWorker();
	return {
		ok: true,
		job_id: job.id,
		pending,
		status: job.status
	};
}
function getOwnerGasJob(ownerId, jobId) {
	const store = getStore();
	let target = null;
	if (jobId) {
		const candidate = store.jobs.get(jobId);
		if (candidate && candidate.owner_user_id === ownerId) target = candidate;
	} else target = Array.from(store.jobs.values()).filter((j) => j.owner_user_id === ownerId).sort((a, b) => b.created_at.localeCompare(a.created_at))[0] ?? null;
	if (!target) return {
		job: null,
		wallets: [],
		worker_error: store.proxyError ?? null
	};
	const wallets = (store.queues.get(target.id) ?? []).map((q) => ({
		wallet_address: q.wallet_address,
		status: q.status,
		tx_hash: q.tx_hash,
		error_message: q.error_message,
		processed_at: q.processed_at,
		retried: q.retried
	}));
	return {
		job: {
			id: target.id,
			total: target.total,
			done: target.done,
			failed: target.failed,
			status: target.status,
			delay_ms: target.delay_ms,
			batch_name: target.batch_name,
			network: target.network,
			created_at: target.created_at,
			finished_at: target.finished_at
		},
		wallets,
		worker_error: store.proxyError ?? null
	};
}
function cancelOwnerGasJob(ownerId, jobId) {
	const store = getStore();
	const job = store.jobs.get(jobId);
	if (!job || job.owner_user_id !== ownerId) return null;
	const queue = store.queues.get(jobId) ?? [];
	const now = (/* @__PURE__ */ new Date()).toISOString();
	let cancelled = 0;
	let done = 0;
	let failed = 0;
	for (const q of queue) {
		q.private_key = null;
		if (q.status === "pending" || q.status === "processing") {
			q.status = "failed";
			q.error_message = "Cancelled by user";
			q.processed_at = now;
			q.updated_at = now;
			cancelled += 1;
		}
		if (q.status === "success") done += 1;
		else if (q.status === "failed") failed += 1;
	}
	job.done = done;
	job.failed = failed;
	job.retry_round = 999;
	job.status = "completed";
	job.finished_at = now;
	job.updated_at = now;
	schedulePersist();
	return {
		ok: true,
		cancelled,
		done,
		failed,
		total: queue.length
	};
}
export { resumeGasJob as a, getWebshareConfig as i, createGasJob as n, worker_server_wAocBhPR_exports as o, getOwnerGasJob as r, cancelOwnerGasJob as t };
