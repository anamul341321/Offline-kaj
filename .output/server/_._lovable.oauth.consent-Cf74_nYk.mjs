import { r as __toESM } from "./_runtime.mjs";
import { f as oauth, i as Route$5 } from "./_ssr/router-CoSrvsom.mjs";
import { u as require_react } from "./_libs/@floating-ui/react-dom+[...].mjs";
import { t as Button } from "./_ssr/button-BYVy_3eJ.mjs";
import { U as require_jsx_runtime } from "./_libs/@radix-ui/react-alert-dialog+[...].mjs";
// node_modules/.nitro/vite/services/ssr/assets/_._lovable.oauth.consent-Cf74_nYk.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Consent() {
	const { details, email } = Route$5.useLoaderData();
	const { authorization_id } = Route$5.useSearch();
	const [busy, setBusy] = import_react.useState(false);
	const [error, setError] = import_react.useState(null);
	const client = details?.client?.name ?? "An app";
	const scopes = String(details?.scope ?? "").split(" ").filter(Boolean);
	const label = (s) => s === "openid" ? "আপনার পরিচয় নিশ্চিত করুন" : s === "email" ? "ইমেইল জানান" : s === "profile" ? "সাধারণ পরিচিতি জানান" : `অতিরিক্ত অনুমতি: ${s}`;
	async function decide(approve) {
		setBusy(true);
		setError(null);
		const { data, error } = approve ? await oauth().approveAuthorization(authorization_id) : await oauth().denyAuthorization(authorization_id);
		if (error) {
			setBusy(false);
			setError(error.message);
			return;
		}
		const target = data?.redirect_url ?? data?.redirect_to;
		if (!target) {
			setBusy(false);
			setError("আবার চেষ্টা করুন।");
			return;
		}
		window.location.href = target;
	}
	return /* @__PURE__ */ import_jsx_runtime.jsx("main", {
		className: "min-h-screen grid place-items-center p-6",
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "glass rounded-2xl p-6 max-w-md w-full space-y-4",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsxs("h1", {
					className: "text-xl font-semibold",
					children: [client, " কে Good-App এ যুক্ত করুন"]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
					className: "text-sm text-muted-foreground",
					children: ["লগইন: ", email]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
					className: "text-sm",
					children: [client, " আপনার পরিচিতি ও অটো ক্লেইমের গ্রুপের তালিকা দেখতে পারবে।"]
				}),
				details?.redirect_uri && /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
					className: "text-xs text-muted-foreground break-all",
					children: ["ফেরার ঠিকানা: ", details.redirect_uri]
				}),
				scopes.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsx("ul", {
					className: "text-sm list-disc pl-5",
					children: scopes.map((s) => /* @__PURE__ */ import_jsx_runtime.jsx("li", { children: label(s) }, s))
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "text-xs text-muted-foreground",
					children: "এতে অন্য ব্যবহারকারীর তথ্য দেখার অনুমতি মেলে না।"
				}),
				error && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
					role: "alert",
					className: "text-sm text-destructive",
					children: error
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex gap-2",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(Button, {
						className: "flex-1",
						disabled: busy,
						onClick: () => decide(true),
						children: "অনুমতি দিন"
					}), /* @__PURE__ */ import_jsx_runtime.jsx(Button, {
						className: "flex-1",
						variant: "outline",
						disabled: busy,
						onClick: () => decide(false),
						children: "সংযোগ বাতিল"
					})]
				})
			]
		})
	});
}
export { Consent as component };
