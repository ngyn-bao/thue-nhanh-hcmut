-- Execute as postgres on the local project's database after loading supabase/seed.sql.
-- Every identity, booking, payment and financial entry below is rolled back.
begin;
insert into auth.users(id,email,email_confirmed_at,raw_user_meta_data) values
    ('6f300000-0000-4000-8000-000000000001','lender@fixture.hcmut.edu.vn',now(),'{}'),
    ('6f300000-0000-4000-8000-000000000002','renter@fixture.hcmut.edu.vn',now(),'{}'),
    ('6f300000-0000-4000-8000-000000000003','admin@fixture.hcmut.edu.vn',now(),'{}'),
    ('6f300000-0000-4000-8000-000000000004','guest@example.invalid',now(),'{}');
update public.profiles set verified=true where id in (
    '6f300000-0000-4000-8000-000000000001','6f300000-0000-4000-8000-000000000002');
update public.profiles set is_admin=true where id='6f300000-0000-4000-8000-000000000003';
-- A clean test project may contain the operator's catalog already; use a fresh test listing.
insert into public.listings(id,owner_id,title,course_code,category,university,pickup_zone,price_week,price_four_weeks,
    retail_price,condition_percent,insurance_enabled,deposit_amount,images,status)
values('6f310000-0000-4000-8000-000000000001','6f300000-0000-4000-8000-000000000001','Arduino R3','EE2001',
    'Mạch điện & Kit','Trường kiểm thử','KTX Khu B',15000,47000,220000,95,true,220000,array['fixture-a','fixture-b'],'approved');
insert into private.settings values ('transfer_secret_sha256',encode(sha256(convert_to(repeat('k',48),'UTF8')),'hex'))
    on conflict(key) do update set value=excluded.value;
create function pg_temp.actor(n integer) returns void language plpgsql as $$
declare u text:='6f300000-0000-4000-8000-'||lpad(n::text,12,'0');
begin
    perform set_config('request.jwt.claim.sub',u,true);
    perform set_config('request.jwt.claims',jsonb_build_object('sub',u,'role','authenticated','iss','https://demo.supabase.co/auth/v1')::text,true);
end $$;
create function pg_temp.expect_failure(statement text) returns void language plpgsql as $$
begin
    begin execute statement; exception when others then return; end;
    raise exception 'Expected denial: %',statement;
end $$;

set local role anon;
select pg_temp.expect_failure('select email from public.profiles');
select pg_temp.expect_failure('select * from public.orders');
select pg_temp.expect_failure('select public.confirm_payment(100001,52000,''spoof'')');
set local role authenticated;
select pg_temp.actor(2);
do $$
declare oid uuid; item_id uuid:='6f310000-0000-4000-8000-000000000001'; start_day date:=current_date+2;
    key_id uuid:=gen_random_uuid(); o public.orders; other_order public.orders; withdraw public.withdrawals;
begin
    if (select count(*) from public.profiles)<>1 then raise exception 'Private profiles leaked'; end if;
    if public.quote_listing(item_id,4)<>47000 then raise exception 'Neutral price should be 47000'; end if;
    perform pg_temp.expect_failure('update public.profiles set is_admin=true');
    o:=public.create_order(item_id,start_day,4,'KTX','17:30','escrow_deposit',key_id);
    oid:=o.id;
    if o.status<>'pending_owner' or o.total_amount<>267000 or o.platform_fee<>5875 then raise exception 'Invalid financial snapshot'; end if;
    if (public.create_order(item_id,start_day,4,'KTX','17:30','escrow_deposit',key_id)).id<>oid then raise exception 'Order retry duplicated'; end if;
    other_order:=public.create_order(item_id,start_day,4,'KTX','16:00','insurance_5k',gen_random_uuid());
    perform pg_temp.expect_failure(format('insert into public.order_messages(order_id,body) values(%L,%L)',oid,'Before payment'));
    perform pg_temp.expect_failure(format('select public.advance_order(%L,''approve'')',oid));
    perform pg_temp.actor(1);
    o:=public.advance_order(oid,'approve');
    if o.status<>'pending_payment' then raise exception 'Approval failed'; end if;
    begin
        perform public.advance_order(other_order.id,'approve');
        raise exception 'Overlap accepted';
    exception when exclusion_violation then null;
    end;
    perform pg_temp.actor(4);
    if exists(select from public.orders where id=oid) then raise exception 'Order leaked to outsider'; end if;
    perform pg_temp.expect_failure(format('select public.advance_order(%L,''pickup'')',oid));
    perform pg_temp.expect_failure(format('select public.settle_transfer(''wrong'',%s,267000,''fixture-paid'')',o.payment_code));
    perform pg_temp.expect_failure(format('select public.settle_transfer(repeat(''k'',48),%s,1,''fixture-paid'')',o.payment_code));
    o:=public.settle_transfer(repeat('k',48),o.payment_code,o.total_amount,'fixture-paid');
    if o.status<>'paid' then raise exception 'Payment not posted'; end if;
    perform public.settle_transfer(repeat('k',48),o.payment_code,o.total_amount,'fixture-paid');
    perform pg_temp.actor(2);
    insert into public.order_messages(order_id,body) values(oid,'Nhận ở sảnh BA4.');
    perform public.advance_order(oid,'pickup','Kiểm tra phụ kiện');
    perform public.advance_order(oid,'return','Đã trả đủ');
    perform pg_temp.expect_failure(format('select public.advance_order(%L,''complete'')',oid));
    perform pg_temp.actor(1);
    o:=public.advance_order(oid,'complete');
    if o.completed_at is null or (select sum(amount) from public.wallet_entries)<>41125 then raise exception 'Owner net differed'; end if;
    perform pg_temp.expect_failure(format('select public.advance_order(%L,''complete'')',oid));
    withdraw:=public.request_withdrawal(20000,'Demo bank',gen_random_uuid());
    perform pg_temp.expect_failure('select public.request_withdrawal(40000,''Demo bank'',gen_random_uuid())');
    perform pg_temp.actor(3);
    perform public.moderate_withdrawal(withdraw.id,false,'Mô phỏng hoàn tiền');
    perform public.set_season(1.2);
    if public.quote_listing(item_id,4)<>55000 then raise exception 'Season cap failed'; end if;
    perform pg_temp.actor(2);
    if (select sum(amount) from public.wallet_entries)<>220000 then raise exception 'Refund differed'; end if;
    perform public.submit_review(oid,5,'Đủ phụ kiện');
    perform pg_temp.expect_failure(format('select public.submit_review(%L,1,''dup'')',oid));
end $$;
rollback;

