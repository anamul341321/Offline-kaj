import { randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import {
  Contract,
  FetchRequest,
  JsonRpcProvider,
  Transaction,
  Wallet,
  formatEther,
  keccak256,
} from "ethers";
import {
  BASE_ETH_CHAIN_ID,
  BASE_ETH_PER_MINUTE,
  BASE_ETH_RPCS,
  BASE_ETH_UPLOAD_CHUNK,
  baseEthAmount,
  baseEthDefiniteError,
  baseEthFees,
  baseEthNodeOrder,
  baseEthReceiver,
  baseEthTransferProven,
} from "./rules";
import { decryptOwnerSecret, encryptOwnerSecret } from "../gas-loader/crypto.server";
import { signedTransferSuperseded } from "../collection/rules";

const STATE_FILE = path.resolve(process.cwd(), ".data", "base-eth-state.json");
const JOURNAL_FILE = path.resolve(process.cwd(), ".data", "base-eth-signed.jsonl");
const L1_ORACLE = "0x420000000000000000000000000000000000000F";
const L1_ORACLE_ABI = ["function getL1Fee(bytes) view returns(uint256)"];
const MAX_DONE_JOBS = 10;
const RPC_TIMEOUT_MS = 8_000;
const RECEIPT_TIMEOUT_MS = 30_000;
const PAGE_SIZE = 100;
const MAX_CONFIRM_CHECKS = 6;
const MAX_KNOWN_CONFIRM_CHECKS = 10;
const WORKER_CONCURRENCY = 20;

export type BaseEthItemStatus =
  | "pending"
  | "processing"
  | "confirming"
  | "success"
  | "failed"
  | "cancelled";

export type BaseEthJobStatus = "uploading" | "running" | "stopping" | "stopped" | "completed";

export type BaseEthItem = {
  id: string;
  wallet_address: string;
  encrypted_key: string;
  status: BaseEthItemStatus;
  tx_hash: string | null;
  signed_tx: string | null;
  nonce: number | null;
  attempts: number;
  end_retried: boolean;
  confirm_checks?: number;
  error_message: string | null;
};

export type BaseEthJob = {
  id: string;
  ownerId: string;
  clientId: string;
  receiver: string;
  amount_text: string;
  status: BaseEthJobStatus;
  created_at: string;
  finished_at: string | null;
  items: BaseEthItem[];
};

type BaseEthStore = {
  jobs: Map<string, BaseEthJob>;
  runningJobs: Set<string>;
};

declare global {
  var __baseEthStore: BaseEthStore | undefined;
  var __baseEthShutdownHooked: boolean | undefined;
}

const providerPool = new Map<string, JsonRpcProvider>();
const feeQuoteCache = new Map<
  string,
  { fetchedAt: number; quote: { maxFeePerGas: bigint; maxPriorityFeePerGas: bigint; gasLimit: bigint; l1Fee: bigint } }
>();
let persistTimer: ReturnType<typeof setTimeout> | null = null;

function withTimeout<T>(p: Promise<T>, ms: number, label: string): Promise<T> {
  let t: ReturnType<typeof setTimeout> | undefined;
  return Promise.race([
    p,
    new Promise<never>((_, rej) => {
      t = setTimeout(() => rej(new Error(`${label} timeout`)), ms);
    }),
  ]).finally(() => clearTimeout(t));
}

function getProvider(endpoint: string): JsonRpcProvider {
  let existing = providerPool.get(endpoint);
  if (!existing) {
    const req = new FetchRequest(endpoint);
    req.timeout = RPC_TIMEOUT_MS;
    req.retryFunc = async () => false; // Never let ethers silently retry 429s; we rotate nodes directly.
    existing = new JsonRpcProvider(req, BASE_ETH_CHAIN_ID, {
      staticNetwork: true,
      batchMaxCount: 1,
    });
    providerPool.set(endpoint, existing);
  }
  return existing;
}

async function anyNode<T>(salt: number, fn: (node: JsonRpcProvider) => Promise<T>): Promise<T> {
  let lastErr: unknown;
  for (const endpoint of baseEthNodeOrder(salt)) {
    try {
      return await withTimeout(fn(getProvider(endpoint)), RPC_TIMEOUT_MS, endpoint);
    } catch (e) {
      lastErr = e;
      if (baseEthDefiniteError(e)) throw e;
    }
  }
  throw lastErr ?? new Error("All Base RPC nodes unavailable");
}

async function quoteBaseEthFee(
  receiver: string,
  amountWei: bigint,
  salt: number,
): Promise<{ maxFeePerGas: bigint; maxPriorityFeePerGas: bigint; gasLimit: bigint; l1Fee: bigint }> {
  const key = `${receiver.toLowerCase()}:${amountWei.toString()}`;
  const cached = feeQuoteCache.get(key);
  if (cached && Date.now() - cached.fetchedAt < 10_000) return cached.quote;

  const [block, tip, estimate] = await Promise.all([
    anyNode(salt, (node) => node.getBlock("latest")),
    anyNode(salt, async (node) => BigInt(await node.send("eth_maxPriorityFeePerGas", []))),
    anyNode(salt + 1, (node) => node.estimateGas({ to: receiver, data: "0x" })),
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
    data: "0x",
  }).unsignedSerialized;
  const l1Fee: bigint = await anyNode(salt + 2, (node) =>
    new Contract(L1_ORACLE, L1_ORACLE_ABI, node).getFunction("getL1Fee")(sample),
  );
  const quote = {
    maxFeePerGas: fee.maxFeePerGas,
    maxPriorityFeePerGas: fee.maxPriorityFeePerGas,
    gasLimit,
    l1Fee,
  };
  feeQuoteCache.set(key, { fetchedAt: Date.now(), quote });
  return quote;
}

function appendSignedJournal(
  jobId: string,
  itemId: string,
  txHash: string,
  signedTx: string,
  nonce: number,
) {
  try {
    fs.mkdirSync(path.dirname(JOURNAL_FILE), { recursive: true });
    const line =
      JSON.stringify({ jobId, itemId, tx_hash: txHash, signed_tx: signedTx, nonce }) + "\n";
    fs.appendFileSync(JOURNAL_FILE, line, { mode: 0o600 });
  } catch {
    // Ignore journal errors in restricted environments.
  }
}

function pruneJobs(map: Map<string, BaseEthJob>): BaseEthJob[] {
  const all = Array.from(map.values());
  const active = all.filter((j) => ["uploading", "running", "stopping"].includes(j.status));
  const done = all
    .filter((j) => !["uploading", "running", "stopping"].includes(j.status))
    .sort((a, b) => (b.finished_at || b.created_at).localeCompare(a.finished_at || a.created_at))
    .slice(0, MAX_DONE_JOBS);
  return [...active, ...done];
}

function writeSnapshot() {
  try {
    const store = globalThis.__baseEthStore;
    if (!store) return;
    const payload = { jobs: pruneJobs(store.jobs) };
    fs.mkdirSync(path.dirname(STATE_FILE), { recursive: true });
    const tmp = `${STATE_FILE}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(payload), { mode: 0o600 });
    fs.renameSync(tmp, STATE_FILE);
    try {
      if (fs.existsSync(JOURNAL_FILE)) fs.unlinkSync(JOURNAL_FILE);
    } catch {
      // Ignore cleanup errors.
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
  }, 2500);
  persistTimer.unref?.();
}

function hookShutdown() {
  if (globalThis.__baseEthShutdownHooked) return;
  if (typeof process === "undefined" || typeof process.once !== "function") return;
  globalThis.__baseEthShutdownHooked = true;
  const flush = () => {
    if (globalThis.__baseEthStore) flushNow();
  };
  process.once("SIGTERM", flush);
  process.once("SIGINT", flush);
  process.once("beforeExit", flush);
}

function hydrate(store: BaseEthStore): string[] {
  const resumeIds: string[] = [];
  try {
    if (!fs.existsSync(STATE_FILE)) return resumeIds;
    const raw = JSON.parse(fs.readFileSync(STATE_FILE, "utf8")) as { jobs?: BaseEthJob[] };
    for (const job of raw.jobs ?? []) {
      if (!job?.id || !job?.ownerId || !Array.isArray(job.items)) continue;
      for (const it of job.items) {
        if (it.status === "processing" && !it.tx_hash) it.status = "pending";
      }
      store.jobs.set(job.id, job);
      if (job.status === "running" || job.status === "stopping") resumeIds.push(job.id);
    }
    if (fs.existsSync(JOURNAL_FILE)) {
      const lines = fs.readFileSync(JOURNAL_FILE, "utf8").split(/\r?\n/);
      for (const line of lines) {
        if (!line.trim()) continue;
        try {
          const entry = JSON.parse(line) as {
            jobId?: string;
            itemId?: string;
            tx_hash?: string;
            signed_tx?: string;
            nonce?: number;
          };
          if (!entry.jobId || !entry.itemId || !entry.tx_hash) continue;
          const job = store.jobs.get(entry.jobId);
          const item = job?.items.find((it) => it.id === entry.itemId);
          if (item && !item.tx_hash) {
            item.tx_hash = entry.tx_hash;
            item.signed_tx = entry.signed_tx ?? null;
            item.nonce = typeof entry.nonce === "number" ? entry.nonce : null;
            if (item.status === "pending" || item.status === "processing") item.status = "confirming";
          }
        } catch {
          // Skip malformed journal line.
        }
      }
    }
  } catch {
    // Ignore corrupt snapshot.
  }
  return resumeIds;
}

function getStore(): BaseEthStore {
  hookShutdown();
  if (!globalThis.__baseEthStore) {
    const store: BaseEthStore = {
      jobs: new Map(),
      runningJobs: new Set(),
    };
    globalThis.__baseEthStore = store;
    const resumeIds = hydrate(store);
    if (resumeIds.length > 0) {
      const t = setTimeout(() => {
        for (const id of resumeIds) void runBaseEthJob(id);
      }, 1500);
      t.unref?.();
    }
  }
  return globalThis.__baseEthStore;
}

export function ensureBaseEthBootstrapped(): boolean {
  try {
    if (!fs.existsSync(STATE_FILE)) return false;
    getStore();
    return true;
  } catch {
    return false;
  }
}

async function settleSignedBaseTx(
  txHash: string,
  signedTx: string | null,
  from: string,
  receiver: string,
  amountWei: bigint,
  nonce: number | null,
): Promise<{ state: "success" | "reverted" | "pending" | "superseded"; known: boolean }> {
  let known = false;
  let confirmedNonce = 0;

  const checks = await Promise.allSettled(
    BASE_ETH_RPCS.map(async (url) => {
      const node = getProvider(url);
      const receipt = await withTimeout(node.getTransactionReceipt(txHash), 6_000, "receipt");
      if (receipt) {
        const tx = await withTimeout(node.getTransaction(txHash), 5_000, "tx").catch(() => null);
        return { receipt, tx, txFound: true, latestNonce: 0 };
      }
      const [tx, latestNonce] = await Promise.all([
        withTimeout(node.getTransaction(txHash), 5_000, "tx").catch(() => null),
        withTimeout(node.getTransactionCount(from, "latest"), 5_000, "nonce").catch(() => 0),
      ]);
      return { receipt: null, tx, txFound: Boolean(tx), latestNonce };
    }),
  );

  for (const res of checks) {
    if (res.status !== "fulfilled") continue;
    const val = res.value;
    if (val.receipt) {
      if (val.tx) {
        const ok = baseEthTransferProven(
          {
            from: val.tx.from,
            to: val.tx.to,
            value: val.tx.value,
            chainId: val.tx.chainId,
            data: val.tx.data,
          },
          from,
          receiver,
          amountWei,
          val.receipt.status,
        );
        return { state: ok ? "success" : "reverted", known: true };
      }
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
      BASE_ETH_RPCS.map((url) =>
        withTimeout(getProvider(url).broadcastTransaction(signedTx), 6_000, "rebroadcast"),
      ),
    );
    if (rebroadcasts.some((r) => r.status === "fulfilled")) known = true;
  }
  return { state: "pending", known };
}

async function waitForReceiptFast(
  txHash: string,
  salt: number,
  timeoutMs = RECEIPT_TIMEOUT_MS,
): Promise<{ status: number | null } | null> {
  const deadline = Date.now() + timeoutMs;
  const delays = [1000, 1200, 1500, 1500, 1800, 2000];
  let i = 0;
  while (Date.now() < deadline) {
    await new Promise((r) => setTimeout(r, delays[Math.min(i++, delays.length - 1)]!));
    try {
      const receipt = await anyNode(salt + i, (node) => node.getTransactionReceipt(txHash));
      if (receipt) return receipt;
    } catch {
      // Keep polling until deadline.
    }
  }
  return null;
}

async function runBaseEthJob(jobId: string) {
  const store = getStore();
  if (store.runningJobs.has(jobId)) return;
  const job = store.jobs.get(jobId);
  if (!job || (job.status !== "running" && job.status !== "stopping")) return;
  store.runningJobs.add(jobId);

  try {
    const amountWei = BigInt(job.amount_text);
    const minIntervalMs = Math.ceil(60_000 / BASE_ETH_PER_MINUTE); // ~480ms per new wallet (125/min cap)
    let nextSendAt = Date.now();
    let idx = 0;

    const claimNewWalletSlot = async () => {
      const now = Date.now();
      const target = Math.max(now, nextSendAt);
      nextSendAt = target + minIntervalMs;
      const wait = target - now;
      if (wait > 0) await new Promise((r) => setTimeout(r, wait));
    };

    const worker = async (lane: number) => {
      while (true) {
        const i = idx++;
        if (i >= job.items.length) break;
        const item = job.items[i]!;
        if (item.status === "success" || item.status === "failed" || item.status === "cancelled") {
          continue;
        }
        if (job.status === "stopping" && !item.signed_tx && !item.tx_hash) {
          item.status = "cancelled";
          item.encrypted_key = "";
          item.error_message = "থামানো হয়েছে";
          schedulePersist();
          continue;
        }

        // Recover already-signed transaction first so we never send twice.
        if (item.tx_hash) {
          const settled = await settleSignedBaseTx(
            item.tx_hash,
            item.signed_tx,
            item.wallet_address,
            job.receiver,
            amountWei,
            item.nonce,
          );
          if (settled.state === "success") {
            item.status = "success";
            item.encrypted_key = "";
            item.error_message = null;
          } else if (settled.state === "reverted" || settled.state === "superseded") {
            item.status = "failed";
            item.encrypted_key = "";
            item.error_message =
              settled.state === "superseded" ? "ননস আগেই ব্যবহৃত হয়েছে" : "লেনদেন ব্যর্থ (reverted)";
          } else {
            const checks = (item.confirm_checks ?? 0) + 1;
            item.confirm_checks = checks;
            const limit = settled.known ? MAX_KNOWN_CONFIRM_CHECKS : MAX_CONFIRM_CHECKS;
            if (checks >= limit) {
              item.status = "failed";
              item.encrypted_key = "";
              item.error_message = settled.known
                ? "কনফার্ম হতে বেশি সময় লাগছে"
                : "লেনদেন নেটওয়ার্কে পাওয়া যায়নি";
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
            anyNode(salt + 1, (node) => node.getTransactionCount(wallet.address, "pending")),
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
            data: "0x",
          });
          const txHash = keccak256(signedTx);

          // Persist signed tx journal BEFORE broadcast so restart never pays twice.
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
            const check = await settleSignedBaseTx(
              item.tx_hash,
              null,
              item.wallet_address,
              job.receiver,
              amountWei,
              item.nonce,
            );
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

    await Promise.all(
      Array.from({ length: Math.min(WORKER_CONCURRENCY, Math.max(1, job.items.length)) }, (_, k) =>
        worker(k),
      ),
    );

    // One end-of-batch retry for failed, never-signed wallets (while not stopping).
    if (job.status === "running") {
      let requeued = false;
      for (const it of job.items) {
        if (it.status === "failed" && !it.tx_hash && !it.end_retried && it.encrypted_key) {
          it.status = "pending";
          it.end_retried = true;
          it.error_message = null;
          requeued = true;
        }
      }
      if (requeued) {
        schedulePersist();
        const t = setTimeout(() => void runBaseEthJob(jobId), 3_000);
        t.unref?.();
        return;
      }
    }

    const hasPending = job.items.some((it) => it.status === "pending" || it.status === "processing");
    const hasConfirming = job.items.some((it) => it.status === "confirming");
    let shouldContinue = false;
    if (job.status === "stopping" && !hasConfirming) {
      job.status = "stopped";
      job.finished_at = new Date().toISOString();
      for (const it of job.items) {
        if (it.status !== "confirming") it.encrypted_key = "";
      }
    } else if (!hasPending && !hasConfirming) {
      job.status = "completed";
      job.finished_at = new Date().toISOString();
      for (const it of job.items) it.encrypted_key = "";
    } else {
      shouldContinue = true;
    }
    schedulePersist();
    if (shouldContinue) {
      const t = setTimeout(() => void runBaseEthJob(jobId), 5_000);
      t.unref?.();
    }
  } finally {
    store.runningJobs.delete(jobId);
  }
}

export function createBaseEthJob(ownerId: string, clientId: string, receiver: string, amount: string) {
  const store = getStore();
  const dest = baseEthReceiver(receiver);
  const amountWei = baseEthAmount(amount);
  const existing = Array.from(store.jobs.values()).find(
    (j) => j.ownerId === ownerId && j.clientId === clientId,
  );
  if (existing) return { id: existing.id };
  const active = Array.from(store.jobs.values()).find(
    (j) => j.ownerId === ownerId && ["uploading", "running", "stopping"].includes(j.status),
  );
  if (active) throw new Error("আগের একটি Base ETH ব্যাচ এখনো চলছে");
  const job: BaseEthJob = {
    id: randomUUID(),
    ownerId,
    clientId: clientId.slice(0, 80),
    receiver: dest,
    amount_text: amountWei.toString(),
    status: "uploading",
    created_at: new Date().toISOString(),
    finished_at: null,
    items: [],
  };
  store.jobs.set(job.id, job);
  flushNow();
  return { id: job.id };
}

export function uploadBaseEthChunk(ownerId: string, jobId: string, keys: string[]) {
  const store = getStore();
  const job = store.jobs.get(jobId);
  if (!job || job.ownerId !== ownerId) throw new Error("ব্যাচ পাওয়া যায়নি");
  if (job.status !== "uploading") throw new Error("এই ব্যাচে আর কী যোগ করা যাবে না");
  const seen = new Set(job.items.map((it) => it.wallet_address.toLowerCase()));
  let added = 0;
  for (const raw of keys.slice(0, Math.max(BASE_ETH_UPLOAD_CHUNK, 500))) {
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
        error_message: null,
      });
      added += 1;
    } catch {
      // Skip invalid key.
    }
  }
  schedulePersist();
  return { ok: true, added, total: job.items.length };
}

export function startBaseEthJob(ownerId: string, jobId: string) {
  const store = getStore();
  const job = store.jobs.get(jobId);
  if (!job || job.ownerId !== ownerId) throw new Error("ব্যাচ পাওয়া যায়নি");
  if (job.status === "uploading") {
    if (job.items.length === 0) throw new Error("কোনো সঠিক প্রাইভেট কী নেই");
    job.status = "running";
    flushNow();
    void runBaseEthJob(job.id);
  }
  return { ok: true, status: job.status };
}

export function stopBaseEthJob(ownerId: string, jobId: string) {
  const store = getStore();
  const job = store.jobs.get(jobId);
  if (!job || job.ownerId !== ownerId) throw new Error("ব্যাচ পাওয়া যায়নি");
  if (job.status === "uploading" || job.status === "running") {
    job.status = "stopping";
    for (const it of job.items) {
      if (it.status === "pending" && !it.tx_hash) {
        it.status = "cancelled";
        it.encrypted_key = "";
        it.error_message = "থামানো হয়েছে";
      }
    }
    const hasConfirming = job.items.some((it) => it.status === "confirming");
    if (!hasConfirming) {
      job.status = "stopped";
      job.finished_at = new Date().toISOString();
    }
    flushNow();
  }
  return { ok: true, status: job.status };
}

export function getBaseEthStatus(ownerId: string, jobId?: string | null, page = 0) {
  const store = getStore();
  const ownJobs = Array.from(store.jobs.values())
    .filter((j) => j.ownerId === ownerId)
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
  const selected = jobId
    ? ownJobs.find((j) => j.id === jobId) ?? null
    : ownJobs[0] ?? null;

  const jobs = ownJobs.map((j) => ({
    id: j.id,
    status: j.status,
    created_at: j.created_at,
    total: j.items.length,
  }));

  if (!selected) {
    return { job: null, jobs, summary: null, collected: "0", items: [] };
  }

  let success = 0;
  let failed = 0;
  let pending = 0;
  let cancelled = 0;
  for (const it of selected.items) {
    if (it.status === "success") success += 1;
    else if (it.status === "failed") failed += 1;
    else if (it.status === "cancelled") cancelled += 1;
    else pending += 1;
  }

  const safePage = Math.max(0, Math.floor(Number(page) || 0));
  const start = safePage * PAGE_SIZE;
  const items = selected.items.slice(start, start + PAGE_SIZE).map((it) => ({
    id: it.id,
    wallet_address: it.wallet_address,
    status: it.status,
    tx_hash: it.tx_hash,
    error_message: it.error_message,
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
      finished_at: selected.finished_at,
    },
    jobs,
    summary: {
      total: selected.items.length,
      success,
      failed,
      pending,
      cancelled,
    },
    collected: formatEther(collectedWei),
    items,
  };
}
