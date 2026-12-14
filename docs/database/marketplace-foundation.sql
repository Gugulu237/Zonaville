-- REVIEWED DRAFT: apply only to isolated staging after backup.
-- No legacy table data is changed by this foundation.
begin;
create table public.marketplace_listings (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete restrict,
  category text not null check(category in ('stays','buy','rent','land')),
  property_type text not null,
  title text not null check(length(btrim(title)) between 3 and 160),
  title_fr text check(length(title_fr)<=160),
  description text not null check(length(btrim(description)) between 20 and 8000),
  description_fr text check(length(description_fr)<=8000),
  region text not null check(length(region) between 1 and 120),
  city text not null check(length(city) between 1 and 120),
  neighborhood text not null check(length(neighborhood) between 1 and 120),
  price bigint not null check(price between 1 and 1000000000000),
  area integer check(area>0),
  bedrooms integer check(bedrooms between 0 and 200),
  max_guests integer check(max_guests between 1 and 200),
  land_title text check(land_title in ('unspecified','declared_available','not_available')),
  advance_months integer check(advance_months between 0 and 36),
  image text,
  status text not null default 'draft' check(status in ('draft','pending_review','published','rejected','reserved','sold','rented','expired','archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((category='land' and area is not null and bedrooms is null and max_guests is null) or category<>'land'),
  check (category<>'stays' or max_guests is not null),
  check (category='land' or land_title is null),
  check (category='rent' or advance_months is null),
  check (
    (category='stays' and property_type in ('furnished_apartment','hotel','guest_house','studio','villa','serviced_apartment','holiday_home','private_room','resort')) or
    (category='buy' and property_type in ('house','villa','apartment','duplex','unfinished_building','investment','commercial','warehouse','residential')) or
    (category='rent' and property_type in ('apartment','house','studio','office','shop','warehouse','commercial')) or
    (category='land' and property_type in ('residential_plot','commercial_land','agricultural','industrial','development','investment_land','land'))
  )
);
alter table public.marketplace_listings enable row level security;
revoke all on public.marketplace_listings from public, anon, authenticated;
grant select on public.marketplace_listings to anon, authenticated;
grant insert(owner_id,category,property_type,title,title_fr,description,description_fr,region,city,neighborhood,price,area,bedrooms,max_guests,land_title,advance_months,status) on public.marketplace_listings to authenticated;
grant update(category,property_type,title,title_fr,description,description_fr,region,city,neighborhood,price,area,bedrooms,max_guests,land_title,advance_months,status) on public.marketplace_listings to authenticated;
grant all on public.marketplace_listings to service_role;
create policy marketplace_public_read on public.marketplace_listings for select to anon,authenticated using (status='published');
create policy marketplace_owner_read on public.marketplace_listings for select to authenticated using (owner_id=(select auth.uid()));
create policy marketplace_admin_read on public.marketplace_listings for select to authenticated using ((select auth.jwt()->'app_metadata'->>'zonaville_role')='admin');
create policy marketplace_owner_create on public.marketplace_listings for insert to authenticated with check (owner_id=(select auth.uid()) and status in ('draft','pending_review') and coalesce((select auth.jwt()->>'is_anonymous'),'false')='false');
create policy marketplace_owner_edit on public.marketplace_listings for update to authenticated
  using (owner_id=(select auth.uid()) and status in ('draft','rejected'))
  with check (owner_id=(select auth.uid()) and status in ('draft','pending_review'));
create policy marketplace_admin_review on public.marketplace_listings for update to authenticated
  using ((select auth.jwt()->'app_metadata'->>'zonaville_role')='admin')
  with check ((select auth.jwt()->'app_metadata'->>'zonaville_role')='admin');
create index marketplace_owner_idx on public.marketplace_listings(owner_id);
create index marketplace_category_status_idx on public.marketplace_listings(category,status,updated_at desc);
create function public.marketplace_set_updated_at() returns trigger language plpgsql security invoker set search_path='' as $$
begin new.updated_at=now(); return new; end;
$$;
revoke execute on function public.marketplace_set_updated_at() from public,anon,authenticated;
create trigger marketplace_updated_at before update on public.marketplace_listings for each row execute function public.marketplace_set_updated_at();
commit;
