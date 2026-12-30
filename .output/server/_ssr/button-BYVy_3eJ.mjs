import { r as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { P as Slot, U as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { t as cva } from "../_libs/class-variance-authority+clsx.mjs";
import { s as cn } from "./router-CoSrvsom.mjs";
// node_modules/.nitro/vite/services/ssr/assets/button-BYVy_3eJ.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var buttonVariants = cva("inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-semibold ring-offset-background premium-btn focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0", {
	variants: {
		variant: {
			default: "bg-gradient-to-br from-primary via-primary to-accent text-primary-foreground shadow-[0_8px_24px_-10px_var(--primary)] hover:brightness-110 hover:-translate-y-0.5",
			destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
			outline: "border border-primary/25 bg-card/70 backdrop-blur-md shadow-sm hover:border-primary/60 hover:bg-primary/10 hover:text-primary hover:-translate-y-0.5",
			secondary: "bg-secondary/80 backdrop-blur text-secondary-foreground border border-border/60 hover:bg-secondary hover:-translate-y-0.5",
			ghost: "hover:bg-primary/10 hover:text-primary",
			link: "text-primary underline-offset-4 hover:underline"
		},
		size: {
			default: "h-10 px-4 py-2",
			sm: "h-9 rounded-xl px-4",
			lg: "h-12 rounded-2xl px-8 text-base",
			icon: "h-10 w-10"
		}
	},
	defaultVariants: {
		variant: "default",
		size: "default"
	}
});
var Button = import_react.forwardRef(({ className, variant, size, asChild = false, ...props }, ref) => {
	return /* @__PURE__ */ import_jsx_runtime.jsx(asChild ? Slot : "button", {
		className: cn(buttonVariants({
			variant,
			size,
			className
		})),
		ref,
		...props
	});
});
Button.displayName = "Button";
export { buttonVariants as n, Button as t };
