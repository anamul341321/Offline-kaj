// Authenticated endpoint: saves pasted private keys in bounded, idempotent
// chunks. One logical batch can contain any number of keys; the worker starts
// only after the final chunk has been committed.

import { Wallet } from "npm:ethers@6.13.4";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { resolveNetwork } from "../_shared/gdNetworks.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const MAX_KEYS_PER_REQUEST = 1000;
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;

async function getUserFromAuthHeader(authHeader: string | null): Promise<{ id: string; email: string | null } | null> {
  if (!authHeader) return null;
  const token = authHeader.replace(/^Bearer\s+/i, "");
  if (!token || token === SUPABASE_ANON_KEY) return null;
  try {
    const supa = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      global: { headers: { Authorization: `Bearer ${token}` } },
    });
    const { data, error } = await supa.auth.getUser();
    if (error || !data?.user) return null;
    return { id: data.user.id, email: data.user.email ?? null };
  } catch {
    return null;
  }
}

function sbHeaders(extra: Record<string, string> = {}) {
  return {
    "Content-Type": "application/json",
    apikey: SUPABASE_SERVICE_ROLE_KEY,
    Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
    ...extra,
  };
}

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  const user = await getUserFromAuthHeader(req.headers.get("Authorization"));
  if (!user) return json({ error: "Sign in required" }, 401);

  let body: any;
  try {
    body = await req.json();
  } catch {
    return json({ error: "invalid json" }, 400);
  }

  const rawKeys: string[] = Array.isArray(body?.private_keys) ? body.private_keys : [];
  const batchName: string =
    typeof body?.batch_name === "string" && body.batch_name.trim()
      ? body.batch_name.trim().slice(0, 80)
      : `Claim ${new Date().toISOString().slice(0, 16).replace("T", " ")}`;
  const network = resolveNetwork(body?.network).id;
  const final = body?.final !== false;
  const clientBatchId = typeof body?.client_batch_id === "string" && body.client_batch_id.trim()
    ? body.client_batch_id.trim()
    : crypto.randomUUID();

  if (rawKeys.length === 0) return json({ error: "no private keys provided" }, 400);
  if (rawKeys.length > MAX_KEYS_PER_REQUEST) {
    return json({ error: "max 1000 keys per request; use chunked upload", chunking_required: true }, 400);
  }

  const seen = new Set<string>();
  const valid: { address: string; key: string }[] = [];
  let invalid = 0;

  for (const raw of rawKeys) {
    if (typeof raw !== "string") {
      invalid++;
      continue;
    }
    let pk = raw.trim();
    if (!pk) continue;
    if (!pk.startsWith("0x")) pk = "0x" + pk;
    if (!/^0x[a-fA-F0-9]{64}$/.test(pk)) {
      invalid++;
      continue;
    }
    try {
      const w = new Wallet(pk);
      const address = w.address.toLowerCase();
      if (seen.has(address)) continue;
      seen.add(address);
      valid.push({ address: w.address, key: pk });
    } catch {
      invalid++;
    }
  }

  if (valid.length === 0) return json({ error: "no valid private keys" }, 400);

  const saveRes = await fetch(`${SUPABASE_URL}/rest/v1/rpc/append_gd_claim_chunk`, {
    method: "POST",
    headers: sbHeaders(),
    body: JSON.stringify({
      p_owner: user.id,
      p_owner_label: user.email,
      p_client_batch: clientBatchId,
      p_batch_name: batchName,
      p_network: network,
      p_final: final,
      p_rows: valid,
    }),
  });
  const saved = await saveRes.json().catch(() => null);
  if (!saveRes.ok || !saved?.job_id) {
    return json({ error: saved?.message || saved?.error || "failed to save claim chunk" }, saveRes.status === 400 ? 400 : 500);
  }

  if (final) {
    fetch(`${SUPABASE_URL}/functions/v1/gd-claim-worker`, {
      method: "POST",
      headers: sbHeaders(),
      body: JSON.stringify({ trigger: "submit", job_id: saved.job_id }),
    }).catch(() => {});
  }

  return json({
    job_id: saved.job_id,
    total: saved.total,
    received: saved.received,
    complete: saved.complete,
    invalid,
  });
});
