# Going live: setup guide

Everything below uses **free plans**. Nothing here costs money unless you choose to upgrade later.

## 1. Supabase (database, private CRM login) — DONE except your login

Project **MohamedTamer-webstudio** (EU, Ireland) is set up: tables, row-level security, the public form
function and rate limiting are live (`supabase/migrations/`). The website already knows the
project's public URL and publishable key (`src/lib/supabase/env.ts`).

What you still do (2 minutes):
1. Supabase → **Authentication → Users → Add user → Create new user**:
   email `mt3408121@gmail.com`, a strong password, tick **Auto Confirm User**.
   This account automatically becomes the dashboard admin. No other account can.
2. **Authentication → Sign In / Providers → Email**: turn **off** "Allow new users to sign up".
3. Backups: the free plan keeps daily backups for a limited time. Use **Export CSV** in the dashboard regularly too.

## 2. Resend (email alert for each new inquiry)

1. Create a free account at resend.com **with mt3408121@gmail.com** (without a verified domain, Resend only delivers to the account's own email, which is exactly what we need).
2. **API Keys → Create** (permission: Sending access) and copy it.
3. Later, once you own a domain, verify it in Resend and set `INQUIRY_FROM_EMAIL`.

## 3. Hosting (Vercel, free Hobby plan)

1. Sign in at vercel.com with GitHub → **Add New → Project** → import `mohamed-tamer-tours`.
2. Add the environment variables from `.env.example`:

   | Name | Value |
   | --- | --- |
   | `NEXT_PUBLIC_SITE_URL` | your site URL, e.g. `https://mohamed-tamer-tours.vercel.app` |
   | `RESEND_API_KEY` | Resend API key (secret) |
   | `NOTIFY_EMAIL` | `mt3408121@gmail.com` |

3. Deploy. Every push to `main` redeploys automatically.

## 4. Test after deploying

- Send a test inquiry from `/plan` → it appears in `/admin` and an email arrives.
- Sign in at `/admin/login`, change the status, add a note, export CSV.
