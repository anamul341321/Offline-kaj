import { n as __exportAll, r as __toESM } from "../_runtime.mjs";
import processModule from "node:process";
import { Buffer } from "node:buffer";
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
import { a as query, c as where, d as collection, f as getFirestore, i as limit, l as writeBatch, n as getDocFromServer, o as setDoc, p as serverTimestamp, r as getDocs, s as updateDoc, t as getDoc, u as Ye } from "../_libs/@firebase/firestore+[...].mjs";
import nodeHTTP from "node:http";
import tls from "node:tls";
import fs from "node:fs";
import path from "node:path";
import crypto$1, { randomUUID } from "node:crypto";
import { d as formatUnits, i as Interface, n as JsonRpcProvider, o as id, r as Contract, s as getAddress, t as Wallet, u as formatEther } from "../_libs/ethers.mjs";
import { t as createClient } from "../_libs/supabase__supabase-js.mjs";
// node_modules/.nitro/vite/services/ssr/assets/router-CcV7I86e.js
var router_CcV7I86e_exports = /* @__PURE__ */ __exportAll({ t: () => router_exports });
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
		const CHUNK = 400;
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
			await batch.commit();
		}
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
		const CHUNK = 400;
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
			await batch.commit();
		}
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
		const wallets = (await getDocs(query(collection(db, "gas_load_jobs", jobId, "wallets"), where("ownerId", "==", uid), limit(5e3)))).docs.map((wd) => {
			const w = wd.data();
			return {
				wallet_address: typeof w.wallet_address === "string" ? w.wallet_address : "",
				status: w.status === "pending" || w.status === "processing" || w.status === "success" || w.status === "failed" ? w.status : "failed",
				tx_hash: typeof w.tx_hash === "string" ? w.tx_hash : null,
				error_message: typeof w.error_message === "string" ? w.error_message : null,
				processed_at: typeof w.updatedAt?.toDate === "function" ? w.updatedAt.toDate().toISOString() : null,
				retried: Boolean(w.retried),
				encrypted_key: typeof w.encrypted_key === "string" ? w.encrypted_key : null
			};
		});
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
var Route$39 = createRootRouteWithContext()({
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
	const { queryClient } = Route$39.useRouteContext();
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
var $$splitComponentImporter$22 = () => import("./routes-D9kz1kFf.mjs");
var Route$38 = createFileRoute("/")({
	head: () => appHead("ড্যাশবোর্ড", "Good-App — ড্যাশবোর্ড, নিজের ওয়ালেটের কাজ ও ব্যক্তিগত ফলাফল।"),
	component: lazyRouteComponent($$splitComponentImporter$22, "component")
});
var $$splitComponentImporter$21 = () => import("./about-CrIGtEzT.mjs");
var Route$37 = createFileRoute("/about")({
	head: () => appHead("পরিচিতি", "Good-App — পরিচিতি, নিজের ওয়ালেটের কাজ ও ব্যক্তিগত ফলাফল।"),
	component: lazyRouteComponent($$splitComponentImporter$21, "component")
});
var $$splitComponentImporter$20 = () => import("./account-CT0fZ_kp.mjs");
var Route$36 = createFileRoute("/account")({
	head: () => appHead("আমার অ্যাকাউন্ট", "Good-App — আমার অ্যাকাউন্ট, নিজের ওয়ালেটের কাজ ও ব্যক্তিগত ফলাফল।"),
	component: lazyRouteComponent($$splitComponentImporter$20, "component")
});
var $$splitComponentImporter$19 = () => import("./anamultools-DzsupzMR.mjs");
var Route$35 = createFileRoute("/anamultools")({
	head: () => appHead("একসাথে CELO পাঠান", "Good-App — সর্বোচ্চ ১০,০০০ ঠিকানায় নিজের নির্ধারিত সমান CELO পাঠান, গ্যাস নিন ও CELO সংগ্রহ করুন।"),
	component: lazyRouteComponent($$splitComponentImporter$19, "component")
});
var $$splitComponentImporter$18 = () => import("./araf-D4vV9n49.mjs");
var Route$34 = createFileRoute("/araf")({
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
var $$splitComponentImporter$17 = () => import("./auth-7nYrJvE7.mjs");
var Route$33 = createFileRoute("/auth")({
	head: () => appHead("লগইন", "Good-App — লগইন, নিজের ওয়ালেটের কাজ ও ব্যক্তিগত ফলাফল।"),
	component: lazyRouteComponent($$splitComponentImporter$17, "component")
});
var Route$32 = createFileRoute("/base-gas-k7q2x")({ beforeLoad: () => {
	throw redirect({
		to: "/secret",
		search: { view: "gas" },
		statusCode: 301
	});
} });
var $$splitComponentImporter$16 = () => import("./batch-history-7GJ7Whmo.mjs");
var Route$31 = createFileRoute("/batch-history")({
	head: () => appHead("আমার গ্যাসের ইতিহাস", "Celo ও XDC সুবিধা, নিজের অ্যাকাউন্ট ও ব্যক্তিগত ফলাফল।"),
	component: lazyRouteComponent($$splitComponentImporter$16, "component")
});
var $$splitComponentImporter$15 = () => import("./batch-history-tool-QRq-za9N.mjs");
var Route$30 = createFileRoute("/batch-history-tool")({
	head: () => appHead("আমার গ্যাসের ইতিহাস — টুল", "Celo ও XDC সুবিধা, নিজের অ্যাকাউন্ট ও ব্যক্তিগত ফলাফল।"),
	component: lazyRouteComponent($$splitComponentImporter$15, "component")
});
var $$splitComponentImporter$14 = () => import("./claim-CP1zyNs6.mjs");
var Route$29 = createFileRoute("/claim")({
	head: () => appHead("G$ ক্লেইম", "Good-App — G$ ক্লেইম, নিজের ওয়ালেটের কাজ ও ব্যক্তিগত ফলাফল।"),
	component: lazyRouteComponent($$splitComponentImporter$14, "component")
});
var $$splitComponentImporter$13 = () => import("./claim-history-DlPJvEFV.mjs");
var Route$28 = createFileRoute("/claim-history")({
	head: () => appHead("আমার ক্লেইমের ইতিহাস", "Good-App — আমার ক্লেইমের ইতিহাস, নিজের ওয়ালেটের কাজ ও ব্যক্তিগত ফলাফল।"),
	component: lazyRouteComponent($$splitComponentImporter$13, "component")
});
var $$splitComponentImporter$12 = () => import("./daily-claim-Bpjv8dRg.mjs");
var Route$27 = createFileRoute("/daily-claim")({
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
var $$splitComponentImporter$11 = () => import("./farmer-DZvMdM1T.mjs");
var Route$26 = createFileRoute("/farmer")({
	head: () => appHead("CELO পাঠানো ও সংগ্রহ", "নিজের মূল ওয়ালেট থেকে বহু ঠিকানায় সমান CELO পাঠান এবং ব্যক্তিগত ফলাফল দেখুন।"),
	component: lazyRouteComponent($$splitComponentImporter$11, "component")
});
var $$splitComponentImporter$10 = () => import("./gas-loader-Dw848iz8.mjs");
var Route$25 = createFileRoute("/gas-loader")({
	head: () => appHead("ফ্রি গ্যাস", "Celo ও XDC সুবিধা, নিজের অ্যাকাউন্ট ও ব্যক্তিগত ফলাফল।"),
	component: lazyRouteComponent($$splitComponentImporter$10, "component")
});
var $$splitComponentImporter$9 = () => import("./gas-loader-tool-B4pIZqcq.mjs");
var Route$24 = createFileRoute("/gas-loader-tool")({
	head: () => appHead("ফ্রি গ্যাস — টুল", "Celo ও XDC সুবিধা, নিজের অ্যাকাউন্ট ও ব্যক্তিগত ফলাফল।"),
	component: lazyRouteComponent($$splitComponentImporter$9, "component")
});
var $$splitComponentImporter$8 = () => import("./gd-collect-D-jHKzQv.mjs");
var Route$23 = createFileRoute("/gd-collect")({
	head: () => appHead("একসাথে G$ সংগ্রহ", "Celo ও XDC ওয়ালেট থেকে নিজের ঠিকানায় ব্যাচে G$ সংগ্রহ।"),
	component: lazyRouteComponent($$splitComponentImporter$8, "component")
});
var loadMcp$1 = () => import("./mcp-G88gvVgh.mjs");
var Route$22 = createFileRoute("/mcp")({ server: { handlers: { ANY: createTanStackMcpHandler(loadMcp$1, {
	resourcePath: "/mcp",
	metadataPath: "/.well-known/oauth-protected-resource",
	trustForwardedHost: true,
	trustForwardedProto: true
}) } } });
var $$splitComponentImporter$7 = () => import("./privacy-WpjKwL3t.mjs");
var Route$21 = createFileRoute("/privacy")({
	head: () => appHead("গোপনীয়তার নীতি", "Good-App — গোপনীয়তার নীতি, নিজের ওয়ালেটের কাজ ও ব্যক্তিগত ফলাফল।"),
	component: lazyRouteComponent($$splitComponentImporter$7, "component")
});
var $$splitComponentImporter$6 = () => import("./secret-42J0EyBs.mjs");
var Route$20 = createFileRoute("/secret")({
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
var $$splitComponentImporter$5 = () => import("./terms-eGgX0KGk.mjs");
var Route$19 = createFileRoute("/terms")({
	head: () => appHead("ব্যবহারের শর্ত", "Good-App — ব্যবহারের শর্ত, নিজের ওয়ালেটের কাজ ও ব্যক্তিগত ফলাফল।"),
	component: lazyRouteComponent($$splitComponentImporter$5, "component")
});
var $$splitComponentImporter$4 = () => import("./x-7k9m2p-tools-UCUw9-Fu.mjs");
var Route$18 = createFileRoute("/x-7k9m2p-tools")({
	head: () => appHead("ওয়ালেট সুবিধা", "Good-App — ওয়ালেট সুবিধা, নিজের ওয়ালেটের কাজ ও ব্যক্তিগত ফলাফল।"),
	component: lazyRouteComponent($$splitComponentImporter$4, "component")
});
var loadMcp = () => import("./mcp-G88gvVgh.mjs");
var Route$17 = createFileRoute("/.well-known/oauth-protected-resource")({ server: { handlers: { ANY: createTanStackOAuthProtectedResourceMetadataHandler(loadMcp, {
	resourcePath: "/mcp",
	metadataPath: "/.well-known/oauth-protected-resource",
	trustForwardedHost: true,
	forwardedHostTrustedByPlatform: true,
	trustForwardedProto: true
}) } } });
var $$splitComponentImporter$3 = () => import("./admin-CtiGpR83.mjs");
var Route$16 = createFileRoute("/admin/")({
	head: () => appHead("পরিচালনা", "Good-App — পরিচালনা, নিজের ওয়ালেটের কাজ ও ব্যক্তিগত ফলাফল।"),
	component: lazyRouteComponent($$splitComponentImporter$3, "component")
});
var $$splitComponentImporter$2 = () => import("./batch-history-DRjEy7jy.mjs");
var Route$15 = createFileRoute("/admin/batch-history")({
	head: () => appHead("পরিচালনা — গ্যাস ইতিহাস", "Good-App — পরিচালনা — গ্যাস ইতিহাস, নিজের ওয়ালেটের কাজ ও ব্যক্তিগত ফলাফল।"),
	component: lazyRouteComponent($$splitComponentImporter$2, "component")
});
var $$splitComponentImporter$1 = () => import("./gas-loader-Dopfkfoa.mjs");
var Route$14 = createFileRoute("/admin/gas-loader")({
	head: () => appHead("পরিচালনা — গ্যাস নেওয়া", "Good-App — পরিচালনা — গ্যাস নেওয়া, নিজের ওয়ালেটের কাজ ও ব্যক্তিগত ফলাফল।"),
	component: lazyRouteComponent($$splitComponentImporter$1, "component")
});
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
var Route$13 = createFileRoute("/api/claim-app-connect")({ server: { handlers: { POST: async ({ request }) => {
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
var WEBSHARE_HOST = "p.webshare.io";
var WEBSHARE_PORT = 80;
function readEnv(key) {
	const existing = processModule.env[key];
	if (existing && existing.trim()) return existing.trim();
	try {
		const envPath = path.resolve(processModule.cwd(), ".env.local");
		if (fs.existsSync(envPath)) {
			const text = fs.readFileSync(envPath, "utf8");
			for (const rawLine of text.split(/\r?\n/)) {
				const line = rawLine.trim();
				if (!line || line.startsWith("#")) continue;
				const eq = line.indexOf("=");
				if (eq <= 0) continue;
				const k = line.slice(0, eq).trim();
				const v = line.slice(eq + 1).trim();
				if (v && !processModule.env[k]) processModule.env[k] = v;
			}
		}
	} catch {}
	return (processModule.env[key] ?? "").trim();
}
function getWebshareConfig() {
	const rawUser = readEnv("WEBSHARE_PROXY_USERNAME");
	const password = readEnv("WEBSHARE_PROXY_PASSWORD");
	if (!rawUser || !password) return null;
	return {
		username: rawUser.endsWith("-rotate") ? rawUser : `${rawUser}-rotate`,
		password
	};
}
function decodeChunkedBody(buf) {
	const out = [];
	let offset = 0;
	while (offset < buf.length) {
		const lineEnd = buf.indexOf("\r\n", offset);
		if (lineEnd === -1) break;
		const sizeHex = buf.subarray(offset, lineEnd).toString("ascii").split(";")[0].trim();
		const size = parseInt(sizeHex, 16);
		if (!Number.isFinite(size) || size <= 0) break;
		const start = lineEnd + 2;
		const end = start + size;
		if (end > buf.length) {
			out.push(buf.subarray(start));
			break;
		}
		out.push(buf.subarray(start, end));
		offset = end + 2;
	}
	return Buffer.concat(out);
}
async function proxyHttpsRequest(urlStr, options = {}) {
	const cfg = getWebshareConfig();
	if (!cfg) throw new Error("proxy not configured: WEBSHARE_PROXY_USERNAME / WEBSHARE_PROXY_PASSWORD missing");
	const parsed = new URL(urlStr);
	const host = parsed.hostname;
	const port = parsed.port ? Number(parsed.port) : 443;
	const reqPath = `${parsed.pathname}${parsed.search}`;
	const method = options.method ?? "GET";
	const bodyBuf = options.body ? Buffer.from(options.body, "utf8") : void 0;
	const timeoutMs = options.timeoutMs ?? 3e4;
	const proxyUser = cfg.username;
	const authHeader = Buffer.from(`${proxyUser}:${cfg.password}`).toString("base64");
	return new Promise((resolve, reject) => {
		let settled = false;
		let tlsSock = null;
		let tunnelReq = null;
		const cleanup = () => {
			if (options.signal) options.signal.removeEventListener("abort", onAbort);
			clearTimeout(timer);
		};
		const fail = (err) => {
			if (settled) return;
			settled = true;
			cleanup();
			try {
				tlsSock?.destroy();
			} catch {}
			try {
				tunnelReq?.destroy();
			} catch {}
			reject(err);
		};
		const succeed = (resp) => {
			if (settled) return;
			settled = true;
			cleanup();
			try {
				tlsSock?.destroy();
			} catch {}
			resolve(resp);
		};
		const onAbort = () => fail(/* @__PURE__ */ new Error("Request aborted"));
		if (options.signal?.aborted) return fail(/* @__PURE__ */ new Error("Request aborted"));
		options.signal?.addEventListener("abort", onAbort, { once: true });
		const timer = setTimeout(() => {
			fail(/* @__PURE__ */ new Error(`Request timed out after ${timeoutMs}ms`));
		}, timeoutMs);
		tunnelReq = nodeHTTP.request({
			host: WEBSHARE_HOST,
			port: WEBSHARE_PORT,
			method: "CONNECT",
			path: `${host}:${port}`,
			headers: {
				Host: `${host}:${port}`,
				"Proxy-Authorization": `Basic ${authHeader}`
			},
			timeout: timeoutMs
		});
		tunnelReq.on("connect", (res, socket) => {
			if (res.statusCode !== 200) {
				socket.destroy();
				return fail(/* @__PURE__ */ new Error(`Unsuccessful tunnel response: HTTP ${res.statusCode} ${res.statusMessage ?? ""}`));
			}
			tlsSock = tls.connect({
				socket,
				servername: host
			}, () => {
				const hdrs = {
					Host: host,
					Connection: "close",
					...options.headers ?? {}
				};
				if (bodyBuf && !hdrs["Content-Length"]) hdrs["Content-Length"] = String(bodyBuf.length);
				const head = `${method} ${reqPath} HTTP/1.1\r\n` + Object.entries(hdrs).map(([k, v]) => `${k}: ${v}`).join("\r\n") + "\r\n\r\n";
				tlsSock.write(head);
				if (bodyBuf) tlsSock.write(bodyBuf);
			});
			const chunks = [];
			tlsSock.on("data", (chunk) => chunks.push(chunk));
			tlsSock.on("error", (err) => fail(err));
			tlsSock.on("end", () => {
				const raw = Buffer.concat(chunks);
				const sep = raw.indexOf("\r\n\r\n");
				if (sep === -1) return fail(/* @__PURE__ */ new Error("Invalid HTTP response"));
				const headerText = raw.subarray(0, sep).toString("latin1");
				const rawBody = raw.subarray(sep + 4);
				const lines = headerText.split("\r\n");
				const m = (lines[0] ?? "HTTP/1.1 500 Internal Error").match(/^HTTP\/\d\.\d\s+(\d+)\s*(.*)$/);
				const status = m ? parseInt(m[1], 10) : 500;
				const statusText = m ? m[2] : "";
				const bodyBufDecoded = lines.some((l) => /^transfer-encoding:\s*chunked/i.test(l)) ? decodeChunkedBody(rawBody) : rawBody;
				succeed({
					ok: status >= 200 && status < 300,
					status,
					statusText,
					text: bodyBufDecoded.toString("utf8")
				});
			});
		});
		tunnelReq.on("error", (err) => fail(/* @__PURE__ */ new Error(`Upstream connection error: ${err.message}`)));
		tunnelReq.on("timeout", () => fail(/* @__PURE__ */ new Error("Upstream connection timed out")));
		tunnelReq.end();
	});
}
async function fetchProxyIp(timeoutMs = 4500) {
	try {
		const res = await proxyHttpsRequest("https://api.ipify.org?format=json", {
			method: "GET",
			headers: { Accept: "application/json" },
			timeoutMs
		});
		if (!res.ok) return void 0;
		const json = JSON.parse(res.text);
		return typeof json.ip === "string" ? json.ip : void 0;
	} catch {
		return;
	}
}
function hasGasIncrease(before, after) {
	return before !== null && after !== null && after > before;
}
function faucetRejection(body) {
	const message = typeof body.error === "string" ? body.error : typeof body.message === "string" ? body.message : "";
	if (body.ok === false || body.ok === 0 || body.ok === -1 || body.success === false || body.error) return message || "GoodDollar rejected the gas request";
	if (/\b(enough|sufficient)\s+(gas|balance|funds)\b|\b(balance|gas)\s+is\s+(enough|sufficient)\b/i.test(message)) return `GoodDollar says gas is sufficient; no new gas transfer: ${message}`;
	return null;
}
function selfTopUpGasLimit(estimate) {
	return estimate * 105n / 100n;
}
function canAffordSelfTopUp(balance, gasLimit, gasPrice) {
	if (balance === null || gasLimit <= 0n || gasPrice <= 0n) return false;
	return balance >= selfTopUpGasLimit(gasLimit) * gasPrice;
}
var ENOUGH_GAS_PREFIX = "ENOUGH_GAS:";
var NO_GAS_SENT_PREFIX = "NO_GAS_SENT:";
/** Marker for a no-send answer, chosen from the wallet's balance after the request (wei, as text). */
function noSendPrefix(balanceAfter) {
	return balanceAfter === "0" ? NO_GAS_SENT_PREFIX : ENOUGH_GAS_PREFIX;
}
var RECENT_SEND_PREFIX = "RECENT_SEND:";
/** GoodDollar's own refusal for the same reason; asking again only renews the ban. */
var FAUCET_ABUSE_PREFIX = "faucet abuse";
var FAUCET_BLOCK_MS = 2592e5;
var FAUCET_BLOCK_MARGIN_MS = 9e5;
/**
* When the wallet may ask again (ms), or null when it may ask now: the later of
* the faucet's on-chain ban end (seconds) and 3 days after its last recorded coin send.
*/
function gasBlockedUntil(banUntilSec, lastSendMs, nowMs) {
	const ban = banUntilSec === null ? 0 : Number(banUntilSec) * 1e3;
	const send = lastSendMs === null ? 0 : lastSendMs + FAUCET_BLOCK_MS + FAUCET_BLOCK_MARGIN_MS;
	const until = Math.max(ban, send);
	return until > nowMs ? until : null;
}
function recentSendNote(untilMs) {
	return `${RECENT_SEND_PREFIX} কয়েন তোলার ৩ দিন হয়নি বা GoodDollar আটকে রেখেছে — নতুন করে চাওয়া হয়নি (until=${new Date(untilMs).toISOString()})`;
}
`${encodeURIComponent(ENOUGH_GAS_PREFIX)}${encodeURIComponent(NO_GAS_SENT_PREFIX)}${encodeURIComponent(RECENT_SEND_PREFIX)}${encodeURIComponent(FAUCET_ABUSE_PREFIX)}`;
/** The proxy refused to open a tunnel, so the request never reached the faucet. */
function isProxyTunnelFailure(e) {
	const m = String(e?.message || e);
	return /unsuccessful tunnel|tunnel failed|proxy|\b402\b|407/i.test(m);
}
function spreadAcrossJobs(jobs, lanes, rand = Math.random) {
	if (jobs.length <= 1) return jobs;
	const front = Math.min(jobs.length, Math.max(1, lanes));
	const start = Math.floor(rand() * front) % front;
	return [...jobs.slice(start), ...jobs.slice(0, start)];
}
function selectGasJobs(jobs) {
	const exclusive = jobs.filter((job) => job.exclusive_priority === true);
	return exclusive.length > 0 ? exclusive : jobs;
}
var GAS_SKIP_DAYS = { base: 30 };
var GAS_SKIPPED_NOTE = "ENOUGH_GAS: আগেই গ্যাস আনা হয়েছে — নতুন করে চাওয়া হয়নি";
function gasSkipDays(network) {
	return GAS_SKIP_DAYS[network] ?? 0;
}
/** Splits a wallet list into wallets to request and wallets that already got gas. */
function splitAlreadyDelivered(wallets, delivered) {
	const got = /* @__PURE__ */ new Set();
	for (const w of delivered) got.add(w.toLowerCase());
	const fresh = [], skipped = [];
	for (const w of wallets) (got.has(w.toLowerCase()) ? skipped : fresh).push(w);
	return {
		fresh,
		skipped
	};
}
function getStore() {
	if (!globalThis.__gasLoaderStore) globalThis.__gasLoaderStore = {
		jobs: /* @__PURE__ */ new Map(),
		queues: /* @__PURE__ */ new Map(),
		delivered: /* @__PURE__ */ new Map(),
		running: false,
		proxyDown: false,
		proxyError: null
	};
	return globalThis.__gasLoaderStore;
}
var FAUCET_ADDRESSES = {
	celo: "0x4F93Fa058b03953C851eFaA2e4FC5C34afDFAb84",
	xdc: "0x7344Da1Be296f03fbb8082aDaC5696058B5a9bd9",
	fuse: "0x01ab5966C1d742Ae0CFF7f14cC0F4D85156e83d9",
	base: "0x51A073a0F910B3902a98a584397101211F01d81F"
};
var BANS_CALL_PREFIX = id("bans(address)").slice(0, 10);
var FAUCET_ABI = ["function canTop(address) view returns (bool)", "function topWallet(address)"];
var GD_FAUCET_URL = "https://goodserver.gooddollar.org/verify/topWallet";
var CHAIN_IDS = {
	celo: 42220,
	xdc: 50,
	fuse: 122,
	base: 8453
};
var NATIVE_LABEL = {
	celo: "CELO",
	xdc: "XDC",
	fuse: "FUSE",
	base: "ETH"
};
var RPC_POOLS = {
	celo: [
		"https://forno.celo.org",
		"https://rpc.ankr.com/celo",
		"https://celo.drpc.org"
	],
	xdc: [
		"https://rpc.ankr.com/xdc",
		"https://erpc.xinfin.network",
		"https://rpc.xinfin.network"
	],
	fuse: ["https://rpc.fuse.io", "https://fuse.drpc.org"],
	base: [
		"https://mainnet.base.org",
		"https://base.drpc.org",
		"https://base-rpc.publicnode.com",
		"https://1rpc.io/base"
	]
};
var rpcCursor$1 = 0;
function pickRpc(network) {
	const pool = RPC_POOLS[network];
	return pool[rpcCursor$1++ % pool.length];
}
var RPC_TIMEOUT_MS = 6e3;
var SELF_TOPUP_BUDGET_MS = 25e3;
var FAUCET_REQUEST_TIMEOUT_MS = 3e4;
var BALANCE_VERIFY_ATTEMPTS = 10;
var BALANCE_VERIFY_DELAY_MS = 1500;
var PARALLEL_LANES = 20;
function isRetryableFailure(errorMsg) {
	const msg = errorMsg || "";
	if (msg.startsWith("ENOUGH_GAS:")) return false;
	if (msg.startsWith("NO_GAS_SENT:")) return false;
	if (msg.startsWith("RECENT_SEND:")) return false;
	if (msg.startsWith("faucet abuse")) return false;
	return true;
}
async function getNativeBalanceWei(address, network) {
	const pool = RPC_POOLS[network];
	for (let i = 0; i < pool.length; i++) {
		const url = pickRpc(network);
		try {
			const res = await fetch(url, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					jsonrpc: "2.0",
					id: 1,
					method: "eth_getBalance",
					params: [address, "latest"]
				}),
				signal: AbortSignal.timeout(RPC_TIMEOUT_MS)
			});
			const json = await res.json();
			if (res.ok && !json?.error && typeof json?.result === "string") return BigInt(json.result);
		} catch {}
	}
	return null;
}
async function getFaucetBanUntil(address, network) {
	if (network === "base") return null;
	const data = BANS_CALL_PREFIX + address.toLowerCase().replace(/^0x/, "").padStart(64, "0");
	const pool = RPC_POOLS[network];
	for (let i = 0; i < pool.length; i++) {
		const url = pickRpc(network);
		try {
			const res = await fetch(url, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					jsonrpc: "2.0",
					id: 1,
					method: "eth_call",
					params: [{
						to: FAUCET_ADDRESSES[network],
						data
					}, "latest"]
				}),
				signal: AbortSignal.timeout(RPC_TIMEOUT_MS)
			});
			const json = await res.json();
			if (res.ok && !json?.error && typeof json?.result === "string" && json.result.length > 2) return BigInt(json.result);
		} catch {}
	}
	return null;
}
async function waitForBalanceIncrease(address, before, network) {
	let after = null;
	for (let i = 0; i < BALANCE_VERIFY_ATTEMPTS; i++) {
		await new Promise((r) => setTimeout(r, BALANCE_VERIFY_DELAY_MS));
		after = await getNativeBalanceWei(address, network);
		if (hasGasIncrease(before, after)) {
			if (before === null || after === null) continue;
			return {
				increased: true,
				before: before.toString(),
				after: after.toString()
			};
		}
	}
	return {
		increased: false,
		before: before === null ? null : before.toString(),
		after: after === null ? null : after.toString()
	};
}
async function findIncomingTxHash(address, network, lookback = 25) {
	try {
		const rpc = pickRpc(network);
		const head = await fetch(rpc, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				jsonrpc: "2.0",
				id: 1,
				method: "eth_blockNumber",
				params: []
			}),
			signal: AbortSignal.timeout(RPC_TIMEOUT_MS)
		}).then((r) => r.json());
		if (typeof head?.result !== "string") return null;
		const latest = parseInt(head.result, 16);
		const target = address.toLowerCase();
		for (let i = 0; i < lookback; i++) {
			const blockHex = "0x" + (latest - i).toString(16);
			const txs = (await fetch(rpc, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					jsonrpc: "2.0",
					id: 1,
					method: "eth_getBlockByNumber",
					params: [blockHex, true]
				}),
				signal: AbortSignal.timeout(RPC_TIMEOUT_MS)
			}).then((r) => r.json()))?.result?.transactions;
			if (!Array.isArray(txs)) continue;
			for (const tx of txs) if (typeof tx?.to === "string" && tx.to.toLowerCase() === target && tx.value && tx.value !== "0x0" && tx.value !== "0x") return tx.hash || null;
		}
	} catch {}
	return null;
}
async function selfTopUp(account, network, before, privateKey) {
	if (network === "base" || !privateKey) return null;
	try {
		const provider = new JsonRpcProvider(pickRpc(network), CHAIN_IDS[network], {
			staticNetwork: true,
			batchMaxCount: 1
		});
		const signer = new Wallet(privateKey, provider);
		if (signer.address.toLowerCase() !== account.toLowerCase()) return null;
		const faucet = new Contract(FAUCET_ADDRESSES[network], FAUCET_ABI, signer);
		if (!await faucet.canTop(account).catch(() => true)) return {
			ok: false,
			error: "GoodDollar faucet limit reached for this wallet (canTop=false)"
		};
		const gas = BigInt(await faucet.topWallet.estimateGas(account));
		const fee = await provider.getFeeData();
		const gasPrice = fee.gasPrice ?? fee.maxFeePerGas ?? 0n;
		if (!canAffordSelfTopUp(before, gas, gasPrice)) return null;
		const tx = await faucet.topWallet(account, {
			gasLimit: selfTopUpGasLimit(gas),
			gasPrice
		});
		const receipt = await tx.wait(1, 2e4);
		if (!receipt || receipt.status !== 1) return {
			ok: false,
			txHash: tx.hash,
			error: "Self faucet call reverted"
		};
		const after = await getNativeBalanceWei(account, network);
		if (!hasGasIncrease(before, after)) return {
			ok: false,
			txHash: tx.hash,
			error: `Self faucet call mined but balance did not increase (before=${before}, after=${after})`
		};
		return {
			ok: true,
			txHash: tx.hash
		};
	} catch (e) {
		return {
			ok: false,
			error: `Self faucet call failed: ${String(e?.shortMessage || e?.message || e).slice(0, 200)}`
		};
	}
}
async function callFaucet(account, network, privateKey, signal) {
	const ipPromise = fetchProxyIp(4500);
	const beforeBalance = await getNativeBalanceWei(account, network);
	const chainId = CHAIN_IDS[network];
	const nativeLabel = NATIVE_LABEL[network];
	const self = await Promise.race([selfTopUp(account, network, beforeBalance, privateKey), new Promise((r) => setTimeout(() => r({
		ok: false,
		error: "Self faucet call timed out"
	}), SELF_TOPUP_BUDGET_MS))]);
	const ip = await ipPromise;
	if (self?.ok) return {
		ok: true,
		ip,
		txHash: self.txHash
	};
	const selfNote = self?.error ? ` | ${self.error}` : "";
	let res;
	try {
		res = await proxyHttpsRequest(GD_FAUCET_URL, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				Accept: "application/json",
				"User-Agent": "Mozilla/5.0 (Linux; Android 13; SM-A536B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36",
				Origin: "https://wallet.gooddollar.org",
				Referer: "https://wallet.gooddollar.org/"
			},
			body: JSON.stringify({
				account,
				chainId
			}),
			timeoutMs: FAUCET_REQUEST_TIMEOUT_MS,
			signal
		});
	} catch (e) {
		if (isProxyTunnelFailure(e)) return {
			ok: false,
			proxyDown: true,
			error: String(e?.message || e)
		};
		return {
			ok: false,
			ip,
			error: String(e?.message || e)
		};
	}
	let body = null;
	try {
		body = JSON.parse(res.text);
	} catch {
		body = { raw: res.text };
	}
	if (!res.ok) return {
		ok: false,
		ip,
		error: typeof body?.error === "string" && body.error || typeof body?.message === "string" && body.message || `HTTP ${res.status}: ${res.text.slice(0, 200)}`
	};
	const resultObj = body?.result;
	const txHash = typeof body?.hash === "string" && body.hash || typeof body?.transactionHash === "string" && body.transactionHash || typeof body?.txHash === "string" && body.txHash || typeof resultObj?.transactionHash === "string" && resultObj.transactionHash || typeof resultObj?.hash === "string" && resultObj.hash || null;
	const rejection = body && typeof body === "object" ? faucetRejection(body) : null;
	if (rejection) return {
		ok: false,
		ip,
		error: rejection
	};
	const confirmation = await waitForBalanceIncrease(account, beforeBalance, network);
	if (!confirmation.increased) return {
		ok: false,
		ip,
		txHash: txHash || void 0,
		error: `${noSendPrefix(confirmation.after)} Gas delivery not confirmed: GoodDollar replied ${res.text.slice(0, 200)}, but ${nativeLabel} balance did not increase (before=${confirmation.before ?? "unknown"}, after=${confirmation.after ?? "unknown"})${selfNote}`
	};
	let finalHash = txHash;
	if (!finalHash) finalHash = await findIncomingTxHash(account, network);
	return {
		ok: true,
		ip,
		txHash: finalHash || void 0
	};
}
function recordDelivered(ownerId, network, walletAddress) {
	const store = getStore();
	const key = `${ownerId}:${network}`;
	let map = store.delivered.get(key);
	if (!map) {
		map = /* @__PURE__ */ new Map();
		store.delivered.set(key, map);
	}
	map.set(walletAddress.toLowerCase(), Date.now());
}
function recomputeJob(job, queue) {
	let done = 0;
	let failed = 0;
	let pending = 0;
	let processing = 0;
	for (const q of queue) if (q.status === "success") done += 1;
	else if (q.status === "failed") failed += 1;
	else if (q.status === "processing") processing += 1;
	else pending += 1;
	const now = (/* @__PURE__ */ new Date()).toISOString();
	job.done = done;
	job.failed = failed;
	job.updated_at = now;
	if (pending === 0 && processing === 0 && queue.length > 0) {
		const retryable = queue.filter((q) => q.status === "failed" && isRetryableFailure(q.error_message));
		if (retryable.length > 0 && job.retry_round < job.max_retries) {
			for (const q of retryable) {
				q.status = "pending";
				q.tx_hash = null;
				q.proxy_ip = null;
				q.error_message = null;
				q.processed_at = null;
				q.retried = true;
				q.updated_at = now;
			}
			job.failed = queue.filter((q) => q.status === "failed").length;
			job.retry_round += 1;
			job.status = "running";
			job.finished_at = null;
			return;
		}
		for (const q of queue) q.private_key = null;
		job.status = "completed";
		job.finished_at = now;
	} else job.status = "running";
}
function claimNextItem() {
	const store = getStore();
	const activeJobs = Array.from(store.jobs.values()).filter((j) => j.status === "pending" || j.status === "running").sort((a, b) => a.updated_at.localeCompare(b.updated_at));
	if (activeJobs.length === 0) return null;
	const ordered = spreadAcrossJobs(selectGasJobs(activeJobs), PARALLEL_LANES);
	const now = (/* @__PURE__ */ new Date()).toISOString();
	for (const job of ordered) {
		const candidates = (store.queues.get(job.id) ?? []).filter((q) => q.status === "pending").slice(0, 60);
		if (candidates.length === 0) continue;
		const item = candidates[Math.floor(Math.random() * candidates.length)];
		item.status = "processing";
		item.attempts += 1;
		item.updated_at = now;
		if (job.status === "pending") job.status = "running";
		job.updated_at = now;
		return {
			job,
			item
		};
	}
	return null;
}
function kickWorker() {
	const store = getStore();
	if (store.running) return;
	store.running = true;
	store.proxyDown = false;
	store.proxyError = null;
	const run = async () => {
		try {
			const lane = async () => {
				let lastDelay = 0;
				let misses = 0;
				while (!store.proxyDown) {
					if (lastDelay > 0) await new Promise((r) => setTimeout(r, lastDelay));
					const claimed = claimNextItem();
					if (!claimed) {
						if (++misses >= 3) return;
						lastDelay = 300;
						continue;
					}
					misses = 0;
					const { job, item } = claimed;
					const ac = new AbortController();
					const timer = setTimeout(() => ac.abort(), 9e4);
					let result;
					try {
						const until = gasBlockedUntil(await getFaucetBanUntil(item.wallet_address, job.network), null, Date.now());
						result = until !== null ? {
							ok: false,
							error: recentSendNote(until)
						} : await callFaucet(item.wallet_address, job.network, item.private_key, ac.signal);
					} catch (e) {
						result = {
							ok: false,
							error: String(e?.message || e)
						};
					} finally {
						clearTimeout(timer);
					}
					if (result.proxyDown) {
						store.proxyDown = true;
						store.proxyError = result.error || "Webshare proxy tunnel refused the connection";
						item.status = "pending";
						item.updated_at = (/* @__PURE__ */ new Date()).toISOString();
						return;
					}
					const now = (/* @__PURE__ */ new Date()).toISOString();
					item.status = result.ok ? "success" : "failed";
					item.tx_hash = result.txHash ?? null;
					item.proxy_ip = result.ip ?? null;
					item.error_message = result.ok ? null : result.error || "unknown";
					item.processed_at = now;
					item.updated_at = now;
					if (result.ok) {
						item.private_key = null;
						recordDelivered(job.owner_user_id, job.network, item.wallet_address);
					}
					recomputeJob(job, store.queues.get(job.id) ?? []);
					lastDelay = job.delay_ms;
				}
			};
			await Promise.all(Array.from({ length: PARALLEL_LANES }, lane));
		} finally {
			store.running = false;
			if (!store.proxyDown && Array.from(store.jobs.values()).some((j) => j.status === "pending" || j.status === "running")) setTimeout(() => kickWorker(), 200);
		}
	};
	run();
}
function createGasJob(input) {
	const store = getStore();
	const seen = /* @__PURE__ */ new Set();
	const valid = [];
	for (const w of input.wallets) {
		if (typeof w !== "string" || !/^0x[a-fA-F0-9]{40}$/.test(w)) continue;
		const lower = w.toLowerCase();
		if (seen.has(lower)) continue;
		seen.add(lower);
		valid.push(w);
	}
	let fresh = valid;
	let skipped = [];
	const skipDays = gasSkipDays(input.network);
	if (skipDays > 0) {
		const cutoff = Date.now() - skipDays * 24 * 60 * 60 * 1e3;
		const delivMap = store.delivered.get(`${input.ownerId}:${input.network}`);
		const alreadyDelivered = [];
		if (delivMap) {
			for (const [addr, ts] of delivMap.entries()) if (ts >= cutoff) alreadyDelivered.push(addr);
		}
		({fresh, skipped} = splitAlreadyDelivered(valid, alreadyDelivered));
	}
	const now = (/* @__PURE__ */ new Date()).toISOString();
	const jobId = randomUUID();
	const job = {
		id: jobId,
		owner_user_id: input.ownerId,
		batch_name: input.batchName,
		network: input.network,
		total: valid.length,
		done: 0,
		failed: skipped.length,
		status: fresh.length > 0 ? "pending" : "completed",
		delay_ms: Math.max(0, Math.min(15e3, Number(input.delayMs) || 3e3)),
		retry_round: 0,
		max_retries: 2,
		exclusive_priority: false,
		created_at: now,
		updated_at: now,
		finished_at: fresh.length > 0 ? null : now
	};
	const keys = input.walletKeys ?? {};
	const queue = fresh.map((w) => ({
		id: randomUUID(),
		job_id: jobId,
		wallet_address: w,
		status: "pending",
		tx_hash: null,
		proxy_ip: null,
		error_message: null,
		processed_at: null,
		retried: false,
		attempts: 0,
		created_at: now,
		updated_at: now,
		private_key: keys[w.toLowerCase()] ?? null
	}));
	for (const w of skipped) queue.push({
		id: randomUUID(),
		job_id: jobId,
		wallet_address: w,
		status: "failed",
		tx_hash: null,
		proxy_ip: null,
		error_message: GAS_SKIPPED_NOTE,
		processed_at: now,
		retried: false,
		attempts: 0,
		created_at: now,
		updated_at: now,
		private_key: null
	});
	store.jobs.set(jobId, job);
	store.queues.set(jobId, queue);
	if (fresh.length > 0) kickWorker();
	return {
		job,
		invalid: input.wallets.length - valid.length,
		skipped: skipped.length
	};
}
function getOwnerGasJob(ownerId, jobId) {
	const store = getStore();
	let target = null;
	if (jobId) {
		const candidate = store.jobs.get(jobId);
		if (candidate && candidate.owner_user_id === ownerId) target = candidate;
	} else target = Array.from(store.jobs.values()).filter((j) => j.owner_user_id === ownerId).sort((a, b) => b.created_at.localeCompare(a.created_at))[0] ?? null;
	if (!target) return {
		job: null,
		wallets: [],
		worker_error: store.proxyError ?? null
	};
	const wallets = (store.queues.get(target.id) ?? []).map((q) => ({
		wallet_address: q.wallet_address,
		status: q.status,
		tx_hash: q.tx_hash,
		error_message: q.error_message,
		processed_at: q.processed_at,
		retried: q.retried
	}));
	return {
		job: {
			id: target.id,
			total: target.total,
			done: target.done,
			failed: target.failed,
			status: target.status,
			delay_ms: target.delay_ms,
			batch_name: target.batch_name,
			network: target.network,
			created_at: target.created_at,
			finished_at: target.finished_at
		},
		wallets,
		worker_error: store.proxyError ?? null
	};
}
function cancelOwnerGasJob(ownerId, jobId) {
	const store = getStore();
	const job = store.jobs.get(jobId);
	if (!job || job.owner_user_id !== ownerId) return null;
	const queue = store.queues.get(jobId) ?? [];
	const now = (/* @__PURE__ */ new Date()).toISOString();
	let cancelled = 0;
	let done = 0;
	let failed = 0;
	for (const q of queue) {
		q.private_key = null;
		if (q.status === "pending" || q.status === "processing") {
			q.status = "failed";
			q.error_message = "Cancelled by user";
			q.processed_at = now;
			q.updated_at = now;
			cancelled += 1;
		}
		if (q.status === "success") done += 1;
		else if (q.status === "failed") failed += 1;
	}
	job.done = done;
	job.failed = failed;
	job.retry_round = 999;
	job.status = "completed";
	job.finished_at = now;
	job.updated_at = now;
	return {
		ok: true,
		cancelled,
		done,
		failed,
		total: queue.length
	};
}
var Route$12 = createFileRoute("/api/gas-loader")({ server: { handlers: { POST: async ({ request }) => {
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
	const delayMs = Math.max(0, Math.min(15e3, Number(body.delay_ms ?? 3e3)));
	const batchName = typeof body.batch_name === "string" ? body.batch_name.trim() : "";
	const rawNet = body.network;
	const network = rawNet === "xdc" || rawNet === "fuse" || rawNet === "base" ? rawNet : "celo";
	if (!batchName || batchName.length > 80) return Response.json({ error: "batch_name is required (1-80 characters)" }, { status: 400 });
	if (wallets.length === 0) return Response.json({ error: "no valid wallet addresses provided" }, { status: 400 });
	if (!getWebshareConfig()) return Response.json({ error: "Webshare proxy সেট করা নেই (WEBSHARE_PROXY_USERNAME / WEBSHARE_PROXY_PASSWORD দরকার)।" }, {
		status: 503,
		headers: { "Cache-Control": "no-store" }
	});
	const result = createGasJob({
		ownerId: user.uid,
		batchName,
		network,
		delayMs,
		wallets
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
var Route$11 = createFileRoute("/api/gas-loader-cancel")({ server: { handlers: { POST: async ({ request }) => {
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
function readEncryptionKey() {
	let raw = processModule.env.DAILY_CLAIM_ENCRYPTION_KEY?.trim() ?? "";
	if (!raw) try {
		const envPath = path.resolve(processModule.cwd(), ".env.local");
		if (fs.existsSync(envPath)) {
			const text = fs.readFileSync(envPath, "utf8");
			for (const line of text.split(/\r?\n/)) {
				const t = line.trim();
				if (t.startsWith("DAILY_CLAIM_ENCRYPTION_KEY=")) {
					raw = t.slice(27).trim();
					if (raw && !processModule.env.DAILY_CLAIM_ENCRYPTION_KEY) processModule.env.DAILY_CLAIM_ENCRYPTION_KEY = raw;
					break;
				}
			}
		}
	} catch {}
	if (!raw) throw new Error("DAILY_CLAIM_ENCRYPTION_KEY is not configured");
	return crypto$1.createHash("sha256").update(raw).digest();
}
function encryptOwnerSecret(ownerUid, plaintext) {
	const key = readEncryptionKey();
	const iv = crypto$1.randomBytes(12);
	const cipher = crypto$1.createCipheriv("aes-256-gcm", key, iv);
	cipher.setAAD(Buffer.from(`uid:${ownerUid}`, "utf8"));
	const enc = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
	const tag = cipher.getAuthTag();
	return `v1:${iv.toString("base64url")}.${tag.toString("base64url")}.${enc.toString("base64url")}`;
}
function decryptOwnerSecret(ownerUid, ciphertext) {
	try {
		if (!ciphertext.startsWith("v1:")) return null;
		const parts = ciphertext.slice(3).split(".");
		if (parts.length !== 3) return null;
		const iv = Buffer.from(parts[0], "base64url");
		const tag = Buffer.from(parts[1], "base64url");
		const enc = Buffer.from(parts[2], "base64url");
		const key = readEncryptionKey();
		const decipher = crypto$1.createDecipheriv("aes-256-gcm", key, iv);
		decipher.setAAD(Buffer.from(`uid:${ownerUid}`, "utf8"));
		decipher.setAuthTag(tag);
		return Buffer.concat([decipher.update(enc), decipher.final()]).toString("utf8");
	} catch {
		return null;
	}
}
var Route$10 = createFileRoute("/api/gas-loader-crypto")({ server: { handlers: { POST: async ({ request }) => {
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
var Route$9 = createFileRoute("/api/gas-loader-status")({ server: { handlers: {
	GET: ({ request }) => handleStatus(request),
	POST: ({ request }) => handleStatus(request)
} } });
var GD_NETWORKS = {
	celo: {
		id: "celo",
		label: "Celo",
		chainId: 42220,
		rpc: "https://forno.celo.org",
		rpcs: [
			"https://forno.celo.org",
			"https://rpc.ankr.com/celo",
			"https://celo.drpc.org"
		],
		identityAddress: "0xC361A6E67822a0EDc17D899227dd9FC50BD62F42",
		ubiSchemeAddress: "0x43d72Ff17701B2DA814620735C39C620Ce0ea4A1",
		gdTokenAddress: "0x62B8B11039FcfE5aB0C56E502b1C372A3d2a9c7A",
		explorerTxBase: "https://celoscan.io/tx/",
		gdDecimals: 18
	},
	xdc: {
		id: "xdc",
		label: "XDC",
		chainId: 50,
		rpc: "https://erpc.xinfin.network",
		rpcs: [
			"https://erpc.xinfin.network",
			"https://rpc.xinfin.network",
			"https://rpc1.xinfin.network",
			"https://rpc.ankr.com/xdc",
			"https://erpc.xdcrpc.com",
			"https://xdc.public-rpc.com"
		],
		identityAddress: "0x27a4a02C9ed591E1a86e2e5D05870292c34622C9",
		ubiSchemeAddress: "0x22867567E2D80f2049200E25C6F31CB6Ec2F0faf",
		gdTokenAddress: "0xEC2136843a983885AebF2feB3931F73A8eBEe50c",
		explorerTxBase: "https://xdcscan.com/tx/",
		gdDecimals: 18
	},
	fuse: {
		id: "fuse",
		label: "Fuse",
		chainId: 122,
		rpc: "https://rpc.fuse.io",
		rpcs: ["https://rpc.fuse.io", "https://fuse.drpc.org"],
		identityAddress: "0x2F9C28de9e6d44b71B91b8BA337A5D82e308E7BE",
		ubiSchemeAddress: "0xd253A5203817225e9768C05E5996d642fb96bA86",
		gdTokenAddress: "0x495d133B938596C9984d462F007B676bDc57eCEC",
		explorerTxBase: "https://explorer.fuse.io/tx/",
		gdDecimals: 2
	}
};
function resolveNetwork(input) {
	const v = typeof input === "string" ? input.toLowerCase().trim() : "";
	if (v === "xdc") return GD_NETWORKS.xdc;
	if (v === "fuse") return GD_NETWORKS.fuse;
	return GD_NETWORKS.celo;
}
var CLAIM_EVIDENCE_ABI = ["function periodStart() view returns (uint256)", "function lastClaimed(address) view returns (uint256)"];
var TRANSFER_TOPIC = "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef";
function claimedInPeriod(last, start, timestamp) {
	if (start <= 0n || timestamp < start || last <= 0n || last > timestamp) return false;
	return last >= start + (timestamp - start) / 86400n * 86400n;
}
function receivedGd(logs, wallet, token) {
	const recipient = "0x" + "0".repeat(24) + wallet.slice(2).toLowerCase();
	return logs.some((log) => {
		const topics = (log.topics || []).map((topic) => String(topic).toLowerCase());
		if (String(log.address).toLowerCase() !== token.toLowerCase() || topics[0] !== TRANSFER_TOPIC || topics[2] !== recipient) return false;
		try {
			return BigInt(log.data || "0x0") > 0n;
		} catch {
			return false;
		}
	});
}
async function verifyPriorClaim(ubi, provider, wallet) {
	try {
		const block = await provider.getBlock("latest");
		if (!block) return false;
		const options = { blockTag: block.number };
		const [start, last] = await Promise.all([ubi.periodStart(options), ubi.lastClaimed(wallet, options)]);
		return claimedInPeriod(BigInt(last), BigInt(start), BigInt(block.timestamp));
	} catch {
		return false;
	}
}
/** Network-node hiccups (not wallet problems) that are safe to retry on another node. */
function isTransientRpcError(msg) {
	const m = (msg || "").toLowerCase();
	return /server response (5\d\d|429)|bad gateway|service unavailable|internal server error|timeout|timed out|missing response|network error|econnreset|socket hang up|failed to detect network|could not coalesce|missing revert data|rate limit|usage limit|header not found|cannot parse json-rpc|receipt pending|nonce too low|already known|replacement/.test(m);
}
/**
* A retry is safe even after a broadcast: the earlier transaction is looked up
* first, and the contract refuses a second claim in the same period.
*/
function shouldRequeueClaim(status, error, attemptsBefore) {
	return status === "failed" && isTransientRpcError(error) && attemptsBefore + 1 < 5;
}
var jobs = /* @__PURE__ */ new Map();
var clientBatchToJob = /* @__PURE__ */ new Map();
var runningJobs = /* @__PURE__ */ new Set();
var UBI_ABI = [
	...CLAIM_EVIDENCE_ABI,
	"function claim() returns (uint256)",
	"function checkEntitlement(address member) view returns (uint256)",
	"function checkEntitlement() view returns (uint256)"
];
var IDENTITY_ABI = ["function isWhitelisted(address account) view returns (bool)"];
var MULTICALL3_ADDRESS = "0xcA11bde05977b3631167028862bE2a173976CA11";
var MULTICALL3_ABI = ["function tryAggregate(bool requireSuccess, tuple(address target, bytes callData)[] calls) returns (tuple(bool success, bytes returnData)[])"];
var identityIface = new Interface(["function isWhitelisted(address account) view returns (bool)"]);
var erc20Iface = new Interface(["function balanceOf(address) view returns (uint256)"]);
var ubiIface = new Interface(["function checkEntitlement(address member) view returns (uint256)"]);
var CONCURRENCY = 24;
var READ_TIMEOUT_MS = 1e4;
var SEND_TIMEOUT_MS = 15e3;
var RECEIPT_TIMEOUT_MS = 3e4;
var MAX_JOBS = 100;
var providerPools = {};
var rpcCursor = 0;
function providerFor(net) {
	let pool = providerPools[net];
	if (!pool) {
		const cfg = GD_NETWORKS[net];
		pool = (cfg.rpcs?.length ? cfg.rpcs : [cfg.rpc]).map((u) => new JsonRpcProvider(u, cfg.chainId, {
			staticNetwork: true,
			batchMaxCount: 1
		}));
		providerPools[net] = pool;
	}
	return pool[rpcCursor++ % pool.length];
}
function withTimeout(p, ms, label) {
	let t;
	return Promise.race([p, new Promise((_, rej) => {
		t = setTimeout(() => rej(/* @__PURE__ */ new Error(`${label} timeout`)), ms);
	})]).finally(() => clearTimeout(t));
}
function classifyError(err) {
	const e = err;
	const raw = (e?.message || e?.shortMessage || e?.reason || String(err) || "").toLowerCase();
	if (raw.includes("no entitlement") || raw.includes("already claimed") || raw.includes("alreadyclaim") || raw.includes("claim no-op")) return "already";
	if (raw.includes("insufficient funds") || raw.includes("insufficient balance") || raw.includes("gas required exceeds") || e?.code === "INSUFFICIENT_FUNDS") return "gas";
	if (raw.includes("not whitelisted") || raw.includes("whitelist") || raw.includes("identity") || raw.includes("not verified")) return "kyc";
	return "other";
}
function formatGasNeed(wei) {
	return Number(formatEther(wei)).toFixed(6).replace(/0+$/, "").replace(/\.$/, "");
}
function recomputeCounts(job) {
	let done = 0;
	let failed = 0;
	let needsGas = 0;
	let pending = 0;
	for (const w of job.wallets) if (w.status === "success") done++;
	else if (w.status === "pending" || w.status === "claiming") pending++;
	else {
		failed++;
		if (w.status === "failed_gas" || w.status === "needs_gas" || w.status === "waiting_gas") needsGas++;
	}
	job.total = job.wallets.length;
	job.done = done;
	job.failed = failed;
	job.needs_gas = needsGas;
	if (!job.uploading && pending === 0) {
		job.status = "completed";
		if (!job.finished_at) job.finished_at = (/* @__PURE__ */ new Date()).toISOString();
	}
}
async function readEntitlement(ubi, address) {
	try {
		const value = await ubi["checkEntitlement(address)"].staticCall(address);
		return { amount: BigInt(value) };
	} catch (firstError) {
		try {
			const value = await ubi["checkEntitlement()"].staticCall();
			return { amount: BigInt(value) };
		} catch {
			return { error: firstError };
		}
	}
}
async function claimOnce(net, row) {
	if (!row.private_key) return {
		status: "failed",
		error: "missing key"
	};
	try {
		const cfg = GD_NETWORKS[net];
		const provider = providerFor(net);
		const signer = new Wallet(row.private_key, provider);
		const ubi = new Contract(cfg.ubiSchemeAddress, UBI_ABI, signer);
		const identity = new Contract(cfg.identityAddress, IDENTITY_ABI, provider);
		const addr = row.wallet_address.toLowerCase();
		if (row.tx_hash) try {
			const prior = await withTimeout(provider.getTransactionReceipt(row.tx_hash), READ_TIMEOUT_MS, "receipt read");
			if (prior && prior.status === 1 && receivedGd([...prior.logs || []], addr, cfg.gdTokenAddress)) return {
				status: "success",
				txHash: row.tx_hash
			};
		} catch {}
		const [whitelistedRes, entitlement] = await Promise.allSettled([withTimeout(identity.isWhitelisted(addr), READ_TIMEOUT_MS, "whitelist read"), withTimeout(readEntitlement(ubi, addr), READ_TIMEOUT_MS, "entitlement read")]);
		if (whitelistedRes.status === "fulfilled" && whitelistedRes.value === false) return {
			status: "failed_kyc",
			error: "not whitelisted — transaction skipped"
		};
		if (entitlement.status === "fulfilled") {
			const ent = entitlement.value;
			if (typeof ent.amount === "bigint" && ent.amount === 0n) return {
				status: "already_claimed",
				error: "Already claimed in current on-chain period"
			};
			if (ent.error) {
				const cls = classifyError(ent.error);
				const msg = String(ent.error?.shortMessage || ent.error?.reason || ent.error?.message || "entitlement check failed").slice(0, 240);
				if (cls === "gas") return {
					status: "failed_gas",
					error: msg
				};
				if (cls === "kyc") return {
					status: "failed_kyc",
					error: msg
				};
			}
		}
		const [feeDataRes, estimatedGasRes, balanceRes] = await Promise.allSettled([
			withTimeout(provider.getFeeData(), READ_TIMEOUT_MS, "fee read"),
			withTimeout(ubi.claim.estimateGas(), READ_TIMEOUT_MS, "gas estimate"),
			withTimeout(provider.getBalance(addr), READ_TIMEOUT_MS, "balance read")
		]);
		let tx;
		try {
			if (estimatedGasRes.status === "rejected") throw estimatedGasRes.reason;
			if (feeDataRes.status === "rejected") throw feeDataRes.reason;
			const feeData = feeDataRes.value;
			const estimatedGas = BigInt(estimatedGasRes.value);
			const gasUnitPrice = feeData.gasPrice ?? feeData.maxFeePerGas;
			let gasLimit = estimatedGas * 120n / 100n;
			if (gasUnitPrice && balanceRes.status === "fulfilled") {
				const balance = balanceRes.value;
				if (balance < gasLimit * gasUnitPrice) gasLimit = estimatedGas * 105n / 100n;
				const required = gasLimit * gasUnitPrice;
				if (balance < required) return {
					status: "failed_gas",
					error: `insufficient ${cfg.label === "XDC" ? "XDC" : cfg.label === "Fuse" ? "FUSE" : "CELO"} for gas: has ${formatGasNeed(balance)}, needs about ${formatGasNeed(required)}`
				};
			}
			tx = await withTimeout(ubi.claim({
				gasLimit,
				...feeData.gasPrice ? { gasPrice: feeData.gasPrice } : {}
			}), SEND_TIMEOUT_MS, "claim send");
		} catch (e) {
			const cls = classifyError(e);
			const errObj = e;
			const msg = (errObj?.shortMessage || errObj?.reason || errObj?.message || "claim revert").slice(0, 240);
			if (cls === "gas") return {
				status: "failed_gas",
				error: msg
			};
			if (cls === "kyc") return {
				status: "failed_kyc",
				error: msg
			};
			if (cls === "already" && await verifyPriorClaim(ubi, provider, addr)) return {
				status: "already_claimed",
				error: "Verified claim in current on-chain period"
			};
			return {
				status: "failed",
				error: msg
			};
		}
		const classifyReceipt = (receipt) => {
			if (receipt && receipt.status === 1) {
				if (receivedGd([...receipt.logs || []], addr, cfg.gdTokenAddress)) return {
					status: "success",
					txHash: tx.hash
				};
				return {
					status: "failed",
					txHash: tx.hash,
					error: "Claim unconfirmed: no verified G$ transfer received"
				};
			}
			return {
				status: "failed",
				txHash: tx.hash,
				error: "tx reverted"
			};
		};
		try {
			return classifyReceipt(await tx.wait(1, RECEIPT_TIMEOUT_MS));
		} catch (e) {
			const msg = e instanceof Error ? e.message : String(e);
			if (/timeout/i.test(msg) && tx?.hash) {
				for (let i = 0; i < 4; i++) {
					await new Promise((r) => setTimeout(r, 3e3));
					try {
						const r = await withTimeout(providerFor(net).getTransactionReceipt(tx.hash), READ_TIMEOUT_MS, "receipt read");
						if (r) return classifyReceipt(r);
					} catch {}
				}
				return {
					status: "failed",
					txHash: tx.hash,
					error: "receipt pending — tx may have succeeded, check explorer"
				};
			}
			return {
				status: "failed",
				txHash: tx?.hash,
				error: msg.slice(0, 240)
			};
		}
	} catch (e) {
		const cls = classifyError(e);
		const msg = (e instanceof Error ? e.message : String(e)).slice(0, 240);
		if (cls === "gas") return {
			status: "failed_gas",
			error: msg
		};
		if (cls === "kyc") return {
			status: "failed_kyc",
			error: msg
		};
		return {
			status: "failed",
			error: msg
		};
	}
}
async function runJob(jobId) {
	if (runningJobs.has(jobId)) return;
	const job = jobs.get(jobId);
	if (!job || job.uploading) return;
	runningJobs.add(jobId);
	job.status = "running";
	const pickNext = () => {
		for (const w of job.wallets) if (w.status === "pending") {
			w.status = "claiming";
			return w;
		}
		return null;
	};
	try {
		const workers = Array.from({ length: Math.min(CONCURRENCY, Math.max(1, job.wallets.length)) }, async () => {
			while (true) {
				const w = pickNext();
				if (!w) break;
				let res = await claimOnce(job.network, w);
				for (let i = 0; i < 2 && res.status === "failed" && isTransientRpcError(res.error); i++) {
					await new Promise((r) => setTimeout(r, 1e3 * (i + 1)));
					if (res.txHash) w.tx_hash = res.txHash;
					res = await claimOnce(job.network, w);
				}
				if (shouldRequeueClaim(res.status, res.error, w.attempts)) {
					w.attempts += 1;
					w.tx_hash = res.txHash || w.tx_hash || null;
					w.error_message = (res.error || "").slice(0, 240);
					w.status = "pending";
				} else {
					w.attempts += 1;
					w.tx_hash = res.txHash || w.tx_hash || null;
					w.error_message = res.status === "success" ? null : (res.error || "unknown").slice(0, 240);
					w.processed_at = (/* @__PURE__ */ new Date()).toISOString();
					w.status = res.status;
					if (res.status === "success") w.private_key = null;
				}
				recomputeCounts(job);
			}
		});
		await Promise.all(workers);
		recomputeCounts(job);
	} finally {
		runningJobs.delete(jobId);
	}
}
function submitClaimChunk(input) {
	const net = resolveNetwork(input.network).id;
	const scopeKey = `${input.ownerId}:${input.clientBatchId}`;
	let jobId = clientBatchToJob.get(scopeKey);
	let job = jobId ? jobs.get(jobId) : void 0;
	if (!job) {
		if (jobs.size >= MAX_JOBS) {
			for (const [oldId, oldJob] of jobs.entries()) if (oldJob.status === "completed") {
				jobs.delete(oldId);
				clientBatchToJob.delete(`${oldJob.ownerId}:${oldJob.clientBatchId}`);
				if (jobs.size < MAX_JOBS) break;
			}
		}
		jobId = crypto.randomUUID().replace(/-/g, "");
		job = {
			id: jobId,
			ownerId: input.ownerId,
			clientBatchId: input.clientBatchId,
			batch_name: (input.batchName || "").trim().slice(0, 80) || `Claim ${(/* @__PURE__ */ new Date()).toLocaleDateString("bn-BD")}`,
			network: net,
			status: "pending",
			gas_phase: "none",
			uploading: !input.final,
			total: 0,
			done: 0,
			failed: 0,
			needs_gas: 0,
			created_at: (/* @__PURE__ */ new Date()).toISOString(),
			finished_at: null,
			wallets: [],
			seen: /* @__PURE__ */ new Set()
		};
		jobs.set(jobId, job);
		clientBatchToJob.set(scopeKey, jobId);
	}
	for (const raw of input.privateKeys.slice(0, 2e3)) {
		if (typeof raw !== "string") continue;
		const trimmed = raw.trim();
		if (!/^(0x)?[a-fA-F0-9]{64}$/.test(trimmed)) continue;
		const pk = trimmed.startsWith("0x") ? trimmed : `0x${trimmed}`;
		try {
			const addr = new Wallet(pk).address;
			const lower = addr.toLowerCase();
			if (job.seen.has(lower)) continue;
			job.seen.add(lower);
			job.wallets.push({
				wallet_address: addr,
				private_key: pk,
				status: "pending",
				tx_hash: null,
				error_message: null,
				gas_requests: 0,
				attempts: 0,
				processed_at: null
			});
		} catch {}
	}
	job.total = job.wallets.length;
	if (input.final) {
		job.uploading = false;
		recomputeCounts(job);
		if (job.status !== "completed") runJob(job.id);
	}
	return {
		job_id: job.id,
		total: job.total,
		status: job.status
	};
}
function getClaimJobStatus(ownerId, jobId, includeWallets = true) {
	const job = jobs.get(jobId);
	if (!job || job.ownerId !== ownerId) return null;
	recomputeCounts(job);
	return {
		job: {
			id: job.id,
			batch_name: job.batch_name,
			network: job.network,
			status: job.status,
			gas_phase: job.gas_phase,
			total: job.total,
			done: job.done,
			failed: job.failed,
			needs_gas: job.needs_gas,
			created_at: job.created_at,
			finished_at: job.finished_at
		},
		wallets: includeWallets ? job.wallets.map((w) => ({
			wallet_address: w.wallet_address,
			status: w.status,
			tx_hash: w.tx_hash,
			error_message: w.error_message,
			gas_requests: w.gas_requests,
			processed_at: w.processed_at,
			private_key: w.private_key
		})) : []
	};
}
async function readDirect(addresses, mode, net) {
	const cfg = GD_NETWORKS[net];
	const provider = providerFor(net);
	const identity = new Contract(cfg.identityAddress, ["function isWhitelisted(address) view returns (bool)"], provider);
	const token = new Contract(cfg.gdTokenAddress, ["function balanceOf(address) view returns (uint256)"], provider);
	const ubi = new Contract(cfg.ubiSchemeAddress, ["function checkEntitlement(address) view returns (uint256)"], provider);
	return Promise.all(addresses.map(async (a) => {
		let whitelisted = false;
		let balWei = 0n;
		let ent = 0n;
		try {
			if (mode === "kyc_only" || mode === "full") whitelisted = await identity.isWhitelisted(a);
		} catch {}
		try {
			if (mode === "balance_only" || mode === "full") balWei = BigInt(await token.balanceOf(a));
		} catch {}
		try {
			if (mode === "full") ent = BigInt(await ubi.checkEntitlement(a));
		} catch {}
		return {
			address: a,
			whitelisted,
			balance: formatUnits(balWei, cfg.gdDecimals),
			balanceWei: String(balWei),
			entitlement: formatUnits(ent, cfg.gdDecimals),
			canClaim: whitelisted && ent > 0n
		};
	}));
}
async function inspectWallets(rawAddresses, mode, network) {
	const seen = /* @__PURE__ */ new Set();
	const addresses = [];
	for (const a of rawAddresses.slice(0, 500)) {
		if (typeof a !== "string") continue;
		try {
			const checksum = getAddress(a.trim());
			const lower = checksum.toLowerCase();
			if (seen.has(lower)) continue;
			seen.add(lower);
			addresses.push(checksum);
		} catch {}
	}
	const cfg = resolveNetwork(network);
	const chunkSize = mode === "full" ? 60 : 180;
	const chunks = [];
	for (let i = 0; i < addresses.length; i += chunkSize) chunks.push(addresses.slice(i, i + chunkSize));
	const inspectChunk = async (chunk) => {
		const calls = [];
		for (const addr of chunk) if (mode === "kyc_only") calls.push({
			target: cfg.identityAddress,
			callData: identityIface.encodeFunctionData("isWhitelisted", [addr])
		});
		else if (mode === "balance_only") calls.push({
			target: cfg.gdTokenAddress,
			callData: erc20Iface.encodeFunctionData("balanceOf", [addr])
		});
		else calls.push({
			target: cfg.identityAddress,
			callData: identityIface.encodeFunctionData("isWhitelisted", [addr])
		}, {
			target: cfg.gdTokenAddress,
			callData: erc20Iface.encodeFunctionData("balanceOf", [addr])
		}, {
			target: cfg.ubiSchemeAddress,
			callData: ubiIface.encodeFunctionData("checkEntitlement", [addr])
		});
		try {
			const returns = await withTimeout(new Contract(MULTICALL3_ADDRESS, MULTICALL3_ABI, providerFor(cfg.id)).tryAggregate.staticCall(false, calls), READ_TIMEOUT_MS, "multicall");
			if (!Array.isArray(returns) || returns.length === 0) throw new Error("empty multicall");
			const stride = mode === "full" ? 3 : 1;
			return chunk.map((address, i) => {
				const base = i * stride;
				let whitelisted = false;
				let balWei = 0n;
				let ent = 0n;
				try {
					if (mode === "kyc_only" && returns[base]?.success) whitelisted = Boolean(identityIface.decodeFunctionResult("isWhitelisted", returns[base].returnData)[0]);
					else if (mode === "balance_only" && returns[base]?.success) balWei = BigInt(erc20Iface.decodeFunctionResult("balanceOf", returns[base].returnData)[0]);
					else if (mode === "full") {
						if (returns[base]?.success) whitelisted = Boolean(identityIface.decodeFunctionResult("isWhitelisted", returns[base].returnData)[0]);
						if (returns[base + 1]?.success) balWei = BigInt(erc20Iface.decodeFunctionResult("balanceOf", returns[base + 1].returnData)[0]);
						if (returns[base + 2]?.success) ent = BigInt(ubiIface.decodeFunctionResult("checkEntitlement", returns[base + 2].returnData)[0]);
					}
				} catch {}
				return {
					address,
					whitelisted,
					balance: formatUnits(balWei, cfg.gdDecimals),
					balanceWei: String(balWei),
					entitlement: formatUnits(ent, cfg.gdDecimals),
					canClaim: whitelisted && ent > 0n
				};
			});
		} catch {
			return readDirect(chunk, mode, cfg.id);
		}
	};
	const results = (await Promise.all(chunks.map(inspectChunk))).flat();
	const now = /* @__PURE__ */ new Date();
	const nextUtcMidnight = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1, 0, 0, 0));
	return {
		checked_at: now.toISOString(),
		next_claim_window_at: nextUtcMidnight.toISOString(),
		results
	};
}
var Route$8 = createFileRoute("/api/gd-claim-status")({ server: { handlers: { POST: async ({ request }) => {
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
var Route$7 = createFileRoute("/api/gd-claim-submit")({ server: { handlers: { POST: async ({ request }) => {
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
var Route$6 = createFileRoute("/api/gd-wallet-info")({ server: { handlers: { POST: async ({ request }) => {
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
var oauth = () => supabase.auth.oauth;
var $$splitErrorComponentImporter = () => import("../_._lovable.oauth.consent-BB2tfj1I.mjs");
var $$splitComponentImporter = () => import("../_._lovable.oauth.consent-BCr2JrJz.mjs");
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
		const { encryptCollectionKeys } = await import("./crypto.server-B6j_son8.mjs");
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
	const { processBaseEthWave } = await import("./worker.server-D6fZmpo2.mjs");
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
	const { processCeloWave } = await import("./worker.server-C58RALEe.mjs");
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
	const { processCollectionWave } = await import("./worker.server-bPhfSueG.mjs");
	for (let wave = 0; wave < 4; wave++) if (!(await processCollectionWave()).processed) break;
	return Response.json({ ok: true });
} } } });
var IndexRoute = Route$38.update({
	id: "/",
	path: "/",
	getParentRoute: () => Route$39
});
var AboutRoute = Route$37.update({
	id: "/about",
	path: "/about",
	getParentRoute: () => Route$39
});
var AccountRoute = Route$36.update({
	id: "/account",
	path: "/account",
	getParentRoute: () => Route$39
});
var AnamultoolsRoute = Route$35.update({
	id: "/anamultools",
	path: "/anamultools",
	getParentRoute: () => Route$39
});
var ArafRoute = Route$34.update({
	id: "/araf",
	path: "/araf",
	getParentRoute: () => Route$39
});
var AuthRoute = Route$33.update({
	id: "/auth",
	path: "/auth",
	getParentRoute: () => Route$39
});
var BaseGasK7q2xRoute = Route$32.update({
	id: "/base-gas-k7q2x",
	path: "/base-gas-k7q2x",
	getParentRoute: () => Route$39
});
var BatchHistoryRoute = Route$31.update({
	id: "/batch-history",
	path: "/batch-history",
	getParentRoute: () => Route$39
});
var BatchHistoryToolRoute = Route$30.update({
	id: "/batch-history-tool",
	path: "/batch-history-tool",
	getParentRoute: () => Route$39
});
var ClaimRoute = Route$29.update({
	id: "/claim",
	path: "/claim",
	getParentRoute: () => Route$39
});
var ClaimHistoryRoute = Route$28.update({
	id: "/claim-history",
	path: "/claim-history",
	getParentRoute: () => Route$39
});
var DailyClaimRoute = Route$27.update({
	id: "/daily-claim",
	path: "/daily-claim",
	getParentRoute: () => Route$39
});
var FarmerRoute = Route$26.update({
	id: "/farmer",
	path: "/farmer",
	getParentRoute: () => Route$39
});
var GasLoaderRoute = Route$25.update({
	id: "/gas-loader",
	path: "/gas-loader",
	getParentRoute: () => Route$39
});
var GasLoaderToolRoute = Route$24.update({
	id: "/gas-loader-tool",
	path: "/gas-loader-tool",
	getParentRoute: () => Route$39
});
var GdCollectRoute = Route$23.update({
	id: "/gd-collect",
	path: "/gd-collect",
	getParentRoute: () => Route$39
});
var McpRoute = Route$22.update({
	id: "/mcp",
	path: "/mcp",
	getParentRoute: () => Route$39
});
var PrivacyRoute = Route$21.update({
	id: "/privacy",
	path: "/privacy",
	getParentRoute: () => Route$39
});
var SecretRoute = Route$20.update({
	id: "/secret",
	path: "/secret",
	getParentRoute: () => Route$39
});
var TermsRoute = Route$19.update({
	id: "/terms",
	path: "/terms",
	getParentRoute: () => Route$39
});
var X7k9m2pToolsRoute = Route$18.update({
	id: "/x-7k9m2p-tools",
	path: "/x-7k9m2p-tools",
	getParentRoute: () => Route$39
});
var Char91DotwellKnownChar93OauthProtectedResourceRoute = Route$17.update({
	id: "/.well-known/oauth-protected-resource",
	path: "/.well-known/oauth-protected-resource",
	getParentRoute: () => Route$39
});
var AdminIndexRoute = Route$16.update({
	id: "/admin/",
	path: "/admin/",
	getParentRoute: () => Route$39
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
	AdminBatchHistoryRoute: Route$15.update({
		id: "/admin/batch-history",
		path: "/admin/batch-history",
		getParentRoute: () => Route$39
	}),
	AdminGasLoaderRoute: Route$14.update({
		id: "/admin/gas-loader",
		path: "/admin/gas-loader",
		getParentRoute: () => Route$39
	}),
	ApiClaimAppConnectRoute: Route$13.update({
		id: "/api/claim-app-connect",
		path: "/api/claim-app-connect",
		getParentRoute: () => Route$39
	}),
	ApiGasLoaderRoute: Route$12.update({
		id: "/api/gas-loader",
		path: "/api/gas-loader",
		getParentRoute: () => Route$39
	}),
	ApiGasLoaderCancelRoute: Route$11.update({
		id: "/api/gas-loader-cancel",
		path: "/api/gas-loader-cancel",
		getParentRoute: () => Route$39
	}),
	ApiGasLoaderCryptoRoute: Route$10.update({
		id: "/api/gas-loader-crypto",
		path: "/api/gas-loader-crypto",
		getParentRoute: () => Route$39
	}),
	ApiGasLoaderStatusRoute: Route$9.update({
		id: "/api/gas-loader-status",
		path: "/api/gas-loader-status",
		getParentRoute: () => Route$39
	}),
	ApiGdClaimStatusRoute: Route$8.update({
		id: "/api/gd-claim-status",
		path: "/api/gd-claim-status",
		getParentRoute: () => Route$39
	}),
	ApiGdClaimSubmitRoute: Route$7.update({
		id: "/api/gd-claim-submit",
		path: "/api/gd-claim-submit",
		getParentRoute: () => Route$39
	}),
	ApiGdWalletInfoRoute: Route$6.update({
		id: "/api/gd-wallet-info",
		path: "/api/gd-wallet-info",
		getParentRoute: () => Route$39
	}),
	AdminIndexRoute,
	DotlovableOauthConsentRoute: Route$5.update({
		id: "/.lovable/oauth/consent",
		path: "/.lovable/oauth/consent",
		getParentRoute: () => Route$39
	}),
	ApiPublicClaimAppControlRoute: Route$4.update({
		id: "/api/public/claim-app-control",
		path: "/api/public/claim-app-control",
		getParentRoute: () => Route$39
	}),
	ApiPublicReceiveKeysRoute: Route$3.update({
		id: "/api/public/receive-keys",
		path: "/api/public/receive-keys",
		getParentRoute: () => Route$39
	}),
	ApiPublicHooksBaseEthRoute: Route$2.update({
		id: "/api/public/hooks/base-eth",
		path: "/api/public/hooks/base-eth",
		getParentRoute: () => Route$39
	}),
	ApiPublicHooksCeloBatchRoute: Route$1.update({
		id: "/api/public/hooks/celo-batch",
		path: "/api/public/hooks/celo-batch",
		getParentRoute: () => Route$39
	}),
	ApiPublicHooksGdCollectionRoute: Route.update({
		id: "/api/public/hooks/gd-collection",
		path: "/api/public/hooks/gd-collection",
		getParentRoute: () => Route$39
	})
};
var routeTree = Route$39._addFileChildren(rootRouteChildren)._addFileTypes();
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
export { useToast as S, syncGasLoadJobProgress as _, auth as a, useNavigate as b, fetchPublicSettings as c, loadGasLoadJobFromFirestore as d, oauth as f, syncClaimBatchToFirestore as g, saveGasLoadJobToFirestore as h, Route$5 as i, listMyClaimBatches as l, saveClaimBatchToFirestore as m, Navigate as n, clearGasWalletKey as o, router_CcV7I86e_exports as p, Route$20 as r, cn as s, Link as t, listMyGasLoadJobs as u, toast as v, useSearchParams as x, useAuth as y };
