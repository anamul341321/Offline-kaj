import { createFileRoute } from "@tanstack/react-router";
import { verifyFirebaseBearer } from "@/lib/gas-loader/auth.server";
import { decryptOwnerSecret, encryptOwnerSecret } from "@/lib/gas-loader/crypto.server";

export const Route = createFileRoute("/api/gas-loader-crypto")({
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

        let body: Record<string, unknown>;
        try {
          body = (await request.json()) as Record<string, unknown>;
        } catch {
          return Response.json({ error: "invalid json" }, { status: 400 });
        }

        const action = body.action;
        if (action === "encrypt") {
          const rawKeys = body.keys;
          if (!rawKeys || typeof rawKeys !== "object" || Array.isArray(rawKeys)) {
            return Response.json({ error: "keys object required" }, { status: 400 });
          }
          const entries = Object.entries(rawKeys as Record<string, unknown>).slice(0, 5000);
          const encrypted: Record<string, string> = {};
          for (const [addr, val] of entries) {
            if (
              !/^0x[a-fA-F0-9]{40}$/.test(addr) ||
              typeof val !== "string" ||
              !/^(0x)?[a-fA-F0-9]{64}$/.test(val.trim())
            ) {
              continue;
            }
            encrypted[addr.toLowerCase()] = encryptOwnerSecret(user.uid, val.trim());
          }
          return Response.json({ encrypted }, { headers: { "Cache-Control": "no-store" } });
        }

        if (action === "decrypt") {
          const items = body.items;
          if (!Array.isArray(items)) {
            return Response.json({ error: "items array required" }, { status: 400 });
          }
          const keys: Record<string, string> = {};
          for (const item of items.slice(0, 5000)) {
            if (!item || typeof item !== "object") continue;
            const rec = item as { address?: unknown; encrypted_key?: unknown };
            if (typeof rec.address !== "string" || typeof rec.encrypted_key !== "string") continue;
            const plain = decryptOwnerSecret(user.uid, rec.encrypted_key);
            if (plain) keys[rec.address.toLowerCase()] = plain;
          }
          return Response.json({ keys }, { headers: { "Cache-Control": "no-store" } });
        }

        return Response.json({ error: "invalid action" }, { status: 400 });
      },
    },
  },
});
