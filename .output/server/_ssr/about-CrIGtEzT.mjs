import { t as Link } from "./router-CcV7I86e.mjs";
import { st as ArrowLeft } from "../_libs/lucide-react.mjs";
import { t as logo_default } from "./logo-BLdYa5Dl.mjs";
import { U as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
// node_modules/.nitro/vite/services/ssr/assets/about-CrIGtEzT.js
var import_jsx_runtime = require_jsx_runtime();
function About() {
	return /* @__PURE__ */ import_jsx_runtime.jsx("main", {
		className: "min-h-screen bg-background text-foreground p-5",
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "max-w-3xl mx-auto space-y-8 py-4",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
					to: "/",
					className: "inline-flex items-center gap-2 text-primary",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(ArrowLeft, { className: "h-4 w-4" }), "ড্যাশবোর্ডে ফিরুন"]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("header", {
					className: "flex items-center gap-4",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("img", {
						src: logo_default,
						width: 64,
						height: 64,
						alt: "Good-App",
						className: "rounded-xl"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("h1", {
						className: "text-3xl font-bold",
						children: "Good-App পরিচিতি"
					})]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
					className: "space-y-3",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
						className: "text-xl font-semibold",
						children: "ওয়ালেটের কাজ এক জায়গায়"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "leading-8 text-muted-foreground",
						children: "Good-App এ Celo ও XDC গ্যাস নেওয়া, G$ ক্লেইম, সময় ঠিক করে অটো ক্লেইম, ব্যাচে G$ সংগ্রহ, CELO পাঠানো এবং CELO সংগ্রহের সুবিধা রয়েছে।"
					})]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
					className: "space-y-3",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
						className: "text-xl font-semibold",
						children: "নিজের ফলাফল"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "leading-8 text-muted-foreground",
						children: "গ্যাস ও ক্লেইমের ফলাফল নিজের অ্যাকাউন্টে দেখা যায়। অন্য ব্যবহারকারীর ইতিহাস দেখার অনুমতি নেই।"
					})]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
					className: "space-y-3",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
						className: "text-xl font-semibold",
						children: "নেটওয়ার্কের ওপর নির্ভরশীল"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "leading-8 text-muted-foreground",
						children: "গ্যাস পাওয়া ও ক্লেইম সম্পন্ন হওয়া সংশ্লিষ্ট নেটওয়ার্ক এবং গ্যাস প্রদানকারীর নিয়মের ওপর নির্ভর করে। নির্দিষ্ট সময় বা পরিমাণ নিশ্চিত নয়।"
					})]
				})
			]
		})
	});
}
var SplitComponent = About;
export { SplitComponent as component };
