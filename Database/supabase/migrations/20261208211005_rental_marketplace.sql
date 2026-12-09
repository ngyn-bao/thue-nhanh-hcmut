-- Public tables are read through RLS. Mutations involving money or roles use narrow RPCs.
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to anon, authenticated, service_role;

create table private.settings (key text primary key, value text not null);
create table public.pricing_settings (
    id boolean primary key default true check (id),
    multiplier numeric not null check (multiplier between 0.8 and 1.3)
);
insert into public.pricing_settings values (true,1);
create table public.profiles (
    id uuid primary key references auth.users(id) on delete cascade,
    display_name text not null check (length(display_name) between 1 and 120),
    email text not null default '',
    student_email_verified boolean not null default false,
    university text not null default '',
    faculty text not null default '',
    default_campus text not null default '',
    preferred_pickup_points text[] not null default '{}',
    refund_account text not null default '',
    verified boolean not null default false,
    is_admin boolean not null default false
);
create table public.public_profiles (
    id uuid primary key references public.profiles(id) on delete cascade,
    display_name text not null,
    university text not null,
    verified boolean not null
);
create table public.verifications (
    user_id uuid primary key references public.profiles(id),
    mssv text not null check (mssv ~ '^[A-Za-z0-9-]{4,24}$'),
    university text not null check (length(university) between 2 and 120),
    proof_path text not null,
    status text not null default 'pending' check(status in ('pending','approved','rejected')),
    note text not null default '',
    reviewed_by uuid references public.profiles(id),
    created_at timestamptz not null default now()
);
create table public.listings (
    id uuid primary key default gen_random_uuid(),
    owner_id uuid not null default auth.uid() references public.profiles(id),
    title text not null check(length(trim(title)) between 2 and 180),
    course_code text not null check(length(trim(course_code)) between 1 and 32),
    course_name text not null default '',
    category text not null check(category in ('Mạch điện & Kit','Áo blouse','Giáo trình gốc','Dụng cụ kỹ thuật')),
    university text not null,
    pickup_zone text not null check(length(trim(pickup_zone)) between 2 and 120),
    pickup_detail text not null default '',
    price_week integer not null check(price_week > 0),
    price_four_weeks integer not null check(price_four_weeks > 0),
    retail_price integer not null check(retail_price between 60000 and 100000000),
    condition_percent integer not null check(condition_percent between 1 and 100),
    accessories text not null default '',
    insurance_enabled boolean not null default false check(not insurance_enabled or retail_price < 300000),
    deposit_amount integer not null check(deposit_amount between 1 and retail_price),
    images text[] not null check(cardinality(images) between 2 and 4),
    copyright_original boolean not null default true,
    status text not null default 'pending' check(status in ('pending','approved','rejected')),
    note text not null default '',
    created_at timestamptz not null default now()
);
create index listings_owner on public.listings(owner_id);
create index listings_catalog on public.listings(status,category,university);
create sequence private.payment_codes as bigint start 100001;
create table public.orders (
    id uuid primary key default gen_random_uuid(),
    request_id uuid not null,
    payment_code bigint not null unique default nextval('private.payment_codes'),
    renter_id uuid not null references public.profiles(id),
    owner_id uuid not null references public.profiles(id),
    listing_id uuid not null references public.listings(id),
    start_date date not null, end_date date not null,
    weeks integer not null check(weeks between 1 and 16),
    pickup_point text not null check(length(trim(pickup_point)) between 1 and 240),
    pickup_slot text not null check(length(trim(pickup_slot)) between 1 and 180),
    protection_type text not null check(protection_type in ('insurance_5k','escrow_deposit')),
    rental_fee integer not null check(rental_fee>0),
    protection_amount integer not null check(protection_amount>0),
    total_amount integer generated always as (rental_fee + protection_amount) stored,
    platform_fee integer generated always as (round(rental_fee * .125)::integer) stored,
    asset_value integer not null,
    status text not null default 'pending_owner' check(status in ('pending_owner','pending_payment','paid','active','return_pending','completed','disputed','cancelled')),
    provider_ref text unique, paid_at timestamptz,
    handover_note text not null default '', handover_path text not null default '',
    return_note text not null default '', return_path text not null default '',
    expires_at timestamptz not null default now()+interval '1 day',
    created_at timestamptz not null default now(),
    unique(renter_id, request_id), check(renter_id <> owner_id),
    check(end_date = start_date + weeks*7)
);
create index orders_owner on public.orders(owner_id,created_at);
create index orders_listing_dates on public.orders(listing_id,start_date,end_date,status);
create table public.disputes (
    order_id uuid primary key references public.orders(id),
    opened_by uuid not null references public.profiles(id),
    reason text not null check(length(trim(reason)) between 3 and 2000),
    evidence_path text not null default '',
    status text not null default 'open' check(status in ('open','refund','compensate')),
    resolved_by uuid references public.profiles(id), created_at timestamptz not null default now()
);
create table public.reviews (
    order_id uuid primary key references public.orders(id),
    listing_id uuid not null references public.listings(id),
    author_id uuid not null references public.profiles(id),
    rating integer not null check(rating between 1 and 5),
    comment text not null check(length(comment)<=2000), created_at timestamptz not null default now()
);
create index reviews_listing on public.reviews(listing_id);
create table public.favorites (
    user_id uuid default auth.uid() references public.profiles(id),
    listing_id uuid references public.listings(id) on delete cascade,
    primary key(user_id,listing_id)
);
create table public.withdrawals (
    id uuid primary key default gen_random_uuid(),
    request_id uuid not null, user_id uuid not null references public.profiles(id),
    amount integer not null check(amount>0), destination text not null check(length(trim(destination)) between 3 and 240),
    status text not null default 'pending' check(status in ('pending','approved','rejected')),
    note text not null default '', reviewed_by uuid references public.profiles(id),
    created_at timestamptz not null default now(), unique(user_id, request_id)
);
create table public.wallet_entries (
    id uuid primary key default gen_random_uuid(), user_id uuid not null references public.profiles(id),
    order_id uuid references public.orders(id), withdrawal_id uuid references public.withdrawals(id),
    kind text not null check(kind in ('escrow_release','deposit_refund','insurance_compensation','deposit_compensation','withdrawal','withdrawal_reversal')),
    amount integer not null check(amount<>0),
    created_at timestamptz not null default now(),
    check(num_nonnulls(order_id,withdrawal_id)=1),
    unique(order_id,user_id,kind), unique(withdrawal_id,kind)
);
create index wallet_entries_user on public.wallet_entries(user_id);
create table public.order_messages (
    id uuid primary key default gen_random_uuid(), order_id uuid not null references public.orders(id),
    author_id uuid not null default auth.uid() references public.profiles(id),
    body text not null check(length(trim(body)) between 1 and 2000), created_at timestamptz not null default now()
);
create index messages_order on public.order_messages(order_id,created_at);

