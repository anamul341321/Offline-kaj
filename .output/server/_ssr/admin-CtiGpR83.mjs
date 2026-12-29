import { r as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { t as Button } from "./button-BCorjM9S.mjs";
import { t as Input } from "./input-B5WSUJMv.mjs";
import { t as Textarea } from "./textarea-H17uKgJx.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, o as Switch, r as SelectItem, t as Select } from "./select-BspPlHDv.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { B as History, F as Lock, J as Clock, P as LogIn, R as Key, T as PowerOff, V as Fuel, X as CircleX, Z as CircleCheck, b as Search, h as Shield, k as MessageSquare, l as TriangleAlert, m as Smartphone, ot as ArrowRight, s as Users, u as Trash2, w as Power, x as Save } from "../_libs/lucide-react.mjs";
import { t as Link } from "./router-CcV7I86e.mjs";
import { n as useServerFn, t as createSsrRpc } from "./createSsrRpc-DrxYDLIm.mjs";
import { i as createServerFn } from "./server-BRxPw4fF.mjs";
import { U as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
// node_modules/.nitro/vite/services/ssr/assets/admin-CtiGpR83.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var adminListGroups = createServerFn({ method: "POST" }).inputValidator((d) => d).handler(createSsrRpc("69363c381ca24a6b94042b154ac7d0cefd36414ae437251fbd2a4b2ae613626f"));
var adminCheckKeys = createServerFn({ method: "POST" }).inputValidator((d) => d).handler(createSsrRpc("a9b68487bfecaa3587e7f272312cbb53d9079a3af43e9b6d02555e4fa8fedf0a"));
function AdminKeyChecker({ password }) {
	const listFn = useServerFn(adminListGroups);
	const checkFn = useServerFn(adminCheckKeys);
	const [users, setUsers] = import_react.useState(null);
	const [loading, setLoading] = import_react.useState(false);
	const [selected, setSelected] = import_react.useState(null);
	const [text, setText] = import_react.useState("");
	const [checking, setChecking] = import_react.useState(false);
	const [results, setResults] = import_react.useState(null);
	const load = async () => {
		setLoading(true);
		try {
			setUsers(await listFn({ data: { password } }));
		} catch (e) {
			toast.error(e?.message || "Failed");
		}
		setLoading(false);
	};
	const check = async () => {
		const items = text.split(/[\s,]+/).map((s) => s.trim()).filter(Boolean);
		if (!selected || items.length === 0) {
			toast.error("Select a group and paste keys");
			return;
		}
		setChecking(true);
		try {
			setResults(await checkFn({ data: {
				password,
				group_id: selected,
				items
			} }));
		} catch (e) {
			toast.error(e?.message || "Failed");
		}
		setChecking(false);
	};
	const count = (s) => results?.filter((r) => r.status === s).length ?? 0;
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "glass-card rounded-2xl p-5 space-y-4 animate-slide-up",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "flex items-center gap-3",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "h-10 w-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shrink-0",
					children: /* @__PURE__ */ import_jsx_runtime.jsx(Users, { className: "h-5 w-5 text-primary-foreground" })
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "min-w-0",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "font-bold text-foreground",
						children: "User Groups & Key Checker"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-xs text-muted-foreground",
						children: "See each user's group key count and check whether your keys are in a group."
					})]
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx(Button, {
				onClick: load,
				disabled: loading,
				className: "w-full rounded-2xl",
				children: loading ? "Loading..." : users ? "Refresh" : "Load User Groups"
			}),
			users && users.length === 0 && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
				className: "text-sm text-muted-foreground text-center",
				children: "No groups found."
			}),
			users?.map((u) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "rounded-xl border border-border/60 p-3 space-y-2",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "text-sm font-semibold text-foreground break-all",
					children: u.label
				}), u.groups.map((g) => /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
					onClick: () => {
						setSelected(g.id);
						setResults(null);
					},
					className: `w-full flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm transition ${selected === g.id ? "bg-primary/15 ring-1 ring-primary" : "bg-muted/40 hover:bg-muted"}`,
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
						className: "min-w-0 truncate",
						children: [
							g.name,
							" ",
							/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
								className: "text-xs text-muted-foreground uppercase",
								children: ["· ", g.network]
							})
						]
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
						className: "font-bold text-primary shrink-0",
						children: [g.key_count, " keys"]
					})]
				}, g.id))]
			}, u.user_id)),
			selected && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "space-y-3",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx(Textarea, {
					value: text,
					onChange: (e) => setText(e.target.value),
					placeholder: "Paste private keys or wallet addresses (one per line)",
					className: "min-h-[120px] font-mono text-xs"
				}), /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
					onClick: check,
					disabled: checking,
					className: "w-full rounded-2xl gap-2",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx(Search, { className: "h-4 w-4" }),
						" ",
						checking ? "Checking..." : "Check in Selected Group"
					]
				})]
			}),
			results && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "space-y-2",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "grid grid-cols-3 gap-2 text-center text-xs",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "rounded-lg bg-success/15 p-2",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-lg font-bold text-success",
								children: count("found")
							}), "Found"]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "rounded-lg bg-destructive/15 p-2",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-lg font-bold text-destructive",
								children: count("missing")
							}), "Not found"]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "rounded-lg bg-muted p-2",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-lg font-bold",
								children: count("invalid")
							}), "Invalid"]
						})
					]
				}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "max-h-72 overflow-auto space-y-1",
					children: results.map((r, i) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex items-center gap-2 rounded-lg bg-muted/40 px-2 py-1.5 text-xs font-mono",
						children: [r.status === "found" ? /* @__PURE__ */ import_jsx_runtime.jsx(CircleCheck, { className: "h-4 w-4 text-success shrink-0" }) : r.status === "missing" ? /* @__PURE__ */ import_jsx_runtime.jsx(CircleX, { className: "h-4 w-4 text-destructive shrink-0" }) : /* @__PURE__ */ import_jsx_runtime.jsx(TriangleAlert, { className: "h-4 w-4 text-muted-foreground shrink-0" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: "break-all",
							children: r.address || r.input + "…"
						})]
					}, i))
				})]
			})
		]
	});
}
function AdminClaimConnection({ password }) {
	const [users, setUsers] = import_react.useState([]);
	const [owner, setOwner] = import_react.useState("");
	const [account, setAccount] = import_react.useState("");
	const [permitted, setPermitted] = import_react.useState([]);
	const [busy, setBusy] = import_react.useState(false);
	const [tokenSet, setTokenSet] = import_react.useState(null);
	async function load(save = false, byAccount = false, removeId) {
		setBusy(true);
		try {
			const res = await fetch("/api/claim-app-connect", {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					"x-admin-password": password
				},
				body: JSON.stringify(removeId ? {
					ownerId: removeId,
					enabled: false
				} : save ? byAccount ? { account } : { ownerId: owner } : {})
			});
			if (!res.ok) throw new Error(res.status === 404 ? await res.text() : "সংযোগের তথ্য পাওয়া যায়নি");
			const data = await res.json();
			setUsers(data.users);
			setTokenSet(data.tokenSet);
			setPermitted(data.permitted);
			if (save) toast.success(removeId ? "নতুন চাবি পাওয়ার অনুমতি বন্ধ হয়েছে" : "চাবি গ্রহণের অনুমতি দেওয়া হয়েছে");
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "সংযোগের তথ্য পাওয়া যায়নি");
		} finally {
			setBusy(false);
		}
	}
	return /* @__PURE__ */ import_jsx_runtime.jsxs("section", {
		className: "border-y border-border py-5 space-y-3",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
				className: "font-semibold text-foreground",
				children: "অন্য অ্যাপের অটো-ক্লেম সংযোগ"
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("p", {
				className: "text-sm text-muted-foreground",
				children: "Celo ও XDC · সকাল ৬টা, বিকেল ৪টা, সন্ধ্যা ৬টা"
			}),
			permitted.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "divide-y divide-border",
				children: permitted.map((user) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex items-center justify-between gap-3 py-3",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
						className: "text-sm text-foreground break-all min-w-0",
						children: user.email || user.wallet_address || user.display_name
					}), /* @__PURE__ */ import_jsx_runtime.jsx(Button, {
						className: "shrink-0",
						variant: "outline",
						size: "sm",
						disabled: busy,
						onClick: () => load(true, false, user.id),
						children: "অনুমতি বন্ধ"
					})]
				}, user.id))
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
				"aria-label": "অনুমতি দেওয়ার ইমেইল বা ওয়ালেট",
				placeholder: "ইমেইল বা সংযুক্ত ওয়ালেটের ঠিকানা",
				value: account,
				onChange: (event) => setAccount(event.target.value),
				maxLength: 254
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx(Button, {
				disabled: busy || !account.trim(),
				onClick: () => load(true, true),
				children: "এই অ্যাকাউন্টকে অনুমতি দিন"
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx(Button, {
				variant: "outline",
				disabled: busy,
				onClick: () => load(),
				children: "অ্যাকাউন্ট দেখুন"
			}),
			!!users.length && /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsxs(Select, {
				value: owner,
				onValueChange: setOwner,
				children: [/* @__PURE__ */ import_jsx_runtime.jsx(SelectTrigger, {
					"aria-label": "চাবি গ্রহণের অ্যাকাউন্ট",
					children: /* @__PURE__ */ import_jsx_runtime.jsx(SelectValue, { placeholder: "যার অ্যাকাউন্টে ক্লেম হবে" })
				}), /* @__PURE__ */ import_jsx_runtime.jsx(SelectContent, { children: users.map((user) => /* @__PURE__ */ import_jsx_runtime.jsx(SelectItem, {
					value: user.id,
					children: user.email || user.wallet_address || user.display_name || user.id.slice(0, 8)
				}, user.id)) })]
			}), /* @__PURE__ */ import_jsx_runtime.jsx(Button, {
				disabled: busy || !owner,
				onClick: () => load(true),
				children: "এই অ্যাকাউন্ট সংযুক্ত করুন"
			})] }),
			tokenSet !== null && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
				className: "text-sm text-muted-foreground",
				children: tokenSet ? "গোপন সংযোগ চাবি সংরক্ষিত আছে" : "গোপন সংযোগ চাবি এখনো সংরক্ষিত হয়নি"
			})
		]
	});
}
var EDGE_FUNCTION_BASE = `https://eggsmcumkhwomccnjlku.supabase.co/functions/v1`;
function Admin() {
	const [authenticated, setAuthenticated] = import_react.useState(false);
	const [password, setPassword] = import_react.useState("");
	const [noticeMessage, setNoticeMessage] = import_react.useState("");
	const [gasLoaderEnabled, setGasLoaderEnabled] = import_react.useState(true);
	const [mobileRechargeEnabled, setMobileRechargeEnabled] = import_react.useState(true);
	const [allToolsEnabled, setAllToolsEnabled] = import_react.useState(true);
	const [togglingAll, setTogglingAll] = import_react.useState(false);
	const [secretToolsPassword, setSecretToolsPassword] = import_react.useState("");
	const [savingSecretPw, setSavingSecretPw] = import_react.useState(false);
	const [dailyClaimPassword, setDailyClaimPassword] = import_react.useState("");
	const [savingDailyPw, setSavingDailyPw] = import_react.useState(false);
	const [purgingGroups, setPurgingGroups] = import_react.useState(false);
	const [togglingLoader, setTogglingLoader] = import_react.useState(false);
	const [togglingRecharge, setTogglingRecharge] = import_react.useState(false);
	const [saving, setSaving] = import_react.useState(false);
	const [requests, setRequests] = import_react.useState([]);
	const [loadingRequests, setLoadingRequests] = import_react.useState(false);
	const handleLogin = async () => {
		const pw = password.trim();
		if (!pw) return;
		try {
			const res = await fetch(`${EDGE_FUNCTION_BASE}/admin-settings`, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					"x-admin-password": pw
				},
				body: JSON.stringify({})
			});
			if (res.ok) {
				setAuthenticated(true);
				const data = await res.json();
				setNoticeMessage(data.notice_message || "");
				setGasLoaderEnabled(data.gas_loader_enabled !== false);
				setMobileRechargeEnabled(data.mobile_recharge_enabled !== false);
				setAllToolsEnabled(data.all_tools_enabled !== false);
				setSecretToolsPassword(data.secret_tools_password || "");
				setDailyClaimPassword(data.daily_claim_password || "");
				sessionStorage.setItem("gl_admin_pw", pw);
				toast.success("Admin login successful ✅");
				fetchRequests();
			} else toast.error("Wrong password ❌");
		} catch {
			toast.error("Server error");
		}
	};
	const toggleGasLoader = async (next) => {
		setTogglingLoader(true);
		setGasLoaderEnabled(next);
		try {
			if ((await fetch(`${EDGE_FUNCTION_BASE}/admin-settings`, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					"x-admin-password": password.trim()
				},
				body: JSON.stringify({ gas_loader_enabled: next })
			})).ok) toast.success(next ? "Gas loader enabled ✅" : "Gas loader disabled 🚫");
			else {
				setGasLoaderEnabled(!next);
				toast.error("Failed to update");
			}
		} catch {
			setGasLoaderEnabled(!next);
			toast.error("Server error");
		}
		setTogglingLoader(false);
	};
	const toggleMobileRecharge = async (next) => {
		setTogglingRecharge(true);
		setMobileRechargeEnabled(next);
		try {
			if ((await fetch(`${EDGE_FUNCTION_BASE}/admin-settings`, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					"x-admin-password": password.trim()
				},
				body: JSON.stringify({ mobile_recharge_enabled: next })
			})).ok) toast.success(next ? "Mobile recharge enabled ✅" : "Mobile recharge hidden 🚫");
			else {
				setMobileRechargeEnabled(!next);
				toast.error("Failed to update");
			}
		} catch {
			setMobileRechargeEnabled(!next);
			toast.error("Server error");
		}
		setTogglingRecharge(false);
	};
	const toggleAllTools = async (next) => {
		setTogglingAll(true);
		setAllToolsEnabled(next);
		try {
			if ((await fetch(`${EDGE_FUNCTION_BASE}/admin-settings`, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					"x-admin-password": password.trim()
				},
				body: JSON.stringify({ all_tools_enabled: next })
			})).ok) toast.success(next ? "All services are live ✅" : "Everything temporarily OFF 🚫");
			else {
				setAllToolsEnabled(!next);
				toast.error("Failed to update");
			}
		} catch {
			setAllToolsEnabled(!next);
			toast.error("Server error");
		}
		setTogglingAll(false);
	};
	const fetchRequests = async () => {
		setLoadingRequests(true);
		try {
			const res = await fetch(`${EDGE_FUNCTION_BASE}/recharge-request`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					action: "admin",
					password: password.trim()
				})
			});
			if (res.ok) {
				const data = await res.json();
				setRequests(Array.isArray(data) ? data : []);
			} else setRequests([]);
		} catch {
			setRequests([]);
		}
		setLoadingRequests(false);
	};
	const saveNotice = async () => {
		setSaving(true);
		try {
			if ((await fetch(`${EDGE_FUNCTION_BASE}/admin-settings`, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					"x-admin-password": password.trim()
				},
				body: JSON.stringify({ notice_message: noticeMessage })
			})).ok) toast.success("Notice saved ✅");
		} catch {}
		setSaving(false);
	};
	const saveSecretToolsPassword = async () => {
		const pw = secretToolsPassword.trim();
		if (pw.length < 4) {
			toast.error("Password must be at least 4 characters");
			return;
		}
		setSavingSecretPw(true);
		try {
			const res = await fetch(`${EDGE_FUNCTION_BASE}/admin-settings`, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					"x-admin-password": password.trim()
				},
				body: JSON.stringify({ secret_tools_password: pw })
			});
			if (res.ok) toast.success("Secret tools password updated ✅ All devices will be locked out.");
			else {
				const j = await res.json().catch(() => ({}));
				toast.error(j?.error || "Failed to update password");
			}
		} catch {
			toast.error("Server error");
		}
		setSavingSecretPw(false);
	};
	const saveDailyClaimPassword = async () => {
		const pw = dailyClaimPassword.trim();
		if (pw.length < 4) {
			toast.error("Password must be at least 4 characters");
			return;
		}
		setSavingDailyPw(true);
		try {
			const res = await fetch(`${EDGE_FUNCTION_BASE}/admin-settings`, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					"x-admin-password": password.trim()
				},
				body: JSON.stringify({ daily_claim_password: pw })
			});
			if (res.ok) toast.success("Daily Claim password updated ✅ All devices will be locked out.");
			else {
				const j = await res.json().catch(() => ({}));
				toast.error(j?.error || "Failed to update password");
			}
		} catch {
			toast.error("Server error");
		}
		setSavingDailyPw(false);
	};
	const purgeAllGroups = async () => {
		if (!window.confirm("Delete ALL Daily Auto Claim groups, wallets and history? This cannot be undone.")) return;
		setPurgingGroups(true);
		try {
			const res = await fetch(`${EDGE_FUNCTION_BASE}/daily-claim-purge`, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					"x-admin-password": password.trim()
				},
				body: JSON.stringify({})
			});
			const j = await res.json().catch(() => ({}));
			if (res.ok) toast.success("All Daily Auto Claim groups & data removed ✅");
			else toast.error(j?.error || "Failed to purge");
		} catch {
			toast.error("Server error");
		}
		setPurgingGroups(false);
	};
	import_react.useEffect(() => {
		if (!authenticated) return void 0;
		const interval = setInterval(fetchRequests, 15e3);
		return () => clearInterval(interval);
	}, [authenticated]);
	const statusIcon = (status) => {
		if (status === "completed") return /* @__PURE__ */ import_jsx_runtime.jsx(CircleCheck, { className: "h-4 w-4 text-success" });
		if (status === "failed") return /* @__PURE__ */ import_jsx_runtime.jsx(CircleX, { className: "h-4 w-4 text-destructive" });
		return /* @__PURE__ */ import_jsx_runtime.jsx(Clock, { className: "h-4 w-4 text-warning" });
	};
	if (!authenticated) return /* @__PURE__ */ import_jsx_runtime.jsx("div", {
		className: "min-h-screen bg-background flex items-center justify-center p-4",
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "glass-card rounded-3xl p-8 max-w-sm w-full space-y-6 animate-scale-in",
			children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "text-center space-y-3",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "h-16 w-16 mx-auto rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg shadow-primary/30",
						children: /* @__PURE__ */ import_jsx_runtime.jsx(Lock, { className: "h-8 w-8 text-primary-foreground" })
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
						className: "text-2xl font-bold text-foreground",
						children: "Login"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-sm text-muted-foreground",
						children: "Enter password to continue"
					})
				]
			}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "space-y-4",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
					type: "password",
					placeholder: "Password...",
					value: password,
					onChange: (e) => setPassword(e.target.value),
					onKeyDown: (e) => e.key === "Enter" && handleLogin(),
					className: "rounded-2xl h-12 text-center text-lg"
				}), /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
					onClick: handleLogin,
					className: "w-full h-12 rounded-2xl bg-gradient-to-r from-primary to-accent text-primary-foreground font-bold text-base gap-2",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(LogIn, { className: "h-5 w-5" }), "Login"]
				})]
			})]
		})
	});
	return /* @__PURE__ */ import_jsx_runtime.jsx("div", {
		className: "min-h-screen bg-background p-4",
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "max-w-lg mx-auto space-y-6",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "glass-card rounded-3xl p-6 text-center space-y-2 animate-fade-in",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "h-14 w-14 mx-auto rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg shadow-primary/30",
							children: /* @__PURE__ */ import_jsx_runtime.jsx(Shield, { className: "h-7 w-7 text-primary-foreground" })
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
							className: "text-2xl font-bold text-foreground",
							children: "Dashboard"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-sm text-muted-foreground",
							children: "Manage notices and request history"
						})
					]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx(AdminClaimConnection, { password: password.trim() }),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "glass-card rounded-2xl p-5 space-y-4 animate-slide-up",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex items-center gap-3",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "h-10 w-10 rounded-xl bg-gradient-to-br from-info to-info/70 flex items-center justify-center shadow-sm",
								children: /* @__PURE__ */ import_jsx_runtime.jsx(MessageSquare, { className: "h-5 w-5 text-primary-foreground" })
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "font-bold text-foreground",
								children: "Notice Message"
							}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-xs text-muted-foreground",
								children: "Shown to users on the home page"
							})] })]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx(Textarea, {
							placeholder: "Write a notice for users (leave empty to hide)...",
							value: noticeMessage,
							onChange: (e) => setNoticeMessage(e.target.value),
							className: "min-h-[100px] rounded-2xl"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
							onClick: saveNotice,
							disabled: saving,
							className: "w-full rounded-2xl gap-2 bg-gradient-to-r from-info to-info/80 text-primary-foreground font-bold",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Save, { className: "h-4 w-4" }), "Save Notice"]
						})
					]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "glass-card rounded-2xl p-5 space-y-4 animate-slide-up",
					children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex items-center justify-between gap-4",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex items-center gap-3 min-w-0",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: `h-10 w-10 rounded-xl flex items-center justify-center shadow-sm shrink-0 transition-all ${allToolsEnabled ? "bg-gradient-to-br from-primary to-accent shadow-primary/30" : "bg-gradient-to-br from-destructive/80 to-destructive shadow-destructive/30"}`,
								children: allToolsEnabled ? /* @__PURE__ */ import_jsx_runtime.jsx(Power, { className: "h-5 w-5 text-primary-foreground" }) : /* @__PURE__ */ import_jsx_runtime.jsx(PowerOff, { className: "h-5 w-5 text-primary-foreground" })
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "min-w-0",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "font-bold text-foreground",
									children: "Master Switch — Everything"
								}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "text-xs text-muted-foreground",
									children: allToolsEnabled ? "All services live" : "Everything temporarily OFF · only admin panel reachable"
								})]
							})]
						}), /* @__PURE__ */ import_jsx_runtime.jsx(Switch, {
							checked: allToolsEnabled,
							onCheckedChange: toggleAllTools,
							disabled: togglingAll
						})]
					})
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "glass-card rounded-2xl p-5 space-y-4 animate-slide-up",
					children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex items-center justify-between gap-4",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex items-center gap-3 min-w-0",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: `h-10 w-10 rounded-xl flex items-center justify-center shadow-sm shrink-0 transition-all ${gasLoaderEnabled ? "bg-gradient-to-br from-primary to-accent shadow-primary/30" : "bg-gradient-to-br from-destructive/80 to-destructive shadow-destructive/30"}`,
								children: gasLoaderEnabled ? /* @__PURE__ */ import_jsx_runtime.jsx(Power, { className: "h-5 w-5 text-primary-foreground" }) : /* @__PURE__ */ import_jsx_runtime.jsx(PowerOff, { className: "h-5 w-5 text-primary-foreground" })
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "min-w-0",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
									className: "font-bold text-foreground flex items-center gap-1.5",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(Fuel, { className: "h-4 w-4 text-primary" }), " Gas Loader"]
								}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "text-xs text-muted-foreground",
									children: gasLoaderEnabled ? "Live · users can submit jobs" : "Disabled · button greyed out for users instantly"
								})]
							})]
						}), /* @__PURE__ */ import_jsx_runtime.jsx(Switch, {
							checked: gasLoaderEnabled,
							onCheckedChange: toggleGasLoader,
							disabled: togglingLoader
						})]
					})
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "glass-card rounded-2xl p-5 space-y-4 animate-slide-up",
					children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex items-center justify-between gap-4",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex items-center gap-3 min-w-0",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: `h-10 w-10 rounded-xl flex items-center justify-center shadow-sm shrink-0 transition-all ${mobileRechargeEnabled ? "bg-gradient-to-br from-primary to-accent shadow-primary/30" : "bg-gradient-to-br from-destructive/80 to-destructive shadow-destructive/30"}`,
								children: mobileRechargeEnabled ? /* @__PURE__ */ import_jsx_runtime.jsx(Power, { className: "h-5 w-5 text-primary-foreground" }) : /* @__PURE__ */ import_jsx_runtime.jsx(PowerOff, { className: "h-5 w-5 text-primary-foreground" })
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "min-w-0",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
									className: "font-bold text-foreground flex items-center gap-1.5",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(Smartphone, { className: "h-4 w-4 text-primary" }), " Mobile Recharge"]
								}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "text-xs text-muted-foreground",
									children: mobileRechargeEnabled ? "Visible · users can see the recharge button" : "Hidden · button removed from home page instantly"
								})]
							})]
						}), /* @__PURE__ */ import_jsx_runtime.jsx(Switch, {
							checked: mobileRechargeEnabled,
							onCheckedChange: toggleMobileRecharge,
							disabled: togglingRecharge
						})]
					})
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "glass-card rounded-2xl p-5 space-y-4 animate-slide-up",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex items-center gap-3",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "h-10 w-10 rounded-xl bg-gradient-to-br from-warning to-warning/70 flex items-center justify-center shadow-sm shrink-0",
								children: /* @__PURE__ */ import_jsx_runtime.jsx(Key, { className: "h-5 w-5 text-primary-foreground" })
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "min-w-0",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "font-bold text-foreground",
									children: "Private Tools Password"
								}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
									className: "text-xs text-muted-foreground",
									children: [
										"Controls access to ",
										/* @__PURE__ */ import_jsx_runtime.jsx("code", {
											className: "text-[10px] bg-muted/50 px-1 rounded",
											children: "/anamultools"
										}),
										". Changing it instantly locks out all devices."
									]
								})]
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
							type: "text",
							placeholder: "New password (min 4 chars)",
							value: secretToolsPassword,
							onChange: (e) => setSecretToolsPassword(e.target.value),
							className: "rounded-2xl h-11 font-mono"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
							onClick: saveSecretToolsPassword,
							disabled: savingSecretPw || !secretToolsPassword.trim(),
							className: "w-full rounded-2xl gap-2 bg-gradient-to-r from-warning to-warning/80 text-primary-foreground font-bold",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Save, { className: "h-4 w-4" }), savingSecretPw ? "Saving..." : "Update Password & Lock All Devices"]
						})
					]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "glass-card rounded-2xl p-5 space-y-4 animate-slide-up",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex items-center gap-3",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "h-10 w-10 rounded-xl bg-gradient-to-br from-success to-success/70 flex items-center justify-center shadow-sm shrink-0",
								children: /* @__PURE__ */ import_jsx_runtime.jsx(Key, { className: "h-5 w-5 text-primary-foreground" })
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "min-w-0",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "font-bold text-foreground",
									children: "Daily Auto Claim Password"
								}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
									className: "text-xs text-muted-foreground",
									children: [
										"Controls access to ",
										/* @__PURE__ */ import_jsx_runtime.jsx("code", {
											className: "text-[10px] bg-muted/50 px-1 rounded",
											children: "/daily-claim"
										}),
										". Changing it instantly locks out all devices."
									]
								})]
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
							type: "text",
							placeholder: "New password (min 4 chars)",
							value: dailyClaimPassword,
							onChange: (e) => setDailyClaimPassword(e.target.value),
							className: "rounded-2xl h-11 font-mono"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
							onClick: saveDailyClaimPassword,
							disabled: savingDailyPw || !dailyClaimPassword.trim(),
							className: "w-full rounded-2xl gap-2 bg-gradient-to-r from-success to-success/80 text-primary-foreground font-bold",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Save, { className: "h-4 w-4" }), savingDailyPw ? "Saving..." : "Update Password & Lock All Devices"]
						})
					]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx(AdminKeyChecker, { password }),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "glass-card rounded-2xl p-5 space-y-4 animate-slide-up",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex items-center gap-3",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "h-10 w-10 rounded-xl bg-gradient-to-br from-destructive to-destructive/70 flex items-center justify-center shadow-sm shrink-0",
							children: /* @__PURE__ */ import_jsx_runtime.jsx(Trash2, { className: "h-5 w-5 text-primary-foreground" })
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "font-bold text-foreground",
								children: "Remove All Daily Auto Claim Groups"
							}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-xs text-muted-foreground",
								children: "Deletes every group, saved wallet, and run history across all users. Cannot be undone."
							})]
						})]
					}), /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
						onClick: purgeAllGroups,
						disabled: purgingGroups,
						className: "w-full rounded-2xl gap-2 bg-gradient-to-r from-destructive to-destructive/80 text-primary-foreground font-bold",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(Trash2, { className: "h-4 w-4" }), purgingGroups ? "Deleting..." : "Delete All Groups & Wallets"]
					})]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "glass-card rounded-2xl p-5 space-y-3 animate-slide-up",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex items-center gap-3",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "h-10 w-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-sm",
							children: /* @__PURE__ */ import_jsx_runtime.jsx(Fuel, { className: "h-5 w-5 text-primary-foreground" })
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "font-bold text-foreground",
							children: "Gas Loader Tools"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-xs text-muted-foreground",
							children: "Internal batch faucet & history (admin only)"
						})] })]
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "grid grid-cols-2 gap-2",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(Link, {
							to: "/admin/gas-loader",
							children: /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
								variant: "outline",
								className: "w-full rounded-xl gap-2 justify-between",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(Fuel, { className: "h-4 w-4" }), " Loader"]
								}), /* @__PURE__ */ import_jsx_runtime.jsx(ArrowRight, { className: "h-4 w-4" })]
							})
						}), /* @__PURE__ */ import_jsx_runtime.jsx(Link, {
							to: "/admin/batch-history",
							children: /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
								variant: "outline",
								className: "w-full rounded-xl gap-2 justify-between",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(History, { className: "h-4 w-4" }), " History"]
								}), /* @__PURE__ */ import_jsx_runtime.jsx(ArrowRight, { className: "h-4 w-4" })]
							})
						})]
					})]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "glass-card rounded-2xl p-5 space-y-4 animate-slide-up",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex items-center justify-between",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
							className: "font-bold text-foreground",
							children: "Request History"
						}), /* @__PURE__ */ import_jsx_runtime.jsx(Button, {
							onClick: fetchRequests,
							variant: "outline",
							size: "sm",
							className: "rounded-xl",
							disabled: loadingRequests,
							children: loadingRequests ? "..." : "Refresh"
						})]
					}), requests.length === 0 ? /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-sm text-muted-foreground text-center py-4",
						children: "No service requests yet"
					}) : /* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "space-y-2 max-h-[500px] overflow-y-auto",
						children: requests.map((req) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex items-center justify-between p-3 rounded-xl bg-muted/30 border border-border/50",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "space-y-0.5",
								children: [
									/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
										className: "text-xs font-medium text-foreground",
										children: [
											req.phone_number,
											" — ",
											req.operator.toUpperCase()
										]
									}),
									/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
										className: "text-[10px] text-muted-foreground",
										children: [
											req.amount_bdt,
											"৳ • Paid amount: ",
											req.amount_gd
										]
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("p", {
										className: "text-[10px] text-muted-foreground",
										children: new Date(req.created_at).toLocaleString()
									}),
									req.admin_note && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
										className: "text-[10px] text-warning",
										children: req.admin_note
									})
								]
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "flex items-center gap-1.5",
								children: [statusIcon(req.status), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: "text-xs font-medium",
									children: req.status
								})]
							})]
						}, req.id))
					})]
				})
			]
		})
	});
}
var SplitComponent = Admin;
export { SplitComponent as component };
