import { U as require_jsx_runtime } from "./_libs/@radix-ui/react-alert-dialog+[...].mjs";
// node_modules/.nitro/vite/services/ssr/assets/_._lovable.oauth.consent-BB2tfj1I.js
var import_jsx_runtime = require_jsx_runtime();
var SplitErrorComponent = ({ error }) => /* @__PURE__ */ import_jsx_runtime.jsx("main", {
	className: "min-h-screen grid place-items-center p-6",
	children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "glass rounded-2xl p-6 max-w-md text-center",
		children: [/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
			className: "text-lg font-semibold mb-2",
			children: "সংযোগের অনুরোধ খোলা যায়নি"
		}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
			className: "text-sm text-muted-foreground",
			children: error instanceof Error ? error.message : String(error)
		})]
	})
});
export { SplitErrorComponent as errorComponent };
