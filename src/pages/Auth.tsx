import { useState } from "react";
import { useNavigate, Link, useSearchParams } from "@/lib/router-compat";
import { oauthReturnPath } from "@/lib/oauth-return-path";
import { ArrowLeft, Loader2, Mail } from "lucide-react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from "firebase/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { auth } from "@/lib/firebase";
import { USE_FIREBASE } from "@/lib/firebase-data";

export default function Auth() {
  const nav = useNavigate();
  const { toast } = useToast();
  const [sp] = useSearchParams();
  const nextPath = oauthReturnPath(sp.get("next"));
  const hasNext = nextPath !== "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [busy, setBusy] = useState(false);

  const handleEmail = async () => {
    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      toast({ title: "ইমেইল ও পাসওয়ার্ড দিন", variant: "destructive" });
      return;
    }
    if (mode === "signup" && password.length < 8) {
      toast({ title: "পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের দিন", variant: "destructive" });
      return;
    }

    setBusy(true);
    try {
      if (USE_FIREBASE) {
        if (mode === "signup") {
          await createUserWithEmailAndPassword(auth, cleanEmail, password);
          try {
            localStorage.setItem("show_verify_guide", "first");
          } catch {
            // noop
          }
          toast({
            title: "অ্যাকাউন্ট তৈরি হয়েছে",
            description: "লগইন হয়েছে — এখনই ব্যবহার করতে পারবেন।",
          });
        } else {
          await signInWithEmailAndPassword(auth, cleanEmail, password);
          toast({ title: "স্বাগতম" });
        }
        if (hasNext) {
          window.location.href = nextPath;
          return;
        }
        nav(mode === "signup" ? "/" : "/account");
        return;
      }

      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            emailRedirectTo: hasNext
              ? new URL(nextPath, window.location.origin).href
              : window.location.origin,
          },
        });
        if (error) throw error;
        try {
          localStorage.setItem("show_verify_guide", "first");
        } catch {
          // noop
        }
        toast({ title: "অ্যাকাউন্ট তৈরি হয়েছে", description: "লগইন হয়েছে।" });
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });
        if (error) throw error;
        toast({ title: "স্বাগতম" });
      }
      if (hasNext) {
        window.location.href = nextPath;
        return;
      }
      nav(mode === "signup" ? "/" : "/account");
    } catch (e: unknown) {
      const code = (e as { code?: string })?.code ?? "";
      const rawMsg = (e as { message?: string })?.message ?? "";
      let desc = rawMsg || "আবার চেষ্টা করুন";
      if (code === "auth/operation-not-allowed") {
        desc = "Firebase Console থেকে Email/Password sign-in চালু করা হয়নি।";
      } else if (code === "auth/email-already-in-use") {
        desc = "এই ইমেইল দিয়ে আগেই অ্যাকাউন্ট খোলা আছে। লগইন করুন।";
      } else if (code === "auth/invalid-credential" || code === "auth/wrong-password") {
        desc = "ইমেইল বা পাসওয়ার্ড ভুল।";
      } else if (code === "auth/user-not-found") {
        desc = "এই ইমেইলে কোনো অ্যাকাউন্ট নেই। নতুন অ্যাকাউন্ট খুলুন।";
      } else if (code === "auth/weak-password") {
        desc = "পাসওয়ার্ড আরও শক্তিশালী দিন (কমপক্ষে ৮ অক্ষর)।";
      } else if (code === "auth/invalid-email") {
        desc = "সঠিক ইমেইল ঠিকানা দিন।";
      }
      toast({
        title: mode === "signup" ? "অ্যাকাউন্ট তৈরি হয়নি" : "লগইন হয়নি",
        description: desc,
        variant: "destructive",
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen aurora-bg relative overflow-hidden flex items-center">
      <div className="pointer-events-none absolute -top-32 -left-24 w-80 h-80 rounded-full bg-primary/25 blur-3xl animate-pulse" />
      <div className="pointer-events-none absolute -bottom-32 -right-24 w-96 h-96 rounded-full bg-accent/30 blur-3xl animate-pulse" />
      <div className="container max-w-md mx-auto px-4 py-8 relative">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6 hover:-translate-x-1 transition-transform"
        >
          <ArrowLeft className="size-4" /> ড্যাশবোর্ডে ফিরুন
        </Link>

        <div className="animate-fade-up rounded-3xl p-[1.5px] bg-gradient-to-br from-primary via-accent to-primary shadow-2xl">
          <div className="rounded-[calc(1.5rem-1.5px)] bg-card/95 backdrop-blur-xl p-6 sm:p-8 space-y-5">
            <div className="text-center space-y-2">
              <div className="mx-auto grid place-items-center w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-accent text-primary-foreground text-2xl font-black shadow-lg">
                G
              </div>
              <h1 className="text-3xl font-black tracking-tight">স্বাগতম</h1>
              <p className="text-sm text-muted-foreground">ইমেইল ও পাসওয়ার্ড দিয়ে লগইন করুন</p>
            </div>

            <Tabs value={mode} onValueChange={(v) => setMode(v as "signin" | "signup")}>
              <TabsList className="grid grid-cols-2 w-full rounded-full h-11">
                <TabsTrigger value="signin" className="rounded-full">
                  লগইন
                </TabsTrigger>
                <TabsTrigger value="signup" className="rounded-full">
                  নতুন অ্যাকাউন্ট
                </TabsTrigger>
              </TabsList>
              <div className="space-y-3 mt-4 animate-fade-up" key={mode}>
                <Input
                  className="h-12 rounded-xl"
                  type="email"
                  placeholder="ইমেইল"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <Input
                  className="h-12 rounded-xl"
                  type="password"
                  placeholder={mode === "signup" ? "পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর)" : "পাসওয়ার্ড"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !busy) void handleEmail();
                  }}
                />
                <Button
                  onClick={handleEmail}
                  disabled={busy}
                  className="premium-btn w-full h-12 rounded-xl text-base font-bold"
                >
                  {busy ? <Loader2 className="size-4 animate-spin" /> : <Mail className="size-4" />}
                  {mode === "signup" ? "অ্যাকাউন্ট তৈরি করুন" : "ইমেইল দিয়ে লগইন"}
                </Button>
              </div>
              <TabsContent value="signin" />
              <TabsContent value="signup" />
            </Tabs>
          </div>
        </div>
      </div>
    </div>
  );
}
