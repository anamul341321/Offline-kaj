import { useAuth } from "@/contexts/AuthContext";
import { useEffect, useMemo, useState } from "react";
import { Link } from "@/lib/router-compat";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
import GasResultLists from "@/components/GasResultLists";
import { useToast } from "@/hooks/use-toast";
import { auth } from "@/lib/firebase";
import {
  clearGasWalletKey,
  listMyGasLoadJobs,
  loadGasLoadJobFromFirestore,
  USE_FIREBASE,
  type FirestoreGasWallet,
} from "@/lib/firebase-data";
import {
  ArrowLeft,
  Search,
  RefreshCw,
  Calendar,
  CheckCircle2,
  XCircle,
  Clock,
  Layers,
  Sparkles,
  History as HistoryIcon,
  ChevronDown,
  ChevronRight,
  Copy,
  KeyRound,
  Loader2,
  Trash2,
} from "lucide-react";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string;

type BatchRow = {
  id: string;
  batch_name: string;
  network?: string;
  total: number;
  done: number;
  failed: number;
  status: string;
  created_at: string;
  finished_at: string | null;
  duration_seconds: number | null;
};

type SummaryRow = {
  batch_name: string;
  batch_count: number;
  total_wallets: number;
  total_success: number;
  total_failed: number;
  first_batch_at: string;
  last_batch_at: string;
};

