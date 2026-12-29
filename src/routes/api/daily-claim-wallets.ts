import { createFileRoute } from "@tanstack/react-router";
import { verifyFirebaseBearer } from "@/lib/gas-loader/auth.server";
import {
  addDailyWallets,
  assignDailyWalletsGroup,
  createDailyGroup,
  deleteDailyGroup,
  deleteDailyWallet,
  listDailyWallets,
  toggleDailyWallet,
  updateDailyGroup,
} from "@/lib/daily-claim/worker.server";

export const Route = createFileRoute("/api/daily-claim-wallets")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const user = await verifyFirebaseBearer(request);
        if (!user) {
          return Response.json(
            { error: "unauthorized" },
            { status: 401, headers: { "Cache-Control": "no-store" } },
          );
        }
        const url = new URL(request.url);
        let body: Record<string, unknown> = {};
        try {
          body = (await request.json()) as Record<string, unknown>;
        } catch {
          body = {};
        }
        const action =
          (typeof body.action === "string" && body.action) ||
          url.searchParams.get("action") ||
          "";

        switch (action) {
          case "list":
            return Response.json(
              { wallets: listDailyWallets(user.uid) },
              { headers: { "Cache-Control": "no-store" } },
            );
          case "create_group": {
            const res = createDailyGroup(user.uid, body);
            return Response.json(res, { status: res.error ? 400 : 200 });
          }
          case "update_group": {
            const res = updateDailyGroup(user.uid, body);
            return Response.json(res, { status: res.error ? 400 : 200 });
          }
          case "delete_group": {
            const id = typeof body.id === "string" ? body.id : "";
            const res = deleteDailyGroup(user.uid, id);
            return Response.json(res, { status: res.error ? 404 : 200 });
          }
          case "add": {
            const keys = Array.isArray(body.private_keys) ? body.private_keys : [];
            const res = addDailyWallets(user.uid, keys, body.network, body.group_id);
            return Response.json(res, { status: "error" in res ? 400 : 200 });
          }
          case "assign_group": {
            const ids = Array.isArray(body.wallet_ids)
              ? body.wallet_ids.filter((x): x is string => typeof x === "string")
              : [];
            const gid = typeof body.group_id === "string" && body.group_id ? body.group_id : null;
            const res = assignDailyWalletsGroup(user.uid, ids, gid);
            return Response.json(res, { status: res.error ? 400 : 200 });
          }
          case "toggle": {
            const id = typeof body.id === "string" ? body.id : "";
            const res = toggleDailyWallet(user.uid, id, Boolean(body.is_active));
            return Response.json(res, { status: res.error ? 404 : 200 });
          }
          case "delete": {
            const id = typeof body.id === "string" ? body.id : "";
            const res = deleteDailyWallet(user.uid, id);
            return Response.json(res, { status: res.error ? 404 : 200 });
          }
          default:
            return Response.json({ error: "invalid action" }, { status: 400 });
        }
      },
    },
  },
});
