import { n as __exportAll } from "../_runtime.mjs";
import processModule from "node:process";
import { t as __exportAll$1 } from "./rolldown-runtime-D3KUYPsf.mjs";
import fs from "node:fs";
import path from "node:path";
import { i as Interface, l as formatEther, n as JsonRpcProvider, r as Contract, s as getAddress, t as Wallet, u as formatUnits } from "../_libs/ethers.mjs";
import { n as shouldRequeueClaim, t as isTransientRpcError } from "./claimRetry-Bo6h8mL1.mjs";
import { n as encryptOwnerSecret, t as decryptOwnerSecret } from "./crypto.server-DXZ4QDP4.mjs";
// node_modules/.nitro/vite/services/ssr/assets/worker.server-CfRks8If.js
var worker_server_CfRks8If_exports = /* @__PURE__ */ __exportAll({ a: () => worker_server_exports });
var GD_NETWORKS = {
	celo: {
		id: "celo",
		label: "Celo",
		chainId: 42220,
		rpc: "https://forno.celo.org",
		rpcs: [
			"https://forno.celo.org",
			"https://rpc.ankr.com/celo",
			"https://celo.drpc.org"
		],
		identityAddress: "0xC361A6E67822a0EDc17D899227dd9FC50BD62F42",
		ubiSchemeAddress: "0x43d72Ff17701B2DA814620735C39C620Ce0ea4A1",
		gdTokenAddress: "0x62B8B11039FcfE5aB0C56E502b1C372A3d2a9c7A",
		explorerTxBase: "https://celoscan.io/tx/",
		gdDecimals: 18
	},
	xdc: {
		id: "xdc",
		label: "XDC",
		chainId: 50,
		rpc: "https://erpc.xinfin.network",
		rpcs: [
			"https://erpc.xinfin.network",
			"https://rpc.xinfin.network",
			"https://rpc1.xinfin.network",
			"https://rpc.ankr.com/xdc",
			"https://erpc.xdcrpc.com",
			"https://xdc.public-rpc.com"
		],
		identityAddress: "0x27a4a02C9ed591E1a86e2e5D05870292c34622C9",
		ubiSchemeAddress: "0x22867567E2D80f2049200E25C6F31CB6Ec2F0faf",
		gdTokenAddress: "0xEC2136843a983885AebF2feB3931F73A8eBEe50c",
		explorerTxBase: "https://xdcscan.com/tx/",
		gdDecimals: 18
	},
	fuse: {
		id: "fuse",
		label: "Fuse",
		chainId: 122,
		rpc: "https://rpc.fuse.io",
		rpcs: ["https://rpc.fuse.io", "https://fuse.drpc.org"],
		identityAddress: "0x2F9C28de9e6d44b71B91b8BA337A5D82e308E7BE",
		ubiSchemeAddress: "0xd253A5203817225e9768C05E5996d642fb96bA86",
		gdTokenAddress: "0x495d133B938596C9984d462F007B676bDc57eCEC",
		explorerTxBase: "https://explorer.fuse.io/tx/",
		gdDecimals: 2
	}
};
function resolveNetwork(input) {
	const v = typeof input === "string" ? input.toLowerCase().trim() : "";
	if (v === "xdc") return GD_NETWORKS.xdc;
	if (v === "fuse") return GD_NETWORKS.fuse;
	return GD_NETWORKS.celo;
}
var CLAIM_EVIDENCE_ABI = ["function periodStart() view returns (uint256)", "function lastClaimed(address) view returns (uint256)"];
var TRANSFER_TOPIC = "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef";
function claimedInPeriod(last, start, timestamp) {
	if (start <= 0n || timestamp < start || last <= 0n || last > timestamp) return false;
	return last >= start + (timestamp - start) / 86400n * 86400n;
}
function receivedGd(logs, wallet, token) {
	const recipient = "0x" + "0".repeat(24) + wallet.slice(2).toLowerCase();
	return logs.some((log) => {
		const topics = (log.topics || []).map((topic) => String(topic).toLowerCase());
		if (String(log.address).toLowerCase() !== token.toLowerCase() || topics[0] !== TRANSFER_TOPIC || topics[2] !== recipient) return false;
		try {
			return BigInt(log.data || "0x0") > 0n;
		} catch {
			return false;
		}
	});
}
async function verifyPriorClaim(ubi, provider, wallet) {
	try {
		const block = await provider.getBlock("latest");
		if (!block) return false;
		const options = { blockTag: block.number };
		const [start, last] = await Promise.all([ubi.periodStart(options), ubi.lastClaimed(wallet, options)]);
		return claimedInPeriod(BigInt(last), BigInt(start), BigInt(block.timestamp));
	} catch {
		return false;
	}
}
var worker_server_exports = /* @__PURE__ */ __exportAll$1({ ensureClaimWorkerBootstrapped: () => ensureClaimWorkerBootstrapped });
var STATE_FILE = path.resolve(processModule.cwd(), ".data", "gd-claim-state.json");
var MAX_PERSISTED_COMPLETED = 10;
var persistTimer = null;
function writeClaimSnapshot() {
	try {
		const store = globalThis.__gdClaimStore;
		if (!store) return;
		const all = Array.from(store.jobs.values());
		const active = all.filter((j) => j.status !== "completed" || j.uploading);
		const completed = all.filter((j) => j.status === "completed" && !j.uploading).sort((a, b) => (b.finished_at || b.created_at).localeCompare(a.finished_at || a.created_at)).slice(0, MAX_PERSISTED_COMPLETED);
		const payload = { jobs: [...active, ...completed].map((job) => ({
			id: job.id,
			ownerId: job.ownerId,
			clientBatchId: job.clientBatchId,
			batch_name: job.batch_name,
			network: job.network,
			status: job.status,
			gas_phase: job.gas_phase,
			uploading: job.uploading,
			total: job.total,
			done: job.done,
			failed: job.failed,
			needs_gas: job.needs_gas,
			created_at: job.created_at,
			finished_at: job.finished_at,
			wallets: job.wallets.map((w) => {
				let encrypted_key = null;
				if (w.private_key && w.status !== "success") try {
					encrypted_key = encryptOwnerSecret(job.ownerId, w.private_key);
				} catch {
					encrypted_key = null;
				}
				const { private_key: _pk, ...safe } = w;
				return {
					...safe,
					encrypted_key
				};
			})
		})) };
		fs.mkdirSync(path.dirname(STATE_FILE), { recursive: true });
		const tmp = `${STATE_FILE}.tmp`;
		fs.writeFileSync(tmp, JSON.stringify(payload), { mode: 384 });
		fs.renameSync(tmp, STATE_FILE);
	} catch {}
}
function flushClaimPersistNow() {
	if (persistTimer) {
		clearTimeout(persistTimer);
		persistTimer = null;
	}
	writeClaimSnapshot();
}
function scheduleClaimPersist() {
	if (persistTimer) return;
	persistTimer = setTimeout(() => {
		persistTimer = null;
		writeClaimSnapshot();
	}, 1500);
	persistTimer.unref?.();
}
function hydrateClaimStore(store) {
	const toResume = [];
	try {
		if (!fs.existsSync(STATE_FILE)) return toResume;
		const raw = JSON.parse(fs.readFileSync(STATE_FILE, "utf8"));
		if (!Array.isArray(raw.jobs)) return toResume;
		for (const pj of raw.jobs) {
			if (!pj?.id || !pj?.ownerId || !Array.isArray(pj.wallets)) continue;
			const seen = /* @__PURE__ */ new Set();
			const wallets = pj.wallets.map((pw) => {
				const lower = pw.wallet_address.toLowerCase();
				seen.add(lower);
				let pk = null;
				if (pw.encrypted_key && pw.status !== "success") pk = decryptOwnerSecret(pj.ownerId, pw.encrypted_key);
				return {
					wallet_address: pw.wallet_address,
					private_key: pk,
					status: pw.status === "claiming" ? "pending" : pw.status,
					tx_hash: pw.tx_hash ?? null,
					error_message: pw.error_message ?? null,
					gas_requests: pw.gas_requests ?? 0,
					attempts: pw.attempts ?? 0,
					processed_at: pw.processed_at ?? null
				};
			});
			const job = {
				...pj,
				wallets,
				seen
			};
			store.jobs.set(job.id, job);
			store.clientBatchToJob.set(`${job.ownerId}:${job.clientBatchId}`, job.id);
			if (!job.uploading && job.wallets.some((w) => w.status === "pending" && w.private_key)) {
				job.status = "running";
				toResume.push(job.id);
			}
		}
	} catch {}
	return toResume;
}
function hookClaimShutdownFlush() {
	if (globalThis.__gdClaimShutdownHooked) return;
	if (typeof processModule === "undefined" || typeof processModule.once !== "function") return;
	globalThis.__gdClaimShutdownHooked = true;
	const flush = () => {
		if (globalThis.__gdClaimStore) flushClaimPersistNow();
	};
	processModule.once("SIGTERM", flush);
	processModule.once("SIGINT", flush);
	processModule.once("beforeExit", flush);
}
function getClaimStore() {
	hookClaimShutdownFlush();
	if (!globalThis.__gdClaimStore) {
		const store = {
			jobs: /* @__PURE__ */ new Map(),
			clientBatchToJob: /* @__PURE__ */ new Map(),
			runningJobs: /* @__PURE__ */ new Set()
		};
		globalThis.__gdClaimStore = store;
		const toResume = hydrateClaimStore(store);
		if (toResume.length > 0) setTimeout(() => {
			for (const id of toResume) runJob(id);
		}, 1500).unref?.();
	}
	return globalThis.__gdClaimStore;
}
function ensureClaimWorkerBootstrapped() {
	try {
		if (!fs.existsSync(STATE_FILE)) return false;
		getClaimStore();
		return true;
	} catch {
		return false;
	}
}
var UBI_ABI = [
	...CLAIM_EVIDENCE_ABI,
	"function claim() returns (uint256)",
	"function checkEntitlement(address member) view returns (uint256)",
	"function checkEntitlement() view returns (uint256)"
];
var IDENTITY_ABI = ["function isWhitelisted(address account) view returns (bool)"];
var MULTICALL3_ADDRESS = "0xcA11bde05977b3631167028862bE2a173976CA11";
var MULTICALL3_ABI = ["function tryAggregate(bool requireSuccess, tuple(address target, bytes callData)[] calls) returns (tuple(bool success, bytes returnData)[])"];
var identityIface = new Interface(["function isWhitelisted(address account) view returns (bool)"]);
var erc20Iface = new Interface(["function balanceOf(address) view returns (uint256)"]);
var ubiIface = new Interface(["function checkEntitlement(address member) view returns (uint256)"]);
var CONCURRENCY = 24;
var READ_TIMEOUT_MS = 1e4;
var SEND_TIMEOUT_MS = 15e3;
var RECEIPT_TIMEOUT_MS = 3e4;
var MAX_JOBS = 100;
var providerPools = {};
var rpcCursor = 0;
function providerFor(net) {
	let pool = providerPools[net];
	if (!pool) {
		const cfg = GD_NETWORKS[net];
		pool = (cfg.rpcs?.length ? cfg.rpcs : [cfg.rpc]).map((u) => new JsonRpcProvider(u, cfg.chainId, {
			staticNetwork: true,
			batchMaxCount: 1
		}));
		providerPools[net] = pool;
	}
	return pool[rpcCursor++ % pool.length];
}
function withTimeout(p, ms, label) {
	let t;
	return Promise.race([p, new Promise((_, rej) => {
		t = setTimeout(() => rej(/* @__PURE__ */ new Error(`${label} timeout`)), ms);
	})]).finally(() => clearTimeout(t));
}
function classifyError(err) {
	const e = err;
	const raw = (e?.message || e?.shortMessage || e?.reason || String(err) || "").toLowerCase();
	if (raw.includes("no entitlement") || raw.includes("already claimed") || raw.includes("alreadyclaim") || raw.includes("claim no-op")) return "already";
	if (raw.includes("insufficient funds") || raw.includes("insufficient balance") || raw.includes("gas required exceeds") || e?.code === "INSUFFICIENT_FUNDS") return "gas";
	if (raw.includes("not whitelisted") || raw.includes("whitelist") || raw.includes("identity") || raw.includes("not verified")) return "kyc";
	return "other";
}
function formatGasNeed(wei) {
	return Number(formatEther(wei)).toFixed(6).replace(/0+$/, "").replace(/\.$/, "");
}
function recomputeCounts(job) {
	let done = 0;
	let failed = 0;
	let needsGas = 0;
	let pending = 0;
	for (const w of job.wallets) if (w.status === "success") done++;
	else if (w.status === "pending" || w.status === "claiming") pending++;
	else {
		failed++;
		if (w.status === "failed_gas" || w.status === "needs_gas" || w.status === "waiting_gas") needsGas++;
	}
	job.total = job.wallets.length;
	job.done = done;
	job.failed = failed;
	job.needs_gas = needsGas;
	if (!job.uploading && pending === 0) {
		job.status = "completed";
		if (!job.finished_at) job.finished_at = (/* @__PURE__ */ new Date()).toISOString();
	}
}
async function readEntitlement(ubi, address) {
	try {
		const value = await ubi["checkEntitlement(address)"].staticCall(address);
		return { amount: BigInt(value) };
	} catch (firstError) {
		try {
			const value = await ubi["checkEntitlement()"].staticCall();
			return { amount: BigInt(value) };
		} catch {
			return { error: firstError };
		}
	}
}
async function claimSingleWalletOnChain(net, walletAddress, privateKey, priorTxHash) {
	return claimOnce(net, {
		wallet_address: walletAddress,
		private_key: privateKey,
		status: "claiming",
		tx_hash: priorTxHash ?? null,
		error_message: null,
		gas_requests: 0,
		attempts: 0,
		processed_at: null
	});
}
async function claimOnce(net, row) {
	if (!row.private_key) return {
		status: "failed",
		error: "missing key"
	};
	try {
		const cfg = GD_NETWORKS[net];
		const provider = providerFor(net);
		const signer = new Wallet(row.private_key, provider);
		const ubi = new Contract(cfg.ubiSchemeAddress, UBI_ABI, signer);
		const identity = new Contract(cfg.identityAddress, IDENTITY_ABI, provider);
		const addr = row.wallet_address.toLowerCase();
		if (row.tx_hash) try {
			const prior = await withTimeout(provider.getTransactionReceipt(row.tx_hash), READ_TIMEOUT_MS, "receipt read");
			if (prior && prior.status === 1 && receivedGd([...prior.logs || []], addr, cfg.gdTokenAddress)) return {
				status: "success",
				txHash: row.tx_hash
			};
		} catch {}
		const [whitelistedRes, entitlement] = await Promise.allSettled([withTimeout(identity.isWhitelisted(addr), READ_TIMEOUT_MS, "whitelist read"), withTimeout(readEntitlement(ubi, addr), READ_TIMEOUT_MS, "entitlement read")]);
		if (whitelistedRes.status === "fulfilled" && whitelistedRes.value === false) return {
			status: "failed_kyc",
			error: "not whitelisted — transaction skipped"
		};
		if (entitlement.status === "fulfilled") {
			const ent = entitlement.value;
			if (typeof ent.amount === "bigint" && ent.amount === 0n) return {
				status: "already_claimed",
				error: "Already claimed in current on-chain period"
			};
			if (ent.error) {
				const cls = classifyError(ent.error);
				const msg = String(ent.error?.shortMessage || ent.error?.reason || ent.error?.message || "entitlement check failed").slice(0, 240);
				if (cls === "gas") return {
					status: "failed_gas",
					error: msg
				};
				if (cls === "kyc") return {
					status: "failed_kyc",
					error: msg
				};
			}
		}
		const [feeDataRes, estimatedGasRes, balanceRes] = await Promise.allSettled([
			withTimeout(provider.getFeeData(), READ_TIMEOUT_MS, "fee read"),
			withTimeout(ubi.claim.estimateGas(), READ_TIMEOUT_MS, "gas estimate"),
			withTimeout(provider.getBalance(addr), READ_TIMEOUT_MS, "balance read")
		]);
		let tx;
		try {
			if (estimatedGasRes.status === "rejected") throw estimatedGasRes.reason;
			if (feeDataRes.status === "rejected") throw feeDataRes.reason;
			const feeData = feeDataRes.value;
			const estimatedGas = BigInt(estimatedGasRes.value);
			const gasUnitPrice = feeData.gasPrice ?? feeData.maxFeePerGas;
			let gasLimit = estimatedGas * 120n / 100n;
			if (gasUnitPrice && balanceRes.status === "fulfilled") {
				const balance = balanceRes.value;
				if (balance < gasLimit * gasUnitPrice) gasLimit = estimatedGas * 105n / 100n;
				const required = gasLimit * gasUnitPrice;
				if (balance < required) return {
					status: "failed_gas",
					error: `insufficient ${cfg.label === "XDC" ? "XDC" : cfg.label === "Fuse" ? "FUSE" : "CELO"} for gas: has ${formatGasNeed(balance)}, needs about ${formatGasNeed(required)}`
				};
			}
			tx = await withTimeout(ubi.claim({
				gasLimit,
				...feeData.gasPrice ? { gasPrice: feeData.gasPrice } : {}
			}), SEND_TIMEOUT_MS, "claim send");
		} catch (e) {
			const cls = classifyError(e);
			const errObj = e;
			const msg = (errObj?.shortMessage || errObj?.reason || errObj?.message || "claim revert").slice(0, 240);
			if (cls === "gas") return {
				status: "failed_gas",
				error: msg
			};
			if (cls === "kyc") return {
				status: "failed_kyc",
				error: msg
			};
			if (cls === "already" && await verifyPriorClaim(ubi, provider, addr)) return {
				status: "already_claimed",
				error: "Verified claim in current on-chain period"
			};
			return {
				status: "failed",
				error: msg
			};
		}
		const classifyReceipt = (receipt) => {
			if (receipt && receipt.status === 1) {
				if (receivedGd([...receipt.logs || []], addr, cfg.gdTokenAddress)) return {
					status: "success",
					txHash: tx.hash
				};
				return {
					status: "failed",
					txHash: tx.hash,
					error: "Claim unconfirmed: no verified G$ transfer received"
				};
			}
			return {
				status: "failed",
				txHash: tx.hash,
				error: "tx reverted"
			};
		};
		try {
			return classifyReceipt(await tx.wait(1, RECEIPT_TIMEOUT_MS));
		} catch (e) {
			const msg = e instanceof Error ? e.message : String(e);
			if (/timeout/i.test(msg) && tx?.hash) {
				for (let i = 0; i < 4; i++) {
					await new Promise((r) => setTimeout(r, 3e3));
					try {
						const r = await withTimeout(providerFor(net).getTransactionReceipt(tx.hash), READ_TIMEOUT_MS, "receipt read");
						if (r) return classifyReceipt(r);
					} catch {}
				}
				return {
					status: "failed",
					txHash: tx.hash,
					error: "receipt pending — tx may have succeeded, check explorer"
				};
			}
			return {
				status: "failed",
				txHash: tx?.hash,
				error: msg.slice(0, 240)
			};
		}
	} catch (e) {
		const cls = classifyError(e);
		const msg = (e instanceof Error ? e.message : String(e)).slice(0, 240);
		if (cls === "gas") return {
			status: "failed_gas",
			error: msg
		};
		if (cls === "kyc") return {
			status: "failed_kyc",
			error: msg
		};
		return {
			status: "failed",
			error: msg
		};
	}
}
async function runJob(jobId) {
	const { jobs, runningJobs } = getClaimStore();
	if (runningJobs.has(jobId)) return;
	const job = jobs.get(jobId);
	if (!job || job.uploading) return;
	runningJobs.add(jobId);
	job.status = "running";
	scheduleClaimPersist();
	const pickNext = () => {
		for (const w of job.wallets) if (w.status === "pending") {
			w.status = "claiming";
			return w;
		}
		return null;
	};
	try {
		const workers = Array.from({ length: Math.min(CONCURRENCY, Math.max(1, job.wallets.length)) }, async () => {
			while (true) {
				const w = pickNext();
				if (!w) break;
				let res = await claimOnce(job.network, w);
				for (let i = 0; i < 2 && res.status === "failed" && isTransientRpcError(res.error); i++) {
					await new Promise((r) => setTimeout(r, 1e3 * (i + 1)));
					if (res.txHash) w.tx_hash = res.txHash;
					res = await claimOnce(job.network, w);
				}
				if (shouldRequeueClaim(res.status, res.error, w.attempts)) {
					w.attempts += 1;
					w.tx_hash = res.txHash || w.tx_hash || null;
					w.error_message = (res.error || "").slice(0, 240);
					w.status = "pending";
				} else {
					w.attempts += 1;
					w.tx_hash = res.txHash || w.tx_hash || null;
					w.error_message = res.status === "success" ? null : (res.error || "unknown").slice(0, 240);
					w.processed_at = (/* @__PURE__ */ new Date()).toISOString();
					w.status = res.status;
					if (res.status === "success") w.private_key = null;
				}
				recomputeCounts(job);
				scheduleClaimPersist();
			}
		});
		await Promise.all(workers);
		recomputeCounts(job);
		scheduleClaimPersist();
	} finally {
		runningJobs.delete(jobId);
	}
}
function submitClaimChunk(input) {
	const { jobs, clientBatchToJob } = getClaimStore();
	const net = resolveNetwork(input.network).id;
	const scopeKey = `${input.ownerId}:${input.clientBatchId}`;
	let jobId = clientBatchToJob.get(scopeKey);
	let job = jobId ? jobs.get(jobId) : void 0;
	if (!job) {
		if (jobs.size >= MAX_JOBS) {
			for (const [oldId, oldJob] of jobs.entries()) if (oldJob.status === "completed") {
				jobs.delete(oldId);
				clientBatchToJob.delete(`${oldJob.ownerId}:${oldJob.clientBatchId}`);
				if (jobs.size < MAX_JOBS) break;
			}
		}
		jobId = crypto.randomUUID().replace(/-/g, "");
		job = {
			id: jobId,
			ownerId: input.ownerId,
			clientBatchId: input.clientBatchId,
			batch_name: (input.batchName || "").trim().slice(0, 80) || `Claim ${(/* @__PURE__ */ new Date()).toLocaleDateString("bn-BD")}`,
			network: net,
			status: "pending",
			gas_phase: "none",
			uploading: !input.final,
			total: 0,
			done: 0,
			failed: 0,
			needs_gas: 0,
			created_at: (/* @__PURE__ */ new Date()).toISOString(),
			finished_at: null,
			wallets: [],
			seen: /* @__PURE__ */ new Set()
		};
		jobs.set(jobId, job);
		clientBatchToJob.set(scopeKey, jobId);
	}
	for (const raw of input.privateKeys.slice(0, 2e3)) {
		if (typeof raw !== "string") continue;
		const trimmed = raw.trim();
		if (!/^(0x)?[a-fA-F0-9]{64}$/.test(trimmed)) continue;
		const pk = trimmed.startsWith("0x") ? trimmed : `0x${trimmed}`;
		try {
			const addr = new Wallet(pk).address;
			const lower = addr.toLowerCase();
			if (job.seen.has(lower)) continue;
			job.seen.add(lower);
			job.wallets.push({
				wallet_address: addr,
				private_key: pk,
				status: "pending",
				tx_hash: null,
				error_message: null,
				gas_requests: 0,
				attempts: 0,
				processed_at: null
			});
		} catch {}
	}
	job.total = job.wallets.length;
	if (input.final) {
		job.uploading = false;
		recomputeCounts(job);
		scheduleClaimPersist();
		if (job.status !== "completed") runJob(job.id);
	} else scheduleClaimPersist();
	return {
		job_id: job.id,
		total: job.total,
		status: job.status
	};
}
function getClaimJobStatus(ownerId, jobId, includeWallets = true) {
	const { jobs } = getClaimStore();
	const job = jobs.get(jobId);
	if (!job || job.ownerId !== ownerId) return null;
	recomputeCounts(job);
	return {
		job: {
			id: job.id,
			batch_name: job.batch_name,
			network: job.network,
			status: job.status,
			gas_phase: job.gas_phase,
			total: job.total,
			done: job.done,
			failed: job.failed,
			needs_gas: job.needs_gas,
			created_at: job.created_at,
			finished_at: job.finished_at
		},
		wallets: includeWallets ? job.wallets.map((w) => ({
			wallet_address: w.wallet_address,
			status: w.status,
			tx_hash: w.tx_hash,
			error_message: w.error_message,
			gas_requests: w.gas_requests,
			processed_at: w.processed_at,
			private_key: w.private_key
		})) : []
	};
}
async function readDirect(addresses, mode, net) {
	const cfg = GD_NETWORKS[net];
	const provider = providerFor(net);
	const identity = new Contract(cfg.identityAddress, ["function isWhitelisted(address) view returns (bool)"], provider);
	const token = new Contract(cfg.gdTokenAddress, ["function balanceOf(address) view returns (uint256)"], provider);
	const ubi = new Contract(cfg.ubiSchemeAddress, ["function checkEntitlement(address) view returns (uint256)"], provider);
	return Promise.all(addresses.map(async (a) => {
		let whitelisted = false;
		let balWei = 0n;
		let ent = 0n;
		try {
			if (mode === "kyc_only" || mode === "full") whitelisted = await identity.isWhitelisted(a);
		} catch {}
		try {
			if (mode === "balance_only" || mode === "full") balWei = BigInt(await token.balanceOf(a));
		} catch {}
		try {
			if (mode === "full") ent = BigInt(await ubi.checkEntitlement(a));
		} catch {}
		return {
			address: a,
			whitelisted,
			balance: formatUnits(balWei, cfg.gdDecimals),
			balanceWei: String(balWei),
			entitlement: formatUnits(ent, cfg.gdDecimals),
			canClaim: whitelisted && ent > 0n
		};
	}));
}
async function inspectWallets(rawAddresses, mode, network) {
	const seen = /* @__PURE__ */ new Set();
	const addresses = [];
	for (const a of rawAddresses.slice(0, 500)) {
		if (typeof a !== "string") continue;
		try {
			const checksum = getAddress(a.trim());
			const lower = checksum.toLowerCase();
			if (seen.has(lower)) continue;
			seen.add(lower);
			addresses.push(checksum);
		} catch {}
	}
	const cfg = resolveNetwork(network);
	const chunkSize = mode === "full" ? 60 : 180;
	const chunks = [];
	for (let i = 0; i < addresses.length; i += chunkSize) chunks.push(addresses.slice(i, i + chunkSize));
	const inspectChunk = async (chunk) => {
		const calls = [];
		for (const addr of chunk) if (mode === "kyc_only") calls.push({
			target: cfg.identityAddress,
			callData: identityIface.encodeFunctionData("isWhitelisted", [addr])
		});
		else if (mode === "balance_only") calls.push({
			target: cfg.gdTokenAddress,
			callData: erc20Iface.encodeFunctionData("balanceOf", [addr])
		});
		else calls.push({
			target: cfg.identityAddress,
			callData: identityIface.encodeFunctionData("isWhitelisted", [addr])
		}, {
			target: cfg.gdTokenAddress,
			callData: erc20Iface.encodeFunctionData("balanceOf", [addr])
		}, {
			target: cfg.ubiSchemeAddress,
			callData: ubiIface.encodeFunctionData("checkEntitlement", [addr])
		});
		try {
			const returns = await withTimeout(new Contract(MULTICALL3_ADDRESS, MULTICALL3_ABI, providerFor(cfg.id)).tryAggregate.staticCall(false, calls), READ_TIMEOUT_MS, "multicall");
			if (!Array.isArray(returns) || returns.length === 0) throw new Error("empty multicall");
			const stride = mode === "full" ? 3 : 1;
			return chunk.map((address, i) => {
				const base = i * stride;
				let whitelisted = false;
				let balWei = 0n;
				let ent = 0n;
				try {
					if (mode === "kyc_only" && returns[base]?.success) whitelisted = Boolean(identityIface.decodeFunctionResult("isWhitelisted", returns[base].returnData)[0]);
					else if (mode === "balance_only" && returns[base]?.success) balWei = BigInt(erc20Iface.decodeFunctionResult("balanceOf", returns[base].returnData)[0]);
					else if (mode === "full") {
						if (returns[base]?.success) whitelisted = Boolean(identityIface.decodeFunctionResult("isWhitelisted", returns[base].returnData)[0]);
						if (returns[base + 1]?.success) balWei = BigInt(erc20Iface.decodeFunctionResult("balanceOf", returns[base + 1].returnData)[0]);
						if (returns[base + 2]?.success) ent = BigInt(ubiIface.decodeFunctionResult("checkEntitlement", returns[base + 2].returnData)[0]);
					}
				} catch {}
				return {
					address,
					whitelisted,
					balance: formatUnits(balWei, cfg.gdDecimals),
					balanceWei: String(balWei),
					entitlement: formatUnits(ent, cfg.gdDecimals),
					canClaim: whitelisted && ent > 0n
				};
			});
		} catch {
			return readDirect(chunk, mode, cfg.id);
		}
	};
	const results = (await Promise.all(chunks.map(inspectChunk))).flat();
	const now = /* @__PURE__ */ new Date();
	const nextUtcMidnight = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1, 0, 0, 0));
	return {
		checked_at: now.toISOString(),
		next_claim_window_at: nextUtcMidnight.toISOString(),
		results
	};
}
export { worker_server_CfRks8If_exports as a, submitClaimChunk as i, getClaimJobStatus as n, inspectWallets as r, claimSingleWalletOnChain as t };