create function private.sync_auth_profile() returns trigger
language plpgsql security definer set search_path='' as $$
declare
    school boolean := new.email_confirmed_at is not null and coalesce(lower(new.email) ~ '@([a-z0-9-]+\.)*(hcmut|hcmus|uit|uel|hcmussh|hcmuss[h]?|vnuhcm)\.edu\.vn$',false);
begin
    insert into public.profiles(id,email,display_name,student_email_verified)
    values (new.id,coalesce(new.email,''),left(coalesce(nullif(trim(new.raw_user_meta_data->>'full_name'),''),nullif(split_part(new.email,'@',1),''),'Sinh viên'),120),school)
    on conflict(id) do update set email=excluded.email, student_email_verified=school,
        verified=public.profiles.verified and (public.profiles.email=excluded.email or school);
    return new;
end $$;
create trigger sync_auth_profile after insert or update of email,email_confirmed_at on auth.users for each row execute function private.sync_auth_profile();
create function private.sync_public_profile() returns trigger language plpgsql security definer set search_path='' as $$
begin
    insert into public.public_profiles values(new.id,new.display_name,new.university,new.verified)
    on conflict(id) do update set display_name=excluded.display_name,university=excluded.university,verified=excluded.verified;
    return new;
end $$;
create trigger sync_public_profile after insert or update of display_name,university,verified on public.profiles for each row execute function private.sync_public_profile();
insert into public.profiles(id,email,display_name,student_email_verified)
select id,coalesce(email,''),left(coalesce(nullif(trim(raw_user_meta_data->>'full_name'),''),nullif(split_part(email,'@',1),''),'Sinh viên'),120),
    email_confirmed_at is not null and coalesce(lower(email) ~ '@([a-z0-9-]+\.)*(hcmut|hcmus|uit|uel|hcmussh|vnuhcm)\.edu\.vn$',false) from auth.users;
