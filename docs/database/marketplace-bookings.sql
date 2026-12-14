-- STAGING ONLY: run after marketplace-foundation.sql, after verified backup.
-- No legacy data is imported, modified or claimed to be available.
begin;
create extension if not exists btree_gist with schema extensions;
set local search_path = public, extensions, pg_catalog;
create schema if not exists zonaville_private;
revoke all on schema zonaville_private from public,anon,authenticated;
grant usage on schema zonaville_private to authenticated;

create table public.marketplace_units (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.marketplace_listings(id) on delete restrict,
  name text not null check(length(btrim(name)) between 2 and 120),
  nightly_rate bigint not null check(nightly_rate between 1 and 1000000000),
  cleaning_fee bigint not null default 0 check(cleaning_fee between 0 and 1000000000),
  max_guests integer not null check(max_guests between 1 and 200),
  min_nights integer not null default 1 check(min_nights between 1 and 365),
  max_nights integer not null default 365 check(max_nights between min_nights and 365),
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create index marketplace_units_listing_idx on public.marketplace_units(listing_id);
alter table public.marketplace_units enable row level security;
revoke all on public.marketplace_units from public,anon,authenticated;
grant select on public.marketplace_units to anon,authenticated;
grant insert(listing_id,name,nightly_rate,cleaning_fee,max_guests,min_nights,max_nights,active) on public.marketplace_units to authenticated;
grant update(name,nightly_rate,cleaning_fee,max_guests,min_nights,max_nights,active) on public.marketplace_units to authenticated;
grant all on public.marketplace_units to service_role;
create policy units_public_select on public.marketplace_units for select to anon,authenticated using (active and exists(select 1 from public.marketplace_listings l where l.id=listing_id and l.category='stays' and l.status='published'));
create policy units_owner_select on public.marketplace_units for select to authenticated using (exists(select 1 from public.marketplace_listings l where l.id=listing_id and l.owner_id=(select auth.uid())));
create policy units_admin_select on public.marketplace_units for select to authenticated using ((select auth.jwt()->'app_metadata'->>'zonaville_role')='admin');
create policy units_owner_insert on public.marketplace_units for insert to authenticated with check (exists(select 1 from public.marketplace_listings l where l.id=listing_id and l.owner_id=(select auth.uid()) and l.category='stays') and coalesce((select auth.jwt()->>'is_anonymous'),'false')='false');
create policy units_owner_update on public.marketplace_units for update to authenticated using (exists(select 1 from public.marketplace_listings l where l.id=listing_id and l.owner_id=(select auth.uid()) and l.category='stays')) with check (exists(select 1 from public.marketplace_listings l where l.id=listing_id and l.owner_id=(select auth.uid()) and l.category='stays'));

create table public.marketplace_stay_bookings (
  id uuid primary key default gen_random_uuid(),
  unit_id uuid not null references public.marketplace_units(id) on delete restrict,
  listing_id uuid not null references public.marketplace_listings(id) on delete restrict,
  guest_id uuid references auth.users(id) on delete restrict,
  check_in date not null,
  check_out date not null,
  guests integer not null check(guests between 0 and 200),
  status text not null default 'requested' check(status in ('requested','confirmed','declined','cancelled','blocked')),
  nightly_rate bigint not null check(nightly_rate>=0),
  cleaning_fee bigint not null check(cleaning_fee>=0),
  quoted_total bigint not null check(quoted_total>=0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check(check_out>check_in and check_out-check_in<=365),
  check(quoted_total=nightly_rate*(check_out-check_in)+cleaning_fee),
  check((guest_id is not null and guests>=1 and status<>'blocked' and nightly_rate>=1) or (guest_id is null and guests=0 and status in ('blocked','cancelled') and quoted_total=0)),
  -- The database, not client-side availability, is the final arbiter.
  -- Half-open dates permit another guest to arrive on the previous guest's check-out.
  constraint marketplace_no_overlapping_confirmed_stays exclude using gist
    (unit_id with =, daterange(check_in,check_out,'[)') with &&)
    where (status in ('confirmed','blocked'))
);
create index marketplace_bookings_listing_idx on public.marketplace_stay_bookings(listing_id,created_at desc);
create index marketplace_bookings_guest_idx on public.marketplace_stay_bookings(guest_id,created_at desc);
create unique index marketplace_one_duplicate_request on public.marketplace_stay_bookings(unit_id,guest_id,check_in,check_out) where status='requested';
alter table public.marketplace_stay_bookings enable row level security;
revoke all on public.marketplace_stay_bookings from public,anon,authenticated;
grant select on public.marketplace_stay_bookings to authenticated;
grant insert(unit_id,check_in,check_out,guests,status,quoted_total) on public.marketplace_stay_bookings to authenticated;
grant update(status) on public.marketplace_stay_bookings to authenticated;
grant all on public.marketplace_stay_bookings to service_role;

create policy bookings_participant_read on public.marketplace_stay_bookings for select to authenticated using (guest_id=(select auth.uid()) or exists(select 1 from public.marketplace_listings l where l.id=listing_id and l.owner_id=(select auth.uid())) or (select auth.jwt()->'app_metadata'->>'zonaville_role')='admin');
create policy bookings_participant_insert on public.marketplace_stay_bookings for insert to authenticated with check (
  coalesce((select auth.jwt()->>'is_anonymous'),'false')='false' and
  ((status='requested' and guest_id=(select auth.uid())) or (status='blocked' and guest_id is null and exists(select 1 from public.marketplace_listings l where l.id=listing_id and l.owner_id=(select auth.uid()))))
);
create policy bookings_participant_update on public.marketplace_stay_bookings for update to authenticated
  using (guest_id=(select auth.uid()) or exists(select 1 from public.marketplace_listings l where l.id=listing_id and l.owner_id=(select auth.uid())))
  with check (guest_id=(select auth.uid()) or exists(select 1 from public.marketplace_listings l where l.id=listing_id and l.owner_id=(select auth.uid())));

-- Private trigger validates writes and computes all derived data using trusted rows.
-- SECURITY DEFINER is necessary to see conflicting bookings without exposing guest data;
-- not exposed through PostgREST, no direct EXECUTE grant, fixed search_path, explicit identity checks.
create function zonaville_private.validate_stay_booking() returns trigger
language plpgsql security definer set search_path='' as $$
declare
  actor uuid:=auth.uid();
  u public.marketplace_units%rowtype;
  l public.marketplace_listings%rowtype;
  today date:=(now() at time zone 'Africa/Douala')::date;
  n integer;
  amount bigint;
begin
  if actor is null or coalesce(auth.jwt()->>'is_anonymous','false')='true' then raise exception 'Authentication required' using errcode='42501'; end if;
  -- Serialize requests/confirmations/blocks for the same unit; exclusion constraint is the final safety net.
  select * into u from public.marketplace_units where id=new.unit_id for update;
  if not found then raise exception 'Unit unavailable' using errcode='22023'; end if;
  select * into l from public.marketplace_listings where id=u.listing_id for share;
  if not found or l.category<>'stays' then raise exception 'Unit unavailable' using errcode='22023'; end if;
  n:=new.check_out-new.check_in;
  if tg_op='INSERT' then
    if new.check_in is null or new.check_out is null or n<1 or n>365 or new.check_in<today or new.check_in>today+730 then raise exception 'Invalid stay dates' using errcode='22023'; end if;
    new.listing_id:=u.listing_id;
    if new.status='blocked' then
      if l.owner_id<>actor then raise exception 'Not authorised to block' using errcode='42501'; end if;
      new.guest_id:=null;new.guests:=0;new.nightly_rate:=0;new.cleaning_fee:=0;new.quoted_total:=0;
    elsif new.status='requested' then
      if l.owner_id=actor then raise exception 'Owner cannot book own unit' using errcode='42501'; end if;
      if not u.active or l.status<>'published' or new.guests is null or new.guests<1 or new.guests>u.max_guests or n<u.min_nights or n>u.max_nights then raise exception 'Unit unavailable for this stay' using errcode='22023'; end if;
      amount:=u.nightly_rate*n+u.cleaning_fee;
      if new.quoted_total is distinct from amount then raise exception 'Quote changed; request a new quote' using errcode='22023'; end if;
      new.guest_id:=actor;new.nightly_rate:=u.nightly_rate;new.cleaning_fee:=u.cleaning_fee;new.quoted_total:=amount;
    else raise exception 'Invalid initial status' using errcode='22023'; end if;
    if exists(select 1 from public.marketplace_stay_bookings b where b.unit_id=u.id and b.status in ('confirmed','blocked') and daterange(b.check_in,b.check_out,'[)') && daterange(new.check_in,new.check_out,'[)')) then raise exception 'Dates unavailable' using errcode='23P01'; end if;
  else
    -- Only status is granted for UPDATE. Enforce actor-specific transitions and immutable financial snapshots.
    if new.status=old.status then return new; end if;
    if old.status='requested' and new.status='cancelled' and old.guest_id=actor then
      null;
    elsif l.owner_id=actor and old.status='requested' and new.status in ('confirmed','declined') then
      if new.status='confirmed' and (old.check_in<today or not u.active or l.status<>'published' or old.guests>u.max_guests) then raise exception 'Unit unavailable for confirmation' using errcode='22023'; end if;
      if new.status='confirmed' and exists(select 1 from public.marketplace_stay_bookings b where b.unit_id=u.id and b.id<>old.id and b.status in ('confirmed','blocked') and daterange(b.check_in,b.check_out,'[)') && daterange(old.check_in,old.check_out,'[)')) then raise exception 'Dates unavailable' using errcode='23P01'; end if;
    elsif l.owner_id=actor and old.status='blocked' and new.status='cancelled' then
      null;
    else raise exception 'Invalid booking transition' using errcode='42501'; end if;
  end if;
  new.updated_at:=now();
  return new;
end; $$;
revoke all on function zonaville_private.validate_stay_booking() from public,anon,authenticated;
create trigger marketplace_booking_guard before insert or update on public.marketplace_stay_bookings for each row execute function zonaville_private.validate_stay_booking();

-- Authenticated quote: private function returns only public unit rate and a yes/no eligibility outcome,
-- never guest identifiers or other bookings. No lock is promised by a quote or pending request.
create function zonaville_private.stay_quote(p_unit uuid,p_start date,p_end date,p_guests integer)
returns table(unit_id uuid,nights integer,nightly_rate bigint,cleaning_fee bigint,total bigint)
language sql stable security definer set search_path='' as $$
 select u.id,p_end-p_start,u.nightly_rate,u.cleaning_fee,u.nightly_rate*(p_end-p_start)+u.cleaning_fee
 from public.marketplace_units u join public.marketplace_listings l on l.id=u.listing_id
 where auth.uid() is not null and coalesce(auth.jwt()->>'is_anonymous','false')='false'
 and u.id=p_unit and u.active and l.category='stays' and l.status='published' and l.owner_id<>auth.uid()
 and p_start >= (now() at time zone 'Africa/Douala')::date and p_start <= (now() at time zone 'Africa/Douala')::date+730
 and p_end-p_start between u.min_nights and u.max_nights and p_guests between 1 and u.max_guests
 and not exists(select 1 from public.marketplace_stay_bookings b where b.unit_id=u.id and b.status in ('confirmed','blocked') and b.check_in<p_end and b.check_out>p_start)
$$;
revoke all on function zonaville_private.stay_quote(uuid,date,date,integer) from public,anon,authenticated;
grant execute on function zonaville_private.stay_quote(uuid,date,date,integer) to authenticated;
create function public.marketplace_stay_quote(p_unit uuid,p_start date,p_end date,p_guests integer)
returns table(unit_id uuid,nights integer,nightly_rate bigint,cleaning_fee bigint,total bigint)
language sql stable security invoker set search_path='' as $$
 select * from zonaville_private.stay_quote(p_unit,p_start,p_end,p_guests);
$$;
revoke all on function public.marketplace_stay_quote(uuid,date,date,integer) from public,anon,authenticated;
grant execute on function public.marketplace_stay_quote(uuid,date,date,integer) to authenticated;
commit;
