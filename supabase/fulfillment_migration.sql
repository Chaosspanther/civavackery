-- Estados de pedido y roles staff (ejecutar en SQL Editor)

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
      'ingresado',
      'preparando',
      'lista',
      'despachado',
      'entregado'
    )
  );

update public.orders
set fulfillment_status = 'ingresado'
where fulfillment_status is null
   or fulfillment_status = 'pending';

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role in ('staff', 'admin')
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

-- Dar rol staff a un usuario (reemplaza el UUID):
-- update public.profiles set role = 'staff' where id = 'TU-USER-UUID';
