-- Civa Bakery — esquema inicial (ejecutar en SQL Editor de Supabase)

-- Perfiles vinculados a auth.users
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  birth_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Pedidos de clientes
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  order_number text not null,
  subtotal numeric(12, 2) not null,
  discount_amount numeric(12, 2) not null default 0,
  total numeric(12, 2) not null,
  invoice_type text not null,
  invoice_email text not null,
  applied_coupon text,
  items jsonb not null default '[]'::jsonb,
  delivery jsonb,
  status text not null default 'pending',
  created_at timestamptz not null default now()
);

create index if not exists orders_user_id_idx on public.orders (user_id);
create index if not exists orders_created_at_idx on public.orders (created_at desc);

-- Perfil automático al registrarse (email o Google)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  meta jsonb;
  profile_name text;
  profile_birth date;
begin
  meta := new.raw_user_meta_data;
  profile_name := coalesce(
    meta ->> 'full_name',
    meta ->> 'name',
    split_part(new.email, '@', 1)
  );
  if meta ? 'birth_date' and (meta ->> 'birth_date') <> '' then
    profile_birth := (meta ->> 'birth_date')::date;
  end if;

  insert into public.profiles (id, full_name, birth_date)
  values (new.id, profile_name, profile_birth)
  on conflict (id) do update
  set
    full_name = excluded.full_name,
    birth_date = coalesce(excluded.birth_date, profiles.birth_date),
    updated_at = now();

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- RLS
alter table public.profiles enable row level security;
alter table public.orders enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles for insert
  with check (auth.uid() = id);

drop policy if exists "orders_select_own" on public.orders;
create policy "orders_select_own"
  on public.orders for select
  using (auth.uid() = user_id);

drop policy if exists "orders_insert_own" on public.orders;
create policy "orders_insert_own"
  on public.orders for insert
  with check (auth.uid() = user_id);

-- Reseñas (una por usuario) y votos like/dislike
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles (id) on delete cascade,
  user_name text not null,
  rating smallint not null check (rating >= 1 and rating <= 5),
  comment text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint reviews_comment_length check (char_length(comment) <= 500)
);

create index if not exists reviews_created_at_idx
  on public.reviews (created_at desc);

create table if not exists public.review_votes (
  id uuid primary key default gen_random_uuid(),
  review_id uuid not null references public.reviews (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  vote_type text not null check (vote_type in ('like', 'dislike')),
  created_at timestamptz not null default now(),
  unique (review_id, user_id)
);

create index if not exists review_votes_review_id_idx
  on public.review_votes (review_id);

alter table public.reviews enable row level security;
alter table public.review_votes enable row level security;

drop policy if exists "reviews_select_public" on public.reviews;
create policy "reviews_select_public"
  on public.reviews for select
  using (true);

drop policy if exists "reviews_insert_own" on public.reviews;
create policy "reviews_insert_own"
  on public.reviews for insert
  with check (auth.uid() = user_id);

drop policy if exists "reviews_update_own" on public.reviews;
create policy "reviews_update_own"
  on public.reviews for update
  using (auth.uid() = user_id);

drop policy if exists "review_votes_select_public" on public.review_votes;
create policy "review_votes_select_public"
  on public.review_votes for select
  using (true);

drop policy if exists "review_votes_insert_not_own_review" on public.review_votes;
create policy "review_votes_insert_not_own_review"
  on public.review_votes for insert
  with check (
    auth.uid() = user_id
    and not exists (
      select 1 from public.reviews r
      where r.id = review_id and r.user_id = auth.uid()
    )
  );

drop policy if exists "review_votes_update_own" on public.review_votes;
create policy "review_votes_update_own"
  on public.review_votes for update
  using (auth.uid() = user_id);

drop policy if exists "review_votes_delete_own" on public.review_votes;
create policy "review_votes_delete_own"
  on public.review_votes for delete
  using (auth.uid() = user_id);

-- Cupones canjeados (CIVA20 y CUMPLE15: una vez por usuario)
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

-- Roles y estados de preparación
alter table public.profiles
  add column if not exists role text not null default 'customer';

alter table public.profiles
  drop constraint if exists profiles_role_check;

alter table public.profiles
  add constraint profiles_role_check
  check (role in ('customer', 'staff', 'admin'));

alter table public.orders
  add column if not exists fulfillment_status text not null default 'ingresado';

alter table public.orders
  drop constraint if exists orders_fulfillment_status_check;

alter table public.orders
  add constraint orders_fulfillment_status_check
  check (
    fulfillment_status in (
      'ingresado', 'preparando', 'lista', 'despachado', 'entregado'
    )
  );

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role in ('staff', 'admin')
  );
$$;

drop policy if exists "orders_select_staff" on public.orders;
create policy "orders_select_staff"
  on public.orders for select
  using (public.is_staff());

drop policy if exists "orders_update_staff" on public.orders;
create policy "orders_update_staff"
  on public.orders for update
  using (public.is_staff())
  with check (public.is_staff());
