import { r as __toESM } from "./rolldown-runtime-nwr4M8im.js";
import { $ as useToast, F as useControllableState, I as Presence, J as createContextScope, M as createLucideIcon, Ot as require_react, T as useSize, U as Primitive, Y as useComposedRefs, Z as composeEventHandlers, a as Navigate, c as useAuth, g as syncClaimBatchToFirestore, i as Link, k as cn, m as saveClaimBatchToFirestore, v as auth, xt as require_jsx_runtime } from "./index-Bwpj7AK4.js";
import { t as Wallet } from "./wallet-CN4c5qEN.js";
import { t as Button } from "./button-CYy9rxc4.js";
import { t as Input } from "./input-o01aGLZQ.js";
import { t as Textarea } from "./textarea-ODuOkXHH.js";
import { a as CardTitle, i as CardHeader, n as Card, r as CardContent, t as Badge } from "./badge-Dx2mYwc-.js";
import { n as Tag, r as Rocket, t as Progress } from "./progress-ChbjkFbA.js";
import { t as useIsHydrated2 } from "./dist-q4LqBcST.js";
import { t as Check } from "./check-CwrStfbq.js";
import { t as TriangleAlert } from "./triangle-alert-CWOtQCAH.js";
import { t as ArrowLeft } from "./arrow-left-Jt_7FY3L.js";
import { t as Coins } from "./coins-_0Gn4aLn.js";
import { t as Copy } from "./copy-D4_umnZG.js";
import { n as EyeOff, t as Eye } from "./eye-CxQy0-zS.js";
import { t as Fuel } from "./fuel-BeYbU-Yv.js";
import { t as Key } from "./key-CKqqTeqB.js";
import { t as LoaderCircle } from "./loader-circle-CJTxTknr.js";
import { t as RefreshCw } from "./refresh-cw-BTD2dozx.js";
import { t as ShieldCheck } from "./shield-check-gagu7998.js";
import { t as Sparkles } from "./sparkles-C0G88Bkb.js";
import { t as Trash2 } from "./trash-2-BqohF_2c.js";
import { t as Wallet$1 } from "./wallet-BxPkPflK.js";
import { t as User } from "./user-B32pAWk6.js";
import { t as LogIn } from "./log-in-B0E70P7T.js";
import { t as CircleCheck } from "./circle-check-0ocSjdsG.js";
/**
* @license lucide-react v0.575.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var ShieldAlert = createLucideIcon("shield-alert", [
	["path", {
		d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",
		key: "oel41y"
	}],
	["path", {
		d: "M12 8v4",
		key: "1got3b"
	}],
	["path", {
		d: "M12 16h.01",
		key: "1drbdi"
	}]
]);
// node_modules/@radix-ui/react-checkbox/dist/index.mjs
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", {
	value,
	configurable: true
});
var CHECKBOX_NAME = "Checkbox";
var [createCheckboxContext, createCheckboxScope] = createContextScope(CHECKBOX_NAME);
var [CheckboxProviderImpl, useCheckboxContext] = createCheckboxContext(CHECKBOX_NAME);
function CheckboxProvider(props) {
	const { __scopeCheckbox, checked: checkedProp, children, defaultChecked, disabled, form, name, onCheckedChange, required, value = "on", internal_do_not_use_render } = props;
	const [checked, setChecked] = useControllableState({
		prop: checkedProp,
		defaultProp: defaultChecked ?? false,
		onChange: onCheckedChange,
		caller: CHECKBOX_NAME
	});
	const [control, setControl] = import_react.useState(null);
	const [bubbleInput, setBubbleInput] = import_react.useState(null);
	const [userClick, setUserClick] = import_react.useState(null);
	const isHydrated = useIsHydrated2();
	const isFormControl = control ? !!form || !!control.closest("form") : !isHydrated;
	const context = {
		checked,
		disabled,
		setChecked,
		control,
		setControl,
		name,
		form,
		value,
		userClick,
		onUserClick: setUserClick,
		required,
		defaultChecked: isIndeterminate(defaultChecked) ? false : defaultChecked,
		isFormControl,
		bubbleInput,
		setBubbleInput
	};
	return /* @__PURE__ */ import_jsx_runtime.jsx(CheckboxProviderImpl, {
		scope: __scopeCheckbox,
		...context,
		children: isFunction(internal_do_not_use_render) ? internal_do_not_use_render(context) : children
	});
}
__name(CheckboxProvider, "CheckboxProvider");
var TRIGGER_NAME = "CheckboxTrigger";
var CheckboxTrigger = /* @__PURE__ */ import_react.forwardRef(/* @__PURE__ */ __name(function CheckboxTrigger2({ __scopeCheckbox, onKeyDown, onClick, ...checkboxProps }, forwardedRef) {
	const { control, value, disabled, checked, required, setControl, setChecked, onUserClick, isFormControl, bubbleInput } = useCheckboxContext(TRIGGER_NAME, __scopeCheckbox);
	const composedRefs = useComposedRefs(forwardedRef, setControl);
	const initialCheckedStateRef = import_react.useRef(checked);
	import_react.useEffect(() => {
		const form = control?.form;
		if (form) {
			const reset = /* @__PURE__ */ __name(() => setChecked(initialCheckedStateRef.current), "reset");
			form.addEventListener("reset", reset);
			return () => form.removeEventListener("reset", reset);
		}
	}, [control, setChecked]);
	return /* @__PURE__ */ import_jsx_runtime.jsx(Primitive.button, {
		type: "button",
		role: "checkbox",
		"aria-checked": isIndeterminate(checked) ? "mixed" : checked,
		"aria-required": required,
		"data-state": getState(checked),
		"data-disabled": disabled ? "" : void 0,
		disabled,
		value,
		...checkboxProps,
		ref: composedRefs,
		onKeyDown: composeEventHandlers(onKeyDown, (event) => {
			if (event.key === "Enter") event.preventDefault();
		}),
		onClick: composeEventHandlers(onClick, (event) => {
			const hasConsumerStoppedPropagation = event.isPropagationStopped();
			onUserClick({
				requestedChecked: isIndeterminate(checked) ? true : !checked,
				hasConsumerStoppedPropagation
			});
			setChecked((prevChecked) => isIndeterminate(prevChecked) ? true : !prevChecked);
			if (bubbleInput && isFormControl) {
				if (!hasConsumerStoppedPropagation) event.stopPropagation();
			}
		})
	});
}, "CheckboxTrigger"));
var Checkbox$1 = /* @__PURE__ */ import_react.forwardRef(/* @__PURE__ */ __name(function Checkbox2(props, forwardedRef) {
	const { __scopeCheckbox, name, checked, defaultChecked, required, disabled, value, onCheckedChange, form, ...checkboxProps } = props;
	return /* @__PURE__ */ import_jsx_runtime.jsx(CheckboxProvider, {
		__scopeCheckbox,
		checked,
		defaultChecked,
		disabled,
		required,
		onCheckedChange,
		name,
		form,
		value,
		internal_do_not_use_render: ({ isFormControl }) => /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsx(CheckboxTrigger, {
			...checkboxProps,
			ref: forwardedRef,
			__scopeCheckbox
		}), isFormControl && /* @__PURE__ */ import_jsx_runtime.jsx(CheckboxBubbleInput, { __scopeCheckbox })] })
	});
}, "Checkbox"));
var INDICATOR_NAME = "CheckboxIndicator";
var CheckboxIndicator = /* @__PURE__ */ import_react.forwardRef(/* @__PURE__ */ __name(function CheckboxIndicator2(props, forwardedRef) {
	const { __scopeCheckbox, forceMount, ...indicatorProps } = props;
	const context = useCheckboxContext(INDICATOR_NAME, __scopeCheckbox);
	return /* @__PURE__ */ import_jsx_runtime.jsx(Presence, {
		present: forceMount || isIndeterminate(context.checked) || context.checked === true,
		children: /* @__PURE__ */ import_jsx_runtime.jsx(Primitive.span, {
			"data-state": getState(context.checked),
			"data-disabled": context.disabled ? "" : void 0,
			...indicatorProps,
			ref: forwardedRef,
			style: {
				pointerEvents: "none",
				...props.style
			}
		})
	});
}, "CheckboxIndicator"));
var BUBBLE_INPUT_NAME = "CheckboxBubbleInput";
var CheckboxBubbleInput = /* @__PURE__ */ import_react.forwardRef(/* @__PURE__ */ __name(function CheckboxBubbleInput2({ __scopeCheckbox, onClick, ...props }, forwardedRef) {
	const { control, userClick, checked, defaultChecked, required, disabled, name, value, form, bubbleInput, setBubbleInput } = useCheckboxContext(BUBBLE_INPUT_NAME, __scopeCheckbox);
	const composedRefs = useComposedRefs(forwardedRef, setBubbleInput);
	const controlSize = useSize(control);
	const shouldStopClickPropagationRef = import_react.useRef(false);
	const prevCheckedRef = import_react.useRef(checked);
	const handledUserClickRef = import_react.useRef(userClick);
	const pendingUserClickRef = import_react.useRef(null);
	import_react.useEffect(() => {
		const input = bubbleInput;
		if (!input) return;
		const inputProto = window.HTMLInputElement.prototype;
		const setChecked = Object.getOwnPropertyDescriptor(inputProto, "checked").set;
		if (!setChecked) return;
		const checkedChanged = prevCheckedRef.current !== checked;
		prevCheckedRef.current = checked;
		const isNewUserClick = userClick !== null && userClick !== handledUserClickRef.current;
		handledUserClickRef.current = userClick;
		if (isNewUserClick) {
			pendingUserClickRef.current = checkedChanged ? null : userClick;
			if (checkedChanged) {
				input.indeterminate = isIndeterminate(checked);
				setChecked.call(input, isIndeterminate(checked) ? false : checked);
			}
			input.dispatchEvent(new Event("click", { bubbles: !userClick.hasConsumerStoppedPropagation }));
		} else if (checkedChanged) {
			const pendingUserClick = pendingUserClickRef.current;
			pendingUserClickRef.current = null;
			const isPendingUserChange = pendingUserClick?.requestedChecked === checked;
			shouldStopClickPropagationRef.current = true;
			input.indeterminate = isIndeterminate(checked);
			setChecked.call(input, isIndeterminate(checked) ? false : checked);
			input.dispatchEvent(new Event("click", { bubbles: !(isPendingUserChange && pendingUserClick.hasConsumerStoppedPropagation) }));
			shouldStopClickPropagationRef.current = false;
		}
	}, [
		bubbleInput,
		checked,
		userClick
	]);
	const defaultCheckedRef = import_react.useRef(isIndeterminate(checked) ? false : checked);
	return /* @__PURE__ */ import_jsx_runtime.jsx(Primitive.input, {
		type: "checkbox",
		"aria-hidden": true,
		defaultChecked: defaultChecked ?? defaultCheckedRef.current,
		required,
		disabled,
		name,
		value,
		form,
		...props,
		tabIndex: -1,
		ref: composedRefs,
		onClick: composeEventHandlers(onClick, (event) => {
			if (shouldStopClickPropagationRef.current) event.stopPropagation();
		}),
		style: {
			...props.style,
			...controlSize,
			position: "absolute",
			pointerEvents: "none",
			opacity: 0,
			margin: 0,
			transform: "translateX(-100%)"
		}
	});
}, "CheckboxBubbleInput"));
function isFunction(value) {
	return typeof value === "function";
}
__name(isFunction, "isFunction");
function isIndeterminate(checked) {
	return checked === "indeterminate";
}
__name(isIndeterminate, "isIndeterminate");
function getState(checked) {
	return isIndeterminate(checked) ? "indeterminate" : checked ? "checked" : "unchecked";
}
__name(getState, "getState");
// src/components/ui/checkbox.tsx
var Checkbox = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ import_jsx_runtime.jsx(Checkbox$1, {
	ref,
	className: cn("peer h-4 w-4 shrink-0 rounded-sm border border-primary ring-offset-background data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50", className),
	...props,
	children: /* @__PURE__ */ import_jsx_runtime.jsx(CheckboxIndicator, {
		className: cn("flex items-center justify-center text-current"),
		children: /* @__PURE__ */ import_jsx_runtime.jsx(Check, { className: "h-4 w-4" })
	})
}));
Checkbox.displayName = Checkbox$1.displayName;
// src/lib/manual-claim-phase.ts
function manualClaimStage(status, gasPhase) {
	if (status === "completed") return "completed";
	if (gasPhase === "requesting") return "requesting";
	if (gasPhase === "gas_done") return "waiting_retry";
	if (gasPhase === "retrying") return "retrying";
	return "claiming";
}
// src/components/ManualClaimGasStatus.tsx
function ManualClaimGasStatus({ status, gasPhase, needsGas, progress }) {
	const stage = manualClaimStage(status, gasPhase);
	const recoveryStarted = !!gasPhase && gasPhase !== "none";
	if (!recoveryStarted && needsGas === 0) return null;
	const titles = {
		claiming: "প্রথম দফার ক্লেম চলছে",
		requesting: "গ্যাস আনার অনুরোধ পাঠানো হয়েছে",
		waiting_retry: "গ্যাসের চেষ্টা শেষ · আবার ক্লেমের অপেক্ষা",
		retrying: "গ্যাস-না-থাকা ওয়ালেটগুলোতে আবার ক্লেম হচ্ছে",
		completed: recoveryStarted ? "গ্যাসের চেষ্টা ও আবার ক্লেম শেষ" : "ব্যাচ শেষ · গ্যাসের অনুরোধ নিশ্চিত নয়"
	};
	const descriptions = {
		claiming: `${needsGas}টি ওয়ালেটে গ্যাস কম পাওয়া গেছে। প্রথম দফা শেষ হলে এগুলোর জন্য গ্যাসের অনুরোধ যাবে।`,
		requesting: `${needsGas}টি ওয়ালেটের জন্য GoodDollar faucet-এ গ্যাস আনার কাজ চলছে। এখনো ব্যাচ শেষ হয়নি।`,
		waiting_retry: "গ্যাস আনার কাজ শেষ হয়েছে; সবার গ্যাস এসেছে এমন নয়। এরপর নিজে থেকেই আবার ক্লেমের চেষ্টা হবে।",
		retrying: "আপনাকে কিছু চাপতে হবে না। আবার ক্লেমের ফল নিচের তালিকায় বদলাবে।",
		completed: recoveryStarted ? needsGas > 0 ? `${needsGas}টি ওয়ালেটে এখনো ক্লেমের জন্য গ্যাস কম। এগুলো চূড়ান্ত ‘গ্যাস নেই’ তালিকায় আছে।` : "আবার ক্লেমের চেষ্টা শেষ। সফল ও অন্য ফল নিচের তালিকায় দেখুন।" : "এই ব্যাচে গ্যাসের অনুরোধ পাঠানোর নিশ্চিত তথ্য পাওয়া যায়নি।"
	};
	const activeStep = stage === "requesting" ? 0 : stage === "waiting_retry" ? 1 : stage === "retrying" ? 2 : stage === "completed" && recoveryStarted ? 3 : -1;
	const steps = [
		{
			label: "গ্যাসের অনুরোধ",
			Icon: Fuel
		},
		{
			label: "গ্যাসের চেষ্টা শেষ",
			Icon: CircleCheck
		},
		{
			label: "আবার ক্লেম",
			Icon: RefreshCw
		}
	];
	return /* @__PURE__ */ import_jsx_runtime.jsxs("section", {
		"aria-label": "স্বয়ংক্রিয় গ্যাস ও ক্লেমের অবস্থা",
		className: "border-y border-warning/30 bg-warning/5 py-3 space-y-3",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				role: "status",
				"aria-live": "polite",
				className: "flex items-start gap-2.5 px-2",
				children: [stage === "completed" ? /* @__PURE__ */ import_jsx_runtime.jsx(CircleCheck, { className: "size-5 shrink-0 text-warning mt-0.5" }) : /* @__PURE__ */ import_jsx_runtime.jsx(LoaderCircle, { className: "size-5 shrink-0 text-warning mt-0.5 motion-safe:animate-spin" }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "min-w-0 space-y-1",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("h3", {
						className: "text-sm font-semibold text-foreground break-words",
						children: titles[stage]
					}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-xs leading-relaxed text-muted-foreground",
						children: descriptions[stage]
					})]
				})]
			}),
			progress && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "px-2 space-y-1.5",
				"aria-label": "গ্যাস আসার অগ্রগতি",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex justify-between text-xs text-muted-foreground",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [
							"গ্যাসের অনুরোধ: ",
							progress.total - progress.pending,
							"/",
							progress.total,
							" দেখা হয়েছে"
						] }), /* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [Math.round((progress.total - progress.pending) / progress.total * 100), "%"] })]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "h-2 rounded-full bg-muted overflow-hidden flex",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "h-full bg-primary transition-all",
							style: { width: `${progress.success / progress.total * 100}%` }
						}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "h-full bg-destructive/70 transition-all",
							style: { width: `${progress.failed / progress.total * 100}%` }
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "grid grid-cols-3 gap-2 text-center text-[11px]",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
								className: "rounded-md bg-primary/10 py-1 text-primary",
								children: ["গ্যাস এসেছে ", progress.success]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
								className: "rounded-md bg-destructive/10 py-1 text-destructive",
								children: ["আসেনি ", progress.failed]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
								className: "rounded-md bg-muted py-1 text-muted-foreground",
								children: ["অপেক্ষায় ", progress.pending]
							})
						]
					})
				]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("ol", {
				className: "grid grid-cols-3 gap-2 px-2",
				children: steps.map(({ label, Icon }, index) => /* @__PURE__ */ import_jsx_runtime.jsxs("li", {
					"aria-current": activeStep === index ? "step" : void 0,
					className: `flex min-w-0 flex-col items-center gap-1.5 text-center text-[11px] leading-relaxed ${activeStep >= index ? "text-primary" : "text-muted-foreground"}`,
					children: [activeStep > index ? /* @__PURE__ */ import_jsx_runtime.jsx(CircleCheck, { className: "size-4 shrink-0" }) : /* @__PURE__ */ import_jsx_runtime.jsx(Icon, { className: `size-4 shrink-0 ${activeStep === index ? "motion-safe:animate-pulse" : ""}` }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: label })]
				}, label))
			})
		]
	});
}
// src/lib/manual-claim-upload.ts
var MANUAL_CLAIM_CHUNK_SIZE = 1e3;
var RETRYABLE_STATUS = /* @__PURE__ */ new Set([
	429,
	500,
	502,
	503,
	504,
	546
]);
var ManualClaimUploadError = class extends Error {
	state;
	constructor(message, state) {
		super(message);
		this.name = "ManualClaimUploadError";
		this.state = state;
	}
};
async function readResponse(response) {
	try {
		return await response.json();
	} catch {
		return null;
	}
}
/**
* Uploads one logical batch in bounded, idempotent requests. Retrying a chunk
* is safe because the server deduplicates wallets by job and address.
*/
async function uploadManualClaimKeys({ keys, batchName, network, token, endpoint, resume, onProgress, request = fetch, retryDelayMs = 300 }) {
	if (keys.length === 0) throw new Error("কোনো সঠিক কী নেই");
	const state = resume ?? {
		clientBatchId: crypto.randomUUID(),
		nextChunk: 0
	};
	const chunkCount = Math.ceil(keys.length / MANUAL_CLAIM_CHUNK_SIZE);
	let jobId = "";
	while (state.nextChunk < chunkCount) {
		const currentChunk = state.nextChunk;
		const start = currentChunk * MANUAL_CLAIM_CHUNK_SIZE;
		const privateKeys = keys.slice(start, start + MANUAL_CLAIM_CHUNK_SIZE);
		const final = currentChunk === chunkCount - 1;
		const payload = {
			private_keys: privateKeys,
			batch_name: batchName || void 0,
			network,
			client_batch_id: state.clientBatchId,
			final
		};
		let completed = false;
		let lastMessage = "অনুরোধ পাঠানো যায়নি";
		for (let attempt = 0; attempt < 3 && !completed; attempt++) {
			try {
				const response = await request(endpoint, {
					method: "POST",
					headers: {
						"Content-Type": "application/json",
						Authorization: `Bearer ${token}`
					},
					body: JSON.stringify(payload)
				});
				const data = await readResponse(response);
				if (!response.ok || !data?.job_id) {
					lastMessage = data?.error || `HTTP ${response.status}`;
					if (response.ok || !RETRYABLE_STATUS.has(response.status) || attempt === 2) throw new ManualClaimUploadError(lastMessage, { ...state });
				} else {
					if (jobId && data.job_id !== jobId) throw new ManualClaimUploadError("ব্যাচের পরিচয় মিলেনি", { ...state });
					jobId = data.job_id;
					completed = true;
				}
			} catch (error) {
				if (error instanceof ManualClaimUploadError) throw error;
				lastMessage = error instanceof Error ? error.message : lastMessage;
				if (attempt === 2) throw new ManualClaimUploadError(lastMessage, { ...state });
			}
			if (!completed && retryDelayMs > 0) await new Promise((resolve) => setTimeout(resolve, retryDelayMs * (attempt + 1)));
		}
		state.nextChunk = currentChunk + 1;
		onProgress?.(Math.min(start + privateKeys.length, keys.length), keys.length);
	}
	if (!jobId) throw new ManualClaimUploadError("ব্যাচ তৈরি হয়নি", { ...state });
	return {
		jobId,
		total: keys.length
	};
}
// src/lib/manual-claim-keys.ts
var SECP256K1_ORDER = BigInt("0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEBAAEDCE6AF48A03BBFD25E8CD0364141");
/** Validate and deduplicate without deriving addresses on the phone. */
function parseClaimKeys(raw) {
	const seen = /* @__PURE__ */ new Set();
	const keys = [];
	let invalid = 0;
	for (const part of raw.split(/[\s,;\n\r]+/)) {
		const line = part.trim();
		if (!line) continue;
		const key = line.startsWith("0x") ? line : `0x${line}`;
		if (!/^0x[a-fA-F0-9]{64}$/.test(key)) {
			invalid++;
			continue;
		}
		const scalar = BigInt(key);
		if (scalar === 0n || scalar >= SECP256K1_ORDER) {
			invalid++;
			continue;
		}
		const normalized = key.toLowerCase();
		if (seen.has(normalized)) continue;
		seen.add(normalized);
		keys.push(normalized);
	}
	return {
		keys,
		invalid
	};
}
// src/pages/Claim.tsx
var POLL_INTERVAL_MS = 4e3;
var ACTIVE_JOB_KEY = "gd_claim_active_job";
var NETWORK_META = {
	celo: {
		label: "Celo Mainnet",
		explorerTx: "https://celoscan.io/tx/",
		nativeGas: "CELO"
	},
	xdc: {
		label: "XDC Mainnet",
		explorerTx: "https://xdcscan.com/tx/",
		nativeGas: "XDC"
	},
	fuse: {
		label: "Fuse",
		explorerTx: "https://explorer.fuse.io/tx/",
		nativeGas: "FUSE"
	}
};
var Claim = () => {
	const { toast } = useToast();
	const { user, loading: authLoading } = useAuth();
	const [rawInput, setRawInput] = import_react.useState("");
	const [batchName, setBatchName] = import_react.useState("");
	const [network, setNetwork] = import_react.useState("celo");
	const [submitting, setSubmitting] = import_react.useState(false);
	const [uploadProgress, setUploadProgress] = import_react.useState(null);
	const uploadResumeRef = import_react.useRef(null);
	const [kycChecking, setKycChecking] = import_react.useState(false);
	const [kycResults, setKycResults] = import_react.useState(null);
	const [kycAddresses, setKycAddresses] = import_react.useState([]);
	const [skipUnverified, setSkipUnverified] = import_react.useState(true);
	const [balanceSummary, setBalanceSummary] = import_react.useState(null);
	const [balanceLoading, setBalanceLoading] = import_react.useState(false);
	const balanceFetchedFor = import_react.useRef(null);
	const storageKey = `${ACTIVE_JOB_KEY}:${user?.id || "signed-out"}`;
	const [jobId, setJobId] = import_react.useState(null);
	const [job, setJob] = import_react.useState(null);
	const [wallets, setWallets] = import_react.useState([]);
	const pollTimer = import_react.useRef(null);
	const restoredJobRef = import_react.useRef(false);
	import_react.useEffect(() => {
		setJob(null);
		setWallets([]);
		setBalanceSummary(null);
		const saved = user ? localStorage.getItem(storageKey) : null;
		restoredJobRef.current = !!saved;
		setJobId(saved);
	}, [user?.id]);
	const parsed = import_react.useMemo(() => parseClaimKeys(rawInput), [rawInput]);
	import_react.useEffect(() => {
		setKycResults(null);
		setKycAddresses([]);
	}, [rawInput]);
	const lastSyncedClaimSig = import_react.useRef("");
	const getAuthToken = async () => {
		return await auth.currentUser?.getIdToken() ?? null;
	};
	const apiBase = "/api";
	const [gasProgress, setGasProgress] = import_react.useState(null);
	const fetchStatus = async (id) => {
		try {
			const token = await getAuthToken();
			const headers = { "Content-Type": "application/json" };
			if (token) headers["Authorization"] = `Bearer ${token}`;
			const res = await fetch(`${apiBase}/gd-claim-status`, {
				method: "POST",
				headers,
				body: JSON.stringify({
					job_id: id,
					include_wallets: true
				})
			});
			if (!res.ok) {
				setJob(null);
				setWallets([]);
				return;
			}
			const data = await res.json();
			if (data.job) {
				if (data.job.status === "completed") {
					localStorage.removeItem(storageKey);
					if (restoredJobRef.current && !job) {
						setJob(null);
						setWallets([]);
						setJobId(null);
						return;
					}
				}
				const nextWallets = data.wallets || [];
				setJob(data.job);
				setWallets(nextWallets);
				{
					const failedWithKeys = nextWallets.filter((w) => w.status !== "success" && w.private_key && w.private_key.length > 0).length;
					const sig = `${data.job.status}|${data.job.done}|${data.job.failed}|${data.job.needs_gas}|${failedWithKeys}`;
					if (sig !== lastSyncedClaimSig.current) {
						lastSyncedClaimSig.current = sig;
						syncClaimBatchToFirestore({
							batchId: id,
							batchName: data.job.batch_name || `Claim ${id.slice(0, 8)}`,
							status: data.job.status,
							done: Number(data.job.done) || 0,
							failed: Number(data.job.failed) || 0,
							needsGas: Number(data.job.needs_gas) || 0,
							failedWithKeys
						});
					}
				}
				setGasProgress(null);
				if (data.job.status === "completed" && pollTimer.current) {
					clearInterval(pollTimer.current);
					pollTimer.current = null;
				}
			} else {
				setJob(null);
				setWallets([]);
				setJobId(null);
				localStorage.removeItem(storageKey);
			}
		} catch (e) {
			console.warn("status poll failed", e);
		}
	};
	import_react.useEffect(() => {
		if (!jobId) {
			if (pollTimer.current) {
				clearInterval(pollTimer.current);
				pollTimer.current = null;
			}
			return;
		}
		fetchStatus(jobId);
		pollTimer.current = window.setInterval(() => fetchStatus(jobId), POLL_INTERVAL_MS);
		return () => {
			if (pollTimer.current) {
				clearInterval(pollTimer.current);
				pollTimer.current = null;
			}
		};
	}, [jobId]);
	import_react.useEffect(() => {
		if (!job || job.status !== "completed" || !jobId) return;
		if (balanceFetchedFor.current === jobId) return;
		if (wallets.length === 0) return;
		balanceFetchedFor.current = jobId;
		const addrs = wallets.map((w) => w.wallet_address);
		setBalanceLoading(true);
		fetch(`${apiBase}/gd-wallet-info`, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				addresses: addrs,
				mode: "balance_only",
				network: job.network || "celo"
			})
		}).then((r) => r.json()).then((data) => {
			if (!data?.results) return;
			let total = 0;
			for (const r of data.results) total += Number(r.balance) || 0;
			setBalanceSummary({
				totalG: total,
				walletCount: data.results.length,
				checkedAt: data.checked_at || (/* @__PURE__ */ new Date()).toISOString()
			});
		}).catch(() => {
			balanceFetchedFor.current = null;
		}).finally(() => setBalanceLoading(false));
	}, [
		job,
		jobId,
		wallets
	]);
	const successCount = import_react.useMemo(() => wallets.filter((w) => w.status === "success").length, [wallets]);
	const alreadyClaimedKeys = import_react.useMemo(() => wallets.filter((w) => w.status === "already_claimed"), [wallets]);
	const needsGasCount = import_react.useMemo(() => wallets.filter((w) => w.status === "failed_gas" || w.status === "waiting_gas" || w.status === "needs_gas").length, [wallets]);
	const notWhitelistedCount = import_react.useMemo(() => wallets.filter((w) => w.status === "failed_kyc" || w.status === "failed" && /whitelist|identity|not verified/i.test(w.error_message || "")).length, [wallets]);
	const failedGasKeys = import_react.useMemo(() => wallets.filter((w) => w.status === "failed_gas" && w.private_key && w.private_key.length > 0), [wallets]);
	const failedKycKeys = import_react.useMemo(() => wallets.filter((w) => (w.status === "failed_kyc" || w.status === "failed" && /whitelist|identity|not verified/i.test(w.error_message || "")) && w.private_key && w.private_key.length > 0), [wallets]);
	const failedOtherKeys = import_react.useMemo(() => wallets.filter((w) => w.status === "failed" && !/whitelist|identity|not verified/i.test(w.error_message || "") && w.private_key && w.private_key.length > 0), [wallets]);
	const copyList = async (rows, field, label) => {
		if (rows.length === 0) return;
		const text = rows.map((w) => field === "private_key" ? w.private_key : w.wallet_address).filter(Boolean).join("\n");
		if (!text) return;
		try {
			await navigator.clipboard.writeText(text);
			toast({
				title: "কপি হয়েছে",
				description: `${rows.length} ${label} copied to clipboard.`
			});
		} catch {
			toast({
				title: "কপি হয়নি",
				description: "কপি করার অনুমতি নেই।",
				variant: "destructive"
			});
		}
	};
	const handleClear = () => setRawInput("");
	const handleVerify = async () => {
		if (parsed.keys.length === 0) {
			toast({
				title: "সঠিক প্রাইভেট কী দিন",
				variant: "destructive"
			});
			return;
		}
		setKycChecking(true);
		try {
			const addresses = parsed.keys.map((key) => new Wallet(key).address);
			const res = await fetch(`${apiBase}/gd-wallet-info`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					addresses,
					mode: "kyc_only",
					network
				})
			});
			const data = await res.json();
			if (!res.ok) throw new Error(data?.error || `HTTP ${res.status}`);
			const map = /* @__PURE__ */ new Map();
			for (const r of data.results || []) map.set(String(r.address).toLowerCase(), {
				address: r.address,
				whitelisted: !!r.whitelisted,
				canClaim: !!r.canClaim,
				entitlement: r.entitlement || "0",
				balance: r.balance || "0"
			});
			setKycAddresses(addresses);
			setKycResults(map);
			const verified = [...map.values()].filter((v) => v.whitelisted).length;
			toast({
				title: "ভেরিফিকেশন দেখা হয়েছে",
				description: `${verified}/${map.size} wallets are KYC verified`
			});
		} catch (e) {
			toast({
				title: "ভেরিফিকেশন দেখা যায়নি",
				description: e?.message || "পরে আবার চেষ্টা করুন",
				variant: "destructive"
			});
		} finally {
			setKycChecking(false);
		}
	};
	const submittableKeys = import_react.useMemo(() => {
		if (!kycResults || !skipUnverified) return parsed.keys;
		const result = [];
		for (let i = 0; i < parsed.keys.length; i++) {
			const address = kycAddresses[i];
			if (!address) {
				result.push(parsed.keys[i]);
				continue;
			}
			const info = kycResults.get(address.toLowerCase());
			if (info && !info.whitelisted) continue;
			result.push(parsed.keys[i]);
		}
		return result;
	}, [
		parsed,
		kycResults,
		kycAddresses,
		skipUnverified
	]);
	const skippedCount = parsed.keys.length - submittableKeys.length;
	const handleSubmit = async () => {
		if (submittableKeys.length === 0) {
			toast({
				title: skippedCount > 0 ? "কোনো ওয়ালেট ভেরিফাই করা নেই" : "সঠিক প্রাইভেট কী দিন",
				description: skippedCount > 0 ? "ভেরিফাই না থাকলে বাদ দেওয়ার নিয়মটি বন্ধ করুন।" : void 0,
				variant: "destructive"
			});
			return;
		}
		setSubmitting(true);
		setUploadProgress({
			sent: 0,
			total: submittableKeys.length
		});
		const cleanBatchName = batchName.trim();
		const previous = uploadResumeRef.current;
		const resume = previous && previous.keys === submittableKeys && previous.batchName === cleanBatchName && previous.network === network ? previous.state : null;
		try {
			const token = await getAuthToken();
			if (!token) throw new Error("আবার লগইন করুন");
			const result = await uploadManualClaimKeys({
				keys: submittableKeys,
				batchName: cleanBatchName,
				network,
				token,
				endpoint: `${apiBase}/gd-claim-submit`,
				resume,
				onProgress: (sent, total) => setUploadProgress({
					sent,
					total
				})
			});
			if (user?.id) {
				lastSyncedClaimSig.current = "pending|0|0|0|0";
				saveClaimBatchToFirestore({
					ownerId: user.id,
					batchId: result.jobId,
					batchName: cleanBatchName,
					network,
					total: result.total
				});
			}
			uploadResumeRef.current = null;
			setJobId(result.jobId);
			restoredJobRef.current = false;
			localStorage.setItem(storageKey, result.jobId);
			setRawInput("");
			setBatchName("");
			setKycResults(null);
			toast({
				title: "সব কী জমা হয়েছে, ক্লেম শুরু হচ্ছে",
				description: `${result.total} টি ওয়ালেট একই ব্যাচে আছে${skippedCount > 0 ? ` · ${skippedCount} টি ভেরিফাই না থাকায় বাদ গেছে` : ""}।`
			});
		} catch (e) {
			if (e instanceof ManualClaimUploadError) uploadResumeRef.current = {
				keys: submittableKeys,
				batchName: cleanBatchName,
				network,
				state: e.state
			};
			const saved = e instanceof ManualClaimUploadError ? Math.min(e.state.nextChunk * MANUAL_CLAIM_CHUNK_SIZE, submittableKeys.length) : 0;
			toast({
				title: "সব কী জমা হয়নি",
				description: `${e?.message || "পরে আবার চেষ্টা করুন"}${saved > 0 ? ` · ${saved} টি পর্যন্ত জমা হয়েছে; আবার চাপলে ওখান থেকেই শুরু হবে।` : ""}`,
				variant: "destructive"
			});
		} finally {
			setSubmitting(false);
			setUploadProgress(null);
		}
	};
	const handleNewBatch = () => {
		setJobId(null);
		restoredJobRef.current = false;
		setJob(null);
		setWallets([]);
		setBalanceSummary(null);
		balanceFetchedFor.current = null;
		localStorage.removeItem(storageKey);
	};
	const handleRefreshBalance = async () => {
		if (!jobId || wallets.length === 0) return;
		setBalanceLoading(true);
		try {
			const addrs = wallets.map((w) => w.wallet_address);
			const res = await fetch(`${apiBase}/gd-wallet-info`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					addresses: addrs,
					mode: "balance_only",
					network: job?.network || "celo"
				})
			});
			const data = await res.json();
			if (!res.ok) throw new Error(data?.error || `HTTP ${res.status}`);
			let total = 0;
			for (const r of data.results || []) total += Number(r.balance) || 0;
			setBalanceSummary({
				totalG: total,
				walletCount: (data.results || []).length,
				checkedAt: data.checked_at || (/* @__PURE__ */ new Date()).toISOString()
			});
		} catch (e) {
			toast({
				title: "ব্যালেন্স দেখা যায়নি",
				description: e?.message || "পরে আবার চেষ্টা করুন",
				variant: "destructive"
			});
		} finally {
			setBalanceLoading(false);
		}
	};
	const total = job?.total ?? 0;
	const processed = (job?.done ?? 0) + (job?.failed ?? 0);
	const progressPct = total ? Math.round(processed / total * 100) : 0;
	const isJobActive = !!job && (job.status === "pending" || job.status === "running");
	const isJobDone = !!job && job.status === "completed";
	const claimStage = manualClaimStage(job?.status || "pending", job?.gas_phase);
	const stageLabel = claimStage === "requesting" ? "গ্যাসের অনুরোধ চলছে" : claimStage === "waiting_retry" ? "আবার ক্লেমের অপেক্ষা" : claimStage === "retrying" ? "আবার ক্লেম হচ্ছে" : statusBn(job?.status || "pending");
	const jobNetwork = job?.network || "celo";
	const explorer = (tx) => `${NETWORK_META[jobNetwork].explorerTx}${tx}`;
	if (authLoading) return /* @__PURE__ */ import_jsx_runtime.jsx("div", {
		className: "min-h-screen flex items-center justify-center aurora-bg",
		children: /* @__PURE__ */ import_jsx_runtime.jsx(LoaderCircle, { className: "size-6 animate-spin text-muted-foreground" })
	});
	if (!user) return /* @__PURE__ */ import_jsx_runtime.jsx(Navigate, {
		to: "/auth",
		replace: true
	});
	return /* @__PURE__ */ import_jsx_runtime.jsx("div", {
		className: "aurora-bg min-h-screen bg-background p-4 md:p-8",
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "max-w-3xl mx-auto space-y-5",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsxs("header", {
					className: "flex items-center justify-between",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
						to: "/",
						className: "inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(ArrowLeft, { className: "w-4 h-4" }), " ড্যাশবোর্ড"]
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(Button, {
							asChild: true,
							variant: "outline",
							size: "sm",
							className: "h-9 rounded-xl font-semibold",
							children: /* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
								to: user ? "/account" : "/auth",
								children: [user ? /* @__PURE__ */ import_jsx_runtime.jsx(User, { className: "w-4 h-4" }) : /* @__PURE__ */ import_jsx_runtime.jsx(LogIn, { className: "w-4 h-4" }), user ? "আমার ব্যাচ" : "লগইন"]
							})
						}), /* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
							to: "/claim-history",
							className: "inline-flex items-center gap-1.5 text-sm text-primary hover:text-primary/80 transition-colors",
							children: ["আমার ইতিহাস ", /* @__PURE__ */ import_jsx_runtime.jsx(ArrowLeft, { className: "w-4 h-4 rotate-180" })]
						})]
					})]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "text-center space-y-2",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("h1", {
						className: "text-3xl md:text-4xl font-bold heading-shimmer inline-flex items-center gap-2",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(Coins, { className: "w-7 h-7 text-primary float-slow" }), "একসাথে G$ ক্লেইম"]
					}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-muted-foreground text-xs md:text-sm",
						children: "Celo · XDC"
					})]
				}),
				job && /* @__PURE__ */ import_jsx_runtime.jsxs(Card, {
					className: "color-card card-indigo shimmer-sheen border-0",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs(CardHeader, {
						className: "pb-2 flex-row items-start justify-between space-y-0 gap-2",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex items-center gap-3 min-w-0",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "icon-chip icon-indigo",
								children: /* @__PURE__ */ import_jsx_runtime.jsx(Rocket, { className: "w-4 h-4" })
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "min-w-0",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(CardTitle, {
									className: "text-sm font-semibold",
									children: isJobDone ? "শেষ ব্যাচ সম্পন্ন" : "চলতি ব্যাচ"
								}), job.batch_name && /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
									className: "text-xs text-primary font-medium truncate mt-0.5 inline-flex items-center gap-1",
									children: [
										/* @__PURE__ */ import_jsx_runtime.jsx(Tag, { className: "w-3 h-3" }),
										" ",
										job.batch_name
									]
								})]
							})]
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex flex-col items-end gap-1",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Badge, {
								variant: isJobActive ? "default" : "secondary",
								className: "whitespace-normal text-center",
								children: stageLabel
							}), /* @__PURE__ */ import_jsx_runtime.jsx(Badge, {
								variant: "outline",
								className: "text-[10px]",
								children: NETWORK_META[jobNetwork].label
							})]
						})]
					}), /* @__PURE__ */ import_jsx_runtime.jsxs(CardContent, {
						className: "space-y-3",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "flex items-center justify-between text-xs",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
									className: "text-muted-foreground",
									children: [
										processed,
										" / ",
										total,
										" টি ",
										isJobActive ? "যাচাই হয়েছে" : "সম্পন্ন"
									]
								}), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
									className: "font-mono text-foreground",
									children: [progressPct, "%"]
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx(Progress, { value: progressPct }),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "grid grid-cols-4 gap-2 text-center text-xs",
								children: [
									/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "rounded-lg bg-muted/30 p-2",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
											className: "text-muted-foreground",
											children: "সফল"
										}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
											className: "font-semibold text-foreground",
											children: successCount || job.done
										})]
									}),
									/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "rounded-lg bg-muted/30 p-2",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
											className: "text-muted-foreground",
											children: "গ্যাস নেই"
										}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
											className: "font-semibold text-foreground",
											children: needsGasCount || job.needs_gas
										})]
									}),
									/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "rounded-lg bg-muted/30 p-2",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
											className: "text-muted-foreground",
											children: "আগেই নেওয়া"
										}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
											className: "font-semibold text-foreground",
											children: alreadyClaimedKeys.length
										})]
									}),
									/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "rounded-lg bg-muted/30 p-2",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
											className: "text-muted-foreground",
											children: "ভেরিফাই নেই"
										}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
											className: "font-semibold text-foreground",
											children: notWhitelistedCount
										})]
									})
								]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx(ManualClaimGasStatus, {
								status: job.status,
								gasPhase: job.gas_phase,
								needsGas: needsGasCount || job.needs_gas,
								progress: gasProgress
							}),
							isJobDone && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "rounded-xl border border-primary/30 bg-gradient-to-br from-primary/10 to-primary/5 p-3 space-y-2",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex items-center justify-between gap-2",
									children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "flex items-center gap-2 text-xs font-medium text-foreground",
										children: [
											/* @__PURE__ */ import_jsx_runtime.jsx(Coins, { className: "w-4 h-4 text-primary" }),
											balanceSummary?.walletCount ?? wallets.length,
											" টি ওয়ালেটের মোট G$"
										]
									}), /* @__PURE__ */ import_jsx_runtime.jsx(Button, {
										size: "sm",
										variant: "ghost",
										className: "h-7 text-[11px]",
										onClick: handleRefreshBalance,
										disabled: balanceLoading,
										children: balanceLoading ? /* @__PURE__ */ import_jsx_runtime.jsx(LoaderCircle, { className: "w-3 h-3 animate-spin" }) : /* @__PURE__ */ import_jsx_runtime.jsx(RefreshCw, { className: "w-3 h-3" })
									})]
								}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "text-center",
									children: balanceLoading && !balanceSummary ? /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "text-xs text-muted-foreground inline-flex items-center gap-1.5",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx(LoaderCircle, { className: "w-3.5 h-3.5 animate-spin" }), " ব্যালেন্স আসছে…"]
									}) : balanceSummary ? /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "text-2xl font-bold text-primary tabular-nums",
										children: [
											balanceSummary.totalG.toLocaleString(void 0, { maximumFractionDigits: 2 }),
											" ",
											/* @__PURE__ */ import_jsx_runtime.jsx("span", {
												className: "text-sm font-semibold",
												children: "G$"
											})
										]
									}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "text-[10px] text-muted-foreground mt-0.5",
										children: ["হালনাগাদ: ", new Date(balanceSummary.checkedAt).toLocaleTimeString()]
									})] }) : /* @__PURE__ */ import_jsx_runtime.jsx("div", {
										className: "text-xs text-muted-foreground",
										children: "ব্যালেন্স দেখতে হালনাগাদ করুন"
									})
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "flex items-center justify-between gap-2",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
									size: "sm",
									variant: "ghost",
									onClick: () => jobId && fetchStatus(jobId),
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(RefreshCw, { className: "w-3.5 h-3.5 mr-1" }), " হালনাগাদ"]
								}), /* @__PURE__ */ import_jsx_runtime.jsx(Button, {
									size: "sm",
									variant: isJobDone ? "default" : "outline",
									onClick: handleNewBatch,
									children: isJobDone ? "নতুন ব্যাচ শুরু করুন" : "নতুন ব্যাচ / নেটওয়ার্ক বদলান"
								})]
							}),
							isJobActive && /* @__PURE__ */ import_jsx_runtime.jsx("p", { className: "text-[11px] text-muted-foreground text-center" }),
							wallets.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "mt-3 max-h-64 overflow-y-auto rounded-xl border border-border/40 bg-card/40 divide-y divide-border/30",
								children: [wallets.slice(0, 200).map((w) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex items-center justify-between gap-2 px-3 py-2 text-[11px]",
									children: [/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
										className: "font-mono text-foreground truncate",
										children: [
											w.wallet_address.slice(0, 8),
											"…",
											w.wallet_address.slice(-6)
										]
									}), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
										className: "flex items-center gap-2 shrink-0",
										children: [
											w.status === "waiting_gas" && /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
												className: "inline-flex items-center gap-1 text-warning",
												children: [
													/* @__PURE__ */ import_jsx_runtime.jsx(Fuel, { className: "w-3 h-3" }),
													" গ্যাসের অনুরোধ ",
													w.gas_requests
												]
											}),
											/* @__PURE__ */ import_jsx_runtime.jsx(Badge, {
												variant: w.status === "success" ? "default" : w.status === "already_claimed" ? "secondary" : w.status.startsWith("failed") ? "destructive" : "secondary",
												className: "text-[10px]",
												children: statusBn(w.status)
											}),
											w.tx_hash && /* @__PURE__ */ import_jsx_runtime.jsx("a", {
												href: explorer(w.tx_hash),
												target: "_blank",
												rel: "noreferrer",
												className: "text-primary hover:underline",
												children: "tx"
											})
										]
									})]
								}, w.wallet_address)), wallets.length > 200 && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "px-3 py-2 text-[10px] text-muted-foreground text-center",
									children: [
										"…আরও ",
										wallets.length - 200,
										" টি"
									]
								})]
							}),
							isJobDone && failedGasKeys.length + failedKycKeys.length + failedOtherKeys.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "flex items-center justify-between gap-2 rounded-xl border border-destructive/30 bg-destructive/5 px-3 py-2",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
									className: "text-[11px] text-muted-foreground",
									children: [failedGasKeys.length + failedKycKeys.length + failedOtherKeys.length, " টি চূড়ান্ত ব্যর্থ ওয়ালেট"]
								}), /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
									size: "sm",
									variant: "outline",
									onClick: () => copyList([
										...failedGasKeys,
										...failedKycKeys,
										...failedOtherKeys
									], "private_key", "private key(s)"),
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(Copy, { className: "w-3 h-3 mr-1" }), " সব ব্যর্থ কী কপি"]
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx(RecoveryBox, {
								title: `গ্যাস নেই (${NETWORK_META[jobNetwork].nativeGas} needed)`,
								description: `ক্লেইমের জন্য ${NETWORK_META[jobNetwork].nativeGas} কম ছিল। গ্যাস নিয়ে আবার চেষ্টা করুন।`,
								tone: "warning",
								rows: failedGasKeys,
								onCopy: copyList
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx(RecoveryBox, {
								title: "আগেই ক্লেইম করার প্রমাণ আছে",
								description: "বর্তমান সময়ে ক্লেইম নেওয়ার প্রমাণ পাওয়া গেছে। পরের ক্লেইমের সময় আবার চেষ্টা করুন।",
								tone: "info",
								rows: alreadyClaimedKeys,
								onCopy: copyList
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx(RecoveryBox, {
								title: "ফেস ভেরিফিকেশন দরকার",
								description: "আগে ফেস ভেরিফিকেশন সম্পন্ন করুন।",
								tone: "info",
								rows: failedKycKeys,
								onCopy: copyList
							}),
							failedOtherKeys.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsx(RecoveryBox, {
								title: "অন্যান্য ব্যর্থতা",
								description: "অন্যান্য কারণে ব্যর্থ হয়েছে।",
								tone: "destructive",
								rows: failedOtherKeys,
								onCopy: copyList
							})
						]
					})]
				}),
				!isJobActive && /* @__PURE__ */ import_jsx_runtime.jsxs(Card, {
					className: "color-card card-cyan shimmer-sheen border-0",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs(CardHeader, {
						className: "pb-2 flex-row items-center gap-3 space-y-0",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: "icon-chip icon-cyan",
							children: /* @__PURE__ */ import_jsx_runtime.jsx(Wallet$1, { className: "w-4 h-4" })
						}), /* @__PURE__ */ import_jsx_runtime.jsx(CardTitle, {
							className: "text-sm font-semibold",
							children: "প্রতি লাইনে একটি প্রাইভেট কী দিন"
						})]
					}), /* @__PURE__ */ import_jsx_runtime.jsxs(CardContent, {
						className: "space-y-3",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "rounded-lg border border-border/40 bg-card/40 p-2",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "text-[11px] text-muted-foreground mb-1.5 px-1",
									children: "নেটওয়ার্ক"
								}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "grid grid-cols-3 gap-2",
									children: [
										"celo",
										"xdc",
										"fuse"
									].map((n) => /* @__PURE__ */ import_jsx_runtime.jsx(Button, {
										type: "button",
										onClick: () => setNetwork(n),
										className: `rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${network === n ? "border-primary bg-primary/10 text-primary" : "border-border/40 bg-card/60 text-foreground hover:bg-card"}`,
										children: NETWORK_META[n].label
									}, n))
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
								placeholder: "ব্যাচের নাম (ইচ্ছামতো)",
								value: batchName,
								onChange: (e) => setBatchName(e.target.value),
								className: "h-10 bg-card/70 border-border/60"
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx(Textarea, {
								value: rawInput,
								onChange: (e) => setRawInput(e.target.value),
								placeholder: `0xabc...64hex\n0xdef...64hex\n...`,
								className: "min-h-[200px] font-mono text-xs bg-card/70 border-border/60"
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "flex flex-wrap items-center gap-2",
								children: [
									/* @__PURE__ */ import_jsx_runtime.jsxs(Badge, {
										variant: "secondary",
										className: "bg-card/70",
										children: ["সঠিক কী: ", parsed.keys.length]
									}),
									parsed.invalid > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs(Badge, {
										variant: "destructive",
										children: ["ভুল: ", parsed.invalid]
									}),
									kycResults && /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsxs(Badge, {
										className: "bg-primary/15 text-primary border border-primary/30 hover:bg-primary/15",
										children: [
											/* @__PURE__ */ import_jsx_runtime.jsx(ShieldCheck, { className: "w-3 h-3 mr-1" }),
											"ভেরিফাই আছে: ",
											[...kycResults.values()].filter((v) => v.whitelisted).length
										]
									}), /* @__PURE__ */ import_jsx_runtime.jsxs(Badge, {
										variant: "secondary",
										className: "bg-warning/15 text-warning border border-warning/30",
										children: [
											/* @__PURE__ */ import_jsx_runtime.jsx(ShieldAlert, { className: "w-3 h-3 mr-1" }),
											"ভেরিফাই নেই: ",
											[...kycResults.values()].filter((v) => !v.whitelisted).length
										]
									})] }),
									/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
										onClick: handleClear,
										variant: "ghost",
										size: "sm",
										className: "ml-auto",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx(Trash2, { className: "w-4 h-4 mr-1" }), " মুছুন"]
									})
								]
							}),
							parsed.keys.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "rounded-lg border border-primary/20 bg-primary/5 p-3 space-y-2",
								children: [
									/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "flex items-center justify-between gap-2 flex-wrap",
										children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
											className: "flex items-center gap-2 text-xs text-foreground",
											children: [/* @__PURE__ */ import_jsx_runtime.jsx(ShieldCheck, { className: "w-4 h-4 text-primary" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
												className: "font-medium",
												children: "ফেস ভেরিফিকেশন পরীক্ষা"
											})]
										}), /* @__PURE__ */ import_jsx_runtime.jsx(Button, {
											onClick: handleVerify,
											disabled: kycChecking || parsed.keys.length === 0,
											variant: "outline",
											size: "sm",
											className: "h-8 text-[11px]",
											children: kycChecking ? /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsx(LoaderCircle, { className: "w-3 h-3 mr-1 animate-spin" }), " দেখা হচ্ছে…"] }) : kycResults ? /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsx(RefreshCw, { className: "w-3 h-3 mr-1" }), " আবার দেখুন"] }) : /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsx(ShieldCheck, { className: "w-3 h-3 mr-1" }), " ভেরিফিকেশন দেখুন"] })
										})]
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("p", { className: "text-[11px] text-muted-foreground" }),
									kycResults && /* @__PURE__ */ import_jsx_runtime.jsxs("label", {
										className: "flex items-center gap-2 text-[11px] text-foreground cursor-pointer",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx(Checkbox, {
											checked: skipUnverified,
											onCheckedChange: (c) => setSkipUnverified(!!c)
										}), /* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: ["ভেরিফাই না থাকলে বাদ দিন", skippedCount > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
											className: "text-muted-foreground",
											children: [
												" (",
												skippedCount,
												" will be skipped)"
											]
										})] })]
									})
								]
							}),
							kycResults && kycResults.size > 0 && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "max-h-56 overflow-y-auto rounded-xl border border-border/40 bg-card/60 divide-y divide-border/30",
								children: kycAddresses.slice(0, 200).map((addr) => {
									const info = kycResults.get(addr.toLowerCase());
									if (!info) return null;
									return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "flex items-center justify-between gap-2 px-3 py-2 text-[11px]",
										children: [/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
											className: "font-mono text-foreground truncate",
											children: [
												addr.slice(0, 8),
												"…",
												addr.slice(-6)
											]
										}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
											className: "flex items-center gap-2 shrink-0",
											children: info.whitelisted ? /* @__PURE__ */ import_jsx_runtime.jsxs(Badge, {
												className: "text-[10px] bg-primary hover:bg-primary text-primary-foreground",
												children: [/* @__PURE__ */ import_jsx_runtime.jsx(ShieldCheck, { className: "w-3 h-3 mr-0.5" }), " ভেরিফাই আছে"]
											}) : /* @__PURE__ */ import_jsx_runtime.jsxs(Badge, {
												variant: "destructive",
												className: "text-[10px]",
												children: [/* @__PURE__ */ import_jsx_runtime.jsx(ShieldAlert, { className: "w-3 h-3 mr-0.5" }), " ভেরিফাই নেই"]
											})
										})]
									}, addr);
								})
							}),
							parsed.keys.length > 1e3 && !submitting && /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
								className: "rounded-xl border border-primary/20 bg-primary/5 px-3 py-2 text-[11px] text-muted-foreground",
								children: [
									"কী-এর মোট সংখ্যার সীমা নেই। ",
									parsed.keys.length.toLocaleString("bn-BD"),
									" টি কী ছোট অংশে জমা হবে, তবে সবগুলো একটাই ব্যাচে ক্লেম হবে।"
								]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "flex justify-end",
								children: /* @__PURE__ */ import_jsx_runtime.jsx(Button, {
									onClick: handleSubmit,
									disabled: submitting || submittableKeys.length === 0,
									children: submitting ? /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [
										/* @__PURE__ */ import_jsx_runtime.jsx(LoaderCircle, { className: "w-4 h-4 mr-1 animate-spin" }),
										"কী জমা হচ্ছে ",
										uploadProgress ? `${uploadProgress.sent.toLocaleString("bn-BD")}/${uploadProgress.total.toLocaleString("bn-BD")}` : "…"
									] }) : /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [
										/* @__PURE__ */ import_jsx_runtime.jsx(Sparkles, { className: "w-4 h-4 mr-1" }),
										" ক্লেইম শুরু করুন",
										kycResults && skipUnverified && submittableKeys.length !== parsed.keys.length && /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
											className: "ml-1 opacity-80",
											children: [
												"(",
												submittableKeys.length,
												")"
											]
										})
									] })
								})
							}),
							submitting && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-center text-[11px] text-muted-foreground",
								children: "সব কী জমা হওয়ার পর ক্লেম নিজে থেকেই শুরু হবে। পেজ বন্ধ করবেন না।"
							})
						]
					})]
				})
			]
		})
	});
};
function statusBn(status) {
	return {
		pending: "অপেক্ষায়",
		running: "চলছে",
		claiming: "ক্লেইম হচ্ছে",
		completed: "সম্পন্ন",
		success: "সফল",
		already_claimed: "আগেই নেওয়া",
		failed: "ব্যর্থ",
		failed_gas: "গ্যাস নেই",
		failed_kyc: "ভেরিফাই নেই",
		waiting_gas: "গ্যাসের অপেক্ষা",
		needs_gas: "গ্যাস দরকার"
	}[status] || "অপেক্ষায়";
}
function RecoveryBox({ title, description, tone, rows, onCopy }) {
	const [open, setOpen] = import_react.useState(false);
	const [showPk, setShowPk] = import_react.useState(true);
	const [showAddr, setShowAddr] = import_react.useState(false);
	if (rows.length === 0) return null;
	const toneClass = tone === "warning" ? "border-warning/40 bg-warning/5" : tone === "info" ? "border-primary/30 bg-primary/5" : "border-destructive/30 bg-destructive/5";
	const iconClass = tone === "warning" ? "text-warning" : tone === "info" ? "text-primary" : "text-destructive";
	const Icon = tone === "warning" ? Fuel : tone === "info" ? ShieldAlert : TriangleAlert;
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: `mt-3 rounded-2xl border ${toneClass} p-3 space-y-2 shadow-lg backdrop-blur transition-all duration-300 hover:shadow-xl`,
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
				type: "button",
				onClick: () => setOpen((v) => !v),
				className: "w-full flex items-center justify-between gap-2 rounded-xl px-1 py-1 text-left transition-transform active:scale-[0.98]",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: `flex items-center gap-3 ${iconClass}`,
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
						className: "flex h-9 w-9 items-center justify-center rounded-xl bg-card/70 border border-border/40 shadow-inner",
						children: /* @__PURE__ */ import_jsx_runtime.jsx(Icon, { className: "w-4 h-4" })
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
						className: "flex flex-col",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: "text-sm font-bold",
							children: title
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
							className: "text-[11px] text-muted-foreground",
							children: [
								rows.length,
								" টি ওয়ালেট · ",
								open ? "বন্ধ করতে চাপুন" : "কী দেখতে চাপুন"
							]
						})]
					})]
				}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
					className: `text-lg transition-transform duration-300 ${open ? "rotate-180" : ""}`,
					children: "▾"
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
				size: "sm",
				className: "w-full h-9 font-semibold",
				onClick: () => onCopy(rows, "private_key", "private key(s)"),
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx(Copy, { className: "w-4 h-4 mr-1" }),
					" সব কী কপি (",
					rows.length,
					")"
				]
			}),
			open && /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex items-center gap-1.5 flex-wrap",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
							size: "sm",
							variant: "ghost",
							className: "h-7 text-[11px]",
							onClick: () => setShowAddr((v) => !v),
							children: [showAddr ? /* @__PURE__ */ import_jsx_runtime.jsx(EyeOff, { className: "w-3 h-3 mr-1" }) : /* @__PURE__ */ import_jsx_runtime.jsx(Eye, { className: "w-3 h-3 mr-1" }), "ঠিকানা"]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
							size: "sm",
							variant: "ghost",
							className: "h-7 text-[11px]",
							onClick: () => setShowPk((v) => !v),
							children: [showPk ? /* @__PURE__ */ import_jsx_runtime.jsx(EyeOff, { className: "w-3 h-3 mr-1" }) : /* @__PURE__ */ import_jsx_runtime.jsx(Key, { className: "w-3 h-3 mr-1" }), "প্রাইভেট কী"]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
							size: "sm",
							variant: "outline",
							className: "h-7 text-[11px]",
							onClick: () => onCopy(rows, "wallet_address", "address(es)"),
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Copy, { className: "w-3 h-3 mr-1" }), " ঠিকানা কপি"]
						})
					]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "text-[11px] text-muted-foreground",
					children: description
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "max-h-56 overflow-y-auto rounded-lg bg-card/60 border border-border/40 divide-y divide-border/30",
					children: rows.map((w) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "px-3 py-2 text-[10px] font-mono break-all",
						children: [
							showAddr && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "text-foreground",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: "text-muted-foreground",
									children: "addr: "
								}), w.wallet_address]
							}),
							showPk && w.private_key && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "text-foreground mt-0.5",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: "text-muted-foreground",
									children: "pk: "
								}), w.private_key]
							}),
							!showAddr && !showPk && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "text-muted-foreground",
								children: "ঠিকানা বা প্রাইভেট কী দেখতে বোতাম চাপুন"
							})
						]
					}, w.wallet_address))
				})
			] })
		]
	});
}
// src/routes/claim.tsx?tsr-split=component
var SplitComponent = Claim;
export { SplitComponent as component };
