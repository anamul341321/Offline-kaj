import { r as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { S as useToast, _ as syncGasLoadJobProgress, a as auth, c as fetchPublicSettings, d as loadGasLoadJobFromFirestore, h as saveGasLoadJobToFirestore, o as clearGasWalletKey, s as cn, t as Link, y as useAuth } from "./router-Nzzs14yn.mjs";
import { t as Wallet } from "../_libs/ethers.mjs";
import { t as Button } from "./button-CSOjFHsc.mjs";
import { t as Input } from "./input-CNszTJW6.mjs";
import { t as cva } from "../_libs/class-variance-authority+clsx.mjs";
import { U as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { t as Textarea } from "./textarea-DB4zHWLs.mjs";
import { a as CardTitle, i as CardHeader, n as Card, r as CardContent, t as Badge } from "./badge-Dvl76D1u.mjs";
import { t as Progress } from "./progress-A9r9ABul.mjs";
import { a as AlertDialogDescription, c as AlertDialogTitle, d as gasNoSendKind, f as isGasBlocked, i as AlertDialogContent, l as AlertDialogTrigger, m as rememberedGasKeys, n as AlertDialogAction, o as AlertDialogFooter, p as rememberGasKey, r as AlertDialogCancel, s as AlertDialogHeader, t as AlertDialog, u as GasResultLists } from "./GasResultLists-Dthxi3dI.mjs";
import "./client-COzBNuSK.mjs";
import { B as History, C as RefreshCw, I as LoaderCircle, K as Copy, S as Rocket, T as PowerOff, d as Tag, i as Wallet$1, p as Sparkles, st as ArrowLeft, u as Trash2, v as Settings, z as KeyRound } from "../_libs/lucide-react.mjs";
import { t as Label$1 } from "../_libs/radix-ui__react-label.mjs";
import { i as SliderTrack, n as SliderRange, r as SliderThumb, t as Slider$1 } from "../_libs/radix-ui__react-slider.mjs";
// node_modules/.nitro/vite/services/ssr/assets/GasLoader-8aivL8c4.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var labelVariants = cva("text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70");
var Label = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ import_jsx_runtime.jsx(Label$1, {
	ref,
	className: cn(labelVariants(), className),
	...props
}));
Label.displayName = Label$1.displayName;
var Slider = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ import_jsx_runtime.jsxs(Slider$1, {
	ref,
	className: cn("relative flex w-full touch-none select-none items-center", className),
	...props,
	children: [/* @__PURE__ */ import_jsx_runtime.jsx(SliderTrack, {
		className: "relative h-2 w-full grow overflow-hidden rounded-full bg-secondary",
		children: /* @__PURE__ */ import_jsx_runtime.jsx(SliderRange, { className: "absolute h-full bg-primary" })
	}), /* @__PURE__ */ import_jsx_runtime.jsx(SliderThumb, { className: "block h-5 w-5 rounded-full border-2 border-primary bg-background ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50" })]
}));
Slider.displayName = Slider$1.displayName;
var POLL_INTERVAL_MS = 4e3;
var ACTIVE_JOB_KEY = "gl_active_job_id";
async function copyTextSafe(text) {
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
		const ok = document.execCommand("copy");
		box.remove();
		return ok;
	}
}
var keyAddressCache = /* @__PURE__ */ new Map();
async function parseInputLinesAsync(raw, isCancelled) {
	const addresses = [];
	const invalid = [];
	const seen = /* @__PURE__ */ new Set();
	const lines = raw.split(/[\s,;]+/).filter(Boolean);
	for (let i = 0; i < lines.length; i++) {
		if (i % 200 === 199) {
			await new Promise((r) => setTimeout(r, 0));
			if (isCancelled()) return null;
		}
		const line = lines[i];
		let addr = null;
		if (/^0x[a-fA-F0-9]{40}$/.test(line)) addr = line;
		else if (/^(0x)?[a-fA-F0-9]{64}$/.test(line)) {
			const pk = line.startsWith("0x") ? line : "0x" + line;
			if (!keyAddressCache.has(pk)) try {
				const derived = new Wallet(pk).address;
				keyAddressCache.set(pk, derived);
				rememberGasKey(derived, pk);
			} catch {
				keyAddressCache.set(pk, null);
			}
			addr = keyAddressCache.get(pk) ?? null;
		}
		if (!addr) {
			invalid.push(line);
			continue;
		}
		const lower = addr.toLowerCase();
		if (seen.has(lower)) continue;
		seen.add(lower);
		addresses.push(addr);
	}
	return {
		addresses,
		invalid
	};
}
var GasLoader = ({ fixedNetwork } = {}) => {
	const { toast } = useToast();
	const { user, session, loading: authLoading } = useAuth();
	const accessPassword = "";
	const storageKey = `${ACTIVE_JOB_KEY}${fixedNetwork ? `:${fixedNetwork}` : ""}:${user?.id || "signed-out"}`;
	const [rawInput, setRawInput] = import_react.useState("");
	const [parsing, setParsing] = import_react.useState(false);
	const [parsed, setParsed] = import_react.useState([]);
	const [invalid, setInvalid] = import_react.useState([]);
	const [delaySec, setDelaySec] = import_react.useState(0);
	const [batchName, setBatchName] = import_react.useState("");
	const [network, setNetwork] = import_react.useState(fixedNetwork ?? "celo");
	const [networkLoaded, setNetworkLoaded] = import_react.useState(false);
	const [loaderEnabled, setLoaderEnabled] = import_react.useState(true);
	import_react.useEffect(() => {
		if (fixedNetwork) {
			setNetworkLoaded(true);
			return;
		}
		const saved = localStorage.getItem("gl_network");
		if (saved === "celo" || saved === "xdc" || saved === "fuse") setNetwork(saved);
		setNetworkLoaded(true);
	}, []);
	import_react.useEffect(() => {
		if (networkLoaded && !fixedNetwork) localStorage.setItem("gl_network", network);
	}, [network, networkLoaded]);
	const [jobId, setJobId] = import_react.useState(null);
	import_react.useEffect(() => {
		setJob(null);
		setWallets([]);
		setJobId(user ? localStorage.getItem(storageKey) : null);
	}, [user?.id]);
	const [job, setJob] = import_react.useState(null);
	const [wallets, setWallets] = import_react.useState([]);
	const [submitting, setSubmitting] = import_react.useState(false);
	const [cancelling, setCancelling] = import_react.useState(false);
	const [decryptingKeys, setDecryptingKeys] = import_react.useState(false);
	const [clearingKeys, setClearingKeys] = import_react.useState(false);
	const [workerError, setWorkerError] = import_react.useState(null);
	const [serverLost, setServerLost] = import_react.useState(false);
	const [retryingResume, setRetryingResume] = import_react.useState(false);
	const [savedEncryptedKeys, setSavedEncryptedKeys] = import_react.useState({});
	const pollTimer = import_react.useRef(null);
	const lastSyncJobSig = import_react.useRef("");
	const lastSyncWallets = import_react.useRef(/* @__PURE__ */ new Map());
	const firestoreSavedRef = import_react.useRef(/* @__PURE__ */ new Set());
	const firestoreSavingRef = import_react.useRef(/* @__PURE__ */ new Set());
	const firestoreCheckedRef = import_react.useRef(/* @__PURE__ */ new Set());
	const autoResumedRef = import_react.useRef(/* @__PURE__ */ new Set());
	import_react.useEffect(() => {
		accessPassword.trim();
	}, [accessPassword]);
	import_react.useEffect(() => {
		let mounted = true;
		const refresh = async () => {
			{
				const settings = await fetchPublicSettings();
				if (!mounted) return;
				setLoaderEnabled(settings.all_tools_enabled);
				return;
			}
		};
		refresh();
		return () => {
			mounted = false;
		};
	}, []);
	import_react.useEffect(() => {
		if (jobId) return;
		let cancelled = false;
		const timer = window.setTimeout(async () => {
			setParsing(true);
			const result = await parseInputLinesAsync(rawInput, () => cancelled);
			if (cancelled || !result) return;
			setParsed(result.addresses);
			setInvalid(result.invalid);
			setParsing(false);
		}, 250);
		return () => {
			cancelled = true;
			window.clearTimeout(timer);
		};
	}, [rawInput, jobId]);
	const getAuthToken = async () => {
		return await auth.currentUser?.getIdToken() ?? null;
	};
	const apiBase = "/api";
	const fetchStatus = async (id) => {
		const token = await getAuthToken();
		if (!token) return;
		try {
			const res = await fetch(`${apiBase}/gas-loader-status`, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					"Authorization": `Bearer ${token}`
				},
				body: JSON.stringify({
					job_id: id,
					include_wallets: true
				})
			});
			if (res.status === 401) {
				setJob(null);
				setWallets([]);
				toast({
					title: "আবার লগইন করুন",
					description: "আপনার অ্যাকাউন্টে আবার লগইন করুন।",
					variant: "destructive"
				});
				return;
			}
			if (!res.ok) return;
			const data = await res.json();
			setWorkerError(typeof data.worker_error === "string" ? data.worker_error : null);
			if (data.job) {
				setServerLost(false);
				const nextJob = data.job;
				const nextWallets = data.wallets || [];
				if (user?.id && !firestoreSavingRef.current.has(id) && !firestoreSavedRef.current.has(id) && !firestoreCheckedRef.current.has(id)) {
					firestoreCheckedRef.current.add(id);
					loadGasLoadJobFromFirestore(user.id, id).then((stored) => {
						if (!stored.job) return;
						firestoreSavedRef.current.add(id);
						const encMap = {};
						for (const w of stored.wallets) if (w.encrypted_key) encMap[w.wallet_address.toLowerCase()] = w.encrypted_key;
						if (Object.keys(encMap).length > 0) setSavedEncryptedKeys((prev) => ({
							...encMap,
							...prev
						}));
						const storedSigMap = new Map(stored.wallets.map((w) => [w.wallet_address.toLowerCase(), `${w.status}|${w.tx_hash ?? ""}|${w.error_message ?? ""}|${w.retried ? 1 : 0}`]));
						const changed = nextWallets.filter((w) => {
							const lower = w.wallet_address.toLowerCase();
							const sig = `${w.status}|${w.tx_hash ?? ""}|${w.error_message ?? ""}|${w.retried ? 1 : 0}`;
							lastSyncWallets.current.set(lower, sig);
							return storedSigMap.get(lower) !== sig;
						});
						const storedJobSig = `${stored.job.status}|${stored.job.done}|${stored.job.failed}`;
						const nextJobSig = `${nextJob.status}|${nextJob.done}|${nextJob.failed}`;
						lastSyncJobSig.current = nextJobSig;
						if (storedJobSig !== nextJobSig || changed.length > 0) syncGasLoadJobProgress({
							jobId: id,
							status: nextJob.status,
							done: nextJob.done,
							failed: nextJob.failed,
							wallets: changed.map((w) => ({
								wallet_address: w.wallet_address,
								status: w.status,
								tx_hash: w.tx_hash,
								error_message: w.error_message,
								processed_at: w.processed_at,
								retried: Boolean(w.retried)
							}))
						});
					}).catch(() => {});
				}
				setJob(nextJob);
				setWallets((prev) => {
					const prevEnc = /* @__PURE__ */ new Map();
					for (const w of prev) if (w.encrypted_key) prevEnc.set(w.wallet_address.toLowerCase(), w.encrypted_key);
					return nextWallets.map((w) => {
						const lower = w.wallet_address.toLowerCase();
						if (w.status === "success") return {
							...w,
							encrypted_key: null
						};
						const enc = w.encrypted_key ?? savedEncryptedKeys[lower] ?? prevEnc.get(lower) ?? null;
						return enc ? {
							...w,
							encrypted_key: enc
						} : w;
					});
				});
				if (user?.id && firestoreSavedRef.current.has(id)) {
					const jobSig = `${nextJob.status}|${nextJob.done}|${nextJob.failed}`;
					const changed = nextWallets.filter((w) => {
						const lower = w.wallet_address.toLowerCase();
						const sig = `${w.status}|${w.tx_hash ?? ""}|${w.error_message ?? ""}|${w.retried ? 1 : 0}`;
						if (lastSyncWallets.current.get(lower) === sig) return false;
						lastSyncWallets.current.set(lower, sig);
						return true;
					});
					if (jobSig !== lastSyncJobSig.current || changed.length > 0) {
						lastSyncJobSig.current = jobSig;
						syncGasLoadJobProgress({
							jobId: id,
							status: nextJob.status,
							done: nextJob.done,
							failed: nextJob.failed,
							wallets: changed.map((w) => ({
								wallet_address: w.wallet_address,
								status: w.status,
								tx_hash: w.tx_hash,
								error_message: w.error_message,
								processed_at: w.processed_at,
								retried: Boolean(w.retried)
							}))
						});
					}
				}
				if (nextJob.status === "completed" && pollTimer.current) {
					clearInterval(pollTimer.current);
					pollTimer.current = null;
				}
			} else if (user?.id) {
				const stored = await loadGasLoadJobFromFirestore(user.id, id).catch(() => ({
					job: null,
					wallets: []
				}));
				if (stored.job) {
					setJob(stored.job);
					setWallets(stored.wallets);
					firestoreSavedRef.current.add(id);
					lastSyncJobSig.current = `${stored.job.status}|${stored.job.done}|${stored.job.failed}`;
					lastSyncWallets.current = new Map(stored.wallets.map((w) => [w.wallet_address.toLowerCase(), `${w.status}|${w.tx_hash ?? ""}|${w.error_message ?? ""}|${w.retried ? 1 : 0}`]));
					const encMap = {};
					for (const w of stored.wallets) if (w.encrypted_key) encMap[w.wallet_address.toLowerCase()] = w.encrypted_key;
					setSavedEncryptedKeys((prev) => ({
						...prev,
						...encMap
					}));
					const isUnfinished = stored.job.status === "pending" || stored.job.status === "running";
					if (isUnfinished && !autoResumedRef.current.has(id)) {
						autoResumedRef.current.add(id);
						try {
							const resumeRes = await fetch(`${apiBase}/gas-loader-resume`, {
								method: "POST",
								headers: {
									"Content-Type": "application/json",
									Authorization: `Bearer ${token}`
								},
								body: JSON.stringify({
									job_id: id,
									batch_name: stored.job.batch_name,
									network: stored.job.network,
									delay_ms: stored.job.delay_ms,
									wallets: stored.wallets.map(({ wallet_address, status, tx_hash, error_message, processed_at, retried }) => ({
										wallet_address,
										status,
										tx_hash,
										error_message,
										processed_at,
										retried
									}))
								})
							});
							if (resumeRes.ok) {
								setServerLost(false);
								setWorkerError(null);
								toast({
									title: "ব্যাচটি আবার চালু হয়েছে",
									description: "বাকি ওয়ালেটগুলো থেকে কাজ চলছে।"
								});
								if (!pollTimer.current) pollTimer.current = window.setInterval(() => {
									fetchStatus(id);
								}, POLL_INTERVAL_MS);
								return;
							}
							const errData = await resumeRes.json().catch(() => ({}));
							setWorkerError(typeof errData?.error === "string" ? errData.error : `HTTP ${resumeRes.status}`);
							setServerLost(true);
						} catch (resumeErr) {
							setWorkerError(resumeErr instanceof Error ? resumeErr.message : "রিজিউম করা যায়নি");
							setServerLost(true);
						}
					} else setServerLost(isUnfinished);
					if (pollTimer.current) {
						clearInterval(pollTimer.current);
						pollTimer.current = null;
					}
				} else {
					setJob(null);
					setWallets([]);
					setJobId(null);
					localStorage.removeItem(storageKey);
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
		pollTimer.current = window.setInterval(() => {
			fetchStatus(jobId);
		}, POLL_INTERVAL_MS);
		return () => {
			if (pollTimer.current) {
				clearInterval(pollTimer.current);
				pollTimer.current = null;
			}
		};
	}, [
		jobId,
		session?.access_token,
		user?.id
	]);
	const successCount = import_react.useMemo(() => wallets.filter((w) => w.status === "success").length, [wallets]);
	const enoughCount = import_react.useMemo(() => wallets.filter((w) => gasNoSendKind(w) === "enough").length, [wallets]);
	const noGasCount = import_react.useMemo(() => wallets.filter((w) => gasNoSendKind(w) === "nogas").length, [wallets]);
	const blockedCount = import_react.useMemo(() => wallets.filter((w) => isGasBlocked(w)).length, [wallets]);
	const failedCount = import_react.useMemo(() => wallets.filter((w) => w.status === "failed").length - enoughCount - noGasCount - blockedCount, [
		wallets,
		enoughCount,
		noGasCount,
		blockedCount
	]);
	const pendingCount = import_react.useMemo(() => wallets.filter((w) => w.status === "pending" || w.status === "processing").length, [wallets]);
	const failureReasons = import_react.useMemo(() => {
		const counts = /* @__PURE__ */ new Map();
		for (const w of wallets) {
			if (w.status !== "failed") continue;
			if (gasNoSendKind(w) !== null || isGasBlocked(w)) continue;
			const msg = (w.error_message || "").toLowerCase();
			let label = "অন্যান্য / GoodDollar এরর";
			if (/timed out|timeout|aborted/.test(msg)) label = "টাইমআউট (স্লো IP বা সার্ভার)";
			else if (/rpc balance check/.test(msg)) label = "RPC ব্যালেন্স চেক ব্যর্থ";
			else if (/429|rate limit|too many/.test(msg)) label = "রেট লিমিট (429)";
			else if (/http 5\d\d|nonce|underpriced|already known|bad gateway|service unavailable/.test(msg)) label = "GoodDollar সার্ভার ব্যস্ত (5xx/nonce)";
			else if (/tunnel|proxy|upstream|socket|connection|invalid http|econnreset/.test(msg)) label = "প্রক্সি / নেটওয়ার্ক সংযোগ সমস্যা";
			else if (/faucet abuse|ban|blacklist/.test(msg)) label = "GoodDollar সাময়িক ব্লক";
			else if (/cantop|limit reached/.test(msg)) label = "ওয়ালেট লিমিট শেষ (canTop=false)";
			else if (/cancelled/.test(msg)) label = "ইউজার বন্ধ করেছেন";
			else if (w.error_message) label = w.error_message.slice(0, 55);
			counts.set(label, (counts.get(label) ?? 0) + 1);
		}
		return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]).slice(0, 5);
	}, [wallets]);
	const handleClear = () => {
		setRawInput("");
		setParsed([]);
		setInvalid([]);
	};
	const handleSubmit = async () => {
		accessPassword.trim();
		const name = batchName.trim();
		if (!name) {
			toast({
				title: "ব্যাচের নাম দিন",
				description: "এই ব্যাচের একটি নাম দিন।",
				variant: "destructive"
			});
			return;
		}
		if (parsed.length === 0) {
			toast({
				title: "সঠিক ওয়ালেট দিন",
				variant: "destructive"
			});
			return;
		}
		setSubmitting(true);
		try {
			const token = await getAuthToken();
			const walletKeys = {};
			for (const addr of parsed) {
				const pk = rememberedGasKeys.get(addr.toLowerCase());
				if (pk) walletKeys[addr.toLowerCase()] = pk;
			}
			const res = await fetch(`${apiBase}/gas-loader`, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					"Authorization": `Bearer ${token || ""}`
				},
				body: JSON.stringify({
					wallets: parsed,
					delay_ms: delaySec * 1e3,
					batch_name: name,
					network,
					...Object.keys(walletKeys).length > 0 ? { wallet_keys: walletKeys } : {}
				})
			});
			if (res.status === 401) {
				localStorage.removeItem("gl_admin_pw");
				sessionStorage.removeItem("gl_admin_pw");
				throw new Error("আবার লগইন করুন");
			}
			const data = await res.json();
			if (!res.ok || !data?.job_id) throw new Error(data?.error || `HTTP ${res.status}`);
			const submittedJobId = data.job_id;
			const submittedWallets = [...parsed];
			const submittedWalletKeys = { ...walletKeys };
			const submittedNetwork = network;
			const submittedDelayMs = delaySec * 1e3;
			const submittedOwnerId = user?.id ?? null;
			setJobId(submittedJobId);
			localStorage.setItem(storageKey, submittedJobId);
			setRawInput("");
			setParsed([]);
			setBatchName("");
			toast({
				title: "অনুরোধ পাঠানো হয়েছে",
				description: data.skipped > 0 ? `"${name}" — ${data.total - data.skipped} টি ওয়ালেটের অনুরোধ পাঠানো হয়েছে। ${data.skipped} টিতে আগেই গ্যাস আনা হয়েছে, তাই সেগুলো বাদ গেছে।` : `"${name}" — ${data.total} টি ওয়ালেটের অনুরোধ পাঠানো হয়েছে।`
			});
			setSubmitting(false);
			if (submittedOwnerId && token) {
				firestoreSavingRef.current.add(submittedJobId);
				(async () => {
					try {
						let encryptedKeys = {};
						const plainEntries = Object.entries(submittedWalletKeys);
						if (plainEntries.length > 0) {
							const CHUNK = 2500;
							const chunks = [];
							for (let i = 0; i < plainEntries.length; i += CHUNK) chunks.push(Object.fromEntries(plainEntries.slice(i, i + CHUNK)));
							const results = await Promise.all(chunks.map(async (chunkObj) => {
								try {
									const cRes = await fetch("/api/gas-loader-crypto", {
										method: "POST",
										headers: {
											"Content-Type": "application/json",
											Authorization: `Bearer ${token}`
										},
										body: JSON.stringify({
											action: "encrypt",
											keys: chunkObj
										})
									});
									if (!cRes.ok) return {};
									const cData = await cRes.json();
									return cData?.encrypted && typeof cData.encrypted === "object" ? cData.encrypted : {};
								} catch (err) {
									console.warn("key encrypt failed", err);
									return {};
								}
							}));
							for (const part of results) encryptedKeys = {
								...encryptedKeys,
								...part
							};
						}
						await saveGasLoadJobToFirestore({
							ownerId: submittedOwnerId,
							jobId: submittedJobId,
							batchName: name,
							network: submittedNetwork,
							delayMs: submittedDelayMs,
							wallets: submittedWallets,
							encryptedKeys
						});
						firestoreSavedRef.current.add(submittedJobId);
						lastSyncJobSig.current = "pending|0|0";
						lastSyncWallets.current = new Map(submittedWallets.map((addr) => [addr.toLowerCase(), "pending|||0"]));
						if (Object.keys(encryptedKeys).length > 0) setSavedEncryptedKeys((prev) => ({
							...prev,
							...encryptedKeys
						}));
					} catch (saveErr) {
						console.warn("Firestore save failed", saveErr);
						toast({
							title: "ডাটাবেসে ব্যাকআপ সেভ হয়নি",
							description: "সার্ভারে কাজ চলছে, তবে ব্যাকআপ সেভ করতে সমস্যা হয়েছে।",
							variant: "destructive"
						});
					} finally {
						firestoreSavingRef.current.delete(submittedJobId);
					}
				})();
			}
			return;
		} catch (e) {
			toast({
				title: "অনুরোধ পাঠানো যায়নি",
				description: e?.message || "পরে আবার চেষ্টা করুন",
				variant: "destructive"
			});
		} finally {
			setSubmitting(false);
		}
	};
	const handleNewBatch = () => {
		if (jobId) autoResumedRef.current.delete(jobId);
		setJobId(null);
		setJob(null);
		setWallets([]);
		setSavedEncryptedKeys({});
		setWorkerError(null);
		setServerLost(false);
		lastSyncJobSig.current = "";
		lastSyncWallets.current = /* @__PURE__ */ new Map();
		localStorage.removeItem(storageKey);
	};
	const handleRetryResume = async () => {
		if (!jobId) return;
		setRetryingResume(true);
		autoResumedRef.current.delete(jobId);
		try {
			await fetchStatus(jobId);
		} finally {
			setRetryingResume(false);
		}
	};
	const failedWithSavedKeys = import_react.useMemo(() => wallets.filter((w) => w.status === "failed" && Boolean(w.encrypted_key || savedEncryptedKeys[w.wallet_address.toLowerCase()])), [wallets, savedEncryptedKeys]);
	const handleCopySavedFailedKeys = async () => {
		if (!jobId || !user?.id) return;
		setDecryptingKeys(true);
		try {
			const token = await getAuthToken();
			if (!token) throw new Error("আবার লগইন করুন");
			let source = failedWithSavedKeys.map((w) => ({
				address: w.wallet_address,
				encrypted_key: w.encrypted_key || savedEncryptedKeys[w.wallet_address.toLowerCase()] || ""
			}));
			if (source.length === 0) source = (await loadGasLoadJobFromFirestore(user.id, jobId)).wallets.filter((w) => w.status === "failed" && w.encrypted_key).map((w) => ({
				address: w.wallet_address,
				encrypted_key: w.encrypted_key
			}));
			source = source.filter((item) => item.encrypted_key);
			if (source.length === 0) {
				toast({
					title: "সেভ থাকা ব্যর্থ কী নেই",
					variant: "destructive"
				});
				return;
			}
			const decrypted = {};
			const CHUNK = 1e3;
			for (let i = 0; i < source.length; i += CHUNK) {
				const res = await fetch("/api/gas-loader-crypto", {
					method: "POST",
					headers: {
						"Content-Type": "application/json",
						Authorization: `Bearer ${token}`
					},
					body: JSON.stringify({
						action: "decrypt",
						items: source.slice(i, i + CHUNK)
					})
				});
				if (!res.ok) throw new Error("কী আনলক করা যায়নি");
				const data = await res.json();
				if (data?.keys && typeof data.keys === "object") Object.assign(decrypted, data.keys);
			}
			const keys = source.map((item) => decrypted[item.address.toLowerCase()]).filter((k) => Boolean(k));
			if (keys.length === 0) {
				toast({
					title: "কোনো কী আনলক হয়নি",
					variant: "destructive"
				});
				return;
			}
			if (await copyTextSafe(keys.join("\n"))) toast({
				title: `${keys.length} টি ব্যর্থ কী কপি হয়েছে`,
				description: "ডাটাবেস থেকে নিরাপদে আনলক করে কপি করা হয়েছে।"
			});
			else toast({
				title: "কপি করা যায়নি",
				variant: "destructive"
			});
		} catch (e) {
			toast({
				title: "কী কপি করা যায়নি",
				description: e?.message || "পরে আবার চেষ্টা করুন",
				variant: "destructive"
			});
		} finally {
			setDecryptingKeys(false);
		}
	};
	const handleClearSavedFailedKeys = async () => {
		if (!jobId || !failedWithSavedKeys.length) return;
		setClearingKeys(true);
		try {
			for (const w of failedWithSavedKeys) await clearGasWalletKey(jobId, w.wallet_address);
			const cleared = new Set(failedWithSavedKeys.map((w) => w.wallet_address.toLowerCase()));
			setWallets((prev) => prev.map((w) => cleared.has(w.wallet_address.toLowerCase()) ? {
				...w,
				encrypted_key: null
			} : w));
			setSavedEncryptedKeys((prev) => {
				const next = { ...prev };
				for (const addr of cleared) delete next[addr];
				return next;
			});
			toast({ title: "সেভ থাকা ব্যর্থ কী মুছে ফেলা হয়েছে" });
		} catch (e) {
			toast({
				title: "মোছা যায়নি",
				description: e?.message || "পরে আবার চেষ্টা করুন",
				variant: "destructive"
			});
		} finally {
			setClearingKeys(false);
		}
	};
	const handleCancel = async () => {
		if (!jobId) return;
		accessPassword.trim();
		setCancelling(true);
		try {
			const token = await getAuthToken();
			const res = await fetch(`${apiBase}/gas-loader-cancel`, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					"Authorization": `Bearer ${token || ""}`
				},
				body: JSON.stringify({ jobId })
			});
			if (res.status === 401) {
				toast({
					title: "আবার লগইন করুন",
					variant: "destructive"
				});
				return;
			}
			const data = await res.json().catch(() => ({}));
			if (!res.ok) throw new Error(data?.error || `HTTP ${res.status}`);
			toast({
				title: "ব্যাচ বন্ধ হয়েছে",
				description: `${data.cancelled ?? 0} pending wallet(s) marked failed.`
			});
			fetchStatus(jobId);
		} catch (e) {
			toast({
				title: "বন্ধ করা যায়নি",
				description: e?.message || "পরে আবার চেষ্টা করুন",
				variant: "destructive"
			});
		} finally {
			setCancelling(false);
		}
	};
	const total = job?.total ?? 0;
	const processed = (job?.done ?? 0) + (job?.failed ?? 0);
	const progressPct = total ? Math.round(processed / total * 100) : 0;
	const isJobActive = !!job && (job.status === "pending" || job.status === "running");
	const isJobDone = !!job && job.status === "completed";
	if (authLoading) return /* @__PURE__ */ import_jsx_runtime.jsx("div", {
		className: "p-8 text-center text-muted-foreground",
		children: "লোড হচ্ছে…"
	});
	if (!user) return /* @__PURE__ */ import_jsx_runtime.jsxs("main", {
		className: "min-h-screen bg-background flex flex-col items-center justify-center gap-5 p-6",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
				className: "text-2xl font-bold",
				children: "ফ্রিতে গ্যাস ফি নিন"
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx(Button, {
				asChild: true,
				children: /* @__PURE__ */ import_jsx_runtime.jsx(Link, {
					to: "/auth?next=/gas-loader",
					children: "লগইন করুন"
				})
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx(Button, {
				asChild: true,
				variant: "ghost",
				children: /* @__PURE__ */ import_jsx_runtime.jsx(Link, {
					to: "/",
					children: "ড্যাশবোর্ডে ফিরুন"
				})
			})
		]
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
					}), /* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
						to: "/batch-history",
						className: "inline-flex items-center gap-1.5 text-xs font-medium text-foreground/80 hover:text-primary transition-colors",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(History, { className: "w-3.5 h-3.5" }), " আমার ইতিহাস"]
					})]
				}),
				!loaderEnabled && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "rounded-2xl border border-destructive/40 bg-destructive/10 p-4 flex items-start gap-3 animate-fade-in",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(PowerOff, { className: "w-5 h-5 text-destructive shrink-0 mt-0.5" }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "space-y-0.5 min-w-0",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-sm font-semibold text-destructive",
							children: "গ্যাস নেওয়া আপাতত বন্ধ"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-xs text-destructive/80",
							children: "পরে আবার চেষ্টা করুন।"
						})]
					})]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "text-center space-y-2",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("h1", {
						className: "text-3xl md:text-4xl font-bold heading-shimmer inline-flex items-center gap-2",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(Sparkles, { className: "w-7 h-7 text-primary float-slow" }), fixedNetwork === "base" ? "Base নেটওয়ার্কে ETH গ্যাস নিন" : "ফ্রিতে গ্যাস ফি নিন"]
					}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-muted-foreground text-xs md:text-sm",
						children: fixedNetwork === "base" ? "GoodDollar · Base (ETH)" : "Celo · XDC"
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
						}), /* @__PURE__ */ import_jsx_runtime.jsx(Badge, {
							variant: isJobActive ? "default" : "secondary",
							children: {
								pending: "অপেক্ষায়",
								running: "চলছে",
								completed: "সম্পন্ন"
							}[job.status]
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
										" টি সম্পন্ন"
									]
								}), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
									className: "font-mono text-foreground",
									children: [progressPct, "%"]
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx(Progress, { value: progressPct }),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs",
								children: [
									/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "rounded-lg bg-muted/30 p-2",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
											className: "text-muted-foreground",
											children: "গ্যাস এসেছে"
										}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
											className: "font-semibold text-foreground",
											children: successCount || job.done
										})]
									}),
									/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "rounded-lg bg-muted/30 p-2",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
											className: "text-muted-foreground",
											children: "আগেই গ্যাস আছে বা আনা হয়েছে"
										}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
											className: "font-semibold text-foreground",
											children: enoughCount
										})]
									}),
									noGasCount > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "rounded-lg bg-muted/30 p-2",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
											className: "text-muted-foreground",
											children: "GoodDollar গ্যাস দেয়নি (ওয়ালেট খালি)"
										}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
											className: "font-semibold text-foreground",
											children: noGasCount
										})]
									}),
									blockedCount > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "rounded-lg bg-muted/30 p-2",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
											className: "text-muted-foreground",
											children: "কয়েন তোলার ৩ দিন হয়নি"
										}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
											className: "font-semibold text-foreground",
											children: blockedCount
										})]
									}),
									/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "rounded-lg bg-muted/30 p-2",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
											className: "text-muted-foreground",
											children: "ব্যর্থ"
										}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
											className: "font-semibold text-foreground",
											children: wallets.length ? failedCount : job.failed
										})]
									}),
									/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "rounded-lg bg-muted/30 p-2",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
											className: "text-muted-foreground",
											children: "অপেক্ষায়"
										}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
											className: "font-semibold text-foreground",
											children: pendingCount
										})]
									})
								]
							}),
							failureReasons.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "rounded-lg border border-border/60 bg-muted/20 p-2.5 text-xs space-y-1",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "font-semibold text-foreground",
									children: "ব্যর্থতার প্রধান কারণ:"
								}), failureReasons.map(([label, count]) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex items-center justify-between gap-2 text-muted-foreground",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
										className: "truncate",
										children: label
									}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
										className: "font-semibold text-foreground shrink-0",
										children: count
									})]
								}, label))]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "flex items-center justify-between gap-2 flex-wrap",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
									size: "sm",
									variant: "ghost",
									onClick: () => jobId && fetchStatus(jobId),
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(RefreshCw, { className: "w-3.5 h-3.5 mr-1" }), " হালনাগাদ"]
								}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex items-center gap-2",
									children: [isJobActive && !serverLost && /* @__PURE__ */ import_jsx_runtime.jsxs(AlertDialog, { children: [/* @__PURE__ */ import_jsx_runtime.jsx(AlertDialogTrigger, {
										asChild: true,
										children: /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
											size: "sm",
											variant: "destructive",
											disabled: cancelling,
											children: [cancelling ? /* @__PURE__ */ import_jsx_runtime.jsx(LoaderCircle, { className: "w-3.5 h-3.5 mr-1 animate-spin" }) : /* @__PURE__ */ import_jsx_runtime.jsx(Trash2, { className: "w-3.5 h-3.5 mr-1" }), "ব্যাচ বন্ধ করুন"]
										})
									}), /* @__PURE__ */ import_jsx_runtime.jsxs(AlertDialogContent, { children: [/* @__PURE__ */ import_jsx_runtime.jsxs(AlertDialogHeader, { children: [/* @__PURE__ */ import_jsx_runtime.jsx(AlertDialogTitle, { children: "এই ব্যাচ বন্ধ করবেন?" }), /* @__PURE__ */ import_jsx_runtime.jsx(AlertDialogDescription, { children: "অপেক্ষায় থাকা ওয়ালেটের কাজ বন্ধ হবে। সফল ওয়ালেট অপরিবর্তিত থাকবে।" })] }), /* @__PURE__ */ import_jsx_runtime.jsxs(AlertDialogFooter, { children: [/* @__PURE__ */ import_jsx_runtime.jsx(AlertDialogCancel, { children: "চালু রাখুন" }), /* @__PURE__ */ import_jsx_runtime.jsx(AlertDialogAction, {
										onClick: handleCancel,
										className: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
										children: "হ্যাঁ, বন্ধ করুন"
									})] })] })] }), (isJobDone || serverLost) && /* @__PURE__ */ import_jsx_runtime.jsx(Button, {
										size: "sm",
										variant: "outline",
										onClick: handleNewBatch,
										children: "নতুন ব্যাচ"
									})]
								})]
							}),
							workerError && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "font-semibold",
									children: "প্রক্সি / সার্ভার সমস্যা:"
								}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "break-words mt-0.5",
									children: workerError
								})]
							}),
							serverLost && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-foreground flex flex-wrap items-center justify-between gap-2",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "font-semibold",
									children: "ব্যাচটি স্বয়ংক্রিয়ভাবে চালু করা যায়নি।"
								}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
									className: "text-muted-foreground mt-0.5",
									children: [
										"বাকি ওয়ালেটগুলো আবার চালু করতে ",
										/* @__PURE__ */ import_jsx_runtime.jsx("strong", { children: "“আবার চালু করুন”" }),
										" বাটনে চাপুন।"
									]
								})] }), /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
									size: "sm",
									variant: "outline",
									onClick: handleRetryResume,
									disabled: retryingResume,
									children: [retryingResume ? /* @__PURE__ */ import_jsx_runtime.jsx(LoaderCircle, { className: "w-3.5 h-3.5 mr-1 animate-spin" }) : /* @__PURE__ */ import_jsx_runtime.jsx(RefreshCw, { className: "w-3.5 h-3.5 mr-1" }), "আবার চালু করুন"]
								})]
							}),
							failedWithSavedKeys.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 flex flex-wrap items-center justify-between gap-2",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "text-xs flex items-center gap-2",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(KeyRound, { className: "w-4 h-4 text-amber-500 shrink-0" }), /* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [
										"ডাটাবেসে ",
										/* @__PURE__ */ import_jsx_runtime.jsx("strong", { children: failedWithSavedKeys.length }),
										" টি ব্যর্থ ওয়ালেটের কী নিরাপদে সেভ আছে।"
									] })]
								}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
										size: "sm",
										variant: "outline",
										onClick: handleCopySavedFailedKeys,
										disabled: decryptingKeys,
										children: [decryptingKeys ? /* @__PURE__ */ import_jsx_runtime.jsx(LoaderCircle, { className: "w-3.5 h-3.5 mr-1 animate-spin" }) : /* @__PURE__ */ import_jsx_runtime.jsx(Copy, { className: "w-3.5 h-3.5 mr-1" }), "সেভ থাকা ব্যর্থ কী কপি করুন"]
									}), /* @__PURE__ */ import_jsx_runtime.jsxs(AlertDialog, { children: [/* @__PURE__ */ import_jsx_runtime.jsx(AlertDialogTrigger, {
										asChild: true,
										children: /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
											size: "sm",
											variant: "ghost",
											className: "text-destructive hover:text-destructive",
											disabled: clearingKeys,
											children: [/* @__PURE__ */ import_jsx_runtime.jsx(Trash2, { className: "w-3.5 h-3.5 mr-1" }), "কী মুছুন"]
										})
									}), /* @__PURE__ */ import_jsx_runtime.jsxs(AlertDialogContent, { children: [/* @__PURE__ */ import_jsx_runtime.jsxs(AlertDialogHeader, { children: [/* @__PURE__ */ import_jsx_runtime.jsx(AlertDialogTitle, { children: "সেভ থাকা ব্যর্থ কী মুছে ফেলবেন?" }), /* @__PURE__ */ import_jsx_runtime.jsxs(AlertDialogDescription, { children: [
										"ডাটাবেস থেকে এই ব্যাচের ",
										failedWithSavedKeys.length,
										" টি ব্যর্থ ওয়ালেটের এনক্রিপ্টেড কী স্থায়ীভাবে মুছে যাবে। আগে কপি করে নিন।"
									] })] }), /* @__PURE__ */ import_jsx_runtime.jsxs(AlertDialogFooter, { children: [/* @__PURE__ */ import_jsx_runtime.jsx(AlertDialogCancel, { children: "বাতিল" }), /* @__PURE__ */ import_jsx_runtime.jsx(AlertDialogAction, {
										onClick: handleClearSavedFailedKeys,
										className: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
										children: "হ্যাঁ, মুছুন"
									})] })] })] })]
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx(GasResultLists, { wallets }),
							isJobActive && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-[11px] text-muted-foreground text-center",
								children: "পেজ বন্ধ করলেও বা ফোন/ইন্টারনেট অফ করলেও সার্ভারে এই ব্যাচের কাজ চলতেই থাকবে।"
							})
						]
					})]
				}),
				!isJobActive && /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs(Card, {
						className: "color-card card-cyan shimmer-sheen border-0",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs(CardHeader, {
							className: "pb-2 flex-row items-center gap-3 space-y-0",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "icon-chip icon-cyan",
								children: /* @__PURE__ */ import_jsx_runtime.jsx(Wallet$1, { className: "w-4 h-4" })
							}), /* @__PURE__ */ import_jsx_runtime.jsx(CardTitle, {
								className: "text-sm font-semibold",
								children: "ওয়ালেটের ঠিকানা বা প্রাইভেট কী দিন"
							})]
						}), /* @__PURE__ */ import_jsx_runtime.jsxs(CardContent, {
							className: "space-y-3",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx(Textarea, {
									value: rawInput,
									onChange: (e) => setRawInput(e.target.value),
									placeholder: `0xAbC1234...\n0x123...64hex private key\n...`,
									className: "min-h-[180px] font-mono text-xs bg-card/70 border-border/60"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex flex-wrap items-center gap-2",
									children: [
										/* @__PURE__ */ import_jsx_runtime.jsx(Badge, {
											variant: "secondary",
											className: "bg-card/70",
											children: "ওয়ালেট শনাক্ত হয়েছে"
										}),
										/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
											onClick: handleClear,
											variant: "ghost",
											size: "sm",
											children: [/* @__PURE__ */ import_jsx_runtime.jsx(Trash2, { className: "w-4 h-4 mr-1" }), " মুছুন"]
										}),
										/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
											className: "ml-auto flex items-center gap-2 text-xs",
											children: [
												parsing && /* @__PURE__ */ import_jsx_runtime.jsx(LoaderCircle, { className: "w-3.5 h-3.5 animate-spin text-muted-foreground" }),
												/* @__PURE__ */ import_jsx_runtime.jsxs(Badge, {
													variant: "secondary",
													className: "bg-card/70",
													children: ["সঠিক: ", parsed.length]
												}),
												invalid.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs(Badge, {
													variant: "destructive",
													children: ["ভুল: ", invalid.length]
												})
											]
										})
									]
								}),
								invalid.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-xs",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
										className: "font-medium text-destructive mb-1",
										children: "ভুলগুলো বাদ পড়েছে:"
									}), /* @__PURE__ */ import_jsx_runtime.jsxs("pre", {
										className: "font-mono whitespace-pre-wrap break-all text-destructive/80",
										children: [invalid.slice(0, 8).join("\n"), invalid.length > 8 && `\n…and ${invalid.length - 8} more`]
									})]
								})
							]
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs(Card, {
						className: "color-card card-rose shimmer-sheen border-0",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs(CardHeader, {
							className: "pb-2 flex-row items-center gap-3 space-y-0",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "icon-chip icon-rose",
								children: /* @__PURE__ */ import_jsx_runtime.jsx(Tag, { className: "w-4 h-4" })
							}), /* @__PURE__ */ import_jsx_runtime.jsxs(CardTitle, {
								className: "text-sm font-semibold inline-flex items-center gap-1",
								children: ["ব্যাচের নাম ", /* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: "text-destructive",
									children: "*"
								})]
							})]
						}), /* @__PURE__ */ import_jsx_runtime.jsxs(CardContent, {
							className: "space-y-2",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
								value: batchName,
								onChange: (e) => setBatchName(e.target.value.slice(0, 80)),
								placeholder: "যেমন: সকালের ব্যাচ",
								className: "h-11 bg-card/70 border-border/60",
								maxLength: 80
							}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-[11px] text-muted-foreground",
								children: "এই ইতিহাস শুধু আপনার অ্যাকাউন্টে থাকবে।"
							})]
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs(Card, {
						className: "color-card card-amber shimmer-sheen border-0",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs(CardHeader, {
							className: "pb-2 flex-row items-center gap-3 space-y-0",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "icon-chip icon-amber",
								children: /* @__PURE__ */ import_jsx_runtime.jsx(Settings, { className: "w-4 h-4" })
							}), /* @__PURE__ */ import_jsx_runtime.jsx(CardTitle, {
								className: "text-sm font-semibold",
								children: "সেটিংস"
							})]
						}), /* @__PURE__ */ import_jsx_runtime.jsxs(CardContent, {
							className: "space-y-4",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [
								/* @__PURE__ */ import_jsx_runtime.jsx(Label, {
									className: "text-xs mb-2 block",
									children: "নেটওয়ার্ক"
								}),
								fixedNetwork ? /* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "h-10 rounded-lg border border-primary bg-primary text-primary-foreground text-xs font-bold uppercase tracking-wider flex items-center justify-center",
									children: "Base (ETH)"
								}) : /* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "grid grid-cols-3 gap-2",
									children: [
										"celo",
										"xdc",
										"fuse"
									].map((n) => /* @__PURE__ */ import_jsx_runtime.jsx(Button, {
										type: "button",
										onClick: () => setNetwork(n),
										className: `h-10 rounded-lg border text-xs font-bold uppercase tracking-wider transition ${network === n ? "bg-primary text-primary-foreground border-primary" : "bg-card/70 border-border/60 text-muted-foreground hover:border-primary/40"}`,
										children: n === "celo" ? "Celo" : n === "xdc" ? "XDC" : "Fuse"
									}, n))
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("p", { className: "text-[10px] text-muted-foreground mt-1" })
							] }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "flex justify-between text-xs mb-2",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(Label, { children: "অনুরোধের মাঝে বিরতি" }), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
									className: "text-muted-foreground font-semibold",
									children: [delaySec, " সেকেন্ড"]
								})]
							}), /* @__PURE__ */ import_jsx_runtime.jsx(Slider, {
								value: [delaySec],
								onValueChange: (v) => setDelaySec(v[0]),
								min: 0,
								max: 10,
								step: 1
							})] })]
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "sticky bottom-4 flex justify-center pt-2",
						children: /* @__PURE__ */ import_jsx_runtime.jsxs(AlertDialog, { children: [/* @__PURE__ */ import_jsx_runtime.jsx(AlertDialogTrigger, {
							asChild: true,
							children: /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
								size: "lg",
								className: "btn-premium text-primary-foreground w-full max-w-md font-semibold tracking-wide",
								disabled: parsed.length === 0 || submitting || !batchName.trim() || !loaderEnabled,
								children: [!loaderEnabled ? /* @__PURE__ */ import_jsx_runtime.jsx(PowerOff, { className: "w-4 h-4 mr-2" }) : submitting ? /* @__PURE__ */ import_jsx_runtime.jsx(LoaderCircle, { className: "w-4 h-4 mr-2 animate-spin" }) : /* @__PURE__ */ import_jsx_runtime.jsx(Rocket, { className: "w-4 h-4 mr-2" }), !loaderEnabled ? "আপাতত বন্ধ" : `ফ্রিতে গ্যাস নিন (${parsed.length} ওয়ালেট)`]
							})
						}), /* @__PURE__ */ import_jsx_runtime.jsxs(AlertDialogContent, { children: [/* @__PURE__ */ import_jsx_runtime.jsxs(AlertDialogHeader, { children: [/* @__PURE__ */ import_jsx_runtime.jsx(AlertDialogTitle, { children: "গ্যাসের অনুরোধ পাঠাবেন?" }), /* @__PURE__ */ import_jsx_runtime.jsx(AlertDialogDescription, {
							asChild: true,
							children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "space-y-2 text-sm",
								children: [
									false,
									!batchName.trim() && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
										className: "text-destructive",
										children: "ব্যাচের নাম দিন।"
									}),
									batchName.trim() && /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("p", { children: [
										/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
											className: "font-semibold text-foreground",
											children: [
												"\"",
												batchName.trim(),
												"\""
											]
										}),
										" ",
										"— ",
										parsed.length,
										" টি ওয়ালেট, ",
										delaySec,
										" সেকেন্ড বিরতি।"
									] }), /* @__PURE__ */ import_jsx_runtime.jsx("p", { children: "ফলাফল শুধু আপনার অ্যাকাউন্টে দেখা যাবে।" })] })
								]
							})
						})] }), /* @__PURE__ */ import_jsx_runtime.jsxs(AlertDialogFooter, { children: [/* @__PURE__ */ import_jsx_runtime.jsx(AlertDialogCancel, { children: "বাতিল" }), /* @__PURE__ */ import_jsx_runtime.jsx(AlertDialogAction, {
							onClick: handleSubmit,
							disabled: submitting || !batchName.trim(),
							className: "btn-premium text-primary-foreground",
							children: "গ্যাসের অনুরোধ পাঠান"
						})] })] })] })
					})
				] })
			]
		})
	});
};
export { GasLoader as t };
