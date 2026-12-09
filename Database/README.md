# Database Thuê nhanh

## Tổng quát

Một đơn thuê đi qua ba sổ thông tin. `listings` mô tả thiết bị đang cho thuê. `orders` chốt kỳ thuê, giá và các bên ngay lúc người thuê gửi yêu cầu. `wallet_entries` ghi khoản được cộng hoặc trừ khi một nghiệp vụ tài chính đã hoàn tất. Supabase Auth định danh người thao tác và PostgreSQL kiểm tra quyền theo từng bản ghi. Ảnh nằm ở Supabase Storage.

Trong phần thuyết trình, chọn một kit Arduino giá mua mới 220.000 đồng. Theo đơn này từ trang chi tiết đến khoản 41.125 đồng ghi có cho chủ đồ. Có thể mở Table Editor cạnh giao diện để thấy chính xác thời điểm số tiền xuất hiện.

## Diễn giải chi tiết

### Mô hình dữ liệu

| Bảng | Một dòng biểu diễn gì? | Quan hệ hoặc quy tắc quan trọng |
| --- | --- | --- |
| `profiles` | Một tài khoản Auth, thông tin liên hệ riêng và tùy chọn | `id = auth.users.id`. Xác thực và quyền admin do quy trình có thẩm quyền cập nhật |
| `public_profiles` | Tên hiển thị, trường và huy hiệu | Trigger đồng bộ phần hồ sơ được công khai. Khách xem được tên người cho thuê |
| `verifications` | Lần nộp hồ sơ sinh viên mới nhất của một người | Lưu MSSV, đường dẫn ảnh thẻ và kết quả duyệt. Gửi lại hồ sơ bị từ chối sẽ trở về hàng đợi |
| `listings`, `pricing_settings` | Một thiết bị và hệ số mùa áp dụng cho sàn | Một chủ đồ có nhiều tin. Tin mới ở `pending`, admin có thể duyệt hoặc từ chối |
| `orders` | Yêu cầu thuê một thiết bị, bởi một sinh viên | Lưu ngày đầu và ngày kết thúc, tiền thuê, cọc/phí gói, tổng, phí sàn, mã thanh toán và trạng thái |
| `order_messages`, `disputes` | Tin trao đổi của hai bên và hồ sơ phân xử | Chat mở sau khi đã nhận xác nhận tiền. Hồ sơ tranh chấp gắn với đúng một đơn |
| `wallet_entries`, `withdrawals` | Bút toán ví và yêu cầu rút thử | Số dư khả dụng là tổng các bút toán có dấu. Một yêu cầu rút chờ duyệt đã dự giữ số tiền bằng một bút toán âm |
| `reviews`, `favorites` | Đánh giá và dấu lưu thiết bị | Mỗi đơn hoàn tất cho phép người thuê đánh giá một lần. Dấu lưu thuộc từng tài khoản |

`private.settings` chứa bản băm khóa đối soát của backend. Schema `private` không nằm trong danh sách schema mà Data API công bố. Khóa thu tiền, xác nhận thanh toán và số dư đều tách khỏi dữ liệu công khai của một tin đăng.

### Định giá và ví trung gian

Chương 2, Bảng 10–11 mô tả công thức giá theo thời hạn, tình trạng, mùa và cung cầu. Hàm `quote_listing` định giá kỳ 1–16 tuần. Tuần đầu tính 1, tuần 2–4 mỗi tuần tính 0,8, từ tuần 5 mỗi tuần tính 0,6. Giá cơ sở bằng 7% giá mua mới nhân số tuần quy đổi. Hệ số tình trạng là 1 khi độ mới từ 98%, 0,9 khi từ 85% đến dưới 98%, và 0,8 khi thấp hơn. Hệ số mùa nhân cung cầu được giới hạn trong khoảng 0,8–1,3. Tin có thể điều chỉnh quanh giá đề xuất trong biên 15%. Giá cuối làm tròn đến nghìn đồng, áp sàn 15.000 đồng và trần 25% giá mới.

