import { r as __toESM } from "./rolldown-runtime-nwr4M8im.js";
import { $ as useToast, M as createLucideIcon, Ot as require_react, a as Navigate, c as useAuth, i as Link, v as auth, xt as require_jsx_runtime } from "./index-2CtPPwmx.js";
import { t as ArrowLeft } from "./arrow-left-DJYOpXU8.js";
import { t as LoaderCircle } from "./loader-circle-BewCCvND.js";
import { t as Square } from "./square-BeZGuWba.js";
import { t as Sparkles } from "./sparkles-CvipCPVy.js";
import { t as ExternalLink } from "./external-link-DB5HTp7w.js";
import { t as Search } from "./search-XIGRystt.js";
import { t as Wallet } from "./wallet-DRytftrH.js";
import { t as Copy } from "./copy-Bk36kPXU.js";
import { t as Button } from "./button-U-eBLtZr.js";
import { t as Input } from "./input-DtMsnr_j.js";
import { t as Textarea } from "./textarea-CM12DMa_.js";
import { a as CardTitle, i as CardHeader, n as Card, r as CardContent, t as Badge } from "./badge-BQemy9qM.js";
import { i as TabsTrigger, n as TabsContent, r as TabsList, t as Tabs } from "./tabs-DrBbB9w1.js";
import { t as GasLoader } from "./GasLoader-qAgeJ9NN.js";
import { t as Fuel } from "./fuel-BUNO0iVe.js";
import { t as RefreshCw } from "./refresh-cw-NBE24cQV.js";
import { n as getAddress } from "./wallet-CN4c5qEN.js";
import { n as parseEther, t as formatEther } from "./units-CV3HDCN6.js";
/**
* @license lucide-react v0.575.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Send = createLucideIcon("send", [["path", {
	d: "M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z",
	key: "1ffxy3"
}], ["path", {
	d: "m21.854 2.147-10.94 10.939",
	key: "12cjpa"
}]]);
// src/lib/celo-batch/rules.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
function celoRecipients(input) {
	const entries = Array.isArray(input) ? input : input.trim().split(/[\s,;]+/).filter(Boolean);
	if (!entries.length || entries.length > 1e4) throw new Error("১ থেকে ১০,০০০টি ঠিকানা দিন");
	const addresses = entries.map((entry, index) => {
		try {
			const address = getAddress(entry.trim());
			if (address === "0x0000000000000000000000000000000000000000") throw new Error();
			return address;
		} catch {
			throw new Error(`${index + 1} নম্বর ঠিকানাটি সঠিক নয়`);
		}
	});
	if (new Set(addresses.map((a) => a.toLowerCase())).size !== addresses.length) throw new Error("একই ঠিকানা একাধিকবার দেওয়া হয়েছে; অতিরিক্ত পাঠানো ঠেকাতে ঠিক করুন");
	return addresses;
}
function celoAmount(input) {
	if (!/^\d+(\.\d{1,18})?$/.test(input.trim())) throw new Error("সঠিক CELO পরিমাণ দিন; সর্বোচ্চ ১৮ ঘর দশমিক");
	const amount = parseEther(input.trim());
	if (amount <= 0n) throw new Error("CELO পরিমাণ শূন্যের বেশি হতে হবে");
	return amount;
}
function celoTotal(amount, count) {
	return formatEther(celoAmount(amount) * BigInt(count));
}
// src/components/CeloBatchSend.tsx
var import_jsx_runtime = require_jsx_runtime();
var labels = {
	running: "পাঠানো চলছে",
	stopping: "বন্ধ হচ্ছে",
	stopped: "বন্ধ হয়েছে",
	completed: "ব্যাচ শেষ",
	failed: "ব্যর্থ",
	pending: "অপেক্ষায়",
	confirming: "নিশ্চিত হচ্ছে",
	success: "পাঠানো হয়েছে",
	cancelled: "বন্ধ করা হয়েছে"
};
async function celoApi(body) {
	const token = await auth.currentUser?.getIdToken();
	if (!token) throw new Error("আবার লগইন করুন");
	const res = await fetch("/api/celo-tools", {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			Authorization: `Bearer ${token}`
		},
		body: JSON.stringify(body)
	});
	const json = await res.json().catch(() => ({}));
	if (!res.ok) throw new Error(json?.error || `HTTP ${res.status}`);
	return json;
}
function CeloBatchSend() {
	const { user } = useAuth();
	const [key, setKey] = import_react.useState(""), [addresses, setAddresses] = import_react.useState(""), [amount, setAmount] = import_react.useState("0.1");
	const [busy, setBusy] = import_react.useState(false), [error, setError] = import_react.useState(""), [quote, setQuote] = import_react.useState(null), [result, setResult] = import_react.useState(null);
	const [clientId, setClientId] = import_react.useState(""), [page, setPage] = import_react.useState(0);
	const active = result?.job && ["running", "stopping"].includes(result.job.status);
	let recipients = [];
	let inputError = "";
	let total = "0";
	try {
		if (addresses.trim()) recipients = celoRecipients(addresses);
		total = celoTotal(amount, recipients.length);
	} catch (e) {
		inputError = e instanceof Error ? e.message : "তথ্য সঠিক নয়";
	}
	const refresh = async () => {
		try {
			setResult(await celoApi({ action: "batch_status" }));
		} catch (e) {
			setError(e instanceof Error ? e.message : "ফলাফল দেখা যাচ্ছে না");
		}
	};
	import_react.useEffect(() => {
		setResult(null);
		setQuote(null);
		setKey("");
		setClientId("");
		setPage(0);
		setError("");
		if (!user) return;
		let cancelled = false;
		const read = async () => {
			try {
				const next = await celoApi({ action: "batch_status" });
				if (!cancelled) setResult(next);
			} catch (e) {
				if (!cancelled) setError(e instanceof Error ? e.message : "ফলাফল দেখা যাচ্ছে না");
			}
		};
		read();
		const timer = setInterval(() => void read(), 5e3);
		return () => {
			cancelled = true;
			clearInterval(timer);
		};
	}, [user?.id]);
	const changed = () => {
		setQuote(null);
		setClientId("");
		setError("");
	};
	const check = async () => {
		setBusy(true);
		setError("");
		try {
			const q = await celoApi({
				action: "batch_quote",
				key,
				recipients,
				amount
			});
			setQuote(q);
			setClientId(crypto.randomUUID());
		} catch (e) {
			setError(e instanceof Error ? e.message : "খরচ জানা যায়নি");
		} finally {
			setBusy(false);
		}
	};
	const send = async () => {
		if (!quote?.sufficient || !clientId) return;
		if (!confirm(`${quote.recipients.length}টি ঠিকানায় প্রতিটিতে ${quote.amount} CELO পাঠাবেন?\nমোট ${quote.total} CELO, গ্যাসের খরচ আলাদা।\nপাঠানো CELO ফেরত আনা যাবে না।`)) return;
		setBusy(true);
		setError("");
		try {
			await celoApi({
				action: "batch_submit",
				key,
				recipients: quote.recipients,
				amount: quote.amount,
				clientId
			});
			setKey("");
			setQuote(null);
			setClientId("");
			await refresh();
		} catch (e) {
			setError(e instanceof Error ? e.message : "পাঠানো শুরু হয়নি");
		} finally {
			setBusy(false);
		}
	};
	const stop = async () => {
		if (!result?.job || !confirm("যেগুলো এখনো পাঠানো হয়নি সেগুলো বন্ধ করবেন? পাঠানো লেনদেন বাতিল করা যায় না।")) return;
		try {
			await celoApi({
				action: "batch_stop",
				job_id: result.job.id
			});
			await refresh();
		} catch (e) {
			setError(e instanceof Error ? e.message : "বন্ধ হয়নি");
		}
	};
	const rows = (result?.chunks ?? []).flatMap((c) => Array.isArray(c.recipients) ? c.recipients.map((address) => ({
		address,
		status: c.status,
		hash: c.tx_hash,
		error: c.error_message
	})) : []);
	const sent = rows.filter((r) => r.status === "success").length, failed = rows.filter((r) => r.status === "failed").length;
	const copyFailed = async () => {
		try {
			await navigator.clipboard.writeText(rows.filter((r) => r.status === "failed").map((r) => r.address).join("\n"));
		} catch {
			setError("কপি হয়নি; আবার চেষ্টা করুন");
		}
	};
	return /* @__PURE__ */ import_jsx_runtime.jsxs("section", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("header", {
				className: "flex items-center gap-3",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "icon-emerald p-3 rounded-lg",
					children: /* @__PURE__ */ import_jsx_runtime.jsx(Fuel, { className: "size-6" })
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
					className: "text-xl font-bold",
					children: "একসাথে CELO পাঠান"
				}), /* @__PURE__ */ import_jsx_runtime.jsx(Badge, {
					variant: "outline",
					children: "Celo Mainnet"
				})] })]
			}),
			!active && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "space-y-4",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "space-y-2",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
							htmlFor: "celo-main-key",
							className: "text-sm font-medium",
							children: "মূল ওয়ালেটের প্রাইভেট কী"
						}), /* @__PURE__ */ import_jsx_runtime.jsx(Input, {
							id: "celo-main-key",
							type: "password",
							autoComplete: "off",
							value: key,
							onChange: (e) => {
								setKey(e.target.value);
								changed();
							},
							placeholder: "0x…",
							disabled: busy,
							className: "font-mono"
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "space-y-2",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
							htmlFor: "celo-each",
							className: "text-sm font-medium",
							children: "প্রতি ঠিকানায় CELO"
						}), /* @__PURE__ */ import_jsx_runtime.jsx(Input, {
							id: "celo-each",
							inputMode: "decimal",
							value: amount,
							onChange: (e) => {
								setAmount(e.target.value);
								changed();
							},
							disabled: busy
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "space-y-2",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
							htmlFor: "celo-receivers",
							className: "text-sm font-medium",
							children: "প্রাপকের ঠিকানা · সর্বোচ্চ ১০,০০০টি"
						}), /* @__PURE__ */ import_jsx_runtime.jsx(Textarea, {
							id: "celo-receivers",
							value: addresses,
							onChange: (e) => {
								setAddresses(e.target.value);
								changed();
							},
							disabled: busy,
							rows: 8,
							placeholder: "0x…\n0x…",
							className: "font-mono text-xs"
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex flex-wrap justify-between gap-2 border-y border-border py-3 text-sm",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [recipients.length.toLocaleString("bn-BD"), "টি ঠিকানা"] }), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
							className: "font-semibold",
							children: [
								"মোট ",
								total,
								" CELO"
							]
						})]
					}),
					inputError && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-sm text-destructive",
						children: inputError
					}),
					!quote && /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
						onClick: check,
						disabled: busy || !key || !recipients.length || !!inputError,
						className: "w-full",
						children: [busy ? /* @__PURE__ */ import_jsx_runtime.jsx(LoaderCircle, { className: "size-4 animate-spin" }) : /* @__PURE__ */ import_jsx_runtime.jsx(Wallet, { className: "size-4" }), "ব্যালেন্স ও খরচ দেখুন"]
					}),
					quote && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "space-y-3 border-t border-border pt-4",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs("dl", {
								className: "grid grid-cols-2 gap-2 text-sm",
								children: [
									/* @__PURE__ */ import_jsx_runtime.jsx("dt", {
										className: "text-muted-foreground",
										children: "মূল ওয়ালেটে আছে"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsxs("dd", {
										className: "text-right break-all",
										children: [quote.balance, " CELO"]
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("dt", {
										className: "text-muted-foreground",
										children: "আনুমানিক গ্যাসের খরচ"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsxs("dd", {
										className: "text-right break-all",
										children: [quote.fees, " CELO"]
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("dt", {
										className: "font-medium",
										children: "খরচসহ প্রয়োজন"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsxs("dd", {
										className: "text-right font-semibold break-all",
										children: [quote.required, " CELO"]
									})
								]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
								className: "text-xs text-muted-foreground",
								children: [
									"গ্যাসের খরচ আলাদা; প্রতিটি ঠিকানায় পুরো ",
									quote.amount,
									" CELO যাবে।"
								]
							}),
							!quote.sufficient && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-sm text-destructive",
								children: "মূল ওয়ালেটে পর্যাপ্ত CELO নেই।"
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
								onClick: send,
								disabled: busy || !quote.sufficient,
								className: "w-full",
								children: [busy ? /* @__PURE__ */ import_jsx_runtime.jsx(LoaderCircle, { className: "size-4 animate-spin" }) : /* @__PURE__ */ import_jsx_runtime.jsx(Send, { className: "size-4" }), "CELO পাঠান"]
							})
						]
					})
				]
			}),
			error && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
				role: "alert",
				className: "text-sm text-destructive break-words",
				children: error
			}),
			result?.job && /* @__PURE__ */ import_jsx_runtime.jsxs("section", {
				className: "space-y-4 border-t border-border pt-5",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex items-center justify-between gap-2",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(Badge, { children: labels[result.job.status] ?? result.job.status }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex gap-2",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Button, {
								size: "icon",
								variant: "ghost",
								"aria-label": "হালনাগাদ",
								onClick: () => void refresh(),
								children: /* @__PURE__ */ import_jsx_runtime.jsx(RefreshCw, { className: "size-4" })
							}), result.job.status === "running" && /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
								variant: "destructive",
								size: "sm",
								onClick: stop,
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(Square, { className: "size-4" }), "বন্ধ করুন"]
							})]
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "grid grid-cols-3 gap-2 text-center",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("strong", {
								className: "text-xl",
								children: result.job.total.toLocaleString("bn-BD")
							}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-xs text-muted-foreground",
								children: "মোট"
							})] }),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("strong", {
								className: "text-xl text-success",
								children: sent.toLocaleString("bn-BD")
							}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-xs text-muted-foreground",
								children: "পাঠানো হয়েছে"
							})] }),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("strong", {
								className: "text-xl text-destructive",
								children: failed.toLocaleString("bn-BD")
							}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-xs text-muted-foreground",
								children: "ব্যর্থ"
							})] })
						]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
						className: "text-sm text-muted-foreground",
						children: [
							"প্রতি ঠিকানায় ",
							result.job.amount,
							" CELO"
						]
					}),
					failed > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
						variant: "outline",
						size: "sm",
						onClick: copyFailed,
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(Copy, { className: "size-4" }), "ব্যর্থ ঠিকানা কপি করুন"]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "space-y-2 max-h-96 overflow-y-auto",
						children: rows.slice(page * 100, page * 100 + 100).map((r) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "border border-border rounded-lg p-3 space-y-1",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex items-center justify-between gap-2",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
										className: "font-mono text-xs truncate",
										title: r.address,
										children: r.address
									}), /* @__PURE__ */ import_jsx_runtime.jsx(Badge, {
										variant: r.status === "failed" ? "destructive" : "secondary",
										className: "shrink-0 text-xs",
										children: labels[r.status]
									})]
								}),
								r.error && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "text-xs text-destructive",
									children: r.error
								}),
								r.hash && /* @__PURE__ */ import_jsx_runtime.jsxs("a", {
									href: `https://celoscan.io/tx/${r.hash}`,
									target: "_blank",
									rel: "noreferrer",
									className: "text-xs text-primary inline-flex gap-1 items-center",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(ExternalLink, { className: "size-3" }), "লেনদেন দেখুন"]
								})
							]
						}, r.address))
					}),
					rows.length > 100 && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex items-center justify-between gap-2",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx(Button, {
								variant: "outline",
								size: "sm",
								disabled: page === 0,
								onClick: () => setPage((p) => p - 1),
								children: "আগেরগুলো"
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
								className: "text-xs",
								children: [
									page + 1,
									" / ",
									Math.ceil(rows.length / 100)
								]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx(Button, {
								variant: "outline",
								size: "sm",
								disabled: (page + 1) * 100 >= rows.length,
								onClick: () => setPage((p) => p + 1),
								children: "পরেরগুলো"
							})
						]
					})
				]
			})
		]
	});
}
// src/pages/Farmer.tsx
function Farmer() {
	const { user, session, loading: authLoading } = useAuth();
	const { toast } = useToast();
	const [sweepKeys, setSweepKeys] = import_react.useState("");
	const [receiver, setReceiver] = import_react.useState("");
	const [sweeping, setSweeping] = import_react.useState(false);
	const [sweepResults, setSweepResults] = import_react.useState(null);
	const [sweepSummary, setSweepSummary] = import_react.useState(null);
	const [sweepProgress, setSweepProgress] = import_react.useState(null);
	const [activeSweepJobId, setActiveSweepJobId] = import_react.useState(null);
	const [checkInput, setCheckInput] = import_react.useState("");
	const [checking, setChecking] = import_react.useState(false);
	const [checkProgress, setCheckProgress] = import_react.useState(null);
	const [checkResults, setCheckResults] = import_react.useState(null);
	const [onlyNonZero, setOnlyNonZero] = import_react.useState(false);
	const checkStopRef = import_react.useState(() => ({ stop: false }))[0];
	const runBalanceCheck = async () => {
		const inputs = checkInput.split(/[\s,;\n]+/).map((s) => s.trim()).filter(Boolean);
		if (inputs.length === 0) {
			toast({
				title: "অন্তত একটি ঠিকানা বা প্রাইভেট কী দিন",
				variant: "destructive"
			});
			return;
		}
		if (inputs.length > 5e4) {
			toast({
				title: "একবারে সর্বোচ্চ ৫০,০০০টি দিন",
				variant: "destructive"
			});
			return;
		}
		checkStopRef.stop = false;
		setChecking(true);
		setCheckResults(null);
		setCheckProgress({
			done: 0,
			total: inputs.length,
			totalCelo: 0
		});
		try {
			let totalCelo = 0;
			let ok = 0;
			let errors = 0;
			const allResults = [];
			const CHUNK = 500;
			for (let i = 0; i < inputs.length; i += CHUNK) {
				if (checkStopRef.stop) {
					toast({
						title: "চেক বন্ধ করা হয়েছে",
						description: `${allResults.length}টি পর্যন্ত চেক হয়েছে।`
					});
					break;
				}
				const token = await auth.currentUser?.getIdToken();
				if (!token) throw new Error("আবার লগইন করুন");
				const chunk = inputs.slice(i, i + CHUNK);
				const res = await fetch("/api/celo-tools", {
					method: "POST",
					headers: {
						"Content-Type": "application/json",
						Authorization: `Bearer ${token}`
					},
					body: JSON.stringify({
						action: "balance_check",
						inputs: chunk
					})
				});
				const json = await res.json().catch(() => ({}));
				if (!res.ok) {
					toast({
						title: "দেখা যায়নি",
						description: json?.error || `HTTP ${res.status}`,
						variant: "destructive"
					});
					break;
				}
				totalCelo += Number(json.total_celo || 0);
				ok += Number(json.ok || 0);
				errors += Number(json.errors || 0);
				if (Array.isArray(json.results)) allResults.push(...json.results);
				setCheckProgress({
					done: Math.min(inputs.length, i + chunk.length),
					total: inputs.length,
					totalCelo
				});
				setCheckResults({
					total_celo: totalCelo,
					ok,
					errors,
					results: [...allResults]
				});
			}
		} catch (e) {
			toast({
				title: "সংযোগের সমস্যা",
				description: e?.message || String(e),
				variant: "destructive"
			});
		} finally {
			setChecking(false);
		}
	};
	const copyAddresses = async () => {
		if (!checkResults) return;
		const addrs = checkResults.results.filter((r) => r.address).map((r) => r.address).join("\n");
		await navigator.clipboard.writeText(addrs);
		toast({ title: "ঠিকানা কপি হয়েছে" });
	};
	const copyNonZeroAddresses = async () => {
		if (!checkResults) return;
		const addrs = checkResults.results.filter((r) => r.address && Number(r.balance || 0) > 0).map((r) => r.address).join("\n");
		if (!addrs) {
			toast({
				title: "ব্যালেন্স আছে এমন কোনো ঠিকানা নেই",
				variant: "destructive"
			});
			return;
		}
		await navigator.clipboard.writeText(addrs);
		const count = addrs.split("\n").length;
		toast({ title: `${count}টি ফান্ডেড ঠিকানা কপি হয়েছে` });
	};
	import_react.useEffect(() => {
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
						Authorization: `Bearer ${token}`
					},
					body: JSON.stringify({ action: "sweep_status" })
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
					failed: j.failed_count || 0
				});
				if (Array.isArray(data?.results)) setSweepResults(data.results);
				if (j.status === "running" || j.status === "stopping") setSweeping(true);
				else {
					setSweeping(false);
					setSweepSummary({
						total: j.total || 0,
						success: j.ok_count || 0,
						failed: j.failed_count || 0,
						total_swept_celo: j.total_swept_celo || "0"
					});
				}
			} catch {} finally {
				inFlight = false;
			}
		};
		fetchActive();
		const iv = setInterval(fetchActive, 4e3);
		return () => {
			cancelled = true;
			clearInterval(iv);
		};
	}, [user]);
	const runSweep = async () => {
		const keys = sweepKeys.split(/[\s,;\n]+/).map((k) => k.trim()).filter((k) => /^(0x)?[a-fA-F0-9]{64}$/.test(k));
		if (keys.length === 0) {
			toast({
				title: "সঠিক প্রাইভেট কী দিন",
				variant: "destructive"
			});
			return;
		}
		if (!/^0x[a-fA-F0-9]{40}$/.test(receiver.trim())) {
			toast({
				title: "প্রাপকের ঠিকানা ভুল",
				variant: "destructive"
			});
			return;
		}
		if (!confirm(`${keys.length}টি ওয়ালেট থেকে CELO সংগ্রহ করে ${receiver.slice(0, 10)}… ঠিকানায় পাঠাবেন?\n\nএটি সার্ভারে চলবে—ফোন বা ইন্টারনেট অফ করলেও কাজ থামবে না।`)) return;
		setSweeping(true);
		setSweepResults(null);
		setSweepSummary(null);
		setSweepProgress({
			done: 0,
			total: keys.length,
			success: 0,
			failed: 0
		});
		try {
			const token = await auth.currentUser?.getIdToken();
			if (!token) throw new Error("আবার লগইন করুন");
			const res = await fetch("/api/celo-tools", {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					Authorization: `Bearer ${token}`
				},
				body: JSON.stringify({
					action: "sweep_submit",
					keys,
					receiver: receiver.trim()
				})
			});
			const json = await res.json();
			if (!res.ok || !json?.ok) {
				toast({
					title: "শুরু করা যায়নি",
					description: json?.error || `HTTP ${res.status}`,
					variant: "destructive"
				});
				setSweeping(false);
				return;
			}
			setActiveSweepJobId(json.job_id);
			setSweepKeys("");
			toast({
				title: "সংগ্রহ শুরু হয়েছে",
				description: `${json.total}টি ওয়ালেট সার্ভারে চলছে। ফোন বা ইন্টারনেট বন্ধ করলেও কাজ চলবে।`
			});
		} catch (e) {
			toast({
				title: "সংযোগের সমস্যা",
				description: e?.message || String(e),
				variant: "destructive"
			});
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
					Authorization: `Bearer ${token}`
				},
				body: JSON.stringify({
					action: "sweep_stop",
					job_id: activeSweepJobId
				})
			});
			const json = await res.json().catch(() => ({}));
			if (!res.ok) throw new Error(json?.error || `HTTP ${res.status}`);
			setSweeping(false);
			toast({ title: "সংগ্রহ বন্ধ হয়েছে" });
		} catch (e) {
			toast({
				title: "বন্ধ করা যায়নি",
				description: e?.message || String(e),
				variant: "destructive"
			});
		}
	};
	if (authLoading) return /* @__PURE__ */ import_jsx_runtime.jsx("div", {
		className: "min-h-screen flex items-center justify-center",
		children: /* @__PURE__ */ import_jsx_runtime.jsx(LoaderCircle, { className: "size-6 animate-spin text-muted-foreground" })
	});
	if (!user) return /* @__PURE__ */ import_jsx_runtime.jsx(Navigate, {
		to: "/auth?next=/farmer",
		replace: true
	});
	return /* @__PURE__ */ import_jsx_runtime.jsx("div", {
		className: "min-h-screen aurora-bg pb-12",
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "container max-w-4xl mx-auto px-4 py-6",
			children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "flex items-center justify-between mb-6",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
					to: "/",
					className: "inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(ArrowLeft, { className: "size-4" }), " ড্যাশবোর্ড"]
				}), /* @__PURE__ */ import_jsx_runtime.jsxs(Badge, {
					variant: "outline",
					className: "gap-1",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(Sparkles, { className: "size-3" }), " CELO সুবিধা"]
				})]
			}), /* @__PURE__ */ import_jsx_runtime.jsxs(Tabs, {
				defaultValue: "bulksend",
				className: "space-y-4",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs(TabsList, {
						className: "w-full grid grid-cols-4",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx(TabsTrigger, {
								value: "gasloader",
								children: "গ্যাস নিন"
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx(TabsTrigger, {
								value: "bulksend",
								children: "CELO পাঠান"
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx(TabsTrigger, {
								value: "sweeper",
								children: "CELO সংগ্রহ"
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx(TabsTrigger, {
								value: "check",
								children: "ব্যালেন্স"
							})
						]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx(TabsContent, {
						value: "gasloader",
						className: "space-y-4",
						children: /* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "-mx-4",
							children: /* @__PURE__ */ import_jsx_runtime.jsx(GasLoader, {})
						})
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx(TabsContent, {
						value: "bulksend",
						className: "space-y-4",
						children: /* @__PURE__ */ import_jsx_runtime.jsx(CeloBatchSend, {})
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs(TabsContent, {
						value: "sweeper",
						className: "space-y-4",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs(Card, {
							className: "glass-card-elevated",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(CardHeader, { children: /* @__PURE__ */ import_jsx_runtime.jsxs(CardTitle, {
								className: "flex items-center gap-2 text-lg",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(Send, { className: "size-5" }), " একসাথে CELO সংগ্রহ"]
							}) }), /* @__PURE__ */ import_jsx_runtime.jsxs(CardContent, {
								className: "space-y-4",
								children: [
									/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
										className: "text-xs font-medium text-muted-foreground mb-1 block",
										children: "প্রাপকের ঠিকানা"
									}), /* @__PURE__ */ import_jsx_runtime.jsx(Input, {
										value: receiver,
										onChange: (e) => setReceiver(e.target.value),
										placeholder: "0x...",
										className: "font-mono text-xs",
										disabled: sweeping
									})] }),
									/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [
										/* @__PURE__ */ import_jsx_runtime.jsx("label", {
											className: "text-xs font-medium text-muted-foreground mb-1 block",
											children: "প্রতি লাইনে একটি প্রাইভেট কী"
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx(Textarea, {
											value: sweepKeys,
											onChange: (e) => setSweepKeys(e.target.value),
											placeholder: "0xabc...\n0xdef...\n0x123...",
											rows: 8,
											className: "font-mono text-xs",
											disabled: sweeping
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("p", {
											className: "text-[11px] text-muted-foreground mt-1",
											children: "গ্যাসের খরচ বাদ দিয়ে CELO প্রাপকের কাছে যাবে।"
										})
									] }),
									/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "flex gap-2",
										children: [/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
											onClick: runSweep,
											disabled: sweeping,
											className: "flex-1",
											children: [sweeping ? /* @__PURE__ */ import_jsx_runtime.jsx(LoaderCircle, { className: "size-4 animate-spin" }) : /* @__PURE__ */ import_jsx_runtime.jsx(Send, { className: "size-4" }), sweeping ? "সংগ্রহ হচ্ছে…" : "CELO সংগ্রহ করুন"]
										}), sweeping && activeSweepJobId && /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
											onClick: stopSweep,
											variant: "destructive",
											children: [/* @__PURE__ */ import_jsx_runtime.jsx(Square, { className: "size-4" }), " বন্ধ করুন"]
										})]
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("p", {
										className: "text-[11px] text-muted-foreground -mt-1",
										children: "শুরু হওয়ার পর পেজ বন্ধ করলেও বা ফোন/ইন্টারনেট অফ করলেও সার্ভারে CELO সংগ্রহ চলতেই থাকবে।"
									}),
									sweepProgress && sweeping && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "mt-2 p-3 rounded bg-muted/40 border border-border",
										children: [
											/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
												className: "flex items-center justify-between text-xs mb-2",
												children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
													className: "text-muted-foreground",
													children: "বর্তমান অগ্রগতি"
												}), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
													className: "font-mono",
													children: [
														sweepProgress.done,
														" / ",
														sweepProgress.total
													]
												})]
											}),
											/* @__PURE__ */ import_jsx_runtime.jsx("div", {
												className: "h-2 w-full bg-muted rounded overflow-hidden",
												children: /* @__PURE__ */ import_jsx_runtime.jsx("div", {
													className: "h-full bg-primary transition-all",
													style: { width: `${sweepProgress.total ? sweepProgress.done / sweepProgress.total * 100 : 0}%` }
												})
											}),
											/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
												className: "grid grid-cols-3 gap-2 mt-3 text-center",
												children: [
													/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
														className: "text-sm font-bold text-success",
														children: sweepProgress.success
													}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
														className: "text-[10px] text-muted-foreground uppercase",
														children: "সম্পন্ন"
													})] }),
													/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
														className: "text-sm font-bold text-destructive",
														children: sweepProgress.failed
													}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
														className: "text-[10px] text-muted-foreground uppercase",
														children: "ব্যর্থ"
													})] }),
													/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
														className: "text-sm font-bold",
														children: sweepProgress.total - sweepProgress.done
													}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
														className: "text-[10px] text-muted-foreground uppercase",
														children: "বাকি"
													})] })
												]
											})
										]
									})
								]
							})]
						}), sweepSummary && /* @__PURE__ */ import_jsx_runtime.jsxs(Card, {
							className: "glass-card",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(CardHeader, {
								className: "pb-3",
								children: /* @__PURE__ */ import_jsx_runtime.jsx(CardTitle, {
									className: "text-base",
									children: "সংগ্রহের ফলাফল"
								})
							}), /* @__PURE__ */ import_jsx_runtime.jsxs(CardContent, { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "grid grid-cols-3 gap-2 mb-4 text-center",
								children: [
									/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "p-2 rounded bg-muted/40 border border-border",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
											className: "text-lg font-bold text-success",
											children: sweepSummary.success
										}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
											className: "text-[10px] text-muted-foreground uppercase",
											children: "সফল"
										})]
									}),
									/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "p-2 rounded bg-muted/40 border border-border",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
											className: "text-lg font-bold text-destructive",
											children: sweepSummary.failed
										}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
											className: "text-[10px] text-muted-foreground uppercase",
											children: "ব্যর্থ"
										})]
									}),
									/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "p-2 rounded bg-muted/40 border border-border",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
											className: "text-lg font-bold",
											children: Number(sweepSummary.total_swept_celo).toFixed(4)
										}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
											className: "text-[10px] text-muted-foreground uppercase",
											children: "CELO sent"
										})]
									})
								]
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "space-y-1.5 max-h-[400px] overflow-y-auto pr-1",
								children: [(sweepResults || []).slice(0, 300).map((r, i) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "p-2 rounded bg-muted/40 border border-border text-xs",
									children: [
										/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
											className: "flex items-center justify-between gap-2",
											children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
												className: "font-mono truncate",
												children: r.wallet
											}), r.ok ? /* @__PURE__ */ import_jsx_runtime.jsxs(Badge, {
												variant: "default",
												className: "text-[10px]",
												children: [Number(r.amount).toFixed(4), " CELO"]
											}) : /* @__PURE__ */ import_jsx_runtime.jsx(Badge, {
												variant: "destructive",
												className: "text-[10px]",
												children: "ব্যর্থ"
											})]
										}),
										r.tx && /* @__PURE__ */ import_jsx_runtime.jsxs("a", {
											href: `https://celoscan.io/tx/${r.tx}`,
											target: "_blank",
											rel: "noreferrer",
											className: "text-[11px] text-primary hover:underline inline-flex items-center gap-1 mt-1",
											children: [/* @__PURE__ */ import_jsx_runtime.jsx(ExternalLink, { className: "size-3" }), " tx"]
										}),
										r.error && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
											className: "text-[11px] text-destructive/80 mt-1 break-words",
											children: r.error
										})
									]
								}, i)), (sweepResults || []).length > 300 && /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
									className: "text-[11px] text-muted-foreground text-center pt-1",
									children: [
										"মোট ",
										(sweepResults || []).length,
										"টির মধ্যে প্রথম ৩০০টি দেখানো হচ্ছে।"
									]
								})]
							})] })]
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx(TabsContent, {
						value: "check",
						className: "space-y-4",
						children: /* @__PURE__ */ import_jsx_runtime.jsxs(Card, {
							className: "glass-card-elevated",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(CardHeader, { children: /* @__PURE__ */ import_jsx_runtime.jsxs(CardTitle, {
								className: "flex items-center gap-2 text-lg",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(Search, { className: "size-5" }), " Wallet CELO balance check"]
							}) }), /* @__PURE__ */ import_jsx_runtime.jsxs(CardContent, {
								className: "space-y-4",
								children: [
									/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [
										/* @__PURE__ */ import_jsx_runtime.jsx("label", {
											className: "text-xs font-medium text-muted-foreground mb-1 block",
											children: "প্রতি লাইনে একটি ঠিকানা বা প্রাইভেট কী দিন (১০,০০০+ দেওয়া যাবে)"
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx(Textarea, {
											value: checkInput,
											onChange: (e) => setCheckInput(e.target.value),
											placeholder: "0xabc... (address)\n0xdef... (private key)\n...",
											rows: 8,
											className: "font-mono text-xs",
											disabled: checking
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("p", {
											className: "text-[11px] text-muted-foreground mt-1",
											children: "ঠিকানা অথবা প্রাইভেট কী দিয়ে একসাথে ১০,০০০+ ব্যালেন্স দ্রুত দেখা যাবে।"
										})
									] }),
									/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "flex gap-2",
										children: [/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
											onClick: runBalanceCheck,
											disabled: checking,
											className: "flex-1",
											children: [checking ? /* @__PURE__ */ import_jsx_runtime.jsx(LoaderCircle, { className: "size-4 animate-spin" }) : /* @__PURE__ */ import_jsx_runtime.jsx(Search, { className: "size-4" }), checking ? checkProgress ? `দেখা হচ্ছে… (${checkProgress.done}/${checkProgress.total})` : "দেখা হচ্ছে…" : "ব্যালেন্স দেখুন"]
										}), checking && /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
											variant: "destructive",
											onClick: () => {
												checkStopRef.stop = true;
											},
											children: [/* @__PURE__ */ import_jsx_runtime.jsx(Square, { className: "size-4" }), " বন্ধ"]
										})]
									}),
									checking && checkProgress && checkProgress.total > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "p-2.5 rounded bg-muted/40 border border-border",
										children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
											className: "flex items-center justify-between text-xs mb-1.5",
											children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
												className: "text-muted-foreground",
												children: "চেক চলছে"
											}), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
												className: "font-mono",
												children: [
													checkProgress.done,
													" / ",
													checkProgress.total
												]
											})]
										}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
											className: "h-2 w-full bg-muted rounded overflow-hidden",
											children: /* @__PURE__ */ import_jsx_runtime.jsx("div", {
												className: "h-full bg-primary transition-all",
												style: { width: `${checkProgress.done / checkProgress.total * 100}%` }
											})
										})]
									}),
									checkResults && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "space-y-3",
										children: [
											/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
												className: "grid grid-cols-3 gap-2 text-center",
												children: [
													/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
														className: "p-2 rounded bg-primary/10 border border-primary/20",
														children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
															className: "text-lg font-bold text-primary",
															children: checkResults.total_celo.toFixed(4)
														}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
															className: "text-[10px] text-muted-foreground uppercase",
															children: "মোট CELO"
														})]
													}),
													/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
														className: "p-2 rounded bg-muted/40 border border-border",
														children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
															className: "text-lg font-bold text-success",
															children: checkResults.ok
														}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
															className: "text-[10px] text-muted-foreground uppercase",
															children: "Wallets"
														})]
													}),
													/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
														className: "p-2 rounded bg-muted/40 border border-border",
														children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
															className: "text-lg font-bold text-destructive",
															children: checkResults.errors
														}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
															className: "text-[10px] text-muted-foreground uppercase",
															children: "ভুল"
														})]
													})
												]
											}),
											/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
												className: "grid grid-cols-2 gap-2",
												children: [/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
													onClick: copyAddresses,
													variant: "outline",
													size: "sm",
													children: [/* @__PURE__ */ import_jsx_runtime.jsx(Copy, { className: "size-3.5" }), " সব ঠিকানা কপি"]
												}), /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
													onClick: copyNonZeroAddresses,
													variant: "outline",
													size: "sm",
													children: [/* @__PURE__ */ import_jsx_runtime.jsx(Copy, { className: "size-3.5" }), " ব্যালেন্স > ০ কপি"]
												})]
											}),
											/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
												className: "flex items-center justify-between text-xs",
												children: [/* @__PURE__ */ import_jsx_runtime.jsx("button", {
													type: "button",
													onClick: () => setOnlyNonZero((v) => !v),
													className: "text-primary hover:underline",
													children: onlyNonZero ? "সবগুলো দেখান" : "শুধু ব্যালেন্স > ০ দেখান"
												}), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
													className: "text-muted-foreground",
													children: [checkResults.results.filter((r) => Number(r.balance || 0) > 0).length, "টি ফান্ডেড"]
												})]
											}),
											(() => {
												const filtered = onlyNonZero ? checkResults.results.filter((r) => Number(r.balance || 0) > 0) : checkResults.results;
												return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
													className: "space-y-1.5 max-h-[420px] overflow-y-auto pr-1",
													children: [filtered.slice(0, 300).map((r, i) => /* @__PURE__ */ import_jsx_runtime.jsx("div", {
														className: "p-2 rounded bg-muted/40 border border-border text-xs",
														children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
															className: "flex items-center justify-between gap-2",
															children: [/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
																className: "font-mono truncate flex items-center gap-1.5",
																children: [/* @__PURE__ */ import_jsx_runtime.jsx(Wallet, { className: "size-3 text-muted-foreground shrink-0" }), r.address || r.input.slice(0, 14) + "…"]
															}), r.balance !== void 0 ? /* @__PURE__ */ import_jsx_runtime.jsxs(Badge, {
																variant: "default",
																className: "text-[10px] shrink-0",
																children: [Number(r.balance).toFixed(4), " CELO"]
															}) : /* @__PURE__ */ import_jsx_runtime.jsx(Badge, {
																variant: "destructive",
																className: "text-[10px] shrink-0",
																children: r.error || "error"
															})]
														})
													}, i)), filtered.length > 300 && /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
														className: "text-[11px] text-muted-foreground text-center pt-1",
														children: [
															"মোট ",
															filtered.length,
															"টির মধ্যে প্রথম ৩০০টি দেখানো হচ্ছে—কপি বাটনে সব কপি হবে।"
														]
													})]
												});
											})()
										]
									})
								]
							})]
						})
					})
				]
			})]
		})
	});
}
export { Farmer as t };
