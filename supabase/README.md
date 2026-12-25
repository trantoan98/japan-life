# JAPAN LIFE — Hướng dẫn triển khai Backend Supabase (Giai đoạn 3)

Kiến trúc này giữ frontend tĩnh trên **GitHub Pages / Cloudflare Pages / Vercel**, và kết nối trực tiếp tới **Supabase** (PostgreSQL + Auth + Storage + Edge Functions).

## 1. Tạo dự án Supabase & chạy Migration
1. Tạo project tại [supabase.com](https://supabase.com).
2. Mở **SQL Editor** và chạy toàn bộ nội dung file [`migrations/001_init_japan_life.sql`](./migrations/001_init_japan_life.sql).
3. Vào **Storage** → tạo private bucket tên **`paid-pdfs`** (`Public: OFF`).

## 2. Cấu hình đăng nhập (Google / Email / LINE Login)
- **Email/Password & Magic Link:** bật sẵn trong **Authentication → Providers**.
- **Google OAuth:** thêm `Client ID` / `Client Secret` từ Google Cloud Console.
- **LINE Login (phổ biến tại Nhật):** thêm custom OAuth/OIDC provider `line` trong Supabase Auth (hoặc dùng Edge Function trao đổi `LINE` token → Supabase session) với callback URL `https://<PROJECT_REF>.supabase.co/auth/v1/callback`.

## 3. Phân quyền Admin thật (RBAC / RLS)
Tuyệt đối **không** dùng cờ phía client để cấp quyền quản trị trong bản vận hành thật. Để nâng quyền 1 tài khoản lên Admin, chạy SQL với quyền `service_role`:
```sql
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
where email = 'admin@yourdomain.com';

update public.profiles set role = 'admin' where email = 'admin@yourdomain.com';
```

## 4. Triển khai Edge Functions & Secrets
```bash
supabase secrets set \
  STRIPE_WEBHOOK_SECRET="whsec_..." \
  PAYOS_CHECKSUM_KEY="..." \
  SEPAY_WEBHOOK_SECRET="..." \
  PAYPAY_WEBHOOK_SECRET="..." \
  RESEND_API_KEY="re_..." \
  RECEIPT_FROM_EMAIL="billing@yourdomain.com"

supabase functions deploy payment-webhook --no-verify-jwt
supabase functions deploy signed-pdf
```

- Webhook Stripe: `https://<PROJECT_REF>.supabase.co/functions/v1/payment-webhook?provider=stripe`
- Webhook PayOS / SePay / VietQR: `https://<PROJECT_REF>.supabase.co/functions/v1/payment-webhook?provider=payos`
- Webhook PayPay: `https://<PROJECT_REF>.supabase.co/functions/v1/payment-webhook?provider=paypay`

## 5. Kết nối từ Frontend
Vào **Tài khoản → Cài đặt → Đồng bộ đám mây (Supabase)** và nhập `Project URL` + `Anon Key` (khóa public an toàn nhờ RLS). Mọi khóa bí mật (`SERVICE_ROLE_KEY`, `STRIPE_WEBHOOK_SECRET`, `PAYOS_CHECKSUM_KEY`, `RESEND_API_KEY`) **chỉ lưu trên server**, không bao giờ đưa vào frontend.
