import { useEffect, useState } from "react";
import { Link, Navigate } from "@/lib/router-compat";
import {
  ArrowLeft, Loader2, Square, Sparkles, Send, ExternalLink, Search, Wallet as WalletIcon, Copy,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { auth } from "@/lib/firebase";
import { useAuth } from "@/contexts/AuthContext";
import GasLoader from "./GasLoader";
import CeloBatchSend from "@/components/CeloBatchSend";

type SweepResult = {
  wallet: string;
  ok: boolean;
  tx?: string;
  amount?: string;
  error?: string;
};

export default function Farmer() {
  const { user, session, loading: authLoading } = useAuth();
  const { toast } = useToast();

  // ----- Sweeper state -----
  const [sweepKeys, setSweepKeys] = useState("");
  const [receiver, setReceiver] = useState("");
  const [sweeping, setSweeping] = useState(false);
  const [sweepResults, setSweepResults] = useState<SweepResult[] | null>(null);
  const [sweepSummary, setSweepSummary] = useState<{ total: number; success: number; failed: number; total_swept_celo: string } | null>(null);
  const [sweepProgress, setSweepProgress] = useState<{ done: number; total: number; success: number; failed: number } | null>(null);
  const [activeSweepJobId, setActiveSweepJobId] = useState<string | null>(null);

  // ----- ব্যালেন্স দেখুন state -----
  const [checkInput, setCheckInput] = useState("");
  const [checking, setChecking] = useState(false);
  const [checkProgress, setCheckProgress] = useState<{ done: number; total: number; totalCelo: number } | null>(null);
  const [checkResults, setCheckResults] = useState<{
    total_celo: number; ok: number; errors: number;
    results: { input: string; address?: string; balance?: string; error?: string }[];
  } | null>(null);
  const [onlyNonZero, setOnlyNonZero] = useState(false);
  const checkStopRef = useState(() => ({ stop: false }))[0];

  const runBalanceCheck = async () => {
    const inputs = checkInput.split(/[\s,;\n]+/).map(s => s.trim()).filter(Boolean);
    if (inputs.length === 0) {
      toast({ title: "অন্তত একটি ঠিকানা বা প্রাইভেট কী দিন", variant: "destructive" });
      return;
    }
    if (inputs.length > 50_000) {
      toast({ title: "একবারে সর্বোচ্চ ৫০,০০০টি দিন", variant: "destructive" });
      return;
    }
    checkStopRef.stop = false;
    setChecking(true);
    setCheckResults(null);
    setCheckProgress({ done: 0, total: inputs.length, totalCelo: 0 });
    try {
      let totalCelo = 0;
      let ok = 0;
      let errors = 0;
      const allResults: { input: string; address?: string; balance?: string; error?: string }[] = [];
      const CHUNK = 500;
      for (let i = 0; i < inputs.length; i += CHUNK) {
        if (checkStopRef.stop) {
          toast({ title: "চেক বন্ধ করা হয়েছে", description: `${allResults.length}টি পর্যন্ত চেক হয়েছে।` });
          break;
        }
        const token = await auth.currentUser?.getIdToken();
        if (!token) throw new Error("আবার লগইন করুন");
        const chunk = inputs.slice(i, i + CHUNK);
        const res = await fetch("/api/celo-tools", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ action: "balance_check", inputs: chunk }),
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok) {
          toast({ title: "দেখা যায়নি", description: json?.error || `HTTP ${res.status}`, variant: "destructive" });
          break;
        }
        totalCelo += Number(json.total_celo || 0);
        ok += Number(json.ok || 0);
        errors += Number(json.errors || 0);
        if (Array.isArray(json.results)) allResults.push(...json.results);
        setCheckProgress({ done: Math.min(inputs.length, i + chunk.length), total: inputs.length, totalCelo });
        setCheckResults({ total_celo: totalCelo, ok, errors, results: [...allResults] });
      }
    } catch (e: any) {
      toast({ title: "সংযোগের সমস্যা", description: e?.message || String(e), variant: "destructive" });
    } finally {
      setChecking(false);
    }
  };

  const copyAddresses = async () => {
    if (!checkResults) return;
    const addrs = checkResults.results.filter(r => r.address).map(r => r.address).join("\n");
    await navigator.clipboard.writeText(addrs);
    toast({ title: "ঠিকানা কপি হয়েছে" });
  };

  const copyNonZeroAddresses = async () => {
    if (!checkResults) return;
    const addrs = checkResults.results
      .filter(r => r.address && Number(r.balance || 0) > 0)
      .map(r => r.address)
      .join("\n");
    if (!addrs) {
      toast({ title: "ব্যালেন্স আছে এমন কোনো ঠিকানা নেই", variant: "destructive" });
      return;
    }
    await navigator.clipboard.writeText(addrs);
    const count = addrs.split("\n").length;
    toast({ title: `${count}টি ফান্ডেড ঠিকানা কপি হয়েছে` });
  };

  // Resume any running sweep job on mount, then keep polling without piling up requests
  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    let inFlight = false;

    const fetchActive = async () => {
      if (inFlight || cancelled) return;
      inFlight = true;
      try {
        const token = await auth.currentUser?.getIdToken();
        if (!token) return;
        const res = await fetch("/api/celo-tools", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ action: "sweep_status" }),
        });
        if (!res.ok || cancelled) return;
        const data = await res.json();
        const j = data?.job;
        if (!j || cancelled) return;

        setActiveSweepJobId(j.id);
        setSweepProgress({
          done: j.done || 0,
          total: j.total || 0,
          success: j.ok_count || 0,
          failed: j.failed_count || 0,
        });
        if (Array.isArray(data?.results)) {
          setSweepResults(data.results);
        }
        if (j.status === "running" || j.status === "stopping") {
          setSweeping(true);
        } else {
          setSweeping(false);
          setSweepSummary({
            total: j.total || 0,
            success: j.ok_count || 0,
            failed: j.failed_count || 0,
            total_swept_celo: j.total_swept_celo || "0",
          });
        }
      } catch {
        // Ignore transient poll error.
      } finally {
        inFlight = false;
      }
    };

    fetchActive();
    const iv = setInterval(fetchActive, 4000);
    return () => { cancelled = true; clearInterval(iv); };
  }, [user]);

  const runSweep = async () => {
    const keys = sweepKeys
      .split(/[\s,;\n]+/)
      .map(k => k.trim())
      .filter(k => /^(0x)?[a-fA-F0-9]{64}$/.test(k));
    if (keys.length === 0) {
      toast({ title: "সঠিক প্রাইভেট কী দিন", variant: "destructive" });
      return;
    }
    if (!/^0x[a-fA-F0-9]{40}$/.test(receiver.trim())) {
      toast({ title: "প্রাপকের ঠিকানা ভুল", variant: "destructive" });
      return;
    }
    if (!confirm(`${keys.length}টি ওয়ালেট থেকে CELO সংগ্রহ করে ${receiver.slice(0, 10)}… ঠিকানায় পাঠাবেন?\n\nএটি সার্ভারে চলবে—ফোন বা ইন্টারনেট অফ করলেও কাজ থামবে না।`)) return;

    setSweeping(true);
    setSweepResults(null);
    setSweepSummary(null);
    setSweepProgress({ done: 0, total: keys.length, success: 0, failed: 0 });

    try {
      const token = await auth.currentUser?.getIdToken();
      if (!token) throw new Error("আবার লগইন করুন");
      const res = await fetch("/api/celo-tools", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ action: "sweep_submit", keys, receiver: receiver.trim() }),
      });
      const json = await res.json();
      if (!res.ok || !json?.ok) {
        toast({ title: "শুরু করা যায়নি", description: json?.error || `HTTP ${res.status}`, variant: "destructive" });
        setSweeping(false);
        return;
      }
      setActiveSweepJobId(json.job_id);
      setSweepKeys("");
      toast({
        title: "সংগ্রহ শুরু হয়েছে",
        description: `${json.total}টি ওয়ালেট সার্ভারে চলছে। ফোন বা ইন্টারনেট বন্ধ করলেও কাজ চলবে।`,
      });
    } catch (e: any) {
      toast({ title: "সংযোগের সমস্যা", description: e?.message || String(e), variant: "destructive" });
      setSweeping(false);
    }
  };

  const stopSweep = async () => {
    if (!activeSweepJobId) return;
    if (!confirm("চলতি সংগ্রহ বন্ধ করবেন? অপেক্ষায় থাকা ওয়ালেটগুলো পাঠানো হবে না।")) return;
    try {
      const token = await auth.currentUser?.getIdToken();
      if (!token) throw new Error("আবার লগইন করুন");
      const res = await fetch("/api/celo-tools", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ action: "sweep_stop", job_id: activeSweepJobId }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json?.error || `HTTP ${res.status}`);
      setSweeping(false);
      toast({ title: "সংগ্রহ বন্ধ হয়েছে" });
    } catch (e: any) {
      toast({ title: "বন্ধ করা যায়নি", description: e?.message || String(e), variant: "destructive" });
    }
  };

  if (authLoading) {
    return <div className="min-h-screen flex items-center justify-center">
      <Loader2 className="size-6 animate-spin text-muted-foreground" />
    </div>;
  }
  if (!user) return <Navigate to="/auth?next=/farmer" replace />;

  return (
    <div className="min-h-screen aurora-bg pb-12">
      <div className="container max-w-4xl mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-6">
          <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="size-4" /> ড্যাশবোর্ড
          </Link>
          <Badge variant="outline" className="gap-1">
            <Sparkles className="size-3" /> CELO সুবিধা
          </Badge>
        </div>

        <Tabs defaultValue="bulksend" className="space-y-4">
          <TabsList className="w-full grid grid-cols-4">
            <TabsTrigger value="gasloader">গ্যাস নিন</TabsTrigger>
            <TabsTrigger value="bulksend">CELO পাঠান</TabsTrigger>
            <TabsTrigger value="sweeper">CELO সংগ্রহ</TabsTrigger>
            <TabsTrigger value="check">ব্যালেন্স</TabsTrigger>
          </TabsList>

          {/* ============ GAS LOADER (embedded) ============ */}
          <TabsContent value="gasloader" className="space-y-4">
            <div className="-mx-4">
              <GasLoader />
            </div>
          </TabsContent>

          <TabsContent value="bulksend" className="space-y-4">
            <CeloBatchSend />
          </TabsContent>

          <TabsContent value="sweeper" className="space-y-4">
            <Card className="glass-card-elevated">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Send className="size-5" /> একসাথে CELO সংগ্রহ
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">
                    প্রাপকের ঠিকানা
                  </label>
                  <Input
                    value={receiver}
                    onChange={e => setReceiver(e.target.value)}
                    placeholder="0x..."
                    className="font-mono text-xs"
                    disabled={sweeping}
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">
                    প্রতি লাইনে একটি প্রাইভেট কী
                  </label>
                  <Textarea
                    value={sweepKeys}
                    onChange={e => setSweepKeys(e.target.value)}
                    placeholder="0xabc...&#10;0xdef...&#10;0x123..."
                    rows={8}
                    className="font-mono text-xs"
                    disabled={sweeping}
                  />
                  <p className="text-[11px] text-muted-foreground mt-1">
                    গ্যাসের খরচ বাদ দিয়ে CELO প্রাপকের কাছে যাবে।
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button onClick={runSweep} disabled={sweeping} className="flex-1">
                    {sweeping ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
                    {sweeping ? "সংগ্রহ হচ্ছে…" : "CELO সংগ্রহ করুন"}
                  </Button>
                  {sweeping && activeSweepJobId && (
                    <Button onClick={stopSweep} variant="destructive">
                      <Square className="size-4" /> বন্ধ করুন
                    </Button>
                  )}
                </div>
                <p className="text-[11px] text-muted-foreground -mt-1">
                  শুরু হওয়ার পর পেজ বন্ধ করলেও বা ফোন/ইন্টারনেট অফ করলেও সার্ভারে CELO সংগ্রহ চলতেই থাকবে।
                </p>

                {sweepProgress && sweeping && (
                  <div className="mt-2 p-3 rounded bg-muted/40 border border-border">
                    <div className="flex items-center justify-between text-xs mb-2">
                      <span className="text-muted-foreground">বর্তমান অগ্রগতি</span>
                      <span className="font-mono">{sweepProgress.done} / {sweepProgress.total}</span>
                    </div>
                    <div className="h-2 w-full bg-muted rounded overflow-hidden">
                      <div
                        className="h-full bg-primary transition-all"
                        style={{ width: `${sweepProgress.total ? (sweepProgress.done / sweepProgress.total) * 100 : 0}%` }}
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-2 mt-3 text-center">
                      <div>
                        <p className="text-sm font-bold text-success">{sweepProgress.success}</p>
                        <p className="text-[10px] text-muted-foreground uppercase">সম্পন্ন</p>
                      </div>
                      <div>
                        <p className="text-sm font-bold text-destructive">{sweepProgress.failed}</p>
                        <p className="text-[10px] text-muted-foreground uppercase">ব্যর্থ</p>
                      </div>
                      <div>
                        <p className="text-sm font-bold">{sweepProgress.total - sweepProgress.done}</p>
                        <p className="text-[10px] text-muted-foreground uppercase">বাকি</p>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {sweepSummary && (
              <Card className="glass-card">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">সংগ্রহের ফলাফল</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 gap-2 mb-4 text-center">
                    <div className="p-2 rounded bg-muted/40 border border-border">
                      <p className="text-lg font-bold text-success">{sweepSummary.success}</p>
                      <p className="text-[10px] text-muted-foreground uppercase">সফল</p>
                    </div>
                    <div className="p-2 rounded bg-muted/40 border border-border">
                      <p className="text-lg font-bold text-destructive">{sweepSummary.failed}</p>
                      <p className="text-[10px] text-muted-foreground uppercase">ব্যর্থ</p>
                    </div>
                    <div className="p-2 rounded bg-muted/40 border border-border">
                      <p className="text-lg font-bold">{Number(sweepSummary.total_swept_celo).toFixed(4)}</p>
                      <p className="text-[10px] text-muted-foreground uppercase">CELO sent</p>
                    </div>
                  </div>
                  <div className="space-y-1.5 max-h-[400px] overflow-y-auto pr-1">
                    {(sweepResults || []).slice(0, 300).map((r, i) => (
                      <div key={i} className="p-2 rounded bg-muted/40 border border-border text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono truncate">{r.wallet}</span>
                          {r.ok ? (
                            <Badge variant="default" className="text-[10px]">{Number(r.amount).toFixed(4)} CELO</Badge>
                          ) : (
                            <Badge variant="destructive" className="text-[10px]">ব্যর্থ</Badge>
                          )}
                        </div>
                        {r.tx && (
                          <a href={`https://celoscan.io/tx/${r.tx}`} target="_blank" rel="noreferrer" className="text-[11px] text-primary hover:underline inline-flex items-center gap-1 mt-1">
                            <ExternalLink className="size-3" /> tx
                          </a>
                        )}
                        {r.error && <p className="text-[11px] text-destructive/80 mt-1 break-words">{r.error}</p>}
                      </div>
                    ))}
                    {(sweepResults || []).length > 300 && (
                      <p className="text-[11px] text-muted-foreground text-center pt-1">
                        মোট {(sweepResults || []).length}টির মধ্যে প্রথম ৩০০টি দেখানো হচ্ছে।
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* ============ BALANCE CHECK TAB ============ */}
          <TabsContent value="check" className="space-y-4">
            <Card className="glass-card-elevated">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Search className="size-5" /> Wallet CELO balance check
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">
                    প্রতি লাইনে একটি ঠিকানা বা প্রাইভেট কী দিন (১০,০০০+ দেওয়া যাবে)
                  </label>
                  <Textarea
                    value={checkInput}
                    onChange={e => setCheckInput(e.target.value)}
                    placeholder="0xabc... (address)&#10;0xdef... (private key)&#10;..."
                    rows={8}
                    className="font-mono text-xs"
                    disabled={checking}
                  />
                  <p className="text-[11px] text-muted-foreground mt-1">
                    ঠিকানা অথবা প্রাইভেট কী দিয়ে একসাথে ১০,০০০+ ব্যালেন্স দ্রুত দেখা যাবে।
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button onClick={runBalanceCheck} disabled={checking} className="flex-1">
                    {checking ? <Loader2 className="size-4 animate-spin" /> : <Search className="size-4" />}
                    {checking
                      ? checkProgress
                        ? `দেখা হচ্ছে… (${checkProgress.done}/${checkProgress.total})`
                        : "দেখা হচ্ছে…"
                      : "ব্যালেন্স দেখুন"}
                  </Button>
                  {checking && (
                    <Button variant="destructive" onClick={() => { checkStopRef.stop = true; }}>
                      <Square className="size-4" /> বন্ধ
                    </Button>
                  )}
                </div>

                {checking && checkProgress && checkProgress.total > 0 && (
                  <div className="p-2.5 rounded bg-muted/40 border border-border">
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="text-muted-foreground">চেক চলছে</span>
                      <span className="font-mono">{checkProgress.done} / {checkProgress.total}</span>
                    </div>
                    <div className="h-2 w-full bg-muted rounded overflow-hidden">
                      <div
                        className="h-full bg-primary transition-all"
                        style={{ width: `${(checkProgress.done / checkProgress.total) * 100}%` }}
                      />
                    </div>
                  </div>
                )}

                {checkResults && (
                  <div className="space-y-3">
                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div className="p-2 rounded bg-primary/10 border border-primary/20">
                        <p className="text-lg font-bold text-primary">
                          {checkResults.total_celo.toFixed(4)}
                        </p>
                        <p className="text-[10px] text-muted-foreground uppercase">মোট CELO</p>
                      </div>
                      <div className="p-2 rounded bg-muted/40 border border-border">
                        <p className="text-lg font-bold text-success">{checkResults.ok}</p>
                        <p className="text-[10px] text-muted-foreground uppercase">Wallets</p>
                      </div>
                      <div className="p-2 rounded bg-muted/40 border border-border">
                        <p className="text-lg font-bold text-destructive">{checkResults.errors}</p>
                        <p className="text-[10px] text-muted-foreground uppercase">ভুল</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <Button onClick={copyAddresses} variant="outline" size="sm">
                        <Copy className="size-3.5" /> সব ঠিকানা কপি
                      </Button>
                      <Button onClick={copyNonZeroAddresses} variant="outline" size="sm">
                        <Copy className="size-3.5" /> ব্যালেন্স &gt; ০ কপি
                      </Button>
                    </div>

                    <div className="flex items-center justify-between text-xs">
                      <button
                        type="button"
                        onClick={() => setOnlyNonZero(v => !v)}
                        className="text-primary hover:underline"
                      >
                        {onlyNonZero ? "সবগুলো দেখান" : "শুধু ব্যালেন্স > ০ দেখান"}
                      </button>
                      <span className="text-muted-foreground">
                        {checkResults.results.filter(r => Number(r.balance || 0) > 0).length}টি ফান্ডেড
                      </span>
                    </div>

                    {(() => {
                      const filtered = onlyNonZero
                        ? checkResults.results.filter(r => Number(r.balance || 0) > 0)
                        : checkResults.results;
                      return (
                        <div className="space-y-1.5 max-h-[420px] overflow-y-auto pr-1">
                          {filtered.slice(0, 300).map((r, i) => (
                            <div key={i} className="p-2 rounded bg-muted/40 border border-border text-xs">
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-mono truncate flex items-center gap-1.5">
                                  <WalletIcon className="size-3 text-muted-foreground shrink-0" />
                                  {r.address || r.input.slice(0, 14) + "…"}
                                </span>
                                {r.balance !== undefined ? (
                                  <Badge variant="default" className="text-[10px] shrink-0">
                                    {Number(r.balance).toFixed(4)} CELO
                                  </Badge>
                                ) : (
                                  <Badge variant="destructive" className="text-[10px] shrink-0">
                                    {r.error || "error"}
                                  </Badge>
                                )}
                              </div>
                            </div>
                          ))}
                          {filtered.length > 300 && (
                            <p className="text-[11px] text-muted-foreground text-center pt-1">
                              মোট {filtered.length}টির মধ্যে প্রথম ৩০০টি দেখানো হচ্ছে—কপি বাটনে সব কপি হবে।
                            </p>
                          )}
                        </div>
                      );
                    })()}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
