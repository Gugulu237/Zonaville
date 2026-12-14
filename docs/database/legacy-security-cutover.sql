-- STAGING ONLY until administrator account is provisioned and every legacy flow passes.
-- The old "Admin write" policies currently permit unrestricted writes.
-- Never run this independently of deploying the Supabase-auth dashboard replacement.
begin;
drop policy "Admin write" on public.apartments;
drop policy "Admin write" on public.properties;
drop policy "Admin write" on public.blog_posts;
drop policy "Public read" on public.apartments;
drop policy "Public read" on public.properties;
drop policy "Public read" on public.blog_posts;
create policy legacy_apartments_public on public.apartments for select to anon,authenticated using (published=true);
create policy legacy_blog_public on public.blog_posts for select to anon,authenticated using (published=true);
-- Existing portal displays pending property status; retain legacy public catalogue until privacy review.
create policy legacy_properties_public on public.properties for select to anon,authenticated using (status in ('available','pending','sold'));
create policy legacy_apartments_admin on public.apartments for all to authenticated using ((select auth.jwt()->'app_metadata'->>'zonaville_role')='admin') with check ((select auth.jwt()->'app_metadata'->>'zonaville_role')='admin');
create policy legacy_properties_admin on public.properties for all to authenticated using ((select auth.jwt()->'app_metadata'->>'zonaville_role')='admin') with check ((select auth.jwt()->'app_metadata'->>'zonaville_role')='admin');
create policy legacy_blog_admin on public.blog_posts for all to authenticated using ((select auth.jwt()->'app_metadata'->>'zonaville_role')='admin') with check ((select auth.jwt()->'app_metadata'->>'zonaville_role')='admin');
revoke insert,update,delete,truncate,references,trigger on public.apartments,public.properties,public.blog_posts from public,anon;
grant select on public.apartments,public.properties,public.blog_posts to anon,authenticated;
grant insert,update,delete on public.apartments,public.properties,public.blog_posts to authenticated;
commit;