create function private.is_admin() returns boolean language sql stable security definer set search_path='' as $$
    select exists(select 1 from public.profiles where id=auth.uid() and is_admin);
$$;
create function private.is_verified() returns boolean language sql stable security definer set search_path='' as $$
    select exists(select 1 from public.profiles where id=auth.uid() and verified);
$$;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
select b,b,b='listings',5242880,array['image/jpeg','image/png','image/webp'] from unnest(array['listings','verification','evidence']) b;
create policy rental_upload on storage.objects for insert to authenticated with check (
    bucket_id in ('listings','verification','evidence') and split_part(name,'/',1)=(select auth.uid())::text
    and (bucket_id<>'listings' or (select private.is_verified()))
);
create policy rental_read_own_proofs on storage.objects for select to authenticated using (
    bucket_id in ('verification','evidence') and (split_part(name,'/',1)=(select auth.uid())::text or (select private.is_admin()))
);
create function private.require_proof(bucket text, path text) returns void language plpgsql set search_path='' as $$
begin
    if auth.uid() is null or split_part(path,'/',1)<>auth.uid()::text or not exists (
        select 1 from storage.objects where bucket_id=bucket and name=path
    ) then raise exception 'Ảnh minh chứng chưa tải lên đúng tài khoản.'; end if;
end $$;
create function private.submit_verification(p_mssv text,p_university text,p_proof_path text) returns public.verifications language plpgsql security definer set search_path='' as $$
declare result public.verifications;
begin
    if not exists(select 1 from public.profiles where id=auth.uid() and student_email_verified and not verified for update)
        then raise exception 'Cần email trường đã xác nhận và hồ sơ chưa duyệt.'; end if;
    perform private.require_proof('verification',p_proof_path);
    insert into public.verifications(user_id,mssv,university,proof_path) values(auth.uid(),trim(p_mssv),trim(p_university),p_proof_path)
    on conflict(user_id) do update set mssv=excluded.mssv,university=excluded.university,proof_path=excluded.proof_path,status='pending',note='',reviewed_by=null,created_at=now()
    returning * into result;
    return result;
end $$;
create function private.moderate_verification(p_user_id uuid,p_approve boolean,p_note text default '') returns public.verifications language plpgsql security definer set search_path='' as $$
declare result public.verifications;
begin
    if not private.is_admin() then raise exception 'Cần quyền quản trị.'; end if;
    perform 1 from public.profiles where id=p_user_id and (not p_approve or student_email_verified) for update;
    if not found then raise exception 'Email trường chưa xác minh.'; end if;
    update public.verifications set status=case when p_approve then 'approved' else 'rejected' end,note=p_note,reviewed_by=auth.uid()
    where user_id=p_user_id and status='pending' returning * into strict result;
    update public.profiles set verified=p_approve,university=result.university where id=p_user_id;
    return result;
