import { createFileRoute } from '@tanstack/react-router';
import { CLAIM_APP_MAX_BODY_BYTES, incomingClaimBatch, secureEqual } from '@/lib/claim-app-rules';

export const Route = createFileRoute('/api/public/receive-keys')({
  server: { handlers: { POST: async ({ request }) => {
    const token = process.env['CLAIM_APP_TOKEN'];
    if (!token) return Response.json({ error: 'Connection unavailable' }, { status: 503 });
    const authorization = request.headers.get('authorization') ?? '';
    if (authorization.length > 4096 || !await secureEqual(authorization, `Bearer ${token}`)) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const headers = { 'Cache-Control': 'no-store' };
    try {
      const reader = request.body?.getReader();
      if (!reader) return Response.json({ error: 'Invalid batch' }, { status: 400, headers });
      const chunks: Uint8Array[] = []; let size = 0;
      while (true) {
        const part = await reader.read();
        if (part.done) break;
        size += part.value.length;
        if (size > CLAIM_APP_MAX_BODY_BYTES) { await reader.cancel(); return Response.json({ error: 'Batch too large' }, { status: 413, headers }); }
        chunks.push(part.value);
      }
      const bytes = new Uint8Array(size); let offset = 0;
      for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.length; }
      const parsed = incomingClaimBatch.safeParse(JSON.parse(new TextDecoder().decode(bytes)));
      if (!parsed.success) return Response.json({ error: 'Invalid batch' }, { status: 400, headers });
      const { supabaseAdmin: admin } = await import('@/integrations/supabase/client.server');
      const { data: connection, error } = await admin.from('claim_app_recipients').select('owner_user_id').eq('enabled', true).order('owner_user_id').limit(1).maybeSingle();
      if (error || !connection) return Response.json({ error: 'Account not connected' }, { status: 503, headers });
      const { computeAddress } = await import('ethers');
      const { encryptCollectionKeys } = await import('@/lib/collection/crypto.server');
      const wallets: { address: string; key: string }[] = [];
      const seen = new Set<string>();
      for (const raw of parsed.data.keys) {
        const key = raw.startsWith('0x') ? raw : `0x${raw}`;
        let address: string;
        try { address = computeAddress(key).toLowerCase(); }
        catch { return Response.json({ error: 'Invalid wallet key' }, { status: 400, headers }); }
        if (seen.has(address)) continue;
        seen.add(address);
        wallets.push({ address, key });
      }
      const encrypted = await encryptCollectionKeys(wallets.map(wallet => wallet.key));
      const rows = wallets.map((wallet, index) => ({ address: wallet.address, encrypted: encrypted[index] }));
      const input = parsed.data;
      const result = await admin.rpc('receive_claim_app_batch', { p_owner: connection.owner_user_id, p_send: input.sendId, p_kind: input.kind, p_batch: input.batch, p_total: input.totalBatches, p_rows: rows });
      if (result.error) return Response.json({ error: 'Batch not accepted; retry with the same sendId' }, { status: 409, headers });
      const output = result.data as { received: number; runs: string[] };
      // Acknowledge durable receipt immediately. The existing minute scheduler
      // picks up the atomically created runs; never wait for claim execution here.
      return Response.json({ received: output.received, duplicate: output.received === 0 }, { headers });
    } catch {
      // Never log request bodies, provider errors or key-bearing validation details.
      return Response.json({ error: 'Unable to receive batch' }, { status: 400, headers });
    }
  } } },
});