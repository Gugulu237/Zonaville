-- Disposable PostgreSQL only, with the three marketplace migrations and empty auth.users stub.
-- Functions auth.uid()/jwt() read request.jwt.claims, as in Supabase.
begin;
insert into auth.users(id) values
 ('00000000-0000-4000-8000-000000000001'),
 ('00000000-0000-4000-8000-000000000002'),
 ('00000000-0000-4000-8000-000000000003');
insert into public.marketplace_listings(id,owner_id,category,property_type,title,description,region,city,neighborhood,price,max_guests,status)
 values('10000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000001',
 'stays','studio','Test studio','An isolated booking test listing','Centre','Yaoundé','Damas',15000,2,'published');
insert into public.marketplace_units(id,listing_id,name,nightly_rate,cleaning_fee,max_guests)
 values('20000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000001','Test room',15000,2500,2);
insert into public.marketplace_payment_listings(listing_id,gateway)
 values('10000000-0000-4000-8000-000000000001','bachs_sandbox');

set local role authenticated;
set local request.jwt.claims='{"sub":"00000000-0000-4000-8000-000000000002"}';
insert into public.marketplace_stay_bookings(unit_id,check_in,check_out,guests,status,quoted_total)
 values('20000000-0000-4000-8000-000000000001',current_date+5,current_date+7,2,'requested',32500);
do $$
begin
 begin
   update public.marketplace_stay_bookings set status='confirmed',deposit_amount=100;
   raise exception 'Guest self-accepted';
 exception when insufficient_privilege then null; end;
 begin
   update public.marketplace_stay_bookings set deposit_amount=100;
   raise exception 'Guest set deposit';
 exception when insufficient_privilege then null; end;
 begin
   perform public.marketplace_begin_payment(null,null,'bachs_sandbox','card','en');
   raise exception 'Guest executed service RPC';
 exception when insufficient_privilege then null; end;
end; $$;
set local request.jwt.claims='{"sub":"00000000-0000-4000-8000-000000000001"}';
do $$
begin
 begin
   update public.marketplace_stay_bookings set status='confirmed';
   raise exception 'No deposit';
 exception when invalid_parameter_value then null; end;
 begin
   update public.marketplace_stay_bookings set status='confirmed',deposit_amount=32501;
   raise exception 'Deposit over total';
 exception when check_violation then null; end;
 update public.marketplace_stay_bookings set status='confirmed',deposit_amount=10000;
 if not found then raise exception 'Host could not confirm'; end if;
 begin
   update public.marketplace_stay_bookings set deposit_amount=10001;
   raise exception 'Host edited deposit';
 exception when insufficient_privilege then null; end;
end; $$;

set local role service_role;
do $$
declare
 b public.marketplace_stay_bookings%rowtype;
 p jsonb;
 pid uuid;
 second_id uuid;
begin
 select * into strict b from public.marketplace_stay_bookings;
 begin
   perform public.marketplace_begin_payment(b.id,'00000000-0000-4000-8000-000000000003','bachs_sandbox','mobile_money','en');
   raise exception 'Another user could pay';
 exception when insufficient_privilege then null; end;
 begin
   perform public.marketplace_begin_payment(b.id,b.guest_id,'bachs_production','card','en');
   raise exception 'Wrong environment';
 exception when insufficient_privilege then null; end;
 p:=public.marketplace_begin_payment(b.id,b.guest_id,'bachs_sandbox','mobile_money','fr');
 pid:=(p->>'id')::uuid;
 assert (p->>'amount')::integer=10000 and p->>'currency'='XAF';
 assert public.marketplace_begin_payment(b.id,b.guest_id,'bachs_sandbox','mobile_money','en')->>'id'=pid::text;
 begin
   perform public.marketplace_begin_payment(b.id,b.guest_id,'bachs_sandbox','card','en');
   raise exception 'Second method during active checkout';
 exception when invalid_parameter_value then null; end;
 assert public.marketplace_record_payment(pid,'bachs_sandbox','create1','chk_test',10000,'XAF','pending')='pending';
 assert public.marketplace_record_payment(pid,'bachs_sandbox','expired1','chk_test',10000,'XAF','failed')='failed';
 p:=public.marketplace_begin_payment(b.id,b.guest_id,'bachs_sandbox','card','en');
 second_id:=(p->>'id')::uuid;
 assert second_id<>pid and (p->>'charge_amount')::numeric=15.24 and p->>'currency'='EUR';
 assert public.marketplace_record_payment(second_id,'bachs_sandbox','evt_paid','chk_test2',15.24,'EUR','paid')='paid';
 assert public.marketplace_record_payment(second_id,'bachs_sandbox','evt_paid','chk_test2',15.24,'EUR','paid')='paid';
 assert public.marketplace_record_payment(second_id,'bachs_sandbox','create2','chk_test2',15.24,'EUR','pending')='paid';
 assert (select count(*) from zonaville_private.payment_events where payment_id=second_id)=2;
 begin
   perform public.marketplace_begin_payment(b.id,b.guest_id,'bachs_sandbox','card','en');
   raise exception 'Second payment after success';
 exception when invalid_parameter_value then null; end;
 assert public.marketplace_record_payment(pid,'bachs_sandbox','late1','chk_test',10000,'XAF','paid')='review';
 assert (select count(*) from public.marketplace_stay_payments where status='paid')=1;
 assert public.marketplace_record_payment(second_id,'bachs_sandbox','wrong','chk_test2',15.23,'EUR','paid')='review';
end; $$;

set local role authenticated;
do $$
begin
 assert (select count(id) from public.marketplace_stay_payments)=2;
 begin
  update public.marketplace_stay_payments set status='paid';
  raise exception 'Host marked deposit paid';
 exception when insufficient_privilege then null; end;
 begin
  perform transaction_id from public.marketplace_stay_payments;
  raise exception 'Checkout identifier exposed';
 exception when insufficient_privilege then null; end;
end; $$;
set local request.jwt.claims='{"sub":"00000000-0000-4000-8000-000000000002"}';
do $$begin assert (select count(id) from public.marketplace_stay_payments)=2; end;$$;
set local request.jwt.claims='{"sub":"00000000-0000-4000-8000-000000000003"}';
do $$begin assert (select count(id) from public.marketplace_stay_payments)=0; end;$$;
rollback;
