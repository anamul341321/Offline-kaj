import { r as __toESM } from "../_runtime.mjs";
import { a as array, d as object, f as string, p as uuid, u as number } from "../_libs/@lovable.dev/mcp-js+[...].mjs";
import { t as GasLoader } from "./GasLoader-D9Wj4FcD.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { n as useServerFn, t as createSsrRpc } from "./createSsrRpc-DrxYDLIm.mjs";
import { i as useQueryClient, n as useQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { $ as ChevronRight, D as Play, E as Plus, I as LoaderCircle, W as ExternalLink, Y as Clock3, ct as ArrowDownToLine, et as ChevronLeft, f as Square } from "../_libs/lucide-react.mjs";
import { u as formatEther } from "../_libs/ethers.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as Button } from "./button-BCorjM9S.mjs";
import { t as Input } from "./input-B5WSUJMv.mjs";
import { t as Textarea } from "./textarea-H17uKgJx.mjs";
import { t as Progress } from "./progress-DI1Elid_.mjs";
import { r as Route$20, y as useAuth } from "./router-CcV7I86e.mjs";
import { i as createServerFn } from "./server-BRxPw4fF.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-cWRqY7-5.mjs";
import { a as baseEthDurationMinutes, l as baseEthReceiver, n as BASE_ETH_DEFAULT_AMOUNT, r as baseEthAmount, s as baseEthKeys } from "./rules-DIchBke6.mjs";
import { U as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { i as TabsTrigger, n as TabsContent, r as TabsList, t as Tabs } from "./tabs-BPZF5eTR.mjs";
// node_modules/.nitro/vite/services/ssr/assets/secret-42J0EyBs.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var jobInput = object({ jobId: uuid() });
var createBaseEth = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(object({
	clientId: uuid(),
	receiver: string().max(42),
	amount: string().max(90)
})).handler(createSsrRpc("01703c9e3a5770f071218d8afa877728f29754989e3f530ede351a028f71a781"));
var uploadBaseEth = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(jobInput.extend({ keys: array(string().max(66)).min(1).max(100) })).handler(createSsrRpc("21bdace38c5c43a731488369dc22dd5f4945e9c6c340f39c04481bc3fcaf7236"));
var startBaseEth = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(jobInput).handler(createSsrRpc("8df33447359b99c75d267dd7adef3b089b683b6b864fdf2c792708fa0454b806"));
var stopBaseEth = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(jobInput).handler(createSsrRpc("fab75200dc1f7c56183aade908fb39a4fda05831dfb5a3dbc45c087d28a7585a"));
var baseEthStatus = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(object({
	jobId: uuid().optional(),
	page: number().int().min(0).max(1e3).default(0)
})).handler(createSsrRpc("4f6df64ba2772def37efae30df6be84b37adc50549de2297a8b1a59a590b5259"));
var labels = {
	uploading: "কী জমা অসম্পূর্ণ",
	running: "ধাপে ধাপে ETH সংগ্রহ চলছে",
	stopping: "থামছে",
	stopped: "থেমেছে",
	completed: "শেষ হয়েছে",
	pending: "নির্ধারিত সময়ের অপেক্ষায়",
	processing: "পাঠানোর প্রস্তুতি",
	confirming: "পৌঁছানোর নিশ্চয়তার অপেক্ষায়",
	success: "ETH পৌঁছেছে",
	failed: "ব্যর্থ",
	cancelled: "বাতিল"
};
var bn = (value) => value.toLocaleString("bn-BD");
function BaseEthCollect() {
	const { user, loading } = useAuth();
	const queryClient = useQueryClient();
	const [receiver, setReceiver] = import_react.useState(""), [amount, setAmount] = import_react.useState(BASE_ETH_DEFAULT_AMOUNT), [keys, setKeys] = import_react.useState("");
	const [selected, setSelected] = import_react.useState(), [fresh, setFresh] = import_react.useState(false), [page, setPage] = import_react.useState(0);
	const [uploaded, setUploaded] = import_react.useState(0), [uploadTotal, setUploadTotal] = import_react.useState(0), [confirm, setConfirm] = import_react.useState(false);
	const clientId = import_react.useRef(null);
	const create = useServerFn(createBaseEth), save = useServerFn(uploadBaseEth), start = useServerFn(startBaseEth), stop = useServerFn(stopBaseEth), read = useServerFn(baseEthStatus);
	const query = useQuery({
		queryKey: [
			"base-eth",
			user?.id,
			selected,
			page
		],
		queryFn: () => read({ data: {
			...selected ? { jobId: selected } : {},
			page
		} }),
		enabled: !!user,
		refetchInterval: 5e3
	});
	const job = fresh ? null : query.data?.job;
	const summary = job ? query.data?.summary : null;
	import_react.useEffect(() => {
		setSelected(void 0);
		setFresh(false);
		setKeys("");
		clientId.current = null;
		setPage(0);
	}, [user?.id]);
	const run = useMutation({
		mutationFn: async () => {
			const list = baseEthKeys(keys);
			baseEthAmount(amount);
			const destination = baseEthReceiver(receiver);
			setUploadTotal(list.length);
			setUploaded(0);
			let id = job?.status === "uploading" ? job.id : void 0;
			if (!id) {
				clientId.current = clientId.current ?? crypto.randomUUID();
				id = (await create({ data: {
					clientId: clientId.current,
					receiver: destination,
					amount
				} })).id;
			}
			setSelected(id);
			setFresh(false);
			for (let offset = 0; offset < list.length; offset += 100) {
				await save({ data: {
					jobId: id,
					keys: list.slice(offset, offset + 100)
				} });
				setUploaded(Math.min(list.length, offset + 100));
			}
			await start({ data: { jobId: id } });
			setKeys("");
			setConfirm(false);
			setPage(0);
			clientId.current = null;
		},
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: ["base-eth"] });
			toast.success("ধাপে ধাপে ETH সংগ্রহ শুরু হয়েছে");
		},
		onError: (e) => {
			toast.error(e instanceof Error ? e.message : "জমা হয়নি; আবার চেষ্টা করুন");
			queryClient.invalidateQueries({ queryKey: ["base-eth"] });
		}
	});
	const halt = useMutation({
		mutationFn: async () => {
			if (!job) return;
			await stop({ data: { jobId: job.id } });
		},
		onSuccess: async () => {
			setKeys("");
			setConfirm(false);
			clientId.current = null;
			await queryClient.invalidateQueries({ queryKey: ["base-eth"] });
		},
		onError: () => toast.error("থামানো যায়নি")
	});
	const busy = run.isPending || halt.isPending;
	const inUpload = job?.status === "uploading";
	const showForm = !job || inUpload;
	const active = query.data?.jobs.some((j) => [
		"uploading",
		"running",
		"stopping"
	].includes(j.status));
	const count = summary?.total ?? job?.total ?? 0;
	return /* @__PURE__ */ import_jsx_runtime.jsx("main", {
		className: "min-h-screen bg-background text-foreground",
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "max-w-3xl mx-auto px-4 py-6 space-y-6",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsx(Link, {
					to: "/",
					className: "text-sm text-muted-foreground",
					children: "← ড্যাশবোর্ড"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("header", {
					className: "flex items-center gap-3",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(ArrowDownToLine, { className: "size-8 text-primary shrink-0" }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
							className: "text-2xl font-bold",
							children: "Base ETH সংগ্রহ"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-sm text-muted-foreground",
							children: "অনেক ওয়ালেট → একটি ঠিকানা"
						})]
					})]
				}),
				loading ? /* @__PURE__ */ import_jsx_runtime.jsx(LoaderCircle, { className: "animate-spin" }) : !user ? /* @__PURE__ */ import_jsx_runtime.jsx(Link, {
					to: "/auth",
					children: /* @__PURE__ */ import_jsx_runtime.jsx(Button, { children: "লগইন করুন" })
				}) : /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
							variant: "outline",
							disabled: busy || active,
							onClick: () => {
								setFresh(true);
								setSelected(void 0);
								setPage(0);
								setReceiver("");
								setAmount(BASE_ETH_DEFAULT_AMOUNT);
								setKeys("");
								setConfirm(false);
								clientId.current = null;
							},
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Plus, { className: "size-4" }), "নতুন ব্যাচ"]
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("select", {
							"aria-label": "আমার ETH ব্যাচ",
							className: "min-w-0 w-full bg-background border border-border rounded-md p-2 text-sm",
							value: fresh ? "" : job?.id ?? "",
							disabled: busy,
							onChange: (e) => {
								setSelected(e.target.value || void 0);
								setFresh(false);
								setPage(0);
								setKeys("");
								setConfirm(false);
							},
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("option", {
								value: "",
								children: "আমার ETH ব্যাচ"
							}), query.data?.jobs.map((j) => /* @__PURE__ */ import_jsx_runtime.jsxs("option", {
								value: j.id,
								children: [
									new Date(j.created_at).toLocaleString("bn-BD", { timeZone: "Asia/Dhaka" }),
									" · ",
									labels[j.status]
								]
							}, j.id))]
						})]
					}),
					showForm && /* @__PURE__ */ import_jsx_runtime.jsxs("form", {
						className: "space-y-5 border-t border-border pt-5",
						onSubmit: (e) => {
							e.preventDefault();
							run.mutate();
						},
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
								className: "block space-y-2",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "ETH গ্রহণের ঠিকানা" }), /* @__PURE__ */ import_jsx_runtime.jsx(Input, {
									"aria-label": "ETH গ্রহণের ঠিকানা",
									autoComplete: "off",
									placeholder: "0x…",
									value: inUpload ? job.receiver : receiver,
									disabled: busy || inUpload,
									onChange: (e) => {
										setReceiver(e.target.value);
										setConfirm(false);
									},
									required: true
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
								className: "block space-y-2",
								children: [
									/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "প্রতি ওয়ালেট থেকে কত ETH" }),
									/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
										"aria-label": "প্রতি ওয়ালেটের ETH",
										inputMode: "decimal",
										value: inUpload ? formatEther(job.amount_text ?? "0") : amount,
										disabled: busy || inUpload,
										onChange: (e) => {
											setAmount(e.target.value);
											setConfirm(false);
										},
										required: true
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("span", {
										className: "block text-xs text-muted-foreground",
										children: "নির্বাচিত পরিমাণের বাইরে আলাদা গ্যাস খরচ লাগবে। ব্যালেন্স কম হলে ওই ওয়ালেট ব্যর্থ দেখাবে।"
									})
								]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
								className: "block space-y-2",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "ওয়ালেটের প্রাইভেট কী" }), /* @__PURE__ */ import_jsx_runtime.jsx(Textarea, {
									"aria-label": "ETH ওয়ালেটের প্রাইভেট কী",
									className: "min-h-48 font-mono text-xs",
									spellCheck: false,
									autoComplete: "off",
									value: keys,
									onChange: (e) => {
										setKeys(e.target.value);
										setConfirm(false);
									},
									disabled: busy,
									placeholder: "প্রতি লাইনে একটি কী · ৫,০০০+ দেওয়া যাবে",
									required: true
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "flex gap-2 text-sm text-muted-foreground",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(Clock3, { className: "size-4 shrink-0 mt-1" }), /* @__PURE__ */ import_jsx_runtime.jsx("p", { children: "মিনিটে সর্বোচ্চ ১২৫টি নতুন ওয়ালেট। ৫,০০০টির জন্য প্রায় ৪০ মিনিট; নেটওয়ার্ক ধীর হলে বেশি লাগতে পারে।" })]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
								className: "flex items-start gap-3 text-sm",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("input", {
									className: "mt-1 accent-primary",
									type: "checkbox",
									checked: confirm,
									onChange: (e) => {
										setConfirm(e.target.checked);
										if (inUpload) {
											setReceiver(job.receiver);
											setAmount(formatEther(job.amount_text ?? "0"));
										}
									},
									disabled: busy
								}), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "এগুলো আমার ওয়ালেট। ঠিকানা ও প্রতি ওয়ালেটের পরিমাণ যাচাই করেছি; পাঠানো ETH ফেরত আনা যাবে না।" })]
							}),
							run.isPending && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "space-y-2",
								role: "status",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
									className: "text-sm",
									children: [
										"কী জমা হচ্ছে: ",
										bn(uploaded),
										" / ",
										bn(uploadTotal)
									]
								}), /* @__PURE__ */ import_jsx_runtime.jsx(Progress, { value: uploadTotal ? uploaded / uploadTotal * 100 : 0 })]
							}),
							run.isError && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
								role: "alert",
								className: "text-sm text-destructive",
								children: run.error.message
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
								type: "submit",
								size: "lg",
								disabled: busy || !confirm || !keys.trim() || !inUpload && !receiver.trim(),
								children: [busy ? /* @__PURE__ */ import_jsx_runtime.jsx(LoaderCircle, { className: "size-4 animate-spin" }) : /* @__PURE__ */ import_jsx_runtime.jsx(Play, { className: "size-4" }), busy ? "কী জমা হচ্ছে…" : inUpload ? "সব কী আবার জমা দিয়ে চালু করুন" : "ETH সংগ্রহ শুরু করুন"]
							})
						]
					}),
					job && /* @__PURE__ */ import_jsx_runtime.jsxs("section", {
						className: "space-y-5 border-t border-border pt-5",
						"aria-label": "ETH সংগ্রহের ফলাফল",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "flex flex-wrap justify-between gap-3",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
									className: "font-semibold text-lg",
									children: labels[job.status]
								}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
									className: "text-muted-foreground text-sm",
									children: [
										"প্রতি ওয়ালেট: ",
										formatEther(job.amount_text ?? "0"),
										" ETH"
									]
								})] }), ["uploading", "running"].includes(job.status) && /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
									variant: "destructive",
									disabled: busy,
									onClick: () => halt.mutate(),
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(Square, { className: "size-4" }), "থামান"]
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "font-mono text-xs break-all text-muted-foreground",
								children: job.receiver
							}),
							job.status === "running" && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-xs text-muted-foreground",
								children: "ব্যর্থ ওয়ালেটগুলো ব্যাচের শেষে নিজে থেকেই আরেকবার চেষ্টা হবে।"
							}),
							job.status === "stopping" && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-sm text-muted-foreground",
								children: "নতুন করে পাঠানো বন্ধ। ইতিমধ্যে পাঠানো লেনদেনের নিশ্চিত ফলাফলের অপেক্ষা।"
							}),
							job.status === "uploading" && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-sm text-muted-foreground",
								children: "এখনও টাকা পাঠানো শুরু হয়নি। একই সম্পূর্ণ তালিকা আবার জমা দিতে পারবেন; একই কী দ্বিতীয়বার যোগ হবে না।"
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "grid grid-cols-2 sm:grid-cols-4 gap-3",
								children: [
									["মোট", count],
									["পৌঁছেছে", summary?.success ?? 0],
									["ব্যর্থ", summary?.failed ?? 0],
									["অপেক্ষায়", summary?.pending ?? 0]
								].map(([label, value]) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "border border-border rounded-lg p-3",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
										className: "text-sm text-muted-foreground",
										children: label
									}), /* @__PURE__ */ import_jsx_runtime.jsx("strong", {
										className: "text-2xl",
										children: bn(Number(value))
									})]
								}, label))
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx(Progress, { value: count ? ((summary?.success ?? 0) + (summary?.failed ?? 0) + (summary?.cancelled ?? 0)) / count * 100 : 0 }),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "py-4 border-y border-border",
								children: [
									/* @__PURE__ */ import_jsx_runtime.jsx("p", {
										className: "text-muted-foreground text-sm",
										children: "মোট পৌঁছেছে"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
										className: "text-2xl font-semibold break-all",
										children: [query.data?.collected ?? "0", " ETH"]
									}),
									/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
										className: "text-muted-foreground text-xs mt-1",
										children: [
											"বাতিল: ",
											bn(summary?.cancelled ?? 0),
											" · নির্ধারিত সময় প্রায় ",
											bn(baseEthDurationMinutes(count)),
											" মিনিট"
										]
									})
								]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "space-y-2",
								children: query.data?.items.map((item) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "border-b border-border py-3 flex justify-between gap-3",
									children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "min-w-0",
										children: [
											/* @__PURE__ */ import_jsx_runtime.jsx("p", {
												className: "font-mono text-xs break-all",
												children: item.wallet_address
											}),
											/* @__PURE__ */ import_jsx_runtime.jsx("p", {
												className: item.status === "success" ? "text-primary text-sm" : "text-muted-foreground text-sm",
												children: labels[item.status]
											}),
											item.error_message && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
												className: "text-destructive text-sm break-words",
												children: item.error_message
											})
										]
									}), item.tx_hash && /* @__PURE__ */ import_jsx_runtime.jsx("a", {
										href: "https://basescan.org/tx/" + item.tx_hash,
										title: "লেনদেন দেখুন",
										"aria-label": "লেনদেন দেখুন",
										target: "_blank",
										rel: "noreferrer",
										className: "text-primary shrink-0",
										children: /* @__PURE__ */ import_jsx_runtime.jsx(ExternalLink, { className: "size-4" })
									})]
								}, item.id))
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "flex justify-between items-center",
								children: [
									/* @__PURE__ */ import_jsx_runtime.jsx(Button, {
										variant: "outline",
										"aria-label": "আগের ফলাফল",
										disabled: page === 0,
										onClick: () => setPage((p) => p - 1),
										children: /* @__PURE__ */ import_jsx_runtime.jsx(ChevronLeft, {})
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: bn(page + 1) }),
									/* @__PURE__ */ import_jsx_runtime.jsx(Button, {
										variant: "outline",
										"aria-label": "পরের ফলাফল",
										disabled: (page + 1) * 100 >= count,
										onClick: () => setPage((p) => p + 1),
										children: /* @__PURE__ */ import_jsx_runtime.jsx(ChevronRight, {})
									})
								]
							})
						]
					}),
					query.isError && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-destructive",
						children: "ETH ব্যাচ দেখা যাচ্ছে না; আবার চেষ্টা হচ্ছে।"
					})
				] })
			]
		})
	});
}
function BaseGasPage() {
	const { view } = Route$20.useSearch();
	const navigate = Route$20.useNavigate();
	return /* @__PURE__ */ import_jsx_runtime.jsxs(Tabs, {
		value: view,
		onValueChange: (value) => void navigate({
			search: { view: value === "collect" ? "collect" : "gas" },
			replace: true
		}),
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "bg-background px-4 pt-4",
				children: /* @__PURE__ */ import_jsx_runtime.jsxs(TabsList, {
					className: "grid max-w-3xl mx-auto grid-cols-2 w-full",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(TabsTrigger, {
						value: "gas",
						children: "ETH গ্যাস নিন"
					}), /* @__PURE__ */ import_jsx_runtime.jsx(TabsTrigger, {
						value: "collect",
						children: "ETH সংগ্রহ করুন"
					})]
				})
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx(TabsContent, {
				value: "gas",
				children: /* @__PURE__ */ import_jsx_runtime.jsx(GasLoader, { fixedNetwork: "base" })
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx(TabsContent, {
				value: "collect",
				children: /* @__PURE__ */ import_jsx_runtime.jsx(BaseEthCollect, {})
			})
		]
	});
}
export { BaseGasPage as component };