end $$;
create function private.moderate_listing(p_listing_id uuid,p_approve boolean,p_note text default '') returns public.listings language plpgsql security definer set search_path='' as $$
declare result public.listings;
begin
    if not private.is_admin() then raise exception 'Cần quyền quản trị.'; end if;
    update public.listings set status=case when p_approve then 'approved' else 'rejected' end, note=p_note
    where id=p_listing_id and status='pending' and (not p_approve or category<>'Giáo trình gốc' or copyright_original) returning * into strict result;
    return result;
end $$;
create function private.set_season(p_multiplier numeric) returns numeric language plpgsql security definer set search_path='' as $$
begin
    if not private.is_admin() then raise exception 'Cần quyền quản trị.'; end if;
    update public.pricing_settings set multiplier=p_multiplier; return p_multiplier;
end $$;


create function private.quote_listing(p_listing_id uuid,p_weeks integer) returns integer
language plpgsql stable security definer set search_path='' as $$
declare
    item public.listings; condition_factor numeric; equivalent numeric; market numeric; requests integer;
    supply integer; season numeric; base4 numeric; adjustment numeric;
begin
    if p_weeks is null or p_weeks not between 1 and 16 then raise exception 'Kỳ thuê từ 1 đến 16 tuần.'; end if;
    select * into strict item from public.listings
    where id=p_listing_id and (status='approved' or owner_id=auth.uid() or private.is_admin());
    condition_factor := case when item.condition_percent>=98 then 1 when item.condition_percent>=85 then .9 else .8 end;
    equivalent := 1 + least(3,p_weeks-1)*.8 + greatest(0,p_weeks-4)*.6;
    select count(*) into requests from public.orders o join public.listings l on l.id=o.listing_id
        where l.university=item.university and l.category=item.category and o.created_at>=now()-interval '7 days' and o.status<>'cancelled';
    select count(*) into supply from public.listings l where l.university=item.university and l.category=item.category and l.status='approved'
        and not exists (select from public.orders o where o.listing_id=l.id and current_date>=o.start_date and current_date<o.end_date
        and (o.status in ('paid','active','return_pending','disputed') or (o.status='pending_payment' and o.expires_at>now())));
    market := case when requests=0 then 1 when requests>1.5*supply then 1.15 when requests<.5*supply then .85 else 1 end;
    select multiplier into season from public.pricing_settings;
    base4 := least(item.retail_price*.25,greatest(15000,round(item.retail_price*.07*3.4*condition_factor,-3)));
    adjustment := least(1.15,greatest(.85,item.price_four_weeks / base4));
    return least(floor(item.retail_price*.25),greatest(15000,round(item.retail_price*.07*equivalent*condition_factor*
        least(1.3,greatest(.8,market*season))*adjustment,-3)))::integer;
end $$;

create function private.create_order(p_listing_id uuid,p_start_date date,p_weeks integer,p_pickup_point text,p_pickup_slot text,p_protection_type text,p_request_id uuid)
returns public.orders language plpgsql security definer set search_path='' as $$
declare item public.listings; result public.orders; fee integer;
begin
    if not private.is_verified() then raise exception 'Vui lòng xác minh thẻ sinh viên để đặt thuê.'; end if;
    perform pg_advisory_xact_lock(hashtextextended(auth.uid()::text||p_request_id::text,0));
    select * into result from public.orders where renter_id=auth.uid() and request_id=p_request_id;
    if found then
        if (result.listing_id,result.start_date,result.weeks,result.pickup_point,result.pickup_slot,result.protection_type)
            is distinct from (p_listing_id,p_start_date,p_weeks,p_pickup_point,p_pickup_slot,p_protection_type) then
            raise exception 'Mã yêu cầu đã gắn với cấu hình đơn khác.';
        end if;
        return result;
    end if;
    if p_start_date<(now() at time zone 'Asia/Ho_Chi_Minh')::date then raise exception 'Ngày bắt đầu đã qua.'; end if;
    select * into strict item from public.listings where id=p_listing_id and status='approved';
    if item.owner_id=auth.uid() then raise exception 'Bạn đang sở hữu thiết bị này.'; end if;
    if p_protection_type='insurance_5k' and not item.insurance_enabled then raise exception 'Thiết bị yêu cầu đặt cọc.'; end if;
    if exists(select 1 from public.orders where listing_id=item.id and start_date<p_start_date+7*p_weeks and end_date>p_start_date
        and (status in ('paid','active','return_pending','disputed') or (status='pending_payment' and expires_at>now()))) then
        raise exception 'Thiết bị đã được đặt trong kỳ thuê này.';
    end if;
    fee := private.quote_listing(p_listing_id,p_weeks);
    insert into public.orders(request_id,renter_id,owner_id,listing_id,start_date,end_date,weeks,pickup_point,pickup_slot,
        protection_type,rental_fee,protection_amount,asset_value)
    values(p_request_id,auth.uid(),item.owner_id,item.id,p_start_date,p_start_date+7*p_weeks,p_weeks,p_pickup_point,p_pickup_slot,
        p_protection_type,fee,case when p_protection_type='insurance_5k' then 5000 else item.deposit_amount end,item.retail_price)
    returning * into result;
    return result;
