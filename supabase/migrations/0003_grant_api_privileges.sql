-- Table privileges for signed-in users; row-level security still limits access to admins only.
grant usage on schema public to authenticated;
grant select on public.inquiries to authenticated;
grant update (status) on public.inquiries to authenticated;
grant select, insert, update, delete on public.inquiry_notes to authenticated;
grant select on public.admins to authenticated;
