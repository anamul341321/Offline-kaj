import { g as defineTool, h as defineMcp, i as _enum, m as ToolError, t as auth } from "../_libs/@lovable.dev/mcp-js+[...].mjs";
import { t as createClient } from "../_libs/supabase__supabase-js.mjs";
// node_modules/.nitro/vite/services/ssr/assets/mcp-G88gvVgh.js
function runtimeEnv(name) {
	const runtime = globalThis;
	return runtime.Deno?.env?.get?.(name) ?? runtime.process?.env?.[name];
}
function configuredEnv(names) {
	for (const name of names) {
		const value = runtimeEnv(name)?.trim();
		if (value) return value;
	}
}
function supabaseProjectUrl() {
	const url = configuredEnv(["SUPABASE_URL", "VITE_SUPABASE_URL"]);
	if (!url) throw new Error("SUPABASE_URL (or VITE_SUPABASE_URL) is required");
	return url;
}
function supabasePublishableKey() {
	const direct = configuredEnv(["SUPABASE_PUBLISHABLE_KEY", "VITE_SUPABASE_PUBLISHABLE_KEY"]);
	if (direct) return direct;
	const keyset = runtimeEnv("SUPABASE_PUBLISHABLE_KEYS");
	if (keyset) try {
		const parsed = JSON.parse(keyset);
		if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
			const keys = parsed;
			const key = [keys.default, ...Object.values(keys)].find((v) => typeof v === "string" && v.trim().startsWith("sb_publishable_"))?.trim();
			if (key) return key;
		}
	} catch {}
	const legacy = configuredEnv(["SUPABASE_ANON_KEY", "VITE_SUPABASE_ANON_KEY"]);
	if (legacy) return legacy;
	throw new Error("Supabase publishable key is required");
}
function supabaseForUser(ctx) {
	const token = ctx.getToken();
	if (!token) throw new Error("supabaseForUser requires a verified OAuth token");
	return createClient(supabaseProjectUrl(), supabasePublishableKey(), {
		global: { headers: { Authorization: `Bearer ${token}` } },
		auth: {
			persistSession: false,
			autoRefreshToken: false
		}
	});
}
var get_my_profile_default = defineTool({
	name: "get_my_profile",
	title: "Get my profile",
	description: "Return the signed-in user's profile (name, email, linked wallet).",
	inputSchema: {},
	annotations: {
		readOnlyHint: true,
		idempotentHint: true,
		openWorldHint: false
	},
	handler: async (_input, ctx) => {
		if (!ctx.isAuthenticated()) throw new ToolError("Not authenticated");
		const { data, error } = await supabaseForUser(ctx).from("profiles").select("display_name, email, wallet_address, auth_method").eq("id", ctx.getUserId()).maybeSingle();
		if (error) throw new ToolError(error.message);
		if (!data) return { content: [{
			type: "text",
			text: "No profile found."
		}] };
		const profile = {
			display_name: data.display_name,
			email: data.email,
			wallet_address: data.wallet_address,
			auth_method: data.auth_method
		};
		return {
			content: [{
				type: "text",
				text: JSON.stringify(profile)
			}],
			structuredContent: { profile }
		};
	}
});
var list_claim_groups_default = defineTool({
	name: "list_claim_groups",
	title: "List my daily claim groups",
	description: "List the signed-in user's Daily Auto Claim groups with their network, schedule (Bangladesh time) and status.",
	inputSchema: { network: _enum(["celo", "xdc"]).optional().describe("Only show groups on this network.") },
	annotations: {
		readOnlyHint: true,
		idempotentHint: true,
		openWorldHint: false
	},
	handler: async ({ network }, ctx) => {
		if (!ctx.isAuthenticated()) throw new ToolError("Not authenticated");
		let q = supabaseForUser(ctx).from("daily_claim_groups").select("id, name, network, enabled, start_hour_bd, start_minute_bd, retry_wait_minutes").order("created_at", { ascending: true });
		if (network) q = q.eq("network", network);
		const { data, error } = await q;
		if (error) throw new ToolError(error.message);
		const groups = (data ?? []).map((g) => ({
			id: g.id,
			name: g.name,
			network: g.network,
			enabled: g.enabled,
			start_time_bd: `${String(g.start_hour_bd).padStart(2, "0")}:${String(g.start_minute_bd).padStart(2, "0")}`,
			retry_wait_minutes: g.retry_wait_minutes
		}));
		return {
			content: [{
				type: "text",
				text: groups.length ? groups.map((g) => `${g.name} [${g.network}] ${g.start_time_bd} BD ${g.enabled ? "on" : "off"}`).join("\n") : "No claim groups."
			}],
			structuredContent: { groups }
		};
	}
});
var projectRef = {
	"BASE_URL": "/",
	"DEV": false,
	"MODE": "production",
	"PROD": true,
	"SSR": true,
	"TSS_DEV_SERVER": "false",
	"TSS_DEV_SSR_STYLES_BASEPATH": "/",
	"TSS_DEV_SSR_STYLES_ENABLED": "true",
	"TSS_DISABLE_CSRF_MIDDLEWARE_WARNING": "false",
	"TSS_INLINE_CSS_ENABLED": "false",
	"TSS_ROUTER_BASEPATH": "",
	"TSS_SERVER_FN_BASE": "/_serverFn/",
	"VITE_SUPABASE_PROJECT_ID": "eggsmcumkhwomccnjlku",
	"VITE_SUPABASE_PUBLISHABLE_KEY": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVnZ3NtY3Vta2h3b21jY25qbGt1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzcxMDkyNDUsImV4cCI6MjA5MjY4NTI0NX0.KEhVOzMfkr6Tw2L1BSOahqIrPHpqq2jNkpEAD55UiTc",
	"VITE_SUPABASE_URL": "https://eggsmcumkhwomccnjlku.supabase.co"
}["VITE_SUPABASE_PROJECT_ID"] ?? "project-ref-unset";
var mcp_default = defineMcp({
	name: "remix-of-good-app-gas",
	title: "Remix of Good-app-gas",
	version: "0.1.0",
	instructions: "Tools for Good-App (Celo/XDC GoodDollar utilities). Read your profile and list your Daily Auto Claim groups.",
	auth: auth.oauth.issuer({
		issuer: `https://${projectRef}.supabase.co/auth/v1`,
		acceptedAudiences: "authenticated"
	}),
	tools: [get_my_profile_default, list_claim_groups_default]
});
export { mcp_default as default };
