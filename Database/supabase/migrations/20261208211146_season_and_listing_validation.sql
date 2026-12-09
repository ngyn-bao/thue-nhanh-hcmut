create or replace function private.set_season(p_multiplier numeric) returns numeric
language plpgsql security definer set search_path='' as $$
begin
    if not private.is_admin() then raise exception 'Cần quyền quản trị.'; end if;
    update public.pricing_settings set multiplier=p_multiplier where id=true;
    return p_multiplier;
end $$;

-- Recompute the bounds enforced by the listing form for clients calling PostgREST directly.
create function private.valid_base_price(retail integer, condition_percent integer, weeks integer, price integer)
returns boolean language sql immutable set search_path='' as $$
    with suggestion as (
        select least(floor(retail*.25), greatest(15000, round(retail*.07*
            case when weeks=4 then 3.4 else 1 end *
            case when condition_percent>=98 then 1 when condition_percent>=85 then .9 else .8 end,-3))) as base
    )
    select price between greatest(15000,round(.85*base)) and least(floor(retail*.25),round(1.15*base))
    from suggestion;
$$;
revoke all on function private.valid_base_price(integer,integer,integer,integer) from public,anon,authenticated;
grant execute on function private.valid_base_price(integer,integer,integer,integer) to authenticated,service_role;
alter table public.listings add constraint supported_listing_base_prices check(
    private.valid_base_price(retail_price,condition_percent,1,price_week)
    and private.valid_base_price(retail_price,condition_percent,4,price_four_weeks)
);

