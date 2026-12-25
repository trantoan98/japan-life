-- JAPAN LIFE — Phase 3 Production Schema (Supabase PostgreSQL)
-- Strict Row-Level Security (RLS), Server-side RBAC, Cloud Sync, Payments & Signed PDF Assets

-- Enable UUID generation
create extension if not exists "pgcrypto";

-- ============================================================================
-- 1. PROFILES & SERVER-SIDE RBAC
-- ============================================================================
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  display_name text not null default '',
  role text not null default 'student' check (role in ('student', 'admin')),
  prefecture text default 'Tokyo',
  jlpt_level text default 'N5',
  visa_expiry_date date,
  streak integer not null default 0 check (streak >= 0),
  locale text not null default 'vi',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Helper: checks server-controlled JWT app_metadata.role OR profiles.role
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false)
    or exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role = 'admin'
    );
$$;

-- Prevent clients from self-promoting their role to 'admin'
create or replace function public.prevent_role_escalation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role and current_setting('role', true) <> 'service_role' then
    if not public.is_admin() then
      raise exception 'Permission denied: cannot modify role';
    end if;
  end if;
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists trg_prevent_role_escalation on public.profiles;
create trigger trg_prevent_role_escalation
before update on public.profiles
for each row execute function public.prevent_role_escalation();

alter table public.profiles enable row level security;

create policy "profiles_select_own_or_admin"
  on public.profiles for select
  using (auth.uid() = id or public.is_admin());

create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "profiles_insert_own_student"
  on public.profiles for insert
  with check (auth.uid() = id and role = 'student');

-- Auto-create profile row on Supabase Auth signup (Google / Email / LINE)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, display_name, role)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', split_part(coalesce(new.email, 'User'), '@', 1)),
    'student'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- ============================================================================
-- 2. CLOUD SYNC: USER PROGRESS (Flashcards, Vocab, Exams, Checklists, Notes)
-- ============================================================================
create table if not exists public.user_progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  state_json jsonb not null default '{}'::jsonb,
  version integer not null default 1,
  updated_at timestamptz not null default now()
);

alter table public.user_progress enable row level security;

create policy "progress_select_own"
  on public.user_progress for select
  using (auth.uid() = user_id or public.is_admin());

create policy "progress_upsert_own"
  on public.user_progress for insert
  with check (auth.uid() = user_id);

create policy "progress_update_own"
  on public.user_progress for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ============================================================================
-- 3. PRODUCTS, ENTITLEMENTS, ORDERS & PAYMENTS (Stripe / PayPay / VietQR / PayOS)
-- ============================================================================
create table if not exists public.products (
  id text primary key,
  item_type text not null check (item_type in ('course', 'exam', 'pdf', 'subscription')),
  title text not null,
  price_jpy integer not null default 0 check (price_jpy >= 0),
  price_vnd integer not null default 0 check (price_vnd >= 0),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.products enable row level security;

create policy "products_read_all"
  on public.products for select
  using (active = true or public.is_admin());

create policy "products_admin_write"
  on public.products for all
  using (public.is_admin())
  with check (public.is_admin());

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id text not null references public.products(id),
  provider text not null check (provider in ('stripe', 'paypay', 'vietqr', 'sepay', 'payos')),
  amount integer not null check (amount >= 0),
  currency text not null check (currency in ('JPY', 'VND', 'USD')),
  status text not null default 'pending' check (status in ('pending', 'paid', 'failed', 'refunded')),
  provider_tx_id text unique,
  receipt_email text,
  created_at timestamptz not null default now(),
  paid_at timestamptz
);

create index if not exists idx_orders_user_id on public.orders(user_id);
alter table public.orders enable row level security;

create policy "orders_select_own_or_admin"
  on public.orders for select
  using (auth.uid() = user_id or public.is_admin());

create policy "orders_insert_own_pending"
  on public.orders for insert
  with check (auth.uid() = user_id and status = 'pending');

-- Only service_role (Edge Function payment webhook) or admin can mark orders paid
create policy "orders_admin_update"
  on public.orders for update
  using (public.is_admin())
  with check (public.is_admin());

create table if not exists public.entitlements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id text not null references public.products(id),
  source_order_id uuid references public.orders(id),
  expires_at timestamptz,
  granted_at timestamptz not null default now(),
  unique (user_id, product_id)
);

alter table public.entitlements enable row level security;

create policy "entitlements_select_own_or_admin"
  on public.entitlements for select
  using (auth.uid() = user_id or public.is_admin());

-- Users CANNOT grant themselves entitlements; only service_role webhook or admin can write
create policy "entitlements_admin_write"
  on public.entitlements for all
  using (public.is_admin())
  with check (public.is_admin());

-- ============================================================================
-- 4. SECURE PAID PDF ASSETS (Private Storage Bucket + Signed URLs)
-- ============================================================================
create table if not exists public.pdf_assets (
  id text primary key,
  product_id text references public.products(id),
  title text not null,
  storage_path text not null,
  is_paid boolean not null default true,
  watermark_enabled boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.pdf_assets enable row level security;

create policy "pdf_assets_select_metadata"
  on public.pdf_assets for select
  using (true);

create policy "pdf_assets_admin_write"
  on public.pdf_assets for all
  using (public.is_admin())
  with check (public.is_admin());

-- Private storage bucket 'paid-pdfs' (create via Supabase Storage dashboard or CLI):
-- insert into storage.buckets (id, name, public) values ('paid-pdfs', 'paid-pdfs', false) on conflict do nothing;
