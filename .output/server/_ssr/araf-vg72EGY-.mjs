import { r as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { t as DailyClaim } from "./DailyClaim-BTHXC__v.mjs";
import { t as Button } from "./button-CSOjFHsc.mjs";
import { t as GasLoader } from "./GasLoader-8aivL8c4.mjs";
import { U as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
// node_modules/.nitro/vite/services/ssr/assets/araf-vg72EGY-.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function ArafPage() {
	const [tab, setTab] = import_react.useState("claim");
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
		className: "sticky top-0 z-50 flex justify-center p-3 bg-background/70 backdrop-blur-xl border-b border-border/50",
		children: /* @__PURE__ */ import_jsx_runtime.jsx("div", {
			className: "flex gap-1 rounded-full border border-border/60 bg-muted/40 p-1 shadow-lg",
			children: [["claim", "অটো ক্লেইম"], ["gas", "ফ্রিতে গ্যাস নিন"]].map(([k, label]) => /* @__PURE__ */ import_jsx_runtime.jsx(Button, {
				onClick: () => setTab(k),
				className: `premium-btn rounded-full px-4 py-2 text-sm font-semibold transition-all duration-300 ${tab === k ? "bg-primary text-primary-foreground shadow-md scale-105" : "text-muted-foreground hover:text-foreground"}`,
				children: label
			}, k))
		})
	}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
		className: "animate-fade-up",
		children: tab === "claim" ? /* @__PURE__ */ import_jsx_runtime.jsx(DailyClaim, {}) : /* @__PURE__ */ import_jsx_runtime.jsx(GasLoader, {})
	}, tab)] });
}
export { ArafPage as component };
