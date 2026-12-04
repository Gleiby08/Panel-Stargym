# Stargym Admin

Independent React web panel. It uses the same Supabase project and Auth as the mobile app; row-level security and `public.is_admin()` enforce administrator access.

## Configure and run

1. Copy `.env.example` to `.env.local`.
2. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` to the same project URL and publishable key used by the mobile app.
3. From this folder, run `npm install` and `npm run dev`.
4. Sign in with an account whose `public.profiles.role` is `admin`.

Never put a Supabase `service_role` or secret key in this browser app. Promote an administrator through the Supabase SQL Editor as described in [`../supabase/README.md`](../supabase/README.md).

## Available modules

- Overview counts for profiles, plans, active memberships, and active classes.
- Create, edit, publish, and deactivate USD membership plans.
- Edit Pago Móvil receiver details and the manual BCV exchange rate.
- View member profiles, edit names and emails, and set a new password through the protected Supabase Edge Function.
- Activate or pause an existing membership directly from the member list.
- Create memberships and update their status.
- Create, edit, activate, deactivate, and delete workout routines available to members.
- Create and edit classes.
- Review reservations and change their status.

Roles remain controlled from the Supabase SQL Editor. Existing passwords are never readable; an administrator can only set a new one. Auth changes use the `admin-manage-member-account` Edge Function, which must be deployed to the same Supabase project. Never add a service or secret key to this browser app. Mobile class and reservation screens still use demo content until connected to these tables. Payment receipts are sent manually through WhatsApp and are not stored in Supabase.
