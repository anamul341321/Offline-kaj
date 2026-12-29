import { createFileRoute } from '@tanstack/react-router';
import { secureEqual } from '@/lib/claim-app-rules';
import { accountSelector, connectionRequest, uniqueAccount } from '@/lib/claim-app-account';

export const Route = createFileRoute('/api/claim-app-connect')({ server: { handlers: {
  POST: async ({ request }) => {
    const real = process.env['ADMIN_PASSWORD'];
    const supplied = request.headers.get('x-admin-password') ?? '';
    if (!real || supplied.length > 4096 || !await secureEqual(supplied, real)) return new Response('Unauthorized', { status: 401 });
    try {
      const raw = await request.text();
      if (raw.length > 500) return new Response('Invalid request', { status: 400 });
      const body = connectionRequest.parse(JSON.parse(raw));
      const { supabaseAdmin: admin } = await import('@/integrations/supabase/client.server');
      if (body.ownerId || body.account) {
        let query = admin.from('profiles').select('id');
        if (body.ownerId) query = query.eq('id', body.ownerId);
        else if (body.account) {
          const selector = accountSelector(body.account);
          query = query.ilike(selector.column, selector.value);
        }
        const { data: matches, error: matchError } = await query.limit(2);
        if (matchError) return new Response('অ্যাকাউন্ট খোঁজা যায়নি', { status: 503 });
        const owner = uniqueAccount(matches);
        if (!owner) return new Response('একটি নির্দিষ্ট অ্যাকাউন্ট পাওয়া যায়নি; আগে এই অ্যাপে লগইন বা ওয়ালেট সংযুক্ত করুন', { status: 404 });
        const { error } = await admin.from('claim_app_recipients').upsert({ owner_user_id: owner.id, enabled: body.enabled ?? true });
        if (error) return new Response('Connection not saved', { status: 503 });
      }
      const [{ data: users, error }, { data: recipients, error: connectionError }] = await Promise.all([
        admin.from('profiles').select('id,display_name,email,wallet_address').order('created_at', { ascending: false }).limit(500),
        admin.from('claim_app_recipients').select('owner_user_id').eq('enabled', true),
      ]);
      if (error || connectionError) return new Response('Accounts unavailable', { status: 503 });
      const ids = (recipients ?? []).map(row => row.owner_user_id);
      const { data: permitted, error: profileError } = ids.length ? await admin.from('profiles').select('id,display_name,email,wallet_address').in('id', ids) : { data: [], error: null };
      if (profileError) return new Response('Accounts unavailable', { status: 503 });
      return Response.json({ users, permitted, tokenSet: !!process.env['CLAIM_APP_TOKEN'] }, { headers: { 'Cache-Control': 'no-store' } });
    } catch { return new Response('Invalid request', { status: 400 }); }
  },
} } });