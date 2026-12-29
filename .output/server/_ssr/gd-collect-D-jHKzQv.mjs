import { r as __toESM } from "../_runtime.mjs";
import { a as array, d as object, f as string, i as _enum, p as uuid, u as number } from "../_libs/@lovable.dev/mcp-js+[...].mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { n as useServerFn, t as createSsrRpc } from "./createSsrRpc-DrxYDLIm.mjs";
import { n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { $ as ChevronRight, D as Play, E as Plus, I as LoaderCircle, W as ExternalLink, ct as ArrowDownToLine, et as ChevronLeft, f as Square, g as ShieldCheck, st as ArrowLeft } from "../_libs/lucide-react.mjs";
import { t as Button } from "./button-BCorjM9S.mjs";
import { t as Input } from "./input-B5WSUJMv.mjs";
import { t as Textarea } from "./textarea-H17uKgJx.mjs";
import { y as useAuth } from "./router-CcV7I86e.mjs";
import { i as createServerFn } from "./server-BRxPw4fF.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-cWRqY7-5.mjs";
import { a as receiverAddress, i as parseCollectionKeys, t as COLLECTION_NETWORKS } from "./rules-z8qE11UA.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { U as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
// node_modules/.nitro/vite/services/ssr/assets/gd-collect-D-jHKzQv.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var idSchema = object({ jobId: uuid() });
var createCollection = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(object({
	clientId: uuid(),
	name: string().max(80),
	network: _enum(["celo", "xdc"]),
	receiver: string().max(60)
})).handler(createSsrRpc("32d02302bff2890bf11c6788cc13f6e05a2c6904ee1d56ff24d76e16a20c9f77"));
var uploadCollection = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(object({
	jobId: uuid(),
	keys: array(string().max(66)).min(1).max(200)
})).handler(createSsrRpc("bea0245fa3c9940091568e2d6dd21b306e3b02d7ba52853f6b6f9df5cd4306d7"));
var startCollection = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(idSchema).handler(createSsrRpc("63728de69af90643634ad991d80bebf57b17a4f511b5e2986de879f342d6a725"));
var stopCollection = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(idSchema).handler(createSsrRpc("90fbe1cd13a4481183fbe14cda7368433555732320011bd847a2711c6a4ff9bd"));
var collectionStatus = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(object({
	jobId: uuid().optional(),
	page: number().int().min(0).max(100).default(0)
})).handler(createSsrRpc("dde96de7103c9269eb975dd0a078d8b661320200ef9f9d067a0b7c48e20da626"));
var labels = {
	uploading: "কী জমা হচ্ছে",
	running: "সংগ্রহ চলছে",
	stopping: "থামছে",
	stopped: "থেমেছে",
	completed: "সম্পন্ন",
	pending: "অপেক্ষায়",
	processing: "পাঠানোর প্রস্তুতি",
	confirming: "নিশ্চিত হওয়ার অপেক্ষায়",
	success: "সংগ্রহ হয়েছে",
	failed: "ব্যর্থ",
	empty: "G$ নেই",
	cancelled: "বাতিল"
};
function GdCollect() {
	const { user, loading } = useAuth();
	const [network, setNetwork] = import_react.useState("celo");
	const [name, setName] = import_react.useState("");
	const [receiver, setReceiver] = import_react.useState("");
	const [keys, setKeys] = import_react.useState("");
	const [busy, setBusy] = import_react.useState(false);
	const [upload, setUpload] = import_react.useState(0);
	const [selected, setSelected] = import_react.useState();
	const [fresh, setFresh] = import_react.useState(false);
	const [page, setPage] = import_react.useState(0);
	const create = useServerFn(createCollection);
	const save = useServerFn(uploadCollection);
	const start = useServerFn(startCollection);
	const stop = useServerFn(stopCollection);
	const status = useServerFn(collectionStatus);
	const query = useQuery({
		queryKey: [
			"gd-collection",
			user?.id,
			selected,
			page
		],
		queryFn: () => status({ data: {
			jobId: selected,
			page
		} }),
		enabled: !!user,
		refetchInterval: 5e3
	});
	import_react.useEffect(() => {
		setSelected(void 0);
		setPage(0);
	}, [user?.id]);
	const job = fresh ? null : query.data?.job;
	const summary = query.data?.summary;
	async function run() {
		setBusy(true);
		try {
			const wallets = parseCollectionKeys(keys);
			const destination = receiverAddress(receiver);
			if (wallets.some((w) => w.address === destination.toLowerCase())) throw new Error("সংগ্রহের ঠিকানা কী তালিকায় রয়েছে");
			const created = await create({ data: {
				clientId: crypto.randomUUID(),
				name: name.trim() || "G$ সংগ্রহ",
				network,
				receiver: destination
			} });
			setSelected(created.id);
			setUpload(0);
			for (let i = 0; i < wallets.length; i += 200) {
				await save({ data: {
					jobId: created.id,
					keys: wallets.slice(i, i + 200).map((w) => w.key)
				} });
				setUpload(Math.min(i + 200, wallets.length));
			}
			await start({ data: { jobId: created.id } });
			setKeys("");
			setFresh(false);
			setPage(0);
			await query.refetch();
			toast.success("ব্যাচ চালু হয়েছে");
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "কাজ চালু হয়নি");
		} finally {
			setBusy(false);
		}
	}
	async function halt() {
		if (!job) return;
		setBusy(true);
		try {
			await stop({ data: { jobId: job.id } });
			await query.refetch();
			toast.success("থামানোর অনুরোধ দেওয়া হয়েছে");
		} catch {
			toast.error("থামানো যায়নি");
		} finally {
			setBusy(false);
		}
	}
	return /* @__PURE__ */ import_jsx_runtime.jsx("main", {
		className: "min-h-screen bg-background text-foreground",
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "max-w-4xl mx-auto px-4 py-6 space-y-6",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
					to: "/",
					className: "inline-flex items-center gap-2 text-muted-foreground",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(ArrowLeft, { className: "w-4 h-4" }), "ড্যাশবোর্ড"]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("header", {
					className: "flex items-center gap-4",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "icon-cyan p-3 rounded-lg",
						children: /* @__PURE__ */ import_jsx_runtime.jsx(ArrowDownToLine, { className: "w-8 h-8" })
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
						className: "text-2xl font-bold",
						children: "একসাথে G$ সংগ্রহ"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-muted-foreground",
						children: "Celo · XDC"
					})] })]
				}),
				loading ? /* @__PURE__ */ import_jsx_runtime.jsx(LoaderCircle, { className: "animate-spin" }) : !user ? /* @__PURE__ */ import_jsx_runtime.jsx(Link, {
					to: "/auth",
					children: /* @__PURE__ */ import_jsx_runtime.jsx(Button, { children: "সংগ্রহ করতে লগইন করুন" })
				}) : /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex flex-wrap gap-3 items-center",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
							variant: fresh ? "default" : "outline",
							onClick: () => {
								setFresh(true);
								setPage(0);
							},
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Plus, { className: "w-4 h-4" }), "নতুন ব্যাচ"]
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("select", {
							"aria-label": "আমার ব্যাচ",
							className: "bg-background border border-border rounded-md p-2 min-w-0 max-w-full",
							value: fresh ? "" : job?.id ?? "",
							onChange: (e) => {
								setSelected(e.target.value);
								setFresh(false);
								setPage(0);
							},
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("option", {
								value: "",
								children: "আমার ব্যাচ"
							}), query.data?.jobs.map((j) => /* @__PURE__ */ import_jsx_runtime.jsxs("option", {
								value: j.id,
								children: [
									j.name,
									" · ",
									j.network.toUpperCase(),
									" · ",
									labels[j.status]
								]
							}, j.id))]
						})]
					}),
					(!job || fresh) && /* @__PURE__ */ import_jsx_runtime.jsxs("section", {
						className: "space-y-5 border-t border-border pt-5",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "flex gap-2",
								children: ["celo", "xdc"].map((n) => /* @__PURE__ */ import_jsx_runtime.jsx(Button, {
									variant: network === n ? "default" : "outline",
									onClick: () => setNetwork(n),
									disabled: busy,
									children: n === "celo" ? "Celo" : "XDC"
								}, n))
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "grid sm:grid-cols-2 gap-4",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
									className: "space-y-2",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "ব্যাচের নাম" }), /* @__PURE__ */ import_jsx_runtime.jsx(Input, {
										value: name,
										maxLength: 80,
										onChange: (e) => setName(e.target.value),
										disabled: busy
									})]
								}), /* @__PURE__ */ import_jsx_runtime.jsxs("label", {
									className: "space-y-2",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "G$ গ্রহণের ঠিকানা" }), /* @__PURE__ */ import_jsx_runtime.jsx(Input, {
										value: receiver,
										placeholder: "0x…",
										onChange: (e) => setReceiver(e.target.value),
										disabled: busy
									})]
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
								className: "block space-y-2",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "ওয়ালেটের প্রাইভেট কী" }), /* @__PURE__ */ import_jsx_runtime.jsx(Textarea, {
									className: "min-h-56 font-mono text-sm",
									value: keys,
									onChange: (e) => setKeys(e.target.value),
									placeholder: "প্রতি লাইনে একটি কী",
									disabled: busy,
									spellCheck: false
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
								className: "text-sm text-muted-foreground flex gap-2",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(ShieldCheck, { className: "w-4 h-4 shrink-0" }), "শুধু নিজের ওয়ালেট দিন। প্রতিটি ওয়ালেটে লেনদেনের গ্যাস ফি থাকতে হবে।"]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-sm text-muted-foreground",
								children: "সব কী জমা হয়ে ব্যাচ চালু হওয়ার পরে ফোন বা ইন্টারনেট বন্ধ হলেও কাজ চলবে।"
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
								size: "lg",
								onClick: run,
								disabled: busy || !keys.trim() || !receiver.trim(),
								children: [busy ? /* @__PURE__ */ import_jsx_runtime.jsx(LoaderCircle, { className: "w-4 h-4 animate-spin" }) : /* @__PURE__ */ import_jsx_runtime.jsx(Play, { className: "w-4 h-4" }), busy ? `${upload.toLocaleString("bn-BD")}টি জমা হয়েছে` : "G$ সংগ্রহ শুরু করুন"]
							})
						]
					}),
					job && /* @__PURE__ */ import_jsx_runtime.jsxs("section", {
						className: "space-y-5 border-t border-border pt-5",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "flex flex-wrap justify-between gap-3",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
									className: "text-xl font-semibold",
									children: job.name
								}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
									className: "text-primary",
									children: [
										labels[job.status],
										" · ",
										job.network.toUpperCase()
									]
								})] }), ["running", "uploading"].includes(job.status) && /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
									variant: "destructive",
									onClick: halt,
									disabled: busy,
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(Square, { className: "w-4 h-4" }), "থামান"]
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "font-mono text-xs break-all text-muted-foreground",
								children: job.receiver
							}),
							job.status === "stopping" && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-sm text-muted-foreground",
								children: "ইতিমধ্যে পাঠানো লেনদেন শেষ হলে পুরো ব্যাচ থামবে।"
							}),
							job.status === "uploading" && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-sm text-muted-foreground",
								children: "কী জমা অসম্পূর্ণ। এই ব্যাচ থামিয়ে নতুন ব্যাচ দিন।"
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "grid grid-cols-2 sm:grid-cols-4 gap-3",
								children: [
									["মোট", summary?.total],
									["সংগ্রহ হয়েছে", summary?.success],
									["ব্যর্থ", summary?.failed],
									["অপেক্ষায়", summary?.pending]
								].map(([label, value]) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "border border-border rounded-lg p-4",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
										className: "text-muted-foreground text-sm",
										children: label
									}), /* @__PURE__ */ import_jsx_runtime.jsx("strong", {
										className: "text-2xl",
										children: Number(value ?? 0).toLocaleString("bn-BD")
									})]
								}, label))
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "py-4 border-y border-border",
								children: [
									/* @__PURE__ */ import_jsx_runtime.jsx("p", {
										className: "text-muted-foreground",
										children: "মোট সংগ্রহ"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsxs("strong", {
										className: "text-2xl break-all",
										children: [summary?.collected ?? "0", " G$"]
									}),
									/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
										className: "text-sm text-muted-foreground",
										children: [
											"G$ নেই: ",
											summary?.empty ?? 0,
											" · বাতিল: ",
											summary?.cancelled ?? 0
										]
									})
								]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "space-y-2",
								children: query.data?.items.map((item) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "border border-border rounded-lg p-3 flex gap-3 justify-between",
									children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "min-w-0",
										children: [
											/* @__PURE__ */ import_jsx_runtime.jsx("p", {
												className: "font-mono text-xs break-all",
												children: item.wallet_address
											}),
											/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
												className: item.status === "success" ? "text-primary text-sm" : "text-muted-foreground text-sm",
												children: [labels[item.status], item.amount ? ` · ${item.amount} G$` : ""]
											}),
											item.error_message && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
												className: "text-sm text-destructive",
												children: item.error_message
											})
										]
									}), item.tx_hash && /* @__PURE__ */ import_jsx_runtime.jsx("a", {
										title: "লেনদেন দেখুন",
										href: COLLECTION_NETWORKS[job.network].explorer + item.tx_hash,
										target: "_blank",
										rel: "noreferrer",
										className: "text-primary",
										children: /* @__PURE__ */ import_jsx_runtime.jsx(ExternalLink, { className: "w-4 h-4" })
									})]
								}, item.id))
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "flex items-center justify-between",
								children: [
									/* @__PURE__ */ import_jsx_runtime.jsx(Button, {
										variant: "outline",
										disabled: page === 0,
										onClick: () => setPage((p) => p - 1),
										"aria-label": "আগের পাতা",
										children: /* @__PURE__ */ import_jsx_runtime.jsx(ChevronLeft, {})
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: (page + 1).toLocaleString("bn-BD") }),
									/* @__PURE__ */ import_jsx_runtime.jsx(Button, {
										variant: "outline",
										disabled: (page + 1) * 100 >= (summary?.total ?? 0),
										onClick: () => setPage((p) => p + 1),
										"aria-label": "পরের পাতা",
										children: /* @__PURE__ */ import_jsx_runtime.jsx(ChevronRight, {})
									})
								]
							})
						]
					}),
					query.isError && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-destructive",
						children: "ব্যাচ দেখা যাচ্ছে না। আবার চেষ্টা করুন।"
					})
				] })
			]
		})
	});
}
var SplitComponent = GdCollect;
export { SplitComponent as component };
