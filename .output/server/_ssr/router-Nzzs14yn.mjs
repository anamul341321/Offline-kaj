import { n as __exportAll, r as __toESM } from "../_runtime.mjs";
import processModule from "node:process";
import { t as __exportAll$1 } from "./rolldown-runtime-D3KUYPsf.mjs";
import { t as QueryClient } from "../_libs/tanstack__query-core.mjs";
import { r as QueryClientProvider } from "../_libs/tanstack__react-query.mjs";
import { C as useRouter, Jt as redirect, S as useNavigate$1, _ as lazyRouteComponent, b as Link$1, d as Scripts, f as HeadContent, g as Outlet, h as createRouter, p as useLocation$1, v as createFileRoute, x as Navigate$1, y as createRootRouteWithContext } from "../_libs/@tanstack/react-router+[...].mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { t as z } from "../_libs/next-themes.mjs";
import { t as Toaster$2 } from "../_libs/sonner.mjs";
import { c as initializeApp, o as getApp, s as getApps } from "../_libs/@firebase/app+[...].mjs";
import { U as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { n as clsx, t as cva } from "../_libs/class-variance-authority+clsx.mjs";
import { n as X, r as Wrench } from "../_libs/lucide-react.mjs";
import { a as ToastProvider$1, i as ToastDescription$1, n as ToastAction$1, o as ToastTitle$1, r as ToastClose$1, s as ToastViewport$1, t as Toast$1 } from "../_libs/radix-ui__react-toast.mjs";
import { t as twMerge } from "../_libs/tailwind-merge.mjs";
import "../_libs/firebase.mjs";
import { i as onAuthStateChanged, o as signOut, r as getAuth, t as GoogleAuthProvider } from "../_libs/firebase__auth+unenv.mjs";
import { t as supabase } from "./client-COzBNuSK.mjs";
import { n as TooltipProvider$1, t as TooltipContent$1 } from "../_libs/radix-ui__react-tooltip.mjs";
import { a as array, c as email, d as object, f as string, i as _enum, l as literal, n as createTanStackMcpHandler, o as boolean, p as uuid, r as createTanStackOAuthProtectedResourceMetadataHandler, s as discriminatedUnion, u as number } from "../_libs/@lovable.dev/mcp-js+[...].mjs";
import { d as createBaseEthJob, f as getBaseEthStatus, g as uploadBaseEthChunk, h as stopBaseEthJob, m as startBaseEthJob } from "./local-worker.server-BGXLhNzE.mjs";
import { a as query, c as updateDoc, d as Ye, f as collection, i as limit, l as where, m as serverTimestamp, n as getDocFromServer, o as setDoc, p as getFirestore, r as getDocs, s as startAfter, t as getDoc, u as writeBatch } from "../_libs/@firebase/firestore+[...].mjs";
import { _ as stopGdCollectJob, b as uploadGdCollectKeys, c as createGdCollectJob, d as getLatestCeloSweep, g as stopCeloSweep, h as stopCeloBatchJob, l as getCeloBatchStatus, m as startGdCollectJob, p as quoteCeloBatchJob, s as checkCeloBalances, u as getGdCollectStatus, v as submitCeloBatchJob, y as submitCeloSweep } from "./worker.server-CGYrjGA5.mjs";
import { a as deleteDailyWallet, c as listDailyWallets, d as triggerDailyGroupNow, f as updateDailyGroup, i as deleteDailyGroup, l as retryDailyRunGas, n as assignDailyWalletsGroup, o as getDailyGroupDetail, r as createDailyGroup, s as getDailyStatus, t as addDailyWallets, u as toggleDailyWallet } from "./worker.server-mVbJ4vpc.mjs";
import { a as resumeGasJob, i as getWebshareConfig, n as createGasJob, r as getOwnerGasJob, t as cancelOwnerGasJob } from "./worker.server-wAocBhPR.mjs";
import { n as encryptOwnerSecret, t as decryptOwnerSecret } from "./crypto.server-DXZ4QDP4.mjs";
import { i as submitClaimChunk, n as getClaimJobStatus, r as inspectWallets } from "./worker.server-CfRks8If.mjs";
import { t as createClient } from "../_libs/supabase__supabase-js.mjs";
// node_modules/.nitro/vite/services/ssr/assets/router-Nzzs14yn.js
var router_Nzzs14yn_exports = /* @__PURE__ */ __exportAll({ t: () => router_exports });
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var Toaster$1 = ({ ...props }) => {
	const { theme = "system" } = z();
	return /* @__PURE__ */ import_jsx_runtime.jsx(Toaster$2, {
		theme,
		className: "toaster group",
		toastOptions: { classNames: {
			toast: "group toast group-[.toaster]:bg-background group-[.toaster]:text-foreground group-[.toaster]:border-border group-[.toaster]:shadow-lg",
			description: "group-[.toast]:text-muted-foreground",
			actionButton: "group-[.toast]:bg-primary group-[.toast]:text-primary-foreground",
			cancelButton: "group-[.toast]:bg-muted group-[.toast]:text-muted-foreground"
		} },
		...props
	});
};
var TOAST_LIMIT = 1;
var TOAST_REMOVE_DELAY = 1e6;
var count = 0;
function genId() {
	count = (count + 1) % Number.MAX_SAFE_INTEGER;
	return count.toString();
}
var toastTimeouts = /* @__PURE__ */ new Map();
var addToRemoveQueue = (toastId) => {
	if (toastTimeouts.has(toastId)) return;
	const timeout = setTimeout(() => {
		toastTimeouts.delete(toastId);
		dispatch({
			type: "REMOVE_TOAST",
			toastId
		});
	}, TOAST_REMOVE_DELAY);
	toastTimeouts.set(toastId, timeout);
};
var reducer = (state, action) => {
	switch (action.type) {
		case "ADD_TOAST": return {
			...state,
			toasts: [action.toast, ...state.toasts].slice(0, TOAST_LIMIT)
		};
		case "UPDATE_TOAST": return {
			...state,
			toasts: state.toasts.map((t) => t.id === action.toast.id ? {
				...t,
				...action.toast
			} : t)
		};
		case "DISMISS_TOAST": {
			const { toastId } = action;
			if (toastId) addToRemoveQueue(toastId);
			else state.toasts.forEach((toast) => {
				addToRemoveQueue(toast.id);
			});
			return {
				...state,
				toasts: state.toasts.map((t) => t.id === toastId || toastId === void 0 ? {
					...t,
					open: false
				} : t)
			};
		}
		case "REMOVE_TOAST":
			if (action.toastId === void 0) return {
				...state,
				toasts: []
			};
			return {
				...state,
				toasts: state.toasts.filter((t) => t.id !== action.toastId)
			};
	}
};
var listeners = [];
var memoryState = { toasts: [] };
function dispatch(action) {
	memoryState = reducer(memoryState, action);
	listeners.forEach((listener) => {
		listener(memoryState);
	});
}
function toast({ ...props }) {
	const id = genId();
	const update = (props) => dispatch({
		type: "UPDATE_TOAST",
		toast: {
			...props,
			id
		}
	});
	const dismiss = () => dispatch({
		type: "DISMISS_TOAST",
		toastId: id
	});
	dispatch({
		type: "ADD_TOAST",
		toast: {
			...props,
			id,
			open: true,
			onOpenChange: (open) => {
				if (!open) dismiss();
			}
		}
	});
	return {
		id,
		dismiss,
		update
	};
}
function useToast() {
	const [state, setState] = import_react.useState(memoryState);
	import_react.useEffect(() => {
		listeners.push(setState);
		return () => {
			const index = listeners.indexOf(setState);
			if (index > -1) listeners.splice(index, 1);
		};
	}, [state]);
	return {
		...state,
		toast,
		dismiss: (toastId) => dispatch({
			type: "DISMISS_TOAST",
			toastId
		})
	};
}
function cn(...inputs) {
	return twMerge(clsx(inputs));
}
var ToastProvider = ToastProvider$1;
var ToastViewport = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ import_jsx_runtime.jsx(ToastViewport$1, {
	ref,
	className: cn("fixed top-0 z-[100] flex max-h-screen w-full flex-col-reverse p-4 sm:bottom-0 sm:right-0 sm:top-auto sm:flex-col md:max-w-[420px]", className),
	...props
}));
ToastViewport.displayName = ToastViewport$1.displayName;
var toastVariants = cva("group pointer-events-auto relative flex w-full items-center justify-between space-x-4 overflow-hidden rounded-md border p-6 pr-8 shadow-lg transition-all data-[swipe=cancel]:translate-x-0 data-[swipe=end]:translate-x-[var(--radix-toast-swipe-end-x)] data-[swipe=move]:translate-x-[var(--radix-toast-swipe-move-x)] data-[swipe=move]:transition-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[swipe=end]:animate-out data-[state=closed]:fade-out-80 data-[state=closed]:slide-out-to-right-full data-[state=open]:slide-in-from-top-full data-[state=open]:sm:slide-in-from-bottom-full", {
	variants: { variant: {
		default: "border bg-background text-foreground",
		destructive: "destructive group border-destructive bg-destructive text-destructive-foreground"
	} },
	defaultVariants: { variant: "default" }
});
var Toast = import_react.forwardRef(({ className, variant, ...props }, ref) => {
	return /* @__PURE__ */ import_jsx_runtime.jsx(Toast$1, {
		ref,
		className: cn(toastVariants({ variant }), className),
		...props
	});
});
Toast.displayName = Toast$1.displayName;
var ToastAction = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ import_jsx_runtime.jsx(ToastAction$1, {
	ref,
	className: cn("inline-flex h-8 shrink-0 items-center justify-center rounded-md border bg-transparent px-3 text-sm font-medium ring-offset-background transition-colors group-[.destructive]:border-muted/40 hover:bg-secondary group-[.destructive]:hover:border-destructive/30 group-[.destructive]:hover:bg-destructive group-[.destructive]:hover:text-destructive-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 group-[.destructive]:focus:ring-destructive disabled:pointer-events-none disabled:opacity-50", className),
	...props
}));
ToastAction.displayName = ToastAction$1.displayName;
var ToastClose = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ import_jsx_runtime.jsx(ToastClose$1, {
	ref,
	className: cn("absolute right-2 top-2 rounded-md p-1 text-foreground/50 opacity-0 transition-opacity group-hover:opacity-100 group-[.destructive]:text-red-300 hover:text-foreground group-[.destructive]:hover:text-red-50 focus:opacity-100 focus:outline-none focus:ring-2 group-[.destructive]:focus:ring-red-400 group-[.destructive]:focus:ring-offset-red-600", className),
	"toast-close": "",
	...props,
	children: /* @__PURE__ */ import_jsx_runtime.jsx(X, { className: "h-4 w-4" })
}));
ToastClose.displayName = ToastClose$1.displayName;
var ToastTitle = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ import_jsx_runtime.jsx(ToastTitle$1, {
	ref,
	className: cn("text-sm font-semibold", className),
	...props
}));
ToastTitle.displayName = ToastTitle$1.displayName;
var ToastDescription = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ import_jsx_runtime.jsx(ToastDescription$1, {
	ref,
	className: cn("text-sm opacity-90", className),
	...props
}));
ToastDescription.displayName = ToastDescription$1.displayName;
function Toaster() {
	const { toasts } = useToast();
	return /* @__PURE__ */ import_jsx_runtime.jsxs(ToastProvider, { children: [toasts.map(function({ id, title, description, action, ...props }) {
		return /* @__PURE__ */ import_jsx_runtime.jsxs(Toast, {
			...props,
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "grid gap-1",
					children: [title && /* @__PURE__ */ import_jsx_runtime.jsx(ToastTitle, { children: title }), description && /* @__PURE__ */ import_jsx_runtime.jsx(ToastDescription, { children: description })]
				}),
				action,
				/* @__PURE__ */ import_jsx_runtime.jsx(ToastClose, {})
			]
		}, id);
	}), /* @__PURE__ */ import_jsx_runtime.jsx(ToastViewport, {})] });
}
var TooltipProvider = TooltipProvider$1;
var TooltipContent = import_react.forwardRef(({ className, sideOffset = 4, ...props }, ref) => /* @__PURE__ */ import_jsx_runtime.jsx(TooltipContent$1, {
	ref,
	sideOffset,
	className: cn("z-50 overflow-hidden rounded-md border bg-popover px-3 py-1.5 text-sm text-popover-foreground shadow-md animate-in fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2", className),
	...props
}));
TooltipContent.displayName = TooltipContent$1.displayName;
var firebase_applet_config_default = {
	projectId: "gen-lang-client-0467393018",
	appId: "1:1050150491120:web:b6334ae6afa58c48834335",
	apiKey: "AIzaSyDhY9auXwIjYnE_Pkhk0OZOyGNptDzSK_o",
	authDomain: "gen-lang-client-0467393018.firebaseapp.com",
	firestoreDatabaseId: "ai-studio-gaslessgoodiesfc-ee9a5886-6b9b-4712-84bb-1154ffb1e232",
	storageBucket: "gen-lang-client-0467393018.firebasestorage.app",
	messagingSenderId: "1050150491120",
	measurementId: "",
	oAuthClientId: "1050150491120-487dnbqgppmq2f09m0h90eg6utplab00.apps.googleusercontent.com",
	recaptchaSiteKey: ""
};
var app = getApps().length > 0 ? getApp() : initializeApp(firebase_applet_config_default);
var db = getFirestore(app, firebase_applet_config_default.firestoreDatabaseId);
var auth = getAuth(app);
new GoogleAuthProvider().setCustomParameters({ prompt: "select_account" });
var OperationType = /* @__PURE__ */ function(OperationType) {
	OperationType["CREATE"] = "create";
	OperationType["UPDATE"] = "update";
	OperationType["DELETE"] = "delete";
	OperationType["LIST"] = "list";
	OperationType["GET"] = "get";
	OperationType["WRITE"] = "write";
	return OperationType;
}({});
function handleFirestoreError(error, operationType, path) {
	const errInfo = {
		error: error instanceof Error ? error.message : String(error),
		authInfo: {
			userId: auth.currentUser?.uid,
			email: auth.currentUser?.email,
			emailVerified: auth.currentUser?.emailVerified,
			isAnonymous: auth.currentUser?.isAnonymous,
			tenantId: auth.currentUser?.tenantId,
			providerInfo: auth.currentUser?.providerData?.map((provider) => ({
				providerId: provider.providerId,
				email: provider.email
			})) || []
		},
		operationType,
		path
	};
	console.error("Firestore Error: ", JSON.stringify(errInfo));
	throw new Error(JSON.stringify(errInfo));
}
var connectionChecked = false;
async function testConnection() {
	if (typeof window === "undefined" || connectionChecked) return;
	connectionChecked = true;
	try {
		await getDocFromServer(Ye(db, "test", "connection"));
	} catch (error) {
		if (error instanceof Error && error.message.includes("the client is offline")) console.error("Please check your Firebase configuration.");
	}
}
async function fetchPublicSettings() {
	try {
		const snap = await getDoc(Ye(db, "settings", "public"));
		if (!snap.exists()) return {
			all_tools_enabled: true,
			notice_message: ""
		};
		const data = snap.data();
		return {
			all_tools_enabled: typeof data.all_tools_enabled === "boolean" ? data.all_tools_enabled : true,
			notice_message: typeof data.notice_message === "string" ? data.notice_message.trim() : ""
		};
	} catch (error) {
		console.warn("Could not load public settings:", error instanceof Error ? error.message : error);
		return {
			all_tools_enabled: true,
			notice_message: ""
		};
	}
}
async function ensureUserProfile(fbUser) {
	`${fbUser.uid}`;
	try {
		const ref = Ye(db, "profiles", fbUser.uid);
		const snap = await getDoc(ref);
		if (snap.exists()) {
			const data = snap.data();
			return {
				id: fbUser.uid,
				display_name: typeof data.display_name === "string" ? data.display_name : null,
				email: typeof data.email === "string" ? data.email : fbUser.email,
				avatar_url: typeof data.avatar_url === "string" ? data.avatar_url : fbUser.photoURL,
				wallet_address: typeof data.wallet_address === "string" ? data.wallet_address : null,
				auth_method: typeof data.auth_method === "string" ? data.auth_method : "email"
			};
		}
		const displayName = fbUser.displayName?.slice(0, 120) || null;
		const email = fbUser.email?.slice(0, 254) || null;
		const avatarUrl = fbUser.photoURL?.slice(0, 500) || null;
		await setDoc(ref, {
			ownerId: fbUser.uid,
			display_name: displayName,
			email,
			avatar_url: avatarUrl,
			wallet_address: null,
			auth_method: "email",
			createdAt: serverTimestamp(),
			updatedAt: serverTimestamp()
		});
		return {
			id: fbUser.uid,
			display_name: displayName,
			email,
			avatar_url: avatarUrl,
			wallet_address: null,
			auth_method: "email"
		};
	} catch (error) {
		console.warn("Profile sync skipped:", error instanceof Error ? error.message : error);
		return {
			id: fbUser.uid,
			display_name: fbUser.displayName ?? null,
			email: fbUser.email ?? null,
			avatar_url: fbUser.photoURL ?? null,
			wallet_address: null,
			auth_method: "email"
		};
	}
}
async function loadUserProfile(uid) {
	const path = `profiles/${uid}`;
	try {
		const snap = await getDoc(Ye(db, "profiles", uid));
		if (!snap.exists()) return null;
		const data = snap.data();
		return {
			id: uid,
			display_name: typeof data.display_name === "string" ? data.display_name : null,
			email: typeof data.email === "string" ? data.email : null,
			avatar_url: typeof data.avatar_url === "string" ? data.avatar_url : null,
			wallet_address: typeof data.wallet_address === "string" ? data.wallet_address : null,
			auth_method: typeof data.auth_method === "string" ? data.auth_method : "email"
		};
	} catch (error) {
		handleFirestoreError(error, OperationType.GET, path);
	}
}
async function listMyClaimBatches(uid) {
	const path = "gd_claim_batches";
	try {
		const q = query(collection(db, path), where("ownerId", "==", uid), limit(50));
		return (await getDocs(q)).docs.map((d) => {
			const data = d.data();
			const createdAt = typeof data.createdAt?.toDate === "function" ? data.createdAt.toDate().toISOString() : (/* @__PURE__ */ new Date()).toISOString();
			return {
				id: d.id,
				batch_name: typeof data.batch_name === "string" ? data.batch_name : d.id,
				total: typeof data.total === "number" ? data.total : 0,
				done: typeof data.done === "number" ? data.done : 0,
				failed: typeof data.failed === "number" ? data.failed : 0,
				needs_gas: typeof data.needs_gas === "number" ? data.needs_gas : 0,
				status: typeof data.status === "string" ? data.status : "pending",
				created_at: createdAt,
				finished_at: null,
				failed_with_keys: typeof data.failed_with_keys === "number" ? data.failed_with_keys : 0
			};
		});
	} catch (error) {
		handleFirestoreError(error, OperationType.LIST, path);
	}
}
async function saveClaimBatchToFirestore(input) {
	try {
		await setDoc(Ye(db, "gd_claim_batches", input.batchId), {
			ownerId: input.ownerId,
			batch_name: (input.batchName.trim() || `Claim ${input.batchId.slice(0, 8)}`).slice(0, 120),
			network: input.network,
			status: "pending",
			total: Math.max(0, Math.round(input.total)),
			done: 0,
			failed: 0,
			needs_gas: 0,
			failed_with_keys: 0,
			createdAt: serverTimestamp(),
			updatedAt: serverTimestamp()
		});
	} catch (error) {
		console.warn("Claim batch save skipped:", error instanceof Error ? error.message : error);
	}
}
async function syncClaimBatchToFirestore(input) {
	try {
		await updateDoc(Ye(db, "gd_claim_batches", input.batchId), {
			batch_name: input.batchName.slice(0, 120),
			status: input.status,
			done: Math.max(0, Math.round(input.done)),
			failed: Math.max(0, Math.round(input.failed)),
			needs_gas: Math.max(0, Math.round(input.needsGas)),
			failed_with_keys: Math.max(0, Math.round(input.failedWithKeys)),
			updatedAt: serverTimestamp()
		});
	} catch (error) {
		console.warn("Claim batch sync skipped:", error instanceof Error ? error.message : error);
	}
}
function walletDocId(addr) {
	return addr.toLowerCase().replace(/[^a-z0-9]/g, "");
}
async function saveGasLoadJobToFirestore(input) {
	const jobPath = `gas_load_jobs/${input.jobId}`;
	try {
		await setDoc(Ye(db, "gas_load_jobs", input.jobId), {
			ownerId: input.ownerId,
			batch_name: input.batchName.slice(0, 80),
			network: input.network,
			status: "pending",
			total: input.wallets.length,
			done: 0,
			failed: 0,
			delay_ms: Math.max(0, Math.min(15e3, Math.round(input.delayMs))),
			createdAt: serverTimestamp(),
			updatedAt: serverTimestamp()
		});
		const CHUNK = 500;
		const CONCURRENCY = 4;
		const batches = [];
		for (let i = 0; i < input.wallets.length; i += CHUNK) {
			const batch = writeBatch(db);
			for (const addr of input.wallets.slice(i, i + CHUNK)) {
				const lower = addr.toLowerCase();
				const wRef = Ye(db, "gas_load_jobs", input.jobId, "wallets", walletDocId(lower));
				const enc = input.encryptedKeys[lower] ?? null;
				batch.set(wRef, {
					ownerId: input.ownerId,
					jobId: input.jobId,
					wallet_address: addr,
					status: "pending",
					tx_hash: null,
					error_message: null,
					retried: false,
					encrypted_key: enc,
					createdAt: serverTimestamp(),
					updatedAt: serverTimestamp()
				});
			}
			batches.push(batch);
		}
		for (let i = 0; i < batches.length; i += CONCURRENCY) await Promise.all(batches.slice(i, i + CONCURRENCY).map((b) => b.commit()));
	} catch (error) {
		handleFirestoreError(error, OperationType.WRITE, jobPath);
	}
}
async function syncGasLoadJobProgress(input) {
	`${input.jobId}`;
	try {
		await updateDoc(Ye(db, "gas_load_jobs", input.jobId), {
			status: input.status,
			done: Math.max(0, Math.round(input.done)),
			failed: Math.max(0, Math.round(input.failed)),
			updatedAt: serverTimestamp()
		});
		const CHUNK = 500;
		const CONCURRENCY = 4;
		const batches = [];
		for (let i = 0; i < input.wallets.length; i += CHUNK) {
			const batch = writeBatch(db);
			for (const w of input.wallets.slice(i, i + CHUNK)) {
				const wRef = Ye(db, "gas_load_jobs", input.jobId, "wallets", walletDocId(w.wallet_address));
				const patch = {
					status: w.status,
					tx_hash: w.tx_hash ? w.tx_hash.slice(0, 120) : null,
					error_message: w.error_message ? w.error_message.slice(0, 1e3) : null,
					retried: Boolean(w.retried),
					updatedAt: serverTimestamp()
				};
				if (w.status === "success") patch.encrypted_key = null;
				batch.update(wRef, patch);
			}
			batches.push(batch);
		}
		for (let i = 0; i < batches.length; i += CONCURRENCY) await Promise.all(batches.slice(i, i + CONCURRENCY).map((b) => b.commit()));
	} catch (error) {
		console.warn("Firestore sync failed:", error instanceof Error ? error.message : error);
	}
}
async function listMyGasLoadJobs(uid) {
	const path = "gas_load_jobs";
	try {
		const q = query(collection(db, path), where("ownerId", "==", uid), limit(100));
		return (await getDocs(q)).docs.map((d) => {
			const data = d.data();
			const createdMs = typeof data.createdAt?.toMillis === "function" ? data.createdAt.toMillis() : Date.now();
			const updatedMs = typeof data.updatedAt?.toMillis === "function" ? data.updatedAt.toMillis() : createdMs;
			const status = data.status === "pending" || data.status === "running" || data.status === "completed" ? data.status : "completed";
			const network = data.network === "xdc" || data.network === "fuse" || data.network === "base" ? data.network : "celo";
			return {
				id: d.id,
				batch_name: typeof data.batch_name === "string" ? data.batch_name : d.id,
				network,
				status,
				total: typeof data.total === "number" ? data.total : 0,
				done: typeof data.done === "number" ? data.done : 0,
				failed: typeof data.failed === "number" ? data.failed : 0,
				delay_ms: typeof data.delay_ms === "number" ? data.delay_ms : 3e3,
				created_at: new Date(createdMs).toISOString(),
				finished_at: status === "completed" ? new Date(updatedMs).toISOString() : null,
				duration_seconds: status === "completed" ? Math.max(0, Math.round((updatedMs - createdMs) / 1e3)) : null
			};
		}).sort((a, b) => b.created_at.localeCompare(a.created_at));
	} catch (error) {
		handleFirestoreError(error, OperationType.LIST, path);
	}
}
async function loadGasLoadJobFromFirestore(uid, jobId) {
	const path = `gas_load_jobs/${jobId}`;
	try {
		const jobSnap = await getDoc(Ye(db, "gas_load_jobs", jobId));
		if (!jobSnap.exists()) return {
			job: null,
			wallets: []
		};
		const data = jobSnap.data();
		if (data.ownerId !== uid) return {
			job: null,
			wallets: []
		};
		const createdMs = typeof data.createdAt?.toMillis === "function" ? data.createdAt.toMillis() : Date.now();
		const updatedMs = typeof data.updatedAt?.toMillis === "function" ? data.updatedAt.toMillis() : createdMs;
		const status = data.status === "pending" || data.status === "running" || data.status === "completed" ? data.status : "completed";
		const network = data.network === "xdc" || data.network === "fuse" || data.network === "base" ? data.network : "celo";
		const wallets = [];
		const PAGE_SIZE = 1e3;
		let lastDoc = null;
		while (true) {
			const wQuery = lastDoc ? query(collection(db, "gas_load_jobs", jobId, "wallets"), where("ownerId", "==", uid), startAfter(lastDoc), limit(PAGE_SIZE)) : query(collection(db, "gas_load_jobs", jobId, "wallets"), where("ownerId", "==", uid), limit(PAGE_SIZE));
			const wSnap = await getDocs(wQuery);
			for (const wd of wSnap.docs) {
				const w = wd.data();
				wallets.push({
					wallet_address: typeof w.wallet_address === "string" ? w.wallet_address : "",
					status: w.status === "pending" || w.status === "processing" || w.status === "success" || w.status === "failed" ? w.status : "failed",
					tx_hash: typeof w.tx_hash === "string" ? w.tx_hash : null,
					error_message: typeof w.error_message === "string" ? w.error_message : null,
					processed_at: typeof w.updatedAt?.toDate === "function" ? w.updatedAt.toDate().toISOString() : null,
					retried: Boolean(w.retried),
					encrypted_key: typeof w.encrypted_key === "string" ? w.encrypted_key : null
				});
			}
			if (wSnap.docs.length < PAGE_SIZE) break;
			lastDoc = wSnap.docs[wSnap.docs.length - 1];
		}
		return {
			job: {
				id: jobSnap.id,
				batch_name: typeof data.batch_name === "string" ? data.batch_name : jobSnap.id,
				network,
				status,
				total: typeof data.total === "number" ? data.total : wallets.length,
				done: typeof data.done === "number" ? data.done : 0,
				failed: typeof data.failed === "number" ? data.failed : 0,
				delay_ms: typeof data.delay_ms === "number" ? data.delay_ms : 3e3,
				created_at: new Date(createdMs).toISOString(),
				finished_at: status === "completed" ? new Date(updatedMs).toISOString() : null,
				duration_seconds: status === "completed" ? Math.max(0, Math.round((updatedMs - createdMs) / 1e3)) : null
			},
			wallets
		};
	} catch (error) {
		handleFirestoreError(error, OperationType.GET, path);
	}
}
async function clearGasWalletKey(jobId, walletAddress) {
	const path = `gas_load_jobs/${jobId}/wallets/${walletDocId(walletAddress)}`;
	try {
		await updateDoc(Ye(db, "gas_load_jobs", jobId, "wallets", walletDocId(walletAddress)), {
			encrypted_key: null,
			updatedAt: serverTimestamp()
		});
	} catch (error) {
		handleFirestoreError(error, OperationType.UPDATE, path);
	}
}
var Ctx = import_react.createContext(void 0);
function AuthProvider({ children }) {
	const [user, setUser] = import_react.useState(null);
	const [session, setSession] = import_react.useState(null);
	const [profile, setProfile] = import_react.useState(null);
	const [loading, setLoading] = import_react.useState(true);
	const loadProfile = async (uid) => {
		try {
			const data = await loadUserProfile(uid);
			setProfile(data);
		} catch (e) {
			console.error("Failed to load profile", e);
		}
	};
	import_react.useEffect(() => {
		{
			testConnection();
			const unsub = onAuthStateChanged(auth, (fbUser) => {
				if (fbUser) {
					const mappedUser = {
						id: fbUser.uid,
						email: fbUser.email ?? void 0,
						user_metadata: {
							full_name: fbUser.displayName ?? void 0,
							avatar_url: fbUser.photoURL ?? void 0
						}
					};
					setUser(mappedUser);
					setSession(null);
					ensureUserProfile(fbUser).then((prof) => setProfile(prof)).catch((e) => console.error("Profile sync failed", e)).finally(() => setLoading(false));
				} else {
					setUser(null);
					setSession(null);
					setProfile(null);
					setLoading(false);
				}
			});
			return () => unsub();
		}
	}, []);
	const signOut$1 = async () => {
		await signOut(auth);
		setUser(null);
		setSession(null);
		setProfile(null);
	};
	const refreshProfile = async () => {
		if (user) await loadProfile(user.id);
	};
	return /* @__PURE__ */ import_jsx_runtime.jsx(Ctx.Provider, {
		value: {
			user,
			session,
			profile,
			loading,
			signOut: signOut$1,
			refreshProfile
		},
		children
	});
}
function useAuth() {
	const v = import_react.useContext(Ctx);
	if (!v) throw new Error("useAuth must be inside AuthProvider");
	return v;
}
/**
* Router-compat shim — bridges react-router-dom v6 call sites to
* @tanstack/react-router without hand-rewriting every component.
* This is the same load-bearing pattern used in Klar's dev-copy migration.
*/
function parseTo(to) {
	const [beforeHash, hashStr] = (to ?? "").split("#");
	const [pathname, searchStr] = beforeHash.split("?");
	return {
		pathname: pathname || ".",
		search: searchStr ? Object.fromEntries(new URLSearchParams(searchStr)) : void 0,
		hash: hashStr || void 0
	};
}
function useNavigate() {
	const tsNav = useNavigate$1();
	const router = useRouter();
	return import_react.useCallback((to, options) => {
		if (typeof to === "number") {
			router.history.go(to);
			return;
		}
		const { pathname, search, hash } = parseTo(to);
		tsNav({
			to: pathname,
			search,
			hash,
			state: options?.state,
			replace: options?.replace
		});
	}, [tsNav, router]);
}
function useLocation() {
	const loc = useLocation$1();
	return import_react.useMemo(() => ({
		pathname: loc.pathname,
		search: loc.searchStr ? `?${loc.searchStr}` : "",
		hash: loc.hash ?? "",
		state: loc.state ?? null,
		key: loc.pathname + (loc.searchStr ?? "")
	}), [
		loc.pathname,
		loc.searchStr,
		loc.hash,
		loc.state
	]);
}
function useSearchParams() {
	const loc = useLocation$1();
	const nav = useNavigate$1();
	const router = useRouter();
	return [import_react.useMemo(() => new URLSearchParams(loc.searchStr ?? ""), [loc.searchStr]), import_react.useCallback((init, opts) => {
		const live = router.state.location;
		const current = new URLSearchParams(live.searchStr ?? "");
		const next = typeof init === "function" ? init(current) : init instanceof URLSearchParams ? init : new URLSearchParams(init);
		const searchObj = {};
		next.forEach((v, k) => {
			searchObj[k] = v;
		});
		nav({
			to: live.pathname,
			search: searchObj,
			replace: opts?.replace
		});
	}, [nav, router])];
}
var Link = import_react.forwardRef(function Link({ to, replace, state, children, ...rest }, ref) {
	const { pathname, search, hash } = parseTo(to);
	return /* @__PURE__ */ import_jsx_runtime.jsx(Link$1, {
		ref,
		to: pathname,
		search,
		hash,
		replace,
		state,
		...rest ?? {},
		children
	});
});
function Navigate({ to, replace, state }) {
	const { pathname, search, hash } = parseTo(to);
	return /* @__PURE__ */ import_jsx_runtime.jsx(Navigate$1, {
		to: pathname,
		search,
		hash,
		state,
		replace
	});
}
/** Routes that stay reachable even when everything is switched off */
var ALWAYS_ALLOWED = [
	"/admin",
	"/auth",
	"/terms",
	"/privacy",
	"/about"
];
function MaintenanceGate({ children }) {
	const [enabled, setEnabled] = import_react.useState(null);
	const location = useLocation();
	import_react.useEffect(() => {
		let active = true;
		const load = async () => {
			{
				const settings = await fetchPublicSettings();
				if (!active) return;
				setEnabled(settings.all_tools_enabled);
				return;
			}
		};
		load();
		return () => {
			active = false;
		};
	}, []);
	const allowed = ALWAYS_ALLOWED.some((p) => location.pathname.startsWith(p));
	if (enabled === false && !allowed) return /* @__PURE__ */ import_jsx_runtime.jsx("div", {
		className: "min-h-screen flex items-center justify-center p-6 bg-background",
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "glass-card rounded-3xl p-8 max-w-sm w-full text-center space-y-4",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "h-14 w-14 mx-auto rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center",
					children: /* @__PURE__ */ import_jsx_runtime.jsx(Wrench, { className: "h-7 w-7 text-primary-foreground" })
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
					className: "text-xl font-bold text-foreground",
					children: "সাময়িকভাবে বন্ধ"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "text-sm text-muted-foreground",
					children: "রক্ষণাবেক্ষণের জন্য সব সার্ভিস কিছুক্ষণের জন্য বন্ধ রাখা হয়েছে। একটু পরে আবার চেষ্টা করুন।"
				})
			]
		})
	});
	return /* @__PURE__ */ import_jsx_runtime.jsx(import_jsx_runtime.Fragment, { children });
}
var NotFound = () => {
	const location = useLocation();
	import_react.useEffect(() => {
		console.error("404 Error: User attempted to access non-existent route:", location.pathname);
	}, [location.pathname]);
	return /* @__PURE__ */ import_jsx_runtime.jsx("div", {
		className: "flex min-h-screen items-center justify-center bg-muted",
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "text-center",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
					className: "mb-4 text-4xl font-bold",
					children: "404"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "mb-4 text-xl text-muted-foreground",
					children: "পাতাটি পাওয়া যায়নি"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("a", {
					href: "/",
					className: "text-primary underline hover:text-primary/90",
					children: "ড্যাশবোর্ডে ফিরুন"
				})
			]
		})
	});
};
function reportLovableError(error, context = {}) {
	if (typeof window === "undefined") return;
	window.__lovableEvents?.captureException?.(error, {
		source: "react_error_boundary",
		route: window.location.pathname,
		...context
	}, {
		mechanism: "react_error_boundary",
		handled: false,
		severity: "error"
	});
	const message = error instanceof Response ? `Response ${error.status}${error.url ? ` at ${error.url}` : ""}` : error instanceof Error ? error.message : String(error);
	const stack = error instanceof Error ? error.stack : void 0;
	window.__lovableReportRuntimeError?.({
		message,
		...stack !== void 0 && { stack },
		filename: window.location.pathname
	});
}
var styles_default = "/assets/styles-CEAStO6x.css";
var SITE_TITLE = "Celo Gas Sponsor by Good-App";
var SITE_DESCRIPTION = "Celo Gas Sponsor by Good-App — free Celo gas, batch loads, in-app savings & utilities.";
var Route$47 = createRootRouteWithContext()({
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1.0"
			},
			{ title: SITE_TITLE },
			{
				name: "description",
				content: SITE_DESCRIPTION
			},
			{
				name: "author",
				content: SITE_TITLE
			},
			{
				property: "og:type",
				content: "website"
			},
			{
				property: "og:title",
				content: SITE_TITLE
			},
			{
				property: "og:description",
				content: SITE_DESCRIPTION
			},
			{
				name: "twitter:card",
				content: "summary_large_image"
			},
			{
				name: "twitter:title",
				content: SITE_TITLE
			},
			{
				name: "twitter:description",
				content: SITE_DESCRIPTION
			}
		],
		links: [
			{
				rel: "stylesheet",
				href: styles_default
			},
			{
				rel: "preconnect",
				href: "https://fonts.googleapis.com"
			},
			{
				rel: "preconnect",
				href: "https://fonts.gstatic.com",
				crossOrigin: "anonymous"
			},
			{
				rel: "stylesheet",
				href: "https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Noto+Sans+Bengali:wght@400;500;600;700&display=swap"
			},
			{
				rel: "icon",
				href: "/favicon.ico"
			}
		]
	}),
	shellComponent: RootShell,
	component: RootComponent,
	notFoundComponent: NotFound,
	errorComponent: RootErrorComponent
});
function RootShell({ children }) {
	return /* @__PURE__ */ import_jsx_runtime.jsxs("html", {
		lang: "bn",
		suppressHydrationWarning: true,
		children: [/* @__PURE__ */ import_jsx_runtime.jsx("head", { children: /* @__PURE__ */ import_jsx_runtime.jsx(HeadContent, {}) }), /* @__PURE__ */ import_jsx_runtime.jsxs("body", { children: [children, /* @__PURE__ */ import_jsx_runtime.jsx(Scripts, {})] })]
	});
}
function RootComponent() {
	const { queryClient } = Route$47.useRouteContext();
	return /* @__PURE__ */ import_jsx_runtime.jsx(QueryClientProvider, {
		client: queryClient,
		children: /* @__PURE__ */ import_jsx_runtime.jsxs(TooltipProvider, { children: [
			/* @__PURE__ */ import_jsx_runtime.jsx(Toaster, {}),
			/* @__PURE__ */ import_jsx_runtime.jsx(Toaster$1, {}),
			/* @__PURE__ */ import_jsx_runtime.jsx(AuthProvider, { children: /* @__PURE__ */ import_jsx_runtime.jsx(MaintenanceGate, { children: /* @__PURE__ */ import_jsx_runtime.jsx(Outlet, {}) }) })
		] })
	});
}
function RootErrorComponent({ error, reset }) {
	const router = useRouter();
	console.error(error);
	import_react.useEffect(() => {
		reportLovableError(error, { boundary: "tanstack_root_error_component" });
	}, [error]);
	return /* @__PURE__ */ import_jsx_runtime.jsx("div", {
		className: "min-h-screen bg-background text-foreground flex items-center justify-center p-6",
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "glass-card max-w-md w-full p-8 text-center space-y-4",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
					className: "text-xl font-bold",
					children: "পাতাটি খোলা যায়নি"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "text-muted-foreground text-sm",
					children: "আবার চেষ্টা করুন অথবা ড্যাশবোর্ডে ফিরুন।"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex items-center justify-center gap-3",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("button", {
						className: "bg-primary text-primary-foreground px-4 py-2 rounded-lg font-medium",
						onClick: () => {
							router.invalidate();
							reset();
						},
						children: "আবার চেষ্টা করুন"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("a", {
						href: "/",
						className: "border border-border px-4 py-2 rounded-lg font-medium text-foreground",
						children: "ড্যাশবোর্ডে ফিরুন"
					})]
				})
			]
		})
	});
}
function appHead(title, description) {
	return { meta: [
		{ title: `${title} — Good-App` },
		{
			name: "description",
			content: description
		},
		{
			property: "og:title",
			content: `${title} — Good-App`
		},
		{
			property: "og:description",
			content: description
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		}
	] };
}
var $$splitComponentImporter$22 = () => import("./routes-pfCap0Bu.mjs");
var Route$46 = createFileRoute("/")({
	head: () => appHead("ড্যাশবোর্ড", "Good-App — ড্যাশবোর্ড, নিজের ওয়ালেটের কাজ ও ব্যক্তিগত ফলাফল।"),
	component: lazyRouteComponent($$splitComponentImporter$22, "component")
});
var $$splitComponentImporter$21 = () => import("./about-B-6TKh3z.mjs");
var Route$45 = createFileRoute("/about")({
	head: () => appHead("পরিচিতি", "Good-App — পরিচিতি, নিজের ওয়ালেটের কাজ ও ব্যক্তিগত ফলাফল।"),
	component: lazyRouteComponent($$splitComponentImporter$21, "component")
});
var $$splitComponentImporter$20 = () => import("./account-xZT6HGTx.mjs");
var Route$44 = createFileRoute("/account")({
	head: () => appHead("আমার অ্যাকাউন্ট", "Good-App — আমার অ্যাকাউন্ট, নিজের ওয়ালেটের কাজ ও ব্যক্তিগত ফলাফল।"),
	component: lazyRouteComponent($$splitComponentImporter$20, "component")
});
var $$splitComponentImporter$19 = () => import("./anamultools-A6cL2iKX.mjs");
var Route$43 = createFileRoute("/anamultools")({
	head: () => appHead("একসাথে CELO পাঠান", "Good-App — সর্বোচ্চ ১০,০০০ ঠিকানায় নিজের নির্ধারিত সমান CELO পাঠান, গ্যাস নিন ও CELO সংগ্রহ করুন।"),
	component: lazyRouteComponent($$splitComponentImporter$19, "component")
});
var $$splitComponentImporter$18 = () => import("./araf-vg72EGY-.mjs");
var Route$42 = createFileRoute("/araf")({
	head: () => ({ meta: [
		{ title: "ব্যক্তিগত ক্লেম ও গ্যাস — Good-App" },
		{
			name: "description",
			content: "নিজের অটো ক্লেম, GoodApp থেকে আসা চাবি ও ব্যক্তিগত গ্যাসের ফলাফল।"
		},
		{
			name: "robots",
			content: "noindex, nofollow"
		},
		{
			property: "og:title",
			content: "ব্যক্তিগত ক্লেম ও গ্যাস — Good-App"
		},
		{
			property: "og:description",
			content: "নিজের অটো ক্লেম, GoodApp থেকে আসা চাবি ও ব্যক্তিগত গ্যাসের ফলাফল।"
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$18, "component")
});
var $$splitComponentImporter$17 = () => import("./auth-Z_sKe19T.mjs");
var Route$41 = createFileRoute("/auth")({
	head: () => appHead("লগইন", "Good-App — লগইন, নিজের ওয়ালেটের কাজ ও ব্যক্তিগত ফলাফল।"),
	component: lazyRouteComponent($$splitComponentImporter$17, "component")
});
var Route$40 = createFileRoute("/base-gas-k7q2x")({ beforeLoad: () => {
	throw redirect({
		to: "/secret",
		search: { view: "gas" },
		statusCode: 301
	});
} });
var $$splitComponentImporter$16 = () => import("./batch-history-mLVKkS1r.mjs");
var Route$39 = createFileRoute("/batch-history")({
	head: () => appHead("আমার গ্যাসের ইতিহাস", "Celo ও XDC সুবিধা, নিজের অ্যাকাউন্ট ও ব্যক্তিগত ফলাফল।"),
	component: lazyRouteComponent($$splitComponentImporter$16, "component")
});
var $$splitComponentImporter$15 = () => import("./batch-history-tool-7N1zxQHi.mjs");
var Route$38 = createFileRoute("/batch-history-tool")({
	head: () => appHead("আমার গ্যাসের ইতিহাস — টুল", "Celo ও XDC সুবিধা, নিজের অ্যাকাউন্ট ও ব্যক্তিগত ফলাফল।"),
	component: lazyRouteComponent($$splitComponentImporter$15, "component")
});
var $$splitComponentImporter$14 = () => import("./claim-Dmo5o-mw.mjs");
var Route$37 = createFileRoute("/claim")({
	head: () => appHead("G$ ক্লেইম", "Good-App — G$ ক্লেইম, নিজের ওয়ালেটের কাজ ও ব্যক্তিগত ফলাফল।"),
	component: lazyRouteComponent($$splitComponentImporter$14, "component")
});
var $$splitComponentImporter$13 = () => import("./claim-history-BGUt8lGC.mjs");
var Route$36 = createFileRoute("/claim-history")({
	head: () => appHead("আমার ক্লেইমের ইতিহাস", "Good-App — আমার ক্লেইমের ইতিহাস, নিজের ওয়ালেটের কাজ ও ব্যক্তিগত ফলাফল।"),
	component: lazyRouteComponent($$splitComponentImporter$13, "component")
});
var $$splitComponentImporter$12 = () => import("./daily-claim-DLS6Fp2P.mjs");
var Route$35 = createFileRoute("/daily-claim")({
	head: () => ({ meta: [
		{ title: "Daily G$ Auto Claim — Good-App" },
		{
			name: "description",
			content: "Celo, XDC ও Fuse-এ প্রতিদিনের G$ ক্লেইম গ্রুপ ও বর্তমান ব্যাচের সব ফলাফল।"
		},
		{
			property: "og:title",
			content: "Daily G$ Auto Claim — Good-App"
		},
		{
			property: "og:description",
			content: "Celo, XDC ও Fuse-এ প্রতিদিনের G$ ক্লেইম গ্রুপ ও বর্তমান ব্যাচের সব ফলাফল।"
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$12, "component")
});
var $$splitComponentImporter$11 = () => import("./farmer-C2qlhW72.mjs");
var Route$34 = createFileRoute("/farmer")({
	head: () => appHead("CELO পাঠানো ও সংগ্রহ", "নিজের মূল ওয়ালেট থেকে বহু ঠিকানায় সমান CELO পাঠান এবং ব্যক্তিগত ফলাফল দেখুন।"),
	component: lazyRouteComponent($$splitComponentImporter$11, "component")
});
var $$splitComponentImporter$10 = () => import("./gas-loader-DXxkpA5g.mjs");
var Route$33 = createFileRoute("/gas-loader")({
	head: () => appHead("ফ্রি গ্যাস", "Celo ও XDC সুবিধা, নিজের অ্যাকাউন্ট ও ব্যক্তিগত ফলাফল।"),
	component: lazyRouteComponent($$splitComponentImporter$10, "component")
});
var $$splitComponentImporter$9 = () => import("./gas-loader-tool-BavRvfqv.mjs");
var Route$32 = createFileRoute("/gas-loader-tool")({
	head: () => appHead("ফ্রি গ্যাস — টুল", "Celo ও XDC সুবিধা, নিজের অ্যাকাউন্ট ও ব্যক্তিগত ফলাফল।"),
	component: lazyRouteComponent($$splitComponentImporter$9, "component")
});
var $$splitComponentImporter$8 = () => import("./gd-collect-CCgwczLg.mjs");
var Route$31 = createFileRoute("/gd-collect")({
	head: () => appHead("একসাথে G$ সংগ্রহ", "Celo ও XDC ওয়ালেট থেকে নিজের ঠিকানায় ব্যাচে G$ সংগ্রহ।"),
	component: lazyRouteComponent($$splitComponentImporter$8, "component")
});
var loadMcp$1 = () => import("./mcp-G88gvVgh.mjs");
var Route$30 = createFileRoute("/mcp")({ server: { handlers: { ANY: createTanStackMcpHandler(loadMcp$1, {
	resourcePath: "/mcp",
	metadataPath: "/.well-known/oauth-protected-resource",
	trustForwardedHost: true,
	trustForwardedProto: true
}) } } });
var $$splitComponentImporter$7 = () => import("./privacy-Ddxy5b87.mjs");
var Route$29 = createFileRoute("/privacy")({
	head: () => appHead("গোপনীয়তার নীতি", "Good-App — গোপনীয়তার নীতি, নিজের ওয়ালেটের কাজ ও ব্যক্তিগত ফলাফল।"),
	component: lazyRouteComponent($$splitComponentImporter$7, "component")
});
var $$splitComponentImporter$6 = () => import("./secret-da3_t7_d.mjs");
var Route$28 = createFileRoute("/secret")({
	validateSearch: (search) => ({ view: search["view"] === "collect" ? "collect" : "gas" }),
	head: () => ({ meta: [
		{ title: "Base ETH গ্যাস ও সংগ্রহ — Good-App" },
		{
			name: "description",
			content: "Base ETH গ্যাস এবং নিজের ওয়ালেট থেকে নির্দিষ্ট পরিমাণে ETH সংগ্রহ।"
		},
		{
			name: "robots",
			content: "noindex, nofollow"
		},
		{
			property: "og:title",
			content: "Base ETH গ্যাস ও সংগ্রহ — Good-App"
		},
		{
			property: "og:description",
			content: "Base ETH গ্যাস এবং নিজের ওয়ালেট থেকে নির্দিষ্ট পরিমাণে ETH সংগ্রহ।"
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$6, "component")
});
var $$splitComponentImporter$5 = () => import("./terms-MjlSCUUq.mjs");
var Route$27 = createFileRoute("/terms")({
	head: () => appHead("ব্যবহারের শর্ত", "Good-App — ব্যবহারের শর্ত, নিজের ওয়ালেটের কাজ ও ব্যক্তিগত ফলাফল।"),
	component: lazyRouteComponent($$splitComponentImporter$5, "component")
});
var $$splitComponentImporter$4 = () => import("./x-7k9m2p-tools-B0kU7MJ4.mjs");
var Route$26 = createFileRoute("/x-7k9m2p-tools")({
	head: () => appHead("ওয়ালেট সুবিধা", "Good-App — ওয়ালেট সুবিধা, নিজের ওয়ালেটের কাজ ও ব্যক্তিগত ফলাফল।"),
	component: lazyRouteComponent($$splitComponentImporter$4, "component")
});
var loadMcp = () => import("./mcp-G88gvVgh.mjs");
var Route$25 = createFileRoute("/.well-known/oauth-protected-resource")({ server: { handlers: { ANY: createTanStackOAuthProtectedResourceMetadataHandler(loadMcp, {
	resourcePath: "/mcp",
	metadataPath: "/.well-known/oauth-protected-resource",
	trustForwardedHost: true,
	forwardedHostTrustedByPlatform: true,
	trustForwardedProto: true
}) } } });
var $$splitComponentImporter$3 = () => import("./admin-B2YWL9CN.mjs");
var Route$24 = createFileRoute("/admin/")({
	head: () => appHead("পরিচালনা", "Good-App — পরিচালনা, নিজের ওয়ালেটের কাজ ও ব্যক্তিগত ফলাফল।"),
	component: lazyRouteComponent($$splitComponentImporter$3, "component")
});
var $$splitComponentImporter$2 = () => import("./batch-history-CjRtUSkm.mjs");
var Route$23 = createFileRoute("/admin/batch-history")({
	head: () => appHead("পরিচালনা — গ্যাস ইতিহাস", "Good-App — পরিচালনা — গ্যাস ইতিহাস, নিজের ওয়ালেটের কাজ ও ব্যক্তিগত ফলাফল।"),
	component: lazyRouteComponent($$splitComponentImporter$2, "component")
});
var $$splitComponentImporter$1 = () => import("./gas-loader-Cux1yOYz.mjs");
var Route$22 = createFileRoute("/admin/gas-loader")({
	head: () => appHead("পরিচালনা — গ্যাস নেওয়া", "Good-App — পরিচালনা — গ্যাস নেওয়া, নিজের ওয়ালেটের কাজ ও ব্যক্তিগত ফলাফল।"),
	component: lazyRouteComponent($$splitComponentImporter$1, "component")
});
async function verifyFirebaseBearer(request) {
	const authHeader = request.headers.get("authorization") ?? "";
	if (!authHeader.startsWith("Bearer ")) return null;
	const idToken = authHeader.slice(7).trim();
	if (!idToken || idToken.split(".").length !== 3) return null;
	try {
		const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(firebase_applet_config_default.apiKey)}`, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ idToken }),
			signal: AbortSignal.timeout(8e3)
		});
		if (!res.ok) return null;
		const user = (await res.json()).users?.[0];
		if (!user?.localId || user.disabled) return null;
		return {
			uid: user.localId,
			email: user.email
		};
	} catch {
		return null;
	}
}
var Route$21 = createFileRoute("/api/base-eth")({ server: { handlers: { POST: async ({ request }) => {
	const user = await verifyFirebaseBearer(request);
	if (!user) return Response.json({ error: "unauthorized" }, {
		status: 401,
		headers: { "Cache-Control": "no-store" }
	});
	let body;
	try {
		body = await request.json();
	} catch {
		return Response.json({ error: "invalid json" }, {
			status: 400,
			headers: { "Cache-Control": "no-store" }
		});
	}
	const action = typeof body.action === "string" ? body.action : "";
	try {
		switch (action) {
			case "status": {
				const jobId = typeof body.jobId === "string" ? body.jobId : null;
				const page = typeof body.page === "number" ? body.page : 0;
				return Response.json(getBaseEthStatus(user.uid, jobId, page), { headers: { "Cache-Control": "no-store" } });
			}
			case "create": {
				const clientId = typeof body.clientId === "string" ? body.clientId.trim() : "";
				const receiver = typeof body.receiver === "string" ? body.receiver.trim() : "";
				const amount = typeof body.amount === "string" ? body.amount.trim() : "";
				if (!clientId) return Response.json({ error: "clientId required" }, {
					status: 400,
					headers: { "Cache-Control": "no-store" }
				});
				return Response.json(createBaseEthJob(user.uid, clientId, receiver, amount), { headers: { "Cache-Control": "no-store" } });
			}
			case "upload": {
				const jobId = typeof body.jobId === "string" ? body.jobId.trim() : "";
				const keys = Array.isArray(body.keys) ? body.keys.filter((k) => typeof k === "string") : [];
				if (!jobId || keys.length === 0) return Response.json({ error: "jobId and keys required" }, {
					status: 400,
					headers: { "Cache-Control": "no-store" }
				});
				return Response.json(uploadBaseEthChunk(user.uid, jobId, keys), { headers: { "Cache-Control": "no-store" } });
			}
			case "start": {
				const jobId = typeof body.jobId === "string" ? body.jobId.trim() : "";
				if (!jobId) return Response.json({ error: "jobId required" }, {
					status: 400,
					headers: { "Cache-Control": "no-store" }
				});
				return Response.json(startBaseEthJob(user.uid, jobId), { headers: { "Cache-Control": "no-store" } });
			}
			case "stop": {
				const jobId = typeof body.jobId === "string" ? body.jobId.trim() : "";
				if (!jobId) return Response.json({ error: "jobId required" }, {
					status: 400,
					headers: { "Cache-Control": "no-store" }
				});
				return Response.json(stopBaseEthJob(user.uid, jobId), { headers: { "Cache-Control": "no-store" } });
			}
			default: return Response.json({ error: "invalid action" }, {
				status: 400,
				headers: { "Cache-Control": "no-store" }
			});
		}
	} catch (e) {
		return Response.json({ error: e instanceof Error ? e.message : "Base ETH error" }, {
			status: 400,
			headers: { "Cache-Control": "no-store" }
		});
	}
} } } });
var Route$20 = createFileRoute("/api/celo-tools")({ server: { handlers: { POST: async ({ request }) => {
	const user = await verifyFirebaseBearer(request);
	if (!user) return Response.json({ error: "unauthorized" }, {
		status: 401,
		headers: { "Cache-Control": "no-store" }
	});
	let body = {};
	try {
		body = await request.json();
	} catch {
		return Response.json({ error: "invalid json" }, { status: 400 });
	}
	try {
		switch (body.action) {
			case "balance_check": {
				const inputs = Array.isArray(body.inputs) ? body.inputs.map(String) : [];
				return Response.json(await checkCeloBalances(inputs), { headers: { "Cache-Control": "no-store" } });
			}
			case "sweep_submit": {
				const keys = Array.isArray(body.keys) ? body.keys.map(String) : [];
				const receiver = typeof body.receiver === "string" ? body.receiver : "";
				const res = submitCeloSweep(user.uid, keys, receiver);
				return Response.json(res, { status: "error" in res ? 400 : 200 });
			}
			case "sweep_status": {
				const jobId = typeof body.job_id === "string" ? body.job_id : null;
				return Response.json(getLatestCeloSweep(user.uid, jobId), { headers: { "Cache-Control": "no-store" } });
			}
			case "sweep_stop": {
				const jobId = typeof body.job_id === "string" ? body.job_id : "";
				const res = stopCeloSweep(user.uid, jobId);
				return Response.json(res, { status: "error" in res ? 404 : 200 });
			}
			case "batch_quote": {
				const key = typeof body.key === "string" ? body.key : "";
				const recipients = Array.isArray(body.recipients) ? body.recipients.map(String) : [];
				const amount = typeof body.amount === "string" ? body.amount : "";
				return Response.json(await quoteCeloBatchJob(key, recipients, amount), { headers: { "Cache-Control": "no-store" } });
			}
			case "batch_submit": {
				const key = typeof body.key === "string" ? body.key : "";
				const recipients = Array.isArray(body.recipients) ? body.recipients.map(String) : [];
				const amount = typeof body.amount === "string" ? body.amount : "";
				const clientId = typeof body.clientId === "string" ? body.clientId : "";
				return Response.json(submitCeloBatchJob(user.uid, key, recipients, amount, clientId), { headers: { "Cache-Control": "no-store" } });
			}
			case "batch_status": {
				const jobId = typeof body.job_id === "string" ? body.job_id : null;
				return Response.json(getCeloBatchStatus(user.uid, jobId), { headers: { "Cache-Control": "no-store" } });
			}
			case "batch_stop": {
				const jobId = typeof body.job_id === "string" ? body.job_id : "";
				const res = stopCeloBatchJob(user.uid, jobId);
				return Response.json(res, { status: "error" in res ? 404 : 200 });
			}
			default: return Response.json({ error: "invalid action" }, { status: 400 });
		}
	} catch (e) {
		return Response.json({ error: e instanceof Error ? e.message : "server error" }, {
			status: 400,
			headers: { "Cache-Control": "no-store" }
		});
	}
} } } });
var CLAIM_APP_NETWORKS = ["celo", "xdc"];
var incomingClaimBatch = object({
	sendId: string().min(1).max(120).regex(/^[a-zA-Z0-9_.:-]+$/),
	kind: _enum(["whitelisted", "notWhitelisted"]),
	batch: number().int().min(1).max(200),
	totalBatches: number().int().min(1).max(200),
	keys: array(string().regex(/^(0x)?[a-fA-F0-9]{64}$/)).min(1).max(1e3)
}).strict().refine((v) => v.batch <= v.totalBatches);
async function secureEqual(a, b) {
	const enc = new TextEncoder();
	const [left, right] = await Promise.all([crypto.subtle.digest("SHA-256", enc.encode(a)), crypto.subtle.digest("SHA-256", enc.encode(b))]);
	const x = new Uint8Array(left), y = new Uint8Array(right);
	let diff = 0;
	for (let i = 0; i < 32; i++) diff |= x[i] ^ y[i];
	return diff === 0;
}
var connectionRequest = object({
	ownerId: uuid().optional(),
	account: string().trim().min(1).max(254).optional(),
	enabled: boolean().optional()
}).strict().refine((body) => !(body.ownerId && body.account)).refine((body) => body.enabled === void 0 || !!(body.ownerId || body.account));
function accountSelector(account) {
	const value = account.trim();
	if (/^(0x|xdc)[a-fA-F0-9]{40}$/i.test(value)) return {
		column: "wallet_address",
		value: `0x${value.replace(/^(0x|xdc)/i, "")}`.toLowerCase()
	};
	return {
		column: "email",
		value: email().parse(value).toLowerCase().replace(/[\\%_]/g, "\\$&")
	};
}
function uniqueAccount(accounts) {
	return accounts?.length === 1 ? accounts[0] : null;
}
var Route$19 = createFileRoute("/api/claim-app-connect")({ server: { handlers: { POST: async ({ request }) => {
	const real = processModule.env["ADMIN_PASSWORD"];
	const supplied = request.headers.get("x-admin-password") ?? "";
	if (!real || supplied.length > 4096 || !await secureEqual(supplied, real)) return new Response("Unauthorized", { status: 401 });
	try {
		const raw = await request.text();
		if (raw.length > 500) return new Response("Invalid request", { status: 400 });
		const body = connectionRequest.parse(JSON.parse(raw));
		const { supabaseAdmin: admin } = await import("./client.server-Crc7fIyN.mjs");
		if (body.ownerId || body.account) {
			let query = admin.from("profiles").select("id");
			if (body.ownerId) query = query.eq("id", body.ownerId);
			else if (body.account) {
				const selector = accountSelector(body.account);
				query = query.ilike(selector.column, selector.value);
			}
			const { data: matches, error: matchError } = await query.limit(2);
			if (matchError) return new Response("অ্যাকাউন্ট খোঁজা যায়নি", { status: 503 });
			const owner = uniqueAccount(matches);
			if (!owner) return new Response("একটি নির্দিষ্ট অ্যাকাউন্ট পাওয়া যায়নি; আগে এই অ্যাপে লগইন বা ওয়ালেট সংযুক্ত করুন", { status: 404 });
			const { error } = await admin.from("claim_app_recipients").upsert({
				owner_user_id: owner.id,
				enabled: body.enabled ?? true
			});
			if (error) return new Response("Connection not saved", { status: 503 });
		}
		const [{ data: users, error }, { data: recipients, error: connectionError }] = await Promise.all([admin.from("profiles").select("id,display_name,email,wallet_address").order("created_at", { ascending: false }).limit(500), admin.from("claim_app_recipients").select("owner_user_id").eq("enabled", true)]);
		if (error || connectionError) return new Response("Accounts unavailable", { status: 503 });
		const ids = (recipients ?? []).map((row) => row.owner_user_id);
		const { data: permitted, error: profileError } = ids.length ? await admin.from("profiles").select("id,display_name,email,wallet_address").in("id", ids) : {
			data: [],
			error: null
		};
		if (profileError) return new Response("Accounts unavailable", { status: 503 });
		return Response.json({
			users,
			permitted,
			tokenSet: !!processModule.env["CLAIM_APP_TOKEN"]
		}, { headers: { "Cache-Control": "no-store" } });
	} catch {
		return new Response("Invalid request", { status: 400 });
	}
} } } });
var Route$18 = createFileRoute("/api/daily-claim-run")({ server: { handlers: { POST: async ({ request }) => {
	const user = await verifyFirebaseBearer(request);
	if (!user) return Response.json({ error: "unauthorized" }, {
		status: 401,
		headers: { "Cache-Control": "no-store" }
	});
	let body = {};
	try {
		body = await request.json();
	} catch {
		return Response.json({ error: "invalid json" }, { status: 400 });
	}
	if (body.action === "retry_gas") {
		const runId = typeof body.run_id === "string" ? body.run_id : "";
		const res = retryDailyRunGas(user.uid, runId);
		return Response.json(res, { status: "error" in res ? 400 : 200 });
	}
	const groupId = typeof body.group_id === "string" ? body.group_id : "";
	const res = triggerDailyGroupNow(user.uid, groupId);
	return Response.json(res, { status: "error" in res ? 400 : 200 });
} } } });
var Route$17 = createFileRoute("/api/daily-claim-status")({ server: { handlers: {
	POST: async ({ request }) => {
		const user = await verifyFirebaseBearer(request);
		if (!user) return Response.json({ error: "unauthorized" }, {
			status: 401,
			headers: { "Cache-Control": "no-store" }
		});
		let body = {};
		try {
			body = await request.json();
		} catch {
			body = {};
		}
		const detailGroupId = typeof body.detail_group_id === "string" ? body.detail_group_id.trim() : "";
		if (detailGroupId) {
			const rawKind = body.detail_kind;
			const kind = rawKind === "items" || rawKind === "failed" || rawKind === "success" || rawKind === "all" ? rawKind : "all";
			const detail = getDailyGroupDetail(user.uid, detailGroupId, kind);
			if (!detail) return Response.json({ error: "not found" }, { status: 404 });
			return Response.json(detail, { headers: { "Cache-Control": "no-store" } });
		}
		return Response.json(getDailyStatus(user.uid), { headers: { "Cache-Control": "no-store" } });
	},
	GET: async ({ request }) => {
		const user = await verifyFirebaseBearer(request);
		if (!user) return Response.json({ error: "unauthorized" }, {
			status: 401,
			headers: { "Cache-Control": "no-store" }
		});
		return Response.json(getDailyStatus(user.uid), { headers: { "Cache-Control": "no-store" } });
	}
} } });
var Route$16 = createFileRoute("/api/daily-claim-wallets")({ server: { handlers: { POST: async ({ request }) => {
	const user = await verifyFirebaseBearer(request);
	if (!user) return Response.json({ error: "unauthorized" }, {
		status: 401,
		headers: { "Cache-Control": "no-store" }
	});
	const url = new URL(request.url);
	let body = {};
	try {
		body = await request.json();
	} catch {
		body = {};
	}
	switch (typeof body.action === "string" && body.action || url.searchParams.get("action") || "") {
		case "list": return Response.json({ wallets: listDailyWallets(user.uid) }, { headers: { "Cache-Control": "no-store" } });
		case "create_group": {
			const res = createDailyGroup(user.uid, body);
			return Response.json(res, { status: res.error ? 400 : 200 });
		}
		case "update_group": {
			const res = updateDailyGroup(user.uid, body);
			return Response.json(res, { status: res.error ? 400 : 200 });
		}
		case "delete_group": {
			const id = typeof body.id === "string" ? body.id : "";
			const res = deleteDailyGroup(user.uid, id);
			return Response.json(res, { status: res.error ? 404 : 200 });
		}
		case "add": {
			const keys = Array.isArray(body.private_keys) ? body.private_keys : [];
			const res = addDailyWallets(user.uid, keys, body.network, body.group_id);
			return Response.json(res, { status: "error" in res ? 400 : 200 });
		}
		case "assign_group": {
			const ids = Array.isArray(body.wallet_ids) ? body.wallet_ids.filter((x) => typeof x === "string") : [];
			const gid = typeof body.group_id === "string" && body.group_id ? body.group_id : null;
			const res = assignDailyWalletsGroup(user.uid, ids, gid);
			return Response.json(res, { status: res.error ? 400 : 200 });
		}
		case "toggle": {
			const id = typeof body.id === "string" ? body.id : "";
			const res = toggleDailyWallet(user.uid, id, Boolean(body.is_active));
			return Response.json(res, { status: res.error ? 404 : 200 });
		}
		case "delete": {
			const id = typeof body.id === "string" ? body.id : "";
			const res = deleteDailyWallet(user.uid, id);
			return Response.json(res, { status: res.error ? 404 : 200 });
		}
		default: return Response.json({ error: "invalid action" }, { status: 400 });
	}
} } } });
var Route$15 = createFileRoute("/api/gas-loader")({ server: { handlers: { POST: async ({ request }) => {
	const user = await verifyFirebaseBearer(request);
	if (!user) return Response.json({ error: "unauthorized" }, {
		status: 401,
		headers: { "Cache-Control": "no-store" }
	});
	let body;
	try {
		body = await request.json();
	} catch {
		return Response.json({ error: "invalid json" }, { status: 400 });
	}
	const wallets = Array.isArray(body.wallets) ? body.wallets.filter((w) => typeof w === "string") : [];
	const rawDelay = body.delay_ms === void 0 || body.delay_ms === null ? 0 : Number(body.delay_ms);
	const delayMs = Math.max(0, Math.min(15e3, Number.isFinite(rawDelay) ? rawDelay : 0));
	const batchName = typeof body.batch_name === "string" ? body.batch_name.trim() : "";
	const rawNet = body.network;
	const network = rawNet === "xdc" || rawNet === "fuse" || rawNet === "base" ? rawNet : "celo";
	if (!batchName || batchName.length > 80) return Response.json({ error: "batch_name is required (1-80 characters)" }, { status: 400 });
	if (wallets.length === 0) return Response.json({ error: "no valid wallet addresses provided" }, { status: 400 });
	if (!getWebshareConfig()) return Response.json({ error: "Webshare proxy সেট করা নেই (WEBSHARE_PROXY_USERNAME / WEBSHARE_PROXY_PASSWORD দরকার)।" }, {
		status: 503,
		headers: { "Cache-Control": "no-store" }
	});
	const walletKeys = {};
	if (body.wallet_keys && typeof body.wallet_keys === "object" && !Array.isArray(body.wallet_keys)) for (const [rawAddr, rawKey] of Object.entries(body.wallet_keys)) {
		if (typeof rawKey !== "string") continue;
		if (!/^0x[a-fA-F0-9]{40}$/.test(rawAddr)) continue;
		if (!/^(0x)?[a-fA-F0-9]{64}$/.test(rawKey)) continue;
		walletKeys[rawAddr.toLowerCase()] = rawKey.startsWith("0x") ? rawKey : `0x${rawKey}`;
	}
	const result = createGasJob({
		ownerId: user.uid,
		batchName,
		network,
		delayMs,
		wallets,
		walletKeys: Object.keys(walletKeys).length > 0 ? walletKeys : void 0
	});
	if (result.job.total === 0) return Response.json({ error: "no valid wallet addresses provided" }, { status: 400 });
	return Response.json({
		job_id: result.job.id,
		total: result.job.total,
		invalid: result.invalid,
		skipped: result.skipped,
		queued: "background"
	}, {
		status: 200,
		headers: { "Cache-Control": "no-store" }
	});
} } } });
var Route$14 = createFileRoute("/api/gas-loader-cancel")({ server: { handlers: { POST: async ({ request }) => {
	const user = await verifyFirebaseBearer(request);
	if (!user) return Response.json({ error: "unauthorized" }, {
		status: 401,
		headers: { "Cache-Control": "no-store" }
	});
	let jobId = "";
	try {
		const body = await request.json();
		jobId = String(body.jobId ?? body.job_id ?? "").trim();
	} catch {
		return Response.json({ error: "invalid json" }, { status: 400 });
	}
	if (!jobId || !/^[0-9a-f-]{36}$/i.test(jobId)) return Response.json({ error: "invalid jobId" }, { status: 400 });
	const result = cancelOwnerGasJob(user.uid, jobId);
	if (!result) return Response.json({ error: "not found" }, { status: 404 });
	return Response.json(result, {
		status: 200,
		headers: { "Cache-Control": "no-store" }
	});
} } } });
var Route$13 = createFileRoute("/api/gas-loader-crypto")({ server: { handlers: { POST: async ({ request }) => {
	const user = await verifyFirebaseBearer(request);
	if (!user) return Response.json({ error: "unauthorized" }, {
		status: 401,
		headers: { "Cache-Control": "no-store" }
	});
	let body;
	try {
		body = await request.json();
	} catch {
		return Response.json({ error: "invalid json" }, { status: 400 });
	}
	const action = body.action;
	if (action === "encrypt") {
		const rawKeys = body.keys;
		if (!rawKeys || typeof rawKeys !== "object" || Array.isArray(rawKeys)) return Response.json({ error: "keys object required" }, { status: 400 });
		const entries = Object.entries(rawKeys).slice(0, 5e3);
		const encrypted = {};
		for (const [addr, val] of entries) {
			if (!/^0x[a-fA-F0-9]{40}$/.test(addr) || typeof val !== "string" || !/^(0x)?[a-fA-F0-9]{64}$/.test(val.trim())) continue;
			encrypted[addr.toLowerCase()] = encryptOwnerSecret(user.uid, val.trim());
		}
		return Response.json({ encrypted }, { headers: { "Cache-Control": "no-store" } });
	}
	if (action === "decrypt") {
		const items = body.items;
		if (!Array.isArray(items)) return Response.json({ error: "items array required" }, { status: 400 });
		const keys = {};
		for (const item of items.slice(0, 5e3)) {
			if (!item || typeof item !== "object") continue;
			const rec = item;
			if (typeof rec.address !== "string" || typeof rec.encrypted_key !== "string") continue;
			const plain = decryptOwnerSecret(user.uid, rec.encrypted_key);
			if (plain) keys[rec.address.toLowerCase()] = plain;
		}
		return Response.json({ keys }, { headers: { "Cache-Control": "no-store" } });
	}
	return Response.json({ error: "invalid action" }, { status: 400 });
} } } });
var Route$12 = createFileRoute("/api/gas-loader-resume")({ server: { handlers: { POST: async ({ request }) => {
	const user = await verifyFirebaseBearer(request);
	if (!user) return Response.json({ error: "unauthorized" }, {
		status: 401,
		headers: { "Cache-Control": "no-store" }
	});
	if (!getWebshareConfig()) return Response.json({ error: "Webshare proxy সেট করা নেই।" }, {
		status: 503,
		headers: { "Cache-Control": "no-store" }
	});
	let body;
	try {
		body = await request.json();
	} catch {
		return Response.json({ error: "invalid json" }, { status: 400 });
	}
	const jobId = typeof body.job_id === "string" ? body.job_id.trim() : "";
	if (!jobId || jobId.length > 128) return Response.json({ error: "job_id required" }, { status: 400 });
	const batchName = typeof body.batch_name === "string" ? body.batch_name.trim() : "Resumed";
	const rawNet = body.network;
	const network = rawNet === "xdc" || rawNet === "fuse" || rawNet === "base" ? rawNet : "celo";
	const delayMs = Math.max(0, Math.min(15e3, Number(body.delay_ms ?? 3e3)));
	const rawWallets = Array.isArray(body.wallets) ? body.wallets : [];
	if (rawWallets.length === 0) return Response.json({ error: "wallets[] required" }, { status: 400 });
	const wallets = rawWallets.filter((w) => Boolean(w) && typeof w === "object").map((w) => {
		const st = w.status;
		const status = st === "success" || st === "failed" || st === "processing" || st === "pending" ? st : "pending";
		return {
			wallet_address: typeof w.wallet_address === "string" ? w.wallet_address : "",
			status,
			tx_hash: typeof w.tx_hash === "string" ? w.tx_hash : null,
			error_message: typeof w.error_message === "string" ? w.error_message : null,
			processed_at: typeof w.processed_at === "string" ? w.processed_at : null,
			retried: Boolean(w.retried)
		};
	});
	const result = resumeGasJob({
		ownerId: user.uid,
		jobId,
		batchName,
		network,
		delayMs,
		wallets
	});
	if (!result) return Response.json({ error: "could not resume batch" }, { status: 404 });
	return Response.json(result, { headers: { "Cache-Control": "no-store" } });
} } } });
async function handleStatus(request) {
	const user = await verifyFirebaseBearer(request);
	if (!user) return Response.json({ error: "unauthorized" }, {
		status: 401,
		headers: { "Cache-Control": "no-store" }
	});
	let jobId = null;
	if (request.method === "POST") try {
		const body = await request.json();
		if (typeof body.job_id === "string" && body.job_id.trim()) jobId = body.job_id.trim();
	} catch {}
	if (!jobId) {
		const url = new URL(request.url);
		jobId = url.searchParams.get("job_id") || url.searchParams.get("id");
	}
	const data = getOwnerGasJob(user.uid, jobId);
	return Response.json(data, {
		status: 200,
		headers: { "Cache-Control": "no-store" }
	});
}
var Route$11 = createFileRoute("/api/gas-loader-status")({ server: { handlers: {
	GET: ({ request }) => handleStatus(request),
	POST: ({ request }) => handleStatus(request)
} } });
var Route$10 = createFileRoute("/api/gd-claim-status")({ server: { handlers: { POST: async ({ request }) => {
	const user = await verifyFirebaseBearer(request);
	if (!user) return Response.json({ error: "আবার লগইন করুন" }, {
		status: 401,
		headers: { "Cache-Control": "no-store" }
	});
	let body;
	try {
		body = await request.json();
	} catch {
		return Response.json({ error: "invalid json" }, { status: 400 });
	}
	const jobId = typeof body.job_id === "string" ? body.job_id.trim() : "";
	if (!jobId) return Response.json({ error: "job_id required" }, { status: 400 });
	const data = getClaimJobStatus(user.uid, jobId, body.include_wallets !== false);
	if (!data) return Response.json({
		job: null,
		wallets: []
	}, { headers: { "Cache-Control": "no-store" } });
	return Response.json(data, { headers: { "Cache-Control": "no-store" } });
} } } });
var Route$9 = createFileRoute("/api/gd-claim-submit")({ server: { handlers: { POST: async ({ request }) => {
	const user = await verifyFirebaseBearer(request);
	if (!user) return Response.json({ error: "আবার লগইন করুন" }, {
		status: 401,
		headers: { "Cache-Control": "no-store" }
	});
	let body;
	try {
		body = await request.json();
	} catch {
		return Response.json({ error: "invalid json" }, { status: 400 });
	}
	const privateKeys = body.private_keys;
	if (!Array.isArray(privateKeys) || privateKeys.length === 0) return Response.json({ error: "private_keys[] required" }, { status: 400 });
	const clientBatchId = typeof body.client_batch_id === "string" && body.client_batch_id.trim().length > 0 ? body.client_batch_id.trim().slice(0, 128) : crypto.randomUUID();
	const result = submitClaimChunk({
		ownerId: user.uid,
		privateKeys: privateKeys.filter((k) => typeof k === "string"),
		batchName: typeof body.batch_name === "string" ? body.batch_name : void 0,
		network: body.network,
		clientBatchId,
		final: body.final !== false
	});
	if (result.total === 0) return Response.json({ error: "কোনো সঠিক প্রাইভেট কী পাওয়া যায়নি" }, { status: 400 });
	return Response.json(result, { headers: { "Cache-Control": "no-store" } });
} } } });
var Route$8 = createFileRoute("/api/gd-collection")({ server: { handlers: { POST: async ({ request }) => {
	const user = await verifyFirebaseBearer(request);
	if (!user) return Response.json({ error: "unauthorized" }, {
		status: 401,
		headers: { "Cache-Control": "no-store" }
	});
	let body = {};
	try {
		body = await request.json();
	} catch {
		return Response.json({ error: "invalid json" }, { status: 400 });
	}
	try {
		switch (body.action) {
			case "create": {
				const clientId = typeof body.clientId === "string" ? body.clientId : "";
				const name = typeof body.name === "string" ? body.name : "G$ সংগ্রহ";
				const network = body.network === "xdc" ? "xdc" : "celo";
				const receiver = typeof body.receiver === "string" ? body.receiver : "";
				return Response.json(createGdCollectJob(user.uid, clientId, name, network, receiver), { headers: { "Cache-Control": "no-store" } });
			}
			case "upload": {
				const jobId = typeof body.jobId === "string" ? body.jobId : "";
				const keys = Array.isArray(body.keys) ? body.keys.map(String) : [];
				return Response.json(uploadGdCollectKeys(user.uid, jobId, keys), { headers: { "Cache-Control": "no-store" } });
			}
			case "start": {
				const jobId = typeof body.jobId === "string" ? body.jobId : "";
				return Response.json(startGdCollectJob(user.uid, jobId), { headers: { "Cache-Control": "no-store" } });
			}
			case "stop": {
				const jobId = typeof body.jobId === "string" ? body.jobId : "";
				return Response.json(stopGdCollectJob(user.uid, jobId), { headers: { "Cache-Control": "no-store" } });
			}
			case "status": {
				const jobId = typeof body.jobId === "string" ? body.jobId : null;
				const page = Math.max(0, Number(body.page) || 0);
				return Response.json(getGdCollectStatus(user.uid, jobId, page), { headers: { "Cache-Control": "no-store" } });
			}
			default: return Response.json({ error: "invalid action" }, { status: 400 });
		}
	} catch (e) {
		return Response.json({ error: e instanceof Error ? e.message : "server error" }, {
			status: 400,
			headers: { "Cache-Control": "no-store" }
		});
	}
} } } });
var Route$7 = createFileRoute("/api/gd-wallet-info")({ server: { handlers: { POST: async ({ request }) => {
	let body;
	try {
		body = await request.json();
	} catch {
		return Response.json({ error: "invalid json" }, { status: 400 });
	}
	const addresses = body.addresses;
	if (!Array.isArray(addresses) || addresses.length === 0) return Response.json({ error: "addresses[] required" }, { status: 400 });
	if (addresses.length > 500) return Response.json({ error: "max 500 addresses per request" }, { status: 400 });
	const mode = body.mode === "kyc_only" || body.mode === "balance_only" ? body.mode : "full";
	try {
		const data = await inspectWallets(addresses, mode, body.network);
		return Response.json(data, { headers: { "Cache-Control": "no-store" } });
	} catch (e) {
		return Response.json({ error: e instanceof Error ? e.message : "wallet check failed" }, { status: 500 });
	}
} } } });
var Route$6 = createFileRoute("/api/health")({ server: { handlers: { GET: async () => Response.json({
	ok: true,
	ts: Date.now()
}, { headers: { "Cache-Control": "no-store" } }) } } });
var oauth = () => supabase.auth.oauth;
var $$splitErrorComponentImporter = () => import("../_._lovable.oauth.consent-BB2tfj1I.mjs");
var $$splitComponentImporter = () => import("../_._lovable.oauth.consent-DLtjUvrx.mjs");
var Route$5 = createFileRoute("/.lovable/oauth/consent")({
	ssr: false,
	head: () => ({ meta: [...appHead("অ্যাপ যুক্ত করুন", "নিজের তথ্যের জন্য অ্যাপকে অনুমতি দিন।").meta, {
		name: "robots",
		content: "noindex"
	}] }),
	validateSearch: (s) => ({ authorization_id: typeof s.authorization_id === "string" ? s.authorization_id : "" }),
	beforeLoad: async ({ search, location }) => {
		if (!search.authorization_id) throw new Error("সংযোগের লিংক ভুল।");
		const { data } = await supabase.auth.getSession();
		if (!data.session) throw redirect({ href: "/auth?next=" + encodeURIComponent(location.pathname + location.searchStr) });
	},
	loader: async ({ location }) => {
		const id = new URLSearchParams(location.search).get("authorization_id");
		if (!id) throw new Error("সংযোগের অনুমতি পাওয়া যায়নি।");
		const { data, error } = await oauth().getAuthorizationDetails(id);
		if (error) throw new Error(error.message || "সংযোগের অনুরোধের সময় শেষ।");
		const immediate = data?.redirect_url ?? data?.redirect_to;
		if (immediate && !data?.client) throw redirect({ href: immediate });
		const { data: u } = await supabase.auth.getUser();
		return {
			details: data,
			email: u.user?.email ?? ""
		};
	},
	component: lazyRouteComponent($$splitComponentImporter, "component"),
	errorComponent: lazyRouteComponent($$splitErrorComponentImporter, "errorComponent")
});
var claimAppControlAction = discriminatedUnion("action", [
	object({ action: literal("pause") }).strict(),
	object({ action: literal("resume") }).strict(),
	object({
		action: literal("setNetworks"),
		networks: array(_enum(CLAIM_APP_NETWORKS)).min(1).max(4)
	}).strict(),
	object({
		action: literal("retryGasFailed"),
		runId: string().uuid().optional()
	}).strict()
]);
/** Stable, de-duplicated network list in canonical order. */
function normalizeNetworks(networks) {
	return CLAIM_APP_NETWORKS.filter((network) => networks.includes(network));
}
/** Pause/network values to apply for an action; null leaves a setting unchanged. */
function controlChange(input) {
	if (input.action === "pause") return {
		paused: true,
		networks: null
	};
	if (input.action === "resume") return {
		paused: false,
		networks: null
	};
	if (input.action === "setNetworks") return {
		paused: null,
		networks: normalizeNetworks(input.networks)
	};
	return null;
}
var headers = { "Cache-Control": "no-store" };
async function authorized(request) {
	const token = processModule.env["CLAIM_APP_TOKEN"];
	if (!token) return false;
	const authorization = request.headers.get("authorization") ?? "";
	return authorization.length <= 4096 && await secureEqual(authorization, `Bearer ${token}`);
}
async function report(admin) {
	const { data, error } = await admin.rpc("claim_app_report");
	if (error) throw new Error("report unavailable");
	return data;
}
var Route$4 = createFileRoute("/api/public/claim-app-control")({ server: { handlers: {
	GET: async ({ request }) => {
		if (!await authorized(request)) return Response.json({ error: "Unauthorized" }, {
			status: 401,
			headers
		});
		try {
			const { supabaseAdmin: admin } = await import("./client.server-Crc7fIyN.mjs");
			return Response.json(await report(admin), { headers });
		} catch {
			return Response.json({ error: "Unable to read results" }, {
				status: 503,
				headers
			});
		}
	},
	POST: async ({ request }) => {
		if (!await authorized(request)) return Response.json({ error: "Unauthorized" }, {
			status: 401,
			headers
		});
		let body;
		try {
			const text = await request.text();
			if (text.length > 2e3) return Response.json({ error: "Request too large" }, {
				status: 413,
				headers
			});
			body = JSON.parse(text);
		} catch {
			return Response.json({ error: "Invalid request" }, {
				status: 400,
				headers
			});
		}
		const parsed = claimAppControlAction.safeParse(body);
		if (!parsed.success) return Response.json({ error: "Unknown action" }, {
			status: 400,
			headers
		});
		try {
			const { supabaseAdmin: admin } = await import("./client.server-Crc7fIyN.mjs");
			const change = controlChange(parsed.data);
			if (change) {
				const { data, error } = await admin.rpc("claim_app_apply_control", {
					p_paused: change.paused,
					p_networks: change.networks
				});
				if (error) throw error;
				return Response.json({
					ok: true,
					...data
				}, { headers });
			}
			const current = await report(admin);
			const onlyRun = parsed.data.action === "retryGasFailed" ? parsed.data.runId : void 0;
			const wanted = current.runs.filter((run) => run.canRetryGas && (!onlyRun || run.runId === onlyRun)).map((run) => run.runId);
			if (!wanted.length) return Response.json({
				ok: true,
				retried: 0,
				runs: []
			}, { headers });
			const { data: owners, error } = await admin.from("daily_claim_runs").select("id, owner_user_id").in("id", wanted);
			if (error) throw error;
			const { prepareGasRetry } = await import("./daily-claim-retry-D9JKHyNJ.mjs");
			const results = [];
			let retried = 0;
			for (const run of owners ?? []) try {
				const result = await prepareGasRetry(admin, run.id, run.owner_user_id);
				retried += result.retried;
				results.push({
					runId: run.id,
					retried: result.retried
				});
			} catch {
				results.push({
					runId: run.id,
					retried: 0
				});
			}
			return Response.json({
				ok: true,
				retried,
				runs: results
			}, { headers });
		} catch {
			return Response.json({ error: "Action failed, try again" }, {
				status: 503,
				headers
			});
		}
	}
} } });
var Route$3 = createFileRoute("/api/public/receive-keys")({ server: { handlers: { POST: async ({ request }) => {
	const token = processModule.env["CLAIM_APP_TOKEN"];
	if (!token) return Response.json({ error: "Connection unavailable" }, { status: 503 });
	const authorization = request.headers.get("authorization") ?? "";
	if (authorization.length > 4096 || !await secureEqual(authorization, `Bearer ${token}`)) return Response.json({ error: "Unauthorized" }, { status: 401 });
	const headers = { "Cache-Control": "no-store" };
	try {
		const reader = request.body?.getReader();
		if (!reader) return Response.json({ error: "Invalid batch" }, {
			status: 400,
			headers
		});
		const chunks = [];
		let size = 0;
		while (true) {
			const part = await reader.read();
			if (part.done) break;
			size += part.value.length;
			if (size > 17e4) {
				await reader.cancel();
				return Response.json({ error: "Batch too large" }, {
					status: 413,
					headers
				});
			}
			chunks.push(part.value);
		}
		const bytes = new Uint8Array(size);
		let offset = 0;
		for (const chunk of chunks) {
			bytes.set(chunk, offset);
			offset += chunk.length;
		}
		const parsed = incomingClaimBatch.safeParse(JSON.parse(new TextDecoder().decode(bytes)));
		if (!parsed.success) return Response.json({ error: "Invalid batch" }, {
			status: 400,
			headers
		});
		const { supabaseAdmin: admin } = await import("./client.server-Crc7fIyN.mjs");
		const { data: connection, error } = await admin.from("claim_app_recipients").select("owner_user_id").eq("enabled", true).order("owner_user_id").limit(1).maybeSingle();
		if (error || !connection) return Response.json({ error: "Account not connected" }, {
			status: 503,
			headers
		});
		const { computeAddress } = await import("../_libs/ethers.mjs");
		const { encryptCollectionKeys } = await import("./crypto.server-DlU3HA78.mjs");
		const wallets = [];
		const seen = /* @__PURE__ */ new Set();
		for (const raw of parsed.data.keys) {
			const key = raw.startsWith("0x") ? raw : `0x${raw}`;
			let address;
			try {
				address = computeAddress(key).toLowerCase();
			} catch {
				return Response.json({ error: "Invalid wallet key" }, {
					status: 400,
					headers
				});
			}
			if (seen.has(address)) continue;
			seen.add(address);
			wallets.push({
				address,
				key
			});
		}
		const encrypted = await encryptCollectionKeys(wallets.map((wallet) => wallet.key));
		const rows = wallets.map((wallet, index) => ({
			address: wallet.address,
			encrypted: encrypted[index]
		}));
		const input = parsed.data;
		const result = await admin.rpc("receive_claim_app_batch", {
			p_owner: connection.owner_user_id,
			p_send: input.sendId,
			p_kind: input.kind,
			p_batch: input.batch,
			p_total: input.totalBatches,
			p_rows: rows
		});
		if (result.error) return Response.json({ error: "Batch not accepted; retry with the same sendId" }, {
			status: 409,
			headers
		});
		const output = result.data;
		return Response.json({
			received: output.received,
			duplicate: output.received === 0
		}, { headers });
	} catch {
		return Response.json({ error: "Unable to receive batch" }, {
			status: 400,
			headers
		});
	}
} } } });
var Route$2 = createFileRoute("/api/public/hooks/base-eth")({ server: { handlers: { POST: async ({ request }) => {
	const secret = request.headers.get("x-collection-token");
	if (!secret || !/^[a-f\d]{64}$/.test(secret)) return new Response("Unauthorized", { status: 401 });
	const url = processModule.env["SUPABASE_URL"], key = processModule.env["SUPABASE_PUBLISHABLE_KEY"];
	if (!url || !key) return new Response("Unavailable", { status: 503 });
	const { data: verified, error } = await createClient(url, key, {
		auth: { persistSession: false },
		global: { fetch: (input, init) => {
			const headers = new Headers(init?.headers);
			if (key.startsWith("sb_")) headers.delete("authorization");
			headers.set("apikey", key);
			return fetch(input, {
				...init,
				headers
			});
		} }
	}).rpc("verify_gd_collection_callback", { p_token: secret });
	if (error || !verified) return new Response("Unauthorized", { status: 401 });
	const { processBaseEthWave } = await import("./worker.server-DpJqHNnM.mjs");
	const result = await processBaseEthWave();
	return Response.json({
		ok: true,
		processed: result.processed
	});
} } } });
var Route$1 = createFileRoute("/api/public/hooks/celo-batch")({ server: { handlers: { POST: async ({ request }) => {
	const secret = request.headers.get("x-collection-token");
	if (!secret || !/^[a-f\d]{64}$/.test(secret)) return new Response("Unauthorized", { status: 401 });
	const url = processModule.env["SUPABASE_URL"];
	const key = processModule.env["SUPABASE_PUBLISHABLE_KEY"];
	if (!url || !key) return new Response("Unavailable", { status: 503 });
	const { data: verified, error } = await createClient(url, key, {
		auth: { persistSession: false },
		global: { fetch: (input, init) => {
			const headers = new Headers(init?.headers);
			if (key.startsWith("sb_")) headers.delete("authorization");
			headers.set("apikey", key);
			return fetch(input, {
				...init,
				headers
			});
		} }
	}).rpc("verify_gd_collection_callback", { p_token: secret });
	if (error || !verified) return new Response("Unauthorized", { status: 401 });
	const { processCeloWave } = await import("./worker.server-5-ggFsqP.mjs");
	const deadline = Date.now() + 38e3;
	do
		if (!(await processCeloWave()).processed) break;
	while (Date.now() < deadline);
	return Response.json({ ok: true });
} } } });
var Route = createFileRoute("/api/public/hooks/gd-collection")({ server: { handlers: { POST: async ({ request }) => {
	const secret = request.headers.get("x-collection-token");
	if (!secret || !/^[a-f\d]{64}$/.test(secret)) return new Response("Unauthorized", { status: 401 });
	const url = processModule.env["SUPABASE_URL"];
	const key = processModule.env["SUPABASE_PUBLISHABLE_KEY"];
	if (!url || !key) return new Response("Unavailable", { status: 503 });
	const { data: verified, error } = await createClient(url, key, {
		auth: { persistSession: false },
		global: { fetch: (input, init) => {
			const headers = new Headers(init?.headers);
			if (key.startsWith("sb_")) headers.delete("authorization");
			headers.set("apikey", key);
			return fetch(input, {
				...init,
				headers
			});
		} }
	}).rpc("verify_gd_collection_callback", { p_token: secret });
	if (error || !verified) return new Response("Unauthorized", { status: 401 });
	const { processCollectionWave } = await import("./worker.server-hbvQjaBU.mjs");
	for (let wave = 0; wave < 4; wave++) if (!(await processCollectionWave()).processed) break;
	return Response.json({ ok: true });
} } } });
var IndexRoute = Route$46.update({
	id: "/",
	path: "/",
	getParentRoute: () => Route$47
});
var AboutRoute = Route$45.update({
	id: "/about",
	path: "/about",
	getParentRoute: () => Route$47
});
var AccountRoute = Route$44.update({
	id: "/account",
	path: "/account",
	getParentRoute: () => Route$47
});
var AnamultoolsRoute = Route$43.update({
	id: "/anamultools",
	path: "/anamultools",
	getParentRoute: () => Route$47
});
var ArafRoute = Route$42.update({
	id: "/araf",
	path: "/araf",
	getParentRoute: () => Route$47
});
var AuthRoute = Route$41.update({
	id: "/auth",
	path: "/auth",
	getParentRoute: () => Route$47
});
var BaseGasK7q2xRoute = Route$40.update({
	id: "/base-gas-k7q2x",
	path: "/base-gas-k7q2x",
	getParentRoute: () => Route$47
});
var BatchHistoryRoute = Route$39.update({
	id: "/batch-history",
	path: "/batch-history",
	getParentRoute: () => Route$47
});
var BatchHistoryToolRoute = Route$38.update({
	id: "/batch-history-tool",
	path: "/batch-history-tool",
	getParentRoute: () => Route$47
});
var ClaimRoute = Route$37.update({
	id: "/claim",
	path: "/claim",
	getParentRoute: () => Route$47
});
var ClaimHistoryRoute = Route$36.update({
	id: "/claim-history",
	path: "/claim-history",
	getParentRoute: () => Route$47
});
var DailyClaimRoute = Route$35.update({
	id: "/daily-claim",
	path: "/daily-claim",
	getParentRoute: () => Route$47
});
var FarmerRoute = Route$34.update({
	id: "/farmer",
	path: "/farmer",
	getParentRoute: () => Route$47
});
var GasLoaderRoute = Route$33.update({
	id: "/gas-loader",
	path: "/gas-loader",
	getParentRoute: () => Route$47
});
var GasLoaderToolRoute = Route$32.update({
	id: "/gas-loader-tool",
	path: "/gas-loader-tool",
	getParentRoute: () => Route$47
});
var GdCollectRoute = Route$31.update({
	id: "/gd-collect",
	path: "/gd-collect",
	getParentRoute: () => Route$47
});
var McpRoute = Route$30.update({
	id: "/mcp",
	path: "/mcp",
	getParentRoute: () => Route$47
});
var PrivacyRoute = Route$29.update({
	id: "/privacy",
	path: "/privacy",
	getParentRoute: () => Route$47
});
var SecretRoute = Route$28.update({
	id: "/secret",
	path: "/secret",
	getParentRoute: () => Route$47
});
var TermsRoute = Route$27.update({
	id: "/terms",
	path: "/terms",
	getParentRoute: () => Route$47
});
var X7k9m2pToolsRoute = Route$26.update({
	id: "/x-7k9m2p-tools",
	path: "/x-7k9m2p-tools",
	getParentRoute: () => Route$47
});
var Char91DotwellKnownChar93OauthProtectedResourceRoute = Route$25.update({
	id: "/.well-known/oauth-protected-resource",
	path: "/.well-known/oauth-protected-resource",
	getParentRoute: () => Route$47
});
var AdminIndexRoute = Route$24.update({
	id: "/admin/",
	path: "/admin/",
	getParentRoute: () => Route$47
});
var rootRouteChildren = {
	IndexRoute,
	AboutRoute,
	AccountRoute,
	AnamultoolsRoute,
	ArafRoute,
	AuthRoute,
	BaseGasK7q2xRoute,
	BatchHistoryRoute,
	BatchHistoryToolRoute,
	ClaimRoute,
	ClaimHistoryRoute,
	DailyClaimRoute,
	FarmerRoute,
	GasLoaderRoute,
	GasLoaderToolRoute,
	GdCollectRoute,
	McpRoute,
	PrivacyRoute,
	SecretRoute,
	TermsRoute,
	X7k9m2pToolsRoute,
	Char91DotwellKnownChar93OauthProtectedResourceRoute,
	AdminBatchHistoryRoute: Route$23.update({
		id: "/admin/batch-history",
		path: "/admin/batch-history",
		getParentRoute: () => Route$47
	}),
	AdminGasLoaderRoute: Route$22.update({
		id: "/admin/gas-loader",
		path: "/admin/gas-loader",
		getParentRoute: () => Route$47
	}),
	ApiBaseEthRoute: Route$21.update({
		id: "/api/base-eth",
		path: "/api/base-eth",
		getParentRoute: () => Route$47
	}),
	ApiCeloToolsRoute: Route$20.update({
		id: "/api/celo-tools",
		path: "/api/celo-tools",
		getParentRoute: () => Route$47
	}),
	ApiClaimAppConnectRoute: Route$19.update({
		id: "/api/claim-app-connect",
		path: "/api/claim-app-connect",
		getParentRoute: () => Route$47
	}),
	ApiDailyClaimRunRoute: Route$18.update({
		id: "/api/daily-claim-run",
		path: "/api/daily-claim-run",
		getParentRoute: () => Route$47
	}),
	ApiDailyClaimStatusRoute: Route$17.update({
		id: "/api/daily-claim-status",
		path: "/api/daily-claim-status",
		getParentRoute: () => Route$47
	}),
	ApiDailyClaimWalletsRoute: Route$16.update({
		id: "/api/daily-claim-wallets",
		path: "/api/daily-claim-wallets",
		getParentRoute: () => Route$47
	}),
	ApiGasLoaderRoute: Route$15.update({
		id: "/api/gas-loader",
		path: "/api/gas-loader",
		getParentRoute: () => Route$47
	}),
	ApiGasLoaderCancelRoute: Route$14.update({
		id: "/api/gas-loader-cancel",
		path: "/api/gas-loader-cancel",
		getParentRoute: () => Route$47
	}),
	ApiGasLoaderCryptoRoute: Route$13.update({
		id: "/api/gas-loader-crypto",
		path: "/api/gas-loader-crypto",
		getParentRoute: () => Route$47
	}),
	ApiGasLoaderResumeRoute: Route$12.update({
		id: "/api/gas-loader-resume",
		path: "/api/gas-loader-resume",
		getParentRoute: () => Route$47
	}),
	ApiGasLoaderStatusRoute: Route$11.update({
		id: "/api/gas-loader-status",
		path: "/api/gas-loader-status",
		getParentRoute: () => Route$47
	}),
	ApiGdClaimStatusRoute: Route$10.update({
		id: "/api/gd-claim-status",
		path: "/api/gd-claim-status",
		getParentRoute: () => Route$47
	}),
	ApiGdClaimSubmitRoute: Route$9.update({
		id: "/api/gd-claim-submit",
		path: "/api/gd-claim-submit",
		getParentRoute: () => Route$47
	}),
	ApiGdCollectionRoute: Route$8.update({
		id: "/api/gd-collection",
		path: "/api/gd-collection",
		getParentRoute: () => Route$47
	}),
	ApiGdWalletInfoRoute: Route$7.update({
		id: "/api/gd-wallet-info",
		path: "/api/gd-wallet-info",
		getParentRoute: () => Route$47
	}),
	ApiHealthRoute: Route$6.update({
		id: "/api/health",
		path: "/api/health",
		getParentRoute: () => Route$47
	}),
	AdminIndexRoute,
	DotlovableOauthConsentRoute: Route$5.update({
		id: "/.lovable/oauth/consent",
		path: "/.lovable/oauth/consent",
		getParentRoute: () => Route$47
	}),
	ApiPublicClaimAppControlRoute: Route$4.update({
		id: "/api/public/claim-app-control",
		path: "/api/public/claim-app-control",
		getParentRoute: () => Route$47
	}),
	ApiPublicReceiveKeysRoute: Route$3.update({
		id: "/api/public/receive-keys",
		path: "/api/public/receive-keys",
		getParentRoute: () => Route$47
	}),
	ApiPublicHooksBaseEthRoute: Route$2.update({
		id: "/api/public/hooks/base-eth",
		path: "/api/public/hooks/base-eth",
		getParentRoute: () => Route$47
	}),
	ApiPublicHooksCeloBatchRoute: Route$1.update({
		id: "/api/public/hooks/celo-batch",
		path: "/api/public/hooks/celo-batch",
		getParentRoute: () => Route$47
	}),
	ApiPublicHooksGdCollectionRoute: Route.update({
		id: "/api/public/hooks/gd-collection",
		path: "/api/public/hooks/gd-collection",
		getParentRoute: () => Route$47
	})
};
var routeTree = Route$47._addFileChildren(rootRouteChildren)._addFileTypes();
var router_exports = /* @__PURE__ */ __exportAll$1({ getRouter: () => getRouter });
var getRouter = () => {
	const queryClient = new QueryClient();
	return createRouter({
		routeTree,
		context: { queryClient },
		scrollRestoration: true,
		defaultPreloadStaleTime: 0
	});
};
export { useToast as S, syncGasLoadJobProgress as _, auth as a, useNavigate as b, fetchPublicSettings as c, loadGasLoadJobFromFirestore as d, oauth as f, syncClaimBatchToFirestore as g, saveGasLoadJobToFirestore as h, Route$5 as i, listMyClaimBatches as l, saveClaimBatchToFirestore as m, Navigate as n, clearGasWalletKey as o, router_Nzzs14yn_exports as p, Route$28 as r, cn as s, Link as t, listMyGasLoadJobs as u, toast as v, useSearchParams as x, useAuth as y };
