import { r as __toESM } from "./rolldown-runtime-nwr4M8im.js";
import { $ as useToast, M as createLucideIcon, Ot as require_react, _t as supabase, c as useAuth, d as listMyClaimBatches, i as Link, o as useNavigate, xt as require_jsx_runtime } from "./index-Bwpj7AK4.js";
import { t as ArrowLeft } from "./arrow-left-Jt_7FY3L.js";
import { t as Coins } from "./coins-_0Gn4aLn.js";
import { t as Copy } from "./copy-D4_umnZG.js";
import { t as ExternalLink } from "./external-link-c4Hj57ce.js";
import { t as LoaderCircle } from "./loader-circle-CJTxTknr.js";
import { t as Trash2 } from "./trash-2-BqohF_2c.js";
import { t as Wallet } from "./wallet-BxPkPflK.js";
import { t as TriangleAlert } from "./triangle-alert-CWOtQCAH.js";
import { t as ChevronDown } from "./chevron-down-CODDnk0Z.js";
import { t as ChevronRight } from "./chevron-right-Cq5hhp0u.js";
import { t as RefreshCw } from "./refresh-cw-BTD2dozx.js";
import { t as Button } from "./button-CYy9rxc4.js";
import { a as CardTitle, i as CardHeader, n as Card, r as CardContent, t as Badge } from "./badge-Dx2mYwc-.js";
/**
* @license lucide-react v0.575.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var LogOut = createLucideIcon("log-out", [
	["path", {
		d: "m16 17 5-5-5-5",
		key: "1bji2h"
	}],
	["path", {
		d: "M21 12H9",
		key: "dn1m92"
	}],
	["path", {
		d: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4",
		key: "1uf3rs"
	}]
]);
// src/pages/Account.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
function Account() {
	const { user, profile, loading: authLoading, signOut } = useAuth();
	const nav = useNavigate();
	const { toast } = useToast();
	const [batches, setBatches] = import_react.useState([]);
	const [loading, setLoading] = import_react.useState(true);
	const [expanded, setExpanded] = import_react.useState({});
	const [walletsByBatch, setWalletsByBatch] = import_react.useState({});
	const [walletsLoading, setWalletsLoading] = import_react.useState({});
	import_react.useEffect(() => {
		if (!authLoading && !user) nav("/auth");
	}, [
		authLoading,
		user,
		nav
	]);
	const loadBatches = async () => {
		setLoading(true);
		if (!user?.id) {
			setLoading(false);
			return;
		}
		try {
			const rows = await listMyClaimBatches(user.id);
			setBatches(rows);
		} catch (e) {
			toast({
				title: "ব্যাচ দেখা যায়নি",
				description: e?.message || "আবার চেষ্টা করুন",
				variant: "destructive"
			});
		} finally {
			setLoading(false);
		}
	};
	import_react.useEffect(() => {
		if (user) loadBatches();
	}, [user]);
	const loadFailed = async (jobId) => {
		setWalletsLoading((s) => ({
			...s,
			[jobId]: true
		}));
		const { data, error } = await supabase.rpc("get_gd_claim_wallets", {
			p_job_id: jobId,
			p_requester: user?.id
		});
		if (error) toast({
			title: "ওয়ালেট দেখা যায়নি",
			description: error.message,
			variant: "destructive"
		});
		else {
			const failed = (data || []).filter((w) => w.status.startsWith("failed") || w.status === "already_claimed");
			setWalletsByBatch((s) => ({
				...s,
				[jobId]: failed
			}));
		}
		setWalletsLoading((s) => ({
			...s,
			[jobId]: false
		}));
	};
	const toggle = async (jobId) => {
		const next = !expanded[jobId];
		setExpanded((s) => ({
			...s,
			[jobId]: next
		}));
		if (next && !walletsByBatch[jobId]) await loadFailed(jobId);
	};
	const copy = (text, label) => {
		navigator.clipboard.writeText(text);
		toast({ title: `${label} copied` });
	};
	const deleteKey = async (jobId, walletAddress) => {
		if (!confirm(`Permanently delete the private key for ${walletAddress.slice(0, 8)}…?\n\nThis cannot be undone.`)) return;
		const { data, error } = await supabase.rpc("delete_my_failed_key", {
			p_job_id: jobId,
			p_wallet_address: walletAddress
		});
		if (error || data === false) {
			toast({
				title: "মোছা যায়নি",
				description: error?.message,
				variant: "destructive"
			});
			return;
		}
		toast({ title: "কী মুছে গেছে" });
		setWalletsByBatch((s) => ({
			...s,
			[jobId]: (s[jobId] || []).map((w) => w.wallet_address.toLowerCase() === walletAddress.toLowerCase() ? {
				...w,
				private_key: null
			} : w)
		}));
		loadBatches();
	};
	const copyAllKeys = (jobId) => {
		const wallets = (walletsByBatch[jobId] || []).filter((w) => w.private_key);
		if (wallets.length === 0) {
			toast({
				title: "কপি করার কী নেই",
				variant: "destructive"
			});
			return;
		}
		const text = wallets.map((w) => w.private_key).join("\n");
		navigator.clipboard.writeText(text);
		toast({ title: `Copied ${wallets.length} private key${wallets.length === 1 ? "" : "s"}` });
	};
	const deleteAllKeys = async (jobId) => {
		const wallets = (walletsByBatch[jobId] || []).filter((w) => w.private_key);
		if (wallets.length === 0) {
			toast({
				title: "মোছার কী নেই",
				variant: "destructive"
			});
			return;
		}
		if (!confirm(`Permanently delete ALL ${wallets.length} private keys in this batch?\n\nThis cannot be undone. Make sure you copied them first if needed.`)) return;
		let success = 0;
		let failed = 0;
		for (const w of wallets) {
			const { data, error } = await supabase.rpc("delete_my_failed_key", {
				p_job_id: jobId,
				p_wallet_address: w.wallet_address
			});
			if (error || data === false) failed++;
			else success++;
		}
		toast({
			title: `Deleted ${success} key${success === 1 ? "" : "s"}`,
			description: failed > 0 ? `${failed} failed to delete` : void 0,
			variant: failed > 0 ? "destructive" : "default"
		});
		setWalletsByBatch((s) => ({
			...s,
			[jobId]: (s[jobId] || []).map((w) => ({
				...w,
				private_key: null
			}))
		}));
		loadBatches();
	};
	if (authLoading || !user) return /* @__PURE__ */ import_jsx_runtime.jsx("div", {
		className: "min-h-screen flex items-center justify-center",
		children: /* @__PURE__ */ import_jsx_runtime.jsx(LoaderCircle, { className: "size-6 animate-spin text-muted-foreground" })
	});
	const displayName = profile?.display_name || profile?.email || user.email || "User";
	const totalFailedKeys = batches.reduce((s, b) => s + Number(b.failed_with_keys || 0), 0);
	return /* @__PURE__ */ import_jsx_runtime.jsx("div", {
		className: "min-h-screen aurora-bg pb-12",
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "container max-w-3xl mx-auto px-4 py-6",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex items-center justify-between mb-6",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
						to: "/",
						className: "inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(ArrowLeft, { className: "size-4" }), " ড্যাশবোর্ড"]
					}), /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
						variant: "outline",
						size: "sm",
						onClick: async () => {
							await signOut();
							nav("/");
						},
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(LogOut, { className: "size-4" }), " লগআউট"]
					})]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs(Card, {
					className: "glass-card-elevated mb-6",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(CardHeader, { children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex items-center justify-between gap-3",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx(CardTitle, {
							className: "text-xl",
							children: displayName
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
							className: "text-sm text-muted-foreground capitalize",
							children: [
								"লগইন: ",
								profile?.auth_method || "email",
								profile?.wallet_address && /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
									className: "ml-2 font-mono text-xs",
									children: [
										"· ",
										profile.wallet_address.slice(0, 6),
										"…",
										profile.wallet_address.slice(-4)
									]
								})
							]
						})] }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "text-right",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-2xl font-bold",
								children: batches.length
							}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-xs text-muted-foreground",
								children: "ব্যাচ"
							})]
						})]
					}) }), totalFailedKeys > 0 && /* @__PURE__ */ import_jsx_runtime.jsx(CardContent, {
						className: "pt-0",
						children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex items-center gap-2 p-3 rounded-lg bg-warning/10 border border-warning/30 text-sm",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(TriangleAlert, { className: "size-4 text-warning shrink-0" }), /* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("strong", { children: totalFailedKeys }), " টি ব্যর্থ ওয়ালেটের কী রাখা আছে।"] })]
						})
					})]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex items-center justify-between mb-3",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
						className: "text-lg font-semibold",
						children: "আমার ব্যাচ"
					}), /* @__PURE__ */ import_jsx_runtime.jsx(Button, {
						variant: "ghost",
						size: "sm",
						onClick: loadBatches,
						disabled: loading,
						children: /* @__PURE__ */ import_jsx_runtime.jsx(RefreshCw, { className: `size-4 ${loading ? "animate-spin" : ""}` })
					})]
				}),
				loading ? /* @__PURE__ */ import_jsx_runtime.jsx(Card, {
					className: "glass-card",
					children: /* @__PURE__ */ import_jsx_runtime.jsxs(CardContent, {
						className: "py-8 text-center text-muted-foreground",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(LoaderCircle, { className: "size-5 animate-spin mx-auto mb-2" }), " লোড হচ্ছে…"]
					})
				}) : batches.length === 0 ? /* @__PURE__ */ import_jsx_runtime.jsx(Card, {
					className: "glass-card",
					children: /* @__PURE__ */ import_jsx_runtime.jsxs(CardContent, {
						className: "py-10 text-center",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx(Coins, { className: "size-10 mx-auto mb-3 text-muted-foreground" }),
							/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-muted-foreground mb-4",
								children: "এখনো কোনো ব্যাচ নেই।"
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx(Button, {
								asChild: true,
								children: /* @__PURE__ */ import_jsx_runtime.jsx(Link, {
									to: "/claim",
									children: "ক্লেইম শুরু করুন"
								})
							})
						]
					})
				}) : /* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "space-y-3",
					children: batches.map((b) => /* @__PURE__ */ import_jsx_runtime.jsxs(Card, {
						className: "glass-card",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(CardHeader, {
							className: "pb-3",
							children: /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
								onClick: () => toggle(b.id),
								className: "w-full flex items-center justify-between gap-3 text-left",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "min-w-0 flex-1",
									children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "flex items-center gap-2 mb-1",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx("h3", {
											className: "font-semibold truncate",
											children: b.batch_name
										}), /* @__PURE__ */ import_jsx_runtime.jsx(Badge, {
											variant: b.status === "completed" ? "default" : "secondary",
											children: b.status
										})]
									}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
										className: "text-xs text-muted-foreground",
										children: new Date(b.created_at).toLocaleString()
									})]
								}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex items-center gap-4 text-sm",
									children: [
										/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
											className: "text-center",
											children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
												className: "font-semibold text-success",
												children: b.done
											}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
												className: "text-[10px] text-muted-foreground uppercase",
												children: "সম্পন্ন"
											})]
										}),
										/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
											className: "text-center",
											children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
												className: "font-semibold text-destructive",
												children: b.failed
											}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
												className: "text-[10px] text-muted-foreground uppercase",
												children: "ব্যর্থ"
											})]
										}),
										/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
											className: "text-center",
											children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
												className: "font-semibold",
												children: b.total
											}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
												className: "text-[10px] text-muted-foreground uppercase",
												children: "মোট"
											})]
										}),
										expanded[b.id] ? /* @__PURE__ */ import_jsx_runtime.jsx(ChevronDown, { className: "size-4" }) : /* @__PURE__ */ import_jsx_runtime.jsx(ChevronRight, { className: "size-4" })
									]
								})]
							})
						}), expanded[b.id] && /* @__PURE__ */ import_jsx_runtime.jsxs(CardContent, {
							className: "pt-0",
							children: [Number(b.failed_with_keys) > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "mb-3 flex items-center justify-between gap-2 flex-wrap",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "text-xs text-muted-foreground",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx("strong", {
										className: "text-foreground",
										children: b.failed_with_keys
									}), " টি ব্যর্থ ওয়ালেটের কী রাখা আছে।"]
								}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
										size: "sm",
										variant: "outline",
										className: "h-7",
										onClick: () => copyAllKeys(b.id),
										children: [/* @__PURE__ */ import_jsx_runtime.jsx(Copy, { className: "size-3" }), " সব কপি keys"]
									}), /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
										size: "sm",
										variant: "outline",
										className: "h-7 text-destructive hover:text-destructive border-destructive/40",
										onClick: () => deleteAllKeys(b.id),
										children: [/* @__PURE__ */ import_jsx_runtime.jsx(Trash2, { className: "size-3" }), " সব মুছুন"]
									})]
								})]
							}), walletsLoading[b.id] ? /* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "text-center py-4",
								children: /* @__PURE__ */ import_jsx_runtime.jsx(LoaderCircle, { className: "size-4 animate-spin mx-auto" })
							}) : (walletsByBatch[b.id] || []).length === 0 ? /* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-sm text-muted-foreground text-center py-4",
								children: "এই ব্যাচে কোনো ব্যর্থ ওয়ালেট নেই।"
							}) : /* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "space-y-2",
								children: (walletsByBatch[b.id] || []).map((w) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "p-3 rounded-lg bg-muted/50 border border-border space-y-2",
									children: [
										/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
											className: "flex items-center justify-between gap-2",
											children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
												className: "flex items-center gap-2 min-w-0",
												children: [/* @__PURE__ */ import_jsx_runtime.jsx(Wallet, { className: "size-3.5 text-muted-foreground shrink-0" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
													className: "font-mono text-xs truncate",
													children: w.wallet_address
												})]
											}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
												className: "flex items-center gap-1 shrink-0",
												children: [/* @__PURE__ */ import_jsx_runtime.jsx(Button, {
													size: "sm",
													variant: "ghost",
													className: "h-7 w-7 p-0",
													onClick: () => copy(w.wallet_address, "Address"),
													children: /* @__PURE__ */ import_jsx_runtime.jsx(Copy, { className: "size-3" })
												}), /* @__PURE__ */ import_jsx_runtime.jsx("a", {
													href: `https://celoscan.io/address/${w.wallet_address}`,
													target: "_blank",
													rel: "noreferrer",
													className: "inline-flex items-center justify-center h-7 w-7 rounded-md hover:bg-accent",
													children: /* @__PURE__ */ import_jsx_runtime.jsx(ExternalLink, { className: "size-3" })
												})]
											})]
										}),
										w.error_message && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
											className: "text-xs text-destructive/80 break-words",
											children: w.error_message
										}),
										w.private_key ? /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
											className: "flex items-center gap-2",
											children: [
												/* @__PURE__ */ import_jsx_runtime.jsxs("code", {
													className: "flex-1 px-2 py-1.5 text-xs font-mono bg-background rounded border border-border truncate",
													children: [
														w.private_key.slice(0, 10),
														"…",
														w.private_key.slice(-8)
													]
												}),
												/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
													size: "sm",
													variant: "outline",
													className: "h-7",
													onClick: () => copy(w.private_key || "", "প্রাইভেট কী"),
													children: [/* @__PURE__ */ import_jsx_runtime.jsx(Copy, { className: "size-3" }), " কপি"]
												}),
												/* @__PURE__ */ import_jsx_runtime.jsx(Button, {
													size: "sm",
													variant: "ghost",
													className: "h-7 text-destructive hover:text-destructive",
													onClick: () => deleteKey(b.id, w.wallet_address),
													children: /* @__PURE__ */ import_jsx_runtime.jsx(Trash2, { className: "size-3" })
												})
											]
										}) : /* @__PURE__ */ import_jsx_runtime.jsx("p", {
											className: "text-xs text-muted-foreground italic",
											children: "কী মুছে গেছে by you."
										})
									]
								}, w.wallet_address))
							})]
						})]
					}, b.id))
				})
			]
		})
	});
}
// src/routes/account.tsx?tsr-split=component
var SplitComponent = Account;
export { SplitComponent as component };
