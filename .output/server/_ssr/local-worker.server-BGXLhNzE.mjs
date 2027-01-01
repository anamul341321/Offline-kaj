import { n as __exportAll } from "../_runtime.mjs";
import processModule from "node:process";
import { t as __exportAll$1 } from "./rolldown-runtime-D3KUYPsf.mjs";
import { randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { a as Transaction, d as parseEther, f as FetchRequest, keccak256, l as formatEther, n as JsonRpcProvider, r as Contract, s as getAddress, t as Wallet } from "../_libs/ethers.mjs";
import { n as encryptOwnerSecret, t as decryptOwnerSecret } from "./crypto.server-DXZ4QDP4.mjs";
import { o as signedTransferSuperseded } from "./rules-DPdIflSz.mjs";
// node_modules/.nitro/vite/services/ssr/assets/local-worker.server-BGXLhNzE.js
var local_worker_server_BGXLhNzE_exports = /* @__PURE__ */ __exportAll({ r: () => local_worker_server_exports });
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
var local_worker_server_exports = /* @__PURE__ */ __exportAll$1({ ensureBaseEthBootstrapped: () => ensureBaseEthBootstrapped });
var STATE_FILE = path.resolve(processModule.cwd(), ".data", "base-eth-state.json");
var JOURNAL_FILE = path.resolve(processModule.cwd(), ".data", "base-eth-signed.jsonl");
var L1_ORACLE = "0x420000000000000000000000000000000000000F";
var L1_ORACLE_ABI = ["function getL1Fee(bytes) view returns(uint256)"];
var MAX_DONE_JOBS = 10;
var RPC_TIMEOUT_MS = 8e3;
var RECEIPT_TIMEOUT_MS = 3e4;
var PAGE_SIZE = 100;
var MAX_CONFIRM_CHECKS = 6;
var MAX_KNOWN_CONFIRM_CHECKS = 10;
var WORKER_CONCURRENCY = 20;
var providerPool = /* @__PURE__ */ new Map();
var feeQuoteCache = /* @__PURE__ */ new Map();
var persistTimer = null;
function withTimeout(p, ms, label) {
	let t;
	return Promise.race([p, new Promise((_, rej) => {
		t = setTimeout(() => rej(/* @__PURE__ */ new Error(`${label} timeout`)), ms);
	})]).finally(() => clearTimeout(t));
}
function getProvider(endpoint) {
	let existing = providerPool.get(endpoint);
	if (!existing) {
		const req = new FetchRequest(endpoint);
		req.timeout = RPC_TIMEOUT_MS;
		req.retryFunc = async () => false;
		existing = new JsonRpcProvider(req, BASE_ETH_CHAIN_ID, {
			staticNetwork: true,
			batchMaxCount: 1
		});
		providerPool.set(endpoint, existing);
	}
	return existing;
}
async function anyNode(salt, fn) {
	let lastErr;
	for (const endpoint of baseEthNodeOrder(salt)) try {
		return await withTimeout(fn(getProvider(endpoint)), RPC_TIMEOUT_MS, endpoint);
	} catch (e) {
		lastErr = e;
		if (baseEthDefiniteError(e)) throw e;
	}
	throw lastErr ?? /* @__PURE__ */ new Error("All Base RPC nodes unavailable");
}
async function quoteBaseEthFee(receiver, amountWei, salt) {
	const key = `${receiver.toLowerCase()}:${amountWei.toString()}`;
	const cached = feeQuoteCache.get(key);
	if (cached && Date.now() - cached.fetchedAt < 1e4) return cached.quote;
	const [block, tip, estimate] = await Promise.all([
		anyNode(salt, (node) => node.getBlock("latest")),
		anyNode(salt, async (node) => BigInt(await node.send("eth_maxPriorityFeePerGas", []))),
		anyNode(salt + 1, (node) => node.estimateGas({
			to: receiver,
			data: "0x"
		}))
	]);
	const fee = baseEthFees(block?.baseFeePerGas, tip);
	const gasLimit = (estimate * 110n + 99n) / 100n;
	const sample = Transaction.from({
		to: receiver,
		value: amountWei,
		chainId: BASE_ETH_CHAIN_ID,
		type: 2,
		gasLimit,
		maxFeePerGas: fee.maxFeePerGas,
		maxPriorityFeePerGas: fee.maxPriorityFeePerGas,
		nonce: 0,
		data: "0x"
	}).unsignedSerialized;
	const l1Fee = await anyNode(salt + 2, (node) => new Contract(L1_ORACLE, L1_ORACLE_ABI, node).getFunction("getL1Fee")(sample));
	const quote = {
		maxFeePerGas: fee.maxFeePerGas,
		maxPriorityFeePerGas: fee.maxPriorityFeePerGas,
		gasLimit,
		l1Fee
	};
	feeQuoteCache.set(key, {
		fetchedAt: Date.now(),
		quote
	});
	return quote;
}
function appendSignedJournal(jobId, itemId, txHash, signedTx, nonce) {
	try {
		fs.mkdirSync(path.dirname(JOURNAL_FILE), { recursive: true });
		const line = JSON.stringify({
			jobId,
			itemId,
			tx_hash: txHash,
			signed_tx: signedTx,
			nonce
		}) + "\n";
		fs.appendFileSync(JOURNAL_FILE, line, { mode: 384 });
	} catch {}
}
function pruneJobs(map) {
	const all = Array.from(map.values());
	const active = all.filter((j) => [
		"uploading",
		"running",
		"stopping"
	].includes(j.status));
	const done = all.filter((j) => ![
		"uploading",
		"running",
		"stopping"
	].includes(j.status)).sort((a, b) => (b.finished_at || b.created_at).localeCompare(a.finished_at || a.created_at)).slice(0, MAX_DONE_JOBS);
	return [...active, ...done];
}
function writeSnapshot() {
	try {
		const store = globalThis.__baseEthStore;
		if (!store) return;
		const payload = { jobs: pruneJobs(store.jobs) };
		fs.mkdirSync(path.dirname(STATE_FILE), { recursive: true });
		const tmp = `${STATE_FILE}.tmp`;
		fs.writeFileSync(tmp, JSON.stringify(payload), { mode: 384 });
		fs.renameSync(tmp, STATE_FILE);
		try {
			if (fs.existsSync(JOURNAL_FILE)) fs.unlinkSync(JOURNAL_FILE);
		} catch {}
	} catch {}
}
function flushNow() {
	if (persistTimer) {
		clearTimeout(persistTimer);
		persistTimer = null;
	}
	writeSnapshot();
}
function schedulePersist() {
	if (persistTimer) return;
	persistTimer = setTimeout(() => {
		persistTimer = null;
		writeSnapshot();
	}, 2500);
	persistTimer.unref?.();
}
function hookShutdown() {
	if (globalThis.__baseEthShutdownHooked) return;
	if (typeof processModule === "undefined" || typeof processModule.once !== "function") return;
	globalThis.__baseEthShutdownHooked = true;
	const flush = () => {
		if (globalThis.__baseEthStore) flushNow();
	};
	processModule.once("SIGTERM", flush);
	processModule.once("SIGINT", flush);
	processModule.once("beforeExit", flush);
}
function hydrate(store) {
	const resumeIds = [];
	try {
		if (!fs.existsSync(STATE_FILE)) return resumeIds;
		const raw = JSON.parse(fs.readFileSync(STATE_FILE, "utf8"));
		for (const job of raw.jobs ?? []) {
			if (!job?.id || !job?.ownerId || !Array.isArray(job.items)) continue;
			for (const it of job.items) if (it.status === "processing" && !it.tx_hash) it.status = "pending";
			store.jobs.set(job.id, job);
			if (job.status === "running" || job.status === "stopping") resumeIds.push(job.id);
		}
		if (fs.existsSync(JOURNAL_FILE)) {
			const lines = fs.readFileSync(JOURNAL_FILE, "utf8").split(/\r?\n/);
			for (const line of lines) {
				if (!line.trim()) continue;
				try {
					const entry = JSON.parse(line);
					if (!entry.jobId || !entry.itemId || !entry.tx_hash) continue;
					const item = store.jobs.get(entry.jobId)?.items.find((it) => it.id === entry.itemId);
					if (item && !item.tx_hash) {
						item.tx_hash = entry.tx_hash;
						item.signed_tx = entry.signed_tx ?? null;
						item.nonce = typeof entry.nonce === "number" ? entry.nonce : null;
						if (item.status === "pending" || item.status === "processing") item.status = "confirming";
					}
				} catch {}
			}
		}
	} catch {}
	return resumeIds;
}
function getStore() {
	hookShutdown();
	if (!globalThis.__baseEthStore) {
		const store = {
			jobs: /* @__PURE__ */ new Map(),
			runningJobs: /* @__PURE__ */ new Set()
		};
		globalThis.__baseEthStore = store;
		const resumeIds = hydrate(store);
		if (resumeIds.length > 0) setTimeout(() => {
			for (const id of resumeIds) runBaseEthJob(id);
		}, 1500).unref?.();
	}
	return globalThis.__baseEthStore;
}
function ensureBaseEthBootstrapped() {
	try {
		if (!fs.existsSync(STATE_FILE)) return false;
		getStore();
		return true;
	} catch {
		return false;
	}
}
async function settleSignedBaseTx(txHash, signedTx, from, receiver, amountWei, nonce) {
	let known = false;
	let confirmedNonce = 0;
	const checks = await Promise.allSettled(BASE_ETH_RPCS.map(async (url) => {
		const node = getProvider(url);
		const receipt = await withTimeout(node.getTransactionReceipt(txHash), 6e3, "receipt");
		if (receipt) return {
			receipt,
			tx: await withTimeout(node.getTransaction(txHash), 5e3, "tx").catch(() => null),
			txFound: true,
			latestNonce: 0
		};
		const [tx, latestNonce] = await Promise.all([withTimeout(node.getTransaction(txHash), 5e3, "tx").catch(() => null), withTimeout(node.getTransactionCount(from, "latest"), 5e3, "nonce").catch(() => 0)]);
		return {
			receipt: null,
			tx,
			txFound: Boolean(tx),
			latestNonce
		};
	}));
	for (const res of checks) {
		if (res.status !== "fulfilled") continue;
		const val = res.value;
		if (val.receipt) {
			if (val.tx) return {
				state: baseEthTransferProven({
					from: val.tx.from,
					to: val.tx.to,
					value: val.tx.value,
					chainId: val.tx.chainId,
					data: val.tx.data
				}, from, receiver, amountWei, val.receipt.status) ? "success" : "reverted",
				known: true
			};
			return {
				state: val.receipt.status === 1 ? "success" : "reverted",
				known: true
			};
		}
		if (val.txFound) known = true;
		if (val.latestNonce > confirmedNonce) confirmedNonce = val.latestNonce;
	}
	if (nonce !== null && signedTransferSuperseded(nonce, confirmedNonce, known)) return {
		state: "superseded",
		known
	};
	if (!known && signedTx) {
		if ((await Promise.allSettled(BASE_ETH_RPCS.map((url) => withTimeout(getProvider(url).broadcastTransaction(signedTx), 6e3, "rebroadcast")))).some((r) => r.status === "fulfilled")) known = true;
	}
	return {
		state: "pending",
		known
	};
}
async function waitForReceiptFast(txHash, salt, timeoutMs = RECEIPT_TIMEOUT_MS) {
	const deadline = Date.now() + timeoutMs;
	const delays = [
		1e3,
		1200,
		1500,
		1500,
		1800,
		2e3
	];
	let i = 0;
	while (Date.now() < deadline) {
		await new Promise((r) => setTimeout(r, delays[Math.min(i++, delays.length - 1)]));
		try {
			const receipt = await anyNode(salt + i, (node) => node.getTransactionReceipt(txHash));
			if (receipt) return receipt;
		} catch {}
	}
	return null;
}
async function runBaseEthJob(jobId) {
	const store = getStore();
	if (store.runningJobs.has(jobId)) return;
	const job = store.jobs.get(jobId);
	if (!job || job.status !== "running" && job.status !== "stopping") return;
	store.runningJobs.add(jobId);
	try {
		const amountWei = BigInt(job.amount_text);
		const minIntervalMs = Math.ceil(480);
		let nextSendAt = Date.now();
		let idx = 0;
		const claimNewWalletSlot = async () => {
			const now = Date.now();
			const target = Math.max(now, nextSendAt);
			nextSendAt = target + minIntervalMs;
			const wait = target - now;
			if (wait > 0) await new Promise((r) => setTimeout(r, wait));
		};
		const worker = async (lane) => {
			while (true) {
				const i = idx++;
				if (i >= job.items.length) break;
				const item = job.items[i];
				if (item.status === "success" || item.status === "failed" || item.status === "cancelled") continue;
				if (job.status === "stopping" && !item.signed_tx && !item.tx_hash) {
					item.status = "cancelled";
					item.encrypted_key = "";
					item.error_message = "থামানো হয়েছে";
					schedulePersist();
					continue;
				}
				if (item.tx_hash) {
					const settled = await settleSignedBaseTx(item.tx_hash, item.signed_tx, item.wallet_address, job.receiver, amountWei, item.nonce);
					if (settled.state === "success") {
						item.status = "success";
						item.encrypted_key = "";
						item.error_message = null;
					} else if (settled.state === "reverted" || settled.state === "superseded") {
						item.status = "failed";
						item.encrypted_key = "";
						item.error_message = settled.state === "superseded" ? "ননস আগেই ব্যবহৃত হয়েছে" : "লেনদেন ব্যর্থ (reverted)";
					} else {
						const checks = (item.confirm_checks ?? 0) + 1;
						item.confirm_checks = checks;
						if (checks >= (settled.known ? MAX_KNOWN_CONFIRM_CHECKS : MAX_CONFIRM_CHECKS)) {
							item.status = "failed";
							item.encrypted_key = "";
							item.error_message = settled.known ? "কনফার্ম হতে বেশি সময় লাগছে" : "লেনদেন নেটওয়ার্কে পাওয়া যায়নি";
						} else {
							item.status = "confirming";
							item.error_message = "কনফার্মেশনের অপেক্ষায়";
						}
					}
					schedulePersist();
					continue;
				}
				await claimNewWalletSlot();
				if (job.status === "stopping") {
					item.status = "cancelled";
					item.encrypted_key = "";
					item.error_message = "থামানো হয়েছে";
					schedulePersist();
					continue;
				}
				const pk = decryptOwnerSecret(job.ownerId, item.encrypted_key);
				if (!pk) {
					item.status = "failed";
					item.encrypted_key = "";
					item.error_message = "কী আনলক করা যায়নি";
					schedulePersist();
					continue;
				}
				item.status = "processing";
				item.attempts += 1;
				const salt = i + lane;
				try {
					const wallet = new Wallet(pk);
					const [quote, balance, nonce] = await Promise.all([
						quoteBaseEthFee(job.receiver, amountWei, salt),
						anyNode(salt, (node) => node.getBalance(wallet.address)),
						anyNode(salt + 1, (node) => node.getTransactionCount(wallet.address, "pending"))
					]);
					const needed = amountWei + quote.gasLimit * quote.maxFeePerGas + quote.l1Fee;
					if (balance < needed) {
						item.status = "failed";
						item.error_message = `পর্যাপ্ত Base ETH নেই (প্রয়োজন ${formatEther(needed)} ETH)`;
						schedulePersist();
						continue;
					}
					const signedTx = await wallet.signTransaction({
						to: job.receiver,
						value: amountWei,
						chainId: BASE_ETH_CHAIN_ID,
						type: 2,
						gasLimit: quote.gasLimit,
						maxFeePerGas: quote.maxFeePerGas,
						maxPriorityFeePerGas: quote.maxPriorityFeePerGas,
						nonce,
						data: "0x"
					});
					const txHash = keccak256(signedTx);
					item.signed_tx = signedTx;
					item.tx_hash = txHash;
					item.nonce = nonce;
					item.status = "confirming";
					item.error_message = null;
					appendSignedJournal(job.id, item.id, txHash, signedTx, nonce);
					schedulePersist();
					await anyNode(salt, (node) => node.broadcastTransaction(signedTx));
					const receipt = await waitForReceiptFast(txHash, salt, RECEIPT_TIMEOUT_MS);
					if (receipt && receipt.status === 1) {
						item.status = "success";
						item.encrypted_key = "";
						item.error_message = null;
					} else if (receipt) {
						item.status = "failed";
						item.encrypted_key = "";
						item.error_message = "লেনদেন ব্যর্থ (reverted)";
					} else {
						item.status = "confirming";
						item.error_message = "কনফার্মেশনের অপেক্ষায়";
					}
				} catch (e) {
					const msg = (e instanceof Error ? e.message : String(e)).slice(0, 200);
					if (item.tx_hash) {
						const check = await settleSignedBaseTx(item.tx_hash, null, item.wallet_address, job.receiver, amountWei, item.nonce);
						if (check.state === "success") {
							item.status = "success";
							item.encrypted_key = "";
							item.error_message = null;
						} else if (check.state === "pending") {
							item.status = "confirming";
							item.error_message = "কনফার্মেশনের অপেক্ষায়";
						} else {
							item.status = "failed";
							item.encrypted_key = "";
							item.error_message = msg;
						}
					} else {
						item.status = "failed";
						item.error_message = msg;
					}
				}
				schedulePersist();
			}
		};
		await Promise.all(Array.from({ length: Math.min(WORKER_CONCURRENCY, Math.max(1, job.items.length)) }, (_, k) => worker(k)));
		if (job.status === "running") {
			let requeued = false;
			for (const it of job.items) if (it.status === "failed" && !it.tx_hash && !it.end_retried && it.encrypted_key) {
				it.status = "pending";
				it.end_retried = true;
				it.error_message = null;
				requeued = true;
			}
			if (requeued) {
				schedulePersist();
				setTimeout(() => void runBaseEthJob(jobId), 3e3).unref?.();
				return;
			}
		}
		const hasPending = job.items.some((it) => it.status === "pending" || it.status === "processing");
		const hasConfirming = job.items.some((it) => it.status === "confirming");
		let shouldContinue = false;
		if (job.status === "stopping" && !hasConfirming) {
			job.status = "stopped";
			job.finished_at = (/* @__PURE__ */ new Date()).toISOString();
			for (const it of job.items) if (it.status !== "confirming") it.encrypted_key = "";
		} else if (!hasPending && !hasConfirming) {
			job.status = "completed";
			job.finished_at = (/* @__PURE__ */ new Date()).toISOString();
			for (const it of job.items) it.encrypted_key = "";
		} else shouldContinue = true;
		schedulePersist();
		if (shouldContinue) setTimeout(() => void runBaseEthJob(jobId), 5e3).unref?.();
	} finally {
		store.runningJobs.delete(jobId);
	}
}
function createBaseEthJob(ownerId, clientId, receiver, amount) {
	const store = getStore();
	const dest = baseEthReceiver(receiver);
	const amountWei = baseEthAmount(amount);
	const existing = Array.from(store.jobs.values()).find((j) => j.ownerId === ownerId && j.clientId === clientId);
	if (existing) return { id: existing.id };
	if (Array.from(store.jobs.values()).find((j) => j.ownerId === ownerId && [
		"uploading",
		"running",
		"stopping"
	].includes(j.status))) throw new Error("আগের একটি Base ETH ব্যাচ এখনো চলছে");
	const job = {
		id: randomUUID(),
		ownerId,
		clientId: clientId.slice(0, 80),
		receiver: dest,
		amount_text: amountWei.toString(),
		status: "uploading",
		created_at: (/* @__PURE__ */ new Date()).toISOString(),
		finished_at: null,
		items: []
	};
	store.jobs.set(job.id, job);
	flushNow();
	return { id: job.id };
}
function uploadBaseEthChunk(ownerId, jobId, keys) {
	const job = getStore().jobs.get(jobId);
	if (!job || job.ownerId !== ownerId) throw new Error("ব্যাচ পাওয়া যায়নি");
	if (job.status !== "uploading") throw new Error("এই ব্যাচে আর কী যোগ করা যাবে না");
	const seen = new Set(job.items.map((it) => it.wallet_address.toLowerCase()));
	let added = 0;
	for (const raw of keys.slice(0, Math.max(100, 500))) {
		const clean = String(raw).trim();
		if (!/^(0x)?[a-f\d]{64}$/i.test(clean)) continue;
		const pk = "0x" + clean.replace(/^0x/i, "").toLowerCase();
		try {
			const addr = new Wallet(pk).address;
			const lower = addr.toLowerCase();
			if (seen.has(lower) || lower === job.receiver.toLowerCase()) continue;
			seen.add(lower);
			job.items.push({
				id: randomUUID(),
				wallet_address: addr,
				encrypted_key: encryptOwnerSecret(ownerId, pk),
				status: "pending",
				tx_hash: null,
				signed_tx: null,
				nonce: null,
				attempts: 0,
				end_retried: false,
				error_message: null
			});
			added += 1;
		} catch {}
	}
	schedulePersist();
	return {
		ok: true,
		added,
		total: job.items.length
	};
}
function startBaseEthJob(ownerId, jobId) {
	const job = getStore().jobs.get(jobId);
	if (!job || job.ownerId !== ownerId) throw new Error("ব্যাচ পাওয়া যায়নি");
	if (job.status === "uploading") {
		if (job.items.length === 0) throw new Error("কোনো সঠিক প্রাইভেট কী নেই");
		job.status = "running";
		flushNow();
		runBaseEthJob(job.id);
	}
	return {
		ok: true,
		status: job.status
	};
}
function stopBaseEthJob(ownerId, jobId) {
	const job = getStore().jobs.get(jobId);
	if (!job || job.ownerId !== ownerId) throw new Error("ব্যাচ পাওয়া যায়নি");
	if (job.status === "uploading" || job.status === "running") {
		job.status = "stopping";
		for (const it of job.items) if (it.status === "pending" && !it.tx_hash) {
			it.status = "cancelled";
			it.encrypted_key = "";
			it.error_message = "থামানো হয়েছে";
		}
		if (!job.items.some((it) => it.status === "confirming")) {
			job.status = "stopped";
			job.finished_at = (/* @__PURE__ */ new Date()).toISOString();
		}
		flushNow();
	}
	return {
		ok: true,
		status: job.status
	};
}
function getBaseEthStatus(ownerId, jobId, page = 0) {
	const store = getStore();
	const ownJobs = Array.from(store.jobs.values()).filter((j) => j.ownerId === ownerId).sort((a, b) => b.created_at.localeCompare(a.created_at));
	const selected = jobId ? ownJobs.find((j) => j.id === jobId) ?? null : ownJobs[0] ?? null;
	const jobs = ownJobs.map((j) => ({
		id: j.id,
		status: j.status,
		created_at: j.created_at,
		total: j.items.length
	}));
	if (!selected) return {
		job: null,
		jobs,
		summary: null,
		collected: "0",
		items: []
	};
	let success = 0;
	let failed = 0;
	let pending = 0;
	let cancelled = 0;
	for (const it of selected.items) if (it.status === "success") success += 1;
	else if (it.status === "failed") failed += 1;
	else if (it.status === "cancelled") cancelled += 1;
	else pending += 1;
	const start = Math.max(0, Math.floor(Number(page) || 0)) * PAGE_SIZE;
	const items = selected.items.slice(start, start + PAGE_SIZE).map((it) => ({
		id: it.id,
		wallet_address: it.wallet_address,
		status: it.status,
		tx_hash: it.tx_hash,
		error_message: it.error_message
	}));
	const collectedWei = BigInt(selected.amount_text) * BigInt(success);
	return {
		job: {
			id: selected.id,
			receiver: selected.receiver,
			amount_text: selected.amount_text,
			status: selected.status,
			total: selected.items.length,
			created_at: selected.created_at,
			finished_at: selected.finished_at
		},
		jobs,
		summary: {
			total: selected.items.length,
			success,
			failed,
			pending,
			cancelled
		},
		collected: formatEther(collectedWei),
		items
	};
}
export { baseEthDurationMinutes as a, baseEthNodeOrder as c, createBaseEthJob as d, getBaseEthStatus as f, uploadBaseEthChunk as g, stopBaseEthJob as h, baseEthDefiniteError as i, baseEthReceiver as l, startBaseEthJob as m, BASE_ETH_DEFAULT_AMOUNT as n, baseEthFees as o, local_worker_server_BGXLhNzE_exports as p, baseEthAmount as r, baseEthKeys as s, BASE_ETH_CHAIN_ID as t, baseEthTransferProven as u };
