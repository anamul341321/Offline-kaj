import { r as __toESM } from "./rolldown-runtime-nwr4M8im.js";
import { $ as useToast, M as createLucideIcon, Ot as require_react, c as useAuth, f as listMyGasLoadJobs, i as Link, l as clearGasWalletKey, p as loadGasLoadJobFromFirestore, v as auth, xt as require_jsx_runtime } from "./index-Bwpj7AK4.js";
import { a as CardTitle, i as CardHeader, n as Card, r as CardContent, t as Badge } from "./badge-Dx2mYwc-.js";
import { t as Input } from "./input-o01aGLZQ.js";
import { t as Button } from "./button-CYy9rxc4.js";
import { c as AlertDialogCancel, d as AlertDialogFooter, f as AlertDialogHeader, h as KeyRound, l as AlertDialogContent, m as AlertDialogTrigger, o as AlertDialog, p as AlertDialogTitle, s as AlertDialogAction, t as GasResultLists, u as AlertDialogDescription } from "./GasResultLists-DtWe1Nh9.js";
import { t as ArrowLeft } from "./arrow-left-Jt_7FY3L.js";
import { t as Search } from "./search-BYOoGwm2.js";
import { t as RefreshCw } from "./refresh-cw-BTD2dozx.js";
import { t as Calendar } from "./calendar-DLDLICvB.js";
import { t as CircleCheck } from "./circle-check-0ocSjdsG.js";
import { t as CircleX } from "./circle-x-DM_wFdyJ.js";
import { t as Clock } from "./clock-Drp2x8Sx.js";
import { t as Sparkles } from "./sparkles-C0G88Bkb.js";
import { t as History } from "./history-BZkkhN4c.js";
import { t as ChevronDown } from "./chevron-down-CODDnk0Z.js";
import { t as ChevronRight } from "./chevron-right-Cq5hhp0u.js";
import { t as Copy } from "./copy-D4_umnZG.js";
import { t as LoaderCircle } from "./loader-circle-CJTxTknr.js";
import { t as Trash2 } from "./trash-2-BqohF_2c.js";
/**
* @license lucide-react v0.575.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Layers = createLucideIcon("layers", [
	["path", {
		d: "M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z",
		key: "zw3jo"
	}],
	["path", {
		d: "M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12",
		key: "1wduqc"
	}],
	["path", {
		d: "M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17",
		key: "kqbvx6"
	}]
]);
// src/pages/BatchHistory.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
function formatDateTime(iso) {
	try {
		return new Date(iso).toLocaleString(void 0, {
			year: "numeric",
			month: "short",
			day: "2-digit",
			hour: "2-digit",
			minute: "2-digit"
		});
	} catch {
		return iso;
	}
}
function formatDuration(sec) {
	if (sec == null) return "—";
	if (sec < 60) return `${sec}s`;
	return `${Math.floor(sec / 60)}m ${sec % 60}s`;
}
async function copyTextSafe(text) {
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
function buildSummary(rows) {
	const map = /* @__PURE__ */ new Map();
	for (const r of rows) {
		const key = r.batch_name;
		const prev = map.get(key);
		if (!prev) map.set(key, {
			batch_name: r.batch_name,
			batch_count: 1,
			total_wallets: r.total,
			total_success: r.done,
			total_failed: r.failed,
			first_batch_at: r.created_at,
			last_batch_at: r.created_at
		});
		else {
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
var BatchHistory = () => {
	const { user, session, loading: authLoading } = useAuth();
	const { toast } = useToast();
	const [search, setSearch] = import_react.useState("");
	const [debounced, setDebounced] = import_react.useState("");
	const [batches, setBatches] = import_react.useState([]);
	const [summary, setSummary] = import_react.useState([]);
	const [loading, setLoading] = import_react.useState(false);
	const [refreshAt, setRefreshAt] = import_react.useState(0);
	const [expanded, setExpanded] = import_react.useState({});
	const [walletsByBatch, setWalletsByBatch] = import_react.useState({});
	const [walletsLoading, setWalletsLoading] = import_react.useState({});
	const [decryptingBatch, setDecryptingBatch] = import_react.useState({});
	const [clearingBatch, setClearingBatch] = import_react.useState({});
	import_react.useEffect(() => {
		const t = setTimeout(() => setDebounced(search.trim()), 300);
		return () => clearTimeout(t);
	}, [search]);
	import_react.useEffect(() => {
		let cancel = false;
		setBatches([]);
		setSummary([]);
		if (!user) return;
		const run = async () => {
			setLoading(true);
			try {
				{
					const all = await listMyGasLoadJobs(user.id);
					const lower = debounced.toLowerCase();
					const filtered = lower ? all.filter((r) => r.batch_name.toLowerCase().includes(lower)) : all;
					if (!cancel) {
						setBatches(filtered);
						setSummary(buildSummary(filtered));
					}
					return;
				}
			} catch (e) {
				console.warn("history fetch failed", e);
				if (!cancel) toast({
					title: "ইতিহাস লোড করা যায়নি",
					description: e?.message || "পরে আবার চেষ্টা করুন।",
					variant: "destructive"
				});
			} finally {
				if (!cancel) setLoading(false);
			}
		};
		run();
		return () => {
			cancel = true;
		};
	}, [
		debounced,
		refreshAt,
		user?.id,
		session?.access_token
	]);
	const toggleBatch = async (jobId) => {
		if (!user?.id) return;
		const next = !expanded[jobId];
		setExpanded((s) => ({
			...s,
			[jobId]: next
		}));
		if (next && !walletsByBatch[jobId]) {
			setWalletsLoading((s) => ({
				...s,
				[jobId]: true
			}));
			try {
				const res = await loadGasLoadJobFromFirestore(user.id, jobId);
				setWalletsByBatch((s) => ({
					...s,
					[jobId]: res.wallets
				}));
			} catch (e) {
				toast({
					title: "ওয়ালেট তালিকা দেখা যায়নি",
					description: e?.message || "পরে আবার চেষ্টা করুন",
					variant: "destructive"
				});
			} finally {
				setWalletsLoading((s) => ({
					...s,
					[jobId]: false
				}));
			}
		}
	};
	const copyFailedKeys = async (jobId) => {
		const failed = (walletsByBatch[jobId] || []).filter((w) => w.status === "failed" && w.encrypted_key);
		if (failed.length === 0) {
			toast({
				title: "সেভ থাকা ব্যর্থ কী নেই",
				variant: "destructive"
			});
			return;
		}
		setDecryptingBatch((s) => ({
			...s,
			[jobId]: true
		}));
		try {
			const token = await auth.currentUser?.getIdToken();
			if (!token) throw new Error("আবার লগইন করুন");
			const decrypted = {};
			const CHUNK = 1e3;
			for (let i = 0; i < failed.length; i += CHUNK) {
				const items = failed.slice(i, i + CHUNK).map((w) => ({
					address: w.wallet_address,
					encrypted_key: w.encrypted_key
				}));
				const res = await fetch("/api/gas-loader-crypto", {
					method: "POST",
					headers: {
						"Content-Type": "application/json",
						Authorization: `Bearer ${token}`
					},
					body: JSON.stringify({
						action: "decrypt",
						items
					})
				});
				if (!res.ok) throw new Error("কী আনলক করা যায়নি");
				const data = await res.json();
				if (data?.keys && typeof data.keys === "object") Object.assign(decrypted, data.keys);
			}
			const keys = failed.map((w) => decrypted[w.wallet_address.toLowerCase()]).filter((k) => Boolean(k));
			if (!keys.length) {
				toast({
					title: "কোনো কী আনলক হয়নি",
					variant: "destructive"
				});
				return;
			}
			if (await copyTextSafe(keys.join("\n"))) toast({
				title: `${keys.length} টি ব্যর্থ কী কপি হয়েছে`,
				description: "ডাটাবেস থেকে নিরাপদে আনলক করে কপি করা হয়েছে।"
			});
			else toast({
				title: "কপি করা যায়নি",
				variant: "destructive"
			});
		} catch (e) {
			toast({
				title: "কী কপি করা যায়নি",
				description: e?.message || "পরে আবার চেষ্টা করুন",
				variant: "destructive"
			});
		} finally {
			setDecryptingBatch((s) => ({
				...s,
				[jobId]: false
			}));
		}
	};
	const clearFailedKeys = async (jobId) => {
		const failed = (walletsByBatch[jobId] || []).filter((w) => w.status === "failed" && w.encrypted_key);
		if (!failed.length) return;
		setClearingBatch((s) => ({
			...s,
			[jobId]: true
		}));
		try {
			for (const w of failed) await clearGasWalletKey(jobId, w.wallet_address);
			setWalletsByBatch((s) => ({
				...s,
				[jobId]: (s[jobId] || []).map((w) => w.status === "failed" ? {
					...w,
					encrypted_key: null
				} : w)
			}));
			toast({ title: "এই ব্যাচের সেভ থাকা ব্যর্থ কী মুছে ফেলা হয়েছে" });
		} catch (e) {
			toast({
				title: "মোছা যায়নি",
				description: e?.message || "পরে আবার চেষ্টা করুন",
				variant: "destructive"
			});
		} finally {
			setClearingBatch((s) => ({
				...s,
				[jobId]: false
			}));
		}
	};
	const totals = import_react.useMemo(() => {
		return summary.reduce((acc, r) => {
			acc.batches += Number(r.batch_count) || 0;
			acc.wallets += Number(r.total_wallets) || 0;
			acc.success += Number(r.total_success) || 0;
			acc.failed += Number(r.total_failed) || 0;
			return acc;
		}, {
			batches: 0,
			wallets: 0,
			success: 0,
			failed: 0
		});
	}, [summary]);
	if (authLoading) return /* @__PURE__ */ import_jsx_runtime.jsx("div", {
		className: "p-8 text-center",
		children: "লোড হচ্ছে…"
	});
	if (!user) return /* @__PURE__ */ import_jsx_runtime.jsxs("main", {
		className: "min-h-screen flex flex-col items-center justify-center gap-4 p-6",
		children: [/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
			className: "text-xl font-bold",
			children: "আমার ব্যক্তিগত ইতিহাস"
		}), /* @__PURE__ */ import_jsx_runtime.jsx(Button, {
			asChild: true,
			children: /* @__PURE__ */ import_jsx_runtime.jsx(Link, {
				to: "/auth?next=/batch-history",
				children: "লগইন করুন"
			})
		})]
	});
	return /* @__PURE__ */ import_jsx_runtime.jsx("div", {
		className: "aurora-bg min-h-screen bg-background p-4 md:p-8",
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "max-w-4xl mx-auto space-y-6",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsxs("header", {
					className: "flex items-center justify-between",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
						to: "/gas-loader",
						className: "inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(ArrowLeft, { className: "w-4 h-4" }), " গ্যাস নিন"]
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
						className: "inline-flex items-center gap-1.5 text-xs font-medium text-primary",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(Sparkles, { className: "w-3.5 h-3.5" }), " শুধু আমার ইতিহাস"]
					})]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "text-center space-y-2",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("h1", {
						className: "text-3xl md:text-4xl font-bold heading-shimmer inline-flex items-center gap-2",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(History, { className: "w-7 h-7 text-primary" }), "আমার গ্যাসের ইতিহাস"]
					}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-muted-foreground text-xs md:text-sm",
						children: "ব্যাচে ক্লিক করলে বিস্তারিত ও ব্যর্থ কী কপি করার অপশন দেখাবে।"
					})]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "grid grid-cols-2 md:grid-cols-4 gap-3",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx(Card, {
							className: "glass-card card-glow",
							children: /* @__PURE__ */ import_jsx_runtime.jsxs(CardContent, {
								className: "p-4 text-center",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "text-xs text-muted-foreground mb-1",
									children: "ব্যাচ"
								}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "text-2xl font-bold gradient-text",
									children: totals.batches
								})]
							})
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx(Card, {
							className: "glass-card card-glow",
							children: /* @__PURE__ */ import_jsx_runtime.jsxs(CardContent, {
								className: "p-4 text-center",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "text-xs text-muted-foreground mb-1",
									children: "ওয়ালেট"
								}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "text-2xl font-bold gradient-text",
									children: totals.wallets
								})]
							})
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx(Card, {
							className: "glass-card card-glow",
							children: /* @__PURE__ */ import_jsx_runtime.jsxs(CardContent, {
								className: "p-4 text-center",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "text-xs text-muted-foreground mb-1",
									children: "সফল"
								}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "text-2xl font-bold text-primary",
									children: totals.success
								})]
							})
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx(Card, {
							className: "glass-card card-glow",
							children: /* @__PURE__ */ import_jsx_runtime.jsxs(CardContent, {
								className: "p-4 text-center",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "text-xs text-muted-foreground mb-1",
									children: "ব্যর্থ"
								}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "text-2xl font-bold text-destructive",
									children: totals.failed
								})]
							})
						})
					]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx(Card, {
					className: "glass-card-elevated card-glow",
					children: /* @__PURE__ */ import_jsx_runtime.jsx(CardContent, {
						className: "p-4",
						children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "relative flex-1",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(Search, { className: "w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" }), /* @__PURE__ */ import_jsx_runtime.jsx(Input, {
									value: search,
									onChange: (e) => setSearch(e.target.value),
									placeholder: "ব্যাচের নাম দিয়ে খুঁজুন…",
									className: "h-11 pl-9"
								})]
							}), /* @__PURE__ */ import_jsx_runtime.jsx(Button, {
								variant: "outline",
								size: "icon",
								className: "h-11 w-11",
								onClick: () => setRefreshAt(Date.now()),
								"aria-label": "হালনাগাদ",
								children: /* @__PURE__ */ import_jsx_runtime.jsx(RefreshCw, { className: `w-4 h-4 ${loading ? "animate-spin" : ""}` })
							})]
						})
					})
				}),
				summary.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs(Card, {
					className: "glass-card",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(CardHeader, {
						className: "pb-2",
						children: /* @__PURE__ */ import_jsx_runtime.jsxs(CardTitle, {
							className: "text-sm font-semibold inline-flex items-center gap-2",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Layers, { className: "w-4 h-4 text-primary" }), debounced ? `Results for "${debounced}"` : "আমার ব্যাচগুলো"]
						})
					}), /* @__PURE__ */ import_jsx_runtime.jsx(CardContent, {
						className: "space-y-2",
						children: summary.slice(0, 8).map((row) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex items-center justify-between gap-3 rounded-xl border border-border/40 bg-muted/20 p-3 hover:bg-muted/30 transition-colors",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "min-w-0",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "font-semibold truncate",
									children: row.batch_name
								}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "text-[11px] text-muted-foreground inline-flex items-center gap-1",
									children: [
										/* @__PURE__ */ import_jsx_runtime.jsx(Calendar, { className: "w-3 h-3" }),
										"সর্বশেষ: ",
										formatDateTime(row.last_batch_at)
									]
								})]
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "flex items-center gap-2 text-xs flex-shrink-0",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs(Badge, {
									variant: "secondary",
									children: [
										row.batch_count,
										" batch",
										Number(row.batch_count) > 1 ? "es" : ""
									]
								}), /* @__PURE__ */ import_jsx_runtime.jsxs(Badge, {
									className: "bg-primary text-primary-foreground",
									children: [row.total_wallets, " wallets"]
								})]
							})]
						}, row.batch_name))
					})]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs(Card, {
					className: "glass-card",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(CardHeader, {
						className: "pb-2",
						children: /* @__PURE__ */ import_jsx_runtime.jsxs(CardTitle, {
							className: "text-sm font-semibold inline-flex items-center gap-2",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(History, { className: "w-4 h-4 text-primary" }), "আমার সব ব্যাচ"]
						})
					}), /* @__PURE__ */ import_jsx_runtime.jsxs(CardContent, {
						className: "space-y-3",
						children: [
							loading && batches.length === 0 && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-center text-xs text-muted-foreground py-8",
								children: "লোড হচ্ছে…"
							}),
							!loading && batches.length === 0 && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-center text-xs text-muted-foreground py-8",
								children: "কোনো ব্যাচ পাওয়া যায়নি।"
							}),
							batches.map((b) => {
								const pct = b.total ? Math.round((b.done + b.failed) / b.total * 100) : 0;
								const isDone = b.status === "completed";
								const isOpen = Boolean(expanded[b.id]);
								const batchWallets = walletsByBatch[b.id] || [];
								const savedFailedCount = batchWallets.filter((w) => w.status === "failed" && w.encrypted_key).length;
								return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "rounded-xl border border-border/40 bg-card/60 backdrop-blur-sm p-4 space-y-3 hover:border-primary/30 transition-colors",
									children: [/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
										type: "button",
										onClick: () => void toggleBatch(b.id),
										className: "w-full text-left space-y-2",
										children: [
											/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
												className: "flex items-start justify-between gap-3",
												children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
													className: "min-w-0",
													children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
														className: "font-semibold text-base truncate inline-flex items-center gap-1.5",
														children: [isOpen ? /* @__PURE__ */ import_jsx_runtime.jsx(ChevronDown, { className: "w-4 h-4 shrink-0 text-muted-foreground" }) : /* @__PURE__ */ import_jsx_runtime.jsx(ChevronRight, { className: "w-4 h-4 shrink-0 text-muted-foreground" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
															className: "truncate",
															children: b.batch_name
														})]
													}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
														className: "text-[11px] text-muted-foreground inline-flex items-center gap-2 mt-0.5",
														children: [/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
															className: "inline-flex items-center gap-1",
															children: [/* @__PURE__ */ import_jsx_runtime.jsx(Calendar, { className: "w-3 h-3" }), formatDateTime(b.created_at)]
														}), b.network && /* @__PURE__ */ import_jsx_runtime.jsx(Badge, {
															variant: "outline",
															className: "uppercase text-[10px] py-0",
															children: b.network
														})]
													})]
												}), /* @__PURE__ */ import_jsx_runtime.jsx(Badge, {
													variant: isDone ? "secondary" : "default",
													className: isDone ? "" : "bg-primary text-primary-foreground",
													children: {
														pending: "অপেক্ষায়",
														running: "চলছে",
														completed: "সম্পন্ন"
													}[b.status] || "চলছে"
												})]
											}),
											/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
												className: "grid grid-cols-4 gap-2 text-center text-xs",
												children: [
													/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
														className: "rounded-lg bg-muted/30 p-2",
														children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
															className: "text-muted-foreground",
															children: "মোট"
														}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
															className: "font-semibold",
															children: b.total
														})]
													}),
													/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
														className: "rounded-lg bg-primary/10 p-2",
														children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
															className: "text-muted-foreground inline-flex items-center justify-center gap-1",
															children: /* @__PURE__ */ import_jsx_runtime.jsx(CircleCheck, { className: "w-3 h-3 text-primary" })
														}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
															className: "font-semibold text-primary",
															children: b.done
														})]
													}),
													/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
														className: "rounded-lg bg-destructive/10 p-2",
														children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
															className: "text-muted-foreground inline-flex items-center justify-center gap-1",
															children: /* @__PURE__ */ import_jsx_runtime.jsx(CircleX, { className: "w-3 h-3 text-destructive" })
														}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
															className: "font-semibold text-destructive",
															children: b.failed
														})]
													}),
													/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
														className: "rounded-lg bg-muted/30 p-2",
														children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
															className: "text-muted-foreground inline-flex items-center justify-center gap-1",
															children: /* @__PURE__ */ import_jsx_runtime.jsx(Clock, { className: "w-3 h-3" })
														}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
															className: "font-semibold",
															children: formatDuration(b.duration_seconds)
														})]
													})
												]
											}),
											/* @__PURE__ */ import_jsx_runtime.jsx("div", {
												className: "h-1.5 w-full bg-muted/40 rounded-full overflow-hidden",
												children: /* @__PURE__ */ import_jsx_runtime.jsx("div", {
													className: "h-full premium-gradient transition-all",
													style: { width: `${pct}%` }
												})
											})
										]
									}), isOpen && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
										className: "border-t border-border/40 pt-3 space-y-3",
										children: walletsLoading[b.id] ? /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
											className: "text-center py-4 text-xs text-muted-foreground inline-flex items-center gap-2 w-full justify-center",
											children: [/* @__PURE__ */ import_jsx_runtime.jsx(LoaderCircle, { className: "w-4 h-4 animate-spin" }), "লোড হচ্ছে…"]
										}) : /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [savedFailedCount > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
											className: "rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 flex flex-wrap items-center justify-between gap-2",
											children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
												className: "text-xs flex items-center gap-2",
												children: [/* @__PURE__ */ import_jsx_runtime.jsx(KeyRound, { className: "w-4 h-4 text-amber-500 shrink-0" }), /* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("strong", { children: savedFailedCount }), " টি ব্যর্থ ওয়ালেটের কী সেভ আছে।"] })]
											}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
												className: "flex items-center gap-2",
												children: [/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
													size: "sm",
													variant: "outline",
													onClick: () => void copyFailedKeys(b.id),
													disabled: Boolean(decryptingBatch[b.id]),
													children: [decryptingBatch[b.id] ? /* @__PURE__ */ import_jsx_runtime.jsx(LoaderCircle, { className: "w-3.5 h-3.5 mr-1 animate-spin" }) : /* @__PURE__ */ import_jsx_runtime.jsx(Copy, { className: "w-3.5 h-3.5 mr-1" }), "ব্যর্থ কী কপি করুন"]
												}), /* @__PURE__ */ import_jsx_runtime.jsxs(AlertDialog, { children: [/* @__PURE__ */ import_jsx_runtime.jsx(AlertDialogTrigger, {
													asChild: true,
													children: /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
														size: "sm",
														variant: "ghost",
														className: "text-destructive hover:text-destructive",
														disabled: Boolean(clearingBatch[b.id]),
														children: [/* @__PURE__ */ import_jsx_runtime.jsx(Trash2, { className: "w-3.5 h-3.5 mr-1" }), "কী মুছুন"]
													})
												}), /* @__PURE__ */ import_jsx_runtime.jsxs(AlertDialogContent, { children: [/* @__PURE__ */ import_jsx_runtime.jsxs(AlertDialogHeader, { children: [/* @__PURE__ */ import_jsx_runtime.jsx(AlertDialogTitle, { children: "সেভ থাকা কী মুছে ফেলবেন?" }), /* @__PURE__ */ import_jsx_runtime.jsxs(AlertDialogDescription, { children: [
													"এই ব্যাচের ",
													savedFailedCount,
													" টি ব্যর্থ ওয়ালেটের এনক্রিপ্টেড কী ডাটাবেস থেকে স্থায়ীভাবে মুছে যাবে। আগে কপি করে নিন।"
												] })] }), /* @__PURE__ */ import_jsx_runtime.jsxs(AlertDialogFooter, { children: [/* @__PURE__ */ import_jsx_runtime.jsx(AlertDialogCancel, { children: "বাতিল" }), /* @__PURE__ */ import_jsx_runtime.jsx(AlertDialogAction, {
													onClick: () => void clearFailedKeys(b.id),
													className: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
													children: "হ্যাঁ, মুছুন"
												})] })] })] })]
											})]
										}), /* @__PURE__ */ import_jsx_runtime.jsx(GasResultLists, { wallets: batchWallets })] })
									})]
								}, b.id);
							})
						]
					})]
				})
			]
		})
	});
};
export { BatchHistory as t };
