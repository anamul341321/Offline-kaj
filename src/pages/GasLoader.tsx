import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "@/lib/router-compat";
import { Wallet } from "ethers";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import GasResultLists from "@/components/GasResultLists";
import { gasNoSendKind, isGasBlocked, rememberGasKey, rememberedGasKeys } from "@/lib/gasResultKeys";
import { supabase } from "@/integrations/supabase/client";
import { auth } from "@/lib/firebase";
import {
  clearGasWalletKey,
  fetchPublicSettings,
  loadGasLoadJobFromFirestore,
  saveGasLoadJobToFirestore,
  syncGasLoadJobProgress,
  USE_FIREBASE,
} from "@/lib/firebase-data";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { ArrowLeft, Copy, KeyRound, Loader2, Rocket, Trash2, RefreshCw, History as HistoryIcon, Tag, Sparkles, PowerOff, Wallet as Wallet2Icon, Settings as SettingsIcon } from "lucide-react";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string;
const POLL_INTERVAL_MS = 4000;
const ACTIVE_JOB_KEY = "gl_active_job_id";

type JobStatus = "pending" | "running" | "completed";
type WalletStatus = "pending" | "processing" | "success" | "failed";

type Job = {
  id: string;
  total: number;
  done: number;
  failed: number;
  status: JobStatus;
  delay_ms: number;
  created_at: string;
  finished_at: string | null;
  batch_name?: string;
};

type WalletRow = {
  wallet_address: string;
  status: WalletStatus;
  tx_hash: string | null;
  error_message: string | null;
  processed_at: string | null;
  retried?: boolean;
  encrypted_key?: string | null;
};

async function copyTextSafe(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const box = document.createElement("textarea");
    box.value = text;
    box.style.position = "fixed";
    box.style.opacity = "0";
    document.body.appendChild(box);
    box.select();
    const ok = document.execCommand("copy");
    box.remove();
    return ok;
  }
}

function parseInputLines(raw: string): { addresses: string[]; invalid: string[] } {
  const addresses: string[] = [];
  const invalid: string[] = [];
  const seen = new Set<string>();

  const lines = raw
    .split(/[\s,;\n\r]+/)
    .map((l) => l.trim())
    .filter(Boolean);

  for (const line of lines) {
    let addr: string | null = null;
    if (/^0x[a-fA-F0-9]{40}$/.test(line)) {
      addr = line;
    } else if (/^(0x)?[a-fA-F0-9]{64}$/.test(line)) {
      try {
        const pk = line.startsWith("0x") ? line : "0x" + line;
        addr = new Wallet(pk).address;
      } catch {
        invalid.push(line);
        continue;
      }
    } else {
      invalid.push(line);
      continue;
    }

    const lower = addr.toLowerCase();
    if (seen.has(lower)) continue;
    seen.add(lower);
    addresses.push(addr);
  }

  return { addresses, invalid };
}

type GasNetwork = "celo" | "xdc" | "fuse" | "base";

// Same rules as parseInputLines, but yields to the browser every 200 keys and
// remembers derived addresses, so pasting 5,000+ private keys stays smooth.
const keyAddressCache = new Map<string, string | null>();
async function parseInputLinesAsync(
  raw: string,
  isCancelled: () => boolean,
): Promise<{ addresses: string[]; invalid: string[] } | null> {
  const addresses: string[] = [];
  const invalid: string[] = [];
  const seen = new Set<string>();
  const lines = raw.split(/[\s,;]+/).filter(Boolean);
  for (let i = 0; i < lines.length; i++) {
    if (i % 200 === 199) {
      await new Promise((r) => setTimeout(r, 0));
      if (isCancelled()) return null;
    }
    const line = lines[i]!;
    let addr: string | null = null;
    if (/^0x[a-fA-F0-9]{40}$/.test(line)) {
      addr = line;
    } else if (/^(0x)?[a-fA-F0-9]{64}$/.test(line)) {
      const pk = line.startsWith("0x") ? line : "0x" + line;
      if (!keyAddressCache.has(pk)) {
        try { const derived = new Wallet(pk).address; keyAddressCache.set(pk, derived); rememberGasKey(derived, pk); } catch { keyAddressCache.set(pk, null); }
      }
      addr = keyAddressCache.get(pk) ?? null;
    }
    if (!addr) { invalid.push(line); continue; }
    const lower = addr.toLowerCase();
    if (seen.has(lower)) continue;
    seen.add(lower);
    addresses.push(addr);
  }
  return { addresses, invalid };
}

