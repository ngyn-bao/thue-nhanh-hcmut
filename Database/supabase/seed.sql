-- Install demo catalog helper. After creating the demo lender through Auth, run
-- select private.seed_catalog('<verified lender uuid>'); in the local/hosted SQL editor.
-- No public or authenticated user can execute this operator-only function.
create or replace function private.seed_catalog(p_owner_id uuid) returns integer
language plpgsql security invoker set search_path='' as $$
declare created integer;
begin
    if not exists(select from public.profiles where id=p_owner_id and verified) then
        raise exception 'Chọn UUID của một chủ đồ demo đã xác minh.';
    end if;
    insert into public.listings(id,owner_id,title,course_code,course_name,category,university,pickup_zone,pickup_detail,
        price_week,price_four_weeks,retail_price,condition_percent,accessories,insurance_enabled,deposit_amount,images,status)
    select item.id::uuid,p_owner_id,item.title,item.course_code,item.course_name,item.category,'ĐH Bách Khoa',item.area,item.location,
        greatest(15000,round(retail*.07*.9,-3))::int,
        least(floor(retail*.25),greatest(15000,round(retail*.07*3.4*.9,-3)))::int,
        retail,95,item.accessories,retail<300000,retail,
        array['/images/'||item.photo||'.webp','/images/placeholder.webp'],'approved'
    from (values
        ('d1a10000-0000-4000-8000-000000000001','Kit thực hành Arduino Uno R3','EE2001','Thực hành Vi điều khiển','Mạch điện & Kit','KTX Khu B','Sảnh BA4, KTX Khu B',220000,'Cáp USB, breadboard và dây cắm','arduino'),
        ('d1a10000-0000-4000-8000-000000000002','Áo blouse thực hành Hóa','CH1003','Thí nghiệm Hóa đại cương','Áo blouse','KTX Khu A','Sảnh tòa A1, KTX Khu A',150000,'Áo trắng cỡ M, đủ nút','blouse'),
        ('d1a10000-0000-4000-8000-000000000003','Giáo trình Giải tích 1 bản gốc','MT1003','Giải tích 1','Giáo trình gốc','Thư viện Trung tâm','Quầy tiếp nhận tầng trệt',120000,'Sách in nguyên cuốn, đủ trang','book'),
        ('d1a10000-0000-4000-8000-000000000004','Đồng hồ vạn năng số','EE1005','Mạch điện','Dụng cụ kỹ thuật','Cổng ĐH Bách Khoa','Cổng trường cơ sở Dĩ An',240000,'Hai que đo và pin','meter'),
        ('d1a10000-0000-4000-8000-000000000005','Máy tính Casio fx-580VN X','MT1005','Xác suất thống kê','Dụng cụ kỹ thuật','KTX Khu A','Sảnh tòa A2, KTX Khu A',750000,'Máy, nắp bảo vệ và pin','calculator')
    ) item(id,title,course_code,course_name,category,area,location,retail,accessories,photo)
    on conflict(id) do nothing;
    get diagnostics created=row_count;
    return created;
end $$;
revoke all on function private.seed_catalog(uuid) from public,anon,authenticated,service_role;

