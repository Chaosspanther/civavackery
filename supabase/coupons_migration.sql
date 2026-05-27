-- Cupones usados (una vez por usuario: CIVA20, CUMPLE15)

create table if not exists public.coupon_redemptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  coupon_code text not null,
  order_id uuid references public.orders (id) on delete set null,
  redeemed_at timestamptz not null default now(),
  unique (user_id, coupon_code)
);

create index if not exists coupon_redemptions_user_id_idx
  on public.coupon_redemptions (user_id);

alter table public.coupon_redemptions enable row level security;

drop policy if exists "coupon_redemptions_select_own" on public.coupon_redemptions;
create policy "coupon_redemptions_select_own"
  on public.coupon_redemptions for select
  using (auth.uid() = user_id);

drop policy if exists "coupon_redemptions_insert_own" on public.coupon_redemptions;
create policy "coupon_redemptions_insert_own"
  on public.coupon_redemptions for insert
  with check (auth.uid() = user_id);
