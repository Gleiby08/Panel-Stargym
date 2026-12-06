begin;

create table if not exists public.member_tags (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (length(btrim(name)) between 1 and 40),
  color text not null default '#7540c9',
  icon_url text,
  created_at timestamptz not null default now()
);

alter table public.member_tags
  add column if not exists icon_url text;

create table if not exists public.profile_tags (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  tag_id uuid not null references public.member_tags (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, tag_id)
);

alter table public.member_tags enable row level security;
alter table public.profile_tags enable row level security;

revoke all on table public.member_tags from public, anon, authenticated;
revoke all on table public.profile_tags from public, anon, authenticated;

grant select, insert, update, delete on table public.member_tags to authenticated;
grant select, insert, update, delete on table public.profile_tags to authenticated;

drop policy if exists "Authenticated read member tags" on public.member_tags;
create policy "Authenticated read member tags"
  on public.member_tags
  for select
  to authenticated
  using (true);

drop policy if exists "Admins manage member tags" on public.member_tags;
create policy "Admins manage member tags"
  on public.member_tags
  for all
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "Members read their own profile tags and admins read all" on public.profile_tags;
create policy "Members read their own profile tags and admins read all"
  on public.profile_tags
  for select
  to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));

drop policy if exists "Admins manage profile tags" on public.profile_tags;
create policy "Admins manage profile tags"
  on public.profile_tags
  for all
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

insert into storage.buckets (id, name, public)
values ('tag-icons', 'tag-icons', true)
on conflict (id) do update
set public = true;

drop policy if exists "Public read tag icons" on storage.objects;
create policy "Public read tag icons"
  on storage.objects
  for select
  to public
  using (bucket_id = 'tag-icons');

drop policy if exists "Admins manage tag icons" on storage.objects;
create policy "Admins manage tag icons"
  on storage.objects
  for all
  to authenticated
  using (bucket_id = 'tag-icons' and (select public.is_admin()))
  with check (bucket_id = 'tag-icons' and (select public.is_admin()));

commit;
