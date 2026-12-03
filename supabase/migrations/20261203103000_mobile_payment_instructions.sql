begin;

create table public.mobile_payment_settings (
  id smallint primary key default 1 check (id = 1),
  bank_name text not null,
  bank_code text not null,
  account_holder text not null,
  phone_number text not null,
  identity_number text not null,
  instructions text not null default '',
  is_active boolean not null default true,
  updated_at timestamptz not null default now()
);

alter table public.mobile_payment_settings enable row level security;

revoke all on table public.mobile_payment_settings from public, anon, authenticated;
grant select, insert, update, delete on table public.mobile_payment_settings to authenticated;

create policy "Members read active payment details and admins read all"
  on public.mobile_payment_settings
  for select
  to authenticated
  using (is_active or (select public.is_admin()));

create policy "Admins manage mobile payment settings"
  on public.mobile_payment_settings
  for all
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

commit;