const GasLoader = ({ fixedNetwork }: { fixedNetwork?: "base" } = {}) => {
  const { toast } = useToast();
  const { user, session, loading: authLoading } = useAuth();
  const accessPassword = "";
  const setAccessPassword = (_value: string) => {};
  const storageKey = `${ACTIVE_JOB_KEY}${fixedNetwork ? `:${fixedNetwork}` : ""}:${user?.id || "signed-out"}`;
  const [rawInput, setRawInput] = useState("");
  const [parsing, setParsing] = useState(false);
  const [parsed, setParsed] = useState<string[]>([]);
  const [invalid, setInvalid] = useState<string[]>([]);
  const [delaySec, setDelaySec] = useState(0);
  const [batchName, setBatchName] = useState("");
  const [network, setNetwork] = useState<GasNetwork>(fixedNetwork ?? "celo");
  const [networkLoaded, setNetworkLoaded] = useState(false);
  const [loaderEnabled, setLoaderEnabled] = useState<boolean>(true);

  useEffect(() => {
    if (fixedNetwork) { setNetworkLoaded(true); return; }
    const saved = localStorage.getItem("gl_network");
    if (saved === "celo" || saved === "xdc" || saved === "fuse") setNetwork(saved);
    setNetworkLoaded(true);
  }, []);
  useEffect(() => {
    if (networkLoaded && !fixedNetwork) localStorage.setItem("gl_network", network);
  }, [network, networkLoaded]);


  // Active server-side job state
  const [jobId, setJobId] = useState<string | null>(null);
  useEffect(() => {
    setJob(null); setWallets([]);
    setJobId(user ? localStorage.getItem(storageKey) : null);
  }, [user?.id]);
  const [job, setJob] = useState<Job | null>(null);
  const [wallets, setWallets] = useState<WalletRow[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [decryptingKeys, setDecryptingKeys] = useState(false);
  const [clearingKeys, setClearingKeys] = useState(false);
  const [workerError, setWorkerError] = useState<string | null>(null);
  const [serverLost, setServerLost] = useState(false);
  const [retryingResume, setRetryingResume] = useState(false);
  const [savedEncryptedKeys, setSavedEncryptedKeys] = useState<Record<string, string | null>>({});
  const pollTimer = useRef<number | null>(null);
  const lastSyncJobSig = useRef<string>("");
  const lastSyncWallets = useRef<Map<string, string>>(new Map());
  const firestoreSavedRef = useRef<Set<string>>(new Set());
  const firestoreSavingRef = useRef<Set<string>>(new Set());
  const firestoreCheckedRef = useRef<Set<string>>(new Set());
  const autoResumedRef = useRef<Set<string>>(new Set());

  // Persist password
  useEffect(() => {
    const pw = accessPassword.trim();
    if (pw) {
      localStorage.setItem("gl_admin_pw", pw);
      sessionStorage.setItem("gl_admin_pw", pw);
    }
  }, [accessPassword]);

  // Live admin toggle: fetch + subscribe to realtime changes
  useEffect(() => {
    let mounted = true;
    const refresh = async () => {
      if (USE_FIREBASE) {
        const settings = await fetchPublicSettings();
        if (!mounted) return;
        setLoaderEnabled(settings.all_tools_enabled);
        return;
      }
      const { data } = await supabase.rpc("get_safe_admin_settings");
      if (!mounted) return;
      const row = Array.isArray(data) ? data[0] : null;
      if (row && typeof row.gas_loader_enabled === "boolean") {
        setLoaderEnabled(row.gas_loader_enabled);
      }
    };
    refresh();
    if (USE_FIREBASE) {
      return () => {
        mounted = false;
      };
    }
    const channel = supabase
      .channel("admin-settings-loader-flag")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "admin_settings" },
        (payload: any) => {
          const next = payload?.new?.gas_loader_enabled;
          if (typeof next === "boolean") setLoaderEnabled(next);
        }
      )
      .subscribe();
    return () => {
      mounted = false;
      supabase.removeChannel(channel);
    };
  }, []);

  // Parse textarea (only when no active job is running)
  useEffect(() => {
    if (jobId) return;
    // Big pastes (thousands of keys) are parsed in small slices so the page
    // never freezes; a newer paste cancels the older run.
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setParsing(true);
      const result = await parseInputLinesAsync(rawInput, () => cancelled);
      if (cancelled || !result) return;
      setParsed(result.addresses);
      setInvalid(result.invalid);
      setParsing(false);
    }, 250);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [rawInput, jobId]);

  const getAuthToken = async (): Promise<string | null> => {
    if (USE_FIREBASE) {
      return (await auth.currentUser?.getIdToken()) ?? null;
    }
    return session?.access_token ?? null;
  };

  const apiBase = USE_FIREBASE ? "/api" : `${SUPABASE_URL}/functions/v1`;

  // Poll job status from server (with Firestore fallback after server restarts)
  const fetchStatus = async (id: string) => {
    const token = await getAuthToken();
    if (!token) return;
    try {
      const res = await fetch(`${apiBase}/gas-loader-status`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({ job_id: id, include_wallets: true }),
      });
      if (res.status === 401) {
        setJob(null); setWallets([]);
        toast({
          title: "আবার লগইন করুন",
          description: "আপনার অ্যাকাউন্টে আবার লগইন করুন।",
          variant: "destructive",
        });
        return;
      }
      if (!res.ok) return;
      const data = await res.json();
      setWorkerError(typeof data.worker_error === "string" ? data.worker_error : null);
      if (data.job) {
        setServerLost(false);
        const nextJob: Job = data.job;
        const nextWallets: WalletRow[] = data.wallets || [];
        if (
          USE_FIREBASE &&
          user?.id &&
          !firestoreSavingRef.current.has(id) &&
          !firestoreSavedRef.current.has(id) &&
          !firestoreCheckedRef.current.has(id)
        ) {
          firestoreCheckedRef.current.add(id);
          void loadGasLoadJobFromFirestore(user.id, id)
            .then((stored) => {
              if (!stored.job) return;
              firestoreSavedRef.current.add(id);
              const encMap: Record<string, string | null> = {};
              for (const w of stored.wallets) {
                if (w.encrypted_key) encMap[w.wallet_address.toLowerCase()] = w.encrypted_key;
              }
              if (Object.keys(encMap).length > 0) {
                setSavedEncryptedKeys((prev) => ({ ...encMap, ...prev }));
              }
              // Immediately flush changed server progress (including completed runs) when reconnecting.
              const storedSigMap = new Map(
                stored.wallets.map((w) => [
                  w.wallet_address.toLowerCase(),
                  `${w.status}|${w.tx_hash ?? ""}|${w.error_message ?? ""}|${w.retried ? 1 : 0}`,
                ]),
              );
              const changed = nextWallets.filter((w) => {
                const lower = w.wallet_address.toLowerCase();
                const sig = `${w.status}|${w.tx_hash ?? ""}|${w.error_message ?? ""}|${w.retried ? 1 : 0}`;
                lastSyncWallets.current.set(lower, sig);
                return storedSigMap.get(lower) !== sig;
              });
              const storedJobSig = `${stored.job.status}|${stored.job.done}|${stored.job.failed}`;
              const nextJobSig = `${nextJob.status}|${nextJob.done}|${nextJob.failed}`;
              lastSyncJobSig.current = nextJobSig;
              if (storedJobSig !== nextJobSig || changed.length > 0) {
                void syncGasLoadJobProgress({
                  jobId: id,
                  status: nextJob.status,
                  done: nextJob.done,
                  failed: nextJob.failed,
                  wallets: changed.map((w) => ({
                    wallet_address: w.wallet_address,
                    status: w.status,
                    tx_hash: w.tx_hash,
                    error_message: w.error_message,
                    processed_at: w.processed_at,
                    retried: Boolean(w.retried),
                  })),
                });
              }
            })
            .catch(() => {});
        }
        setJob(nextJob);
        setWallets((prev) => {
          if (!USE_FIREBASE) return nextWallets;
          const prevEnc = new Map<string, string | null>();
          for (const w of prev) {
            if (w.encrypted_key) prevEnc.set(w.wallet_address.toLowerCase(), w.encrypted_key);
          }
          return nextWallets.map((w) => {
            const lower = w.wallet_address.toLowerCase();
            if (w.status === "success") return { ...w, encrypted_key: null };
            const enc = w.encrypted_key ?? savedEncryptedKeys[lower] ?? prevEnc.get(lower) ?? null;
            return enc ? { ...w, encrypted_key: enc } : w;
          });
        });

        if (USE_FIREBASE && user?.id && firestoreSavedRef.current.has(id)) {
          const jobSig = `${nextJob.status}|${nextJob.done}|${nextJob.failed}`;
          const changed = nextWallets.filter((w) => {
            const lower = w.wallet_address.toLowerCase();
            const sig = `${w.status}|${w.tx_hash ?? ""}|${w.error_message ?? ""}|${w.retried ? 1 : 0}`;
            if (lastSyncWallets.current.get(lower) === sig) return false;
            lastSyncWallets.current.set(lower, sig);
            return true;
          });
          if (jobSig !== lastSyncJobSig.current || changed.length > 0) {
            lastSyncJobSig.current = jobSig;
            void syncGasLoadJobProgress({
              jobId: id,
              status: nextJob.status,
              done: nextJob.done,
              failed: nextJob.failed,
              wallets: changed.map((w) => ({
                wallet_address: w.wallet_address,
                status: w.status,
                tx_hash: w.tx_hash,
                error_message: w.error_message,
                processed_at: w.processed_at,
                retried: Boolean(w.retried),
              })),
            });
          }
        }
        if (nextJob.status === "completed" && pollTimer.current) {
          clearInterval(pollTimer.current);
          pollTimer.current = null;
        }
      } else if (USE_FIREBASE && user?.id) {
        const stored = await loadGasLoadJobFromFirestore(user.id, id).catch(() => ({
          job: null,
          wallets: [],
        }));
        if (stored.job) {
          setJob(stored.job);
          setWallets(stored.wallets);
          firestoreSavedRef.current.add(id);
          lastSyncJobSig.current = `${stored.job.status}|${stored.job.done}|${stored.job.failed}`;
          lastSyncWallets.current = new Map(
            stored.wallets.map((w) => [
              w.wallet_address.toLowerCase(),
              `${w.status}|${w.tx_hash ?? ""}|${w.error_message ?? ""}|${w.retried ? 1 : 0}`,
            ]),
          );
          const encMap: Record<string, string | null> = {};
          for (const w of stored.wallets) {
            if (w.encrypted_key) encMap[w.wallet_address.toLowerCase()] = w.encrypted_key;
          }
          setSavedEncryptedKeys((prev) => ({ ...prev, ...encMap }));

          const isUnfinished =
            stored.job.status === "pending" || stored.job.status === "running";
          if (isUnfinished && !autoResumedRef.current.has(id)) {
            autoResumedRef.current.add(id);
            try {
              const resumeRes = await fetch(`${apiBase}/gas-loader-resume`, {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                  job_id: id,
                  batch_name: stored.job.batch_name,
                  network: stored.job.network,
                  delay_ms: stored.job.delay_ms,
                  wallets: stored.wallets.map(
                    ({
                      wallet_address,
                      status,
                      tx_hash,
                      error_message,
                      processed_at,
                      retried,
                    }) => ({
                      wallet_address,
                      status,
                      tx_hash,
                      error_message,
                      processed_at,
                      retried,
                    }),
                  ),
                }),
              });
              if (resumeRes.ok) {
                setServerLost(false);
                setWorkerError(null);
                toast({
                  title: "ব্যাচটি আবার চালু হয়েছে",
                  description: "বাকি ওয়ালেটগুলো থেকে কাজ চলছে।",
                });
                if (!pollTimer.current) {
                  pollTimer.current = window.setInterval(() => {
                    fetchStatus(id);
                  }, POLL_INTERVAL_MS);
                }
                return;
              }
              const errData = await resumeRes.json().catch(() => ({}));
              setWorkerError(
                typeof errData?.error === "string"
                  ? errData.error
                  : `HTTP ${resumeRes.status}`,
              );
              setServerLost(true);
            } catch (resumeErr) {
              setWorkerError(
                resumeErr instanceof Error ? resumeErr.message : "রিজিউম করা যায়নি",
              );
              setServerLost(true);
            }
          } else {
            setServerLost(isUnfinished);
          }
          if (pollTimer.current) {
            clearInterval(pollTimer.current);
            pollTimer.current = null;
          }
        } else {
          setJob(null);
          setWallets([]);
          setJobId(null);
          localStorage.removeItem(storageKey);
        }
      } else {
        setJob(null);
        setWallets([]);
        setJobId(null);
        localStorage.removeItem(storageKey);
      }
    } catch (e) {
      console.warn("status poll failed", e);
    }
  };

  // Polling lifecycle
  useEffect(() => {
    if (!jobId) {
      if (pollTimer.current) {
        clearInterval(pollTimer.current);
        pollTimer.current = null;
      }
      return;
    }
    // Immediate fetch + interval
    fetchStatus(jobId);
    pollTimer.current = window.setInterval(() => {
      fetchStatus(jobId);
    }, POLL_INTERVAL_MS);
    return () => {
      if (pollTimer.current) {
        clearInterval(pollTimer.current);
        pollTimer.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jobId, session?.access_token, user?.id]);

  const successCount = useMemo(
    () => wallets.filter((w) => w.status === "success").length,
    [wallets]
  );
  // GoodDollar sent nothing because the wallet already has enough gas.
  const enoughCount = useMemo(
    () =>
      wallets.filter(
        (w) => gasNoSendKind(w) === "enough"
      ).length,
    [wallets]
  );
  // GoodDollar sent nothing to an empty wallet: fund empty or wallet not eligible.
  const noGasCount = useMemo(
    () =>
      wallets.filter(
        (w) => gasNoSendKind(w) === "nogas"
      ).length,
    [wallets]
  );
  // Coin was sent out of the wallet in the last 3 days: GoodDollar blocks it, so it is not asked.
  const blockedCount = useMemo(() => wallets.filter((w) => isGasBlocked(w)).length, [wallets]);
  const failedCount = useMemo(
    () => wallets.filter((w) => w.status === "failed").length - enoughCount - noGasCount - blockedCount,
    [wallets, enoughCount, noGasCount, blockedCount]
  );
  const pendingCount = useMemo(
    () =>
      wallets.filter((w) => w.status === "pending" || w.status === "processing")
        .length,
    [wallets]
  );
  const failureReasons = useMemo(() => {
    const counts = new Map<string, number>();
    for (const w of wallets) {
      if (w.status !== "failed") continue;
      if (gasNoSendKind(w) !== null || isGasBlocked(w)) continue;
      const msg = (w.error_message || "").toLowerCase();
      let label = "অন্যান্য / GoodDollar এরর";
      if (/timed out|timeout|aborted/.test(msg)) label = "টাইমআউট (স্লো IP বা সার্ভার)";
      else if (/rpc balance check/.test(msg)) label = "RPC ব্যালেন্স চেক ব্যর্থ";
      else if (/429|rate limit|too many/.test(msg)) label = "রেট লিমিট (429)";
      else if (/http 5\d\d|nonce|underpriced|already known|bad gateway|service unavailable/.test(msg))
        label = "GoodDollar সার্ভার ব্যস্ত (5xx/nonce)";
      else if (/tunnel|proxy|upstream|socket|connection|invalid http|econnreset/.test(msg))
        label = "প্রক্সি / নেটওয়ার্ক সংযোগ সমস্যা";
      else if (/faucet abuse|ban|blacklist/.test(msg)) label = "GoodDollar সাময়িক ব্লক";
      else if (/cantop|limit reached/.test(msg)) label = "ওয়ালেট লিমিট শেষ (canTop=false)";
      else if (/cancelled/.test(msg)) label = "ইউজার বন্ধ করেছেন";
      else if (w.error_message) label = w.error_message.slice(0, 55);
      counts.set(label, (counts.get(label) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
  }, [wallets]);

  const handleClear = () => {
    setRawInput("");
    setParsed([]);
    setInvalid([]);
  };

  const handleSubmit = async () => {
    const pw = accessPassword.trim();
    const name = batchName.trim();
    if (false && !pw) {
      toast({
        title: "Password required",
        description: "Enter the access password before submitting.",
        variant: "destructive",
      });
      return;
    }
    if (!name) {
      toast({
        title: "ব্যাচের নাম দিন",
        description: "এই ব্যাচের একটি নাম দিন।",
        variant: "destructive",
      });
      return;
    }
    if (parsed.length === 0) {
      toast({ title: "সঠিক ওয়ালেট দিন", variant: "destructive" });
      return;
    }
    setSubmitting(true);
    try {
      const token = await getAuthToken();
      const walletKeys: Record<string, string> = {};
      for (const addr of parsed) {
        const pk = rememberedGasKeys.get(addr.toLowerCase());
        if (pk) walletKeys[addr.toLowerCase()] = pk;
      }
      const res = await fetch(`${apiBase}/gas-loader`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token || ""}`,
        },
        body: JSON.stringify({
          wallets: parsed,
          delay_ms: delaySec * 1000,
          batch_name: name,
          network,
          ...(Object.keys(walletKeys).length > 0 ? { wallet_keys: walletKeys } : {}),
        }),
      });
      if (res.status === 401) {
        localStorage.removeItem("gl_admin_pw");
        sessionStorage.removeItem("gl_admin_pw");
        setAccessPassword("");
        throw new Error("আবার লগইন করুন");
      }
      const data = await res.json();
      if (!res.ok || !data?.job_id) {
        throw new Error(data?.error || `HTTP ${res.status}`);
      }
      const submittedJobId = data.job_id as string;
      const submittedWallets = [...parsed];
      const submittedWalletKeys = { ...walletKeys };
      const submittedNetwork = network;
      const submittedDelayMs = delaySec * 1000;
      const submittedOwnerId = user?.id ?? null;

      // Switch to live progress immediately so submit feels instant even for 5,000+ wallets.
      setJobId(submittedJobId);
      localStorage.setItem(storageKey, submittedJobId);
      setRawInput("");
      setParsed([]);
      setBatchName("");
      toast({
        title: "অনুরোধ পাঠানো হয়েছে",
        description: data.skipped > 0
          ? `"${name}" — ${data.total - data.skipped} টি ওয়ালেটের অনুরোধ পাঠানো হয়েছে। ${data.skipped} টিতে আগেই গ্যাস আনা হয়েছে, তাই সেগুলো বাদ গেছে।`
          : `"${name}" — ${data.total} টি ওয়ালেটের অনুরোধ পাঠানো হয়েছে।`,
      });
      setSubmitting(false);

      if (USE_FIREBASE && submittedOwnerId && token) {
        firestoreSavingRef.current.add(submittedJobId);
        void (async () => {
          try {
            let encryptedKeys: Record<string, string> = {};
            const plainEntries = Object.entries(submittedWalletKeys);
            if (plainEntries.length > 0) {
              const CHUNK = 2500;
              const chunks: Array<Record<string, string>> = [];
              for (let i = 0; i < plainEntries.length; i += CHUNK) {
                chunks.push(Object.fromEntries(plainEntries.slice(i, i + CHUNK)));
              }
              const results = await Promise.all(
                chunks.map(async (chunkObj) => {
                  try {
                    const cRes = await fetch("/api/gas-loader-crypto", {
                      method: "POST",
                      headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                      },
                      body: JSON.stringify({ action: "encrypt", keys: chunkObj }),
                    });
                    if (!cRes.ok) return {};
                    const cData = await cRes.json();
                    return cData?.encrypted && typeof cData.encrypted === "object"
                      ? (cData.encrypted as Record<string, string>)
                      : {};
                  } catch (err) {
                    console.warn("key encrypt failed", err);
                    return {};
                  }
                }),
              );
              for (const part of results) {
                encryptedKeys = { ...encryptedKeys, ...part };
              }
            }

            await saveGasLoadJobToFirestore({
              ownerId: submittedOwnerId,
              jobId: submittedJobId,
              batchName: name,
              network: submittedNetwork,
              delayMs: submittedDelayMs,
              wallets: submittedWallets,
              encryptedKeys,
            });
            firestoreSavedRef.current.add(submittedJobId);
            lastSyncJobSig.current = "pending|0|0";
            lastSyncWallets.current = new Map(
              submittedWallets.map((addr) => [addr.toLowerCase(), "pending|||0"]),
            );
            if (Object.keys(encryptedKeys).length > 0) {
              setSavedEncryptedKeys((prev) => ({ ...prev, ...encryptedKeys }));
            }
          } catch (saveErr) {
            console.warn("Firestore save failed", saveErr);
            toast({
              title: "ডাটাবেসে ব্যাকআপ সেভ হয়নি",
              description: "সার্ভারে কাজ চলছে, তবে ব্যাকআপ সেভ করতে সমস্যা হয়েছে।",
              variant: "destructive",
            });
          } finally {
            firestoreSavingRef.current.delete(submittedJobId);
          }
        })();
      }
      return;
    } catch (e: any) {
      toast({
        title: "অনুরোধ পাঠানো যায়নি",
        description: e?.message || "পরে আবার চেষ্টা করুন",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleNewBatch = () => {
    if (jobId) autoResumedRef.current.delete(jobId);
    setJobId(null);
    setJob(null);
    setWallets([]);
    setSavedEncryptedKeys({});
    setWorkerError(null);
    setServerLost(false);
    lastSyncJobSig.current = "";
    lastSyncWallets.current = new Map();
    localStorage.removeItem(storageKey);
  };

  const handleRetryResume = async () => {
    if (!jobId) return;
    setRetryingResume(true);
    autoResumedRef.current.delete(jobId);
    try {
      await fetchStatus(jobId);
    } finally {
      setRetryingResume(false);
    }
  };

  const failedWithSavedKeys = useMemo(
    () =>
      wallets.filter(
        (w) =>
          w.status === "failed" &&
          Boolean(w.encrypted_key || savedEncryptedKeys[w.wallet_address.toLowerCase()]),
      ),
    [wallets, savedEncryptedKeys],
  );

  const handleCopySavedFailedKeys = async () => {
    if (!jobId || !user?.id) return;
    setDecryptingKeys(true);
    try {
      const token = await getAuthToken();
      if (!token) throw new Error("আবার লগইন করুন");
      let source = failedWithSavedKeys.map((w) => ({
        address: w.wallet_address,
        encrypted_key: w.encrypted_key || savedEncryptedKeys[w.wallet_address.toLowerCase()] || "",
      }));
      if (source.length === 0) {
        const stored = await loadGasLoadJobFromFirestore(user.id, jobId);
        source = stored.wallets
          .filter((w) => w.status === "failed" && w.encrypted_key)
          .map((w) => ({ address: w.wallet_address, encrypted_key: w.encrypted_key! }));
      }
      source = source.filter((item) => item.encrypted_key);
      if (source.length === 0) {
        toast({ title: "সেভ থাকা ব্যর্থ কী নেই", variant: "destructive" });
        return;
      }
      const decrypted: Record<string, string> = {};
      const CHUNK = 1000;
      for (let i = 0; i < source.length; i += CHUNK) {
        const res = await fetch("/api/gas-loader-crypto", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ action: "decrypt", items: source.slice(i, i + CHUNK) }),
        });
        if (!res.ok) throw new Error("কী আনলক করা যায়নি");
        const data = await res.json();
        if (data?.keys && typeof data.keys === "object") {
          Object.assign(decrypted, data.keys);
        }
      }
      const keys = source
        .map((item) => decrypted[item.address.toLowerCase()])
        .filter((k): k is string => Boolean(k));
      if (keys.length === 0) {
        toast({ title: "কোনো কী আনলক হয়নি", variant: "destructive" });
        return;
      }
      const ok = await copyTextSafe(keys.join("\n"));
      if (ok) {
        toast({
          title: `${keys.length} টি ব্যর্থ কী কপি হয়েছে`,
          description: "ডাটাবেস থেকে নিরাপদে আনলক করে কপি করা হয়েছে।",
        });
      } else {
        toast({ title: "কপি করা যায়নি", variant: "destructive" });
      }
    } catch (e: any) {
      toast({
        title: "কী কপি করা যায়নি",
        description: e?.message || "পরে আবার চেষ্টা করুন",
        variant: "destructive",
      });
    } finally {
      setDecryptingKeys(false);
    }
  };

  const handleClearSavedFailedKeys = async () => {
    if (!jobId || !failedWithSavedKeys.length) return;
    setClearingKeys(true);
    try {
      for (const w of failedWithSavedKeys) {
        await clearGasWalletKey(jobId, w.wallet_address);
      }
      const cleared = new Set(failedWithSavedKeys.map((w) => w.wallet_address.toLowerCase()));
      setWallets((prev) =>
        prev.map((w) =>
          cleared.has(w.wallet_address.toLowerCase()) ? { ...w, encrypted_key: null } : w,
        ),
      );
      setSavedEncryptedKeys((prev) => {
        const next = { ...prev };
        for (const addr of cleared) delete next[addr];
        return next;
      });
      toast({ title: "সেভ থাকা ব্যর্থ কী মুছে ফেলা হয়েছে" });
    } catch (e: any) {
      toast({
        title: "মোছা যায়নি",
        description: e?.message || "পরে আবার চেষ্টা করুন",
        variant: "destructive",
      });
    } finally {
      setClearingKeys(false);
    }
  };

  const handleCancel = async () => {
    if (!jobId) return;
    const pw = accessPassword.trim();
    if (false && !pw) {
      toast({ title: "Password required", variant: "destructive" });
      return;
    }
    setCancelling(true);
    try {
      const token = await getAuthToken();
      const res = await fetch(`${apiBase}/gas-loader-cancel`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token || ""}`,
        },
        body: JSON.stringify({ jobId }),
      });
      if (res.status === 401) {
        toast({ title: "আবার লগইন করুন", variant: "destructive" });
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || `HTTP ${res.status}`);
      }
      toast({
        title: "ব্যাচ বন্ধ হয়েছে",
        description: `${data.cancelled ?? 0} pending wallet(s) marked failed.`,
      });
      // Refresh status immediately
      fetchStatus(jobId);
    } catch (e: any) {
      toast({
        title: "বন্ধ করা যায়নি",
        description: e?.message || "পরে আবার চেষ্টা করুন",
        variant: "destructive",
      });
    } finally {
      setCancelling(false);
    }
  };

  const total = job?.total ?? 0;
  const processed = (job?.done ?? 0) + (job?.failed ?? 0);
  const progressPct = total ? Math.round((processed / total) * 100) : 0;
  const hasPassword = true;
  const isJobActive =
    !!job && (job.status === "pending" || job.status === "running");
  const isJobDone = !!job && job.status === "completed";

  if (authLoading) return <div className="p-8 text-center text-muted-foreground">লোড হচ্ছে…</div>;
  if (!user) return <main className="min-h-screen bg-background flex flex-col items-center justify-center gap-5 p-6"><h1 className="text-2xl font-bold">ফ্রিতে গ্যাস ফি নিন</h1><Button asChild><Link to="/auth?next=/gas-loader">লগইন করুন</Link></Button><Button asChild variant="ghost"><Link to="/">ড্যাশবোর্ডে ফিরুন</Link></Button></main>;

  return (
    <div className="aurora-bg min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-3xl mx-auto space-y-5">
        <header className="flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> ড্যাশবোর্ড
          </Link>
          <Link
            to="/batch-history"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground/80 hover:text-primary transition-colors"
          >
            <HistoryIcon className="w-3.5 h-3.5" /> আমার ইতিহাস
          </Link>
        </header>

        {!loaderEnabled && (
          <div className="rounded-2xl border border-destructive/40 bg-destructive/10 p-4 flex items-start gap-3 animate-fade-in">
            <PowerOff className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
            <div className="space-y-0.5 min-w-0">
              <p className="text-sm font-semibold text-destructive">
                গ্যাস নেওয়া আপাতত বন্ধ
              </p>
              <p className="text-xs text-destructive/80">
                পরে আবার চেষ্টা করুন।
              </p>
            </div>
          </div>
        )}

        <div className="text-center space-y-2">
          <h1 className="text-3xl md:text-4xl font-bold heading-shimmer inline-flex items-center gap-2">
            <Sparkles className="w-7 h-7 text-primary float-slow" />
            {fixedNetwork === "base" ? "Base নেটওয়ার্কে ETH গ্যাস নিন" : "ফ্রিতে গ্যাস ফি নিন"}
          </h1>
          <p className="text-muted-foreground text-xs md:text-sm">
            {fixedNetwork === "base" ? "GoodDollar · Base (ETH)" : "Celo · XDC"}
          </p>
        </div>

        {/* Active / completed job panel */}
        {job && (
          <Card className="color-card card-indigo shimmer-sheen border-0">
            <CardHeader className="pb-2 flex-row items-start justify-between space-y-0 gap-2">
              <div className="flex items-center gap-3 min-w-0">
                <span className="icon-chip icon-indigo">
                  <Rocket className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <CardTitle className="text-sm font-semibold">
                    {isJobDone ? "শেষ ব্যাচ সম্পন্ন" : "চলতি ব্যাচ"}
                  </CardTitle>
                  {job.batch_name && (
                    <p className="text-xs text-primary font-medium truncate mt-0.5 inline-flex items-center gap-1">
                      <Tag className="w-3 h-3" /> {job.batch_name}
                    </p>
                  )}
                </div>
              </div>
              <Badge variant={isJobActive ? "default" : "secondary"}>
                {{ pending: "অপেক্ষায়", running: "চলছে", completed: "সম্পন্ন" }[job.status]}
              </Badge>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">
                  {processed} / {total} টি সম্পন্ন
                </span>
                <span className="font-mono text-foreground">
                  {progressPct}%
                </span>
              </div>
              <Progress value={progressPct} />
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs">
                <div className="rounded-lg bg-muted/30 p-2">
                  <div className="text-muted-foreground">গ্যাস এসেছে</div>
                  <div className="font-semibold text-foreground">
                    {successCount || job.done}
                  </div>
                </div>
                <div className="rounded-lg bg-muted/30 p-2">
                  <div className="text-muted-foreground">আগেই গ্যাস আছে বা আনা হয়েছে</div>
                  <div className="font-semibold text-foreground">{enoughCount}</div>
                </div>
                {noGasCount > 0 && (
                  <div className="rounded-lg bg-muted/30 p-2">
                    <div className="text-muted-foreground">GoodDollar গ্যাস দেয়নি (ওয়ালেট খালি)</div>
                    <div className="font-semibold text-foreground">{noGasCount}</div>
                  </div>
                )}
                {blockedCount > 0 && (
                  <div className="rounded-lg bg-muted/30 p-2">
                    <div className="text-muted-foreground">কয়েন তোলার ৩ দিন হয়নি</div>
                    <div className="font-semibold text-foreground">{blockedCount}</div>
                  </div>
                )}
                <div className="rounded-lg bg-muted/30 p-2">
                  <div className="text-muted-foreground">ব্যর্থ</div>
                  <div className="font-semibold text-foreground">
                    {wallets.length ? failedCount : job.failed}
                  </div>
                </div>
                <div className="rounded-lg bg-muted/30 p-2">
                  <div className="text-muted-foreground">অপেক্ষায়</div>
                  <div className="font-semibold text-foreground">
                    {pendingCount}
                  </div>
                </div>
              </div>
              {failureReasons.length > 0 && (
                <div className="rounded-lg border border-border/60 bg-muted/20 p-2.5 text-xs space-y-1">
                  <div className="font-semibold text-foreground">ব্যর্থতার প্রধান কারণ:</div>
                  {failureReasons.map(([label, count]) => (
                    <div key={label} className="flex items-center justify-between gap-2 text-muted-foreground">
                      <span className="truncate">{label}</span>
                      <span className="font-semibold text-foreground shrink-0">{count}</span>
                    </div>
                  ))}
                </div>
              )}
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => jobId && fetchStatus(jobId)}
                >
                  <RefreshCw className="w-3.5 h-3.5 mr-1" /> হালনাগাদ
                </Button>
                <div className="flex items-center gap-2">
                  {isJobActive && !serverLost && (
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button size="sm" variant="destructive" disabled={cancelling}>
                          {cancelling ? (
                            <Loader2 className="w-3.5 h-3.5 mr-1 animate-spin" />
                          ) : (
                            <Trash2 className="w-3.5 h-3.5 mr-1" />
                          )}
                          ব্যাচ বন্ধ করুন
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>এই ব্যাচ বন্ধ করবেন?</AlertDialogTitle>
                          <AlertDialogDescription>
                            অপেক্ষায় থাকা ওয়ালেটের কাজ বন্ধ হবে। সফল ওয়ালেট অপরিবর্তিত থাকবে।
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>চালু রাখুন</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={handleCancel}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          >
                            হ্যাঁ, বন্ধ করুন
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  )}
                  {(isJobDone || serverLost) && (
                    <Button size="sm" variant="outline" onClick={handleNewBatch}>
                      নতুন ব্যাচ
                    </Button>
                  )}
                </div>
              </div>
              {workerError && (
                <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive">
                  <p className="font-semibold">প্রক্সি / সার্ভার সমস্যা:</p>
                  <p className="break-words mt-0.5">{workerError}</p>
                </div>
              )}
              {serverLost && (
                <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-foreground flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-semibold">ব্যাচটি স্বয়ংক্রিয়ভাবে চালু করা যায়নি।</p>
                    <p className="text-muted-foreground mt-0.5">
                      বাকি ওয়ালেটগুলো আবার চালু করতে <strong>“আবার চালু করুন”</strong> বাটনে চাপুন।
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleRetryResume}
                    disabled={retryingResume}
                  >
                    {retryingResume ? (
                      <Loader2 className="w-3.5 h-3.5 mr-1 animate-spin" />
                    ) : (
                      <RefreshCw className="w-3.5 h-3.5 mr-1" />
                    )}
                    আবার চালু করুন
                  </Button>
                </div>
              )}
              {USE_FIREBASE && failedWithSavedKeys.length > 0 && (
                <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs flex items-center gap-2">
                    <KeyRound className="w-4 h-4 text-amber-500 shrink-0" />
                    <span>
                      ডাটাবেসে <strong>{failedWithSavedKeys.length}</strong> টি ব্যর্থ ওয়ালেটের কী নিরাপদে সেভ আছে।
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={handleCopySavedFailedKeys}
                      disabled={decryptingKeys}
                    >
                      {decryptingKeys ? (
                        <Loader2 className="w-3.5 h-3.5 mr-1 animate-spin" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 mr-1" />
                      )}
                      সেভ থাকা ব্যর্থ কী কপি করুন
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-destructive hover:text-destructive"
                          disabled={clearingKeys}
                        >
                          <Trash2 className="w-3.5 h-3.5 mr-1" />
                          কী মুছুন
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>সেভ থাকা ব্যর্থ কী মুছে ফেলবেন?</AlertDialogTitle>
                          <AlertDialogDescription>
                            ডাটাবেস থেকে এই ব্যাচের {failedWithSavedKeys.length} টি ব্যর্থ ওয়ালেটের এনক্রিপ্টেড কী স্থায়ীভাবে মুছে যাবে। আগে কপি করে নিন।
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>বাতিল</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={handleClearSavedFailedKeys}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          >
                            হ্যাঁ, মুছুন
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              )}
              <GasResultLists wallets={wallets} />
              {isJobActive && (
                <p className="text-[11px] text-muted-foreground text-center">
                  পেজ বন্ধ করলেও বা ফোন/ইন্টারনেট অফ করলেও সার্ভারে এই ব্যাচের কাজ চলতেই থাকবে।
                </p>
              )}
            </CardContent>
          </Card>
        )}

        {/* Submit form (hidden while a job is active) */}
        {!isJobActive && (
          <>
            <Card className="color-card card-cyan shimmer-sheen border-0">
              <CardHeader className="pb-2 flex-row items-center gap-3 space-y-0">
                <span className="icon-chip icon-cyan">
                  <Wallet2Icon className="w-4 h-4" />
                </span>
                <CardTitle className="text-sm font-semibold">
                  ওয়ালেটের ঠিকানা বা প্রাইভেট কী দিন
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Textarea
                  value={rawInput}
                  onChange={(e) => setRawInput(e.target.value)}
                  placeholder={`0xAbC1234...\n0x123...64hex private key\n...`}
                  className="min-h-[180px] font-mono text-xs bg-card/70 border-border/60"
                />
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="secondary" className="bg-card/70">ওয়ালেট শনাক্ত হয়েছে</Badge>
                  <Button onClick={handleClear} variant="ghost" size="sm">
                    <Trash2 className="w-4 h-4 mr-1" /> মুছুন
                  </Button>
                  <div className="ml-auto flex items-center gap-2 text-xs">
                    {parsing && <Loader2 className="w-3.5 h-3.5 animate-spin text-muted-foreground" />}
                    <Badge variant="secondary" className="bg-card/70">সঠিক: {parsed.length}</Badge>
                    {invalid.length > 0 && (
                      <Badge variant="destructive">
                        ভুল: {invalid.length}
                      </Badge>
                    )}
                  </div>
                </div>
                {invalid.length > 0 && (
                  <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-xs">
                    <p className="font-medium text-destructive mb-1">
                      ভুলগুলো বাদ পড়েছে:
                    </p>
                    <pre className="font-mono whitespace-pre-wrap break-all text-destructive/80">
                      {invalid.slice(0, 8).join("\n")}
                      {invalid.length > 8 &&
                        `\n…and ${invalid.length - 8} more`}
                    </pre>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="color-card card-rose shimmer-sheen border-0">
              <CardHeader className="pb-2 flex-row items-center gap-3 space-y-0">
                <span className="icon-chip icon-rose">
                  <Tag className="w-4 h-4" />
                </span>
                <CardTitle className="text-sm font-semibold inline-flex items-center gap-1">
                  ব্যাচের নাম <span className="text-destructive">*</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Input
                  value={batchName}
                  onChange={(e) => setBatchName(e.target.value.slice(0, 80))}
                  placeholder="যেমন: সকালের ব্যাচ"
                  className="h-11 bg-card/70 border-border/60"
                  maxLength={80}
                />
                <p className="text-[11px] text-muted-foreground">
                  এই ইতিহাস শুধু আপনার অ্যাকাউন্টে থাকবে।
                </p>
              </CardContent>
            </Card>

            <Card className="color-card card-amber shimmer-sheen border-0">
              <CardHeader className="pb-2 flex-row items-center gap-3 space-y-0">
                <span className="icon-chip icon-amber">
                  <SettingsIcon className="w-4 h-4" />
                </span>
                <CardTitle className="text-sm font-semibold">সেটিংস</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label className="text-xs mb-2 block">নেটওয়ার্ক</Label>
                  {fixedNetwork ? (
                    <div className="h-10 rounded-lg border border-primary bg-primary text-primary-foreground text-xs font-bold uppercase tracking-wider flex items-center justify-center">
                      Base (ETH)
                    </div>
                  ) : (
                  <div className="grid grid-cols-3 gap-2">
                    {(["celo", "xdc", "fuse"] as const).map((n) => (
                      <Button
                        key={n}
                        type="button"
                        onClick={() => setNetwork(n)}
                        className={`h-10 rounded-lg border text-xs font-bold uppercase tracking-wider transition ${
                          network === n
                            ? "bg-primary text-primary-foreground border-primary"
                            : "bg-card/70 border-border/60 text-muted-foreground hover:border-primary/40"
                        }`}
                      >
                        {n === "celo" ? "Celo" : n === "xdc" ? "XDC" : "Fuse"}
                      </Button>
                    ))}
                  </div>
                  )}
                  <p className="text-[10px] text-muted-foreground mt-1">
                    
                  </p>
                </div>
                <div>
                  <div className="flex justify-between text-xs mb-2">
                    <Label>অনুরোধের মাঝে বিরতি</Label>
                    <span className="text-muted-foreground font-semibold">{delaySec} সেকেন্ড</span>
                  </div>
                  <Slider
                    value={[delaySec]}
                    onValueChange={(v) => setDelaySec(v[0])}
                    min={0}
                    max={10}
                    step={1}
                  />
                </div>
              </CardContent>
            </Card>

            <div className="sticky bottom-4 flex justify-center pt-2">
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    size="lg"
                    className="btn-premium text-primary-foreground w-full max-w-md font-semibold tracking-wide"
                    disabled={
                      parsed.length === 0 ||
                      submitting ||
                      !batchName.trim() ||
                      !loaderEnabled
                    }
                  >
                    {!loaderEnabled ? (
                      <PowerOff className="w-4 h-4 mr-2" />
                    ) : submitting ? (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                      <Rocket className="w-4 h-4 mr-2" />
                    )}
                    {!loaderEnabled
                      ? "আপাতত বন্ধ"
                      : `ফ্রিতে গ্যাস নিন (${parsed.length} ওয়ালেট)`}
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>গ্যাসের অনুরোধ পাঠাবেন?</AlertDialogTitle>
                    <AlertDialogDescription asChild>
                      <div className="space-y-2 text-sm">
                        {!hasPassword && (
                          <p className="text-destructive">
                            Enter the access password above before submitting.
                          </p>
                        )}
                        {!batchName.trim() && (
                          <p className="text-destructive">
                            ব্যাচের নাম দিন।
                          </p>
                        )}
                        {hasPassword && batchName.trim() && (
                          <>
                            <p>
                              <span className="font-semibold text-foreground">
                                "{batchName.trim()}"
                              </span>
                              {" "}— {parsed.length} টি ওয়ালেট, {delaySec} সেকেন্ড বিরতি।
                            </p>
                            <p>
                              ফলাফল শুধু আপনার অ্যাকাউন্টে দেখা যাবে।
                            </p>
                          </>
                        )}
                      </div>
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>বাতিল</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={handleSubmit}
                      disabled={
                        !hasPassword || submitting || !batchName.trim()
                      }
                      className="btn-premium text-primary-foreground"
                    >
                      গ্যাসের অনুরোধ পাঠান
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default GasLoader;
