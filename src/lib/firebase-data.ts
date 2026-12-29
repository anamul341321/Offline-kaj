import type { User as FirebaseUser } from "firebase/auth";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  startAfter,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "@/lib/firebase";

export const USE_FIREBASE = true;

export type PublicSettings = {
  all_tools_enabled: boolean;
  notice_message: string;
};

export type FirestoreProfile = {
  id: string;
  display_name: string | null;
  email: string | null;
  avatar_url: string | null;
  wallet_address: string | null;
  auth_method: string;
};

export type FirestoreClaimBatch = {
  id: string;
  batch_name: string;
  total: number;
  done: number;
  failed: number;
  needs_gas: number;
  status: string;
  created_at: string;
  finished_at: string | null;
  failed_with_keys: number;
};

export type FirestoreGasJob = {
  id: string;
  batch_name: string;
  network: "celo" | "xdc" | "fuse" | "base";
  status: "pending" | "running" | "completed";
  total: number;
  done: number;
  failed: number;
  delay_ms: number;
  created_at: string;
  finished_at: string | null;
  duration_seconds: number | null;
};

export type FirestoreGasWallet = {
  wallet_address: string;
  status: "pending" | "processing" | "success" | "failed";
  tx_hash: string | null;
  error_message: string | null;
  processed_at: string | null;
  retried: boolean;
  encrypted_key?: string | null;
};

export async function fetchPublicSettings(): Promise<PublicSettings> {
  try {
    const snap = await getDoc(doc(db, "settings", "public"));
    if (!snap.exists()) {
      return { all_tools_enabled: true, notice_message: "" };
    }
    const data = snap.data();
    return {
      all_tools_enabled:
        typeof data.all_tools_enabled === "boolean" ? data.all_tools_enabled : true,
      notice_message: typeof data.notice_message === "string" ? data.notice_message.trim() : "",
    };
  } catch (error) {
    console.warn("Could not load public settings:", error instanceof Error ? error.message : error);
    return { all_tools_enabled: true, notice_message: "" };
  }
}

