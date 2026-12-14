-- Staging only. Apply after marketplace-foundation.sql and marketplace-bookings.sql.
-- Additive listing features; no changes to legacy property or reservation data.
begin;
alter table public.marketplace_listings
 add column division text check(length(division)<=120),
 add column subdivision text check(length(subdivision)<=120),
 add column landmark text check(length(landmark)<=200),
 add column bathrooms integer check(bathrooms between 0 and 200),
 add column furnished text check(furnished in ('furnished','unfurnished','partial')),
 add column negotiable boolean not null default false,
 add column deposit bigint check(deposit between 0 and 1000000000000),
 add column agency_fee bigint check(agency_fee between 0 and 1000000000000),
 add column rental_terms text check(length(rental_terms)<=2000),
 add column ownership_documents text check(ownership_documents in ('available','unavailable')),
 add column plot_dimensions text check(length(plot_dimensions)<=300),
 add column road_access text check(length(road_access)<=300),
 add column electricity text check(length(electricity)<=300),
 add column water text check(length(water)<=300),
 add column topography text check(length(topography)<=300),
 add column nearby_infrastructure text check(length(nearby_infrastructure)<=1000),
 add column photo_paths text[] not null default '{}' check(cardinality(photo_paths)<=20),
 add constraint marketplace_rent_extras check(category='rent' or (deposit is null and agency_fee is null and rental_terms is null)),
 add constraint marketplace_land_extras check((category='land' and bathrooms is null and furnished is null) or (category<>'land' and ownership_documents is null and plot_dimensions is null and road_access is null and electricity is null and water is null and topography is null and nearby_infrastructure is null));
grant insert(division,subdivision,landmark,bathrooms,furnished,negotiable,deposit,agency_fee,rental_terms,ownership_documents,plot_dimensions,road_access,electricity,water,topography,nearby_infrastructure) on public.marketplace_listings to authenticated;
grant update(division,subdivision,landmark,bathrooms,furnished,negotiable,deposit,agency_fee,rental_terms,ownership_documents,plot_dimensions,road_access,electricity,water,topography,nearby_infrastructure,photo_paths) on public.marketplace_listings to authenticated;
create policy marketplace_owner_withdraw on public.marketplace_listings for update to authenticated
 using (owner_id=(select auth.uid()) and status in ('published','reserved','sold','rented','expired','archived'))
 with check (owner_id=(select auth.uid()) and status in ('draft','archived','sold','rented'));
-- Keep the bucket private. Only referenced photos of published listings are readable by the public.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
 values('marketplace-property-photos','marketplace-property-photos',false,5242880,array['image/jpeg']);
create policy marketplace_photo_insert on storage.objects for insert to authenticated with check (
 bucket_id='marketplace-property-photos' and split_part(name,'/',1)=(select auth.uid())::text
 and name ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}/[0-9a-f-]{36}\.jpg$'
 and exists(select 1 from public.marketplace_listings l where l.id::text=split_part(name,'/',2) and l.owner_id=(select auth.uid()) and l.status in ('draft','rejected'))
 and coalesce((select auth.jwt()->>'is_anonymous'),'false')='false'
);
create policy marketplace_photo_read on storage.objects for select to anon,authenticated using (
 bucket_id='marketplace-property-photos' and exists(select 1 from public.marketplace_listings l
 where l.id::text=split_part(name,'/',2) and l.owner_id::text=split_part(name,'/',1)
 and ((l.status='published' and storage.objects.name=any(l.photo_paths)) or l.owner_id=(select auth.uid()) or (select auth.jwt()->'app_metadata'->>'zonaville_role')='admin'))
);
create policy marketplace_photo_delete on storage.objects for delete to authenticated using (
 bucket_id='marketplace-property-photos' and split_part(name,'/',1)=(select auth.uid())::text
 and exists(select 1 from public.marketplace_listings l where l.id::text=split_part(name,'/',2) and l.owner_id=(select auth.uid()) and l.status in ('draft','rejected') and not(storage.objects.name=any(l.photo_paths)))
);
-- A photo must exist in the same listing's private folder. Published content remains frozen
-- for owners; they must withdraw to draft before editing. Moderation does not verify title.
create function zonaville_private.validate_listing_media() returns trigger
language plpgsql security definer set search_path='' as $$
declare p text; actor uuid:=auth.uid(); is_admin boolean:=coalesce(auth.jwt()->'app_metadata'->>'zonaville_role'='admin',false);
begin
 if actor is null or (actor<>new.owner_id and not is_admin) then raise exception 'Not authorised' using errcode='42501'; end if;
 if cardinality(new.photo_paths)>20 or (select count(distinct x) from unnest(new.photo_paths) x)<>cardinality(new.photo_paths) then raise exception 'Invalid photo list' using errcode='22023'; end if;
 foreach p in array new.photo_paths loop
   if p is null or split_part(p,'/',1)<>new.owner_id::text or split_part(p,'/',2)<>new.id::text or p !~ '^[0-9a-f-]{36}/[0-9a-f-]{36}/[0-9a-f-]{36}\.jpg$' or not exists(select 1 from storage.objects o where o.bucket_id='marketplace-property-photos' and o.name=p)
   then raise exception 'Invalid photo reference' using errcode='22023'; end if;
 end loop;
 if new.status in ('pending_review','published') and cardinality(new.photo_paths)=0 then raise exception 'At least one property photo is required' using errcode='22023'; end if;
 if tg_op='UPDATE' and not is_admin and old.status in ('published','reserved','sold','rented','expired','archived') and new.status not in ('draft','archived','sold','rented') then raise exception 'Withdraw before editing' using errcode='42501'; end if;
 if new.status='sold' and new.category not in ('buy','land') then raise exception 'Invalid status' using errcode='22023'; end if;
 if new.status='rented' and new.category<>'rent' then raise exception 'Invalid status' using errcode='22023'; end if;
 return new;