end $$;
create function private.settle_order(o public.orders, outcome text) returns void language plpgsql set search_path='' as $$
begin
    insert into public.wallet_entries(order_id,user_id,kind,amount)
        values(o.id,o.owner_id,'escrow_release',o.rental_fee-o.platform_fee);
    if o.protection_type='escrow_deposit' then
        insert into public.wallet_entries(order_id,user_id,kind,amount) values(o.id,
            case when outcome='compensate' then o.owner_id else o.renter_id end,
            case when outcome='compensate' then 'deposit_compensation' else 'deposit_refund' end,o.protection_amount);
    elsif outcome='compensate' then
        insert into public.wallet_entries(order_id,user_id,kind,amount) values(o.id,o.owner_id,'insurance_compensation',o.asset_value);
    end if;
end $$;
create function private.advance_order(p_order_id uuid,p_action text,p_note text default '',p_evidence_path text default '')
returns public.orders language plpgsql security definer set search_path='' as $$
declare o public.orders; target text;
begin
    select * into strict o from public.orders where id=p_order_id and auth.uid() in (renter_id,owner_id) for update;
    if o.status in ('pending_owner','pending_payment') and o.expires_at<=clock_timestamp() then
        update public.orders set status='cancelled' where id=o.id returning * into o; return o;
    end if;
    if p_action='approve' and o.status='pending_owner' and auth.uid()=o.owner_id then
        -- All approvals for one physical asset serialize on this row.
        perform 1 from public.listings where id=o.listing_id for update;
        if exists (select 1 from public.orders where listing_id=o.listing_id and id<>o.id
            and start_date<o.end_date and end_date>o.start_date
            and (status in ('paid','active','return_pending','disputed') or (status='pending_payment' and expires_at>clock_timestamp()))) then
            raise exception 'Lịch đã được giữ bởi đơn khác.';
        end if;
        target := 'pending_payment';
    elsif (p_action='reject' and auth.uid()=o.owner_id and o.status='pending_owner')
        or (p_action='cancel' and auth.uid()=o.renter_id and o.status in ('pending_owner','pending_payment')) then target:='cancelled';
    elsif p_action='pickup' and auth.uid()=o.renter_id and o.status='paid' then target:='active';
    elsif p_action='return' and auth.uid()=o.renter_id and o.status='active' then target:='return_pending';
    elsif p_action='complete' and auth.uid()=o.owner_id and o.status='return_pending' then
        perform private.settle_order(o,'refund'); target:='completed';
    elsif p_action='dispute' and o.status in ('paid','active','return_pending') then
        insert into public.disputes(order_id,opened_by,reason,evidence_path) values(o.id,auth.uid(),p_note,p_evidence_path);
        target:='disputed';
    else raise exception 'Thao tác không phù hợp với trạng thái đơn hoặc vai trò tài khoản.'; end if;
    if coalesce(p_evidence_path,'')<>'' then perform private.require_proof('evidence',p_evidence_path); end if;
    update public.orders set status=target,
        expires_at=case when target='pending_payment' then clock_timestamp()+interval '15 minutes' else expires_at end,
        handover_path=case when p_action='pickup' then p_evidence_path else handover_path end,
        handover_note=case when p_action='pickup' then p_note else handover_note end,
        return_path=case when p_action='return' then p_evidence_path else return_path end,
        return_note=case when p_action='return' then p_note else return_note end
        where id=o.id returning * into o;
    return o;
