import { n as __exportAll } from "../_runtime.mjs";
import processModule from "node:process";
import { t as __exportAll$1 } from "./rolldown-runtime-D3KUYPsf.mjs";
import { randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { t as Wallet } from "../_libs/ethers.mjs";
import { n as encryptOwnerSecret, t as decryptOwnerSecret } from "./crypto.server-DXZ4QDP4.mjs";
import { i as getWebshareConfig, n as createGasJob, r as getOwnerGasJob } from "./worker.server-D5kaqFp6.mjs";
import { t as claimSingleWalletOnChain } from "./worker.server-CfRks8If.mjs";
import { t as isTransientRpcError } from "./claimRetry-Bo6h8mL1.mjs";
// node_modules/.nitro/vite/services/ssr/assets/worker.server-BrVB0mL2.js
var worker_server_BrVB0mL2_exports = /* @__PURE__ */ __exportAll({ p: () => worker_server_exports });
var worker_server_exports = /* @__PURE__ */ __exportAll$1({ ensureDailyWorkerBootstrapped: () => ensureDailyWorkerBootstrapped });
var STATE_FILE = path.resolve(processModule.cwd(), ".data", "daily-claim-state.json");
var CLAIM_LANES = 20;
var SCHEDULER_TICK_MS = 3e4;
var MAX_RUNS_PER_GROUP = 3;
var persistTimer = null;
function bdNow() {
	const shifted = new Date(Date.now() + 216e5);
	return {
		date: shifted.toISOString().slice(0, 10),
		minutes: shifted.getUTCHours() * 60 + shifted.getUTCMinutes()
	};
}
function normalizeNet(raw) {
	return raw === "xdc" || raw === "fuse" ? raw : "celo";
}
function clampInt(raw, min, max, fallback) {
	const n = Number(raw);
	if (!Number.isFinite(n)) return fallback;
	return Math.max(min, Math.min(max, Math.round(n)));
}
function writeSnapshot() {
	try {
		const store = globalThis.__dailyClaimStore;
		if (!store) return;
		const byGroup = /* @__PURE__ */ new Map();
		for (const run of store.runs.values()) {
			const list = byGroup.get(run.group_id) ?? [];
			list.push(run);
			byGroup.set(run.group_id, list);
		}
		const keptRuns = [];
		for (const list of byGroup.values()) {
			const active = list.filter((r) => r.phase !== "completed");
			const done = list.filter((r) => r.phase === "completed").sort((a, b) => b.started_at.localeCompare(a.started_at)).slice(0, MAX_RUNS_PER_GROUP);
			keptRuns.push(...active, ...done);
		}
		const payload = {
			groups: Array.from(store.groups.values()),
			wallets: Array.from(store.wallets.values()),
			runs: keptRuns
		};
		fs.mkdirSync(path.dirname(STATE_FILE), { recursive: true });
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
	writeSnapshot();
}
function schedulePersist() {
	if (persistTimer) return;
	persistTimer = setTimeout(() => {
		persistTimer = null;
		writeSnapshot();
	}, 1500);
	persistTimer.unref?.();
}
function hookShutdownFlush() {
	if (globalThis.__dailyClaimShutdownHooked) return;
	if (typeof processModule === "undefined" || typeof processModule.once !== "function") return;
	globalThis.__dailyClaimShutdownHooked = true;
	const flush = () => {
		if (globalThis.__dailyClaimStore) flushPersistNow();
	};
	processModule.once("SIGTERM", flush);
	processModule.once("SIGINT", flush);
	processModule.once("beforeExit", flush);
}
function hydrateStore(store) {
	const resumeIds = [];
	try {
		if (!fs.existsSync(STATE_FILE)) return resumeIds;
		const raw = JSON.parse(fs.readFileSync(STATE_FILE, "utf8"));
		if (Array.isArray(raw.groups)) {
			for (const g of raw.groups) if (g?.id && g?.ownerId) store.groups.set(g.id, g);
		}
		if (Array.isArray(raw.wallets)) {
			for (const w of raw.wallets) if (w?.id && w?.ownerId && w?.wallet_address) store.wallets.set(w.id, w);
		}
		if (Array.isArray(raw.runs)) for (const r of raw.runs) {
			if (!r?.id || !r?.ownerId || !r?.group_id) continue;
			store.runs.set(r.id, r);
			if (r.phase !== "completed") resumeIds.push(r.id);
		}
	} catch {}
	return resumeIds;
}
function recomputeRun(run) {
	let success = 0;
	let failedGas = 0;
	let failedOther = 0;
	let finalFailed = 0;
	for (const it of run.items) if (it.final_status === "success" || it.final_status === "already_claimed") success += 1;
	else if (it.final_status === "failed_gas") {
		failedGas += 1;
		finalFailed += 1;
	} else if (it.final_status === "failed_kyc" || it.final_status === "failed_other") {
		failedOther += 1;
		finalFailed += 1;
	}
	run.total = run.items.length;
	run.success = success;
	run.failed_gas = failedGas;
	run.failed_other = failedOther;
	run.final_failed = finalFailed;
}
function buildBreakdown(run) {
	const b = {
		success: 0,
		already_claimed: 0,
		failed_kyc: 0,
		failed_gas: 0,
		failed_other: 0,
		pending_gas_need: 0,
		gas_requested: 0,
		gas_loaded: 0,
		gas_load_failed: 0,
		pending_other: 0
	};
	const isFinished = run.phase === "completed";
	for (const it of run.items) if (it.final_status === "success") b.success += 1;
	else if (it.final_status === "already_claimed") b.already_claimed += 1;
	else if (it.final_status === "failed_kyc") b.failed_kyc += 1;
	else if (it.final_status === "failed_other") b.failed_other += 1;
	else if (it.final_status === "failed_gas") {
		if (isFinished) b.failed_gas += 1;
		else if (it.gas_request_status === "loaded") b.gas_loaded += 1;
		else if (it.gas_request_status === "failed") b.gas_load_failed += 1;
		else if (it.gas_request_status === "requested") b.gas_requested += 1;
		else b.pending_gas_need += 1;
	} else b.pending_other += 1;
	return b;
}
function latestRunForGroup(store, groupId) {
	let latest = null;
	for (const r of store.runs.values()) {
		if (r.group_id !== groupId) continue;
		if (!latest || r.started_at.localeCompare(latest.started_at) > 0) latest = r;
	}
	return latest;
}
async function runItemsConcurrent(run, targets, phase) {
	let idx = 0;
	const worker = async () => {
		while (true) {
			const i = idx++;
			if (i >= targets.length) break;
			const item = targets[i];
			const pk = decryptOwnerSecret(run.ownerId, item.encrypted_key);
			if (!pk) {
				if (phase === 1) {
					item.phase1_status = "failed_other";
					item.phase1_error = "Encryption key mismatch — cannot unlock wallet key";
				} else {
					item.phase2_status = "failed_other";
					item.phase2_error = "Encryption key mismatch — cannot unlock wallet key";
				}
				item.final_status = "failed_other";
				recomputeRun(run);
				schedulePersist();
				continue;
			}
			const priorTx = phase === 2 ? item.phase2_tx : item.phase1_tx;
			let res = await claimSingleWalletOnChain(run.network, item.wallet_address, pk, priorTx);
			for (let retry = 0; retry < 2 && res.status === "failed" && isTransientRpcError(res.error); retry++) {
				await new Promise((r) => setTimeout(r, 1200 * (retry + 1)));
				res = await claimSingleWalletOnChain(run.network, item.wallet_address, pk, res.txHash ?? priorTx);
			}
			const mapped = res.status === "failed" ? "failed_other" : res.status;
			if (phase === 1) {
				item.phase1_status = mapped;
				item.phase1_tx = res.txHash ?? item.phase1_tx ?? null;
				item.phase1_error = mapped === "success" ? null : res.error ?? null;
			} else {
				item.phase2_status = mapped;
				item.phase2_tx = res.txHash ?? item.phase2_tx ?? null;
				item.phase2_error = mapped === "success" ? null : res.error ?? null;
			}
			item.final_status = mapped;
			recomputeRun(run);
			schedulePersist();
		}
	};
	await Promise.all(Array.from({ length: Math.min(CLAIM_LANES, Math.max(1, targets.length)) }, worker));
}
async function waitForGasJob(ownerId, gasJobId, maxWaitMs = 27e5) {
	const deadline = Date.now() + maxWaitMs;
	while (Date.now() < deadline) {
		const view = getOwnerGasJob(ownerId, gasJobId);
		if (!view.job || view.job.status === "completed") return view;
		await new Promise((r) => setTimeout(r, 4e3));
	}
	return getOwnerGasJob(ownerId, gasJobId);
}
async function executeRun(runId) {
	const store = getStore();
	if (store.runningRuns.has(runId)) return;
	const run = store.runs.get(runId);
	if (!run || run.phase === "completed") return;
	store.runningRuns.add(runId);
	try {
		if (run.phase === "claiming") {
			const pending = run.items.filter((it) => it.phase1_status === "pending");
			if (pending.length > 0) await runItemsConcurrent(run, pending, 1);
			if (run.items.filter((it) => it.final_status === "failed_gas").length === 0) {
				run.phase = "completed";
				run.finished_at = (/* @__PURE__ */ new Date()).toISOString();
				recomputeRun(run);
				schedulePersist();
				return;
			}
			run.phase = "gas_requesting";
			schedulePersist();
		}
		if (run.phase === "gas_requesting") {
			const needGas = run.items.filter((it) => it.final_status === "failed_gas");
			if (needGas.length === 0) {
				run.phase = "completed";
				run.finished_at = (/* @__PURE__ */ new Date()).toISOString();
				recomputeRun(run);
				schedulePersist();
				return;
			}
			if (!getWebshareConfig()) {
				for (const it of needGas) it.gas_request_status = "failed";
				run.gas_requests_done_at = (/* @__PURE__ */ new Date()).toISOString();
				run.phase = "completed";
				run.finished_at = (/* @__PURE__ */ new Date()).toISOString();
				recomputeRun(run);
				schedulePersist();
				return;
			}
			let gasJobId = run.gas_job_id;
			if (!gasJobId || !getOwnerGasJob(run.ownerId, gasJobId).job) {
				const walletKeys = {};
				const addresses = [];
				for (const it of needGas) {
					addresses.push(it.wallet_address);
					it.gas_request_status = "requested";
					const pk = decryptOwnerSecret(run.ownerId, it.encrypted_key);
					if (pk) walletKeys[it.wallet_address.toLowerCase()] = pk;
				}
				gasJobId = createGasJob({
					ownerId: run.ownerId,
					batchName: `Daily ${run.network.toUpperCase()} ${run.run_date}`,
					network: run.network,
					delayMs: 2e3,
					wallets: addresses,
					walletKeys
				}).job.id;
				run.gas_job_id = gasJobId;
				schedulePersist();
			}
			const result = await waitForGasJob(run.ownerId, gasJobId);
			const statusMap = new Map(result.wallets.map((w) => [w.wallet_address.toLowerCase(), w.status]));
			let loadedCount = 0;
			for (const it of needGas) if (statusMap.get(it.wallet_address.toLowerCase()) === "success") {
				it.gas_request_status = "loaded";
				loadedCount += 1;
			} else it.gas_request_status = "failed";
			run.gas_requests_done_at = (/* @__PURE__ */ new Date()).toISOString();
			if (loadedCount === 0) {
				run.phase = "completed";
				run.finished_at = (/* @__PURE__ */ new Date()).toISOString();
				recomputeRun(run);
				schedulePersist();
				return;
			}
			const waitMin = clampInt(store.groups.get(run.group_id)?.retry_wait_minutes, 1, 240, 30);
			run.retry_after_at = new Date(Date.now() + waitMin * 6e4).toISOString();
			run.phase = "waiting_30m";
			schedulePersist();
		}
		if (run.phase === "waiting_30m") {
			const targetMs = run.retry_after_at ? Date.parse(run.retry_after_at) : 0;
			while (Date.now() < targetMs) {
				const remain = Math.min(3e4, targetMs - Date.now());
				if (remain <= 0) break;
				await new Promise((r) => setTimeout(r, remain));
			}
			run.phase = "retrying";
			schedulePersist();
		}
		if (run.phase === "retrying") {
			const retryTargets = run.items.filter((it) => it.final_status === "failed_gas" && (it.gas_request_status === "loaded" || it.phase2_status === "pending"));
			if (retryTargets.length > 0) await runItemsConcurrent(run, retryTargets, 2);
			run.phase = "completed";
			run.finished_at = (/* @__PURE__ */ new Date()).toISOString();
			recomputeRun(run);
			schedulePersist();
		}
	} finally {
		store.runningRuns.delete(runId);
	}
}
function schedulerTick() {
	const store = getStore();
	const { date, minutes } = bdNow();
	for (const group of store.groups.values()) {
		if (!group.enabled) continue;
		if (minutes < group.start_hour_bd * 60 + group.start_minute_bd) continue;
		let hasTodayOrActive = false;
		for (const r of store.runs.values()) {
			if (r.group_id !== group.id) continue;
			if (r.run_date === date || r.phase !== "completed") {
				hasTodayOrActive = true;
				break;
			}
		}
		if (hasTodayOrActive) continue;
		const groupWallets = Array.from(store.wallets.values()).filter((w) => w.ownerId === group.ownerId && w.group_id === group.id && w.is_active);
		if (groupWallets.length === 0) continue;
		startGroupRunInternal(group, groupWallets, date);
	}
}
function startGroupRunInternal(group, wallets, runDate) {
	const store = getStore();
	const run = {
		id: randomUUID(),
		ownerId: group.ownerId,
		group_id: group.id,
		run_date: runDate,
		network: group.network,
		phase: "claiming",
		total: wallets.length,
		success: 0,
		failed_gas: 0,
		failed_other: 0,
		final_failed: 0,
		started_at: (/* @__PURE__ */ new Date()).toISOString(),
		gas_requests_done_at: null,
		retry_after_at: null,
		gas_job_id: null,
		finished_at: null,
		items: wallets.map((w) => ({
			wallet_id: w.id,
			wallet_address: w.wallet_address,
			encrypted_key: w.encrypted_key,
			phase1_status: "pending",
			phase1_tx: null,
			phase1_error: null,
			gas_request_status: null,
			phase2_status: null,
			phase2_tx: null,
			phase2_error: null,
			final_status: "pending"
		}))
	};
	store.runs.set(run.id, run);
	schedulePersist();
	executeRun(run.id);
	return run;
}
function startScheduler() {
	if (globalThis.__dailyClaimScheduler) return;
	globalThis.__dailyClaimScheduler = setInterval(() => {
		try {
			schedulerTick();
		} catch {}
	}, SCHEDULER_TICK_MS);
	globalThis.__dailyClaimScheduler.unref?.();
}
function getStore() {
	hookShutdownFlush();
	if (!globalThis.__dailyClaimStore) {
		const store = {
			groups: /* @__PURE__ */ new Map(),
			wallets: /* @__PURE__ */ new Map(),
			runs: /* @__PURE__ */ new Map(),
			runningRuns: /* @__PURE__ */ new Set()
		};
		globalThis.__dailyClaimStore = store;
		const resumeIds = hydrateStore(store);
		startScheduler();
		if (resumeIds.length > 0) setTimeout(() => {
			for (const id of resumeIds) executeRun(id);
		}, 2e3).unref?.();
	}
	return globalThis.__dailyClaimStore;
}
function ensureDailyWorkerBootstrapped() {
	try {
		if (!fs.existsSync(STATE_FILE)) return false;
		getStore();
		return true;
	} catch {
		return false;
	}
}
function getDailyStatus(ownerId) {
	const store = getStore();
	const walletCounts = {
		celo: 0,
		xdc: 0,
		fuse: 0
	};
	const walletsByGroup = /* @__PURE__ */ new Map();
	for (const w of store.wallets.values()) {
		if (w.ownerId !== ownerId) continue;
		walletCounts[w.network] += 1;
		if (w.group_id) walletsByGroup.set(w.group_id, (walletsByGroup.get(w.group_id) ?? 0) + 1);
	}
	return {
		wallet_counts: walletCounts,
		groups: Array.from(store.groups.values()).filter((g) => g.ownerId === ownerId).sort((a, b) => a.created_at.localeCompare(b.created_at)).map((g) => {
			const latest = latestRunForGroup(store, g.id);
			const runSummary = latest ? {
				id: latest.id,
				run_date: latest.run_date,
				network: latest.network,
				phase: latest.phase,
				total: latest.total,
				success: latest.success,
				failed_gas: latest.failed_gas,
				failed_other: latest.failed_other,
				final_failed: latest.final_failed,
				started_at: latest.started_at,
				gas_requests_done_at: latest.gas_requests_done_at,
				finished_at: latest.finished_at
			} : null;
			const failedKeyCount = latest ? latest.items.filter((it) => it.final_status === "failed_gas" || it.final_status === "failed_kyc" || it.final_status === "failed_other").length : 0;
			return {
				id: g.id,
				name: g.name,
				network: g.network,
				start_hour_bd: g.start_hour_bd,
				start_minute_bd: g.start_minute_bd,
				retry_wait_minutes: g.retry_wait_minutes,
				enabled: g.enabled,
				wallet_count: walletsByGroup.get(g.id) ?? 0,
				run: runSummary,
				failed_key_count: failedKeyCount,
				breakdown: latest ? buildBreakdown(latest) : null
			};
		})
	};
}
function getDailyGroupDetail(ownerId, groupId, kind = "all") {
	const store = getStore();
	const group = store.groups.get(groupId);
	if (!group || group.ownerId !== ownerId) return null;
	const run = latestRunForGroup(store, groupId);
	if (!run) return {
		items: [],
		failed_keys: [],
		success_keys: []
	};
	const includeItems = kind === "items" || kind === "all";
	const includeFailed = kind === "failed" || kind === "all";
	const includeSuccess = kind === "success" || kind === "all";
	const items = includeItems ? run.items.map((it) => ({
		wallet_address: it.wallet_address,
		phase1_status: it.phase1_status,
		phase1_tx: it.phase1_tx,
		phase1_error: it.phase1_error,
		gas_request_status: it.gas_request_status,
		phase2_status: it.phase2_status,
		phase2_tx: it.phase2_tx,
		phase2_error: it.phase2_error,
		final_status: it.final_status
	})) : void 0;
	const failed_keys = includeFailed ? run.items.filter((it) => it.final_status === "failed_gas" || it.final_status === "failed_kyc" || it.final_status === "failed_other").map((it) => ({
		wallet_address: it.wallet_address,
		private_key: decryptOwnerSecret(ownerId, it.encrypted_key) ?? "",
		status: it.final_status,
		error: it.phase2_error || it.phase1_error || void 0
	})).filter((k) => Boolean(k.private_key)) : void 0;
	const success_keys = includeSuccess ? run.items.filter((it) => it.final_status === "success" || it.final_status === "already_claimed").map((it) => ({
		wallet_address: it.wallet_address,
		private_key: decryptOwnerSecret(ownerId, it.encrypted_key) ?? "",
		status: it.final_status,
		tx_hash: it.phase2_tx || it.phase1_tx || void 0
	})).filter((k) => Boolean(k.private_key)) : void 0;
	return {
		...items !== void 0 ? { items } : {},
		...failed_keys !== void 0 ? { failed_keys } : {},
		...success_keys !== void 0 ? { success_keys } : {}
	};
}
function listDailyWallets(ownerId) {
	const store = getStore();
	return Array.from(store.wallets.values()).filter((w) => w.ownerId === ownerId).sort((a, b) => b.created_at.localeCompare(a.created_at)).map((w) => ({
		id: w.id,
		wallet_address: w.wallet_address,
		label: w.label,
		is_active: w.is_active,
		network: w.network,
		group_id: w.group_id,
		created_at: w.created_at
	}));
}
function createDailyGroup(ownerId, body) {
	const store = getStore();
	const name = typeof body.name === "string" ? body.name.trim().slice(0, 80) : "";
	if (!name) return { error: "গ্রুপের নাম দিন" };
	const group = {
		id: randomUUID(),
		ownerId,
		name,
		network: normalizeNet(body.network),
		start_hour_bd: clampInt(body.start_hour_bd, 0, 23, 0),
		start_minute_bd: clampInt(body.start_minute_bd, 0, 59, 0),
		retry_wait_minutes: clampInt(body.retry_wait_minutes, 1, 240, 30),
		enabled: body.enabled !== false,
		created_at: (/* @__PURE__ */ new Date()).toISOString()
	};
	store.groups.set(group.id, group);
	schedulePersist();
	return { group };
}
function updateDailyGroup(ownerId, body) {
	const store = getStore();
	const id = typeof body.id === "string" ? body.id : "";
	const group = store.groups.get(id);
	if (!group || group.ownerId !== ownerId) return { error: "Group not found" };
	if (typeof body.name === "string" && body.name.trim()) group.name = body.name.trim().slice(0, 80);
	if (body.start_hour_bd !== void 0) group.start_hour_bd = clampInt(body.start_hour_bd, 0, 23, group.start_hour_bd);
	if (body.start_minute_bd !== void 0) group.start_minute_bd = clampInt(body.start_minute_bd, 0, 59, group.start_minute_bd);
	if (body.retry_wait_minutes !== void 0) group.retry_wait_minutes = clampInt(body.retry_wait_minutes, 1, 240, group.retry_wait_minutes);
	if (typeof body.enabled === "boolean") group.enabled = body.enabled;
	schedulePersist();
	return { group };
}
function deleteDailyGroup(ownerId, id) {
	const store = getStore();
	const group = store.groups.get(id);
	if (!group || group.ownerId !== ownerId) return { error: "Group not found" };
	store.groups.delete(id);
	for (const w of store.wallets.values()) if (w.ownerId === ownerId && w.group_id === id) w.group_id = null;
	schedulePersist();
	return { ok: true };
}
function addDailyWallets(ownerId, privateKeys, network, groupId) {
	const store = getStore();
	const net = normalizeNet(network);
	let targetGroupId = null;
	if (typeof groupId === "string" && groupId) {
		const g = store.groups.get(groupId);
		if (!g || g.ownerId !== ownerId) return { error: "Group not found" };
		targetGroupId = g.id;
	}
	const existing = /* @__PURE__ */ new Set();
	for (const w of store.wallets.values()) if (w.ownerId === ownerId && w.network === net) existing.add(w.wallet_address.toLowerCase());
	let added = 0;
	let invalid = 0;
	const now = (/* @__PURE__ */ new Date()).toISOString();
	for (const raw of privateKeys.slice(0, 500)) {
		if (typeof raw !== "string") {
			invalid += 1;
			continue;
		}
		const t = raw.trim();
		if (!/^(0x)?[a-fA-F0-9]{64}$/.test(t)) {
			invalid += 1;
			continue;
		}
		const pk = t.startsWith("0x") ? t : `0x${t}`;
		let addr;
		try {
			addr = new Wallet(pk).address;
		} catch {
			invalid += 1;
			continue;
		}
		const lower = addr.toLowerCase();
		if (existing.has(lower)) continue;
		existing.add(lower);
		const id = randomUUID();
		store.wallets.set(id, {
			id,
			ownerId,
			wallet_address: addr,
			encrypted_key: encryptOwnerSecret(ownerId, pk),
			label: null,
			is_active: true,
			network: net,
			group_id: targetGroupId,
			created_at: now
		});
		added += 1;
	}
	schedulePersist();
	return {
		added,
		invalid
	};
}
function assignDailyWalletsGroup(ownerId, walletIds, groupId) {
	const store = getStore();
	if (groupId) {
		const g = store.groups.get(groupId);
		if (!g || g.ownerId !== ownerId) return { error: "Group not found" };
	}
	const wanted = new Set(walletIds);
	for (const w of store.wallets.values()) if (w.ownerId === ownerId && wanted.has(w.id)) w.group_id = groupId;
	schedulePersist();
	return { ok: true };
}
function toggleDailyWallet(ownerId, id, isActive) {
	const w = getStore().wallets.get(id);
	if (!w || w.ownerId !== ownerId) return { error: "Wallet not found" };
	w.is_active = Boolean(isActive);
	schedulePersist();
	return { ok: true };
}
function deleteDailyWallet(ownerId, id) {
	const store = getStore();
	const w = store.wallets.get(id);
	if (!w || w.ownerId !== ownerId) return { error: "Wallet not found" };
	store.wallets.delete(id);
	schedulePersist();
	return { ok: true };
}
function triggerDailyGroupNow(ownerId, groupId) {
	const store = getStore();
	const group = store.groups.get(groupId);
	if (!group || group.ownerId !== ownerId) return { error: "Group not found" };
	for (const r of store.runs.values()) if (r.group_id === groupId && r.phase !== "completed") return { error: "এই গ্রুপের একটি ব্যাচ এখনই চলছে" };
	const wallets = Array.from(store.wallets.values()).filter((w) => w.ownerId === ownerId && w.group_id === groupId && w.is_active);
	if (wallets.length === 0) return { error: "এই গ্রুপে কোনো সক্রিয় ওয়ালেট নেই" };
	const run = startGroupRunInternal(group, wallets, bdNow().date);
	return {
		ok: true,
		run_id: run.id,
		total: run.total
	};
}
function retryDailyRunGas(ownerId, runId) {
	const run = getStore().runs.get(runId);
	if (!run || run.ownerId !== ownerId) return { error: "Batch not found" };
	if (run.phase !== "completed") return { error: "ব্যাচটি এখনো চলছে" };
	let retried = 0;
	for (const it of run.items) if (it.final_status === "failed_gas") {
		it.gas_request_status = null;
		it.phase2_status = null;
		it.phase2_error = null;
		retried += 1;
	}
	if (retried === 0) return { error: "গ্যাসের জন্য ব্যর্থ কোনো ওয়ালেট নেই" };
	run.gas_job_id = null;
	run.retry_after_at = null;
	run.finished_at = null;
	run.phase = "gas_requesting";
	recomputeRun(run);
	schedulePersist();
	executeRun(run.id);
	return {
		runId: run.id,
		retried
	};
}
export { deleteDailyWallet as a, listDailyWallets as c, triggerDailyGroupNow as d, updateDailyGroup as f, deleteDailyGroup as i, retryDailyRunGas as l, assignDailyWalletsGroup as n, getDailyGroupDetail as o, worker_server_BrVB0mL2_exports as p, createDailyGroup as r, getDailyStatus as s, addDailyWallets as t, toggleDailyWallet as u };
