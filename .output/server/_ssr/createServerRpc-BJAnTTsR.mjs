import { t as TSS_SERVER_FUNCTION } from "./server-Dxsj7bET.mjs";
// node_modules/.nitro/vite/services/ssr/assets/createServerRpc-BJAnTTsR.js
var createServerRpc = (serverFnMeta, splitImportFn) => {
	const url = "/_serverFn/" + serverFnMeta.id;
	return Object.assign(splitImportFn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
export { createServerRpc as t };
