// Pure commerce & security helpers: server-side RBAC check, VietQR generator, PDF watermark stamp

export const PAYMENT_PROVIDERS = [
  { id: 'stripe', region: 'JP / Global', label: 'Stripe (Visa, JCB, Konbini Pay, Apple Pay)', currency: 'JPY' },
  { id: 'paypay', region: 'JP', label: 'PayPay', currency: 'JPY' },
  { id: 'vietqr', region: 'VN', label: 'VietQR / Chuyển khoản 24/7', currency: 'VND' },
  { id: 'payos', region: 'VN', label: 'PayOS / SePay (Tự động duyệt Webhook)', currency: 'VND' },
];

/**
 * Strictly checks server-verified JWT app_metadata.role claim (never trusts client flags).
 */
export function verifyServerAdmin(user) {
  if (!user || typeof user !== 'object') return false;
  return user.app_metadata?.role === 'admin';
}

/**
 * Builds an official VietQR quick-link image URL for Vietnamese bank transfers.
 */
export function buildVietQrUrl({ bankId, accountNo, accountName = '', amountVnd = 0, addInfo = '' } = {}) {
  const bank = String(bankId || '').trim().replace(/[^A-Za-z0-9]/g, '');
  const acc = String(accountNo || '').trim().replace(/[^A-Za-z0-9]/g, '');
  if (!bank || !acc) return null;

  const params = new URLSearchParams();
  const amount = Math.max(0, Math.round(Number(amountVnd) || 0));
  if (amount > 0) params.set('amount', String(amount));
  if (addInfo) params.set('addInfo', String(addInfo).trim().slice(0, 60));
  if (accountName) params.set('accountName', String(accountName).trim().slice(0, 60));

  const qs = params.toString();
  return `https://img.vietqr.io/image/${bank}-${acc}-compact2.png${qs ? `?${qs}` : ''}`;
}

function simpleHashHex(str) {
  let h1 = 0xdeadbeef ^ str.length;
  let h2 = 0x41c6ce57 ^ str.length;
  for (let i = 0; i < str.length; i += 1) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return ((h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0')).toUpperCase().slice(0, 8);
}

/**
 * Generates a buyer-specific watermark stamp label + short fingerprint for paid PDFs.
 */
export function generateWatermarkStamp({ name = '', email = '', orderId = '', issuedAt = '' } = {}) {
  const safeName = String(name || 'Học viên').trim() || 'Học viên';
  const safeEmail = String(email || '').trim();
  const safeDate = String(issuedAt || new Date().toISOString().slice(0, 10)).slice(0, 10);
  const fp = simpleHashHex(`${safeName}|${safeEmail}|${orderId}|${safeDate}`);
  const idPart = safeEmail ? `${safeName} (${safeEmail})` : safeName;
  return {
    fingerprint: fp,
    issuedAt: safeDate,
    label: `Licensed to ${idPart} · ${safeDate} · #${fp}`,
  };
}
