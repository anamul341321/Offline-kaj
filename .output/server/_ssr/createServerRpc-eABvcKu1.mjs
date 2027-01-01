import { t as TSS_SERVER_FUNCTION } from "./server-Dh2lb5FP.mjs";
// node_modules/.nitro/vite/services/ssr/assets/createServerRpc-eABvcKu1.js
var createServerRpc = (serverFnMeta, splitImportFn) => {
	const url = "/_serverFn/" + serverFnMeta.id;
	return Object.assign(splitImportFn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
export { createServerRpc as t };
