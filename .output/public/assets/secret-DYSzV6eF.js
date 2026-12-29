import { r as __toESM } from "./rolldown-runtime-nwr4M8im.js";
import { t as GasLoader } from "./GasLoader-s2SRpTGg.js";
import { M as createLucideIcon, Ot as require_react, St as createClientRpc, at as hashKey, c as useAuth, dt as shouldThrowError, et as toast, gt as useQueryClient, ht as Subscribable, r as Route, rt as notifyManager, st as noop, tt as getDefaultState, ut as shallowEqualObjects, xt as require_jsx_runtime, yt as Link } from "./index-DfsMW6KD.js";
import { n as useServerFn, t as createServerFn } from "./createServerFn-B4sh-5JL.js";
import { n as useQuery, t as Plus } from "./plus-BZrb6jB4.js";
import { t as ArrowDownToLine } from "./arrow-down-to-line-DD71esRW.js";
import { t as ChevronLeft } from "./chevron-left-6Zr-3Hlv.js";
import { t as ChevronRight } from "./chevron-right-eJcOVT67.js";
import { t as ExternalLink } from "./external-link-BY22KGE8.js";
import { t as LoaderCircle } from "./loader-circle-DdlL28Q6.js";
import { t as Play } from "./play-12GNuYJ2.js";
import { t as Square } from "./square-4NSZ81k7.js";
import { n as parseEther, t as formatEther } from "./units-CV3HDCN6.js";
import { t as Button } from "./button-Df_G0z2Z.js";
import { t as Input } from "./input-DjgpFO6K.js";
import { t as Textarea } from "./textarea-COwSuqPz.js";
import { t as Progress } from "./progress-DiZsjOBN.js";
import { t as requireSupabaseAuth } from "./auth-middleware-CvvNt_M2.js";
import { n as getAddress } from "./wallet-CN4c5qEN.js";
import { i as TabsTrigger, n as TabsContent, r as TabsList, t as Tabs } from "./tabs-DSRlQiHR.js";
// node_modules/@tanstack/query-core/build/modern/mutationObserver.js
/**
* Observes a single mutation and derives a `MutationObserverResult` from it.
* A framework hook like `useMutation` creates one `MutationObserver` per hook
* call, keeps it stable across re-renders, calls `setOptions` when the options
* passed to the hook change, subscribes to it to re-render on updates, and
* reads `getCurrentResult()` for the value to return. Calling `mutate()`
* builds a new underlying `Mutation` in the `MutationCache` and executes it.
* @example
* ```ts
* const observer = new MutationObserver(queryClient, {
*   mutationFn: (variables: { title: string }) => addPost(variables),
* })
* ```
*/
var MutationObserver = class extends Subscribable {
	#client;
	#currentResult = void 0;
	#currentMutation;
	#mutateOptions;
	constructor(client, options) {
		super();
		this.#client = client;
		this.setOptions(options);
		this.bindMethods();
		this.#updateResult();
	}
	/**
	* Binds the methods of the result (`mutate` and `reset`) to the observer, so they keep working when
	* destructured from it.
	*/
	bindMethods() {
		this.mutate = this.mutate.bind(this);
		this.reset = this.reset.bind(this);
	}
	/**
	* Updates the observer's options.
	*
	* If the new `mutationKey` differs from the previous one (and both were
	* defined), the observer is reset, detaching it from the mutation it was
	* observing. Otherwise, if the currently observed mutation is still
	* `pending`, its options are updated in place as well.
	* @param options - The new mutation observer options. They are defaulted with {@link
	* QueryClient#defaultMutationOptions} before being applied.
	* @example
	* ```ts
	* observer.setOptions({
	*   mutationFn: (variables: { title: string }) => addPost(variables),
	*   onSuccess: (data) => console.log(data),
	* })
	* ```
	*/
	setOptions(options) {
		const prevOptions = this.options;
		this.options = this.#client.defaultMutationOptions(options);
		if (prevOptions && !shallowEqualObjects(this.options, prevOptions)) this.#client.getMutationCache().notify({
			type: "observerOptionsUpdated",
			mutation: this.#currentMutation,
			observer: this
		});
		if (prevOptions?.mutationKey && this.options.mutationKey && hashKey(prevOptions.mutationKey) !== hashKey(this.options.mutationKey)) this.reset();
		else if (this.#currentMutation?.state.status === "pending") this.#currentMutation.setOptions(this.options);
	}
	onSubscribe() {
		if (this.listeners.size === 1 && this.#currentMutation) {
			this.#currentMutation.addObserver(this);
			this.#updateResult();
		}
	}
	onUnsubscribe() {
		if (!this.hasListeners()) this.#currentMutation?.removeObserver(this);
	}
	/**
	* Updates the observer's result when the observed mutation changes, and notifies its listeners.
	* @internal
	* @param action - The action that updated the observed mutation, passed on to the observer's
	* callbacks.
	*/
	onMutationUpdate(action) {
		this.#updateResult();
		this.#notify(action);
	}
	/**
	* Returns the observer's current result, derived from the observed
	* mutation's state (or the default, `idle` state if no mutation has been
	* built yet, e.g. before the first `mutate()` call or after `reset()`).
	* @returns The observer's latest result.
	*/
	getCurrentResult() {
		return this.#currentResult;
	}
	/**
	* Detaches the observer from the mutation it is currently observing (if
	* any) and resets the observed result back to its default, `idle` state.
	*
	* This does not cancel an in-flight mutation; the mutation itself keeps
	* running to completion and its own callbacks still fire, but this
	* observer stops reflecting its state and a subsequent `mutate()` call
	* will build a brand new mutation.
	* @see {@link MutationObserver#mutate}
	* @example
	* ```ts
	* observer.reset()
	* ```
	*/
	reset() {
		this.#currentMutation?.removeObserver(this);
		this.#currentMutation = void 0;
		this.#updateResult();
		this.#notify();
	}
	/**
	* Builds a new `Mutation` in the `MutationCache` using the observer's
	* current options, detaches this observer from any previously observed
	* mutation, attaches it to the new one, and executes it with the given
	* variables.
	*
	* The optional per-call `options` (`onSuccess`/`onError`/`onSettled`) are
	* invoked once the mutation settles, in addition to any callbacks defined
	* on the observer's own options.
	* @param variables - The variables passed to the `mutationFn`.
	* @param options - Per-call `onSuccess`, `onError`, and `onSettled` callbacks.
	* @returns A promise that resolves with the mutation's data, or rejects with its error.
	* @example
	* ```ts
	* await observer.mutate(
	*   { title: 'New post' },
	*   { onSuccess: (data) => console.log(data) },
	* )
	* ```
	*/
	mutate(variables, options) {
		this.#mutateOptions = options;
		this.#currentMutation?.removeObserver(this);
		this.#currentMutation = this.#client.getMutationCache().build(this.#client, this.options);
		this.#currentMutation.addObserver(this);
		return this.#currentMutation.execute(variables);
	}
	#updateResult() {
		const state = this.#currentMutation?.state ?? getDefaultState();
		this.#currentResult = {
			...state,
			isPending: state.status === "pending",
			isSuccess: state.status === "success",
			isError: state.status === "error",
			isIdle: state.status === "idle",
			mutate: this.mutate,
			reset: this.reset
		};
	}
	#notify(action) {
		notifyManager.batch(() => {
			const mutateOptions = this.#mutateOptions;
			if (mutateOptions && this.hasListeners()) {
				const variables = this.#currentResult.variables;
				const onMutateResult = this.#currentResult.context;
				const context = {
					client: this.#client,
					meta: this.options.meta,
					mutationKey: this.options.mutationKey
				};
				if (action?.type === "success") {
					try {
						mutateOptions.onSuccess?.(action.data, variables, onMutateResult, context);
					} catch (e) {
						Promise.reject(e);
					}
					try {
						mutateOptions.onSettled?.(action.data, null, variables, onMutateResult, context);
					} catch (e) {
						Promise.reject(e);
					}
				} else if (action?.type === "error") {
					try {
						mutateOptions.onError?.(action.error, variables, onMutateResult, context);
					} catch (e) {
						Promise.reject(e);
					}
					try {
						mutateOptions.onSettled?.(void 0, action.error, variables, onMutateResult, context);
					} catch (e) {
						Promise.reject(e);
					}
				}
			}
			this.listeners.forEach((listener) => {
				listener(this.#currentResult);
			});
		});
	}
};
// node_modules/@tanstack/react-query/build/modern/useMutation.js
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
/**
* Unlike queries, mutations are typically used to create/update/delete data or perform server side-effects.
* `useMutation` is the hook for that.
* @param options - The {@link UseMutationOptions} to use — everything you can pass to `useMutation`.
* @param queryClient - Use this to use a custom `QueryClient`. Otherwise, the one from the nearest context will
* be used.
* @returns `mutate`/`mutateAsync` also accept per-call `onSuccess`/`onError`/`onSettled` callbacks as a second
* argument, useful for triggering call-site side effects (e.g. navigation) without coupling them to the shared
* mutation definition. Hook-level callbacks (passed to `options`) fire for every mutation; per-call callbacks
* fire only for the latest call you've made, and only while the component is still mounted — unmounting before
* the mutation settles removes the subscription and prevents them from firing.
* @throws {Error} The mutation error, when `throwOnError` is `true` or returns `true` for it, so that it is
* thrown to the nearest error boundary.
* @see {@link mutationOptions} to share these options across multiple `useMutation` call sites, or to look
* the mutation up elsewhere via its `mutationKey` (e.g. with `useMutationState`).
* @example
* ```tsx
* import { useMutation, useQueryClient } from '@tanstack/react-query'
*
* function AddTodo() {
*   const queryClient = useQueryClient()
*
*   const addMutation = useMutation({
*     mutationFn: addTodo,
*     onSuccess: () => queryClient.invalidateQueries({ queryKey: ['todos'] }),
*   })
*
*   return (
*     <button
*       onClick={() =>
*         addMutation.mutate('Item', {
*           onError: (error) => console.error('Failed to add item:', error),
*         })
*       }
*     >
*       Add
*     </button>
*   )
* }
* ```
* @example
* Rendering the mutation's own state, rather than just firing it off:
* ```tsx
* import { useMutation, useQueryClient } from '@tanstack/react-query'
*
* function AddTodo() {
*   const queryClient = useQueryClient()
*
*   const addMutation = useMutation({
*     mutationFn: addTodo,
*     onSuccess: () => queryClient.invalidateQueries({ queryKey: ['todos'] }),
*   })
*
*   return (
*     <div>
*       {addMutation.isPending ? (
*         'Adding todo...'
*       ) : (
*         <>
*           {addMutation.isError ? (
*             <div>An error occurred: {addMutation.error.message}</div>
*           ) : null}
*           <button onClick={() => addMutation.mutate('Item')}>Add</button>
*         </>
*       )}
*     </div>
*   )
* }
* ```
* @example
* Optimistic update via `onMutate`, rolling back on `onError`:
* ```tsx
* import { useMutation, useQueryClient } from '@tanstack/react-query'
*
* function AddTodo() {
*   const queryClient = useQueryClient()
*
*   const addMutation = useMutation({
*     mutationFn: addTodo,
*     onMutate: async (newTodo) => {
*       await queryClient.cancelQueries({ queryKey: ['todos'] })
*       const previousTodos = queryClient.getQueryData<Array<string>>(['todos'])
*
*       queryClient.setQueryData<Array<string>>(['todos'], (old) => [
*         ...(old ?? []),
*         newTodo,
*       ])
*
*       // Passed to `onError` as `onMutateResult` if the mutation fails.
*       return { previousTodos }
*     },
*     onError: (_err, _newTodo, onMutateResult) => {
*       queryClient.setQueryData(['todos'], onMutateResult?.previousTodos)
*     },
*     onSettled: () => {
*       queryClient.invalidateQueries({ queryKey: ['todos'] })
*     },
*   })
*
*   return (
*     <button onClick={() => addMutation.mutate('Item')}>Add</button>
*   )
* }
* ```
* @example
* Callbacks passed per call to `mutate` only fire for the last call — `mutateAsync` gives you a
* promise per call instead, so you can wait for all of them when they succeed:
* ```tsx
* import { useMutation, useQueryClient } from '@tanstack/react-query'
*
* function AddTodos() {
*   const queryClient = useQueryClient()
*
*   const addMutation = useMutation({
*     mutationFn: addTodo,
*     onSuccess: () => queryClient.invalidateQueries({ queryKey: ['todos'] }),
*   })
*
*   async function handleAddAll(todos: Array<string>) {
*     try {
*       await Promise.all(todos.map((todo) => addMutation.mutateAsync(todo)))
*     } catch (error) {
*       console.error('Failed to add todos:', error)
*     }
*   }
*
*   return (
*     <button onClick={() => handleAddAll(['Todo 1', 'Todo 2', 'Todo 3'])}>
*       Add all
*     </button>
*   )
* }
* ```
* @example
* If some of the mutations above can fail independently of the others, and you want to know which ones
* did — rather than losing that information the moment the first one rejects — swap `Promise.all` for
* `Promise.allSettled`:
* ```tsx
* import { useMutation, useQueryClient } from '@tanstack/react-query'
*
* function AddTodos() {
*   const queryClient = useQueryClient()
*
*   const addMutation = useMutation({
*     mutationFn: addTodo,
*     onSuccess: () => queryClient.invalidateQueries({ queryKey: ['todos'] }),
*   })
*
*   async function handleAddAll(todos: Array<string>) {
*     const addResults = await Promise.allSettled(
*       todos.map((todo) => addMutation.mutateAsync(todo)),
*     )
*
*     addResults.forEach((addResult, index) => {
*       if (addResult.status === 'rejected') {
*         console.error(`Failed to add "${todos[index]}":`, addResult.reason)
*       }
*     })
*   }
*
*   return (
*     <button onClick={() => handleAddAll(['Todo 1', 'Todo 2', 'Todo 3'])}>
*       Add all
*     </button>
*   )
* }
* ```
*/
function useMutation(options, queryClient) {
	const client = useQueryClient(queryClient);
	const [observer] = import_react.useState(() => new MutationObserver(client, options));
	import_react.useEffect(() => {
		observer.setOptions(options);
	}, [observer, options]);
	const result = import_react.useSyncExternalStore(import_react.useCallback((onStoreChange) => observer.subscribe(notifyManager.batchCalls(onStoreChange)), [observer]), () => observer.getCurrentResult(), () => observer.getCurrentResult());
	const mutate = import_react.useCallback((...args) => {
		observer.mutate(args[0], args[1]).catch(noop);
	}, [observer]);
	if (result.error && shouldThrowError(observer.options.throwOnError, [result.error])) throw result.error;
	return {
		...result,
		mutate,
		mutateAsync: result.mutate
	};
}
/**
* @license lucide-react v0.575.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Clock3 = createLucideIcon("clock-3", [["circle", {
	cx: "12",
	cy: "12",
	r: "10",
	key: "1mglay"
}], ["path", {
	d: "M12 6v6h4",
	key: "135r8i"
}]]);
// src/lib/baseEth.functions.ts
var createBaseEth = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(createClientRpc("01703c9e3a5770f071218d8afa877728f29754989e3f530ede351a028f71a781"));
var uploadBaseEth = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(createClientRpc("21bdace38c5c43a731488369dc22dd5f4945e9c6c340f39c04481bc3fcaf7236"));
var startBaseEth = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(createClientRpc("8df33447359b99c75d267dd7adef3b089b683b6b864fdf2c792708fa0454b806"));
var stopBaseEth = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(createClientRpc("fab75200dc1f7c56183aade908fb39a4fda05831dfb5a3dbc45c087d28a7585a"));
var baseEthStatus = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(createClientRpc("4f6df64ba2772def37efae30df6be84b37adc50549de2297a8b1a59a590b5259"));
// src/lib/base-eth/rules.ts
var BASE_ETH_DEFAULT_AMOUNT = "0.00001";
function baseEthAmount(value) {
	const clean = value.trim();
	if (!/^\d+(\.\d{1,18})?$/.test(clean)) throw new Error("ETH পরিমাণ সঠিকভাবে দিন; সর্বোচ্চ ১৮ ঘর দশমিক");
	const amount = parseEther(clean);
	if (amount <= 0n || amount >= 1n << 256n) throw new Error("শূন্যের বেশি সঠিক ETH পরিমাণ দিন");
	return amount;
}
function baseEthReceiver(value) {
	const address = getAddress(value.trim());
	if (address === "0x0000000000000000000000000000000000000000") throw new Error("শূন্য ঠিকানায় পাঠানো যাবে না");
	return address;
}
/** Format/deduplicate without deriving thousands of addresses on the main thread. */
function baseEthKeys(text) {
	const keys = /* @__PURE__ */ new Set();
	for (const raw of text.split(/[\s,;]+/).filter(Boolean)) {
		if (!/^(0x)?[a-f\d]{64}$/i.test(raw)) throw new Error("তালিকায় ভুল কী রয়েছে");
		keys.add("0x" + raw.replace(/^0x/i, "").toLowerCase());
		if (keys.size > 1e5) throw new Error("এক ব্যাচে সর্বোচ্চ ১,০০,০০০টি কী দিন");
	}
	if (!keys.size) throw new Error("অন্তত একটি কী দিন");
	return [...keys];
}
function baseEthDurationMinutes(count) {
	return Math.ceil(count / 125);
}
// src/components/BaseEthCollect.tsx
var import_jsx_runtime = require_jsx_runtime();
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
// src/routes/secret.tsx?tsr-split=component
function BaseGasPage() {
	const { view } = Route.useSearch();
	const navigate = Route.useNavigate();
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
