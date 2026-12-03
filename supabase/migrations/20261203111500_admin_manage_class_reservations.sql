begin;

grant update (status) on table public.class_reservations to authenticated;

create policy "Admins update class reservations"
  on public.class_reservations
  for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

commit;
