import fs from "node:fs";
import path from "node:path";
import { Contract, Interface, JsonRpcProvider, Wallet, formatEther, formatUnits, getAddress } from "ethers";
import { GD_NETWORKS, resolveNetwork, type GDNetwork } from "../../../supabase/functions/_shared/gdNetworks";
import { CLAIM_EVIDENCE_ABI, receivedGd, verifyPriorClaim } from "../../../supabase/functions/_shared/claimEvidence";
import { isTransientRpcError, shouldRequeueClaim } from "../../../supabase/functions/_shared/claimRetry";
import { decryptOwnerSecret, encryptOwnerSecret } from "../gas-loader/crypto.server";

export type ClaimJobStatus = "pending" | "running" | "completed";
export type ClaimWalletStatus =
  | "pending"
  | "claiming"
  | "success"
  | "already_claimed"
  | "failed"
  | "failed_gas"
  | "failed_kyc"
  | "needs_gas"
  | "waiting_gas";

export type ClaimWalletRow = {
  wallet_address: string;
  private_key: string | null;
  status: ClaimWalletStatus;
  tx_hash: string | null;
  error_message: string | null;
  gas_requests: number;
  attempts: number;
  processed_at: string | null;
};

type ClaimJobInternal = {
  id: string;
  ownerId: string;
  clientBatchId: string;
  batch_name: string;
  network: GDNetwork;
  status: ClaimJobStatus;
  gas_phase: "none";
  uploading: boolean;
  total: number;
  done: number;
  failed: number;
  needs_gas: number;
  created_at: string;
  finished_at: string | null;
  wallets: ClaimWalletRow[];
  seen: Set<string>;
};

const STATE_FILE = path.resolve(process.cwd(), ".data", "gd-claim-state.json");
const MAX_PERSISTED_COMPLETED = 10;
let persistTimer: ReturnType<typeof setTimeout> | null = null;

type PersistedWallet = Omit<ClaimWalletRow, "private_key"> & {
  encrypted_key?: string | null;
};

type PersistedJob = Omit<ClaimJobInternal, "wallets" | "seen"> & {
  wallets: PersistedWallet[];
};

type ClaimStore = {
  jobs: Map<string, ClaimJobInternal>;
  clientBatchToJob: Map<string, string>;
  runningJobs: Set<string>;
};

declare global {
  var __gdClaimStore: ClaimStore | undefined;
  var __gdClaimShutdownHooked: boolean | undefined;
}

