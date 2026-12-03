begin;

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  role text not null default 'member' check (role in ('member', 'admin')),
  created_at timestamptz not null default now()
);

create table public.membership_plans (
  id text primary key,
  name text not null,
  description text not null default '',
  price numeric(10, 2) not null check (price >= 0),
  currency text not null default 'USD',
  billing_period text not null default 'month',
  benefits text[] not null default '{}'::text[],
  is_active boolean not null default true,
  is_sample boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.memberships (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  plan_id text not null references public.membership_plans (id) on delete restrict,
  status text not null default 'active'
    check (status in ('active', 'paused', 'expired', 'cancelled')),
  starts_at timestamptz not null default now(),
  ends_at timestamptz,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  check (ends_at is null or ends_at > starts_at)
);

create table public.classes (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  coach_name text not null default '',
  starts_at timestamptz not null,
  duration_minutes integer not null check (duration_minutes > 0),
  capacity integer not null check (capacity > 0),
  location text not null default '',
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.class_reservations (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes (id) on delete restrict,
  user_id uuid not null references public.profiles (id) on delete cascade,
  status text not null default 'booked' check (status in ('booked', 'cancelled')),
  created_at timestamptz not null default now()
);

create index classes_starts_at_idx on public.classes (starts_at);
create index memberships_user_id_idx on public.memberships (user_id);
create index class_reservations_class_id_idx on public.class_reservations (class_id);
create index class_reservations_user_id_idx on public.class_reservations (user_id);
create unique index memberships_one_active_per_user
  on public.memberships (user_id)
  where status = 'active';
create unique index class_reservations_one_active_booking
  on public.class_reservations (user_id, class_id)
  where status = 'booked';

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data ->> 'full_name', ''), '')
  );
  return new;
end;
$$;

revoke all on function public.handle_new_user() from public;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

insert into public.profiles (id, full_name)
select
  id,
  coalesce(nullif(raw_user_meta_data ->> 'full_name', ''), '')
from auth.users
on conflict (id) do update
set full_name = excluded.full_name;

create or replace function public.reserve_class(p_class_id uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_capacity integer;
  v_booked integer;
  v_reservation_id uuid;
begin
  if (select auth.uid()) is null then
    raise exception 'Authentication is required to reserve a class.';
  end if;

  select capacity
  into v_capacity
  from public.classes
  where id = p_class_id
    and is_active
    and starts_at > now()
  for update;

  if not found then
    raise exception 'This class is unavailable for reservation.';
  end if;

  select count(*)::integer
  into v_booked
  from public.class_reservations
  where class_id = p_class_id
    and status = 'booked';

  if v_booked >= v_capacity then
    raise exception 'This class is full.';
  end if;

  insert into public.class_reservations (class_id, user_id)
  values (p_class_id, (select auth.uid()))
  returning id into v_reservation_id;

  return v_reservation_id;
end;
$$;

revoke all on function public.reserve_class(uuid) from public;
grant execute on function public.reserve_class(uuid) to authenticated;

alter table public.profiles enable row level security;
alter table public.membership_plans enable row level security;
alter table public.memberships enable row level security;
alter table public.classes enable row level security;
alter table public.class_reservations enable row level security;

revoke all on table public.profiles from public, anon, authenticated;
revoke all on table public.membership_plans from public, anon, authenticated;
revoke all on table public.memberships from public, anon, authenticated;
revoke all on table public.classes from public, anon, authenticated;
revoke all on table public.class_reservations from public, anon, authenticated;

grant select on table public.profiles to authenticated;
grant update (full_name) on table public.profiles to authenticated;
grant select, insert, update, delete on table public.membership_plans to authenticated;
grant select, insert, update, delete on table public.memberships to authenticated;
grant select, insert, update, delete on table public.classes to authenticated;
grant select on table public.class_reservations to authenticated;

create policy "Users read their own profile and admins read all profiles"
  on public.profiles
  for select
  to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()));

create policy "Users update their own name and admins update names"
  on public.profiles
  for update
  to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()))
  with check (id = (select auth.uid()) or (select public.is_admin()));

create policy "Members read active plans and admins read all plans"
  on public.membership_plans
  for select
  to authenticated
  using (is_active or (select public.is_admin()));

create policy "Admins manage membership plans"
  on public.membership_plans
  for all
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "Members read their memberships and admins read all memberships"
  on public.memberships
  for select
  to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));

create policy "Admins manage memberships"
  on public.memberships
  for all
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "Members read upcoming classes and admins read all classes"
  on public.classes
  for select
  to authenticated
  using ((is_active and starts_at > now()) or (select public.is_admin()));

create policy "Admins manage classes"
  on public.classes
  for all
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "Members read their reservations and admins read all reservations"
  on public.class_reservations
  for select
  to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));

insert into public.membership_plans (
  id,
  name,
  description,
  price,
  benefits,
  is_sample,
  sort_order
)
values
  (
    'essential',
    'Stargym Essential',
    'Lo esencial para empezar a moverte.',
    29,
    array['Acceso a la zona de pesas', 'Acceso de lunes a viernes', '1 clase grupal al mes'],
    true,
    1
  ),
  (
    'plus',
    'Stargym Plus',
    'Más flexibilidad para mantener el ritmo.',
    49,
    array['Acceso ilimitado al gimnasio', '4 clases grupales al mes', 'Evaluación mensual de progreso'],
    true,
    2
  ),
  (
    'black',
    'Stargym Black',
    'La experiencia Stargym completa.',
    79,
    array['Acceso ilimitado al gimnasio', 'Clases grupales ilimitadas', 'Invita a un amigo una vez al mes', 'Asesoría personalizada'],
    true,
    3
  );

commit;
