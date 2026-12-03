# Stargym backend

The initial backend uses Supabase Auth and Postgres. Its first migration creates member profiles, sample plans, member memberships, classes, and class reservations, with row-level security enabled.

The app's registration and sign-in use Supabase Auth. The plans screen reads published plans from Postgres, and the home and classes screens show active upcoming classes from `public.classes`. Members reserve a place through `public.reserve_class`. The seeded sample plans are hidden from members; update them with Stargym's real details and set `is_sample` to `false` and `is_active` to `true` in **Table Editor → membership_plans** to publish them.

## Create the Supabase project

1. Create a project in the Supabase dashboard.
2. Open **SQL Editor** and run `migrations/20261203000100_initial_schema.sql`.
3. Run `migrations/20261203103000_mobile_payment_instructions.sql`.
4. Run `migrations/20261203104500_add_usd_to_ves_rate.sql`.
5. Run `migrations/20261203111500_admin_manage_class_reservations.sql`.
6. In **Project Settings → API**, copy the project URL and publishable key into a root `.env` file:

   ```env
   EXPO_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
   EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
   ```

7. Restart Expo after changing `.env`.

The publishable key is intended for client apps and is safe to expose when the database has the included RLS policies. Never put a `service_role` or secret key in the mobile app or a `EXPO_PUBLIC_` variable.

## Run the admin panel

The independent web app lives in `../admin-panel`. Copy its `.env.example` to `.env.local` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` to the same project values used by the mobile app. From that folder run `npm install` and `npm run dev`. Sign in with an account whose `profiles.role` is `admin`; the panel uses the same Supabase Auth and relies on the database's RLS policies. Do not add a `service_role` key.

The panel manages plans, Pago Móvil settings, member profile names, memberships, classes, and reservation status. It does not expose Auth passwords or change roles. Class and reservation screens in the mobile app still use demo content until they are connected to the database.

## Configure Pago Móvil

Set each published plan's `price` to its real USD amount and `currency` to `USD` in **Table Editor → membership_plans**. Set `is_sample` to `false` and `is_active` to `true`.

Then insert one row in **Table Editor → mobile_payment_settings** with the gym's bank name and code, account holder, Pago Móvil phone number, identity/RIF, instructions, and current BCV value in `usd_to_ves_rate`. Update the rate when BCV changes. The payment screen shows the USD price, its VES equivalent, and the rate used. Its WhatsApp button opens a prefilled message with the plan and amount; the member must attach the receipt in WhatsApp. The app does not process or confirm a payment.

## Promote the first administrator

After the user has signed up through Supabase Auth, promote that account from the SQL Editor using its email:

```sql
update public.profiles
set role = 'admin'
where id = (
  select id
  from auth.users
  where email = 'admin@example.com'
);
```

Changing the role is intentionally restricted to the Supabase SQL Editor; clients cannot promote themselves.
