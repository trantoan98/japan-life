// Supabase Edge Function: Signed PDF URL Issuer with Watermark Metadata
// Deploy: supabase functions deploy signed-pdf
// Requires private storage bucket `paid-pdfs` in Supabase Storage (or Cloudflare R2).
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const SIGNED_URL_TTL_SECONDS = 300; // 5 minutes

async function sha256Short(input: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input));
  return [...new Uint8Array(buf)].slice(0, 8).map((b) => b.toString(16).padStart(2, '0')).join('').toUpperCase();
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') {
    return new Response('Method Not Allowed', { status: 405 });
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY') || '';
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
  const authHeader = req.headers.get('Authorization') || '';

  if (!supabaseUrl || !anonKey || !serviceKey || !authHeader) {
    return new Response(JSON.stringify({ error: 'unauthorized' }), { status: 401 });
  }

  const userClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authHeader } },
  });
  const { data: userData, error: userErr } = await userClient.auth.getUser();
  if (userErr || !userData?.user) {
    return new Response(JSON.stringify({ error: 'invalid_token' }), { status: 401 });
  }

  let body: { assetId?: string };
  try {
    body = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: 'invalid_json' }), { status: 400 });
  }

  const assetId = String(body.assetId || '').trim();
  if (!assetId) {
    return new Response(JSON.stringify({ error: 'missing_asset_id' }), { status: 400 });
  }

  const adminClient = createClient(supabaseUrl, serviceKey);
  const { data: asset } = await adminClient.from('pdf_assets').select('*').eq('id', assetId).single();
  if (!asset) {
    return new Response(JSON.stringify({ error: 'asset_not_found' }), { status: 404 });
  }

  const user = userData.user;
  const isAdmin = (user.app_metadata?.role === 'admin');
  if (asset.is_paid && !isAdmin) {
    const { data: ent } = await adminClient
      .from('entitlements')
      .select('id')
      .eq('user_id', user.id)
      .eq('product_id', asset.product_id)
      .maybeSingle();
    if (!ent) {
      return new Response(JSON.stringify({ error: 'entitlement_required' }), { status: 403 });
    }
  }

  const { data: signed, error: signErr } = await adminClient.storage
    .from('paid-pdfs')
    .createSignedUrl(asset.storage_path, SIGNED_URL_TTL_SECONDS);

  if (signErr || !signed?.signedUrl) {
    return new Response(JSON.stringify({ error: 'sign_failed' }), { status: 500 });
  }

  const issuedAt = new Date().toISOString();
  const buyerName = String(user.user_metadata?.full_name || user.email || 'Member');
  const buyerEmail = String(user.email || '');
  const fingerprint = await sha256Short(`${user.id}:${assetId}:${issuedAt}`);

  return new Response(
    JSON.stringify({
      ok: true,
      url: signed.signedUrl,
      expiresInSec: SIGNED_URL_TTL_SECONDS,
      watermark: {
        enabled: Boolean(asset.watermark_enabled),
        label: `Licensed to ${buyerName} (${buyerEmail}) · ${fingerprint}`,
        issuedAt,
        fingerprint,
      },
    }),
    { status: 200, headers: { 'Content-Type': 'application/json' } },
  );
});