end $$;
create function private.refresh_orders() returns integer language plpgsql security definer set search_path='' as $$
declare changed integer;
begin
    update public.orders set status='cancelled' where auth.uid() in (renter_id,owner_id) and status in ('pending_owner','pending_payment')
        and expires_at<=clock_timestamp();
    get diagnostics changed=row_count; return changed;
end $$;
create function private.resolve_dispute(p_order_id uuid,p_outcome text) returns public.disputes language plpgsql security definer set search_path='' as $$
declare o public.orders; result public.disputes;
begin
    if not private.is_admin() or p_outcome not in ('refund','compensate') then raise exception 'Quyết định không hợp lệ.'; end if;
    select * into strict o from public.orders where id=p_order_id and status='disputed' for update;
    update public.disputes set status=p_outcome,resolved_by=auth.uid() where order_id=o.id and status='open' returning * into strict result;
    perform private.settle_order(o,p_outcome);
    update public.orders set status='completed' where id=o.id;
    return result;
end $$;
create function private.confirm_payment(p_payment_code bigint,p_amount integer,p_provider_ref text) returns public.orders language plpgsql security definer set search_path='' as $$
declare o public.orders;
begin
    select * into strict o from public.orders where payment_code=p_payment_code for update;
    if p_amount is distinct from o.total_amount or nullif(trim(p_provider_ref),'') is null then raise exception 'Số tiền hoặc mã giao dịch không hợp lệ.'; end if;
    if o.provider_ref=p_provider_ref then return o; end if;
    if o.status<>'pending_payment' or o.expires_at<=clock_timestamp() then raise exception 'Đơn không ở kỳ chờ thanh toán. Cần đối soát giao dịch.'; end if;
    update public.orders set provider_ref=p_provider_ref,paid_at=clock_timestamp(),status='paid' where id=o.id returning * into o;
    return o;
end $$;
create function private.settle_transfer(p_secret text,p_payment_code bigint,p_amount integer,p_provider_ref text)
returns public.orders language plpgsql security definer set search_path='' as $$
begin
    if p_secret is null or length(p_secret)<32 or not exists(select from private.settings
        where key='transfer_secret_sha256' and value=encode(sha256(convert_to(p_secret,'UTF8')),'hex')) then
        raise exception 'Không có quyền đối soát.' using errcode='42501';
    end if;
    return private.confirm_payment(p_payment_code,p_amount,p_provider_ref);
end $$;
create function private.request_withdrawal(p_amount integer,p_destination text,p_request_id uuid) returns public.withdrawals
language plpgsql security definer set search_path='' as $$
declare w public.withdrawals;
begin
    perform 1 from public.profiles where id=auth.uid() and verified for update;
    if not found then raise exception 'Cần xác minh tài khoản.'; end if;
    select * into w from public.withdrawals where user_id=auth.uid() and request_id=p_request_id;
    if found then
        if (w.amount,w.destination) is distinct from (p_amount,p_destination) then raise exception 'Mã yêu cầu rút tiền đã dùng.'; end if;
        return w;
    end if;
    if p_amount<=0 or p_amount>(select coalesce(sum(amount),0) from public.wallet_entries where user_id=auth.uid()) then
        raise exception 'Số dư khả dụng không đủ.';
    end if;
    insert into public.withdrawals(user_id,request_id,amount,destination) values(auth.uid(),p_request_id,p_amount,p_destination) returning * into w;
    insert into public.wallet_entries(user_id,withdrawal_id,kind,amount) values(auth.uid(),w.id,'withdrawal',-p_amount);
    return w;