Cung cầu dựa trên số yêu cầu hợp lệ bảy ngày qua và số tin đang trống cùng trường, cùng danh mục. Tỷ lệ dưới 0,5 cho hệ số 0,85, trên 1,5 cho 1,15, còn lại là 1. Khi chưa có yêu cầu nào, bản demo khởi đầu với hệ số 1. Thiết bị đăng lên phải có giá mua mới tối thiểu 60.000 đồng để sàn và trần có thể đồng thời thỏa mãn. Kiểm tra giá hiện hành bằng `quote_listing`; giá đã ghi vào một đơn giữ nguyên khi admin đổi mùa.

| Ví dụ Arduino, kỳ 4 tuần ở mùa thường | Số tiền |
| --- | ---: |
| Giá thuê, với 3,4 tuần quy đổi, hệ số tình trạng 0,9 và thị trường trung tính | 47.000 đ |
| Tổng phải thanh toán nếu dùng gói bảo vệ 5.000 đ cho món đủ điều kiện dưới 300.000 đ | 52.000 đ |
| Tổng phải thanh toán nếu chọn cọc 220.000 đ | 267.000 đ |
| Hoa hồng tính trên tiền thuê theo tỷ lệ 12,5% trong Chương 4, Bảng 4.15 | 5.875 đ |
| Tiền thuê chủ đồ thực nhận khi hoàn tất | 41.125 đ |
| Khoản ghi có cho người thuê khi hoàn 100% cọc | 220.000 đ |

Ví dụ này dùng tỷ lệ 12,5% đồng bộ với bảng tài chính. Chương 3 và PRD giao diện từng minh họa ở mức 12%, nên kết quả 41.360 đồng ở bản cũ khác số minh họa khi bảo vệ BTL. Ở mùa cao điểm, công thức chặn giá 4 tuần của kit ở 55.000 đồng.

### Vòng đời đơn thuê

