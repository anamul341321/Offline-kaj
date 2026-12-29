import { r as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { n as useServerFn, t as createSsrRpc } from "./createSsrRpc-DrxYDLIm.mjs";
import { i as createServerFn } from "./server-BRxPw4fF.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-cWRqY7-5.mjs";
import { b as useNavigate, s as cn, t as Link, v as toast, y as useAuth } from "./router-CcV7I86e.mjs";
import { t as Button } from "./button-BCorjM9S.mjs";
import { t as Textarea } from "./textarea-H17uKgJx.mjs";
import { a as CardTitle, i as CardHeader, n as Card, r as CardContent, t as Badge } from "./badge-HS_WVu5_.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, o as Switch, r as SelectItem, t as Select } from "./select-BspPlHDv.mjs";
import { i as TabsTrigger, n as TabsContent, r as TabsList, t as Tabs } from "./tabs-BPZF5eTR.mjs";
import { C as RefreshCw, E as Plus, H as Eye, I as LoaderCircle, J as Clock, K as Copy, Q as ChevronUp, U as EyeOff, tt as ChevronDown, u as Trash2 } from "../_libs/lucide-react.mjs";
import { t as Input } from "./input-B5WSUJMv.mjs";
import { t as supabase } from "./client-COzBNuSK.mjs";
import { i as useQueryClient, n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { i as uniqueWalletKeys, n as deliverySlotLabel, t as claimResultRequest } from "./claim-app-results-Ce2D1pUK.mjs";
import { U as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
// node_modules/.nitro/vite/services/ssr/assets/DailyClaim-Bb-OceFj.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var retryDailyGasFailures = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input) => {
	if (!/^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i.test(input.runId)) throw new Error("Invalid batch");
	return input;
}).handler(createSsrRpc("33a8beaae78853a1c59384509b4213be243da636c33e601d57689bd57b075470"));
function dailyResultVersion(group) {
	return JSON.stringify([
		group.run,
		group.breakdown,
		group.failed_key_count
	]);
}
var claimAppToday = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(createSsrRpc("4fefee1dd0707cc399195e3dfa9cd6f72ca434f5eff36287c409c84bf2ca7c39"));
var claimAppKeys = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input) => claimResultRequest.parse(input)).handler(createSsrRpc("3d7fd9370a3dc587d16316cbc8ef20fa88892d0701d299683289eb58af740b92"));
var toneClass = {
	success: {
		box: "border-success/30 bg-success/5",
		count: "bg-success/15 text-success",
		dot: "bg-success"
	},
	muted: {
		box: "border-border bg-muted/40",
		count: "bg-muted text-foreground",
		dot: "bg-muted-foreground"
	},
	warning: {
		box: "border-warning/40 bg-warning/5",
		count: "bg-warning/20 text-foreground",
		dot: "bg-warning"
	},
	danger: {
		box: "border-destructive/30 bg-destructive/5",
		count: "bg-destructive/15 text-destructive",
		dot: "bg-destructive"
	}
};
/** One result category of a GoodApp run: count, plain reason, and its keys with single/all copy. */
function ClaimAppKeyBox({ runId, status, title, hint, count, tone, version, action }) {
	const getKeys = useServerFn(claimAppKeys);
	const [open, setOpen] = import_react.useState(false);
	const [keys, setKeys] = import_react.useState([]);
	const [next, setNext] = import_react.useState(0);
	const [busy, setBusy] = import_react.useState(false);
	const [notice, setNotice] = import_react.useState("");
	const request = import_react.useRef(0);
	const keysRef = import_react.useRef([]);
	async function load(offset, copyAll = false) {
		const ticket = ++request.current;
		setBusy(true);
		setNotice("");
		try {
			let rows = offset === 0 ? [] : keysRef.current;
			let cursor = offset;
			do {
				const response = await getKeys({ data: {
					runId,
					status,
					offset: cursor
				} });
				if (ticket !== request.current) return;
				rows = uniqueWalletKeys([...rows, ...response.keys]);
				cursor = response.nextOffset;
			} while (copyAll && cursor !== null);
			keysRef.current = rows;
			setKeys(rows);
			setNext(cursor);
			if (copyAll) {
				if (!rows.length) {
					setNotice("এই বাক্সে কোনো চাবি নেই");
					return;
				}
				await navigator.clipboard.writeText(rows.map((key) => key.private_key).join("\n"));
				setNotice(`${rows.length.toLocaleString("bn-BD")}টি চাবি কপি হয়েছে`);
			}
		} catch {
			if (ticket === request.current) setNotice("চাবি পাওয়া বা কপি করা যায়নি—আবার চেষ্টা করুন");
		} finally {
			if (ticket === request.current) setBusy(false);
		}
	}
	import_react.useEffect(() => {
		request.current++;
		keysRef.current = [];
		setKeys([]);
		setNext(0);
		setBusy(false);
		if (open) load(0);
		return () => {
			request.current++;
		};
	}, [
		runId,
		version,
		status,
		open
	]);
	async function copyOne(key) {
		try {
			await navigator.clipboard.writeText(key);
			setNotice("চাবি কপি হয়েছে");
		} catch {
			setNotice("কপি করা যায়নি");
		}
	}
	const t = toneClass[tone];
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: cn("rounded-xl border p-3 space-y-2", t.box),
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
				type: "button",
				className: "flex w-full items-start gap-3 text-left",
				"aria-expanded": open,
				onClick: () => setOpen((v) => !v),
				disabled: count === 0,
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("span", { className: cn("mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full", t.dot) }),
					/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
						className: "min-w-0 flex-1",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: "block font-semibold",
							children: title
						}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: "block text-xs text-muted-foreground",
							children: hint
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("span", {
						className: cn("shrink-0 rounded-full px-2.5 py-0.5 text-sm font-bold", t.count),
						children: count.toLocaleString("bn-BD")
					}),
					count > 0 && /* @__PURE__ */ import_jsx_runtime.jsx(ChevronDown, { className: cn("mt-0.5 h-5 w-5 shrink-0 transition-transform", open && "rotate-180") })
				]
			}),
			action,
			open && count > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "space-y-2 pt-1",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
						variant: "secondary",
						size: "sm",
						disabled: busy,
						onClick: () => void load(0, true),
						className: "w-full sm:w-auto",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx(Copy, {}),
							" সব কপি (",
							count.toLocaleString("bn-BD"),
							")"
						]
					}),
					notice && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						role: "status",
						className: "text-sm text-primary",
						children: notice
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "max-h-80 overflow-y-auto rounded-lg border border-border bg-background divide-y divide-border",
						children: [keys.map((key, index) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "p-3 space-y-1.5",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex items-center justify-between gap-2",
									children: [/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
										className: "text-xs text-muted-foreground",
										children: [(index + 1).toLocaleString("bn-BD"), key.reason ? ` · ${key.reason}` : ""]
									}), /* @__PURE__ */ import_jsx_runtime.jsx(Button, {
										size: "icon",
										variant: "ghost",
										title: "এই চাবি কপি করুন",
										"aria-label": "এই চাবি কপি করুন",
										onClick: () => void copyOne(key.private_key),
										children: /* @__PURE__ */ import_jsx_runtime.jsx(Copy, {})
									})]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("code", {
									className: "block break-all text-xs font-mono text-muted-foreground",
									children: key.wallet_address
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("code", {
									className: "block break-all select-all font-mono text-sm",
									children: key.private_key
								})
							]
						}, key.wallet_address)), !keys.length && !busy && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "p-4 text-sm text-muted-foreground",
							children: "এই বাক্সে কোনো চাবি নেই"
						})]
					}),
					busy && /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
						role: "status",
						className: "flex gap-2 items-center text-sm text-muted-foreground",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(LoaderCircle, { className: "h-4 w-4 animate-spin" }), " চাবি আসছে…"]
					}),
					next !== null && keys.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsx(Button, {
						variant: "outline",
						size: "sm",
						disabled: busy,
						onClick: () => void load(next),
						children: "আরও চাবি দেখুন"
					})
				]
			})
		]
	});
}
var phaseLabel$1 = (phase) => ({
	claiming: "ক্লেম হচ্ছে",
	gas_requesting: "গ্যাস আনা হচ্ছে",
	waiting_30m: "গ্যাসের পর আবার ক্লেমের অপেক্ষা",
	retrying: "আবার ক্লেম হচ্ছে",
	preparing_retry: "আবার শুরু হচ্ছে",
	completed: "সম্পন্ন"
})[phase] ?? "অপেক্ষায়";
var time = (iso) => iso ? new Date(iso).toLocaleTimeString("bn-BD", {
	hour: "numeric",
	minute: "2-digit",
	timeZone: "Asia/Dhaka"
}) : "";
function ClaimAppToday() {
	const { user } = useAuth();
	const getToday = useServerFn(claimAppToday);
	const retryGas = useServerFn(retryDailyGasFailures);
	const queryClient = useQueryClient();
	const [retrying, setRetrying] = import_react.useState(null);
	const [notice, setNotice] = import_react.useState(null);
	const { data, isError } = useQuery({
		queryKey: ["claim-app-today", user?.id],
		queryFn: () => getToday(),
		enabled: !!user,
		refetchInterval: 15e3
	});
	async function retry(runId) {
		setRetrying(runId);
		setNotice(null);
		try {
			const result = await retryGas({ data: { runId } });
			setNotice({
				runId,
				text: `${result.retried.toLocaleString("bn-BD")}টি চাবির জন্য আবার গ্যাস চাওয়া ও ক্লেম শুরু হয়েছে। গ্যাস না এলে আবার এই বাক্সেই দেখাবে।`
			});
			await queryClient.invalidateQueries({ queryKey: ["claim-app-today", user?.id] });
		} catch {
			setNotice({
				runId,
				text: "আবার শুরু করা যায়নি—তালিকা এখনো চলছে কি না দেখুন"
			});
		} finally {
			setRetrying(null);
		}
	}
	if (!data?.connected && !isError) return null;
	const groups = /* @__PURE__ */ new Map();
	for (const run of data?.runs ?? []) {
		const key = run.delivery_slot ?? "other";
		groups.set(key, [...groups.get(key) ?? [], run]);
	}
	return /* @__PURE__ */ import_jsx_runtime.jsxs("section", {
		className: "space-y-4 border-y border-border py-5",
		children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
			className: "text-lg font-semibold",
			children: "অন্য অ্যাপ থেকে আজকের ওয়ালেট"
		}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
			className: "text-sm text-muted-foreground",
			children: "প্রতিটি সময়ের তালিকা আলাদা। যে বাক্সে চাপ দেবেন, সেই কারণে আটকে থাকা চাবিগুলো দেখা ও কপি করা যাবে।"
		})] }), isError ? /* @__PURE__ */ import_jsx_runtime.jsx("p", {
			className: "text-sm text-destructive",
			children: "আজকের হিসাব পাওয়া যাচ্ছে না"
		}) : /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "flex flex-wrap gap-2",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs(Badge, {
					variant: "outline",
					children: ["ভেরিফাই আছে: ", Number(data?.lists.find((x) => x.kind === "whitelisted")?.received ?? 0).toLocaleString("bn-BD")]
				}), /* @__PURE__ */ import_jsx_runtime.jsxs(Badge, {
					variant: "outline",
					children: ["ভেরিফাই নেই: ", Number(data?.lists.find((x) => x.kind === "notWhitelisted")?.received ?? 0).toLocaleString("bn-BD")]
				})]
			}),
			!data?.runs.length && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
				className: "text-sm text-muted-foreground",
				children: "আজ এখনো ক্লেমের কোনো সম্পূর্ণ তালিকা আসেনি"
			}),
			[...groups.entries()].map(([slot, runs]) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "space-y-3",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("h3", {
					className: "flex items-center gap-2 text-base font-bold",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("span", { className: "h-px flex-1 bg-border" }),
						deliverySlotLabel(slot),
						" · ",
						time(runs[runs.length - 1].received_at),
						/* @__PURE__ */ import_jsx_runtime.jsx("span", { className: "h-px flex-1 bg-border" })
					]
				}), runs.map((run) => {
					const version = [
						run.phase,
						run.success,
						run.already_claimed,
						run.failed_gas,
						run.failed_kyc,
						run.failed_other,
						run.pending
					].join(":");
					const done = run.phase === "completed";
					const failed = run.failed_gas + run.failed_kyc + run.failed_other;
					return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "rounded-2xl border border-border bg-card p-3 sm:p-4 space-y-3 shadow-sm",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "flex flex-wrap items-center justify-between gap-2",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs("b", {
									className: "text-base",
									children: [
										run.network.toUpperCase(),
										" · ",
										run.total.toLocaleString("bn-BD"),
										" ওয়ালেট"
									]
								}), /* @__PURE__ */ import_jsx_runtime.jsx(Badge, {
									variant: "secondary",
									children: run.paused ? "GoodApp থেকে থামানো" : phaseLabel$1(run.phase)
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
								className: "text-sm text-muted-foreground",
								children: [
									"সফল ",
									run.success.toLocaleString("bn-BD"),
									" · আগেই ক্লেম ",
									run.already_claimed.toLocaleString("bn-BD"),
									" · ব্যর্থ ",
									failed.toLocaleString("bn-BD"),
									run.pending ? ` · চলছে ${run.pending.toLocaleString("bn-BD")}` : ""
								]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "space-y-2",
								children: [
									(run.gas_requested ?? 0) + (run.gas_loaded ?? 0) + (run.gas_load_failed ?? 0) > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										"aria-label": "গ্যাসের অবস্থা",
										className: "grid grid-cols-3 gap-2 text-center text-xs",
										children: [
											/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
												className: "rounded-md bg-muted py-1.5 text-muted-foreground",
												children: ["গ্যাস চাওয়া চলছে ", (run.gas_requested ?? 0).toLocaleString("bn-BD")]
											}),
											/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
												className: "rounded-md bg-primary/10 py-1.5 text-primary",
												children: ["গ্যাস এসেছে ", (run.gas_loaded ?? 0).toLocaleString("bn-BD")]
											}),
											/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
												className: "rounded-md bg-destructive/10 py-1.5 text-destructive",
												children: ["আসেনি ", (run.gas_load_failed ?? 0).toLocaleString("bn-BD")]
											})
										]
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx(ClaimAppKeyBox, {
										runId: run.id,
										version,
										status: "failed_gas",
										tone: "danger",
										count: run.failed_gas,
										title: "গ্যাসের জন্য ব্যর্থ",
										hint: done ? "গ্যাস চাওয়া হয়েছিল, কিন্তু আসেনি — চূড়ান্ত ব্যর্থ" : "গ্যাস চাওয়া চলছে, এলে আবার ক্লেম হবে",
										action: done && run.failed_gas > 0 ? /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
											className: "space-y-1",
											children: [/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
												disabled: retrying !== null,
												onClick: () => void retry(run.id),
												className: "w-full whitespace-normal",
												children: [/* @__PURE__ */ import_jsx_runtime.jsx(RefreshCw, { className: retrying === run.id ? "animate-spin" : "" }), retrying === run.id ? "আবার শুরু হচ্ছে…" : `আবার চেষ্টা করুন (${run.failed_gas.toLocaleString("bn-BD")}টি)`]
											}), notice?.runId === run.id && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
												role: "status",
												className: "text-xs text-primary",
												children: notice.text
											})]
										}) : void 0
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx(ClaimAppKeyBox, {
										runId: run.id,
										version,
										status: "failed_kyc",
										tone: "warning",
										count: run.failed_kyc,
										title: "ভেরিফাই নেই (Not whitelisted)",
										hint: `এই ওয়ালেটগুলো ${run.network.toUpperCase()}-এ ভেরিফাই করা নেই, তাই ক্লেম হয়নি`
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx(ClaimAppKeyBox, {
										runId: run.id,
										version,
										status: "failed_other",
										tone: "danger",
										count: run.failed_other,
										title: "অন্যান্য কারণে ব্যর্থ",
										hint: "প্রতিটি চাবির পাশে কারণ লেখা আছে"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx(ClaimAppKeyBox, {
										runId: run.id,
										version,
										status: "already_claimed",
										tone: "muted",
										count: run.already_claimed,
										title: "আগেই ক্লেম করা",
										hint: "এই সময়ের G$ আগেই তোলা হয়ে গেছে, গ্যাস খরচ হয়নি"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx(ClaimAppKeyBox, {
										runId: run.id,
										version,
										status: "success",
										tone: "success",
										count: run.success,
										title: "ক্লেম সফল",
										hint: "এবার G$ তোলা হয়েছে"
									}),
									run.pending > 0 && /* @__PURE__ */ import_jsx_runtime.jsx(ClaimAppKeyBox, {
										runId: run.id,
										version,
										status: "pending",
										tone: "muted",
										count: run.pending,
										title: "এখনো চলছে",
										hint: "ক্লেম বা গ্যাস আনার কাজ শেষ হয়নি"
									})
								]
							})
						]
					}, run.id);
				})]
			}, slot))
		] })]
	});
}
function shortAddr(a) {
	return a.slice(0, 6) + "…" + a.slice(-4);
}
function phaseLabel(p) {
	switch (p) {
		case "claiming": return "ক্লেম হচ্ছে";
		case "gas_requesting": return "গ্যাস রিকোয়েস্ট হচ্ছে";
		case "waiting_30m": return "অপেক্ষা চলছে";
		case "retrying": return "আবার চেষ্টা হচ্ছে";
		case "completed": return "সম্পন্ন";
		default: return "শুরু হয়নি";
	}
}
function statusInfo(s) {
	switch (s) {
		case "success": return {
			label: "ক্লেম সফল",
			icon: "✓",
			cls: "bg-emerald-500/15 text-emerald-500 border-emerald-500/30"
		};
		case "already_claimed": return {
			label: "আগেই ক্লেম করা",
			icon: "✓",
			cls: "bg-sky-500/15 text-sky-500 border-sky-500/30"
		};
		case "failed_kyc": return {
			label: "ফেস ভেরিফাই নেই",
			icon: "!",
			cls: "bg-violet-500/15 text-violet-500 border-violet-500/30"
		};
		case "failed_gas": return {
			label: "গ্যাস ফি নেই",
			icon: "⛽",
			cls: "bg-amber-500/15 text-amber-600 border-amber-500/30"
		};
		case "failed_other": return {
			label: "নেটওয়ার্ক সমস্যা",
			icon: "✗",
			cls: "bg-rose-500/15 text-rose-500 border-rose-500/30"
		};
		case "pending": return {
			label: "অপেক্ষায়",
			icon: "…",
			cls: "bg-muted text-muted-foreground border-border"
		};
		default: return {
			label: s || "—",
			icon: "•",
			cls: "bg-muted text-muted-foreground border-border"
		};
	}
}
function statusColor(s) {
	return statusInfo(s).cls;
}
function reasonBn(raw) {
	if (!raw) return null;
	const m = raw.toLowerCase();
	if (m.includes("verified claim")) return "বর্তমান ক্লেইমের সময়ে আগেই নেওয়ার প্রমাণ আছে";
	if (m.includes("unconfirmed") || m.includes("no entitlement") || m.includes("claim no-op")) return "ক্লেইম নিশ্চিত নয় — G$ পাওয়ার প্রমাণ নেই";
	if (m.includes("whitelist") || m.includes("not verified")) return "ওয়ালেটে ফেস ভেরিফিকেশন করা নেই";
	if (m.includes("insufficient")) return "গ্যাস ফি (CELO) নেই — গ্যাস লোড দরকার";
	if (m.includes("nonce")) return "নেটওয়ার্ক সংঘর্ষ (nonce) — আবার চেষ্টা হবে";
	if (m.includes("replacement fee")) return "আগের লেনদেন আটকে আছে — আবার চেষ্টা হবে";
	if (m.includes("coalesce") || m.includes("missing response") || m.includes("server response") || m.includes("timeout") || m.includes("fetch failed")) return "নেটওয়ার্ক (RPC) সাময়িক সমস্যা — আবার চেষ্টা হবে";
	if (m.includes("revert")) return "কন্ট্রাক্ট ক্লেম নেয়নি";
	return raw.slice(0, 120);
}
function fmt12(h, m) {
	const ampm = h >= 12 ? "PM" : "AM";
	return `${h % 12 === 0 ? 12 : h % 12}:${String(m).padStart(2, "0")} ${ampm}`;
}
function countdownParts(hour, minute, now) {
	const n = new Date(now);
	const targetUtcMin = (hour * 60 + minute - 360 + 1440) % 1440;
	const nowSec = n.getUTCHours() * 3600 + n.getUTCMinutes() * 60 + n.getUTCSeconds();
	let diff = targetUtcMin * 60 - nowSec;
	if (diff <= 0) diff += 86400;
	return {
		h: String(Math.floor(diff / 3600)).padStart(2, "0"),
		m: String(Math.floor(diff % 3600 / 60)).padStart(2, "0"),
		s: String(diff % 60).padStart(2, "0"),
		total: diff
	};
}
function DailyClaim() {
	const { user, loading } = useAuth();
	const navigate = useNavigate();
	const [activeNet, setActiveNet] = import_react.useState("celo");
	const [wallets, setWallets] = import_react.useState([]);
	const [walletCounts, setWalletCounts] = import_react.useState({
		celo: 0,
		xdc: 0,
		fuse: 0
	});
	const [groups, setGroups] = import_react.useState([]);
	const [tickNow, setTickNow] = import_react.useState(Date.now());
	import_react.useEffect(() => {
		const id = window.setInterval(() => setTickNow(Date.now()), 1e3);
		return () => window.clearInterval(id);
	}, []);
	const [pasteText, setPasteText] = import_react.useState("");
	const [pasteGroupId, setPasteGroupId] = import_react.useState("");
	const [adding, setAdding] = import_react.useState(false);
	const [addProgress, setAddProgress] = import_react.useState(null);
	const [refreshing, setRefreshing] = import_react.useState(false);
	const retryGas = useServerFn(retryDailyGasFailures);
	const [retryingGroup, setRetryingGroup] = import_react.useState(null);
	const [walletsLoading, setWalletsLoading] = import_react.useState(false);
	const [walletSearch, setWalletSearch] = import_react.useState("");
	const [walletLimit, setWalletLimit] = import_react.useState(100);
	const [shownKeys, setShownKeys] = import_react.useState({});
	const [openGroupRuns, setOpenGroupRuns] = import_react.useState({});
	const [openGroupFailed, setOpenGroupFailed] = import_react.useState({});
	const [openGroupSuccess, setOpenGroupSuccess] = import_react.useState({});
	const [detailByGroup, setDetailByGroup] = import_react.useState({});
	const [detailLoading, setDetailLoading] = import_react.useState({});
	const [loadedKinds, setLoadedKinds] = import_react.useState({});
	const [resultLimits, setResultLimits] = import_react.useState({});
	const [editingGroup, setEditingGroup] = import_react.useState(null);
	const [editDraft, setEditDraft] = import_react.useState({});
	const [showNewGroup, setShowNewGroup] = import_react.useState(false);
	const [newGroup, setNewGroup] = import_react.useState({
		name: "",
		hour: 0,
		minute: 0,
		waitMin: 30
	});
	const pollRef = import_react.useRef(null);
	const pasteRef = import_react.useRef(null);
	import_react.useEffect(() => {
		if (!loading && !user) navigate("/auth");
	}, [
		user,
		loading,
		navigate
	]);
	async function fetchStatus(showSpinner = false) {
		if (!user) return;
		if (showSpinner) setRefreshing(true);
		try {
			const statusRes = await supabase.functions.invoke("daily-claim-status");
			if (statusRes.data) {
				if (statusRes.data.wallet_counts) setWalletCounts(statusRes.data.wallet_counts);
				if (statusRes.data.groups) setGroups(statusRes.data.groups);
			}
		} finally {
			if (showSpinner) setRefreshing(false);
		}
	}
	async function loadWallets() {
		if (!user) return;
		setWalletsLoading(true);
		try {
			const res = await supabase.functions.invoke("daily-claim-wallets?action=list");
			if (res.data?.wallets) setWallets(res.data.wallets);
		} finally {
			setWalletsLoading(false);
		}
	}
	async function retryGroupGas(g) {
		if (!g.run || retryingGroup) return;
		setRetryingGroup(g.id);
		try {
			const result = await retryGas({ data: { runId: g.run.id } });
			setDetailByGroup((s) => {
				const next = { ...s };
				delete next[g.id];
				return next;
			});
			setLoadedKinds((s) => Object.fromEntries(Object.entries(s).filter(([key]) => !key.startsWith(`${g.id}:`))));
			toast({ title: `${result.retried} টি গ্যাসের জন্য ব্যর্থ ওয়ালেট আবার চালু হয়েছে` });
			await fetchStatus(true);
		} catch (error) {
			toast({
				title: "আবার চেষ্টা করা যায়নি",
				description: error instanceof Error ? error.message : "পরে আবার চেষ্টা করুন",
				variant: "destructive"
			});
		} finally {
			setRetryingGroup(null);
		}
	}
	async function fetchAll() {
		await Promise.all([fetchStatus(true), loadWallets()]);
	}
	async function loadDetail(groupId, kind = "all") {
		const loadKey = `${groupId}:${kind}`;
		const group = groups.find((g) => g.id === groupId);
		if (!group) return;
		const version = dailyResultVersion(group);
		setDetailLoading((s) => ({
			...s,
			[groupId]: true,
			[loadKey]: true
		}));
		try {
			const { data, error } = await supabase.functions.invoke("daily-claim-status", { body: {
				detail_group_id: groupId,
				detail_kind: kind
			} });
			if (error) throw error;
			setDetailByGroup((s) => {
				const prev = s[groupId] || {
					items: [],
					failed_keys: [],
					success_keys: []
				};
				return {
					...s,
					[groupId]: {
						items: data?.items ?? prev.items,
						failed_keys: data?.failed_keys ?? prev.failed_keys,
						success_keys: data?.success_keys ?? prev.success_keys
					}
				};
			});
			setLoadedKinds((s) => ({
				...s,
				[loadKey]: version
			}));
		} catch (e) {
			toast({
				title: "লোড করা যায়নি",
				description: e.message,
				variant: "destructive"
			});
		} finally {
			setDetailLoading((s) => ({
				...s,
				[groupId]: false,
				[loadKey]: false
			}));
		}
	}
	function ensureDetail(groupId, kind = "all") {
		const loadKey = `${groupId}:${kind}`;
		const group = groups.find((g) => g.id === groupId);
		if (group && loadedKinds[loadKey] !== dailyResultVersion(group) && !detailLoading[loadKey]) loadDetail(groupId, kind);
	}
	import_react.useEffect(() => {
		for (const g of groups) {
			if (openGroupRuns[g.id]) ensureDetail(g.id, "items");
			if (openGroupFailed[g.id]) ensureDetail(g.id, "failed");
			if (openGroupSuccess[g.id]) ensureDetail(g.id, "success");
		}
	}, [groups]);
	import_react.useEffect(() => {
		if (!user) return;
		fetchStatus(true);
		loadWallets();
		pollRef.current = window.setInterval(() => fetchStatus(false), 1e4);
		return () => {
			if (pollRef.current) clearInterval(pollRef.current);
		};
	}, [user]);
	const netGroups = import_react.useMemo(() => groups.filter((g) => g.network === activeNet), [groups, activeNet]);
	const visibleWallets = import_react.useMemo(() => wallets.filter((w) => (w.network || "celo") === activeNet), [wallets, activeNet]);
	const filteredWallets = import_react.useMemo(() => {
		const q = walletSearch.trim().toLowerCase();
		if (!q) return visibleWallets;
		return visibleWallets.filter((w) => w.wallet_address.toLowerCase().includes(q));
	}, [visibleWallets, walletSearch]);
	import_react.useEffect(() => {
		if (!pasteGroupId && netGroups.length > 0) setPasteGroupId(netGroups[0].id);
		if (pasteGroupId && !netGroups.find((g) => g.id === pasteGroupId)) setPasteGroupId(netGroups[0]?.id || "");
	}, [netGroups, pasteGroupId]);
	async function createGroup() {
		if (!newGroup.name.trim()) {
			toast({ title: "গ্রুপের নাম দিন" });
			return;
		}
		const { data, error } = await supabase.functions.invoke("daily-claim-wallets?action=create_group", { body: {
			network: activeNet,
			name: newGroup.name.trim(),
			start_hour_bd: newGroup.hour,
			start_minute_bd: newGroup.minute,
			retry_wait_minutes: newGroup.waitMin,
			enabled: true
		} });
		if (error || data?.error) {
			toast({
				title: "তৈরি করা যায়নি",
				description: data?.error || error?.message,
				variant: "destructive"
			});
			return;
		}
		toast({ title: "গ্রুপ তৈরি হয়েছে" });
		setShowNewGroup(false);
		setNewGroup({
			name: "",
			hour: 0,
			minute: 0,
			waitMin: 30
		});
		fetchAll();
	}
	async function saveGroup(g) {
		const patch = {
			id: g.id,
			name: editDraft.name ?? g.name,
			start_hour_bd: editDraft.start_hour_bd ?? g.start_hour_bd,
			start_minute_bd: editDraft.start_minute_bd ?? g.start_minute_bd,
			retry_wait_minutes: editDraft.retry_wait_minutes ?? g.retry_wait_minutes,
			enabled: editDraft.enabled ?? g.enabled
		};
		const { data, error } = await supabase.functions.invoke("daily-claim-wallets?action=update_group", { body: patch });
		if (error || data?.error) {
			toast({
				title: "সেভ ব্যর্থ",
				description: data?.error || error?.message,
				variant: "destructive"
			});
			return;
		}
		toast({ title: "সেভ হয়েছে" });
		setEditingGroup(null);
		setEditDraft({});
		fetchAll();
	}
	async function toggleGroupEnabled(g, enabled) {
		await supabase.functions.invoke("daily-claim-wallets?action=update_group", { body: {
			id: g.id,
			enabled
		} });
		fetchAll();
	}
	async function deleteGroup(g) {
		if (!confirm(`"${g.name}" গ্রুপ মুছে ফেলবেন? ওয়ালেটগুলো গ্রুপ থেকে আলাদা হয়ে যাবে (মুছবে না)।`)) return;
		await supabase.functions.invoke("daily-claim-wallets?action=delete_group", { body: { id: g.id } });
		toast({ title: "গ্রুপ মুছে ফেলা হয়েছে" });
		fetchAll();
	}
	async function addKeys() {
		const lines = pasteText.split(/\s+/).map((l) => l.trim()).filter(Boolean);
		if (lines.length === 0) {
			toast({ title: "অন্তত একটি কী পেস্ট করুন" });
			return;
		}
		if (netGroups.length === 0) {
			toast({ title: "আগে একটি গ্রুপ তৈরি করুন" });
			return;
		}
		const targetGroup = pasteGroupId || netGroups[0].id;
		const CHUNK = 200;
		setAdding(true);
		setAddProgress({
			done: 0,
			total: lines.length
		});
		let added = 0;
		let invalid = 0;
		try {
			for (let i = 0; i < lines.length; i += CHUNK) {
				const slice = lines.slice(i, i + CHUNK);
				const { data, error } = await supabase.functions.invoke("daily-claim-wallets?action=add", { body: {
					private_keys: slice,
					network: activeNet,
					group_id: targetGroup
				} });
				if (error) throw error;
				added += data?.added ?? 0;
				invalid += data?.invalid ?? 0;
				setAddProgress({
					done: Math.min(i + CHUNK, lines.length),
					total: lines.length
				});
			}
			const groupName = netGroups.find((g) => g.id === targetGroup)?.name || netGroups[0].name;
			toast({
				title: `${added} টি ওয়ালেট "${groupName}" গ্রুপে যোগ হয়েছে`,
				description: invalid ? `${invalid} টি অবৈধ কী বাদ` : void 0
			});
			setPasteText("");
			fetchAll();
		} catch (e) {
			toast({
				title: "ব্যর্থ",
				description: e?.message || String(e),
				variant: "destructive"
			});
		} finally {
			setAdding(false);
			setAddProgress(null);
		}
	}
	async function assignWalletGroup(walletId, groupId) {
		await supabase.functions.invoke("daily-claim-wallets?action=assign_group", { body: {
			wallet_ids: [walletId],
			group_id: groupId
		} });
		fetchAll();
	}
	async function removeWallet(id) {
		await supabase.functions.invoke("daily-claim-wallets?action=delete", { body: { id } });
		fetchAll();
	}
	async function toggleActive(id, is_active) {
		await supabase.functions.invoke("daily-claim-wallets?action=toggle", { body: {
			id,
			is_active
		} });
		fetchAll();
	}
	function copy(text, label = "কপি হয়েছে") {
		navigator.clipboard.writeText(text).then(() => toast({ title: label }));
	}
	function copyFailed(g) {
		const keys = detailByGroup[g.id]?.failed_keys || [];
		const loadKey = `${g.id}:failed`;
		if (loadedKinds[loadKey] !== dailyResultVersion(g) || detailLoading[loadKey]) {
			ensureDetail(g.id, "failed");
			toast({
				title: "কী লোড হচ্ছে",
				description: "লোড শেষ হলে আবার কপি করুন"
			});
			return;
		}
		if (keys.length === 0) return;
		copy(keys.map((k) => k.private_key).join("\n"), `${keys.length} টি ব্যর্থ কী কপি`);
	}
	function copySuccess(g) {
		const keys = detailByGroup[g.id]?.success_keys || [];
		const loadKey = `${g.id}:success`;
		if (loadedKinds[loadKey] !== dailyResultVersion(g) || detailLoading[loadKey]) {
			ensureDetail(g.id, "success");
			toast({
				title: "সফল কী লোড হচ্ছে",
				description: "লোড শেষ হলে আবার কপি করুন"
			});
			return;
		}
		if (keys.length === 0) return;
		copy(keys.map((k) => k.private_key).join("\n"), `${keys.length} টি সফল কী কপি`);
	}
	function waitRemainingFor(g) {
		const run = g.run;
		if (!run || run.phase !== "waiting_30m" || !run.gas_requests_done_at) return null;
		const endsAt = new Date(run.gas_requests_done_at).getTime() + g.retry_wait_minutes * 6e4;
		const left = Math.max(0, endsAt - tickNow);
		const totalSec = Math.ceil(left / 1e3);
		const m = Math.floor(totalSec / 60);
		const s = totalSec % 60;
		return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
	}
	if (loading) return /* @__PURE__ */ import_jsx_runtime.jsx("div", {
		className: "p-8 text-center text-muted-foreground",
		children: "লোড হচ্ছে…"
	});
	if (!user) return null;
	return /* @__PURE__ */ import_jsx_runtime.jsx("div", {
		className: "min-h-screen bg-background text-foreground",
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "max-w-4xl mx-auto p-4 sm:p-6 space-y-6",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsxs("header", {
					className: "flex items-center justify-between gap-3",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [
						/* @__PURE__ */ import_jsx_runtime.jsx(Link, {
							to: "/",
							className: "text-sm text-muted-foreground hover:text-foreground",
							children: "← হোম"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
							className: "text-2xl font-bold mt-1",
							children: "প্রতিদিনের অটো-ক্লেম"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-sm text-muted-foreground",
							children: "যত খুশি গ্রুপ — প্রতিটি গ্রুপের আলাদা সময় ও আলাদা ওয়ালেট সেট"
						})
					] }), /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
						variant: "outline",
						size: "sm",
						onClick: fetchAll,
						disabled: refreshing,
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(RefreshCw, { className: `w-4 h-4 mr-2 ${refreshing ? "animate-spin" : ""}` }), " রিফ্রেশ"]
					})]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx(ClaimAppToday, {}),
				/* @__PURE__ */ import_jsx_runtime.jsxs(Tabs, {
					value: activeNet,
					onValueChange: (v) => setActiveNet(v),
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs(TabsList, {
						className: "grid grid-cols-3 w-full max-w-sm",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs(TabsTrigger, {
								value: "celo",
								children: [
									"Celo (",
									walletCounts.celo,
									")"
								]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs(TabsTrigger, {
								value: "xdc",
								children: [
									"XDC (",
									walletCounts.xdc,
									")"
								]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs(TabsTrigger, {
								value: "fuse",
								children: [
									"Fuse (",
									walletCounts.fuse ?? 0,
									")"
								]
							})
						]
					}), [
						"celo",
						"xdc",
						"fuse"
					].map((net) => /* @__PURE__ */ import_jsx_runtime.jsxs(TabsContent, {
						value: net,
						className: "space-y-6 mt-4",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs(Card, { children: [/* @__PURE__ */ import_jsx_runtime.jsx(CardHeader, {
							className: "pb-3",
							children: /* @__PURE__ */ import_jsx_runtime.jsxs(CardTitle, {
								className: "flex items-center justify-between",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
									className: "flex items-center gap-2",
									children: [
										/* @__PURE__ */ import_jsx_runtime.jsx(Clock, { className: "w-4 h-4" }),
										" ক্লেম গ্রুপ — ",
										net.toUpperCase()
									]
								}), net === activeNet && /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
									size: "sm",
									onClick: () => setShowNewGroup((v) => !v),
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(Plus, { className: "w-4 h-4 mr-1" }), " নতুন গ্রুপ"]
								})]
							})
						}), /* @__PURE__ */ import_jsx_runtime.jsxs(CardContent, {
							className: "space-y-4",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "text-xs text-muted-foreground",
									children: "প্রতিটি গ্রুপের আলাদা শুরুর সময়, আলাদা অপেক্ষা সময় ও আলাদা ওয়ালেট সেট। যেমন: ৫০০ ওয়ালেট রাত ১২টায়, আরেক গ্রুপ ৩০০ ওয়ালেট রাত ৩টায়।"
								}),
								net === activeNet && showNewGroup && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "rounded-md border border-border p-3 space-y-3 bg-muted/30",
									children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "flex gap-2 flex-wrap",
										children: [
											/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
												className: "flex flex-col",
												children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
													className: "text-xs text-muted-foreground mb-1",
													children: "গ্রুপের নাম"
												}), /* @__PURE__ */ import_jsx_runtime.jsx(Input, {
													value: newGroup.name,
													onChange: (e) => setNewGroup({
														...newGroup,
														name: e.target.value
													}),
													placeholder: "যেমন: ব্যাচ A",
													className: "w-48"
												})]
											}),
											/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
												className: "flex flex-col",
												children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
													className: "text-xs text-muted-foreground mb-1",
													children: "শুরুর সময় (BD)"
												}), /* @__PURE__ */ import_jsx_runtime.jsx(Input, {
													type: "time",
													step: 60,
													value: `${String(newGroup.hour).padStart(2, "0")}:${String(newGroup.minute).padStart(2, "0")}`,
													onChange: (e) => {
														const [h, m] = (e.target.value || "00:00").split(":").map((x) => Number(x) || 0);
														setNewGroup({
															...newGroup,
															hour: h,
															minute: m
														});
													},
													className: "w-32"
												})]
											}),
											/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
												className: "flex flex-col",
												children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
													className: "text-xs text-muted-foreground mb-1",
													children: "অপেক্ষা (মিনিট)"
												}), /* @__PURE__ */ import_jsx_runtime.jsx(Input, {
													type: "number",
													min: 1,
													max: 240,
													value: newGroup.waitMin,
													onChange: (e) => setNewGroup({
														...newGroup,
														waitMin: Math.max(1, Math.min(240, Number(e.target.value) || 1))
													}),
													className: "w-24"
												})]
											}),
											/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
												className: "flex items-end gap-2",
												children: [/* @__PURE__ */ import_jsx_runtime.jsx(Button, {
													size: "sm",
													onClick: createGroup,
													children: "তৈরি করুন"
												}), /* @__PURE__ */ import_jsx_runtime.jsx(Button, {
													size: "sm",
													variant: "ghost",
													onClick: () => setShowNewGroup(false),
													children: "বাতিল"
												})]
											})
										]
									})
								}),
								groups.filter((g) => g.network === net).length === 0 ? /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
									className: "text-sm text-muted-foreground text-center py-4",
									children: [
										"এখনো কোনো ",
										net.toUpperCase(),
										" গ্রুপ নেই। উপরের \"নতুন গ্রুপ\" বোতাম চাপুন।"
									]
								}) : /* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "space-y-3",
									children: groups.filter((g) => g.network === net).map((g) => {
										const isEditing = editingGroup === g.id;
										const hr = isEditing ? editDraft.start_hour_bd ?? g.start_hour_bd : g.start_hour_bd;
										const mn = isEditing ? editDraft.start_minute_bd ?? g.start_minute_bd : g.start_minute_bd;
										const wt = isEditing ? editDraft.retry_wait_minutes ?? g.retry_wait_minutes : g.retry_wait_minutes;
										const nm = isEditing ? editDraft.name ?? g.name : g.name;
										const wr = waitRemainingFor(g);
										const successKeyCount = g.run ? (g.breakdown?.success ?? g.run.success) || 0 : 0;
										return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
											className: "rounded-lg border border-border bg-card p-3 space-y-2",
											children: [
												/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
													className: "flex items-center justify-between gap-2 flex-wrap",
													children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
														className: "flex items-center gap-2 flex-1 min-w-0",
														children: [
															isEditing ? /* @__PURE__ */ import_jsx_runtime.jsx(Input, {
																value: nm,
																onChange: (e) => setEditDraft({
																	...editDraft,
																	name: e.target.value
																}),
																className: "h-8 max-w-xs"
															}) : /* @__PURE__ */ import_jsx_runtime.jsx("span", {
																className: "font-semibold truncate",
																children: nm
															}),
															/* @__PURE__ */ import_jsx_runtime.jsxs(Badge, {
																variant: "outline",
																children: [g.wallet_count, " ওয়ালেট"]
															}),
															g.run && /* @__PURE__ */ import_jsx_runtime.jsx(Badge, {
																variant: "outline",
																children: phaseLabel(g.run.phase)
															})
														]
													}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
														className: "flex items-center gap-2",
														children: [/* @__PURE__ */ import_jsx_runtime.jsx(Switch, {
															checked: isEditing ? !!editDraft.enabled : g.enabled,
															onCheckedChange: (v) => {
																if (isEditing) setEditDraft({
																	...editDraft,
																	enabled: v
																});
																else toggleGroupEnabled(g, v);
															}
														}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
															className: "text-xs text-muted-foreground",
															children: (isEditing ? editDraft.enabled : g.enabled) ? "চালু" : "বন্ধ"
														})]
													})]
												}),
												/* @__PURE__ */ import_jsx_runtime.jsx("div", {
													className: "flex items-end gap-2 flex-wrap text-sm",
													children: isEditing ? /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [
														/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
															className: "flex flex-col",
															children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
																className: "text-xs text-muted-foreground mb-1",
																children: "সময় (BD)"
															}), /* @__PURE__ */ import_jsx_runtime.jsx(Input, {
																type: "time",
																step: 60,
																value: `${String(hr).padStart(2, "0")}:${String(mn).padStart(2, "0")}`,
																onChange: (e) => {
																	const [h, m] = (e.target.value || "00:00").split(":").map((x) => Number(x) || 0);
																	setEditDraft({
																		...editDraft,
																		start_hour_bd: h,
																		start_minute_bd: m
																	});
																},
																className: "w-32 h-8"
															})]
														}),
														/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
															className: "flex flex-col",
															children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
																className: "text-xs text-muted-foreground mb-1",
																children: "অপেক্ষা (মিনিট)"
															}), /* @__PURE__ */ import_jsx_runtime.jsx(Input, {
																type: "number",
																min: 1,
																max: 240,
																value: wt,
																onChange: (e) => setEditDraft({
																	...editDraft,
																	retry_wait_minutes: Math.max(1, Math.min(240, Number(e.target.value) || 1))
																}),
																className: "w-24 h-8"
															})]
														}),
														/* @__PURE__ */ import_jsx_runtime.jsx(Button, {
															size: "sm",
															onClick: () => saveGroup(g),
															children: "সেভ"
														}),
														/* @__PURE__ */ import_jsx_runtime.jsx(Button, {
															size: "sm",
															variant: "ghost",
															onClick: () => {
																setEditingGroup(null);
																setEditDraft({});
															},
															children: "বাতিল"
														})
													] }) : /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [
														/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
															className: "text-muted-foreground",
															children: ["শুরু: ", /* @__PURE__ */ import_jsx_runtime.jsxs("b", {
																className: "text-foreground",
																children: [fmt12(hr, mn), " BD"]
															})]
														}),
														/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
															className: "text-muted-foreground",
															children: ["অপেক্ষা: ", /* @__PURE__ */ import_jsx_runtime.jsxs("b", {
																className: "text-foreground",
																children: [wt, " মিনিট"]
															})]
														}),
														/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
															size: "sm",
															variant: "secondary",
															className: "ml-auto",
															onClick: () => {
																setPasteGroupId(g.id);
																pasteRef.current?.scrollIntoView({
																	behavior: "smooth",
																	block: "center"
																});
																setTimeout(() => pasteRef.current?.focus(), 400);
															},
															children: [/* @__PURE__ */ import_jsx_runtime.jsx(Plus, { className: "w-4 h-4 mr-1" }), " কী যোগ করুন"]
														}),
														/* @__PURE__ */ import_jsx_runtime.jsx(Button, {
															size: "sm",
															variant: "outline",
															onClick: () => {
																setEditingGroup(g.id);
																setEditDraft({ enabled: g.enabled });
															},
															children: "এডিট"
														}),
														/* @__PURE__ */ import_jsx_runtime.jsx(Button, {
															size: "sm",
															variant: "ghost",
															onClick: () => deleteGroup(g),
															children: /* @__PURE__ */ import_jsx_runtime.jsx(Trash2, { className: "w-4 h-4 text-rose-400" })
														})
													] })
												}),
												!isEditing && (() => {
													const cp = countdownParts(hr, mn, tickNow);
													const isSoon = cp.total <= 300;
													const isLive = !!(g.run && [
														"claiming",
														"requesting_gas",
														"waiting_30m",
														"retrying"
													].includes(g.run.phase));
													const segs = [
														{
															v: cp.h,
															l: "ঘণ্টা"
														},
														{
															v: cp.m,
															l: "মিনিট"
														},
														{
															v: cp.s,
															l: "সেকেন্ড"
														}
													];
													return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
														className: `relative overflow-hidden rounded-xl border ${isSoon ? "border-emerald-500/40" : "border-primary/25"} bg-gradient-to-br from-background via-card to-background p-4 shadow-[0_0_40px_-12px_hsl(var(--primary)/0.35)]`,
														children: [
															/* @__PURE__ */ import_jsx_runtime.jsx("div", {
																"aria-hidden": true,
																className: "pointer-events-none absolute inset-0 opacity-60 [background:radial-gradient(120%_60%_at_50%_-10%,hsl(var(--primary)/0.18),transparent_60%)]"
															}),
															/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
																className: "relative flex items-center justify-between gap-3 mb-3",
																children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
																	className: "flex items-center gap-2",
																	children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { className: `inline-flex h-2 w-2 rounded-full ${isLive ? "bg-emerald-400 animate-pulse" : isSoon ? "bg-amber-400 animate-pulse" : "bg-primary/70"}` }), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
																		className: "text-[10px] uppercase tracking-[0.22em] text-muted-foreground font-semibold",
																		children: isLive ? "এখন চলছে" : "পরের ক্লেইম বাকি"
																	})]
																}), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
																	className: "text-[10px] uppercase tracking-wider text-muted-foreground/80",
																	children: [fmt12(hr, mn), " BD"]
																})]
															}),
															/* @__PURE__ */ import_jsx_runtime.jsx("div", {
																className: "relative flex items-end justify-center gap-1.5 sm:gap-3",
																children: segs.map((seg, i) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
																	className: "contents",
																	children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
																		className: "flex flex-col items-center",
																		children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
																			className: "rounded-lg border border-border/60 bg-gradient-to-b from-card to-background px-3 sm:px-5 py-2 sm:py-3 shadow-inner min-w-[64px] sm:min-w-[88px]",
																			children: /* @__PURE__ */ import_jsx_runtime.jsx("div", {
																				className: `font-mono font-black tabular-nums text-4xl sm:text-6xl leading-none tracking-tight bg-clip-text text-transparent ${isSoon ? "bg-gradient-to-b from-emerald-300 to-emerald-500" : "bg-gradient-to-b from-foreground to-primary"}`,
																				children: seg.v
																			})
																		}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
																			className: "mt-1.5 text-[9px] sm:text-[10px] uppercase tracking-[0.28em] text-muted-foreground font-semibold",
																			children: seg.l
																		})]
																	}), i < 2 && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
																		className: "pb-7 sm:pb-8 text-3xl sm:text-5xl font-black text-primary/40 select-none",
																		children: ":"
																	})]
																}, seg.l))
															})
														]
													});
												})(),
												g.run && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
													className: "pt-3 border-t border-border space-y-3",
													children: [
														g.run.phase === "completed" && (g.breakdown?.failed_gas ?? g.run.failed_gas) > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
															onClick: () => retryGroupGas(g),
															disabled: retryingGroup !== null,
															className: "w-full sm:w-auto",
															children: [/* @__PURE__ */ import_jsx_runtime.jsx(RefreshCw, { className: `mr-2 h-4 w-4 ${retryingGroup === g.id ? "animate-spin" : ""}` }), retryingGroup === g.id ? "আবার শুরু হচ্ছে…" : `গ্যাসের জন্য ব্যর্থগুলো আবার চেষ্টা করুন (${g.breakdown?.failed_gas ?? g.run.failed_gas})`]
														}),
														(() => {
															const b = g.breakdown || {};
															const total = g.run.total || 0;
															const ok = (b.success ?? g.run.success) || 0;
															const already = b.already_claimed || 0;
															const kyc = b.failed_kyc || 0;
															const gasNeed = b.pending_gas_need || 0;
															const gasRequested = b.gas_requested || 0;
															const gasLoaded = b.gas_loaded || 0;
															const gasLoadFailed = b.gas_load_failed || 0;
															const gas = (b.failed_gas || 0) + gasNeed + gasRequested + gasLoaded + gasLoadFailed;
															const other = b.failed_other || 0;
															const waiting = b.pending_other ?? Math.max(0, total - ok - already - kyc - gas - other);
															const done = ok + already;
															const pct = total > 0 ? Math.round((total - waiting) / total * 100) : 0;
															const rows = [
																{
																	k: "ok",
																	label: "ক্লেম সফল",
																	value: ok,
																	hint: "নতুন G$ পেয়েছে",
																	cls: "text-emerald-500",
																	bar: "bg-emerald-500",
																	bg: "bg-emerald-500/10 border-emerald-500/25"
																},
																{
																	k: "already",
																	label: "আগেই ক্লেম করা",
																	value: already,
																	hint: "আজকের ক্লেম আগেই নেওয়া",
																	cls: "text-sky-500",
																	bar: "bg-sky-500",
																	bg: "bg-sky-500/10 border-sky-500/25"
																},
																{
																	k: "gas",
																	label: "গ্যাস ফি নেই",
																	value: gas,
																	hint: "অটো গ্যাস লোড হবে",
																	cls: "text-amber-600",
																	bar: "bg-amber-500",
																	bg: "bg-amber-500/10 border-amber-500/25"
																},
																{
																	k: "kyc",
																	label: "ফেস ভেরিফাই নেই",
																	value: kyc,
																	hint: "ওয়ালেট ভেরিফাই করুন",
																	cls: "text-violet-500",
																	bar: "bg-violet-500",
																	bg: "bg-violet-500/10 border-violet-500/25"
																},
																{
																	k: "other",
																	label: "নেটওয়ার্ক সমস্যা",
																	value: other,
																	hint: "পরে আবার চেষ্টা হবে",
																	cls: "text-rose-500",
																	bar: "bg-rose-500",
																	bg: "bg-rose-500/10 border-rose-500/25"
																},
																{
																	k: "wait",
																	label: "অপেক্ষায়",
																	value: waiting,
																	hint: "এখনো প্রসেস হয়নি",
																	cls: "text-muted-foreground",
																	bar: "bg-muted-foreground/40",
																	bg: "bg-muted/40 border-border"
																}
															].filter((r) => r.value > 0 || r.k === "ok");
															return /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [
																/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
																	className: "rounded-xl border border-border bg-gradient-to-br from-card to-muted/30 p-3 space-y-2",
																	children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
																		className: "flex items-end justify-between",
																		children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [
																			/* @__PURE__ */ import_jsx_runtime.jsx("div", {
																				className: "text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-semibold",
																				children: "আজকের ফলাফল"
																			}),
																			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
																				className: "text-2xl font-black tabular-nums",
																				children: [done, /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
																					className: "text-muted-foreground text-base font-bold",
																					children: [" / ", total]
																				})]
																			}),
																			/* @__PURE__ */ import_jsx_runtime.jsx("div", {
																				className: "text-[11px] text-muted-foreground",
																				children: "ক্লেম সম্পন্ন (নতুন + আগেই করা)"
																			})
																		] }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
																			className: "text-right",
																			children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
																				className: "text-xl font-black tabular-nums text-primary",
																				children: [pct, "%"]
																			}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
																				className: "text-[10px] text-muted-foreground",
																				children: "প্রসেস হয়েছে"
																			})]
																		})]
																	}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
																		className: "h-2.5 w-full rounded-full bg-muted overflow-hidden flex",
																		children: rows.filter((r) => r.value > 0).map((r) => /* @__PURE__ */ import_jsx_runtime.jsx("div", {
																			className: r.bar,
																			style: { width: `${total ? r.value / total * 100 : 0}%` }
																		}, r.k))
																	})]
																}),
																/* @__PURE__ */ import_jsx_runtime.jsx("div", {
																	className: "grid grid-cols-2 gap-2",
																	children: rows.map((r) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
																		className: `rounded-xl border p-2.5 ${r.bg}`,
																		children: [
																			/* @__PURE__ */ import_jsx_runtime.jsx("div", {
																				className: `text-xl font-black tabular-nums leading-none ${r.cls}`,
																				children: r.value
																			}),
																			/* @__PURE__ */ import_jsx_runtime.jsx("div", {
																				className: "text-[12px] font-semibold mt-1",
																				children: r.label
																			}),
																			/* @__PURE__ */ import_jsx_runtime.jsx("div", {
																				className: "text-[10px] text-muted-foreground leading-tight",
																				children: r.hint
																			})
																		]
																	}, r.k))
																}),
																gasRequested + gasLoaded + gasLoadFailed > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
																	className: "rounded-xl border border-amber-500/25 bg-amber-500/5 p-3 space-y-2",
																	children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
																		className: "text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-semibold",
																		children: "গ্যাসের অবস্থা"
																	}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
																		className: "grid grid-cols-3 gap-2 text-center",
																		children: [
																			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
																				className: "rounded-lg border border-sky-500/25 bg-sky-500/10 p-2",
																				children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
																					className: "text-lg font-black tabular-nums text-sky-500",
																					children: gasRequested
																				}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
																					className: "text-[10px] text-muted-foreground",
																					children: "চলছে"
																				})]
																			}),
																			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
																				className: "rounded-lg border border-emerald-500/25 bg-emerald-500/10 p-2",
																				children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
																					className: "text-lg font-black tabular-nums text-emerald-500",
																					children: gasLoaded
																				}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
																					className: "text-[10px] text-muted-foreground",
																					children: "গ্যাস এসেছে"
																				})]
																			}),
																			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
																				className: "rounded-lg border border-rose-500/25 bg-rose-500/10 p-2",
																				children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
																					className: "text-lg font-black tabular-nums text-rose-500",
																					children: gasLoadFailed
																				}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
																					className: "text-[10px] text-muted-foreground",
																					children: "গ্যাস আসেনি"
																				})]
																			})
																		]
																	})]
																})
															] });
														})(),
														g.run.phase === "waiting_30m" && wr && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
															className: "p-3 rounded-md bg-amber-500/10 border border-amber-500/30 text-center",
															children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
																className: "text-xs uppercase tracking-wider text-muted-foreground",
																children: "গ্যাস আসার অপেক্ষা"
															}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
																className: "font-mono font-black text-amber-400 text-3xl tabular-nums",
																children: wr
															})]
														}),
														successKeyCount > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
															className: "rounded-md border border-emerald-500/25 bg-emerald-500/5",
															children: [/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
																className: "w-full px-3 py-2 flex items-center justify-between text-sm",
																onClick: () => {
																	const willOpen = !openGroupSuccess[g.id];
																	setOpenGroupSuccess((s) => ({
																		...s,
																		[g.id]: willOpen
																	}));
																	if (willOpen) ensureDetail(g.id, "success");
																},
																children: [/* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [
																	"সফল ক্লেম কী (",
																	successKeyCount,
																	")"
																] }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
																	className: "flex items-center gap-2",
																	children: [/* @__PURE__ */ import_jsx_runtime.jsx(Button, {
																		size: "sm",
																		variant: "ghost",
																		onClick: (e) => {
																			e.stopPropagation();
																			copySuccess(g);
																		},
																		children: /* @__PURE__ */ import_jsx_runtime.jsx(Copy, { className: "w-4 h-4" })
																	}), openGroupSuccess[g.id] ? /* @__PURE__ */ import_jsx_runtime.jsx(ChevronUp, { className: "w-4 h-4" }) : /* @__PURE__ */ import_jsx_runtime.jsx(ChevronDown, { className: "w-4 h-4" })]
																})]
															}), openGroupSuccess[g.id] && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
																className: "px-3 pb-3 space-y-1 max-h-72 overflow-y-auto",
																children: [
																	detailLoading[`${g.id}:success`] && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
																		className: "text-xs text-muted-foreground py-2 text-center",
																		children: "কী লোড হচ্ছে…"
																	}),
																	!detailLoading[`${g.id}:success`] && (detailByGroup[g.id]?.success_keys || []).length === 0 && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
																		className: "text-xs text-muted-foreground py-2 text-center",
																		children: "কোনো কী পাওয়া যায়নি"
																	}),
																	(detailByGroup[g.id]?.success_keys || []).map((k) => {
																		const sk = `s:${g.id}:${k.wallet_address}`;
																		return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
																			className: "p-2 rounded-md bg-background/50 border border-emerald-500/20 text-xs",
																			children: [
																				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
																					className: "flex items-center justify-between gap-2",
																					children: [
																						/* @__PURE__ */ import_jsx_runtime.jsx("span", {
																							className: "font-mono",
																							children: shortAddr(k.wallet_address)
																						}),
																						/* @__PURE__ */ import_jsx_runtime.jsx(Badge, {
																							variant: "outline",
																							className: statusColor(k.status),
																							children: statusInfo(k.status).label
																						}),
																						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
																							className: "flex gap-1 ml-auto",
																							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Button, {
																								size: "sm",
																								variant: "ghost",
																								onClick: () => setShownKeys((s) => ({
																									...s,
																									[sk]: !s[sk]
																								})),
																								children: shownKeys[sk] ? /* @__PURE__ */ import_jsx_runtime.jsx(EyeOff, { className: "w-4 h-4" }) : /* @__PURE__ */ import_jsx_runtime.jsx(Eye, { className: "w-4 h-4" })
																							}), /* @__PURE__ */ import_jsx_runtime.jsx(Button, {
																								size: "sm",
																								variant: "ghost",
																								onClick: () => copy(k.private_key),
																								children: /* @__PURE__ */ import_jsx_runtime.jsx(Copy, { className: "w-4 h-4" })
																							})]
																						})
																					]
																				}),
																				shownKeys[sk] && /* @__PURE__ */ import_jsx_runtime.jsx("code", {
																					className: "block mt-1 break-all font-mono text-muted-foreground",
																					children: k.private_key
																				}),
																				k.tx_hash && /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
																					className: "text-muted-foreground mt-1 font-mono",
																					children: ["TX: ", shortAddr(k.tx_hash)]
																				})
																			]
																		}, k.wallet_address);
																	})
																]
															})]
														}),
														g.failed_key_count > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
															className: "rounded-md border border-border",
															children: [/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
																className: "w-full px-3 py-2 flex items-center justify-between text-sm",
																onClick: () => {
																	const willOpen = !openGroupFailed[g.id];
																	setOpenGroupFailed((s) => ({
																		...s,
																		[g.id]: willOpen
																	}));
																	if (willOpen) ensureDetail(g.id, "failed");
																},
																children: [/* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [
																	"ব্যর্থ কী (",
																	g.failed_key_count,
																	")"
																] }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
																	className: "flex items-center gap-2",
																	children: [/* @__PURE__ */ import_jsx_runtime.jsx(Button, {
																		size: "sm",
																		variant: "ghost",
																		onClick: (e) => {
																			e.stopPropagation();
																			copyFailed(g);
																		},
																		children: /* @__PURE__ */ import_jsx_runtime.jsx(Copy, { className: "w-4 h-4" })
																	}), openGroupFailed[g.id] ? /* @__PURE__ */ import_jsx_runtime.jsx(ChevronUp, { className: "w-4 h-4" }) : /* @__PURE__ */ import_jsx_runtime.jsx(ChevronDown, { className: "w-4 h-4" })]
																})]
															}), openGroupFailed[g.id] && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
																className: "px-3 pb-3 space-y-1 max-h-72 overflow-y-auto",
																children: [
																	detailLoading[`${g.id}:failed`] && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
																		className: "text-xs text-muted-foreground py-2 text-center",
																		children: "কী লোড হচ্ছে…"
																	}),
																	!detailLoading[`${g.id}:failed`] && loadedKinds[`${g.id}:failed`] && (detailByGroup[g.id]?.failed_keys || []).length === 0 && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
																		className: "text-xs text-muted-foreground py-2 text-center",
																		children: "কোনো ব্যর্থ কী পাওয়া যায়নি"
																	}),
																	(detailByGroup[g.id]?.failed_keys || []).map((k) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
																		className: "p-2 rounded-md bg-muted/40 border border-border text-xs",
																		children: [
																			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
																				className: "flex items-center justify-between gap-2",
																				children: [
																					/* @__PURE__ */ import_jsx_runtime.jsx("span", {
																						className: "font-mono",
																						children: shortAddr(k.wallet_address)
																					}),
																					/* @__PURE__ */ import_jsx_runtime.jsx(Badge, {
																						variant: "outline",
																						className: statusColor(k.status),
																						children: statusInfo(k.status).label
																					}),
																					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
																						className: "flex gap-1 ml-auto",
																						children: [/* @__PURE__ */ import_jsx_runtime.jsx(Button, {
																							size: "sm",
																							variant: "ghost",
																							onClick: () => setShownKeys((s) => ({
																								...s,
																								[k.wallet_address]: !s[k.wallet_address]
																							})),
																							children: shownKeys[k.wallet_address] ? /* @__PURE__ */ import_jsx_runtime.jsx(EyeOff, { className: "w-4 h-4" }) : /* @__PURE__ */ import_jsx_runtime.jsx(Eye, { className: "w-4 h-4" })
																						}), /* @__PURE__ */ import_jsx_runtime.jsx(Button, {
																							size: "sm",
																							variant: "ghost",
																							onClick: () => copy(k.private_key),
																							children: /* @__PURE__ */ import_jsx_runtime.jsx(Copy, { className: "w-4 h-4" })
																						})]
																					})
																				]
																			}),
																			shownKeys[k.wallet_address] && /* @__PURE__ */ import_jsx_runtime.jsx("code", {
																				className: "block mt-1 break-all font-mono text-muted-foreground",
																				children: k.private_key
																			}),
																			k.error && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
																				className: "text-muted-foreground mt-1",
																				children: reasonBn(k.error)
																			})
																		]
																	}, k.wallet_address))
																]
															})]
														}),
														/* @__PURE__ */ import_jsx_runtime.jsx("button", {
															className: "w-full text-xs text-muted-foreground hover:text-foreground flex items-center justify-center gap-1",
															onClick: () => {
																const willOpen = !openGroupRuns[g.id];
																setOpenGroupRuns((s) => ({
																	...s,
																	[g.id]: willOpen
																}));
																if (willOpen) ensureDetail(g.id, "items");
															},
															children: openGroupRuns[g.id] ? /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: ["লুকান ", /* @__PURE__ */ import_jsx_runtime.jsx(ChevronUp, { className: "w-3 h-3" })] }) : /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: ["প্রতিটি ওয়ালেটের অবস্থা ", /* @__PURE__ */ import_jsx_runtime.jsx(ChevronDown, { className: "w-3 h-3" })] })
														}),
														openGroupRuns[g.id] && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
															className: "space-y-1 max-h-72 overflow-y-auto text-xs",
															children: [
																detailLoading[g.id] && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
																	className: "text-muted-foreground py-2 text-center",
																	children: "লোড হচ্ছে…"
																}),
																(detailByGroup[g.id]?.items || []).slice(0, resultLimits[g.id] ?? 200).map((it) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
																	className: "flex items-center gap-2 p-2 rounded-md hover:bg-muted/40",
																	children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
																		className: "font-mono flex-1",
																		children: shortAddr(it.wallet_address)
																	}), /* @__PURE__ */ import_jsx_runtime.jsx(Badge, {
																		variant: "outline",
																		className: statusColor(it.final_status),
																		children: statusInfo(it.final_status).label
																	})]
																}, it.wallet_address)),
																(detailByGroup[g.id]?.items.length || 0) > (resultLimits[g.id] ?? 200) && /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
																	variant: "outline",
																	size: "sm",
																	className: "w-full",
																	onClick: () => setResultLimits((s) => ({
																		...s,
																		[g.id]: (s[g.id] ?? 200) + 200
																	})),
																	children: ["আরও ২০০টি দেখুন · মোট ", detailByGroup[g.id]?.items.length]
																})
															]
														})
													]
												})
											]
										}, g.id);
									})
								})
							]
						})] }), net === activeNet && /* @__PURE__ */ import_jsx_runtime.jsxs(Card, {
							className: "border-primary/20 shadow-[0_0_50px_-20px_hsl(var(--primary)/0.4)]",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(CardHeader, {
								className: "pb-3",
								children: /* @__PURE__ */ import_jsx_runtime.jsxs(CardTitle, {
									className: "flex items-center justify-between gap-2 flex-wrap",
									children: [/* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [
										"সেভ করা ",
										net.toUpperCase(),
										" ওয়ালেট (",
										walletCounts[net] ?? 0,
										")"
									] }), /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
										size: "sm",
										variant: "outline",
										onClick: loadWallets,
										disabled: walletsLoading,
										children: [/* @__PURE__ */ import_jsx_runtime.jsx(RefreshCw, { className: `w-4 h-4 mr-2 ${walletsLoading ? "animate-spin" : ""}` }), " তালিকা রিফ্রেশ"]
									})]
								})
							}), /* @__PURE__ */ import_jsx_runtime.jsxs(CardContent, {
								className: "space-y-4",
								children: [
									/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "space-y-2 rounded-xl border border-border/70 bg-gradient-to-br from-card to-background p-3",
										children: [
											/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
												className: "flex items-center justify-between gap-2",
												children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
													className: "text-xs uppercase tracking-[0.2em] text-muted-foreground font-semibold",
													children: "প্রাইভেট কী যোগ করুন"
												}), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
													className: "text-xs text-muted-foreground",
													children: [pasteText.split(/\s+/).filter(Boolean).length, " টি লাইন"]
												})]
											}),
											/* @__PURE__ */ import_jsx_runtime.jsx(Textarea, {
												ref: pasteRef,
												rows: 16,
												placeholder: `প্রতি লাইনে একটি প্রাইভেট কী পেস্ট করুন — ${net.toUpperCase()} নেটওয়ার্কে যোগ হবে।\nযেকোনো সময় পুরনো গ্রুপেও নতুন কী যোগ করা যাবে, ডুপ্লিকেট বাদ পড়বে।`,
												value: pasteText,
												onChange: (e) => setPasteText(e.target.value),
												className: "font-mono text-xs min-h-[320px] resize-y",
												spellCheck: false
											}),
											/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
												className: "flex items-center gap-2 flex-wrap",
												children: [
													/* @__PURE__ */ import_jsx_runtime.jsx("label", {
														className: "text-xs text-muted-foreground",
														children: "কোন গ্রুপে যোগ হবে:"
													}),
													/* @__PURE__ */ import_jsx_runtime.jsxs(Select, {
														value: pasteGroupId,
														onValueChange: setPasteGroupId,
														disabled: netGroups.length === 0,
														children: [/* @__PURE__ */ import_jsx_runtime.jsx(SelectTrigger, {
															className: "w-56 h-9",
															children: /* @__PURE__ */ import_jsx_runtime.jsx(SelectValue, { placeholder: "গ্রুপ বেছে নিন" })
														}), /* @__PURE__ */ import_jsx_runtime.jsx(SelectContent, { children: netGroups.map((g) => /* @__PURE__ */ import_jsx_runtime.jsxs(SelectItem, {
															value: g.id,
															children: [
																g.name,
																" · ",
																fmt12(g.start_hour_bd, g.start_minute_bd)
															]
														}, g.id)) })]
													}),
													/* @__PURE__ */ import_jsx_runtime.jsx(Button, {
														onClick: addKeys,
														disabled: adding || netGroups.length === 0,
														children: adding ? `যোগ হচ্ছে… ${addProgress ? `${addProgress.done}/${addProgress.total}` : ""}` : "যোগ করুন"
													})
												]
											}),
											netGroups.length === 0 && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
												className: "text-xs text-amber-400",
												children: "কী যোগ করার আগে অন্তত একটি গ্রুপ তৈরি করুন।"
											})
										]
									}),
									/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "flex items-center gap-2 flex-wrap",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
											value: walletSearch,
											onChange: (e) => {
												setWalletSearch(e.target.value);
												setWalletLimit(100);
											},
											placeholder: "ঠিকানা দিয়ে খুঁজুন…",
											className: "h-9 max-w-xs font-mono text-xs"
										}), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
											className: "text-xs text-muted-foreground",
											children: [
												filteredWallets.length,
												" টি মিলেছে · ",
												Math.min(walletLimit, filteredWallets.length),
												" টি দেখানো হচ্ছে"
											]
										})]
									}),
									walletsLoading && wallets.length === 0 ? /* @__PURE__ */ import_jsx_runtime.jsx("p", {
										className: "text-sm text-muted-foreground text-center py-4",
										children: "লোড হচ্ছে…"
									}) : filteredWallets.length === 0 ? /* @__PURE__ */ import_jsx_runtime.jsx("p", {
										className: "text-sm text-muted-foreground text-center py-4",
										children: "কোনো ওয়ালেট পাওয়া যায়নি।"
									}) : /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "space-y-1 max-h-96 overflow-y-auto",
										children: [filteredWallets.slice(0, walletLimit).map((w) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
											className: "flex items-center gap-2 p-2 rounded-md hover:bg-muted/40",
											children: [
												/* @__PURE__ */ import_jsx_runtime.jsx("span", {
													className: "font-mono text-xs flex-1 min-w-0 truncate",
													children: shortAddr(w.wallet_address)
												}),
												/* @__PURE__ */ import_jsx_runtime.jsxs(Select, {
													value: w.group_id || "__none__",
													onValueChange: (v) => assignWalletGroup(w.id, v === "__none__" ? null : v),
													children: [/* @__PURE__ */ import_jsx_runtime.jsx(SelectTrigger, {
														className: "h-8 w-40 text-xs",
														children: /* @__PURE__ */ import_jsx_runtime.jsx(SelectValue, { placeholder: "গ্রুপ" })
													}), /* @__PURE__ */ import_jsx_runtime.jsxs(SelectContent, { children: [/* @__PURE__ */ import_jsx_runtime.jsx(SelectItem, {
														value: "__none__",
														children: "— গ্রুপ নেই —"
													}), netGroups.map((g) => /* @__PURE__ */ import_jsx_runtime.jsx(SelectItem, {
														value: g.id,
														children: g.name
													}, g.id))] })]
												}),
												/* @__PURE__ */ import_jsx_runtime.jsx(Switch, {
													checked: w.is_active,
													onCheckedChange: (v) => toggleActive(w.id, v)
												}),
												/* @__PURE__ */ import_jsx_runtime.jsx(Button, {
													size: "sm",
													variant: "ghost",
													onClick: () => removeWallet(w.id),
													children: /* @__PURE__ */ import_jsx_runtime.jsx(Trash2, { className: "w-4 h-4 text-rose-400" })
												})
											]
										}, w.id)), filteredWallets.length > walletLimit && /* @__PURE__ */ import_jsx_runtime.jsx(Button, {
											variant: "outline",
											size: "sm",
											className: "w-full mt-2",
											onClick: () => setWalletLimit((n) => n + 200),
											children: "আরও ২০০টি দেখুন"
										})]
									})
								]
							})]
						})]
					}, net))]
				})
			]
		})
	});
}
export { DailyClaim as t };