function formatDateTime(iso: string) {
  try {
    const d = new Date(iso);
    return d.toLocaleString(undefined, {
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

function formatDuration(sec: number | null) {
  if (sec == null) return "—";
  if (sec < 60) return `${sec}s`;
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}m ${s}s`;
}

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

function buildSummary(rows: BatchRow[]): SummaryRow[] {
  const map = new Map<string, SummaryRow>();
  for (const r of rows) {
    const key = r.batch_name;
    const prev = map.get(key);
    if (!prev) {
      map.set(key, {
        batch_name: r.batch_name,
        batch_count: 1,
        total_wallets: r.total,
        total_success: r.done,
        total_failed: r.failed,
        first_batch_at: r.created_at,
        last_batch_at: r.created_at,
      });
    } else {
      prev.batch_count += 1;
      prev.total_wallets += r.total;
      prev.total_success += r.done;
      prev.total_failed += r.failed;
      if (r.created_at < prev.first_batch_at) prev.first_batch_at = r.created_at;
      if (r.created_at > prev.last_batch_at) prev.last_batch_at = r.created_at;
    }
  }
  return Array.from(map.values()).sort((a, b) => b.last_batch_at.localeCompare(a.last_batch_at));
}

const BatchHistory = () => {
  const { user, session, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [batches, setBatches] = useState<BatchRow[]>([]);
  const [summary, setSummary] = useState<SummaryRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshAt, setRefreshAt] = useState(0);

  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [walletsByBatch, setWalletsByBatch] = useState<Record<string, FirestoreGasWallet[]>>({});
  const [walletsLoading, setWalletsLoading] = useState<Record<string, boolean>>({});
  const [decryptingBatch, setDecryptingBatch] = useState<Record<string, boolean>>({});
  const [clearingBatch, setClearingBatch] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const t = setTimeout(() => setDebounced(search.trim()), 300);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    let cancel = false;
    setBatches([]);
    setSummary([]);
    if (!user) return;
    if (!USE_FIREBASE && !session?.access_token) return;

    const run = async () => {
      setLoading(true);
      try {
        if (USE_FIREBASE) {
          const all = await listMyGasLoadJobs(user.id);
          const lower = debounced.toLowerCase();
          const filtered = lower
            ? all.filter((r) => r.batch_name.toLowerCase().includes(lower))
            : all;
          if (!cancel) {
            setBatches(filtered);
            setSummary(buildSummary(filtered));
          }
          return;
        }
        const options = { headers: { Authorization: `Bearer ${session!.access_token}` } };
        const qs = new URLSearchParams();
        if (debounced) qs.set("search", debounced);
        qs.set("limit", "100");
        const [listRes, sumRes] = await Promise.all([
          fetch(
            `${SUPABASE_URL}/functions/v1/public-batch-history?${qs.toString()}`,
            options,
          ),
          fetch(
            `${SUPABASE_URL}/functions/v1/public-batch-history?${qs.toString()}&mode=summary`,
            options,
          ),
        ]);
        const listJson = listRes.ok ? await listRes.json() : { rows: [] };
        const sumJson = sumRes.ok ? await sumRes.json() : { rows: [] };
        if (!cancel) {
          setBatches(listJson.rows || []);
          setSummary(sumJson.rows || []);
        }
      } catch (e: any) {
        console.warn("history fetch failed", e);
        if (!cancel && USE_FIREBASE) {
          toast({
            title: "ইতিহাস লোড করা যায়নি",
            description: e?.message || "পরে আবার চেষ্টা করুন।",
            variant: "destructive",
          });
        }
      } finally {
        if (!cancel) setLoading(false);
      }
    };
    run();
    return () => {
      cancel = true;
    };
  }, [debounced, refreshAt, user?.id, session?.access_token]);

  const toggleBatch = async (jobId: string) => {
    if (!USE_FIREBASE || !user?.id) return;
    const next = !expanded[jobId];
    setExpanded((s) => ({ ...s, [jobId]: next }));
    if (next && !walletsByBatch[jobId]) {
      setWalletsLoading((s) => ({ ...s, [jobId]: true }));
      try {
        const res = await loadGasLoadJobFromFirestore(user.id, jobId);
        setWalletsByBatch((s) => ({ ...s, [jobId]: res.wallets }));
      } catch (e: any) {
        toast({
          title: "ওয়ালেট তালিকা দেখা যায়নি",
          description: e?.message || "পরে আবার চেষ্টা করুন",
          variant: "destructive",
        });
      } finally {
        setWalletsLoading((s) => ({ ...s, [jobId]: false }));
      }
    }
  };

  const copyFailedKeys = async (jobId: string) => {
    const failed = (walletsByBatch[jobId] || []).filter(
      (w) => w.status === "failed" && w.encrypted_key,
    );
    if (failed.length === 0) {
      toast({ title: "সেভ থাকা ব্যর্থ কী নেই", variant: "destructive" });
      return;
    }
    setDecryptingBatch((s) => ({ ...s, [jobId]: true }));
    try {
      const token = await auth.currentUser?.getIdToken();
      if (!token) throw new Error("আবার লগইন করুন");
      const decrypted: Record<string, string> = {};
      const CHUNK = 1000;
      for (let i = 0; i < failed.length; i += CHUNK) {
        const items = failed.slice(i, i + CHUNK).map((w) => ({
          address: w.wallet_address,
          encrypted_key: w.encrypted_key!,
        }));
        const res = await fetch("/api/gas-loader-crypto", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ action: "decrypt", items }),
        });
        if (!res.ok) throw new Error("কী আনলক করা যায়নি");
        const data = await res.json();
        if (data?.keys && typeof data.keys === "object") {
          Object.assign(decrypted, data.keys);
        }
      }
      const keys = failed
        .map((w) => decrypted[w.wallet_address.toLowerCase()])
        .filter((k): k is string => Boolean(k));
      if (!keys.length) {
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
      setDecryptingBatch((s) => ({ ...s, [jobId]: false }));
    }
  };

  const clearFailedKeys = async (jobId: string) => {
    const failed = (walletsByBatch[jobId] || []).filter(
      (w) => w.status === "failed" && w.encrypted_key,
    );
    if (!failed.length) return;
    setClearingBatch((s) => ({ ...s, [jobId]: true }));
    try {
      for (const w of failed) {
        await clearGasWalletKey(jobId, w.wallet_address);
      }
      setWalletsByBatch((s) => ({
        ...s,
        [jobId]: (s[jobId] || []).map((w) =>
          w.status === "failed" ? { ...w, encrypted_key: null } : w,
        ),
      }));
      toast({ title: "এই ব্যাচের সেভ থাকা ব্যর্থ কী মুছে ফেলা হয়েছে" });
    } catch (e: any) {
      toast({
        title: "মোছা যায়নি",
        description: e?.message || "পরে আবার চেষ্টা করুন",
        variant: "destructive",
      });
    } finally {
      setClearingBatch((s) => ({ ...s, [jobId]: false }));
    }
  };

  const totals = useMemo(() => {
    return summary.reduce(
      (acc, r) => {
        acc.batches += Number(r.batch_count) || 0;
        acc.wallets += Number(r.total_wallets) || 0;
        acc.success += Number(r.total_success) || 0;
        acc.failed += Number(r.total_failed) || 0;
        return acc;
      },
      { batches: 0, wallets: 0, success: 0, failed: 0 },
    );
  }, [summary]);

  if (authLoading) return <div className="p-8 text-center">লোড হচ্ছে…</div>;
  if (!user)
    return (
      <main className="min-h-screen flex flex-col items-center justify-center gap-4 p-6">
        <h1 className="text-xl font-bold">আমার ব্যক্তিগত ইতিহাস</h1>
        <Button asChild>
          <Link to="/auth?next=/batch-history">লগইন করুন</Link>
        </Button>
      </main>
    );
  return (
    <div className="aurora-bg min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <header className="flex items-center justify-between">
          <Link
            to="/gas-loader"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> গ্যাস নিন
          </Link>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-primary">
            <Sparkles className="w-3.5 h-3.5" /> শুধু আমার ইতিহাস
          </span>
        </header>

        <div className="text-center space-y-2">
          <h1 className="text-3xl md:text-4xl font-bold heading-shimmer inline-flex items-center gap-2">
            <HistoryIcon className="w-7 h-7 text-primary" />
            আমার গ্যাসের ইতিহাস
          </h1>
          <p className="text-muted-foreground text-xs md:text-sm">
            {USE_FIREBASE ? "ব্যাচে ক্লিক করলে বিস্তারিত ও ব্যর্থ কী কপি করার অপশন দেখাবে।" : ""}
          </p>
        </div>

        {/* Aggregate totals */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <Card className="glass-card card-glow">
            <CardContent className="p-4 text-center">
              <div className="text-xs text-muted-foreground mb-1">ব্যাচ</div>
              <div className="text-2xl font-bold gradient-text">
                {totals.batches}
              </div>
            </CardContent>
          </Card>
          <Card className="glass-card card-glow">
            <CardContent className="p-4 text-center">
              <div className="text-xs text-muted-foreground mb-1">ওয়ালেট</div>
              <div className="text-2xl font-bold gradient-text">
                {totals.wallets}
              </div>
            </CardContent>
          </Card>
          <Card className="glass-card card-glow">
            <CardContent className="p-4 text-center">
              <div className="text-xs text-muted-foreground mb-1">সফল</div>
              <div className="text-2xl font-bold text-primary">
                {totals.success}
              </div>
            </CardContent>
          </Card>
          <Card className="glass-card card-glow">
            <CardContent className="p-4 text-center">
              <div className="text-xs text-muted-foreground mb-1">ব্যর্থ</div>
              <div className="text-2xl font-bold text-destructive">
                {totals.failed}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search */}
        <Card className="glass-card-elevated card-glow">
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="ব্যাচের নাম দিয়ে খুঁজুন…"
                  className="h-11 pl-9"
                />
              </div>
              <Button
                variant="outline"
                size="icon"
                className="h-11 w-11"
                onClick={() => setRefreshAt(Date.now())}
                aria-label="হালনাগাদ"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Per-name summary */}
        {summary.length > 0 && (
          <Card className="glass-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold inline-flex items-center gap-2">
                <Layers className="w-4 h-4 text-primary" />
                {debounced ? `Results for "${debounced}"` : "আমার ব্যাচগুলো"}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {summary.slice(0, 8).map((row) => (
                <div
                  key={row.batch_name}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border/40 bg-muted/20 p-3 hover:bg-muted/30 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="font-semibold truncate">
                      {row.batch_name}
                    </div>
                    <div className="text-[11px] text-muted-foreground inline-flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      সর্বশেষ: {formatDateTime(row.last_batch_at)}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-xs flex-shrink-0">
                    <Badge variant="secondary">
                      {row.batch_count} batch{Number(row.batch_count) > 1 ? "es" : ""}
                    </Badge>
                    <Badge className="bg-primary text-primary-foreground">
                      {row.total_wallets} wallets
                    </Badge>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Batch list */}
        <Card className="glass-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold inline-flex items-center gap-2">
              <HistoryIcon className="w-4 h-4 text-primary" />
              আমার সব ব্যাচ
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {loading && batches.length === 0 && (
              <p className="text-center text-xs text-muted-foreground py-8">
                লোড হচ্ছে…
              </p>
            )}
            {!loading && batches.length === 0 && (
              <p className="text-center text-xs text-muted-foreground py-8">
                কোনো ব্যাচ পাওয়া যায়নি।
              </p>
            )}
            {batches.map((b) => {
              const pct = b.total
                ? Math.round(((b.done + b.failed) / b.total) * 100)
                : 0;
              const isDone = b.status === "completed";
              const isOpen = Boolean(expanded[b.id]);
              const batchWallets = walletsByBatch[b.id] || [];
              const savedFailedCount = batchWallets.filter(
                (w) => w.status === "failed" && w.encrypted_key,
              ).length;

              return (
                <div
                  key={b.id}
                  className="rounded-xl border border-border/40 bg-card/60 backdrop-blur-sm p-4 space-y-3 hover:border-primary/30 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => void toggleBatch(b.id)}
                    className="w-full text-left space-y-2"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="font-semibold text-base truncate inline-flex items-center gap-1.5">
                          {USE_FIREBASE &&
                            (isOpen ? (
                              <ChevronDown className="w-4 h-4 shrink-0 text-muted-foreground" />
                            ) : (
                              <ChevronRight className="w-4 h-4 shrink-0 text-muted-foreground" />
                            ))}
                          <span className="truncate">{b.batch_name}</span>
                        </div>
                        <div className="text-[11px] text-muted-foreground inline-flex items-center gap-2 mt-0.5">
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {formatDateTime(b.created_at)}
                          </span>
                          {b.network && (
                            <Badge variant="outline" className="uppercase text-[10px] py-0">
                              {b.network}
                            </Badge>
                          )}
                        </div>
                      </div>
                      <Badge
                        variant={isDone ? "secondary" : "default"}
                        className={
                          isDone ? "" : "bg-primary text-primary-foreground"
                        }
                      >
                        {({ pending: "অপেক্ষায়", running: "চলছে", completed: "সম্পন্ন" } as Record<string, string>)[b.status] || "চলছে"}
                      </Badge>
                    </div>

                    <div className="grid grid-cols-4 gap-2 text-center text-xs">
                      <div className="rounded-lg bg-muted/30 p-2">
                        <div className="text-muted-foreground">মোট</div>
                        <div className="font-semibold">{b.total}</div>
                      </div>
                      <div className="rounded-lg bg-primary/10 p-2">
                        <div className="text-muted-foreground inline-flex items-center justify-center gap-1">
                          <CheckCircle2 className="w-3 h-3 text-primary" />
                        </div>
                        <div className="font-semibold text-primary">{b.done}</div>
                      </div>
                      <div className="rounded-lg bg-destructive/10 p-2">
                        <div className="text-muted-foreground inline-flex items-center justify-center gap-1">
                          <XCircle className="w-3 h-3 text-destructive" />
                        </div>
                        <div className="font-semibold text-destructive">
                          {b.failed}
                        </div>
                      </div>
                      <div className="rounded-lg bg-muted/30 p-2">
                        <div className="text-muted-foreground inline-flex items-center justify-center gap-1">
                          <Clock className="w-3 h-3" />
                        </div>
                        <div className="font-semibold">
                          {formatDuration(b.duration_seconds)}
                        </div>
                      </div>
                    </div>

                    <div className="h-1.5 w-full bg-muted/40 rounded-full overflow-hidden">
                      <div
                        className="h-full premium-gradient transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </button>

                  {USE_FIREBASE && isOpen && (
                    <div className="border-t border-border/40 pt-3 space-y-3">
                      {walletsLoading[b.id] ? (
                        <div className="text-center py-4 text-xs text-muted-foreground inline-flex items-center gap-2 w-full justify-center">
                          <Loader2 className="w-4 h-4 animate-spin" />
                          লোড হচ্ছে…
                        </div>
                      ) : (
                        <>
                          {savedFailedCount > 0 && (
                            <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 flex flex-wrap items-center justify-between gap-2">
                              <div className="text-xs flex items-center gap-2">
                                <KeyRound className="w-4 h-4 text-amber-500 shrink-0" />
                                <span>
                                  <strong>{savedFailedCount}</strong> টি ব্যর্থ ওয়ালেটের কী সেভ আছে।
                                </span>
                              </div>
                              <div className="flex items-center gap-2">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => void copyFailedKeys(b.id)}
                                  disabled={Boolean(decryptingBatch[b.id])}
                                >
                                  {decryptingBatch[b.id] ? (
                                    <Loader2 className="w-3.5 h-3.5 mr-1 animate-spin" />
                                  ) : (
                                    <Copy className="w-3.5 h-3.5 mr-1" />
                                  )}
                                  ব্যর্থ কী কপি করুন
                                </Button>
                                <AlertDialog>
                                  <AlertDialogTrigger asChild>
                                    <Button
                                      size="sm"
                                      variant="ghost"
                                      className="text-destructive hover:text-destructive"
                                      disabled={Boolean(clearingBatch[b.id])}
                                    >
                                      <Trash2 className="w-3.5 h-3.5 mr-1" />
                                      কী মুছুন
                                    </Button>
                                  </AlertDialogTrigger>
                                  <AlertDialogContent>
                                    <AlertDialogHeader>
                                      <AlertDialogTitle>সেভ থাকা কী মুছে ফেলবেন?</AlertDialogTitle>
                                      <AlertDialogDescription>
                                        এই ব্যাচের {savedFailedCount} টি ব্যর্থ ওয়ালেটের এনক্রিপ্টেড কী ডাটাবেস থেকে স্থায়ীভাবে মুছে যাবে। আগে কপি করে নিন।
                                      </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                      <AlertDialogCancel>বাতিল</AlertDialogCancel>
                                      <AlertDialogAction
                                        onClick={() => void clearFailedKeys(b.id)}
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
                          <GasResultLists wallets={batchWallets} />
                        </>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default BatchHistory;