export async function ensureUserProfile(fbUser: FirebaseUser): Promise<FirestoreProfile | null> {
  const path = `profiles/${fbUser.uid}`;
  try {
    const ref = doc(db, "profiles", fbUser.uid);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const data = snap.data();
      return {
        id: fbUser.uid,
        display_name: typeof data.display_name === "string" ? data.display_name : null,
        email: typeof data.email === "string" ? data.email : fbUser.email,
        avatar_url: typeof data.avatar_url === "string" ? data.avatar_url : fbUser.photoURL,
        wallet_address: typeof data.wallet_address === "string" ? data.wallet_address : null,
        auth_method: typeof data.auth_method === "string" ? data.auth_method : "email",
      };
    }

    const displayName = fbUser.displayName?.slice(0, 120) || null;
    const email = fbUser.email?.slice(0, 254) || null;
    const avatarUrl = fbUser.photoURL?.slice(0, 500) || null;

    await setDoc(ref, {
      ownerId: fbUser.uid,
      display_name: displayName,
      email,
      avatar_url: avatarUrl,
      wallet_address: null,
      auth_method: "email",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    return {
      id: fbUser.uid,
      display_name: displayName,
      email,
      avatar_url: avatarUrl,
      wallet_address: null,
      auth_method: "email",
    };
  } catch (error) {
    console.warn("Profile sync skipped:", error instanceof Error ? error.message : error);
    return {
      id: fbUser.uid,
      display_name: fbUser.displayName ?? null,
      email: fbUser.email ?? null,
      avatar_url: fbUser.photoURL ?? null,
      wallet_address: null,
      auth_method: "email",
    };
  }
}

export async function loadUserProfile(uid: string): Promise<FirestoreProfile | null> {
  const path = `profiles/${uid}`;
  try {
    const snap = await getDoc(doc(db, "profiles", uid));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      id: uid,
      display_name: typeof data.display_name === "string" ? data.display_name : null,
      email: typeof data.email === "string" ? data.email : null,
      avatar_url: typeof data.avatar_url === "string" ? data.avatar_url : null,
      wallet_address: typeof data.wallet_address === "string" ? data.wallet_address : null,
      auth_method: typeof data.auth_method === "string" ? data.auth_method : "email",
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function listMyClaimBatches(uid: string): Promise<FirestoreClaimBatch[]> {
  const path = "gd_claim_batches";
  try {
    const q = query(collection(db, path), where("ownerId", "==", uid), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      const createdAt =
        typeof data.createdAt?.toDate === "function"
          ? data.createdAt.toDate().toISOString()
          : new Date().toISOString();
      return {
        id: d.id,
        batch_name: typeof data.batch_name === "string" ? data.batch_name : d.id,
        total: typeof data.total === "number" ? data.total : 0,
        done: typeof data.done === "number" ? data.done : 0,
        failed: typeof data.failed === "number" ? data.failed : 0,
        needs_gas: typeof data.needs_gas === "number" ? data.needs_gas : 0,
        status: typeof data.status === "string" ? data.status : "pending",
        created_at: createdAt,
        finished_at: null,
        failed_with_keys:
          typeof data.failed_with_keys === "number" ? data.failed_with_keys : 0,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveClaimBatchToFirestore(input: {
  ownerId: string;
  batchId: string;
  batchName: string;
  network: "celo" | "xdc" | "fuse";
  total: number;
}): Promise<void> {
  try {
    await setDoc(doc(db, "gd_claim_batches", input.batchId), {
      ownerId: input.ownerId,
      batch_name: (input.batchName.trim() || `Claim ${input.batchId.slice(0, 8)}`).slice(0, 120),
      network: input.network,
      status: "pending",
      total: Math.max(0, Math.round(input.total)),
      done: 0,
      failed: 0,
      needs_gas: 0,
      failed_with_keys: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    console.warn("Claim batch save skipped:", error instanceof Error ? error.message : error);
  }
}

export async function syncClaimBatchToFirestore(input: {
  batchId: string;
  batchName: string;
  status: "pending" | "running" | "completed" | "failed" | "cancelled";
  done: number;
  failed: number;
  needsGas: number;
  failedWithKeys: number;
}): Promise<void> {
  try {
    await updateDoc(doc(db, "gd_claim_batches", input.batchId), {
      batch_name: input.batchName.slice(0, 120),
      status: input.status,
      done: Math.max(0, Math.round(input.done)),
      failed: Math.max(0, Math.round(input.failed)),
      needs_gas: Math.max(0, Math.round(input.needsGas)),
      failed_with_keys: Math.max(0, Math.round(input.failedWithKeys)),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    console.warn("Claim batch sync skipped:", error instanceof Error ? error.message : error);
  }
}

function walletDocId(addr: string): string {
  return addr.toLowerCase().replace(/[^a-z0-9]/g, "");
}

export async function saveGasLoadJobToFirestore(input: {
  ownerId: string;
  jobId: string;
  batchName: string;
  network: "celo" | "xdc" | "fuse" | "base";
  delayMs: number;
  wallets: string[];
  encryptedKeys: Record<string, string>;
}): Promise<void> {
  const jobPath = `gas_load_jobs/${input.jobId}`;
  try {
    await setDoc(doc(db, "gas_load_jobs", input.jobId), {
      ownerId: input.ownerId,
      batch_name: input.batchName.slice(0, 80),
      network: input.network,
      status: "pending",
      total: input.wallets.length,
      done: 0,
      failed: 0,
      delay_ms: Math.max(0, Math.min(15000, Math.round(input.delayMs))),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    const CHUNK = 500;
    const CONCURRENCY = 4;
    const batches: ReturnType<typeof writeBatch>[] = [];
    for (let i = 0; i < input.wallets.length; i += CHUNK) {
      const batch = writeBatch(db);
      for (const addr of input.wallets.slice(i, i + CHUNK)) {
        const lower = addr.toLowerCase();
        const wRef = doc(db, "gas_load_jobs", input.jobId, "wallets", walletDocId(lower));
        const enc = input.encryptedKeys[lower] ?? null;
        batch.set(wRef, {
          ownerId: input.ownerId,
          jobId: input.jobId,
          wallet_address: addr,
          status: "pending",
          tx_hash: null,
          error_message: null,
          retried: false,
          encrypted_key: enc,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      batches.push(batch);
    }
    for (let i = 0; i < batches.length; i += CONCURRENCY) {
      await Promise.all(batches.slice(i, i + CONCURRENCY).map((b) => b.commit()));
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, jobPath);
  }
}

export async function syncGasLoadJobProgress(input: {
  jobId: string;
  status: "pending" | "running" | "completed";
  done: number;
  failed: number;
  wallets: FirestoreGasWallet[];
}): Promise<void> {
  const jobPath = `gas_load_jobs/${input.jobId}`;
  try {
    await updateDoc(doc(db, "gas_load_jobs", input.jobId), {
      status: input.status,
      done: Math.max(0, Math.round(input.done)),
      failed: Math.max(0, Math.round(input.failed)),
      updatedAt: serverTimestamp(),
    });

    const CHUNK = 500;
    const CONCURRENCY = 4;
    const batches: ReturnType<typeof writeBatch>[] = [];
    for (let i = 0; i < input.wallets.length; i += CHUNK) {
      const batch = writeBatch(db);
      for (const w of input.wallets.slice(i, i + CHUNK)) {
        const wRef = doc(db, "gas_load_jobs", input.jobId, "wallets", walletDocId(w.wallet_address));
        const patch: Record<string, unknown> = {
          status: w.status,
          tx_hash: w.tx_hash ? w.tx_hash.slice(0, 120) : null,
          error_message: w.error_message ? w.error_message.slice(0, 1000) : null,
          retried: Boolean(w.retried),
          updatedAt: serverTimestamp(),
        };
        // Wipe ciphertext once gas is confirmed delivered; keep it on failed rows for recovery.
        if (w.status === "success") {
          patch.encrypted_key = null;
        }
        batch.update(wRef, patch);
      }
      batches.push(batch);
    }
    for (let i = 0; i < batches.length; i += CONCURRENCY) {
      await Promise.all(batches.slice(i, i + CONCURRENCY).map((b) => b.commit()));
    }
  } catch (error) {
    console.warn("Firestore sync failed:", error instanceof Error ? error.message : error);
  }
}

export async function listMyGasLoadJobs(uid: string): Promise<FirestoreGasJob[]> {
  const path = "gas_load_jobs";
  try {
    const q = query(collection(db, path), where("ownerId", "==", uid), limit(100));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        const createdMs = typeof data.createdAt?.toMillis === "function" ? data.createdAt.toMillis() : Date.now();
        const updatedMs = typeof data.updatedAt?.toMillis === "function" ? data.updatedAt.toMillis() : createdMs;
        const status =
          data.status === "pending" || data.status === "running" || data.status === "completed"
            ? data.status
            : "completed";
        const network =
          data.network === "xdc" || data.network === "fuse" || data.network === "base"
            ? data.network
            : "celo";
        return {
          id: d.id,
          batch_name: typeof data.batch_name === "string" ? data.batch_name : d.id,
          network,
          status,
          total: typeof data.total === "number" ? data.total : 0,
          done: typeof data.done === "number" ? data.done : 0,
          failed: typeof data.failed === "number" ? data.failed : 0,
          delay_ms: typeof data.delay_ms === "number" ? data.delay_ms : 3000,
          created_at: new Date(createdMs).toISOString(),
          finished_at: status === "completed" ? new Date(updatedMs).toISOString() : null,
          duration_seconds:
            status === "completed" ? Math.max(0, Math.round((updatedMs - createdMs) / 1000)) : null,
        } as FirestoreGasJob;
      })
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function loadGasLoadJobFromFirestore(
  uid: string,
  jobId: string,
): Promise<{ job: FirestoreGasJob | null; wallets: FirestoreGasWallet[] }> {
  const path = `gas_load_jobs/${jobId}`;
  try {
    const jobSnap = await getDoc(doc(db, "gas_load_jobs", jobId));
    if (!jobSnap.exists()) return { job: null, wallets: [] };
    const data = jobSnap.data();
    if (data.ownerId !== uid) return { job: null, wallets: [] };

    const createdMs = typeof data.createdAt?.toMillis === "function" ? data.createdAt.toMillis() : Date.now();
    const updatedMs = typeof data.updatedAt?.toMillis === "function" ? data.updatedAt.toMillis() : createdMs;
    const status =
      data.status === "pending" || data.status === "running" || data.status === "completed"
        ? data.status
        : "completed";
    const network =
      data.network === "xdc" || data.network === "fuse" || data.network === "base"
        ? data.network
        : "celo";

    const wallets: FirestoreGasWallet[] = [];
    const PAGE_SIZE = 1000;
    let lastDoc: unknown = null;
    while (true) {
      const wQuery = lastDoc
        ? query(
            collection(db, "gas_load_jobs", jobId, "wallets"),
            where("ownerId", "==", uid),
            startAfter(lastDoc),
            limit(PAGE_SIZE),
          )
        : query(
            collection(db, "gas_load_jobs", jobId, "wallets"),
            where("ownerId", "==", uid),
            limit(PAGE_SIZE),
          );
      const wSnap = await getDocs(wQuery);
      for (const wd of wSnap.docs) {
        const w = wd.data();
        wallets.push({
          wallet_address: typeof w.wallet_address === "string" ? w.wallet_address : "",
          status:
            w.status === "pending" ||
            w.status === "processing" ||
            w.status === "success" ||
            w.status === "failed"
              ? w.status
              : "failed",
          tx_hash: typeof w.tx_hash === "string" ? w.tx_hash : null,
          error_message: typeof w.error_message === "string" ? w.error_message : null,
          processed_at: typeof w.updatedAt?.toDate === "function" ? w.updatedAt.toDate().toISOString() : null,
          retried: Boolean(w.retried),
          encrypted_key: typeof w.encrypted_key === "string" ? w.encrypted_key : null,
        });
      }
      if (wSnap.docs.length < PAGE_SIZE) break;
      lastDoc = wSnap.docs[wSnap.docs.length - 1];
    }

    return {
      job: {
        id: jobSnap.id,
        batch_name: typeof data.batch_name === "string" ? data.batch_name : jobSnap.id,
        network,
        status,
        total: typeof data.total === "number" ? data.total : wallets.length,
        done: typeof data.done === "number" ? data.done : 0,
        failed: typeof data.failed === "number" ? data.failed : 0,
        delay_ms: typeof data.delay_ms === "number" ? data.delay_ms : 3000,
        created_at: new Date(createdMs).toISOString(),
        finished_at: status === "completed" ? new Date(updatedMs).toISOString() : null,
        duration_seconds:
          status === "completed" ? Math.max(0, Math.round((updatedMs - createdMs) / 1000)) : null,
      },
      wallets,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function clearGasWalletKey(jobId: string, walletAddress: string): Promise<void> {
  const path = `gas_load_jobs/${jobId}/wallets/${walletDocId(walletAddress)}`;
  try {
    await updateDoc(doc(db, "gas_load_jobs", jobId, "wallets", walletDocId(walletAddress)), {
      encrypted_key: null,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