end $$;
create function private.moderate_withdrawal(p_id uuid,p_approve boolean,p_note text default '') returns public.withdrawals
language plpgsql security definer set search_path='' as $$
declare w public.withdrawals;
begin
    if not private.is_admin() then raise exception 'Cần quyền quản trị.'; end if;
    update public.withdrawals set status=case when p_approve then 'approved' else 'rejected' end,
        note=p_note,reviewed_by=auth.uid() where id=p_id and status='pending' returning * into strict w;
    if not p_approve then insert into public.wallet_entries(user_id,withdrawal_id,kind,amount)
        values(w.user_id,w.id,'withdrawal_reversal',w.amount); end if;
    return w;
end $$;
create function private.submit_review(p_order_id uuid,p_rating integer,p_comment text) returns public.reviews language plpgsql security definer set search_path='' as $$
declare o public.orders; result public.reviews;
begin
    select * into strict o from public.orders where id=p_order_id and renter_id=auth.uid() and status='completed';
    insert into public.reviews(order_id,listing_id,author_id,rating,comment) values(o.id,o.listing_id,auth.uid(),p_rating,trim(p_comment))
        returning * into result;
    return result;
end $$;


alter table public.orders add column completed_at timestamptz;
create function private.stamp_completion() returns trigger language plpgsql set search_path='' as $$
begin
    if new.status='completed' and old.status<>'completed' then new.completed_at=clock_timestamp(); end if;
    return new;
end $$;
create trigger stamp_completion before update of status on public.orders for each row execute function private.stamp_completion();

create function private.valid_listing_images(items text[]) returns boolean language plpgsql stable security definer set search_path='' as $$
declare
    prefix text:=rtrim(split_part(auth.jwt()->>'iss','/auth/v1',1),'/')||'/storage/v1/object/public/listings/';
    url text;
begin
    if prefix is null or auth.uid() is null or cardinality(items)<>(select count(distinct i) from unnest(items) i) then return false; end if;
    foreach url in array items loop
        if not starts_with(url,prefix||auth.uid()::text||'/') or not exists(select from storage.objects
            where bucket_id='listings' and name=substr(url,length(prefix)+1)) then return false; end if;
    end loop;
    return true;
end $$;

-- All exposed tables have explicit grants and policies; the only public profile data is a separate projection.
do $$
declare t text;
begin
    foreach t in array array['profiles','public_profiles','verifications','listings','orders','disputes','reviews','favorites',
        'withdrawals','wallet_entries','order_messages','pricing_settings'] loop
        execute format('alter table public.%I enable row level security',t);
        execute format('revoke all on table public.%I from public, anon, authenticated',t);
        execute format('grant all on table public.%I to service_role',t);
        execute format('grant select on table public.%I to authenticated',t);
    end loop;
end $$;
grant select on public.public_profiles,public.listings,public.reviews,public.pricing_settings to anon;
grant update(display_name,faculty,default_campus,preferred_pickup_points,refund_account) on public.profiles to authenticated;
grant insert(title,course_code,course_name,category,university,pickup_zone,pickup_detail,price_week,price_four_weeks,
    retail_price,condition_percent,accessories,insurance_enabled,deposit_amount,images,copyright_original) on public.listings to authenticated;
