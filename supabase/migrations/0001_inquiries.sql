-- Mohamed Tamer — inquiries CRM schema.
-- Run once in the Supabase SQL editor (or with `supabase db push`).

create extension if not exists pgcrypto;

-- Who may use the private dashboard.
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean language sql stable security invoker set search_path = public as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;

create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  status text not null default 'new' check (status in ('new','contacted','pending','confirmed','completed')),
  full_name text not null check (char_length(full_name) between 2 and 120),
  email text not null check (char_length(email) <= 200),
  phone_code text check (char_length(phone_code) <= 8),
  phone text check (char_length(phone) <= 30),
  country text check (char_length(country) <= 2),
  date_from date,
  date_to date,
  dates_flexible boolean not null default false,
  travelers int not null check (travelers between 1 and 30),
  package text not null check (package in ('standard','upgrade','custom')),
  estimated_total int,
  hotel text check (char_length(hotel) <= 300),
  dietary text check (char_length(dietary) <= 1000),
  accessibility text check (char_length(accessibility) <= 1000),
  requests text check (char_length(requests) <= 3000),
  contact_method text not null default 'email' check (contact_method in ('whatsapp','email')),
  contact_language text check (char_length(contact_language) <= 10),
  site_locale text not null check (char_length(site_locale) <= 5),
  consent boolean not null default false,
  ip_hash text,
  email_notified boolean not null default false
);

create index if not exists inquiries_created_idx on public.inquiries (created_at desc);
create index if not exists inquiries_status_idx on public.inquiries (status);
create index if not exists inquiries_ip_idx on public.inquiries (ip_hash, created_at desc);

create table if not exists public.inquiry_notes (
  id uuid primary key default gen_random_uuid(),
  inquiry_id uuid not null references public.inquiries (id) on delete cascade,
  body text not null check (char_length(body) between 1 and 5000),
  author uuid references auth.users (id) default auth.uid(),
  created_at timestamptz not null default now()
);
create index if not exists notes_inquiry_idx on public.inquiry_notes (inquiry_id, created_at);
create index if not exists notes_author_idx on public.inquiry_notes (author);

create or replace function public.touch_updated_at() returns trigger language plpgsql set search_path = public as $$
begin new.updated_at = now(); return new; end; $$;
drop trigger if exists inquiries_touch on public.inquiries;
create trigger inquiries_touch before update on public.inquiries for each row execute function public.touch_updated_at();

-- Row-level security: public visitors have NO table access. New inquiries
-- arrive only through public.submit_inquiry() (see 0002).
alter table public.admins enable row level security;
alter table public.inquiries enable row level security;
alter table public.inquiry_notes enable row level security;

drop policy if exists "admins read self" on public.admins;
create policy "admins read self" on public.admins for select to authenticated using (user_id = (select auth.uid()));

drop policy if exists "admins read inquiries" on public.inquiries;
create policy "admins read inquiries" on public.inquiries for select to authenticated using ((select public.is_admin()));
drop policy if exists "admins update inquiries" on public.inquiries;
create policy "admins update inquiries" on public.inquiries for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy if exists "admins manage notes" on public.inquiry_notes;
create policy "admins manage notes" on public.inquiry_notes for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- Only status may be changed from the dashboard; the customer's original
-- submission is never overwritten.
revoke update on public.inquiries from authenticated;
grant update (status) on public.inquiries to authenticated;
revoke all on public.inquiries from anon;
revoke all on public.inquiry_notes from anon;
revoke all on public.admins from anon;
revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;
