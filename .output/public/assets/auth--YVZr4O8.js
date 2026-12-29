import { r as __toESM } from "./rolldown-runtime-nwr4M8im.js";
import { $ as useToast, M as createLucideIcon, Ot as require_react, b as signInWithEmailAndPassword, i as Link, o as useNavigate, s as useSearchParams, v as auth, xt as require_jsx_runtime, y as createUserWithEmailAndPassword } from "./index-Bwpj7AK4.js";
import { t as ArrowLeft } from "./arrow-left-Jt_7FY3L.js";
import { t as LoaderCircle } from "./loader-circle-CJTxTknr.js";
import { t as Button } from "./button-CYy9rxc4.js";
import { t as Input } from "./input-o01aGLZQ.js";
import { i as TabsTrigger, n as TabsContent, r as TabsList, t as Tabs } from "./tabs-CH8QIRJz.js";
/**
* @license lucide-react v0.575.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Mail = createLucideIcon("mail", [["path", {
	d: "m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7",
	key: "132q7q"
}], ["rect", {
	x: "2",
	y: "4",
	width: "20",
	height: "16",
	rx: "2",
	key: "izxlao"
}]]);
// src/lib/oauth-return-path.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
function oauthReturnPath(value) {
	if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//") || /[\\\u0000-\u001f\u007f]/.test(value)) return "/";
	const origin = "https://app.invalid";
	try {
		const target = new URL(value, origin);
		if (target.origin !== origin || target.pathname.startsWith("//")) return "/";
		return target.pathname + target.search + target.hash;
	} catch {
		return "/";
	}
}
// src/pages/Auth.tsx
var import_jsx_runtime = require_jsx_runtime();
function Auth() {
	const nav = useNavigate();
	const { toast } = useToast();
	const [sp] = useSearchParams();
	const nextPath = oauthReturnPath(sp.get("next"));
	const hasNext = nextPath !== "/";
	const [email, setEmail] = import_react.useState("");
	const [password, setPassword] = import_react.useState("");
	const [mode, setMode] = import_react.useState("signin");
	const [busy, setBusy] = import_react.useState(false);
	const handleEmail = async () => {
		const cleanEmail = email.trim();
		if (!cleanEmail || !password) {
			toast({
				title: "ইমেইল ও পাসওয়ার্ড দিন",
				variant: "destructive"
			});
			return;
		}
		if (mode === "signup" && password.length < 8) {
			toast({
				title: "পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের দিন",
				variant: "destructive"
			});
			return;
		}
		setBusy(true);
		try {
			if (mode === "signup") {
				await createUserWithEmailAndPassword(auth, cleanEmail, password);
				try {
					localStorage.setItem("show_verify_guide", "first");
				} catch {}
				toast({
					title: "অ্যাকাউন্ট তৈরি হয়েছে",
					description: "লগইন হয়েছে — এখনই ব্যবহার করতে পারবেন।"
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
		} catch (e) {
			const code = e?.code ?? "";
			let desc = (e?.message ?? "") || "আবার চেষ্টা করুন";
			if (code === "auth/operation-not-allowed") desc = "Firebase Console থেকে Email/Password sign-in চালু করা হয়নি।";
			else if (code === "auth/email-already-in-use") desc = "এই ইমেইল দিয়ে আগেই অ্যাকাউন্ট খোলা আছে। লগইন করুন।";
			else if (code === "auth/invalid-credential" || code === "auth/wrong-password") desc = "ইমেইল বা পাসওয়ার্ড ভুল।";
			else if (code === "auth/user-not-found") desc = "এই ইমেইলে কোনো অ্যাকাউন্ট নেই। নতুন অ্যাকাউন্ট খুলুন।";
			else if (code === "auth/weak-password") desc = "পাসওয়ার্ড আরও শক্তিশালী দিন (কমপক্ষে ৮ অক্ষর)।";
			else if (code === "auth/invalid-email") desc = "সঠিক ইমেইল ঠিকানা দিন।";
			toast({
				title: mode === "signup" ? "অ্যাকাউন্ট তৈরি হয়নি" : "লগইন হয়নি",
				description: desc,
				variant: "destructive"
			});
		} finally {
			setBusy(false);
		}
	};
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "min-h-screen aurora-bg relative overflow-hidden flex items-center",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsx("div", { className: "pointer-events-none absolute -top-32 -left-24 w-80 h-80 rounded-full bg-primary/25 blur-3xl animate-pulse" }),
			/* @__PURE__ */ import_jsx_runtime.jsx("div", { className: "pointer-events-none absolute -bottom-32 -right-24 w-96 h-96 rounded-full bg-accent/30 blur-3xl animate-pulse" }),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "container max-w-md mx-auto px-4 py-8 relative",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
					to: "/",
					className: "inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6 hover:-translate-x-1 transition-transform",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(ArrowLeft, { className: "size-4" }), " ড্যাশবোর্ডে ফিরুন"]
				}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "animate-fade-up rounded-3xl p-[1.5px] bg-gradient-to-br from-primary via-accent to-primary shadow-2xl",
					children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "rounded-[calc(1.5rem-1.5px)] bg-card/95 backdrop-blur-xl p-6 sm:p-8 space-y-5",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "text-center space-y-2",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "mx-auto grid place-items-center w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-accent text-primary-foreground text-2xl font-black shadow-lg",
									children: "G"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
									className: "text-3xl font-black tracking-tight",
									children: "স্বাগতম"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "text-sm text-muted-foreground",
									children: "ইমেইল ও পাসওয়ার্ড দিয়ে লগইন করুন"
								})
							]
						}), /* @__PURE__ */ import_jsx_runtime.jsxs(Tabs, {
							value: mode,
							onValueChange: (v) => setMode(v),
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsxs(TabsList, {
									className: "grid grid-cols-2 w-full rounded-full h-11",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(TabsTrigger, {
										value: "signin",
										className: "rounded-full",
										children: "লগইন"
									}), /* @__PURE__ */ import_jsx_runtime.jsx(TabsTrigger, {
										value: "signup",
										className: "rounded-full",
										children: "নতুন অ্যাকাউন্ট"
									})]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "space-y-3 mt-4 animate-fade-up",
									children: [
										/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
											className: "h-12 rounded-xl",
											type: "email",
											placeholder: "ইমেইল",
											value: email,
											onChange: (e) => setEmail(e.target.value)
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
											className: "h-12 rounded-xl",
											type: "password",
											placeholder: mode === "signup" ? "পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর)" : "পাসওয়ার্ড",
											value: password,
											onChange: (e) => setPassword(e.target.value),
											onKeyDown: (e) => {
												if (e.key === "Enter" && !busy) handleEmail();
											}
										}),
										/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
											onClick: handleEmail,
											disabled: busy,
											className: "premium-btn w-full h-12 rounded-xl text-base font-bold",
											children: [busy ? /* @__PURE__ */ import_jsx_runtime.jsx(LoaderCircle, { className: "size-4 animate-spin" }) : /* @__PURE__ */ import_jsx_runtime.jsx(Mail, { className: "size-4" }), mode === "signup" ? "অ্যাকাউন্ট তৈরি করুন" : "ইমেইল দিয়ে লগইন"]
										})
									]
								}, mode),
								/* @__PURE__ */ import_jsx_runtime.jsx(TabsContent, { value: "signin" }),
								/* @__PURE__ */ import_jsx_runtime.jsx(TabsContent, { value: "signup" })
							]
						})]
					})
				})]
			})
		]
	});
}
// src/routes/auth.tsx?tsr-split=component
var SplitComponent = Auth;
export { SplitComponent as component };
