import { r as __toESM } from "./rolldown-runtime-nwr4M8im.js";
import { Ot as require_react, c as useAuth, d as listMyClaimBatches, i as Link, xt as require_jsx_runtime } from "./index-DfsMW6KD.js";
import { a as CardTitle, i as CardHeader, n as Card, r as CardContent, t as Badge } from "./badge-DcAu4-Ho.js";
import { t as Input } from "./input-DjgpFO6K.js";
import { t as Button } from "./button-Df_G0z2Z.js";
import { t as ArrowLeft } from "./arrow-left-DwMt3Wiq.js";
import { t as Search } from "./search-DDAqy8Ke.js";
import { t as RefreshCw } from "./refresh-cw-CLb1YFYR.js";
import { t as Calendar } from "./calendar-BfrSXdk0.js";
import { t as CircleCheck } from "./circle-check-B8lYouEB.js";
import { t as CircleX } from "./circle-x-C9aCTdWm.js";
import { t as Clock } from "./clock-FIy_MAdz.js";
import { t as Fuel } from "./fuel-CL4rohou.js";
import { t as Sparkles } from "./sparkles-DVpNQhB3.js";
import { t as History } from "./history-YqvunNd6.js";
// src/pages/ClaimHistory.tsx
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
var ClaimHistory = () => {
	const { user, session, loading: authLoading } = useAuth();
	const [search, setSearch] = import_react.useState("");
	const [debounced, setDebounced] = import_react.useState("");
	const [batches, setBatches] = import_react.useState([]);
	const [loading, setLoading] = import_react.useState(false);
	const [refreshAt, setRefreshAt] = import_react.useState(0);
	import_react.useEffect(() => {
		const t = setTimeout(() => setDebounced(search.trim()), 300);
		return () => clearTimeout(t);
	}, [search]);
	import_react.useEffect(() => {
		let cancel = false;
		setBatches([]);
		if (!user) return;
		const run = async () => {
			setLoading(true);
			try {
				{
					const all = await listMyClaimBatches(user.id);
					const lower = debounced.toLowerCase();
					const rows = all.filter((r) => !lower || r.batch_name.toLowerCase().includes(lower)).map((r) => ({
						id: r.id,
						batch_name: r.batch_name,
						total: r.total,
						done: r.done,
						failed: r.failed,
						needs_gas: r.needs_gas,
						status: r.status,
						created_at: r.created_at,
						finished_at: r.finished_at,
						duration_seconds: null
					})).sort((a, b) => b.created_at.localeCompare(a.created_at));
					if (!cancel) setBatches(rows);
					return;
				}
			} catch (e) {
				console.warn("claim history fetch failed", e);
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
	const totals = import_react.useMemo(() => {
		return batches.reduce((acc, r) => {
			acc.batches += 1;
			acc.wallets += Number(r.total) || 0;
			acc.success += Number(r.done) || 0;
			acc.failed += Number(r.failed) || 0;
			acc.gas += Number(r.needs_gas) || 0;
			return acc;
		}, {
			batches: 0,
			wallets: 0,
			success: 0,
			failed: 0,
			gas: 0
		});
	}, [batches]);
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
				to: "/auth",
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
						to: "/claim",
						className: "inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(ArrowLeft, { className: "w-4 h-4" }), " ক্লেইম"]
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
						className: "inline-flex items-center gap-1.5 text-xs font-medium text-primary",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(Sparkles, { className: "w-3.5 h-3.5" }), " শুধু আমার ইতিহাস"]
					})]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "text-center space-y-2",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("h1", {
						className: "text-3xl md:text-4xl font-bold heading-shimmer inline-flex items-center gap-2",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(History, { className: "w-7 h-7 text-primary" }), "আমার ক্লেইমের ইতিহাস"]
					}), /* @__PURE__ */ import_jsx_runtime.jsx("p", { className: "text-muted-foreground text-xs md:text-sm" })]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "grid grid-cols-2 md:grid-cols-5 gap-3",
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
									children: "ক্লেইম হয়েছে"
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
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx(Card, {
							className: "glass-card card-glow col-span-2 md:col-span-1",
							children: /* @__PURE__ */ import_jsx_runtime.jsxs(CardContent, {
								className: "p-4 text-center",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "text-xs text-muted-foreground mb-1 inline-flex items-center gap-1 justify-center",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(Fuel, { className: "w-3 h-3" }), " অটো গ্যাস"]
								}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "text-2xl font-bold text-warning",
									children: totals.gas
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
				/* @__PURE__ */ import_jsx_runtime.jsxs(Card, {
					className: "glass-card",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(CardHeader, {
						className: "pb-2",
						children: /* @__PURE__ */ import_jsx_runtime.jsxs(CardTitle, {
							className: "text-sm font-semibold inline-flex items-center gap-2",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(History, { className: "w-4 h-4 text-primary" }), "আমার ক্লেইম ব্যাচ"]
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
								return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "rounded-xl border border-border/40 bg-card/60 backdrop-blur-sm p-4 space-y-2 hover:border-primary/30 transition-colors",
									children: [
										/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
											className: "flex items-start justify-between gap-3",
											children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
												className: "min-w-0",
												children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
													className: "font-semibold text-base truncate",
													children: b.batch_name
												}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
													className: "text-[11px] text-muted-foreground inline-flex items-center gap-1 mt-0.5",
													children: [/* @__PURE__ */ import_jsx_runtime.jsx(Calendar, { className: "w-3 h-3" }), formatDateTime(b.created_at)]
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
											className: "grid grid-cols-5 gap-2 text-center text-xs",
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
													className: "rounded-lg bg-warning/10 p-2",
													children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
														className: "text-muted-foreground inline-flex items-center justify-center gap-1",
														children: /* @__PURE__ */ import_jsx_runtime.jsx(Fuel, { className: "w-3 h-3 text-warning" })
													}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
														className: "font-semibold text-warning",
														children: b.needs_gas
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
								}, b.id);
							})
						]
					})]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("p", { className: "text-center text-[11px] text-muted-foreground pb-4" })
			]
		})
	});
};
// src/routes/claim-history.tsx?tsr-split=component
var SplitComponent = ClaimHistory;
export { SplitComponent as component };