function writeClaimSnapshot() {
  try {
    const store = globalThis.__gdClaimStore;
    if (!store) return;
    const all = Array.from(store.jobs.values());
    const active = all.filter((j) => j.status !== "completed" || j.uploading);
    const completed = all
      .filter((j) => j.status === "completed" && !j.uploading)
      .sort((a, b) => (b.finished_at || b.created_at).localeCompare(a.finished_at || a.created_at))
      .slice(0, MAX_PERSISTED_COMPLETED);
    const kept = [...active, ...completed];

    const payload: { jobs: PersistedJob[] } = {
      jobs: kept.map((job) => ({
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
          let encrypted_key: string | null = null;
          if (w.private_key && w.status !== "success") {
            try {
              encrypted_key = encryptOwnerSecret(job.ownerId, w.private_key);
            } catch {
              encrypted_key = null;
            }
          }
          const { private_key: _pk, ...safe } = w;
          return { ...safe, encrypted_key };
        }),
      })),
    };
    fs.mkdirSync(path.dirname(STATE_FILE), { recursive: true });
    const tmp = `${STATE_FILE}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(payload), { mode: 0o600 });
    fs.renameSync(tmp, STATE_FILE);
  } catch {
    // Ignore persistence errors in restricted environments.
  }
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

function hydrateClaimStore(store: ClaimStore): string[] {
  const toResume: string[] = [];
  try {
    if (!fs.existsSync(STATE_FILE)) return toResume;
    const raw = JSON.parse(fs.readFileSync(STATE_FILE, "utf8")) as { jobs?: PersistedJob[] };
    if (!Array.isArray(raw.jobs)) return toResume;
    for (const pj of raw.jobs) {
      if (!pj?.id || !pj?.ownerId || !Array.isArray(pj.wallets)) continue;
      const seen = new Set<string>();
      const wallets: ClaimWalletRow[] = pj.wallets.map((pw) => {
        const lower = pw.wallet_address.toLowerCase();
        seen.add(lower);
        let pk: string | null = null;
        if (pw.encrypted_key && pw.status !== "success") {
          pk = decryptOwnerSecret(pj.ownerId, pw.encrypted_key);
        }
        return {
          wallet_address: pw.wallet_address,
          private_key: pk,
          status: pw.status === "claiming" ? "pending" : pw.status,
          tx_hash: pw.tx_hash ?? null,
          error_message: pw.error_message ?? null,
          gas_requests: pw.gas_requests ?? 0,
          attempts: pw.attempts ?? 0,
          processed_at: pw.processed_at ?? null,
        };
      });
      const job: ClaimJobInternal = {
        ...pj,
        wallets,
        seen,
      };
      store.jobs.set(job.id, job);
      store.clientBatchToJob.set(`${job.ownerId}:${job.clientBatchId}`, job.id);
      if (!job.uploading && job.wallets.some((w) => w.status === "pending" && w.private_key)) {
        job.status = "running";
        toResume.push(job.id);
      }
    }
  } catch {
    // Ignore corrupt snapshot.
  }
  return toResume;
}

function hookClaimShutdownFlush() {
  if (globalThis.__gdClaimShutdownHooked) return;
  if (typeof process === "undefined" || typeof process.once !== "function") return;
  globalThis.__gdClaimShutdownHooked = true;
  const flush = () => {
    if (globalThis.__gdClaimStore) flushClaimPersistNow();
  };
  process.once("SIGTERM", flush);
  process.once("SIGINT", flush);
  process.once("beforeExit", flush);
}

function getClaimStore(): ClaimStore {
  hookClaimShutdownFlush();
  if (!globalThis.__gdClaimStore) {
    const store: ClaimStore = {
      jobs: new Map(),
      clientBatchToJob: new Map(),
      runningJobs: new Set(),
    };
    globalThis.__gdClaimStore = store;
    const toResume = hydrateClaimStore(store);
    if (toResume.length > 0) {
      const t = setTimeout(() => {
        for (const id of toResume) void runJob(id);
      }, 1500);
      t.unref?.();
    }
  }
  return globalThis.__gdClaimStore;
}

export function ensureClaimWorkerBootstrapped(): boolean {
  try {
    if (!fs.existsSync(STATE_FILE)) return false;
    getClaimStore();
    return true;
  } catch {
    return false;
  }
}

const UBI_ABI = [
  ...CLAIM_EVIDENCE_ABI,
  "function claim() returns (uint256)",
  "function checkEntitlement(address member) view returns (uint256)",
  "function checkEntitlement() view returns (uint256)",
];
const IDENTITY_ABI = ["function isWhitelisted(address account) view returns (bool)"];

const MULTICALL3_ADDRESS = "0xcA11bde05977b3631167028862bE2a173976CA11";
const MULTICALL3_ABI = [
  "function tryAggregate(bool requireSuccess, tuple(address target, bytes callData)[] calls) returns (tuple(bool success, bytes returnData)[])",
];
const identityIface = new Interface(["function isWhitelisted(address account) view returns (bool)"]);
const erc20Iface = new Interface(["function balanceOf(address) view returns (uint256)"]);
const ubiIface = new Interface(["function checkEntitlement(address member) view returns (uint256)"]);

const CONCURRENCY = 24;
const READ_TIMEOUT_MS = 10_000;
const SEND_TIMEOUT_MS = 15_000;
const RECEIPT_TIMEOUT_MS = 30_000;
const MAX_JOBS = 100;

const providerPools: Partial<Record<GDNetwork, JsonRpcProvider[]>> = {};
let rpcCursor = 0;

function providerFor(net: GDNetwork): JsonRpcProvider {
  let pool = providerPools[net];
  if (!pool) {
    const cfg = GD_NETWORKS[net];
    const urls = cfg.rpcs?.length ? cfg.rpcs : [cfg.rpc];
    pool = urls.map((u) => new JsonRpcProvider(u, cfg.chainId, { staticNetwork: true, batchMaxCount: 1 }));
    providerPools[net] = pool;
  }
  return pool[rpcCursor++ % pool.length]!;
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

function classifyError(err: unknown): "gas" | "kyc" | "already" | "other" {
  const e = err as { message?: string; shortMessage?: string; reason?: string; code?: string };
  const raw = (e?.message || e?.shortMessage || e?.reason || String(err) || "").toLowerCase();
  if (
    raw.includes("no entitlement") ||
    raw.includes("already claimed") ||
    raw.includes("alreadyclaim") ||
    raw.includes("claim no-op")
  ) {
    return "already";
  }
  if (
    raw.includes("insufficient funds") ||
    raw.includes("insufficient balance") ||
    raw.includes("gas required exceeds") ||
    e?.code === "INSUFFICIENT_FUNDS"
  ) {
    return "gas";
  }
  if (
    raw.includes("not whitelisted") ||
    raw.includes("whitelist") ||
    raw.includes("identity") ||
    raw.includes("not verified")
  ) {
    return "kyc";
  }
  return "other";
}

function formatGasNeed(wei: bigint): string {
  return Number(formatEther(wei)).toFixed(6).replace(/0+$/, "").replace(/\.$/, "");
}

function recomputeCounts(job: ClaimJobInternal) {
  let done = 0;
  let failed = 0;
  let needsGas = 0;
  let pending = 0;
  for (const w of job.wallets) {
    if (w.status === "success") done++;
    else if (w.status === "pending" || w.status === "claiming") pending++;
    else {
      failed++;
      if (w.status === "failed_gas" || w.status === "needs_gas" || w.status === "waiting_gas") {
        needsGas++;
      }
    }
  }
  job.total = job.wallets.length;
  job.done = done;
  job.failed = failed;
  job.needs_gas = needsGas;
  if (!job.uploading && pending === 0) {
    job.status = "completed";
    if (!job.finished_at) job.finished_at = new Date().toISOString();
  }
}

async function readEntitlement(ubi: Contract, address: string): Promise<{ amount?: bigint; error?: unknown }> {
  try {
    const value = await (ubi as unknown as Record<string, { staticCall: (a: string) => Promise<bigint> }>)[
      "checkEntitlement(address)"
    ]!.staticCall(address);
    return { amount: BigInt(value) };
  } catch (firstError) {
    try {
      const value = await (ubi as unknown as Record<string, { staticCall: () => Promise<bigint> }>)[
        "checkEntitlement()"
      ]!.staticCall();
      return { amount: BigInt(value) };
    } catch {
      return { error: firstError };
    }
  }
}

export async function claimSingleWalletOnChain(
  net: GDNetwork,
  walletAddress: string,
  privateKey: string,
  priorTxHash?: string | null,
): Promise<{ status: "success" | "failed_gas" | "failed_kyc" | "already_claimed" | "failed"; txHash?: string; error?: string }> {
  return claimOnce(net, {
    wallet_address: walletAddress,
    private_key: privateKey,
    status: "claiming",
    tx_hash: priorTxHash ?? null,
    error_message: null,
    gas_requests: 0,
    attempts: 0,
    processed_at: null,
  });
}

async function claimOnce(
  net: GDNetwork,
  row: ClaimWalletRow,
): Promise<{ status: "success" | "failed_gas" | "failed_kyc" | "already_claimed" | "failed"; txHash?: string; error?: string }> {
  if (!row.private_key) return { status: "failed", error: "missing key" };
  try {
    const cfg = GD_NETWORKS[net];
    const provider = providerFor(net);
    const signer = new Wallet(row.private_key, provider);
    const ubi = new Contract(cfg.ubiSchemeAddress, UBI_ABI, signer);
    const identity = new Contract(cfg.identityAddress, IDENTITY_ABI, provider);
    const addr = row.wallet_address.toLowerCase();

    if (row.tx_hash) {
      try {
        const prior = await withTimeout(provider.getTransactionReceipt(row.tx_hash), READ_TIMEOUT_MS, "receipt read");
        if (prior && prior.status === 1 && receivedGd([...(prior.logs || [])], addr, cfg.gdTokenAddress)) {
          return { status: "success", txHash: row.tx_hash };
        }
      } catch {
        // continue to normal attempt
      }
    }

    const [whitelistedRes, entitlement] = await Promise.allSettled([
      withTimeout(identity.isWhitelisted(addr), READ_TIMEOUT_MS, "whitelist read"),
      withTimeout(readEntitlement(ubi, addr), READ_TIMEOUT_MS, "entitlement read"),
    ]);

    if (whitelistedRes.status === "fulfilled" && whitelistedRes.value === false) {
      return { status: "failed_kyc", error: "not whitelisted — transaction skipped" };
    }

    if (entitlement.status === "fulfilled") {
      const ent = entitlement.value;
      if (typeof ent.amount === "bigint" && ent.amount === 0n) {
        return { status: "already_claimed", error: "Already claimed in current on-chain period" };
      }
      if (ent.error) {
        const cls = classifyError(ent.error);
        const msg = String(
          (ent.error as { shortMessage?: string; reason?: string; message?: string })?.shortMessage ||
            (ent.error as { reason?: string })?.reason ||
            (ent.error as { message?: string })?.message ||
            "entitlement check failed",
        ).slice(0, 240);
        if (cls === "gas") return { status: "failed_gas", error: msg };
        if (cls === "kyc") return { status: "failed_kyc", error: msg };
      }
    }

    const [feeDataRes, estimatedGasRes, balanceRes] = await Promise.allSettled([
      withTimeout(provider.getFeeData(), READ_TIMEOUT_MS, "fee read"),
      withTimeout(
        (ubi as unknown as { claim: { estimateGas: () => Promise<bigint> } }).claim.estimateGas(),
        READ_TIMEOUT_MS,
        "gas estimate",
      ),
      withTimeout(provider.getBalance(addr), READ_TIMEOUT_MS, "balance read"),
    ]);

    let tx: { hash: string; wait: (conf: number, timeout: number) => Promise<{ status: number | null; logs?: readonly unknown[] } | null> };
    try {
      if (estimatedGasRes.status === "rejected") throw estimatedGasRes.reason;
      if (feeDataRes.status === "rejected") throw feeDataRes.reason;
      const feeData = feeDataRes.value;
      const estimatedGas = BigInt(estimatedGasRes.value);
      const gasUnitPrice = feeData.gasPrice ?? feeData.maxFeePerGas;
      let gasLimit = (estimatedGas * 120n) / 100n;
      if (gasUnitPrice && balanceRes.status === "fulfilled") {
        const balance = balanceRes.value;
        if (balance < gasLimit * gasUnitPrice) gasLimit = (estimatedGas * 105n) / 100n;
        const required = gasLimit * gasUnitPrice;
        if (balance < required) {
          return {
            status: "failed_gas",
            error: `insufficient ${cfg.label === "XDC" ? "XDC" : cfg.label === "Fuse" ? "FUSE" : "CELO"} for gas: has ${formatGasNeed(balance)}, needs about ${formatGasNeed(required)}`,
          };
        }
      }

      tx = await withTimeout(
        (ubi as unknown as { claim: (opts: Record<string, unknown>) => Promise<typeof tx> }).claim({
          gasLimit,
          ...(feeData.gasPrice ? { gasPrice: feeData.gasPrice } : {}),
        }),
        SEND_TIMEOUT_MS,
        "claim send",
      );
    } catch (e: unknown) {
      const cls = classifyError(e);
      const errObj = e as { shortMessage?: string; reason?: string; message?: string };
      const msg = (errObj?.shortMessage || errObj?.reason || errObj?.message || "claim revert").slice(0, 240);
      if (cls === "gas") return { status: "failed_gas", error: msg };
      if (cls === "kyc") return { status: "failed_kyc", error: msg };
      if (cls === "already" && (await verifyPriorClaim(ubi, provider, addr))) {
        return { status: "already_claimed", error: "Verified claim in current on-chain period" };
      }
      return { status: "failed", error: msg };
    }

    const classifyReceipt = (receipt: { status: number | null; logs?: readonly unknown[] } | null) => {
      if (receipt && receipt.status === 1) {
        if (receivedGd([...(receipt.logs || [])], addr, cfg.gdTokenAddress)) {
          return { status: "success" as const, txHash: tx.hash };
        }
        return { status: "failed" as const, txHash: tx.hash, error: "Claim unconfirmed: no verified G$ transfer received" };
      }
      return { status: "failed" as const, txHash: tx.hash, error: "tx reverted" };
    };

    try {
      const receipt = await tx.wait(1, RECEIPT_TIMEOUT_MS);
      return classifyReceipt(receipt);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e);
      if (/timeout/i.test(msg) && tx?.hash) {
        for (let i = 0; i < 4; i++) {
          await new Promise((r) => setTimeout(r, 3000));
          try {
            const r = await withTimeout(providerFor(net).getTransactionReceipt(tx.hash), READ_TIMEOUT_MS, "receipt read");
            if (r) return classifyReceipt(r);
          } catch {
            // retry
          }
        }
        return { status: "failed", txHash: tx.hash, error: "receipt pending — tx may have succeeded, check explorer" };
      }
      return { status: "failed", txHash: tx?.hash, error: msg.slice(0, 240) };
    }
  } catch (e: unknown) {
    const cls = classifyError(e);
    const msg = (e instanceof Error ? e.message : String(e)).slice(0, 240);
    if (cls === "gas") return { status: "failed_gas", error: msg };
    if (cls === "kyc") return { status: "failed_kyc", error: msg };
    return { status: "failed", error: msg };
  }
}

async function runJob(jobId: string) {
  const { jobs, runningJobs } = getClaimStore();
  if (runningJobs.has(jobId)) return;
  const job = jobs.get(jobId);
  if (!job || job.uploading) return;
  runningJobs.add(jobId);
  job.status = "running";
  scheduleClaimPersist();

  const pickNext = (): ClaimWalletRow | null => {
    for (const w of job.wallets) {
      if (w.status === "pending") {
        w.status = "claiming";
        return w;
      }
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
          await new Promise((r) => setTimeout(r, 1000 * (i + 1)));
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
          w.processed_at = new Date().toISOString();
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

export function submitClaimChunk(input: {
  ownerId: string;
  privateKeys: string[];
  batchName?: string;
  network?: unknown;
  clientBatchId: string;
  final: boolean;
}): { job_id: string; total: number; status: ClaimJobStatus } {
  const { jobs, clientBatchToJob } = getClaimStore();
  const net = resolveNetwork(input.network).id;
  const scopeKey = `${input.ownerId}:${input.clientBatchId}`;
  let jobId = clientBatchToJob.get(scopeKey);
  let job = jobId ? jobs.get(jobId) : undefined;

  if (!job) {
    if (jobs.size >= MAX_JOBS) {
      for (const [oldId, oldJob] of jobs.entries()) {
        if (oldJob.status === "completed") {
          jobs.delete(oldId);
          clientBatchToJob.delete(`${oldJob.ownerId}:${oldJob.clientBatchId}`);
          if (jobs.size < MAX_JOBS) break;
        }
      }
    }
    jobId = crypto.randomUUID().replace(/-/g, "");
    job = {
      id: jobId,
      ownerId: input.ownerId,
      clientBatchId: input.clientBatchId,
      batch_name: (input.batchName || "").trim().slice(0, 80) || `Claim ${new Date().toLocaleDateString("bn-BD")}`,
      network: net,
      status: "pending",
      gas_phase: "none",
      uploading: !input.final,
      total: 0,
      done: 0,
      failed: 0,
      needs_gas: 0,
      created_at: new Date().toISOString(),
      finished_at: null,
      wallets: [],
      seen: new Set(),
    };
    jobs.set(jobId, job);
    clientBatchToJob.set(scopeKey, jobId);
  }

  for (const raw of input.privateKeys.slice(0, 2000)) {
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
        processed_at: null,
      });
    } catch {
      // skip invalid key
    }
  }

  job.total = job.wallets.length;
  if (input.final) {
    job.uploading = false;
    recomputeCounts(job);
    scheduleClaimPersist();
    if (job.status !== "completed") {
      void runJob(job.id);
    }
  } else {
    scheduleClaimPersist();
  }

  return { job_id: job.id, total: job.total, status: job.status };
}

export function getClaimJobStatus(ownerId: string, jobId: string, includeWallets = true) {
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
      finished_at: job.finished_at,
    },
    wallets: includeWallets
      ? job.wallets.map((w) => ({
          wallet_address: w.wallet_address,
          status: w.status,
          tx_hash: w.tx_hash,
          error_message: w.error_message,
          gas_requests: w.gas_requests,
          processed_at: w.processed_at,
          private_key: w.private_key,
        }))
      : [],
  };
}

export type WalletInfoMode = "full" | "kyc_only" | "balance_only";
export type WalletInfoResult = {
  address: string;
  whitelisted: boolean;
  balance: string;
  balanceWei: string;
  entitlement: string;
  canClaim: boolean;
};

async function readDirect(addresses: string[], mode: WalletInfoMode, net: GDNetwork): Promise<WalletInfoResult[]> {
  const cfg = GD_NETWORKS[net];
  const provider = providerFor(net);
  const identity = new Contract(cfg.identityAddress, ["function isWhitelisted(address) view returns (bool)"], provider);
  const token = new Contract(cfg.gdTokenAddress, ["function balanceOf(address) view returns (uint256)"], provider);
  const ubi = new Contract(cfg.ubiSchemeAddress, ["function checkEntitlement(address) view returns (uint256)"], provider);
  return Promise.all(
    addresses.map(async (a) => {
      let whitelisted = false;
      let balWei = 0n;
      let ent = 0n;
      try {
        if (mode === "kyc_only" || mode === "full") whitelisted = await identity.isWhitelisted(a);
      } catch {
        // noop
      }
      try {
        if (mode === "balance_only" || mode === "full") balWei = BigInt(await token.balanceOf(a));
      } catch {
        // noop
      }
      try {
        if (mode === "full") ent = BigInt(await ubi.checkEntitlement(a));
      } catch {
        // noop
      }
      return {
        address: a,
        whitelisted,
        balance: formatUnits(balWei, cfg.gdDecimals),
        balanceWei: String(balWei),
        entitlement: formatUnits(ent, cfg.gdDecimals),
        canClaim: whitelisted && ent > 0n,
      };
    }),
  );
}

export async function inspectWallets(rawAddresses: unknown[], mode: WalletInfoMode, network: unknown) {
  const seen = new Set<string>();
  const addresses: string[] = [];
  for (const a of rawAddresses.slice(0, 500)) {
    if (typeof a !== "string") continue;
    try {
      const checksum = getAddress(a.trim());
      const lower = checksum.toLowerCase();
      if (seen.has(lower)) continue;
      seen.add(lower);
      addresses.push(checksum);
    } catch {
      // skip invalid
    }
  }
  const cfg = resolveNetwork(network);
  const chunkSize = mode === "full" ? 60 : 180;
  const chunks: string[][] = [];
  for (let i = 0; i < addresses.length; i += chunkSize) chunks.push(addresses.slice(i, i + chunkSize));

  const inspectChunk = async (chunk: string[]): Promise<WalletInfoResult[]> => {
    const calls: { target: string; callData: string }[] = [];
    for (const addr of chunk) {
      if (mode === "kyc_only") {
        calls.push({ target: cfg.identityAddress, callData: identityIface.encodeFunctionData("isWhitelisted", [addr]) });
      } else if (mode === "balance_only") {
        calls.push({ target: cfg.gdTokenAddress, callData: erc20Iface.encodeFunctionData("balanceOf", [addr]) });
      } else {
        calls.push(
          { target: cfg.identityAddress, callData: identityIface.encodeFunctionData("isWhitelisted", [addr]) },
          { target: cfg.gdTokenAddress, callData: erc20Iface.encodeFunctionData("balanceOf", [addr]) },
          { target: cfg.ubiSchemeAddress, callData: ubiIface.encodeFunctionData("checkEntitlement", [addr]) },
        );
      }
    }
    try {
      const mc = new Contract(MULTICALL3_ADDRESS, MULTICALL3_ABI, providerFor(cfg.id));
      const returns = await withTimeout(mc.tryAggregate.staticCall(false, calls), READ_TIMEOUT_MS, "multicall");
      if (!Array.isArray(returns) || returns.length === 0) throw new Error("empty multicall");
      const stride = mode === "full" ? 3 : 1;
      return chunk.map((address, i) => {
        const base = i * stride;
        let whitelisted = false;
        let balWei = 0n;
        let ent = 0n;
        try {
          if (mode === "kyc_only" && returns[base]?.success) {
            whitelisted = Boolean(identityIface.decodeFunctionResult("isWhitelisted", returns[base].returnData)[0]);
          } else if (mode === "balance_only" && returns[base]?.success) {
            balWei = BigInt(erc20Iface.decodeFunctionResult("balanceOf", returns[base].returnData)[0]);
          } else if (mode === "full") {
            if (returns[base]?.success) {
              whitelisted = Boolean(identityIface.decodeFunctionResult("isWhitelisted", returns[base].returnData)[0]);
            }
            if (returns[base + 1]?.success) {
              balWei = BigInt(erc20Iface.decodeFunctionResult("balanceOf", returns[base + 1].returnData)[0]);
            }
            if (returns[base + 2]?.success) {
              ent = BigInt(ubiIface.decodeFunctionResult("checkEntitlement", returns[base + 2].returnData)[0]);
            }
          }
        } catch {
          // decode fallback
        }
        return {
          address,
          whitelisted,
          balance: formatUnits(balWei, cfg.gdDecimals),
          balanceWei: String(balWei),
          entitlement: formatUnits(ent, cfg.gdDecimals),
          canClaim: whitelisted && ent > 0n,
        };
      });
    } catch {
      return readDirect(chunk, mode, cfg.id);
    }
  };

  const results = (await Promise.all(chunks.map(inspectChunk))).flat();
  const now = new Date();
  const nextUtcMidnight = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1, 0, 0, 0),
  );
  return {
    checked_at: now.toISOString(),
    next_claim_window_at: nextUtcMidnight.toISOString(),
    results,
  };
}
