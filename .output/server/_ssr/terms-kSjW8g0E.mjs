import { t as Link } from "./router-DQgu1jYS.mjs";
import { st as ArrowLeft } from "../_libs/lucide-react.mjs";
import { U as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
// node_modules/.nitro/vite/services/ssr/assets/terms-kSjW8g0E.js
var import_jsx_runtime = require_jsx_runtime();
function Terms() {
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
				/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
					className: "text-3xl font-bold",
					children: "ব্যবহারের শর্ত"
				}),
				[
					["সঠিক ব্যবহার", "শুধু নিজের ওয়ালেট অথবা যে ওয়ালেট পরিচালনার অনুমতি আছে, সেটিই ব্যবহার করুন। ভুল তথ্য, প্রতারণা বা অন্যের কাজে বাধা দেওয়া গ্রহণযোগ্য নয়।"],
					["গ্যাস ও ক্লেইম", "গ্যাস পাওয়ার সুযোগ সংশ্লিষ্ট প্রদানকারীর নিয়ম, নেটওয়ার্ক ও ওয়ালেটের যোগ্যতার ওপর নির্ভরশীল। নির্দিষ্ট গ্যাসের পরিমাণ বা পাওয়ার সময় নিশ্চিত নয়।"],
					["লেনদেনের দায়িত্ব", "পাঠানোর আগে প্রাপকের ঠিকানা, নেটওয়ার্ক, টোকেন ও পরিমাণ ভালোভাবে মিলিয়ে নিন। নিশ্চিত হওয়া ব্লকচেইন লেনদেন অ্যাপ থেকে ফেরানো যায় না।"],
					["প্রাইভেট কী ও নিরাপত্তা", "প্রাইভেট কী দিলে অ্যাপ সেই ওয়ালেটের লেনদেন সই করতে পারে। নিজের অনুমোদিত ওয়ালেটের কী ছাড়া অন্য কী দেবেন না। আপনার ডিভাইস, অ্যাকাউন্ট ও কী সুরক্ষিত রাখার দায়িত্ব আপনার।"],
					["ব্যক্তিগত ইতিহাস", "অ্যাকাউন্টের ইতিহাস শুধু সংশ্লিষ্ট ব্যবহারকারীর জন্য। অন্যের ইতিহাস বা কী দেখার চেষ্টা করবেন না। ব্লকচেইনের প্রকাশ্য লেনদেন এই ব্যক্তিগত ইতিহাসের বাইরে থাকে।"],
					["ঝুঁকি ও সীমাবদ্ধতা", "নেটওয়ার্ক বন্ধ থাকা, তৃতীয় পক্ষের সেবার সমস্যা বা ভুল ঠিকানার কারণে ক্ষতি হতে পারে। ক্রিপ্টো ব্যবহারে ঝুঁকি আছে; আগে অল্প পরিমাণ দিয়ে পরীক্ষা করুন। সেবা ও নিয়ম পরিবর্তন হতে পারে।"]
				].map(([title, text]) => /* @__PURE__ */ import_jsx_runtime.jsxs("section", {
					className: "space-y-3",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
						className: "text-xl font-semibold",
						children: title
					}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "leading-8 text-muted-foreground",
						children: text
					})]
				}, title))
			]
		})
	});
}
var SplitComponent = Terms;
export { SplitComponent as component };
