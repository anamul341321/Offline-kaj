import { randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { Contract, JsonRpcProvider, Wallet, id as keccakId } from "ethers";
import {
  canAffordSelfTopUp,
  ENOUGH_GAS_PREFIX,
  FAUCET_ABUSE_PREFIX,
  faucetRejection,
  gasBlockedUntil,
  hasGasIncrease,
  isProxyTunnelFailure,
  NO_GAS_SENT_PREFIX,
  noSendPrefix,
  RECENT_SEND_PREFIX,
  recentSendNote,
  selfTopUpGasLimit,
} from "../../../supabase/functions/gas-loader-worker/verification";
import { selectGasJobs, spreadAcrossJobs } from "../../../supabase/functions/gas-loader-worker/lanes";
import { GAS_SKIPPED_NOTE, gasSkipDays, splitAlreadyDelivered } from "../../../supabase/functions/_shared/gasSkip";
import { proxyHttpsRequest } from "./proxy.server";

export type GasNetwork = "celo" | "xdc" | "fuse" | "base";
export type GasJobStatus = "pending" | "running" | "completed";
export type GasQueueStatus = "pending" | "processing" | "success" | "failed";

export type GasQueueItem = {
  id: string;
  job_id: string;
  wallet_address: string;
  status: GasQueueStatus;
  tx_hash: string | null;
  proxy_ip: string | null;
  error_message: string | null;
  processed_at: string | null;
  retried: boolean;
  attempts: number;
  created_at: string;
  updated_at: string;
  // Kept strictly in memory only while pending/processing; wiped on finish/cancel.
  private_key?: string | null;
};

export type GasJobRecord = {
  id: string;
  owner_user_id: string;
  batch_name: string;
  network: GasNetwork;
  total: number;
  done: number;
  failed: number;
  status: GasJobStatus;
  delay_ms: number;
  retry_round: number;
  max_retries: number;
  exclusive_priority: boolean;
  created_at: string;
  updated_at: string;
  finished_at: string | null;
};

type Store = {
  jobs: Map<string, GasJobRecord>;
  queues: Map<string, GasQueueItem[]>;
  delivered: Map<string, Map<string, number>>; // `${ownerId}:${network}` -> Map<lowerAddr, timestampMs>
  running: boolean;
  proxyDown: boolean;
  proxyError: string | null;
};

declare global {
  var __gasLoaderStore: Store | undefined;
}

const STATE_FILE = path.resolve(process.cwd(), ".data", "gas-loader-state.json");
const PROXY_RETRY_DELAY_MS = 20_000;
const MAX_PERSISTED_COMPLETED_JOBS = 10;
const MAX_CONSECUTIVE_TUNNEL_5XX = 6;
let consecutiveTunnel5xx = 0;
let persistTimer: ReturnType<typeof setTimeout> | null = null;
let proxyRetryTimer: ReturnType<typeof setTimeout> | null = null;

declare global {
  var __gasLoaderShutdownHooked: boolean | undefined;
}

type PersistedState = {
  jobs: GasJobRecord[];
  queues: Array<[string, Omit<GasQueueItem, "private_key">[]]>;
  delivered: Array<[string, Array<[string, number]>]>;
};

function writeStateSnapshot() {
  try {
    const store = globalThis.__gasLoaderStore;
    if (!store) return;
    const allJobs = Array.from(store.jobs.values());
    const activeJobs = allJobs.filter((j) => j.status === "pending" || j.status === "running");
    const completedJobs = allJobs
      .filter((j) => j.status === "completed")
      .sort((a, b) => b.updated_at.localeCompare(a.updated_at))
      .slice(0, MAX_PERSISTED_COMPLETED_JOBS);
    const keptJobs = [...activeJobs, ...completedJobs];
    const keptIds = new Set(keptJobs.map((j) => j.id));

    fs.mkdirSync(path.dirname(STATE_FILE), { recursive: true });
    const payload: PersistedState = {
      jobs: keptJobs,
      queues: Array.from(store.queues.entries())
        .filter(([id]) => keptIds.has(id))
        .map(([id, items]) => [id, items.map(({ private_key: _pk, ...safe }) => safe)]),
      delivered: Array.from(store.delivered.entries()).map(([k, m]) => [
        k,
        Array.from(m.entries()),
      ]),
    };
    const tmp = `${STATE_FILE}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(payload), { mode: 0o600 });
    fs.renameSync(tmp, STATE_FILE);
  } catch {
    // Ignore disk persistence errors in restricted environments.
  }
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
  if (typeof process === "undefined" || typeof process.once !== "function") return;
  globalThis.__gasLoaderShutdownHooked = true;
  const flush = () => {
    if (globalThis.__gasLoaderStore) flushPersistNow();
  };
  process.once("SIGTERM", flush);
  process.once("SIGINT", flush);
  process.once("beforeExit", flush);
}

function scheduleProxyRetry() {
  if (proxyRetryTimer) return;
  proxyRetryTimer = setTimeout(() => {
    proxyRetryTimer = null;
    const store = globalThis.__gasLoaderStore;
    if (!store || store.running) return;
    const hasPending = Array.from(store.jobs.values()).some(
      (j) => j.status === "pending" || j.status === "running",
    );
    if (hasPending) kickWorker();
  }, PROXY_RETRY_DELAY_MS);
  proxyRetryTimer.unref?.();
}

function hydrateFromDisk(store: Store): boolean {
  try {
    if (!fs.existsSync(STATE_FILE)) return false;
    const raw = JSON.parse(fs.readFileSync(STATE_FILE, "utf8")) as Partial<PersistedState>;
    const now = new Date().toISOString();
    let hasUnfinished = false;
    if (Array.isArray(raw.jobs)) {
      for (const job of raw.jobs) {
        if (!job?.id || !job?.owner_user_id) continue;
        store.jobs.set(job.id, job);
        if (job.status === "pending" || job.status === "running") hasUnfinished = true;
      }
    }
    if (Array.isArray(raw.queues)) {
      for (const [jobId, items] of raw.queues) {
        if (!store.jobs.has(jobId) || !Array.isArray(items)) continue;
        store.queues.set(
          jobId,
          items.map((item) =>
            item.status === "processing"
              ? { ...item, status: "pending" as const, updated_at: now }
              : item,
          ),
        );
      }
    }
    if (Array.isArray(raw.delivered)) {
      for (const [key, entries] of raw.delivered) {
        if (typeof key === "string" && Array.isArray(entries)) {
          store.delivered.set(key, new Map(entries));
        }
      }
    }
    return hasUnfinished;
  } catch {
    return false;
  }
}

function getStore(): Store {
  hookShutdownFlush();
  if (!globalThis.__gasLoaderStore) {
    const store: Store = {
      jobs: new Map(),
      queues: new Map(),
      delivered: new Map(),
      running: false,
      proxyDown: false,
      proxyError: null,
    };
    globalThis.__gasLoaderStore = store;
    const shouldResume = hydrateFromDisk(store);
    if (shouldResume) {
      const t = setTimeout(() => kickWorker(), 1500);
      t.unref?.();
    }
  }
  return globalThis.__gasLoaderStore;
}

export function ensureGasWorkerBootstrapped(): boolean {
  try {
    if (!fs.existsSync(STATE_FILE)) return false;
    getStore();
    return true;
  } catch {
    return false;
  }
}

const FAUCET_ADDRESSES: Record<GasNetwork, string> = {
  celo: "0x4F93Fa058b03953C851eFaA2e4FC5C34afDFAb84",
  xdc: "0x7344Da1Be296f03fbb8082aDaC5696058B5a9bd9",
  fuse: "0x01ab5966C1d742Ae0CFF7f14cC0F4D85156e83d9",
  base: "0x51A073a0F910B3902a98a584397101211F01d81F",
};
const BANS_CALL_PREFIX = keccakId("bans(address)").slice(0, 10);
const FAUCET_ABI = [
  "function canTop(address) view returns (bool)",
  "function topWallet(address)",
];
const GD_FAUCET_URL = "https://goodserver.gooddollar.org/verify/topWallet";
const CHAIN_IDS: Record<GasNetwork, number> = { celo: 42220, xdc: 50, fuse: 122, base: 8453 };
const NATIVE_LABEL: Record<GasNetwork, string> = { celo: "CELO", xdc: "XDC", fuse: "FUSE", base: "ETH" };
const RPC_POOLS: Record<GasNetwork, string[]> = {
  celo: ["https://celo.drpc.org", "https://forno.celo.org", "https://celo.publicnode.com", "https://rpc.ankr.com/celo"],
  xdc: ["https://xdc.drpc.org", "https://rpc.ankr.com/xdc"],
  fuse: ["https://fuse.drpc.org", "https://rpc.fuse.io"],
  base: ["https://base-rpc.publicnode.com", "https://base.drpc.org", "https://mainnet.base.org", "https://1rpc.io/base"],
};
const providerPool = new Map<string, JsonRpcProvider>();
function getPooledProvider(network: GasNetwork, url: string): JsonRpcProvider {
  const key = `${network}:${url}`;
  let existing = providerPool.get(key);
  if (!existing) {
    existing = new JsonRpcProvider(url, CHAIN_IDS[network], {
      staticNetwork: true,
      batchMaxCount: 1,
    });
    providerPool.set(key, existing);
  }
  return existing;
}
let rpcCursor = 0;
function pickRpc(network: GasNetwork): string {
  const pool = RPC_POOLS[network];
  return pool[rpcCursor++ % pool.length]!;
}

const RPC_TIMEOUT_MS = 6_000;
const SELF_TOPUP_BUDGET_MS = 22_000;
const FAUCET_REQUEST_TIMEOUT_MS = 25_000;
const BALANCE_VERIFY_DELAYS_FAST_MS = [600, 800, 1000, 1200, 1500, 1500, 1500, 1500, 1500];
const BALANCE_VERIFY_DELAYS_FUNDED_MS = [500, 700, 800, 1000, 1200, 1500, 1500];
const BALANCE_VERIFY_DELAYS_SLOW_MS = [800, 1000, 1200, 1500, 1500, 1500, 1500, 1500, 1500, 1500];
const PARALLEL_LANES = 32;
let activeTxScans = 0;

function isRetryableFailure(errorMsg?: string | null): boolean {
  const msg = errorMsg || "";
  if (msg.startsWith(ENOUGH_GAS_PREFIX)) return false;
  if (msg.startsWith(NO_GAS_SENT_PREFIX)) return false;
  if (msg.startsWith(RECENT_SEND_PREFIX)) return false;
  if (msg.startsWith(FAUCET_ABUSE_PREFIX)) return false;
  if (/not whitelisted/i.test(msg)) return false;
  return true;
}

function isFatalProxyError(e: unknown): boolean {
  const m = String((e as { message?: string })?.message || e);
  if (/proxy not configured|\b402\b|\b407\b|payment required|proxy authentication/i.test(m)) {
    return true;
  }
  return false;
}

function isTransientTunnelError(e: unknown): boolean {
  const m = String((e as { message?: string })?.message || e);
  return /unsuccessful tunnel.*(?:500|502|503|504|429|socket error)/i.test(m);
}

async function getNativeBalanceWei(address: string, network: GasNetwork): Promise<bigint | null> {
  const pool = RPC_POOLS[network];
  for (let i = 0; i < pool.length; i++) {
    const url = pickRpc(network);
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "eth_getBalance", params: [address, "latest"] }),
        signal: AbortSignal.timeout(RPC_TIMEOUT_MS),
      });
      const json = (await res.json()) as { error?: unknown; result?: string };
      if (res.ok && !json?.error && typeof json?.result === "string") return BigInt(json.result);
    } catch {
      // Try next RPC endpoint.
    }
  }
  return null;
}

async function getFaucetBanUntil(address: string, network: GasNetwork): Promise<bigint | null> {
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
          params: [{ to: FAUCET_ADDRESSES[network], data }, "latest"],
        }),
        signal: AbortSignal.timeout(RPC_TIMEOUT_MS),
      });
      const json = (await res.json()) as { error?: unknown; result?: string };
      if (res.ok && !json?.error && typeof json?.result === "string" && json.result.length > 2) {
        return BigInt(json.result);
      }
    } catch {
      // Try next RPC endpoint.
    }
  }
  return null;
}

async function waitForBalanceIncrease(
  address: string,
  before: bigint | null,
  network: GasNetwork,
): Promise<{ increased: boolean; before: string | null; after: string | null }> {
  const delays =
    network === "fuse"
      ? BALANCE_VERIFY_DELAYS_SLOW_MS
      : before !== null && before > 0n
        ? BALANCE_VERIFY_DELAYS_FUNDED_MS
        : BALANCE_VERIFY_DELAYS_FAST_MS;
  let after: bigint | null = null;
  for (let i = 0; i < delays.length; i++) {
    await new Promise((r) => setTimeout(r, delays[i]!));
    after = await getNativeBalanceWei(address, network);
    if (hasGasIncrease(before, after)) {
      if (before === null || after === null) continue;
      return { increased: true, before: before.toString(), after: after.toString() };
    }
  }
  return {
    increased: false,
    before: before === null ? null : before.toString(),
    after: after === null ? null : after.toString(),
  };
}

async function findIncomingTxHash(
  address: string,
  network: GasNetwork,
  lookback = 8,
): Promise<string | null> {
  try {
    const rpc = pickRpc(network);
    const head = (await fetch(rpc, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "eth_blockNumber", params: [] }),
      signal: AbortSignal.timeout(3_500),
    }).then((r) => r.json())) as { result?: string };
    if (typeof head?.result !== "string") return null;
    const latest = parseInt(head.result, 16);
    const target = address.toLowerCase();
    for (let i = 0; i < lookback; i += 4) {
      const nums = [0, 1, 2, 3].map((k) => latest - (i + k)).filter((n) => n >= 0 && latest - n < lookback);
      const blocks = await Promise.all(
        nums.map((num) =>
          fetch(rpc, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              jsonrpc: "2.0",
              id: 1,
              method: "eth_getBlockByNumber",
              params: ["0x" + num.toString(16), true],
            }),
            signal: AbortSignal.timeout(3_500),
          })
            .then((r) => r.json())
            .catch(() => null),
        ),
      );
      for (const blk of blocks as Array<{ result?: { transactions?: Array<{ to?: string; value?: string; hash?: string }> } } | null>) {
        const txs = blk?.result?.transactions;
        if (!Array.isArray(txs)) continue;
        for (const tx of txs) {
          if (
            typeof tx?.to === "string" &&
            tx.to.toLowerCase() === target &&
            tx.value &&
            tx.value !== "0x0" &&
            tx.value !== "0x"
          ) {
            return tx.hash || null;
          }
        }
      }
    }
  } catch {
    // Ignore scan failures.
  }
  return null;
}

async function selfTopUp(
  account: string,
  network: GasNetwork,
  before: bigint | null,
  privateKey?: string | null,
): Promise<{ ok: boolean; txHash?: string; error?: string } | null> {
  if (network === "base" || !privateKey || before === null || before === 0n) return null;
  try {
    const provider = getPooledProvider(network, pickRpc(network));
    const signer = new Wallet(privateKey, provider);
    if (signer.address.toLowerCase() !== account.toLowerCase()) return null;
    const faucet = new Contract(FAUCET_ADDRESSES[network], FAUCET_ABI, signer);
    const [allowed, fee] = await Promise.all([
      faucet.canTop(account).catch(() => true),
      provider.getFeeData(),
    ]);
    if (!allowed) {
      return { ok: false, error: "GoodDollar faucet limit reached for this wallet (canTop=false)" };
    }
    const gas = BigInt(await faucet.topWallet.estimateGas(account));
    const gasPrice = fee.gasPrice ?? fee.maxFeePerGas ?? 0n;
    if (!canAffordSelfTopUp(before, gas, gasPrice)) return null;
    const tx = await faucet.topWallet(account, { gasLimit: selfTopUpGasLimit(gas), gasPrice });
    const receipt = await tx.wait(1, 12_000);
    if (!receipt || receipt.status !== 1) {
      return { ok: false, txHash: tx.hash, error: "Self faucet call reverted" };
    }
    const after = await getNativeBalanceWei(account, network);
    if (!hasGasIncrease(before, after)) {
      return {
        ok: false,
        txHash: tx.hash,
        error: `Self faucet call mined but balance did not increase (before=${before}, after=${after})`,
      };
    }
    return { ok: true, txHash: tx.hash };
  } catch (e: unknown) {
    const msg = String((e as { shortMessage?: string; message?: string })?.shortMessage || (e as { message?: string })?.message || e).slice(0, 200);
    return { ok: false, error: `Self faucet call failed: ${msg}` };
  }
}

async function callFaucet(
  account: string,
  network: GasNetwork,
  privateKey: string | null | undefined,
  signal: AbortSignal,
  prefetchedBefore?: bigint | null,
): Promise<{ ok: boolean; txHash?: string; error?: string; ip?: string; proxyDown?: boolean }> {
  let beforeBalance = prefetchedBefore !== undefined ? prefetchedBefore : await getNativeBalanceWei(account, network);
  for (let r = 0; beforeBalance === null && r < 2; r++) {
    await new Promise((res) => setTimeout(res, 500 * (r + 1)));
    beforeBalance = await getNativeBalanceWei(account, network);
  }
  if (beforeBalance === null) {
    return {
      ok: false,
      error: "RPC balance check failed before faucet request; skipped to avoid duplicate send",
    };
  }
  const chainId = CHAIN_IDS[network];
  const nativeLabel = NATIVE_LABEL[network];

  // Try wallet self-topUp first only when the wallet actually has native balance to pay gas.
  const self =
    beforeBalance > 0n
      ? await Promise.race([
          selfTopUp(account, network, beforeBalance, privateKey),
          new Promise<{ ok: false; error: string }>((r) =>
            setTimeout(() => r({ ok: false, error: "Self faucet call timed out" }), SELF_TOPUP_BUDGET_MS),
          ),
        ])
      : null;
  if (self?.ok) return { ok: true, txHash: self.txHash };
  const selfNote = self?.error ? ` | ${self.error}` : "";

  // Ask GoodDollar server strictly over a fresh Webshare rotating proxy tunnel.
  // Retry once immediately with a fresh IP only on transient 429/5xx/network hiccups.
  const requestHeaders = {
    "Content-Type": "application/json",
    Accept: "application/json",
    "User-Agent":
      "Mozilla/5.0 (Linux; Android 13; SM-A536B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36",
    Origin: "https://wallet.gooddollar.org",
    Referer: "https://wallet.gooddollar.org/",
  };
  const requestBody = JSON.stringify({ account, chainId });

  let res: Awaited<ReturnType<typeof proxyHttpsRequest>> | null = null;
  let lastReqErr: string | null = null;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      res = await proxyHttpsRequest(GD_FAUCET_URL, {
        method: "POST",
        headers: requestHeaders,
        body: requestBody,
        timeoutMs: FAUCET_REQUEST_TIMEOUT_MS,
        signal,
      });
      consecutiveTunnel5xx = 0;
      const isTransientHttp = res.status === 429 || res.status === 500 || res.status === 502 || res.status === 503 || res.status === 504;
      if (!isTransientHttp || attempt === 2) break;
      await new Promise((r) => setTimeout(r, (attempt === 0 ? 400 : 900) + Math.floor(Math.random() * 250)));
    } catch (e: unknown) {
      if (isFatalProxyError(e)) {
        const msg = String((e as { message?: string })?.message || e);
        return {
          ok: false,
          proxyDown: true,
          error: msg,
        };
      }
      if (isTransientTunnelError(e)) {
        consecutiveTunnel5xx += 1;
        if (consecutiveTunnel5xx >= MAX_CONSECUTIVE_TUNNEL_5XX) {
          const msg = String((e as { message?: string })?.message || e);
          return {
            ok: false,
            proxyDown: true,
            error: msg,
          };
        }
      } else if (isProxyTunnelFailure(e)) {
        const msg = String((e as { message?: string })?.message || e);
        return {
          ok: false,
          proxyDown: true,
          error: msg,
        };
      }
      lastReqErr = String((e as { message?: string })?.message || e);
      if (attempt === 2 || signal.aborted) {
        return { ok: false, error: lastReqErr };
      }
      await new Promise((r) => setTimeout(r, (attempt === 0 ? 400 : 900) + Math.floor(Math.random() * 250)));
    }
  }
  if (!res) {
    return { ok: false, error: lastReqErr || "Faucet request failed" };
  }

  let body: Record<string, unknown> | null = null;
  try {
    body = JSON.parse(res.text) as Record<string, unknown>;
  } catch {
    body = { raw: res.text };
  }

  if (!res.ok) {
    const errMsg =
      (typeof body?.error === "string" && body.error) ||
      (typeof body?.message === "string" && body.message) ||
      `HTTP ${res.status}: ${res.text.slice(0, 200)}`;
    return { ok: false, error: errMsg };
  }

  const resultObj = body?.result as Record<string, unknown> | undefined;
  const txHash =
    (typeof body?.hash === "string" && body.hash) ||
    (typeof body?.transactionHash === "string" && body.transactionHash) ||
    (typeof body?.txHash === "string" && body.txHash) ||
    (typeof resultObj?.transactionHash === "string" && resultObj.transactionHash) ||
    (typeof resultObj?.hash === "string" && resultObj.hash) ||
    null;

  const rejection = body && typeof body === "object" ? faucetRejection(body) : null;
  if (rejection) {
    return { ok: false, error: rejection };
  }

  // Never treat {ok:1} alone as proof — verify balance actually increased.
  const confirmation = await waitForBalanceIncrease(account, beforeBalance, network);
  if (!confirmation.increased) {
    return {
      ok: false,
      txHash: txHash || undefined,
      error: `${noSendPrefix(confirmation.after)} Gas delivery not confirmed: GoodDollar replied ${res.text.slice(0, 200)}, but ${nativeLabel} balance did not increase (before=${confirmation.before ?? "unknown"}, after=${confirmation.after ?? "unknown"})${selfNote}`,
    };
  }

  // Return immediately once balance increase is confirmed; tx hash lookup runs in background.
  return { ok: true, txHash: txHash || undefined };
}

function recordDelivered(ownerId: string, network: GasNetwork, walletAddress: string) {
  const store = getStore();
  const key = `${ownerId}:${network}`;
  let map = store.delivered.get(key);
  if (!map) {
    map = new Map();
    store.delivered.set(key, map);
  }
  map.set(walletAddress.toLowerCase(), Date.now());
}

function recomputeJob(job: GasJobRecord, queue: GasQueueItem[]) {
  let done = 0;
  let failed = 0;
  let pending = 0;
  let processing = 0;
  for (const q of queue) {
    if (q.status === "success") done += 1;
    else if (q.status === "failed") failed += 1;
    else if (q.status === "processing") processing += 1;
    else pending += 1;
  }
  const now = new Date().toISOString();
  job.done = done;
  job.failed = failed;
  job.updated_at = now;

  const allDone = pending === 0 && processing === 0 && queue.length > 0;
  if (allDone) {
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

    // Wipe any remaining in-memory private keys once the job finishes.
    for (const q of queue) q.private_key = null;
    job.status = "completed";
    job.finished_at = now;
  } else {
    job.status = "running";
  }
  schedulePersist();
}

function claimNextItem(): { job: GasJobRecord; item: GasQueueItem } | null {
  const store = getStore();
  const activeJobs = Array.from(store.jobs.values())
    .filter((j) => j.status === "pending" || j.status === "running")
    .sort((a, b) => a.updated_at.localeCompare(b.updated_at));
  if (activeJobs.length === 0) return null;

  const ordered = spreadAcrossJobs(selectGasJobs(activeJobs), PARALLEL_LANES);
  const now = new Date().toISOString();
  for (const job of ordered) {
    const queue = store.queues.get(job.id) ?? [];
    const candidates = queue.filter((q) => q.status === "pending").slice(0, 120);
    if (candidates.length === 0) continue;
    const item = candidates[Math.floor(Math.random() * candidates.length)]!;
    item.status = "processing";
    item.attempts += 1;
    item.updated_at = now;
    if (job.status === "pending") job.status = "running";
    job.updated_at = now;
    return { job, item };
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
          if (lastDelay > 0) {
            await new Promise((r) => setTimeout(r, lastDelay));
          }
          const claimed = claimNextItem();
          if (!claimed) {
            if (++misses >= 3) return;
            lastDelay = 300;
            continue;
          }
          misses = 0;
          const { job, item } = claimed;
          const ac = new AbortController();
          const timer = setTimeout(() => ac.abort(), 90_000);
          let result: { ok: boolean; txHash?: string; error?: string; ip?: string; proxyDown?: boolean };
          try {
            const [banUntil, beforeBalance] = await Promise.all([
              getFaucetBanUntil(item.wallet_address, job.network),
              getNativeBalanceWei(item.wallet_address, job.network),
            ]);
            const until = gasBlockedUntil(banUntil, null, Date.now());
            result =
              until !== null
                ? { ok: false, error: recentSendNote(until) }
                : await callFaucet(item.wallet_address, job.network, item.private_key, ac.signal, beforeBalance);
          } catch (e: unknown) {
            result = { ok: false, error: String((e as { message?: string })?.message || e) };
          } finally {
            clearTimeout(timer);
          }

          if (result.proxyDown) {
            store.proxyDown = true;
            store.proxyError = result.error || "Webshare proxy tunnel refused the connection";
            item.status = "pending";
            item.updated_at = new Date().toISOString();
            schedulePersist();
            scheduleProxyRetry();
            return;
          }

          const now = new Date().toISOString();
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
              void findIncomingTxHash(targetItem.wallet_address, targetNetwork, 6)
                .then((h) => {
                  if (h && !targetItem.tx_hash) {
                    targetItem.tx_hash = h;
                    schedulePersist();
                  }
                })
                .catch(() => undefined)
                .finally(() => {
                  activeTxScans = Math.max(0, activeTxScans - 1);
                });
            }
          }

          const queue = store.queues.get(job.id) ?? [];
          recomputeJob(job, queue);
          lastDelay = job.delay_ms;
        }
      };

      await Promise.all(Array.from({ length: PARALLEL_LANES }, lane));
    } finally {
      store.running = false;
      const hasPending =
        !store.proxyDown &&
        Array.from(store.jobs.values()).some((j) => j.status === "pending" || j.status === "running");
      if (hasPending) {
        setTimeout(() => kickWorker(), 200);
      }
    }
  };

  void run();
}

export function createGasJob(input: {
  ownerId: string;
  batchName: string;
  network: GasNetwork;
  delayMs: number;
  wallets: string[];
  walletKeys?: Record<string, string>;
}): { job: GasJobRecord; invalid: number; skipped: number } {
  const store = getStore();
  const seen = new Set<string>();
  const valid: string[] = [];
  for (const w of input.wallets) {
    if (typeof w !== "string" || !/^0x[a-fA-F0-9]{40}$/.test(w)) continue;
    const lower = w.toLowerCase();
    if (seen.has(lower)) continue;
    seen.add(lower);
    valid.push(w);
  }

  let fresh = valid;
  let skipped: string[] = [];
  const skipDays = gasSkipDays(input.network);
  if (skipDays > 0) {
    const cutoff = Date.now() - skipDays * 24 * 60 * 60 * 1000;
    const delivMap = store.delivered.get(`${input.ownerId}:${input.network}`);
    const alreadyDelivered: string[] = [];
    if (delivMap) {
      for (const [addr, ts] of delivMap.entries()) {
        if (ts >= cutoff) alreadyDelivered.push(addr);
      }
    }
    ({ fresh, skipped } = splitAlreadyDelivered(valid, alreadyDelivered));
  }

  const now = new Date().toISOString();
  const jobId = randomUUID();
  const job: GasJobRecord = {
    id: jobId,
    owner_user_id: input.ownerId,
    batch_name: input.batchName,
    network: input.network,
    total: valid.length,
    done: 0,
    failed: skipped.length,
    status: fresh.length > 0 ? "pending" : "completed",
    delay_ms: Math.max(0, Math.min(15_000, Number.isFinite(Number(input.delayMs)) ? Number(input.delayMs) : 0)),
    retry_round: 0,
    max_retries: 2,
    exclusive_priority: false,
    created_at: now,
    updated_at: now,
    finished_at: fresh.length > 0 ? null : now,
  };

  const keys = input.walletKeys ?? {};
  const queue: GasQueueItem[] = fresh.map((w) => ({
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
    private_key: keys[w.toLowerCase()] ?? null,
  }));
  for (const w of skipped) {
    queue.push({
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
      private_key: null,
    });
  }

  store.jobs.set(jobId, job);
  store.queues.set(jobId, queue);
  schedulePersist();
  if (fresh.length > 0) kickWorker();

  return { job, invalid: input.wallets.length - valid.length, skipped: skipped.length };
}

export function resumeGasJob(input: {
  ownerId: string;
  jobId: string;
  batchName: string;
  network: GasNetwork;
  delayMs: number;
  wallets: Array<{
    wallet_address: string;
    status: GasQueueStatus;
    tx_hash?: string | null;
    error_message?: string | null;
    processed_at?: string | null;
    retried?: boolean;
  }>;
}): { ok: boolean; job_id: string; pending: number; status: GasJobStatus } | null {
  const store = getStore();
  const existing = store.jobs.get(input.jobId);
  if (existing) {
    if (existing.owner_user_id !== input.ownerId) return null;
    const queue = store.queues.get(input.jobId) ?? [];
    const pending = queue.filter((q) => q.status === "pending" || q.status === "processing").length;
    if (pending > 0 && (existing.status === "pending" || existing.status === "running")) {
      kickWorker();
    }
    return { ok: true, job_id: existing.id, pending, status: existing.status };
  }

  const now = new Date().toISOString();
  const seen = new Set<string>();
  const queue: GasQueueItem[] = [];
  let done = 0;
  let failed = 0;
  let pending = 0;

  for (const w of input.wallets) {
    if (typeof w.wallet_address !== "string" || !/^0x[a-fA-F0-9]{40}$/.test(w.wallet_address)) continue;
    const lower = w.wallet_address.toLowerCase();
    if (seen.has(lower)) continue;
    seen.add(lower);

    const status: GasQueueStatus =
      w.status === "success" || w.status === "failed" ? w.status : "pending";
    if (status === "success") {
      done += 1;
      recordDelivered(input.ownerId, input.network, w.wallet_address);
    } else if (status === "failed") {
      failed += 1;
    } else {
      pending += 1;
    }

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
      private_key: null,
    });
  }

  if (queue.length === 0) return null;
  const job: GasJobRecord = {
    id: input.jobId,
    owner_user_id: input.ownerId,
    batch_name: input.batchName.slice(0, 80) || "Resumed batch",
    network: input.network,
    total: queue.length,
    done,
    failed,
    status: pending > 0 ? "running" : "completed",
    delay_ms: Math.max(0, Math.min(15_000, Number.isFinite(Number(input.delayMs)) ? Number(input.delayMs) : 0)),
    retry_round: 0,
    max_retries: 2,
    exclusive_priority: false,
    created_at: now,
    updated_at: now,
    finished_at: pending > 0 ? null : now,
  };

  store.jobs.set(input.jobId, job);
  store.queues.set(input.jobId, queue);
  schedulePersist();
  if (pending > 0) kickWorker();
  return { ok: true, job_id: job.id, pending, status: job.status };
}

export function getOwnerGasJob(ownerId: string, jobId?: string | null) {
  const store = getStore();
  let target: GasJobRecord | null = null;
  if (jobId) {
    const candidate = store.jobs.get(jobId);
    if (candidate && candidate.owner_user_id === ownerId) target = candidate;
  } else {
    target =
      Array.from(store.jobs.values())
        .filter((j) => j.owner_user_id === ownerId)
        .sort((a, b) => b.created_at.localeCompare(a.created_at))[0] ?? null;
  }
  if (!target) return { job: null, wallets: [], worker_error: store.proxyError ?? null };

  const wallets = (store.queues.get(target.id) ?? []).map((q) => ({
    wallet_address: q.wallet_address,
    status: q.status,
    tx_hash: q.tx_hash,
    error_message: q.error_message,
    processed_at: q.processed_at,
    retried: q.retried,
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
      finished_at: target.finished_at,
    },
    wallets,
    worker_error: store.proxyError ?? null,
  };
}

export function cancelOwnerGasJob(ownerId: string, jobId: string) {
  const store = getStore();
  const job = store.jobs.get(jobId);
  if (!job || job.owner_user_id !== ownerId) return null;

  const queue = store.queues.get(jobId) ?? [];
  const now = new Date().toISOString();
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

  return { ok: true, cancelled, done, failed, total: queue.length };
}
