-- Serialize reservation approval and payment confirmation at the edge of the payment window.
create or replace function private.create_order(p_listing_id uuid,p_start_date date,p_weeks integer,p_pickup_point text,p_pickup_slot text,p_protection_type text,p_request_id uuid)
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
        raise exception 'Thiết bị đã được đặt trong kỳ thuê này.' using errcode='23P01';
    end if;
    fee := private.quote_listing(p_listing_id,p_weeks);
    insert into public.orders(request_id,renter_id,owner_id,listing_id,start_date,end_date,weeks,pickup_point,pickup_slot,
        protection_type,rental_fee,protection_amount,asset_value)
    values(p_request_id,auth.uid(),item.owner_id,item.id,p_start_date,p_start_date+7*p_weeks,p_weeks,p_pickup_point,p_pickup_slot,
        p_protection_type,fee,case when p_protection_type='insurance_5k' then 5000 else item.deposit_amount end,item.retail_price)
    returning * into result;
    return result;
end $$;

create or replace function private.advance_order(p_order_id uuid,p_action text,p_note text default '',p_evidence_path text default '')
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
            raise exception 'Lịch đã được giữ bởi đơn khác.' using errcode='23P01';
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

create or replace function private.confirm_payment(p_payment_code bigint,p_amount integer,p_provider_ref text) returns public.orders language plpgsql security definer set search_path='' as $$
declare o public.orders;
begin
    select * into strict o from public.orders where payment_code=p_payment_code for update;
    -- Approval and the signed callback contend on the same asset lock. Recheck the real clock after waiting.
    perform 1 from public.listings where id=o.listing_id for update;
    if p_amount is distinct from o.total_amount or nullif(trim(p_provider_ref),'') is null then raise exception 'Số tiền hoặc mã giao dịch không hợp lệ.'; end if;
    if o.provider_ref=p_provider_ref then return o; end if;
    if o.status<>'pending_payment' or o.expires_at<=clock_timestamp() then raise exception 'Đơn không ở kỳ chờ thanh toán. Cần đối soát giao dịch.'; end if;
    update public.orders set provider_ref=p_provider_ref,paid_at=clock_timestamp(),status='paid' where id=o.id returning * into o;
    return o;
end $$;