end; $$;
revoke all on function zonaville_private.validate_listing_media() from public,anon,authenticated;
create trigger marketplace_media_guard before insert or update on public.marketplace_listings for each row execute function zonaville_private.validate_listing_media();

create table public.marketplace_enquiries(
 id uuid primary key default gen_random_uuid(),
 listing_id uuid not null references public.marketplace_listings(id) on delete restrict,
 customer_id uuid not null default auth.uid() references auth.users(id) on delete restrict,
 kind text not null check(kind in ('enquiry','viewing')),
 message text not null check(length(btrim(message)) between 10 and 3000),
 visit_at timestamptz,
 status text not null default 'new' check(status in ('new','contacted','visit_confirmed','visit_declined','negotiating','completed','closed')),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 check((kind='viewing' and visit_at is not null) or (kind='enquiry' and visit_at is null))
);
create index marketplace_enquiry_customer on public.marketplace_enquiries(customer_id,created_at desc);
create index marketplace_enquiry_listing on public.marketplace_enquiries(listing_id,created_at desc);
create unique index marketplace_one_open_enquiry on public.marketplace_enquiries(listing_id,customer_id,kind) where status not in ('completed','closed');
alter table public.marketplace_enquiries enable row level security;
revoke all on public.marketplace_enquiries from public,anon,authenticated;
grant select on public.marketplace_enquiries to authenticated;
grant insert(listing_id,kind,message,visit_at) on public.marketplace_enquiries to authenticated;
grant update(status) on public.marketplace_enquiries to authenticated;
grant all on public.marketplace_enquiries to service_role;
create policy marketplace_enquiry_read on public.marketplace_enquiries for select to authenticated using (
 customer_id=(select auth.uid()) or exists(select 1 from public.marketplace_listings l where l.id=listing_id and l.owner_id=(select auth.uid()))
);
create policy marketplace_enquiry_create on public.marketplace_enquiries for insert to authenticated with check (
 customer_id=(select auth.uid()) and status='new' and coalesce((select auth.jwt()->>'is_anonymous'),'false')='false'
 and (visit_at is null or visit_at>now() and visit_at<=now()+interval '180 days')
 and exists(select 1 from public.marketplace_listings l where l.id=listing_id and l.status='published' and l.category in ('buy','rent','land') and l.owner_id<>(select auth.uid()))
);
create policy marketplace_enquiry_update on public.marketplace_enquiries for update to authenticated
 using(customer_id=(select auth.uid()) or exists(select 1 from public.marketplace_listings l where l.id=listing_id and l.owner_id=(select auth.uid())))
 with check(customer_id=(select auth.uid()) or exists(select 1 from public.marketplace_listings l where l.id=listing_id and l.owner_id=(select auth.uid())));
create function public.marketplace_enquiry_transition() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 if old.status in ('completed','closed') or auth.uid() is null then raise exception 'Closed enquiry' using errcode='42501'; end if;
 if old.customer_id=auth.uid() then
   if new.status<>'closed' then raise exception 'Customer can only close own enquiry' using errcode='42501'; end if;
 elsif exists(select 1 from public.marketplace_listings l where l.id=old.listing_id and l.owner_id=auth.uid()) then
   if new.status in ('visit_confirmed','visit_declined') then
     if old.kind<>'viewing' or old.visit_at<=now() or old.status in ('visit_confirmed','visit_declined') then raise exception 'Invalid viewing transition' using errcode='22023'; end if;
   elsif new.status not in ('contacted','negotiating','completed','closed') then raise exception 'Invalid lead transition' using errcode='22023'; end if;
 else raise exception 'Not authorised' using errcode='42501'; end if;
 new.updated_at:=now();return new;
end; $$;
revoke all on function public.marketplace_enquiry_transition() from public,anon,authenticated;
create trigger marketplace_enquiry_guard before update on public.marketplace_enquiries for each row execute function public.marketplace_enquiry_transition();

create table public.marketplace_messages(
 id uuid primary key default gen_random_uuid(),
 enquiry_id uuid not null references public.marketplace_enquiries(id) on delete restrict,
 sender_id uuid not null default auth.uid() references auth.users(id) on delete restrict,
 body text not null check(length(btrim(body)) between 1 and 3000),
 created_at timestamptz not null default now()
);
create index marketplace_messages_thread on public.marketplace_messages(enquiry_id,created_at,id);
alter table public.marketplace_messages enable row level security;
revoke all on public.marketplace_messages from public,anon,authenticated;
grant select on public.marketplace_messages to authenticated;
grant insert(enquiry_id,body) on public.marketplace_messages to authenticated;
grant all on public.marketplace_messages to service_role;
-- The enquiry's RLS is evaluated for this invoker, so only its actual participants can read/reply.
create policy marketplace_message_read on public.marketplace_messages for select to authenticated using (
 exists(select 1 from public.marketplace_enquiries e where e.id=enquiry_id)
);
create policy marketplace_message_create on public.marketplace_messages for insert to authenticated with check (
 sender_id=(select auth.uid()) and coalesce((select auth.jwt()->>'is_anonymous'),'false')='false'
 and exists(select 1 from public.marketplace_enquiries e where e.id=enquiry_id and e.status not in ('completed','closed'))
);
commit;
