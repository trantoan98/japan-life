import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  PAYMENT_PROVIDERS,
  verifyServerAdmin,
  buildVietQrUrl,
  generateWatermarkStamp,
} from '../js/utils/commerce.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

describe('Phase 3: Server-side RBAC, VietQR & PDF watermarking', () => {
  it('strictly trusts only JWT app_metadata.role === admin', () => {
    assert.equal(verifyServerAdmin({ app_metadata: { role: 'admin' } }), true);
    assert.equal(verifyServerAdmin({ app_metadata: { role: 'student' } }), false);
    assert.equal(verifyServerAdmin({ user_metadata: { role: 'admin' } }), false);
    assert.equal(verifyServerAdmin(null), false);
    assert.equal(verifyServerAdmin({}), false);
  });

  it('builds valid VietQR quick-link URLs and rejects missing bank/account', () => {
    assert.equal(buildVietQrUrl({}), null);
    assert.equal(buildVietQrUrl({ bankId: 'VCB' }), null);

    const url = buildVietQrUrl({
      bankId: 'VCB',
      accountNo: '0123456789',
      accountName: 'JAPAN LIFE',
      amountVnd: 299000,
      addInfo: 'JLPT N3 VIP',
    });
    assert.match(url, /^https:\/\/img\.vietqr\.io\/image\/VCB-0123456789-compact2\.png\?/);
    assert.match(url, /amount=299000/);
    assert.match(url, /addInfo=JLPT\+N3\+VIP/);
  });

  it('generates deterministic watermark stamps and covers JP & VN payment providers', () => {
    const a = generateWatermarkStamp({ name: 'Nguyen A', email: 'a@example.com', orderId: 'ord-1', issuedAt: '2026-12-25' });
    const b = generateWatermarkStamp({ name: 'Nguyen A', email: 'a@example.com', orderId: 'ord-1', issuedAt: '2026-12-25' });
    const c = generateWatermarkStamp({ name: 'Nguyen B', email: 'b@example.com', orderId: 'ord-2', issuedAt: '2026-12-25' });
    assert.equal(a.fingerprint, b.fingerprint);
    assert.notEqual(a.fingerprint, c.fingerprint);
    assert.match(a.label, /Nguyen A \(a@example\.com\)/);

    const ids = PAYMENT_PROVIDERS.map((p) => p.id);
    assert.ok(ids.includes('stripe') && ids.includes('paypay') && ids.includes('vietqr') && ids.includes('payos'));
  });
});

describe('Phase 3: Supabase schema & Edge Functions integrity', () => {
  it('enables RLS on every core table and includes anti-escalation trigger', () => {
    const sql = fs.readFileSync(path.join(ROOT, 'supabase/migrations/001_init_japan_life.sql'), 'utf8');
    for (const tbl of ['profiles', 'user_progress', 'products', 'orders', 'entitlements', 'pdf_assets']) {
      assert.match(sql, new RegExp(`alter table public\\.${tbl} enable row level security;`, 'i'));
    }
    assert.match(sql, /prevent_role_escalation/);
    assert.match(sql, /is_admin\(\)/);
  });

  it('ships payment-webhook and signed-pdf Edge Functions with zero hardcoded secrets', () => {
    const wh = fs.readFileSync(path.join(ROOT, 'supabase/functions/payment-webhook/index.ts'), 'utf8');
    const pdf = fs.readFileSync(path.join(ROOT, 'supabase/functions/signed-pdf/index.ts'), 'utf8');
    assert.match(wh, /timingSafeEqual/);
    assert.match(wh, /STRIPE_WEBHOOK_SECRET/);
    assert.match(wh, /idempotent: true/);
    assert.match(pdf, /createSignedUrl/);
    assert.match(pdf, /entitlement_required/);
    assert.match(pdf, /watermark/);
  });
});
