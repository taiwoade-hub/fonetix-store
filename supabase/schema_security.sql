-- Phonetix Store — Enterprise PostgreSQL Row-Level Security (RLS) Schema
-- Run in Supabase SQL Editor to enforce server-side admin RBAC via signed JWT app_metadata.
-- Note: Only service_role / Supabase Dashboard can modify auth.users.raw_app_meta_data,
-- so customers can NEVER escalate their own role to 'admin'.

create or replace function public.is_admin()
returns boolean
language sql
stable
as $$
  select coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false);
$$;

-- Example Products Table + RLS
create table if not exists public.products (
  id text primary key,
  name text not null,
  brand text not null,
  category text not null,
  price numeric not null check (price >= 0),
  original_price numeric check (original_price is null or original_price >= 0),
  stock integer not null default 0 check (stock >= 0),
  image text not null,
  description text not null default '',
  is_black_friday boolean not null default false,
  is_flash_deal boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.products enable row level security;

drop policy if exists "Public can read products" on public.products;
create policy "Public can read products"
  on public.products for select
  using (true);

drop policy if exists "Only admins can modify products" on public.products;
create policy "Only admins can modify products"
  on public.products for all
  using (public.is_admin())
  with check (public.is_admin());

-- Example Orders Table + RLS
create table if not exists public.orders (
  id text primary key,
  user_id uuid references auth.users(id),
  customer text not null,
  email text not null,
  amount numeric not null check (amount >= 0),
  payment text not null,
  status text not null default 'Pending',
  created_at timestamptz not null default now()
);

alter table public.orders enable row level security;

drop policy if exists "Customers read own orders" on public.orders;
create policy "Customers read own orders"
  on public.orders for select
  using (auth.uid() = user_id or public.is_admin());

drop policy if exists "Authenticated customers create own orders" on public.orders;
create policy "Authenticated customers create own orders"
  on public.orders for insert
  with check (auth.uid() = user_id);

drop policy if exists "Only admins update or delete orders" on public.orders;
create policy "Only admins update or delete orders"
  on public.orders for update
  using (public.is_admin())
  with check (public.is_admin());

-- Grant admin role to a specific user (run once as service_role in SQL Editor):
-- update auth.users
-- set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
-- where email = 'admin@phonetix.ng';
