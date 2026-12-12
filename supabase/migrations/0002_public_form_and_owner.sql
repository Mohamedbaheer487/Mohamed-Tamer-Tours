-- Public, write-only entry points for the website form (intentionally callable by anon),
-- and automatic admin rights for the business owner's confirmed account.

create or replace function public.submit_inquiry(p jsonb)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  new_id uuid;
  v_ip text := left(coalesce(p->>'ip_hash', ''), 64);
begin
  if (select count(*) from inquiries where created_at > now() - interval '10 minutes') >= 30 then
    raise exception 'rate_limited' using errcode = 'P0001';
  end if;
  if v_ip <> '' and (select count(*) from inquiries where ip_hash = v_ip and created_at > now() - interval '15 minutes') >= 3 then
    raise exception 'rate_limited' using errcode = 'P0001';
  end if;
  if coalesce((p->>'consent')::boolean, false) is not true then
    raise exception 'consent_required' using errcode = 'P0001';
  end if;
  if (p->>'email') !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    raise exception 'invalid_email' using errcode = 'P0001';
  end if;
  insert into inquiries (
    full_name, email, phone_code, phone, country, date_from, date_to, dates_flexible,
    travelers, package, estimated_total, hotel, dietary, accessibility, requests,
    contact_method, contact_language, site_locale, consent, ip_hash
  ) values (
    btrim(p->>'full_name'), lower(btrim(p->>'email')), nullif(p->>'phone_code', ''), nullif(p->>'phone', ''),
    nullif(upper(p->>'country'), ''), nullif(p->>'date_from', '')::date, nullif(p->>'date_to', '')::date,
    coalesce((p->>'dates_flexible')::boolean, false), (p->>'travelers')::int, p->>'package',
    nullif(p->>'estimated_total', '')::int, nullif(p->>'hotel', ''), nullif(p->>'dietary', ''),
    nullif(p->>'accessibility', ''), nullif(p->>'requests', ''), coalesce(p->>'contact_method', 'email'),
    nullif(p->>'contact_language', ''), p->>'site_locale', true, nullif(v_ip, '')
  ) returning id into new_id;
  return new_id;
end; $$;

create or replace function public.mark_inquiry_notified(p_id uuid)
returns void language sql security definer set search_path = public as $$
  update inquiries set email_notified = true
  where id = p_id and email_notified = false and created_at > now() - interval '5 minutes';
$$;

revoke execute on function public.submit_inquiry(jsonb) from public;
revoke execute on function public.mark_inquiry_notified(uuid) from public;
grant execute on function public.submit_inquiry(jsonb) to anon, authenticated;
grant execute on function public.mark_inquiry_notified(uuid) to anon, authenticated;

create or replace function public.grant_owner_admin()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if lower(new.email) = 'mt3408121@gmail.com' and new.email_confirmed_at is not null then
    insert into public.admins (user_id) values (new.id) on conflict do nothing;
  end if;
  return new;
end; $$;
revoke execute on function public.grant_owner_admin() from public, anon, authenticated;

drop trigger if exists on_owner_confirmed on auth.users;
create trigger on_owner_confirmed
  after insert or update of email_confirmed_at on auth.users
  for each row execute function public.grant_owner_admin();

insert into public.admins (user_id)
select id from auth.users where lower(email) = 'mt3408121@gmail.com' and email_confirmed_at is not null
on conflict do nothing;
