# Going live: setup guide

Everything below uses **free plans**. Nothing here costs money unless you choose to upgrade later.

## 1. Supabase (database, private CRM login)

1. Create a free account at supabase.com and a new project (region: Frankfurt/EU is closest to Europe and Egypt).
2. **SQL Editor → New query** → paste the whole file `supabase/migrations/0001_inquiries.sql` → **Run**.
3. **Authentication → Users → Add user**: your email + a strong password (this is your dashboard login). Turn off public sign-ups in **Authentication → Providers → Email** ("Allow new users to sign up" = off).
4. Make that user an admin: **SQL Editor** →
   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'YOUR-LOGIN-EMAIL';
   ```
5. **Project Settings → API**: copy the *Project URL*, the *anon public* key and the *service_role* key (keep this one secret).
6. Backups: the free plan keeps daily backups for a limited time. Also use **Export CSV** in the dashboard regularly.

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
   | `NEXT_PUBLIC_SUPABASE_URL` | Supabase Project URL |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key |
   | `SUPABASE_SERVICE_ROLE_KEY` | Supabase service_role key (secret) |
   | `RESEND_API_KEY` | Resend API key (secret) |
   | `NOTIFY_EMAIL` | `mt3408121@gmail.com` |

3. Deploy. Every push to `main` redeploys automatically.

## 4. Test after deploying

- Send a test inquiry from `/plan` → it appears in `/admin` and an email arrives.
- Sign in at `/admin/login`, change the status, add a note, export CSV.
