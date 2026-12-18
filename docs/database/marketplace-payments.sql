-- Apply after marketplace-bookings.sql in isolated staging. No existing listing is enrolled.
begin;
grant usage on schema zonaville_private to service_role;

-- Enrol only inventory authorised for this merchant. Never map by title or indicative price.
create table public.marketplace_payment_listings (
  listing_id uuid primary key references public.marketplace_listings(id) on delete restrict,
  guesthouse_apartment_id text unique check (length(guesthouse_apartment_id) between 1 and 128),
  gateway text not null check (gateway in ('bachs_sandbox','bachs_production')),
  enabled_from timestamptz not null default now()
);
alter table public.marketplace_payment_listings enable row level security;
revoke all on public.marketplace_payment_listings from public, anon, authenticated;
grant select on public.marketplace_payment_listings to anon, authenticated;
grant all on public.marketplace_payment_listings to service_role;
create policy enrolled_public_stays on public.marketplace_payment_listings for select to anon, authenticated
 using (enabled_from <= now() and exists (select 1 from public.marketplace_listings l
   where l.id=listing_id and l.status='published' and l.category='stays'));

-- Only the host may set a deposit, exactly once, as part of the existing acceptance.
alter table public.marketplace_stay_bookings add column deposit_amount bigint
 check (deposit_amount is null or (status='confirmed' and deposit_amount between 1 and quoted_total));
grant update(deposit_amount) on public.marketplace_stay_bookings to authenticated;
create function zonaville_private.guard_stay_deposit() returns trigger
language plpgsql security invoker set search_path='' as $$
declare enrolled boolean;
begin
 if old.status='requested' and new.status='confirmed' then
   -- The existing marketplace_booking_guard independently authorises the host and dates.
   select exists(select 1 from public.marketplace_payment_listings where listing_id=old.listing_id and enabled_from<=now()) into enrolled;
   if enrolled is distinct from (new.deposit_amount is not null) then
     raise exception 'Check the deposit for this listing' using errcode='22023';
   end if;
 elsif new.deposit_amount is distinct from old.deposit_amount then
   raise exception 'Deposit is fixed at acceptance' using errcode='42501';
 end if;
 return new;
end; $$;
revoke execute on function zonaville_private.guard_stay_deposit() from public,anon,authenticated;
create trigger marketplace_deposit_guard before update on public.marketplace_stay_bookings
 for each row execute function zonaville_private.guard_stay_deposit();

