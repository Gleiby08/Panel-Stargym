begin;

alter table public.mobile_payment_settings
  add column usd_to_ves_rate numeric(14, 4)
  check (usd_to_ves_rate is null or usd_to_ves_rate > 0);

commit;
