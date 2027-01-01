// node_modules/.nitro/vite/services/ssr/assets/claimRetry-Bo6h8mL1.js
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
export { shouldRequeueClaim as n, isTransientRpcError as t };