-- Keep reservation status separate from cash collection. A confirmed booking reserves the dates.
create table public.marketplace_stay_payments (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.marketplace_stay_bookings(id) on delete restrict,
  gateway text not null check (gateway in ('bachs_sandbox','bachs_production')),
  transaction_id text check (length(transaction_id) between 1 and 200),
  method text not null check (method in ('card','mobile_money')),
  amount bigint not null check (amount > 0),
  -- amount is the FCFA credit. charge_amount is the actual Bachs price, in major units.
  currency text generated always as (case when method='card' then 'EUR' else 'XAF' end) stored,
  charge_amount numeric(16,2) generated always as
   (case when method='card' then round(amount::numeric/655.957,2) else amount::numeric end) stored check (charge_amount>0),
  locale text not null check (locale in ('en','fr')),
  expires_at timestamptz,
  status text not null default 'starting' check (status in ('starting','pending','paid','failed','review','refunded')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  paid_at timestamptz,
  unique(gateway,transaction_id)
);
create index stay_payment_history on public.marketplace_stay_payments(booking_id,created_at desc);
create unique index stay_payment_one_open on public.marketplace_stay_payments(booking_id)
 where status in ('starting','pending','paid','refunded');
alter table public.marketplace_stay_payments enable row level security;
revoke all on public.marketplace_stay_payments from public, anon, authenticated;
grant select(id,booking_id,amount,currency,charge_amount,method,status,created_at,paid_at,expires_at) on public.marketplace_stay_payments to authenticated;
grant select,insert,update on public.marketplace_stay_payments to service_role;
-- The booking's existing RLS limits this to the guest, host or administrator.
create policy payment_participants on public.marketplace_stay_payments for select to authenticated
 using (exists(select 1 from public.marketplace_stay_bookings b where b.id=booking_id));

-- No raw payment details, signatures, redirect URLs or provider payloads in the ledger.
create table zonaville_private.payment_events (
  gateway text not null,
  event_id text not null check (length(event_id) between 1 and 250),
  payment_id uuid not null references public.marketplace_stay_payments(id) on delete restrict,
  transaction_id text not null check (length(transaction_id) between 1 and 200),
  charge_id text check (length(charge_id) between 1 and 200),
  reported_status text not null,
  reported_amount numeric not null,
  reported_currency text not null,
  outcome text not null,
  received_at timestamptz not null default now(),
  primary key (gateway,event_id)
);
create index payment_event_history on zonaville_private.payment_events(payment_id,received_at);
alter table zonaville_private.payment_events enable row level security;
revoke all on zonaville_private.payment_events from public,anon,authenticated;
grant select,insert on zonaville_private.payment_events to service_role;

-- p_guest is the server-authenticated Supabase user. Price comes only from the locked quote.
create function public.marketplace_begin_payment(p_booking uuid,p_guest uuid,p_gateway text,p_method text,p_locale text)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare
 b public.marketplace_stay_bookings%rowtype;
 p public.marketplace_stay_payments%rowtype;
begin
 select * into b from public.marketplace_stay_bookings
  where id=p_booking and guest_id=p_guest and status='confirmed' and deposit_amount>0
   and check_in >= (now() at time zone 'Africa/Douala')::date for update;
 if not found or not exists (
    select 1 from public.marketplace_payment_listings e
    join public.marketplace_listings l on l.id=e.listing_id
    where e.listing_id=b.listing_id and e.enabled_from<=b.updated_at and e.gateway=p_gateway
    and l.category='stays' and l.status='published'
 ) then raise exception 'Booking ineligible' using errcode='42501'; end if;
 if exists(select 1 from public.marketplace_stay_payments where booking_id=b.id and status='review') then
   raise exception 'Payment under review' using errcode='22023';
 end if;
 select * into p from public.marketplace_stay_payments where booking_id=b.id and status<>'failed';
 if found then
   if p.status not in ('starting','pending') or p.method<>p_method or p.gateway<>p_gateway then
     raise exception 'Payment already exists' using errcode='22023';
   end if;
   return to_jsonb(p) || jsonb_build_object('created', false);
 end if;
 insert into public.marketplace_stay_payments(booking_id,gateway,method,amount,locale)
 values(b.id,p_gateway,p_method,b.deposit_amount,p_locale) returning * into p;
 return to_jsonb(p) || jsonb_build_object('created', true);
end; $$;

-- Called only with a server-verified gateway transaction. Lock in the same order as begin_payment.
create function public.marketplace_record_payment(p_payment uuid,p_gateway text,p_event text,
 p_transaction text,p_amount numeric,p_currency text,p_status text,p_expiry timestamptz default null,p_charge text default null)
returns text language plpgsql security invoker set search_path='' as $$
declare
 p public.marketplace_stay_payments%rowtype;
 b public.marketplace_stay_bookings%rowtype;
 result text;
 prior zonaville_private.payment_events%rowtype;
begin
 if p_status is null or p_status not in ('pending','paid','failed','refunded','review') then
   raise exception 'Unknown payment state' using errcode='22023';
 end if;
 select * into b from public.marketplace_stay_bookings where id=(
   select booking_id from public.marketplace_stay_payments where id=p_payment and gateway=p_gateway
 ) for update;
 if not found then raise exception 'Unknown payment' using errcode='22023'; end if;
 select * into strict p from public.marketplace_stay_payments where id=p_payment for update;
 select * into prior from zonaville_private.payment_events where gateway=p_gateway and event_id=p_event;
 if found then
   if prior.payment_id<>p.id or prior.transaction_id<>p_transaction then
     raise exception 'Event identity conflict' using errcode='22023';
   end if;
   return p.status;
 end if;

 result:=p.status;
 if (p.transaction_id is not null and p.transaction_id<>p_transaction)
   or p.charge_amount is distinct from p_amount or p.currency is distinct from p_currency
   or b.status<>'confirmed' or b.deposit_amount is distinct from p.amount or p_status='review' then
   result:='review';
 elsif p.status in ('starting','pending') then
   result:=p_status;
 elsif p.status='failed' and p_status in ('paid','refunded') then
   -- Another attempt may already exist. Never auto-apply a late capture.
   result:='review';
 elsif p.status='paid' and p_status='refunded' then
   result:='refunded';
 end if;
 insert into zonaville_private.payment_events
   (gateway,event_id,payment_id,transaction_id,charge_id,reported_status,reported_amount,reported_currency,outcome)
 values(p_gateway,p_event,p.id,p_transaction,p_charge,p_status,p_amount,p_currency,result);
 update public.marketplace_stay_payments set status=result,updated_at=now(),
  transaction_id=coalesce(transaction_id,p_transaction),expires_at=coalesce(expires_at,p_expiry),
  paid_at=case when result='paid' then coalesce(paid_at,now()) else paid_at end
 where id=p.id;
 return result;
end; $$;

revoke execute on function public.marketplace_begin_payment(uuid,uuid,text,text,text),
 public.marketplace_record_payment(uuid,text,text,text,numeric,text,text,timestamptz,text) from public,anon,authenticated;
grant execute on function public.marketplace_begin_payment(uuid,uuid,text,text,text),
 public.marketplace_record_payment(uuid,text,text,text,numeric,text,text,timestamptz,text) to service_role;
commit;