1. `create_order` kiểm tra e-KYC, chủ sở hữu, kỳ thuê, gói bảo vệ và tạo `pending_owner`. Cặp `renter_id + request_id` cho phép gửi lại yêu cầu khi mạng gián đoạn. Giá do database tính.
2. Chủ đồ duyệt lịch. Database khóa bản ghi thiết bị, xét giao nhau theo khoảng ngày `[start_date, end_date)`, sau đó giữ lịch 15 phút ở `pending_payment`. Ngày trả của kỳ trước có thể trùng ngày nhận của kỳ sau. Yêu cầu chờ chủ đồ quá 24 giờ hoặc quá hạn trả tiền được dọn khi làm mới đơn. Phép duyệt lịch luôn kiểm tra thời điểm hết hạn.
3. Backend đối chiếu mã đơn, số tiền và tham chiếu rồi gọi hàm đối soát có thẩm quyền. PostgreSQL đặt `paid`, ghi thời điểm, cho hai bên chat. Lần gửi lại cùng giao dịch trả kết quả cũ. Giao dịch tới muộn sau khi hết hạn cần đối soát riêng. [Tích hợp thanh toán](../API%20from%20the%20third/README.md#thanh-toán-vietqr-qua-payos).
4. Người thuê xác nhận nhận đồ, chuyển `paid → active`; báo trả để chuyển sang `return_pending`. Chủ đồ xác nhận đủ phụ kiện, chuyển sang `completed`. Cùng một giao dịch SQL ghi tiền thực nhận và hoàn cọc nên hai thay đổi thành công cùng nhau.
5. Khi có bất đồng, một bên ghi lý do và có thể gửi minh chứng. Trạng thái `disputed` dừng tất toán cho đến khi quản trị viên phân xử. Quyết định hoàn cọc sẽ trả cọc cho người thuê. Quyết định bồi hoàn chuyển cọc cho chủ đồ hoặc ghi khoản bồi hoàn theo giá trị thiết bị nếu đã chọn gói bảo vệ. Ví ghi nhận kết quả xử lý trong BTL; nghiệp vụ chuyển khoản ngân hàng và quỹ bảo vệ vận hành thương mại cần quy trình đối soát riêng.
6. Người dùng yêu cầu rút một phần số dư khả dụng. Database khóa dòng tài khoản trước khi kiểm tra và trừ tiền. Quản trị viên đánh dấu xử lý; khi từ chối, hệ thống thêm bút toán hoàn nguyên dương. Bút toán gốc được giữ để truy vết.

### Phân quyền và lưu ảnh

Khách đọc danh mục đã duyệt, đánh giá công khai và hồ sơ rút gọn. Khi một sinh viên đăng nhập, PostgreSQL lấy định danh từ token bằng `auth.uid()`. Một đơn chỉ hiện với hai bên và quản trị viên. Sinh viên có thể sửa tên, khoa, khu vực, điểm nhận và tài khoản nhận hoàn tiền của mình. Ảnh thẻ sinh viên chỉ được truy cập bởi chủ hồ sơ hoặc quản trị viên; các bên trong đơn có thể xem chứng cứ được gắn đúng đơn đó. Đường dẫn ký của ảnh riêng được backend phát sau kiểm tra quyền. [Quyền truy cập theo dòng của Supabase](https://supabase.com/docs/guides/database/postgres/row-level-security) · [Chính sách lưu trữ ảnh](https://supabase.com/docs/guides/storage/security/access-control).

| Bucket | Đối tượng lưu | Kiểm tra chính |
| --- | --- | --- |
| `listings` | Ảnh thiết bị công khai | Người dùng đã duyệt e-KYC tải 2–4 ảnh khác nhau cho tin, PostgreSQL kiểm tra thực sự tồn tại trong thư mục của chủ đồ |
| `verification` | Ảnh minh chứng sinh viên riêng tư | Đường dẫn phải thuộc người đang gửi hồ sơ. Email trường thuộc danh sách hỗ trợ phải được Auth xác nhận |
| `evidence` | Ảnh bàn giao, trả và tranh chấp | Giới hạn JPEG, PNG, WebP tối đa 5 MiB mỗi ảnh như hai bucket trên. Người khác trong đơn chỉ xem ảnh đã liên kết |

Đối chiếu trên project demo ngày 09/12/2026, Security Advisor ghi một cảnh báo ở Supabase Auth do tùy chọn kiểm tra mật khẩu đã lộ còn tắt. Performance Advisor ghi bảy khóa ngoại thiếu chỉ mục bao phủ ở mức thông tin. Health Advisor trả về danh sách trống. Khi giảng viên hỏi về kiểm tra bảo mật, có thể trình diễn thêm phép thử hai tài khoản đọc cùng một đơn trong script bên dưới. [Giải thích cấu hình mật khẩu](https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection) · [Khuyến nghị chỉ mục khóa ngoại](https://supabase.com/docs/guides/database/database-linter?lint=0001_unindexed_foreign_keys).

### Thiết lập và kiểm thử

**Sử dụng project demo đã cấu hình.** Khởi động backend và frontend theo hai README. Trên Supabase Dashboard có thể mở Table Editor, chọn `orders` và `wallet_entries`, theo dõi một đơn mình vừa đặt. Các tài khoản demo có vai trò riêng. Trong ứng dụng, phiên người dùng vẫn phải tuân thủ RLS. [Khởi động API](../Backend/README.md#chạy-backend) · [Frontend](../Frontend/README.md).

**Tạo môi trường local mới.** Chạy Docker trước, mở PowerShell tại thư mục `Database`, rồi chạy lệnh dưới bằng Supabase CLI phiên bản hỗ trợ `config.jsonc`.

```powershell
npx supabase start
npx supabase status
```

Lần đầu khởi động sẽ áp migrations và cài hàm seed. Studio ở `http://127.0.0.1:54323`; URL local cho frontend và backend ở `http://127.0.0.1:54321`. Lấy publishable key từ `status`. Tạo các tài khoản demo riêng bằng Auth, sau đó ghi UUID đối chiếu trong Studio. Với project hosted mới, áp các file [migrations](supabase/migrations) theo thứ tự thời gian qua công cụ migration và chạy [seed.sql](supabase/seed.sql) trong SQL Editor. Một lần cài seed mới chỉ tạo hàm; gọi hàm bên dưới sẽ tạo năm tin mẫu, gọi lại giữ nguyên các tin đã tạo.

```sql
-- Thay các biến mẫu bằng UUID lấy từ Authentication > Users.
update public.profiles
set verified = true, university = 'ĐH Bách Khoa'
where id in ('<uuid-nguoi-thue>'::uuid, '<uuid-chu-do>'::uuid);

update public.profiles
set is_admin = true
where id = '<uuid-quan-tri>'::uuid;

select private.seed_catalog('<uuid-chu-do>'::uuid);
```

Các lệnh trên chuẩn bị tài khoản diễn tập trong một project dành cho BTL. Với người dùng đi theo quy trình bình thường, trình diễn nộp ảnh từ màn hình xác thực rồi duyệt bằng tài khoản quản trị. Lệnh sinh khóa bên dưới in ra hai giá trị để thiết lập backend **mới**. Dán `secret` vào `PAYMENT_SETTLEMENT_SECRET` trong `Backend/.env`. Dán riêng `sha256` vào câu SQL kế tiếp.

```powershell
node -e "const c=require('node:crypto'); const s=c.randomBytes(32).toString('hex'); console.log({secret:s,sha256:c.createHash('sha256').update(s).digest('hex')})"
```

```sql
insert into private.settings(key, value)
values ('transfer_secret_sha256', '<sha256-64-chu-so-hex>')
on conflict (key) do update set value = excluded.value;
```

**Chạy kiểm thử nghiệp vụ.** Từ thư mục `Database`, dùng tài khoản PostgreSQL của môi trường local dành cho test. Script tạo dữ liệu riêng trong một transaction và kết thúc bằng `ROLLBACK`. Nó kiểm tra người ngoài không đọc được đơn, giá 47.000 đồng, bảo vệ yêu cầu lặp, xung đột lịch, từ chối sai tiền, xác nhận nhiều lần, chat sau khi trả tiền, giới hạn số dư ví và trần mùa vụ. Nếu có vi phạm, `psql` dừng tại phép kiểm tra tương ứng. [Script kiểm thử](tests/rental_flow.sql).

```powershell
psql "postgresql://postgres:postgres@127.0.0.1:54322/postgres" -v ON_ERROR_STOP=1 -f tests/rental_flow.sql
```

## Trọng tâm và tóm tắt

Khi bảo vệ, mở cùng một mã đơn ở ba thời điểm. Trước khi duyệt chỉ có yêu cầu. Sau xác nhận thanh toán có `paid_at` và tham chiếu. Sau hai bên xác nhận trả có `completed_at` và các bút toán. Với đơn cọc ví dụ, người thuê nhận lại 220.000 đồng vào số dư ứng dụng và chủ đồ nhận 41.125 đồng. Đây là các số có thể kiểm tra bằng bản ghi thật trong buổi demo.

## Lỗi hay gặp

- **Đăng nhập được nhưng chưa thể cho thuê.** Xem `profiles.student_email_verified`, trạng thái hồ sơ trong `verifications` và `profiles.verified`. Google xác nhận danh tính, còn admin đối chiếu tư cách sinh viên.
- **Ảnh thẻ không mở qua URL công khai.** Bucket `verification` là riêng tư. Đăng nhập đúng người nộp hoặc admin, sau đó yêu cầu backend tạo URL ký còn hạn.
- **Đơn đầu kỳ có giá khác số trong ví dụ.** Đọc hệ số mùa, nhu cầu bảy ngày và điều kiện thiết bị tại thời điểm tạo đơn. Giá hiện tại có thể khác giá đã chốt trên đơn cũ.
- **Đã quét QR mà vẫn chờ thanh toán.** Đối chiếu mã, số tiền, trạng thái và hạn thanh toán; trong chế độ demo thực hiện xác nhận bằng công cụ phía máy chủ. [Chạy demo thanh toán](../API%20from%20the%20third/README.md#chạy-demo-và-kiểm-chứng).
- **Đã trả đồ nhưng ví chưa ghi tiền.** Kiểm tra chủ đồ đã xác nhận trả hay chưa, và liệu đơn đang ở trạng thái tranh chấp. Chỉ tất toán sau khi đạt điều kiện.

## Kết luận

Câu hỏi “ai được nhận bao nhiêu và vì sao?” có thể trả lời từ đơn thuê, số tiền đã chốt và các bút toán gắn với mã đơn. Khi giảng viên yêu cầu minh chứng, mở giao diện bằng hai tài khoản, thực hiện từng thao tác rồi đối chiếu các dòng mới ghi. [Backend và vòng đời đơn](../Backend/README.md#vòng-đời-đơn-thuê) · [Câu hỏi bảo vệ](../Hoi-dap-thuyet-trinh.md).

