import { randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import {
  Contract,
  Interface,
  JsonRpcProvider,
  Wallet,
  formatEther,
  formatUnits,
  getAddress,
  id as keccakId,
  keccak256,
  parseEther,
} from "ethers";
import {
  CELO_CHAIN_ID,
  CELO_DISPERSE,
  CELO_DISPERSE_ABI,
  CELO_SEND_CHUNK,
  celoAmount,
  celoFunding,
  celoRecipients,
} from "../celo-batch/rules";
import {
  COLLECTION_NETWORKS,
  collectionGivesUp,
  collectionRpc,
  signedTransferSuperseded,
} from "../collection/rules";
import { isTransientRpcError } from "../../../supabase/functions/_shared/claimRetry";
import { decryptOwnerSecret, encryptOwnerSecret } from "../gas-loader/crypto.server";

const CELO_RPCS = [
  "https://celo.publicnode.com",
  "https://forno.celo.org",
  "https://celo.drpc.org",
  "https://rpc.ankr.com/celo",
];
const CELO_BATCH_RPCS = ["https://celo.publicnode.com", "https://forno.celo.org"];
const SWEEP_CONCURRENCY = 50;
const MAX_CONFIRM_CHECKS = 6;
const MAX_KNOWN_CONFIRM_CHECKS = 10;
const ERC20_ABI = [
  "function balanceOf(address) view returns (uint256)",
  "function decimals() view returns (uint8)",
  "function transfer(address to, uint256 value) returns (bool)",
];
const TRANSFER_TOPIC = keccakId("Transfer(address,address,uint256)");
const DISPERSE_IFACE = new Interface(CELO_DISPERSE_ABI);
const ERC20_IFACE = new Interface(ERC20_ABI);
const STATE_FILE = path.resolve(process.cwd(), ".data", "celo-tools-state.json");
const SWEEP_JOURNAL_FILE = path.resolve(process.cwd(), ".data", "celo-sweep-signed.jsonl");
const MAX_DONE_JOBS = 10;
const RPC_TIMEOUT_MS = 10_000;
const RECEIPT_TIMEOUT_MS = 35_000;

let celoCursor = 0;
let persistTimer: ReturnType<typeof setTimeout> | null = null;
const providerPool = new Map<string, JsonRpcProvider>();
let cachedCeloGasPrice: { price: bigint; fetchedAt: number } | null = null;
let gasPriceInflight: Promise<bigint> | null = null;

function pickCeloRpc(): string {
  return CELO_RPCS[celoCursor++ % CELO_RPCS.length]!;
}

function makeProvider(url: string, chainId: number): JsonRpcProvider {
  const key = `${chainId}:${url}`;
  let existing = providerPool.get(key);
  if (!existing) {
    existing = new JsonRpcProvider(url, chainId, { staticNetwork: true, batchMaxCount: 1 });
    providerPool.set(key, existing);
  }
  return existing;
}

async function getCachedCeloGasPrice(): Promise<bigint> {
  const now = Date.now();
  if (cachedCeloGasPrice && now - cachedCeloGasPrice.fetchedAt < 10_000) {
    return cachedCeloGasPrice.price;
  }
  if (gasPriceInflight) return gasPriceInflight;
  gasPriceInflight = (async () => {
    for (let i = 0; i < CELO_RPCS.length; i++) {
      try {
        const provider = makeProvider(pickCeloRpc(), CELO_CHAIN_ID);
        const feeData = await withTimeout(provider.getFeeData(), RPC_TIMEOUT_MS, "fee");
        const price = feeData.gasPrice ?? feeData.maxFeePerGas ?? parseEther("0.000000025");
        cachedCeloGasPrice = { price, fetchedAt: Date.now() };
        return price;
      } catch {
        // try next RPC
      }
    }
    return cachedCeloGasPrice?.price ?? parseEther("0.000000025");
  })().finally(() => {
    gasPriceInflight = null;
  });
  return gasPriceInflight;
}

function withTimeout<T>(p: Promise<T>, ms: number, label: string): Promise<T> {
  let t: ReturnType<typeof setTimeout> | undefined;
  return Promise.race([
    p,
    new Promise<never>((_, rej) => {
      t = setTimeout(() => rej(new Error(`${label} timeout`)), ms);
    }),
  ]).finally(() => clearTimeout(t));
}

// --- Types ---

export type SweepItem = {
  wallet_address: string;
  encrypted_key: string;
  status: "pending" | "confirming" | "success" | "failed" | "cancelled";
  tx_hash: string | null;
  signed_tx: string | null;
  nonce: number | null;
  amount_wei: string;
  error_message: string | null;
  confirm_checks?: number;
};

export type SweepJob = {
  id: string;
  ownerId: string;
  receiver: string;
  status: "running" | "stopping" | "stopped" | "completed";
  total: number;
  done: number;
  ok_count: number;
  failed_count: number;
  total_swept_wei: string;
  created_at: string;
  finished_at: string | null;
  items: SweepItem[];
};

export type BatchChunk = {
  index: number;
  recipients: string[];
  status: "pending" | "confirming" | "success" | "failed" | "cancelled";
  tx_hash: string | null;
  signed_tx: string | null;
  nonce: number | null;
  error_message: string | null;
};

export type BatchJob = {
  id: string;
  ownerId: string;
  clientId: string;
  sender: string;
  encrypted_key: string;
  amount: string;
  amount_wei: string;
  total: number;
  status: "running" | "stopping" | "stopped" | "completed" | "failed";
  created_at: string;
  finished_at: string | null;
  chunks: BatchChunk[];
};

export type CollectItem = {
  id: string;
  wallet_address: string;
  encrypted_key: string;
  status: "pending" | "processing" | "confirming" | "success" | "failed" | "empty" | "cancelled";
  tx_hash: string | null;
  signed_tx: string | null;
  nonce: number | null;
  amount: string | null;
  amount_wei: string;
  attempts: number;
  end_retried: boolean;
  error_message: string | null;
};

export type CollectJob = {
  id: string;
  ownerId: string;
  clientId: string;
  name: string;
  network: "celo" | "xdc";
  receiver: string;
  status: "uploading" | "running" | "stopping" | "stopped" | "completed";
  created_at: string;
  finished_at: string | null;
  items: CollectItem[];
};

type CeloToolsStore = {
  sweeps: Map<string, SweepJob>;
  batches: Map<string, BatchJob>;
  collects: Map<string, CollectJob>;
  runningSweeps: Set<string>;
  runningBatches: Set<string>;
  runningCollects: Set<string>;
};

declare global {
  var __celoToolsStore: CeloToolsStore | undefined;
  var __celoToolsShutdownHooked: boolean | undefined;
}

function pruneJobs<T extends { status: string; created_at: string; finished_at: string | null }>(
  map: Map<string, T>,
): T[] {
  const all = Array.from(map.values());
  const active = all.filter((j) => ["uploading", "running", "stopping"].includes(j.status));
  const done = all
    .filter((j) => !["uploading", "running", "stopping"].includes(j.status))
    .sort((a, b) => (b.finished_at || b.created_at).localeCompare(a.finished_at || a.created_at))
    .slice(0, MAX_DONE_JOBS);
  return [...active, ...done];
}

function appendSignedSweepJournal(
  jobId: string,
  walletAddress: string,
  txHash: string,
  signedTx: string,
  nonce: number,
  amountWei: string,
) {
  try {
    fs.mkdirSync(path.dirname(SWEEP_JOURNAL_FILE), { recursive: true });
    const line =
      JSON.stringify({
        jobId,
        wallet: walletAddress.toLowerCase(),
        tx_hash: txHash,
        signed_tx: signedTx,
        nonce,
        amount_wei: amountWei,
      }) + "\n";
    fs.appendFileSync(SWEEP_JOURNAL_FILE, line, { mode: 0o600 });
  } catch {
    // Ignore journal errors in restricted environments.
  }
}

function writeSnapshot() {
  try {
    const store = globalThis.__celoToolsStore;
    if (!store) return;
    const payload = {
      sweeps: pruneJobs(store.sweeps),
      batches: pruneJobs(store.batches).map((b) => ({
        ...b,
        // Wipe encrypted sender key once batch reaches a terminal state.
        encrypted_key: ["running", "stopping"].includes(b.status) ? b.encrypted_key : "",
      })),
      collects: pruneJobs(store.collects),
    };
    fs.mkdirSync(path.dirname(STATE_FILE), { recursive: true });
    const tmp = `${STATE_FILE}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(payload), { mode: 0o600 });
    fs.renameSync(tmp, STATE_FILE);
    // Clear journal after the full snapshot containing all signed txs is safely persisted.
    try {
      if (fs.existsSync(SWEEP_JOURNAL_FILE)) fs.unlinkSync(SWEEP_JOURNAL_FILE);
    } catch {
      // Ignore cleanup error.
    }
  } catch {
    // Ignore persistence errors in restricted environments.
  }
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
  }, 3000);
  persistTimer.unref?.();
}

function hookShutdown() {
  if (globalThis.__celoToolsShutdownHooked) return;
  if (typeof process === "undefined" || typeof process.once !== "function") return;
  globalThis.__celoToolsShutdownHooked = true;
  const flush = () => {
    if (globalThis.__celoToolsStore) flushNow();
  };
  process.once("SIGTERM", flush);
  process.once("SIGINT", flush);
  process.once("beforeExit", flush);
}

function hydrate(store: CeloToolsStore) {
  const resumeSweeps: string[] = [];
  const resumeBatches: string[] = [];
  const resumeCollects: string[] = [];
  try {
    if (!fs.existsSync(STATE_FILE)) return { resumeSweeps, resumeBatches, resumeCollects };
    const raw = JSON.parse(fs.readFileSync(STATE_FILE, "utf8")) as {
      sweeps?: SweepJob[];
      batches?: BatchJob[];
      collects?: CollectJob[];
    };
    for (const s of raw.sweeps ?? []) {
      if (!s?.id || !s?.ownerId) continue;
      store.sweeps.set(s.id, s);
      if (s.status === "running" || s.status === "stopping") resumeSweeps.push(s.id);
    }
    for (const b of raw.batches ?? []) {
      if (!b?.id || !b?.ownerId) continue;
      store.batches.set(b.id, b);
      if (b.status === "running" || b.status === "stopping") resumeBatches.push(b.id);
    }
    for (const c of raw.collects ?? []) {
      if (!c?.id || !c?.ownerId) continue;
      for (const it of c.items) {
        if (it.status === "processing" && !it.signed_tx) it.status = "pending";
      }
      store.collects.set(c.id, c);
      if (c.status === "running" || c.status === "stopping") resumeCollects.push(c.id);
    }
    // Replay any signed-tx journal entries written after the last full snapshot.
    if (fs.existsSync(SWEEP_JOURNAL_FILE)) {
      const lines = fs.readFileSync(SWEEP_JOURNAL_FILE, "utf8").split(/\r?\n/);
      for (const line of lines) {
        if (!line.trim()) continue;
        try {
          const entry = JSON.parse(line) as {
            jobId?: string;
            wallet?: string;
            tx_hash?: string;
            signed_tx?: string;
            nonce?: number;
            amount_wei?: string;
          };
          if (!entry.jobId || !entry.wallet || !entry.tx_hash) continue;
          const job = store.sweeps.get(entry.jobId);
          if (!job) continue;
          const item = job.items.find((it) => it.wallet_address.toLowerCase() === entry.wallet);
          if (item && !item.tx_hash) {
            item.tx_hash = entry.tx_hash;
            item.signed_tx = entry.signed_tx ?? null;
            item.nonce = typeof entry.nonce === "number" ? entry.nonce : null;
            item.amount_wei = entry.amount_wei ?? item.amount_wei;
            if (item.status === "pending") item.status = "confirming";
          }
        } catch {
          // Skip malformed journal line.
        }
      }
    }
  } catch {
    // Ignore corrupt snapshot.
  }
  return { resumeSweeps, resumeBatches, resumeCollects };
}

function getStore(): CeloToolsStore {
  hookShutdown();
  if (!globalThis.__celoToolsStore) {
    const store: CeloToolsStore = {
      sweeps: new Map(),
      batches: new Map(),
      collects: new Map(),
      runningSweeps: new Set(),
      runningBatches: new Set(),
      runningCollects: new Set(),
    };
    globalThis.__celoToolsStore = store;
    const { resumeSweeps, resumeBatches, resumeCollects } = hydrate(store);
    if (resumeSweeps.length || resumeBatches.length || resumeCollects.length) {
      const t = setTimeout(() => {
        for (const id of resumeSweeps) void runSweepJob(id);
        for (const id of resumeBatches) void runBatchJob(id);
        for (const id of resumeCollects) void runCollectJob(id);
      }, 1500);
      t.unref?.();
    }
  }
  return globalThis.__celoToolsStore;
}

export function ensureCeloToolsBootstrapped(): boolean {
  try {
    if (!fs.existsSync(STATE_FILE)) return false;
    getStore();
    return true;
  } catch {
    return false;
  }
}

// --- 1) CELO Balance Check ---

let batchCursor = 0;

async function fetchBalanceBatch(addresses: string[]): Promise<Map<string, bigint>> {
  const out = new Map<string, bigint>();
  if (addresses.length === 0) return out;
  const payload = JSON.stringify(
    addresses.map((addr, i) => ({
      jsonrpc: "2.0",
      id: i,
      method: "eth_getBalance",
      params: [addr, "latest"],
    })),
  );
  for (let attempt = 0; attempt < CELO_BATCH_RPCS.length; attempt++) {
    const url = CELO_BATCH_RPCS[batchCursor++ % CELO_BATCH_RPCS.length]!;
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payload,
        signal: AbortSignal.timeout(RPC_TIMEOUT_MS),
      });
      if (!res.ok) continue;
      const json = (await res.json()) as Array<{ id?: number; result?: string; error?: unknown }>;
      if (!Array.isArray(json)) continue;
      for (const item of json) {
        if (
          item &&
          typeof item.id === "number" &&
          !item.error &&
          typeof item.result === "string" &&
          item.id >= 0 &&
          item.id < addresses.length
        ) {
          out.set(addresses[item.id]!.toLowerCase(), BigInt(item.result));
        }
      }
      if (out.size > 0) return out;
    } catch {
      // Try next batch-capable RPC.
    }
  }
  return out;
}

export async function checkCeloBalances(inputs: string[]) {
  const cleaned = inputs.slice(0, 25_000).map((s) => String(s).trim()).filter(Boolean);
  let totalWei = 0n;
  let ok = 0;
  let errors = 0;
  const results: { input: string; address?: string; balance?: string; error?: string }[] = new Array(
    cleaned.length,
  );
  const parsedAddrs: Array<string | null> = new Array(cleaned.length).fill(null);
  const uniqueAddrs: string[] = [];
  const seen = new Set<string>();

  for (let i = 0; i < cleaned.length; i++) {
    const raw = cleaned[i]!;
    try {
      let address: string;
      if (/^0x[a-fA-F0-9]{40}$/.test(raw)) {
        address = getAddress(raw);
      } else if (/^(0x)?[a-fA-F0-9]{64}$/.test(raw)) {
        address = new Wallet(raw.startsWith("0x") ? raw : `0x${raw}`).address;
      } else {
        throw new Error("Invalid address or key");
      }
      parsedAddrs[i] = address;
      const lower = address.toLowerCase();
      if (!seen.has(lower)) {
        seen.add(lower);
        uniqueAddrs.push(address);
      }
    } catch {
      results[i] = { input: raw.slice(0, 16), error: "ভুল ঠিকানা/কী" };
    }
  }

  // Query balances in 100-address JSON-RPC batches (fast: ~100-350ms per 100 wallets).
  const balMap = new Map<string, bigint>();
  const BATCH_SIZE = 100;
  const chunks: string[][] = [];
  for (let i = 0; i < uniqueAddrs.length; i += BATCH_SIZE) {
    chunks.push(uniqueAddrs.slice(i, i + BATCH_SIZE));
  }
  let cIdx = 0;
  const batchWorker = async () => {
    while (true) {
      const i = cIdx++;
      if (i >= chunks.length) break;
      const chunk = chunks[i]!;
      const got = await fetchBalanceBatch(chunk);
      for (const [k, v] of got.entries()) balMap.set(k, v);
      // Fallback single-RPC retry only for addresses missing from the batch response.
      const missing = chunk.filter((a) => !balMap.has(a.toLowerCase()));
      for (const address of missing) {
        for (let attempt = 0; attempt < CELO_RPCS.length; attempt++) {
          try {
            const provider = makeProvider(pickCeloRpc(), CELO_CHAIN_ID);
            const bal = await withTimeout(provider.getBalance(address), 6_000, "balance");
            balMap.set(address.toLowerCase(), bal);
            break;
          } catch {
            // Rotate endpoint.
          }
        }
      }
    }
  };
  await Promise.all(Array.from({ length: Math.min(6, Math.max(1, chunks.length)) }, batchWorker));

  for (let i = 0; i < cleaned.length; i++) {
    const address = parsedAddrs[i];
    if (!address) {
      errors += 1;
      continue;
    }
    const bal = balMap.get(address.toLowerCase());
    if (bal === undefined) {
      errors += 1;
      results[i] = { input: address, address, error: "RPC ব্যর্থ" };
    } else {
      ok += 1;
      totalWei += bal;
      results[i] = { input: address, address, balance: formatEther(bal) };
    }
  }

  return {
    total_celo: Number(formatEther(totalWei)),
    ok,
    errors,
    results,
  };
}

// --- 2) CELO Sweep (CELO সংগ্রহ) ---

function recomputeSweep(job: SweepJob) {
  let ok = 0;
  let failed = 0;
  let done = 0;
  let swept = 0n;
  for (const it of job.items) {
    if (it.status === "success") {
      ok += 1;
      done += 1;
      swept += BigInt(it.amount_wei || "0");
    } else if (it.status === "failed" || it.status === "cancelled") {
      failed += 1;
      done += 1;
    }
  }
  job.total = job.items.length;
  job.ok_count = ok;
  job.failed_count = failed;
  job.done = done;
  job.total_swept_wei = swept.toString();
}

async function settleSignedTx(
  urls: readonly string[],
  chainId: number,
  txHash: string,
  signedTx: string | null,
  from: string,
  nonce: number | null,
): Promise<{ state: "success" | "reverted" | "pending" | "superseded"; known: boolean }> {
  let known = false;
  let confirmedNonce = 0;
  const checks = await Promise.allSettled(
    urls.map(async (url) => {
      const provider = makeProvider(url, chainId);
      const receipt = await withTimeout(provider.getTransactionReceipt(txHash), 6_000, "receipt");
      if (receipt) return { receipt, txFound: true, latestNonce: 0 };
      const [tx, latestNonce] = await Promise.all([
        withTimeout(provider.getTransaction(txHash), 5_000, "tx").catch(() => null),
        withTimeout(provider.getTransactionCount(from, "latest"), 5_000, "nonce").catch(() => 0),
      ]);
      return { receipt: null, txFound: Boolean(tx), latestNonce };
    }),
  );
  for (const res of checks) {
    if (res.status !== "fulfilled") continue;
    const val = res.value;
    if (val.receipt) {
      return { state: val.receipt.status === 1 ? "success" : "reverted", known: true };
    }
    if (val.txFound) known = true;
    if (val.latestNonce > confirmedNonce) confirmedNonce = val.latestNonce;
  }
  if (nonce !== null && signedTransferSuperseded(nonce, confirmedNonce, known)) {
    return { state: "superseded", known };
  }
  if (!known && signedTx) {
    const rebroadcasts = await Promise.allSettled(
      urls.map((url) => {
        const provider = makeProvider(url, chainId);
        return withTimeout(provider.broadcastTransaction(signedTx), 6_000, "rebroadcast");
      }),
    );
    if (rebroadcasts.some((r) => r.status === "fulfilled")) known = true;
  }
  return { state: "pending", known };
}

async function waitForReceiptFast(
  txHash: string,
  chainId: number,
  timeoutMs = RECEIPT_TIMEOUT_MS,
): Promise<{ status: number | null } | null> {
  const deadline = Date.now() + timeoutMs;
  const delays = [900, 1100, 1300, 1500, 1500, 1500];
  let attempt = 0;
  while (Date.now() < deadline) {
    const waitMs = delays[Math.min(attempt, delays.length - 1)]!;
    attempt += 1;
    await new Promise((r) => setTimeout(r, waitMs));
    try {
      const provider = makeProvider(pickCeloRpc(), chainId);
      const receipt = await withTimeout(provider.getTransactionReceipt(txHash), 6_000, "receipt");
      if (receipt) return receipt;
    } catch {
      // Rotate RPC and keep polling until deadline.
    }
  }
  return null;
}

async function runSweepJob(jobId: string) {
  const store = getStore();
  if (store.runningSweeps.has(jobId)) return;
  const job = store.sweeps.get(jobId);
  if (!job || (job.status !== "running" && job.status !== "stopping")) return;
  store.runningSweeps.add(jobId);

  let lastRecomputeAt = 0;
  const maybeRecompute = (force = false) => {
    const now = Date.now();
    if (force || now - lastRecomputeAt >= 400) {
      lastRecomputeAt = now;
      recomputeSweep(job);
    }
  };

  try {
    let idx = 0;
    const worker = async () => {
      while (true) {
        const i = idx++;
        if (i >= job.items.length) break;
        const item = job.items[i]!;
        if (item.status === "success" || item.status === "failed" || item.status === "cancelled") {
          continue;
        }
        if (job.status === "stopping" && !item.signed_tx && !item.tx_hash) {
          item.status = "cancelled";
          item.error_message = "Stopped by user";
          maybeRecompute();
          schedulePersist();
          continue;
        }

        // Recover already-signed tx first so we never send twice.
        if (item.tx_hash) {
          const settled = await settleSignedTx(
            CELO_RPCS,
            CELO_CHAIN_ID,
            item.tx_hash,
            item.signed_tx,
            item.wallet_address,
            item.nonce,
          );
          if (settled.state === "success") {
            item.status = "success";
            item.encrypted_key = "";
            item.error_message = null;
            maybeRecompute();
            schedulePersist();
            continue;
          }
          if (settled.state === "reverted" || settled.state === "superseded") {
            item.status = "failed";
            item.error_message =
              settled.state === "superseded" ? "Nonce consumed before tx mined" : "Transaction reverted";
            maybeRecompute();
            schedulePersist();
            continue;
          }
          const nextChecks = (item.confirm_checks ?? 0) + 1;
          item.confirm_checks = nextChecks;
          const maxChecks = settled.known ? MAX_KNOWN_CONFIRM_CHECKS : MAX_CONFIRM_CHECKS;
          if (nextChecks >= maxChecks) {
            item.status = "failed";
            item.error_message = settled.known
              ? "Confirmation timeout (tx still pending on network)"
              : "Transaction dropped / not confirmed — safely retry";
          } else {
            item.status = "confirming";
            item.error_message = "Confirmation pending";
          }
          maybeRecompute();
          schedulePersist();
          continue;
        }

        const pk = decryptOwnerSecret(job.ownerId, item.encrypted_key);
        if (!pk) {
          item.status = "failed";
          item.error_message = "Encryption key mismatch";
          maybeRecompute();
          schedulePersist();
          continue;
        }

        let lastErr = "";
        for (let attempt = 1; attempt <= 3; attempt++) {
          const provider = makeProvider(pickCeloRpc(), CELO_CHAIN_ID);
          try {
            const wallet = new Wallet(pk, provider);
            const [balance, gasPrice, nonce] = await Promise.all([
              withTimeout(provider.getBalance(wallet.address), RPC_TIMEOUT_MS, "balance"),
              getCachedCeloGasPrice(),
              withTimeout(provider.getTransactionCount(wallet.address, "pending"), RPC_TIMEOUT_MS, "nonce"),
            ]);
            const gasLimit = 21_000n;
            const fee = (gasLimit * gasPrice * 120n) / 100n;
            if (balance <= fee) {
              item.status = "failed";
              item.error_message = "পর্যাপ্ত CELO নেই (গ্যাস ফির চেয়ে কম)";
              break;
            }
            const value = balance - fee;
            const signedTx = await wallet.signTransaction({
              to: job.receiver,
              value,
              gasLimit,
              gasPrice,
              nonce,
              chainId: CELO_CHAIN_ID,
            });
            const txHash = keccak256(signedTx);
            // Persist single signed-tx journal line (O(1)) BEFORE broadcast so restart never pays twice.
            item.signed_tx = signedTx;
            item.tx_hash = txHash;
            item.nonce = nonce;
            item.amount_wei = value.toString();
            item.status = "confirming";
            appendSignedSweepJournal(job.id, item.wallet_address, txHash, signedTx, nonce, value.toString());
            schedulePersist();

            await withTimeout(provider.broadcastTransaction(signedTx), RPC_TIMEOUT_MS, "broadcast");
            const receipt = await waitForReceiptFast(txHash, CELO_CHAIN_ID, RECEIPT_TIMEOUT_MS);
            if (receipt && receipt.status === 1) {
              item.status = "success";
              item.encrypted_key = "";
              item.error_message = null;
            } else if (receipt) {
              item.status = "failed";
              item.error_message = "Transaction reverted";
            } else {
              const check = await settleSignedTx(
                CELO_RPCS,
                CELO_CHAIN_ID,
                txHash,
                null,
                item.wallet_address,
                nonce,
              );
              if (check.state === "success") {
                item.status = "success";
                item.encrypted_key = "";
                item.error_message = null;
              } else if (check.state === "pending") {
                item.status = "confirming";
                item.error_message = "Confirmation pending";
              } else {
                item.status = "failed";
                item.error_message =
                  check.state === "superseded" ? "Nonce consumed before tx mined" : "Transaction reverted";
              }
            }
            break;
          } catch (e) {
            lastErr = (e instanceof Error ? e.message : String(e)).slice(0, 200);
            if (item.tx_hash) {
              const check = await settleSignedTx(
                CELO_RPCS,
                CELO_CHAIN_ID,
                item.tx_hash,
                null,
                item.wallet_address,
                item.nonce,
              );
              if (check.state === "success") {
                item.status = "success";
                item.encrypted_key = "";
                item.error_message = null;
              } else if (check.state === "pending") {
                item.status = "confirming";
                item.error_message = "Confirmation pending";
              } else {
                item.status = "failed";
                item.error_message = lastErr;
              }
              break;
            }
            if (!isTransientRpcError(lastErr) || attempt >= 3) {
              item.status = "failed";
              item.error_message = lastErr;
              break;
            }
            await new Promise((r) => setTimeout(r, 600 * attempt));
          }
        }
        maybeRecompute();
        schedulePersist();
      }
    };

    await Promise.all(
      Array.from({ length: Math.min(SWEEP_CONCURRENCY, Math.max(1, job.items.length)) }, worker),
    );
    maybeRecompute(true);
    const hasPending = job.items.some((it) => it.status === "pending");
    const hasConfirming = job.items.some((it) => it.status === "confirming");
    let shouldContinue = false;
    if (job.status === "stopping" && !hasConfirming) {
      job.status = "stopped";
      job.finished_at = new Date().toISOString();
    } else if (!hasPending && !hasConfirming) {
      job.status = "completed";
      job.finished_at = new Date().toISOString();
    } else {
      shouldContinue = true;
    }
    schedulePersist();
    if (shouldContinue) {
      const t = setTimeout(() => void runSweepJob(jobId), 5_000);
      t.unref?.();
    }
  } finally {
    store.runningSweeps.delete(jobId);
  }
}

export function submitCeloSweep(ownerId: string, keys: string[], receiver: string) {
  const store = getStore();
  let dest: string;
  try {
    dest = getAddress(receiver.trim());
    if (dest === "0x0000000000000000000000000000000000000000") throw new Error("zero");
  } catch {
    return { error: "প্রাপকের ঠিকানা ভুল" };
  }
  const seen = new Set<string>();
  const items: SweepItem[] = [];
  for (const raw of keys.slice(0, 10_000)) {
    const t = String(raw).trim();
    if (!/^(0x)?[a-fA-F0-9]{64}$/.test(t)) continue;
    const pk = t.startsWith("0x") ? t : `0x${t}`;
    try {
      const addr = new Wallet(pk).address;
      const lower = addr.toLowerCase();
      if (seen.has(lower) || lower === dest.toLowerCase()) continue;
      seen.add(lower);
      items.push({
        wallet_address: addr,
        encrypted_key: encryptOwnerSecret(ownerId, pk),
        status: "pending",
        tx_hash: null,
        signed_tx: null,
        nonce: null,
        amount_wei: "0",
        error_message: null,
      });
    } catch {
      // skip invalid
    }
  }
  if (items.length === 0) return { error: "কোনো সঠিক প্রাইভেট কী পাওয়া যায়নি" };
  const job: SweepJob = {
    id: randomUUID(),
    ownerId,
    receiver: dest,
    status: "running",
    total: items.length,
    done: 0,
    ok_count: 0,
    failed_count: 0,
    total_swept_wei: "0",
    created_at: new Date().toISOString(),
    finished_at: null,
    items,
  };
  store.sweeps.set(job.id, job);
  flushNow();
  void runSweepJob(job.id);
  return { ok: true, job_id: job.id, total: job.total };
}

export function getLatestCeloSweep(ownerId: string, jobId?: string | null) {
  const store = getStore();
  let job: SweepJob | null = null;
  if (jobId) {
    const c = store.sweeps.get(jobId);
    if (c && c.ownerId === ownerId) job = c;
  } else {
    job =
      Array.from(store.sweeps.values())
        .filter((j) => j.ownerId === ownerId)
        .sort((a, b) => b.created_at.localeCompare(a.created_at))[0] ?? null;
  }
  if (!job) return { job: null, results: [] };
  return {
    job: {
      id: job.id,
      receiver: job.receiver,
      status: job.status,
      total: job.total,
      done: job.done,
      ok_count: job.ok_count,
      failed_count: job.failed_count,
      total_swept_celo: formatEther(BigInt(job.total_swept_wei || "0")),
      created_at: job.created_at,
      finished_at: job.finished_at,
    },
    results: job.items.map((it) => ({
      wallet: it.wallet_address,
      ok: it.status === "success",
      status: it.status,
      tx: it.tx_hash ?? undefined,
      amount: formatEther(BigInt(it.amount_wei || "0")),
      error: it.error_message ?? undefined,
    })),
  };
}

export function stopCeloSweep(ownerId: string, jobId: string) {
  const store = getStore();
  const job = store.sweeps.get(jobId);
  if (!job || job.ownerId !== ownerId) return { error: "Job not found" };
  if (job.status === "running") {
    job.status = "stopping";
    for (const it of job.items) {
      if (it.status === "pending" && !it.tx_hash) {
        it.status = "cancelled";
        it.error_message = "Stopped by user";
      }
    }
    recomputeSweep(job);
    const hasConfirming = job.items.some((it) => it.status === "confirming");
    if (!hasConfirming) {
      job.status = "stopped";
      job.finished_at = new Date().toISOString();
    }
    schedulePersist();
  }
  return { ok: true, status: job.status };
}

// --- 3) CELO Batch Send (CELO পাঠান via Disperse) ---

export async function quoteCeloBatchJob(rawKey: string, rawRecipients: string[], rawAmount: string) {
  const pk = rawKey.trim().startsWith("0x") ? rawKey.trim() : `0x${rawKey.trim()}`;
  if (!/^0x[a-fA-F0-9]{64}$/.test(pk)) throw new Error("সঠিক প্রাইভেট কী দিন");
  const recipients = celoRecipients(rawRecipients);
  const amountWei = celoAmount(rawAmount);
  const wallet = new Wallet(pk);
  const provider = makeProvider(pickCeloRpc(), CELO_CHAIN_ID);
  const [balance, feeData] = await Promise.all([
    withTimeout(provider.getBalance(wallet.address), RPC_TIMEOUT_MS, "balance"),
    withTimeout(provider.getFeeData(), RPC_TIMEOUT_MS, "fee"),
  ]);
  const gasPrice = feeData.gasPrice ?? feeData.maxFeePerGas ?? parseEther("0.000000025");
  const estGasLimit = BigInt(35_000 + CELO_SEND_CHUNK * 32_000);
  const funding = celoFunding(amountWei, recipients.length, estGasLimit, gasPrice);
  return {
    sender: wallet.address,
    recipients,
    amount: formatEther(amountWei),
    total: formatEther(funding.value),
    balance: formatEther(balance),
    fees: formatEther(funding.fees),
    required: formatEther(funding.required),
    sufficient: balance >= funding.required,
  };
}

async function runBatchJob(jobId: string) {
  const store = getStore();
  if (store.runningBatches.has(jobId)) return;
  const job = store.batches.get(jobId);
  if (!job || (job.status !== "running" && job.status !== "stopping")) return;
  store.runningBatches.add(jobId);

  try {
    const amountWei = BigInt(job.amount_wei);
    for (const chunk of job.chunks) {
      if (chunk.status === "success" || chunk.status === "failed" || chunk.status === "cancelled") {
        continue;
      }
      if (job.status === "stopping" && !chunk.signed_tx && !chunk.tx_hash) {
        chunk.status = "cancelled";
        chunk.error_message = "Stopped by user";
        schedulePersist();
        continue;
      }

      if (chunk.tx_hash) {
        const settled = await settleSignedTx(
          CELO_RPCS,
          CELO_CHAIN_ID,
          chunk.tx_hash,
          chunk.signed_tx,
          job.sender,
          chunk.nonce,
        );
        if (settled.state === "success") {
          chunk.status = "success";
          chunk.error_message = null;
        } else {
          chunk.status = settled.state === "pending" ? "confirming" : "failed";
          chunk.error_message = settled.state === "pending" ? "Confirmation pending" : "Transaction failed";
        }
        schedulePersist();
        continue;
      }

      const pk = decryptOwnerSecret(job.ownerId, job.encrypted_key);
      if (!pk) {
        chunk.status = "failed";
        chunk.error_message = "Encryption key mismatch";
        schedulePersist();
        continue;
      }

      try {
        const provider = makeProvider(pickCeloRpc(), CELO_CHAIN_ID);
        const signer = new Wallet(pk, provider);
        const values = chunk.recipients.map(() => amountWei);
        const totalValue = amountWei * BigInt(chunk.recipients.length);
        const data = DISPERSE_IFACE.encodeFunctionData("disperseEther", [chunk.recipients, values]);
        const [feeData, nonce, estGas] = await Promise.all([
          withTimeout(provider.getFeeData(), RPC_TIMEOUT_MS, "fee"),
          withTimeout(provider.getTransactionCount(signer.address, "pending"), RPC_TIMEOUT_MS, "nonce"),
          withTimeout(
            provider.estimateGas({ from: signer.address, to: CELO_DISPERSE, value: totalValue, data }),
            RPC_TIMEOUT_MS,
            "gas estimate",
          ),
        ]);
        const gasLimit = (estGas * 125n) / 100n;
        const gasPrice = feeData.gasPrice ?? feeData.maxFeePerGas ?? parseEther("0.000000025");
        const signedTx = await signer.signTransaction({
          to: CELO_DISPERSE,
          value: totalValue,
          data,
          gasLimit,
          gasPrice,
          nonce,
          chainId: CELO_CHAIN_ID,
        });
        const { keccak256 } = await import("ethers");
        const txHash = keccak256(signedTx);
        chunk.signed_tx = signedTx;
        chunk.tx_hash = txHash;
        chunk.nonce = nonce;
        chunk.status = "confirming";
        flushNow();

        const resp = await withTimeout(
          provider.broadcastTransaction(signedTx),
          RPC_TIMEOUT_MS,
          "broadcast",
        );
        const receipt = await resp.wait(1, RECEIPT_TIMEOUT_MS);
        if (receipt && receipt.status === 1) {
          chunk.status = "success";
          chunk.error_message = null;
        } else {
          chunk.status = "failed";
          chunk.error_message = "Transaction reverted";
        }
      } catch (e) {
        const msg = (e instanceof Error ? e.message : String(e)).slice(0, 220);
        if (chunk.tx_hash) {
          const check = await settleSignedTx(
            CELO_RPCS,
            CELO_CHAIN_ID,
            chunk.tx_hash,
            null,
            job.sender,
            chunk.nonce,
          );
          chunk.status = check.state === "success" ? "success" : "failed";
          chunk.error_message = check.state === "success" ? null : msg;
        } else {
          chunk.status = "failed";
          chunk.error_message = msg;
        }
      }
      schedulePersist();
    }

    const hasPending = job.chunks.some((c) => c.status === "pending" || c.status === "confirming");
    if (job.status === "stopping" && !hasPending) {
      job.status = "stopped";
    } else if (!hasPending) {
      job.status = job.chunks.every((c) => c.status === "success") ? "completed" : "failed";
    }
    if (!hasPending) {
      job.finished_at = new Date().toISOString();
      job.encrypted_key = "";
    }
    schedulePersist();
  } finally {
    store.runningBatches.delete(jobId);
  }
}

export function submitCeloBatchJob(
  ownerId: string,
  rawKey: string,
  rawRecipients: string[],
  rawAmount: string,
  clientId: string,
) {
  const store = getStore();
  const pk = rawKey.trim().startsWith("0x") ? rawKey.trim() : `0x${rawKey.trim()}`;
  if (!/^0x[a-fA-F0-9]{64}$/.test(pk)) throw new Error("সঠিক প্রাইভেট কী দিন");
  const recipients = celoRecipients(rawRecipients);
  const amountWei = celoAmount(rawAmount);
  const sender = new Wallet(pk).address;

  // Idempotent by (ownerId, clientId) and one active batch per sender.
  for (const b of store.batches.values()) {
    if (b.ownerId === ownerId && b.clientId === clientId) return { job: b };
    if (
      b.sender.toLowerCase() === sender.toLowerCase() &&
      (b.status === "running" || b.status === "stopping")
    ) {
      throw new Error("এই প্রেরক ওয়ালেটের একটি ব্যাচ এখনই চলছে");
    }
  }

  const chunks: BatchChunk[] = [];
  for (let i = 0; i < recipients.length; i += CELO_SEND_CHUNK) {
    chunks.push({
      index: chunks.length,
      recipients: recipients.slice(i, i + CELO_SEND_CHUNK),
      status: "pending",
      tx_hash: null,
      signed_tx: null,
      nonce: null,
      error_message: null,
    });
  }
  const job: BatchJob = {
    id: randomUUID(),
    ownerId,
    clientId,
    sender,
    encrypted_key: encryptOwnerSecret(ownerId, pk),
    amount: formatEther(amountWei),
    amount_wei: amountWei.toString(),
    total: recipients.length,
    status: "running",
    created_at: new Date().toISOString(),
    finished_at: null,
    chunks,
  };
  store.batches.set(job.id, job);
  flushNow();
  void runBatchJob(job.id);
  return { job_id: job.id };
}

export function getCeloBatchStatus(ownerId: string, jobId?: string | null) {
  const store = getStore();
  let job: BatchJob | null = null;
  if (jobId) {
    const c = store.batches.get(jobId);
    if (c && c.ownerId === ownerId) job = c;
  } else {
    job =
      Array.from(store.batches.values())
        .filter((b) => b.ownerId === ownerId)
        .sort((a, b) => b.created_at.localeCompare(a.created_at))[0] ?? null;
  }
  if (!job) return { job: null, chunks: [] };
  return {
    job: {
      id: job.id,
      sender: job.sender,
      amount: job.amount,
      total: job.total,
      status: job.status,
      created_at: job.created_at,
      finished_at: job.finished_at,
    },
    chunks: job.chunks.map((c) => ({
      index: c.index,
      recipients: c.recipients,
      status: c.status,
      tx_hash: c.tx_hash,
      error_message: c.error_message,
    })),
  };
}

export function stopCeloBatchJob(ownerId: string, jobId: string) {
  const store = getStore();
  const job = store.batches.get(jobId);
  if (!job || job.ownerId !== ownerId) return { error: "Job not found" };
  if (job.status === "running") {
    job.status = "stopping";
    for (const c of job.chunks) {
      if (c.status === "pending" && !c.tx_hash) {
        c.status = "cancelled";
        c.error_message = "Stopped by user";
      }
    }
    const hasConfirming = job.chunks.some((c) => c.status === "confirming");
    if (!hasConfirming) {
      job.status = "stopped";
      job.finished_at = new Date().toISOString();
      job.encrypted_key = "";
    }
    schedulePersist();
  }
  return { ok: true, status: job.status };
}

// --- 4) G$ Collection (একসাথে G$ সংগ্রহ — Celo & XDC) ---

async function runCollectJob(jobId: string) {
  const store = getStore();
  if (store.runningCollects.has(jobId)) return;
  const job = store.collects.get(jobId);
  if (!job || (job.status !== "running" && job.status !== "stopping")) return;
  store.runningCollects.add(jobId);
  const net = COLLECTION_NETWORKS[job.network];

  try {
    const processOne = async (item: CollectItem) => {
      if (["success", "failed", "empty", "cancelled"].includes(item.status)) return;
      if (job.status === "stopping" && !item.signed_tx && !item.tx_hash) {
        item.status = "cancelled";
        schedulePersist();
        return;
      }

      if (item.tx_hash) {
        const settled = await settleSignedTx(
          net.rpcs,
          net.chainId,
          item.tx_hash,
          item.signed_tx,
          item.wallet_address,
          item.nonce,
        );
        if (settled.state === "success") {
          item.status = "success";
          item.encrypted_key = "";
          item.error_message = null;
        } else if (settled.state === "reverted" || settled.state === "superseded") {
          item.status = "failed";
          item.error_message =
            settled.state === "superseded" ? "Nonce consumed before tx mined" : "Transaction reverted";
        }
        schedulePersist();
        return;
      }

      const pk = decryptOwnerSecret(job.ownerId, item.encrypted_key);
      if (!pk) {
        item.status = "failed";
        item.error_message = "Encryption key mismatch";
        schedulePersist();
        return;
      }

      item.status = "processing";
      item.attempts += 1;
      const rpcUrl = collectionRpc(net, item.attempts);
      const provider = makeProvider(rpcUrl, net.chainId);

      try {
        const signer = new Wallet(pk, provider);
        const token = new Contract(net.token, ERC20_ABI, signer);
        const [tokenBal, nativeBal, feeData, nonce] = await Promise.all([
          withTimeout(token.balanceOf(signer.address) as Promise<bigint>, RPC_TIMEOUT_MS, "token balance"),
          withTimeout(provider.getBalance(signer.address), RPC_TIMEOUT_MS, "gas balance"),
          withTimeout(provider.getFeeData(), RPC_TIMEOUT_MS, "fee"),
          withTimeout(provider.getTransactionCount(signer.address, "pending"), RPC_TIMEOUT_MS, "nonce"),
        ]);
        if (tokenBal === 0n) {
          item.status = "empty";
          item.encrypted_key = "";
          item.error_message = null;
          schedulePersist();
          return;
        }
        const data = ERC20_IFACE.encodeFunctionData("transfer", [job.receiver, tokenBal]);
        const estGas = await withTimeout(
          provider.estimateGas({ from: signer.address, to: net.token, data }),
          RPC_TIMEOUT_MS,
          "gas estimate",
        );
        const gasLimit = (estGas * 125n) / 100n;
        const gasPrice = feeData.gasPrice ?? feeData.maxFeePerGas ?? parseEther("0.000000025");
        if (nativeBal < gasLimit * gasPrice) {
          item.status = "failed";
          item.error_message = "পর্যাপ্ত গ্যাস ফি নেই";
          schedulePersist();
          return;
        }
        const signedTx = await signer.signTransaction({
          to: net.token,
          data,
          gasLimit,
          gasPrice,
          nonce,
          chainId: net.chainId,
        });
        const { keccak256 } = await import("ethers");
        const txHash = keccak256(signedTx);
        item.signed_tx = signedTx;
        item.tx_hash = txHash;
        item.nonce = nonce;
        item.amount_wei = tokenBal.toString();
        item.amount = formatUnits(tokenBal, 18);
        item.status = "confirming";
        flushNow();

        const resp = await withTimeout(
          provider.broadcastTransaction(signedTx),
          RPC_TIMEOUT_MS,
          "broadcast",
        );
        const receipt = await resp.wait(1, RECEIPT_TIMEOUT_MS);
        const proven =
          receipt?.status === 1 &&
          receipt.logs.some(
            (l) =>
              l.address.toLowerCase() === net.token.toLowerCase() &&
              l.topics[0] === TRANSFER_TOPIC,
          );
        if (proven) {
          item.status = "success";
          item.encrypted_key = "";
          item.error_message = null;
        } else {
          item.status = "failed";
          item.error_message = "Transfer not confirmed";
        }
      } catch (e) {
        const msg = (e instanceof Error ? e.message : String(e)).slice(0, 200);
        const gasFailure = /insufficient funds|gas required/i.test(msg);
        if (item.tx_hash) {
          item.status = "confirming";
          item.error_message = msg;
        } else if (collectionGivesUp(gasFailure, item.attempts)) {
          if (!gasFailure && !item.end_retried) {
            item.end_retried = true;
            item.status = "pending";
            item.error_message = msg;
          } else {
            item.status = "failed";
            item.error_message = msg;
          }
        } else {
          item.status = "pending";
          item.error_message = msg;
        }
      }
      schedulePersist();
    };

    let pass = 0;
    while (pass < 4) {
      pass += 1;
      const pending = job.items.filter(
        (it) => it.status === "pending" || it.status === "confirming",
      );
      if (pending.length === 0) break;
      let idx = 0;
      const lane = async () => {
        while (true) {
          const i = idx++;
          if (i >= pending.length) break;
          await processOne(pending[i]!);
        }
      };
      await Promise.all(Array.from({ length: Math.min(20, pending.length) }, lane));
      if (job.status === "stopping") break;
    }

    const stillOpen = job.items.some((it) => it.status === "pending" || it.status === "confirming");
    if (job.status === "stopping" && !stillOpen) {
      job.status = "stopped";
      job.finished_at = new Date().toISOString();
    } else if (!stillOpen) {
      job.status = "completed";
      job.finished_at = new Date().toISOString();
      for (const it of job.items) it.encrypted_key = "";
    }
    schedulePersist();
  } finally {
    store.runningCollects.delete(jobId);
  }
}

export function createGdCollectJob(
  ownerId: string,
  clientId: string,
  name: string,
  network: "celo" | "xdc",
  receiver: string,
) {
  const store = getStore();
  for (const j of store.collects.values()) {
    if (j.ownerId === ownerId && j.clientId === clientId) return { id: j.id };
  }
  const job: CollectJob = {
    id: randomUUID(),
    ownerId,
    clientId,
    name: name.trim().slice(0, 80) || "G$ সংগ্রহ",
    network: network === "xdc" ? "xdc" : "celo",
    receiver: getAddress(receiver.trim().replace(/^xdc/i, "0x")),
    status: "uploading",
    created_at: new Date().toISOString(),
    finished_at: null,
    items: [],
  };
  store.collects.set(job.id, job);
  schedulePersist();
  return { id: job.id };
}

export function uploadGdCollectKeys(ownerId: string, jobId: string, keys: string[]) {
  const store = getStore();
  const job = store.collects.get(jobId);
  if (!job || job.ownerId !== ownerId || job.status !== "uploading") {
    throw new Error("ব্যাচ পাওয়া যায়নি");
  }
  const seen = new Set(job.items.map((it) => it.wallet_address.toLowerCase()));
  for (const raw of keys.slice(0, 500)) {
    const t = String(raw).trim();
    if (!/^(0x)?[a-fA-F0-9]{64}$/.test(t)) continue;
    const pk = t.startsWith("0x") ? t : `0x${t}`;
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
        amount: null,
        amount_wei: "0",
        attempts: 0,
        end_retried: false,
        error_message: null,
      });
    } catch {
      // skip
    }
  }
  schedulePersist();
  return { count: job.items.length };
}

export function startGdCollectJob(ownerId: string, jobId: string) {
  const store = getStore();
  const job = store.collects.get(jobId);
  if (!job || job.ownerId !== ownerId) throw new Error("ব্যাচ পাওয়া যায়নি");
  if (job.status === "uploading") {
    job.status = "running";
    flushNow();
    void runCollectJob(job.id);
  }
  return { ok: true, status: job.status };
}

export function stopGdCollectJob(ownerId: string, jobId: string) {
  const store = getStore();
  const job = store.collects.get(jobId);
  if (!job || job.ownerId !== ownerId) throw new Error("ব্যাচ পাওয়া যায়নি");
  if (job.status === "uploading" || job.status === "running") {
    job.status = "stopping";
    for (const it of job.items) {
      if (it.status === "pending" && !it.tx_hash) {
        it.status = "cancelled";
      }
    }
    const hasConfirming = job.items.some((it) => it.status === "confirming");
    if (!hasConfirming) {
      job.status = "stopped";
      job.finished_at = new Date().toISOString();
      for (const it of job.items) it.encrypted_key = "";
    }
    schedulePersist();
  }
  return { ok: true, status: job.status };
}

export function getGdCollectStatus(ownerId: string, jobId?: string | null, page = 0) {
  const store = getStore();
  const ownerJobs = Array.from(store.collects.values())
    .filter((j) => j.ownerId === ownerId)
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
  const job = jobId ? ownerJobs.find((j) => j.id === jobId) ?? null : ownerJobs[0] ?? null;

  let summary = null;
  let items: Array<{
    id: string;
    wallet_address: string;
    status: string;
    amount: string | null;
    tx_hash: string | null;
    error_message: string | null;
  }> = [];

  if (job) {
    let success = 0;
    let failed = 0;
    let empty = 0;
    let cancelled = 0;
    let pending = 0;
    let collectedWei = 0n;
    for (const it of job.items) {
      if (it.status === "success") {
        success += 1;
        collectedWei += BigInt(it.amount_wei || "0");
      } else if (it.status === "failed") failed += 1;
      else if (it.status === "empty") empty += 1;
      else if (it.status === "cancelled") cancelled += 1;
      else pending += 1;
    }
    summary = {
      total: job.items.length,
      success,
      failed,
      empty,
      cancelled,
      pending,
      collected: formatUnits(collectedWei, 18),
    };
    const start = Math.max(0, page) * 100;
    items = job.items.slice(start, start + 100).map((it) => ({
      id: it.id,
      wallet_address: it.wallet_address,
      status: it.status,
      amount: it.amount,
      tx_hash: it.tx_hash,
      error_message: it.error_message,
    }));
  }

  return {
    jobs: ownerJobs.map((j) => ({
      id: j.id,
      name: j.name,
      network: j.network,
      status: j.status,
    })),
    job: job
      ? {
          id: job.id,
          name: job.name,
          network: job.network,
          receiver: job.receiver,
          status: job.status,
        }
      : null,
    summary,
    items,
  };
}
