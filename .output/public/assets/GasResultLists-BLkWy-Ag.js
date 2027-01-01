import { r as __toESM } from "./rolldown-runtime-nwr4M8im.js";
import { J as createContextScope, M as createLucideIcon, Ot as require_react, Y as useComposedRefs, Z as composeEventHandlers, et as toast, k as cn, xt as require_jsx_runtime } from "./index-2CtPPwmx.js";
import { t as Copy } from "./copy-Bk36kPXU.js";
import { t as LoaderCircle } from "./loader-circle-BewCCvND.js";
import { n as buttonVariants, t as Button } from "./button-U-eBLtZr.js";
import { a as DialogOverlay, c as DialogTrigger, i as DialogDescription, l as createDialogScope, n as DialogClose, o as DialogPortal, r as DialogContent, s as DialogTitle, t as Dialog } from "./dist-KtHhBHCz.js";
import { t as Textarea } from "./textarea-CM12DMa_.js";
import { t as Wallet } from "./wallet-CN4c5qEN.js";
/**
* @license lucide-react v0.575.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var KeyRound = createLucideIcon("key-round", [["path", {
	d: "M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z",
	key: "1s6t7t"
}], ["circle", {
	cx: "16.5",
	cy: "7.5",
	r: ".5",
	fill: "currentColor",
	key: "w0ekpg"
}]]);
// node_modules/@radix-ui/react-alert-dialog/dist/index.mjs
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", {
	value,
	configurable: true
});
var [createAlertDialogContext, createAlertDialogScope] = createContextScope("AlertDialog", [createDialogScope]);
var useDialogScope = createDialogScope();
var AlertDialog$1 = /* @__PURE__ */ __name((props) => {
	const { __scopeAlertDialog, ...alertDialogProps } = props;
	const dialogScope = useDialogScope(__scopeAlertDialog);
	return /* @__PURE__ */ import_jsx_runtime.jsx(Dialog, {
		...dialogScope,
		...alertDialogProps,
		modal: true
	});
}, "AlertDialog");
var AlertDialogTrigger$1 = import_react.forwardRef(/* @__PURE__ */ __name(function AlertDialogTrigger2(props, forwardedRef) {
	const { __scopeAlertDialog, ...triggerProps } = props;
	const dialogScope = useDialogScope(__scopeAlertDialog);
	return /* @__PURE__ */ import_jsx_runtime.jsx(DialogTrigger, {
		...dialogScope,
		...triggerProps,
		ref: forwardedRef
	});
}, "AlertDialogTrigger"));
var AlertDialogPortal$1 = /* @__PURE__ */ __name((props) => {
	const { __scopeAlertDialog, ...portalProps } = props;
	const dialogScope = useDialogScope(__scopeAlertDialog);
	return /* @__PURE__ */ import_jsx_runtime.jsx(DialogPortal, {
		...dialogScope,
		...portalProps
	});
}, "AlertDialogPortal");
var AlertDialogOverlay$1 = import_react.forwardRef(/* @__PURE__ */ __name(function AlertDialogOverlay2(props, forwardedRef) {
	const { __scopeAlertDialog, ...overlayProps } = props;
	const dialogScope = useDialogScope(__scopeAlertDialog);
	return /* @__PURE__ */ import_jsx_runtime.jsx(DialogOverlay, {
		...dialogScope,
		...overlayProps,
		ref: forwardedRef
	});
}, "AlertDialogOverlay"));
var [AlertDialogContentProvider, useAlertDialogContentContext] = createAlertDialogContext("AlertDialogContent");
var AlertDialogContent$1 = import_react.forwardRef(/* @__PURE__ */ __name(function AlertDialogContent2(props, forwardedRef) {
	const { __scopeAlertDialog, children, ...contentProps } = props;
	const dialogScope = useDialogScope(__scopeAlertDialog);
	const contentRef = import_react.useRef(null);
	const composedRefs = useComposedRefs(forwardedRef, contentRef);
	const cancelRef = import_react.useRef(null);
	return /* @__PURE__ */ import_jsx_runtime.jsx(AlertDialogContentProvider, {
		scope: __scopeAlertDialog,
		cancelRef,
		children: /* @__PURE__ */ import_jsx_runtime.jsx(DialogContent, {
			role: "alertdialog",
			...dialogScope,
			...contentProps,
			ref: composedRefs,
			onOpenAutoFocus: composeEventHandlers(contentProps.onOpenAutoFocus, (event) => {
				event.preventDefault();
				cancelRef.current?.focus({ preventScroll: true });
			}),
			onPointerDownOutside: (event) => event.preventDefault(),
			onInteractOutside: (event) => event.preventDefault(),
			children
		})
	});
}, "AlertDialogContent"));
var AlertDialogTitle$1 = import_react.forwardRef(/* @__PURE__ */ __name(function AlertDialogTitle2(props, forwardedRef) {
	const { __scopeAlertDialog, ...titleProps } = props;
	const dialogScope = useDialogScope(__scopeAlertDialog);
	return /* @__PURE__ */ import_jsx_runtime.jsx(DialogTitle, {
		...dialogScope,
		...titleProps,
		ref: forwardedRef
	});
}, "AlertDialogTitle"));
var AlertDialogDescription$1 = import_react.forwardRef(/* @__PURE__ */ __name(function AlertDialogDescription2(props, forwardedRef) {
	const { __scopeAlertDialog, ...descriptionProps } = props;
	const dialogScope = useDialogScope(__scopeAlertDialog);
	return /* @__PURE__ */ import_jsx_runtime.jsx(DialogDescription, {
		...dialogScope,
		...descriptionProps,
		ref: forwardedRef
	});
}, "AlertDialogDescription"));
var AlertDialogAction$1 = import_react.forwardRef(/* @__PURE__ */ __name(function AlertDialogAction2(props, forwardedRef) {
	const { __scopeAlertDialog, ...actionProps } = props;
	const dialogScope = useDialogScope(__scopeAlertDialog);
	return /* @__PURE__ */ import_jsx_runtime.jsx(DialogClose, {
		...dialogScope,
		...actionProps,
		ref: forwardedRef
	});
}, "AlertDialogAction"));
var CANCEL_NAME = "AlertDialogCancel";
var AlertDialogCancel$1 = import_react.forwardRef(/* @__PURE__ */ __name(function AlertDialogCancel2(props, forwardedRef) {
	const { __scopeAlertDialog, ...cancelProps } = props;
	const { cancelRef } = useAlertDialogContentContext(CANCEL_NAME, __scopeAlertDialog);
	const dialogScope = useDialogScope(__scopeAlertDialog);
	const ref = useComposedRefs(forwardedRef, cancelRef);
	return /* @__PURE__ */ import_jsx_runtime.jsx(DialogClose, {
		...dialogScope,
		...cancelProps,
		ref
	});
}, "AlertDialogCancel"));
// src/components/ui/alert-dialog.tsx
var AlertDialog = AlertDialog$1;
var AlertDialogTrigger = AlertDialogTrigger$1;
var AlertDialogPortal = AlertDialogPortal$1;
var AlertDialogOverlay = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ import_jsx_runtime.jsx(AlertDialogOverlay$1, {
	className: cn("fixed inset-0 z-50 bg-black/80 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0", className),
	...props,
	ref
}));
AlertDialogOverlay.displayName = AlertDialogOverlay$1.displayName;
var AlertDialogContent = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ import_jsx_runtime.jsxs(AlertDialogPortal, { children: [/* @__PURE__ */ import_jsx_runtime.jsx(AlertDialogOverlay, {}), /* @__PURE__ */ import_jsx_runtime.jsx(AlertDialogContent$1, {
	ref,
	className: cn("fixed left-[50%] top-[50%] z-50 grid w-full max-w-lg translate-x-[-50%] translate-y-[-50%] gap-4 border bg-background p-6 shadow-lg duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%] sm:rounded-lg", className),
	...props
})] }));
AlertDialogContent.displayName = AlertDialogContent$1.displayName;
var AlertDialogHeader = ({ className, ...props }) => /* @__PURE__ */ import_jsx_runtime.jsx("div", {
	className: cn("flex flex-col space-y-2 text-center sm:text-left", className),
	...props
});
AlertDialogHeader.displayName = "AlertDialogHeader";
var AlertDialogFooter = ({ className, ...props }) => /* @__PURE__ */ import_jsx_runtime.jsx("div", {
	className: cn("flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2", className),
	...props
});
AlertDialogFooter.displayName = "AlertDialogFooter";
var AlertDialogTitle = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ import_jsx_runtime.jsx(AlertDialogTitle$1, {
	ref,
	className: cn("text-lg font-semibold", className),
	...props
}));
AlertDialogTitle.displayName = AlertDialogTitle$1.displayName;
var AlertDialogDescription = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ import_jsx_runtime.jsx(AlertDialogDescription$1, {
	ref,
	className: cn("text-sm text-muted-foreground", className),
	...props
}));
AlertDialogDescription.displayName = AlertDialogDescription$1.displayName;
var AlertDialogAction = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ import_jsx_runtime.jsx(AlertDialogAction$1, {
	ref,
	className: cn(buttonVariants(), className),
	...props
}));
AlertDialogAction.displayName = AlertDialogAction$1.displayName;
var AlertDialogCancel = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ import_jsx_runtime.jsx(AlertDialogCancel$1, {
	ref,
	className: cn(buttonVariants({ variant: "outline" }), "mt-2 sm:mt-0", className),
	...props
}));
AlertDialogCancel.displayName = AlertDialogCancel$1.displayName;
// src/lib/gasResultKeys.ts
var GAS_RESULT_GROUPS = [
	{
		id: "retried",
		label: "আবার চেষ্টায় গ্যাস এসেছে"
	},
	{
		id: "success",
		label: "গ্যাস এসেছে (সব)"
	},
	{
		id: "enough",
		label: "আগেই গ্যাস আছে বা আনা হয়েছে"
	},
	{
		id: "nogas",
		label: "GoodDollar গ্যাস দেয়নি (ওয়ালেট খালি)"
	},
	{
		id: "blocked",
		label: "কয়েন তোলার ৩ দিন হয়নি — পরে আবার দিন"
	},
	{
		id: "failed",
		label: "ব্যর্থ"
	}
];
/**
* Why GoodDollar sent nothing: 'enough' only when the wallet holds some coin; an empty
* wallet is 'nogas'. Older rows carry the already-funded marker with a zero balance after the request.
*/
function gasNoSendKind(row) {
	if (row.status !== "failed") return null;
	const note = row.error_message ?? "";
	if (note.startsWith("NO_GAS_SENT:")) return "nogas";
	if (!note.startsWith("ENOUGH_GAS:")) return null;
	return /after=0\)/.test(note) ? "nogas" : "enough";
}
/** GoodDollar blocks a wallet for 3 days after it sends its coin out: skipped before asking, or refused by GoodDollar itself. */
function isGasBlocked(row) {
	if (row.status !== "failed") return false;
	const note = row.error_message ?? "";
	return note.startsWith("RECENT_SEND:") || note.startsWith("faucet abuse");
}
/** The latest time a blocked wallet of the list may ask again, when the rows record one. */
function gasBlockedUntil(rows) {
	let latest = 0;
	for (const row of rows) {
		if (!isGasBlocked(row)) continue;
		const at = Date.parse(/until=([0-9T:.Z-]+)\)/.exec(row.error_message ?? "")?.[1] ?? "");
		if (Number.isFinite(at) && at > latest) latest = at;
	}
	return latest ? new Date(latest) : null;
}
/** Addresses of one result list. "retried" is the part of "success" that needed a second request. */
function gasGroupAddresses(rows, group) {
	return rows.filter((row) => {
		const kind = gasNoSendKind(row);
		const enough = kind === "enough";
		if (group === "success") return row.status === "success";
		if (group === "retried") return row.status === "success" && row.retried === true;
		const nogas = kind === "nogas";
		if (group === "enough") return enough;
		if (group === "nogas") return nogas;
		const blocked = isGasBlocked(row);
		if (group === "blocked") return blocked;
		return row.status === "failed" && !enough && !nogas && !blocked;
	}).map((row) => row.wallet_address);
}
/** Keys for the given addresses, in list order; addresses whose key this browser has not seen are counted. */
function keysForAddresses(addresses, keyByAddress) {
	const keys = [];
	let missing = 0;
	for (const address of addresses) {
		const key = keyByAddress.get(address.toLowerCase());
		if (key) keys.push(key);
		else missing++;
	}
	return {
		keys,
		missing
	};
}
var remembered = /* @__PURE__ */ new Map();
var rememberedGasKeys = remembered;
function rememberGasKey(address, key) {
	remembered.set(address.toLowerCase(), key);
}
/** Reads a pasted key list in small slices so thousands of keys never freeze the page. */
async function rememberGasKeys(text) {
	let added = 0, index = 0;
	for (const raw of text.split(/[\s,;]+/)) {
		if (!/^(0x)?[a-fA-F0-9]{64}$/.test(raw)) continue;
		if (++index % 200 === 0) await new Promise((resolve) => setTimeout(resolve, 0));
		const key = raw.startsWith("0x") ? raw : "0x" + raw;
		try {
			rememberGasKey(new Wallet(key).address, key);
			added++;
		} catch {}
	}
	return added;
}
// src/components/GasResultLists.tsx
var bn = (value) => value.toLocaleString("bn-BD");
async function copyText(text) {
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
		const done = document.execCommand("copy");
		box.remove();
		return done;
	}
}
/** Separate, copyable wallet lists of one gas batch, so a list can be pasted into ETH collection. */
function GasResultLists({ wallets }) {
	const [needKeys, setNeedKeys] = import_react.useState(null);
	const [pasted, setPasted] = import_react.useState("");
	const [reading, setReading] = import_react.useState(false);
	const [, setVersion] = import_react.useState(0);
	const groups = import_react.useMemo(() => GAS_RESULT_GROUPS.map((group) => ({
		...group,
		addresses: gasGroupAddresses(wallets, group.id)
	})).filter((group) => group.addresses.length > 0), [wallets]);
	const blockedUntil = import_react.useMemo(() => gasBlockedUntil(wallets), [wallets]);
	if (!groups.length) return null;
	const copyAddresses = async (addresses) => {
		if (await copyText(addresses.join("\n"))) toast.success(`${bn(addresses.length)}টি ঠিকানা কপি হয়েছে`);
		else toast.error("কপি করা যায়নি");
	};
	const copyKeys = async (group, addresses) => {
		const { keys, missing } = keysForAddresses(addresses, rememberedGasKeys);
		if (!keys.length) {
			setNeedKeys(group);
			return;
		}
		if (!await copyText(keys.join("\n"))) {
			toast.error("কপি করা যায়নি");
			return;
		}
		if (missing) {
			setNeedKeys(group);
			toast.warning(`${bn(keys.length)}টি কী কপি হয়েছে; ${bn(missing)}টির কী পাওয়া যায়নি`);
		} else {
			setNeedKeys(null);
			toast.success(`${bn(keys.length)}টি কী কপি হয়েছে — ETH সংগ্রহে পেস্ট করুন`);
		}
	};
	const readPasted = async () => {
		setReading(true);
		try {
			const added = await rememberGasKeys(pasted);
			setPasted("");
			setVersion((v) => v + 1);
			if (added) toast.success(`${bn(added)}টি কী পড়া হয়েছে — এখন "কী কপি" চাপুন`);
			else toast.error("কোনো সঠিক কী পাওয়া যায়নি");
		} finally {
			setReading(false);
		}
	};
	return /* @__PURE__ */ import_jsx_runtime.jsxs("section", {
		"aria-label": "আলাদা ওয়ালেট তালিকা",
		className: "space-y-3 border-t border-border/60 pt-3",
		children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h3", {
			className: "text-sm font-semibold",
			children: "আলাদা তালিকা কপি করুন"
		}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
			className: "text-[11px] text-muted-foreground",
			children: "যে তালিকা দরকার তার কী কপি করে “ETH সংগ্রহ”-এ পেস্ট করুন।"
		})] }), /* @__PURE__ */ import_jsx_runtime.jsx("ul", {
			className: "space-y-2",
			children: groups.map((group) => {
				const known = keysForAddresses(group.addresses, rememberedGasKeys).keys.length;
				return /* @__PURE__ */ import_jsx_runtime.jsxs("li", {
					className: "rounded-lg bg-muted/30 p-2 space-y-2",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 text-xs",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "min-w-0 font-medium",
								children: group.label
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
								className: "font-semibold",
								children: [bn(group.addresses.length), "টি"]
							})]
						}),
						group.id === "blocked" && /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
							className: "text-[11px] text-muted-foreground",
							children: [
								"এগুলোর জন্য GoodDollar-এর কাছে গ্যাস চাওয়া হয়নি বা GoodDollar ফিরিয়ে দিয়েছে। কয়েন তোলার ৩ দিন পর আবার দিন",
								blockedUntil ? ` — ${blockedUntil.toLocaleString("bn-BD", {
									day: "numeric",
									month: "long",
									hour: "numeric",
									minute: "2-digit"
								})}-এর পরে` : "",
								"।"
							]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex flex-wrap gap-2",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
								size: "sm",
								variant: "outline",
								onClick: () => void copyAddresses(group.addresses),
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(Copy, { className: "w-3.5 h-3.5 mr-1" }), "ঠিকানা কপি"]
							}), /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
								size: "sm",
								onClick: () => void copyKeys(group.id, group.addresses),
								children: [
									/* @__PURE__ */ import_jsx_runtime.jsx(KeyRound, { className: "w-3.5 h-3.5 mr-1" }),
									"কী কপি",
									known ? ` (${bn(known)})` : ""
								]
							})]
						}),
						needKeys === group.id && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "space-y-2",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "text-[11px] text-muted-foreground",
									children: "এই তালিকার সব কী এই পেজে এখন নেই। আপনার পুরো কী তালিকা একবার নিচে পেস্ট করুন — এখান থেকে শুধু এই তালিকার কীগুলো বেছে নেওয়া হবে। কী কোথাও জমা হয় না, পেজ বন্ধ করলে মুছে যায়।"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx(Textarea, {
									"aria-label": "পুরো কী তালিকা",
									className: "min-h-24 font-mono text-xs",
									spellCheck: false,
									autoComplete: "off",
									value: pasted,
									onChange: (event) => setPasted(event.target.value),
									placeholder: "প্রতি লাইনে একটি কী"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
									size: "sm",
									variant: "secondary",
									disabled: reading || !pasted.trim(),
									onClick: () => void readPasted(),
									children: [reading && /* @__PURE__ */ import_jsx_runtime.jsx(LoaderCircle, { className: "w-3.5 h-3.5 mr-1 animate-spin" }), "কী মিলিয়ে নিন"]
								})
							]
						})
					]
				}, group.id);
			})
		})]
	});
}
export { rememberedGasKeys as a, AlertDialogCancel as c, AlertDialogFooter as d, AlertDialogHeader as f, KeyRound as h, rememberGasKey as i, AlertDialogContent as l, AlertDialogTrigger as m, gasNoSendKind as n, AlertDialog as o, AlertDialogTitle as p, isGasBlocked as r, AlertDialogAction as s, GasResultLists as t, AlertDialogDescription as u };