grant insert,delete on public.favorites to authenticated;
grant insert(order_id,author_id,body) on public.order_messages to authenticated;
create policy profiles_read on public.profiles for select to authenticated using(id=(select auth.uid()) or (select private.is_admin()));
create policy profile_preferences on public.profiles for update to authenticated using(id=(select auth.uid())) with check(id=(select auth.uid()));
create policy public_names on public.public_profiles for select to anon,authenticated using(true);
create policy price_read on public.pricing_settings for select to anon,authenticated using(true);
create policy listing_read on public.listings for select to anon,authenticated using(
    status='approved' or owner_id=(select auth.uid()) or (select private.is_admin())
);
create policy listing_create on public.listings for insert to authenticated with check(
    owner_id=(select auth.uid()) and (select private.is_verified()) and status='pending' and private.valid_listing_images(images)
);
create policy verification_read on public.verifications for select to authenticated using(user_id=(select auth.uid()) or (select private.is_admin()));
create policy order_read on public.orders for select to authenticated using((select auth.uid()) in (renter_id,owner_id) or (select private.is_admin()));
create policy dispute_read on public.disputes for select to authenticated using((select private.is_admin()) or
    exists(select from public.orders o where o.id=order_id and (select auth.uid()) in (o.renter_id,o.owner_id)));
create policy reviews_read on public.reviews for select to anon,authenticated using(exists(select from public.listings l where l.id=listing_id and l.status='approved'));
create policy favorites_read on public.favorites for select to authenticated using(user_id=(select auth.uid()));
create policy favorites_add on public.favorites for insert to authenticated with check(user_id=(select auth.uid()) and
    exists(select from public.listings l where l.id=listing_id and l.status='approved'));
create policy favorites_remove on public.favorites for delete to authenticated using(user_id=(select auth.uid()));
create policy withdrawals_read on public.withdrawals for select to authenticated using(user_id=(select auth.uid()) or (select private.is_admin()));
create policy wallet_read on public.wallet_entries for select to authenticated using(user_id=(select auth.uid()) or (select private.is_admin()));
create policy messages_read on public.order_messages for select to authenticated using(exists(
    select from public.orders o where o.id=order_id and o.paid_at is not null
    and ((select auth.uid()) in(o.renter_id,o.owner_id) or (o.status='disputed' and (select private.is_admin())))));
create policy messages_send on public.order_messages for insert to authenticated with check(author_id=(select auth.uid()) and exists(
    select from public.orders o where o.id=order_id and o.paid_at is not null and (select auth.uid()) in(o.renter_id,o.owner_id)));
create policy rental_read_shared_evidence on storage.objects for select to authenticated using(bucket_id='evidence' and exists(
    select from public.orders o left join public.disputes d on d.order_id=o.id
    where (select auth.uid()) in (o.renter_id,o.owner_id) and name in(o.handover_path,o.return_path,d.evidence_path)
));

-- Generate invoker-only PostgREST entry points with matching named arguments and defaults.
-- Each private implementation checks the actor, or in the settlement path the server-only secret.
revoke all on all functions in schema private from public,anon,authenticated,service_role;
revoke all on all tables in schema private from public,anon,authenticated,service_role;
grant execute on function private.is_admin() to anon,authenticated;
grant execute on function private.is_verified(),private.valid_listing_images(text[]) to authenticated;
do $$
declare f record; signature text; access_roles text;
begin
    for f in select p.*, pg_get_function_arguments(p.oid) as args, pg_get_function_result(p.oid) as result,
            pg_get_function_identity_arguments(p.oid) as identity_args
        from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='private' and p.proname in (
        'submit_verification','moderate_verification','moderate_listing','set_season','quote_listing','create_order','advance_order',
        'refresh_orders','resolve_dispute','confirm_payment','settle_transfer','request_withdrawal','moderate_withdrawal','submit_review')
    loop
        signature:=format('%I(%s)',f.proname,f.identity_args);
        access_roles:=case when f.proname='confirm_payment' then 'service_role'
            when f.proname in ('quote_listing','settle_transfer') then 'anon,authenticated,service_role' else 'authenticated' end;
        execute format('create function public.%I(%s) returns %s language sql security invoker set search_path='''' as %L',
            f.proname,f.args,f.result,format('select private.%I(%s)',f.proname,array_to_string(f.proargnames,',')));
        execute 'revoke all on function public.'||signature||' from public,anon,authenticated,service_role';
        execute 'grant execute on function public.'||signature||',private.'||signature||' to '||access_roles;
    end loop;
end $$;
notify pgrst,'reload schema';
