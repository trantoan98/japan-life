// Supabase Edge Function: Payment Webhook Handler (Stripe / PayPay / SePay / PayOS / VietQR)
// Deploy: supabase functions deploy payment-webhook --no-verify-jwt
// Required secrets (set via `supabase secrets set`):
//   SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, STRIPE_WEBHOOK_SECRET, PAYOS_CHECKSUM_KEY, RESEND_API_KEY
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

async function hmacSha256Hex(secret: string, message: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(message));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

async function sendReceiptEmail(to: string, orderId: string, productId: string, amount: number, currency: string) {
  const apiKey = Deno.env.get('RESEND_API_KEY');
  if (!apiKey || !to) return;
  await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: Deno.env.get('RECEIPT_FROM_EMAIL') || 'billing@japanlife.app',
      to: [to],
      subject: `[JAPAN LIFE] Xác nhận thanh toán đơn hàng #${orderId.slice(0, 8)}`,
      text: `Cảm ơn bạn đã mua "${productId}". Số tiền: ${amount} ${currency}. Quyền truy cập VIP/khóa học đã được mở tự động trên tài khoản của bạn.`,
    }),
  }).catch(() => {});
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') {
    return new Response('Method Not Allowed', { status: 405 });
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
  if (!supabaseUrl || !serviceKey) {
    return new Response(JSON.stringify({ error: 'server_misconfigured' }), { status: 500 });
  }

  const url = new URL(req.url);
  const provider = (url.searchParams.get('provider') || 'stripe').toLowerCase();
  const rawBody = await req.text();

  // Verify webhook signature strictly before processing any payment state
  if (provider === 'stripe') {
    const secret = Deno.env.get('STRIPE_WEBHOOK_SECRET') || '';
    const sigHeader = req.headers.get('stripe-signature') || '';
    const tPart = sigHeader.split(',').find((p) => p.startsWith('t='))?.slice(2) || '';
    const v1Part = sigHeader.split(',').find((p) => p.startsWith('v1='))?.slice(3) || '';
    if (!secret || !tPart || !v1Part) {
      return new Response(JSON.stringify({ error: 'invalid_signature' }), { status: 401 });
    }
    const expected = await hmacSha256Hex(secret, `${tPart}.${rawBody}`);
    if (!timingSafeEqual(expected, v1Part)) {
      return new Response(JSON.stringify({ error: 'signature_mismatch' }), { status: 401 });
    }
  } else if (provider === 'payos' || provider === 'sepay' || provider === 'vietqr' || provider === 'paypay') {
    const secret = Deno.env.get(`${provider.toUpperCase()}_WEBHOOK_SECRET`) || Deno.env.get('PAYOS_CHECKSUM_KEY') || '';
    const provided = req.headers.get('x-webhook-signature') || '';
    if (!secret || !provided) {
      return new Response(JSON.stringify({ error: 'invalid_signature' }), { status: 401 });
    }
    const expected = await hmacSha256Hex(secret, rawBody);
    if (!timingSafeEqual(expected, provided)) {
      return new Response(JSON.stringify({ error: 'signature_mismatch' }), { status: 401 });
    }
  } else {
    return new Response(JSON.stringify({ error: 'unsupported_provider' }), { status: 400 });
  }

  let payload: Record<string, unknown>;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return new Response(JSON.stringify({ error: 'invalid_json' }), { status: 400 });
  }

  const orderId = String(payload.order_id || (payload.data as Record<string, unknown>)?.order_id || '');
  const txId = String(payload.id || payload.tx_id || '');
  if (!orderId || !txId) {
    return new Response(JSON.stringify({ error: 'missing_order_or_tx' }), { status: 400 });
  }

  const supabase = createClient(supabaseUrl, serviceKey);

  const { data: order, error: fetchErr } = await supabase
    .from('orders')
    .select('*')
    .eq('id', orderId)
    .single();

  if (fetchErr || !order) {
    return new Response(JSON.stringify({ error: 'order_not_found' }), { status: 404 });
  }

  // Idempotency: already paid orders return 200 without duplicating grants
  if (order.status === 'paid') {
    return new Response(JSON.stringify({ ok: true, idempotent: true }), { status: 200 });
  }

  await supabase
    .from('orders')
    .update({ status: 'paid', provider_tx_id: txId, paid_at: new Date().toISOString() })
    .eq('id', order.id);

  await supabase
    .from('entitlements')
    .upsert(
      {
        user_id: order.user_id,
        product_id: order.product_id,
        source_order_id: order.id,
        granted_at: new Date().toISOString(),
      },
      { onConflict: 'user_id,product_id' },
    );

  await sendReceiptEmail(order.receipt_email || '', order.id, order.product_id, order.amount, order.currency);

  return new Response(JSON.stringify({ ok: true, unlocked: order.product_id }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
});
