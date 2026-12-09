# Bàn giao dự án Thuê nhanh — CO3027

Cập nhật ngày **09/12/2026**. Đây là điểm tiếp tục cho người kiểm tra dự án. Dự án là sàn C2C cho sinh viên ĐHQG-HCM thuê thiết bị và giáo trình, với phạm vi demo môn Thương mại điện tử.

## 1. Tổng quát

**Bản BTL đã có frontend, backend và schema chạy trên Supabase.** Đã kiểm thử qua API với dữ liệu thực trên Supabase, từ đăng tin, duyệt đơn, ghi nhận thanh toán mô phỏng, giao nhận đến hoàn cọc và ghi có cho chủ đồ. Google OAuth và payOS VietQR đã có mã tích hợp. Bản BTL hiện dùng email/mật khẩu và chạy đối soát mô phỏng, theo lựa chọn của người làm dự án khi chưa có thông tin nhà cung cấp.

**Ba phần cần tiếp tục trước khi chốt bài** là chạy trọn luồng qua trình duyệt ở desktop và mobile, cập nhật README frontend theo mã hiện tại, và tạo file hỏi đáp thuyết trình theo `Luu_y.docx`. Phần kiểm tra giao dịch qua payOS và đăng nhập Google cần tài khoản nhà cung cấp khi nhóm có thông tin cấu hình.

## 2. Diễn giải chi tiết

### 2.1. Mở đúng workspace

- Thư mục đang chứa phần thực hiện là `D:\Minh Hieu - Hoc ki 261\TMĐT\Project Demo`.
- Git hiện ở commit `481506e` của kho `ngyn-bao/thue-nhanh-hcmut`. Git status đang báo các thư mục triển khai là **untracked** và nhiều file ở cấu trúc gốc cũ là **deleted**, gồm cả `node_modules` từng được theo dõi. Những thay đổi này hiện nằm trong working tree. Clone riêng kho GitHub sẽ chỉ lấy bản cũ.
- Mở trực tiếp workspace đó trong Antigravity. Nếu bàn giao bằng ZIP hoặc commit, đưa vào bốn thư mục mã nguồn, lockfile, migration, ảnh và tài liệu. Dùng `.env.example` khi chia sẻ. Trước khi stage, đọc danh sách thay đổi để phân biệt việc chuyển nguyên mẫu vào `Frontend/` với thay đổi nghiệp vụ.

### 2.2. Đã thực hiện theo từng phần

| Phần | Mã và trạng thái |
| --- | --- |
| **Frontend** | React, TypeScript, Vite. Có trang chủ Product-Led, logo Thuê nhanh, chợ tìm theo từ khóa/mã môn và lọc trường/danh mục/điểm hẹn, chi tiết thiết bị, báo giá theo kỳ, đặt thuê, đăng tin kèm ảnh, yêu thích, đăng nhập, hồ sơ e-KYC, đơn và số dư, admin riêng. Trang tài khoản có thao tác theo trạng thái, ảnh chứng cứ, chat sau thanh toán, đánh giá và yêu cầu rút. Dữ liệu được tải qua API và Supabase Auth. `src/data/mockData.ts` còn từ nguyên mẫu và mã hiện tại không import file này. [Router](Frontend/src/App.tsx) · [API client](Frontend/src/api.ts) · [OrderCard](Frontend/src/components/OrderCard.tsx). |
| **Ảnh danh mục** | Đã lưu sáu ảnh minh họa WebP vào `Frontend/public/images/` vì URL ảnh nguyên mẫu trả 403. Ảnh tạo bằng ImageGen theo yêu cầu bộ ảnh sản phẩm đồng nhất cho Arduino, blouse, giáo trình, đồng hồ đo, máy tính và hộp đựng. Các ảnh là minh họa của dữ liệu demo. |
| **Backend** | Node.js 22+ và Express. Có API danh mục và báo giá, hồ sơ, đơn và hành động, tin nhắn, yêu thích, đánh giá, yêu cầu rút, quản trị và webhook. Route có phân quyền xác thực JWT. Truy cập nghiệp vụ dùng JWT người gọi để RLS tiếp tục kiểm soát từng dòng. Có `/api/health`, `/robots.txt`, `/sitemap.xml` và proxy Vite cho hai route SEO. [README](Backend/README.md) · [Route chính](Backend/src/server.mjs) · [Nghiệp vụ](Backend/src/market.mjs) · [Admin API](Backend/src/admin.mjs). |
| **Database** | Supabase Postgres 17, Auth và Storage. Ba migration đã áp trên project BTL kết nối và tên phiên bản trong repo khớp lịch sử remote. Có 12 bảng public với RLS, bộ hàm RPC, khóa chống trùng lịch, giới hạn truy cập ảnh, sổ giao dịch và dữ liệu mẫu. Có năm tin demo được duyệt trong danh mục, bốn tài khoản thử và các bản ghi thử nghiệm. Các tin được tạo bởi kiểm thử API đã được ẩn khỏi danh mục demo. [README](Database/README.md) · [Migration](Database/supabase/migrations/) · [Seed](Database/supabase/seed.sql). |
| **Đăng nhập bên thứ ba** | Supabase Auth dùng PKCE. Luồng email/mật khẩu đã chạy với tài khoản demo. Giao diện và lời gọi Google OAuth đã có, công tắc `VITE_GOOGLE_OAUTH_ENABLED` mặc định tắt. Supabase provider Google chưa được bật trong lần kiểm tra trước. Đăng nhập và duyệt tư cách sinh viên là hai bước riêng. [README tích hợp](API%20from%20the%20third/README.md#đăng-nhập-google). |
| **Thanh toán bên thứ ba** | Adapter dùng SDK payOS để tạo hoặc lấy lại phiên VietQR, sinh ảnh QR từ dữ liệu phiên, và kiểm chữ ký webhook. Số tiền, mã đơn và hạn được lấy từ database. Backend đưa mã, số tiền và tham chiếu đã xác thực vào RPC đối soát. Callback lặp được xử lý idempotent. `PAYMENT_MODE=demo` đang hoạt động qua CLI. Cần bộ khóa merchant để kiểm tra kết nối payOS thực. [Mã tích hợp](API%20from%20the%20third/payments.mjs) · [README thanh toán](API%20from%20the%20third/README.md#thanh-toán-vietqr-qua-payos). |

### 2.3. Quy tắc nghiệp vụ quan trọng

1. Người dùng đăng nhập, có email trường được xác nhận, nộp MSSV và ảnh thẻ. Admin duyệt hồ sơ trước khi tài khoản được đăng tin hoặc đặt thuê. Ảnh thẻ lưu trong bucket riêng, với quyền cho người nộp và admin.
2. Chủ đồ đăng tin với 2–4 ảnh. Tin chờ duyệt trước khi lên chợ. Quy trình duyệt có kiểm soát giáo trình gốc và ảnh sản phẩm.
3. Người thuê chọn kỳ, điểm hẹn, giờ hẹn và gói bảo vệ hoặc cọc. Giá chốt do PostgreSQL tính theo số tuần, tình trạng, mùa, cung cầu và trần 25% giá mua mới. Giá dùng cho giao dịch đã lưu trong đơn. Gói 5.000đ chỉ áp dụng nếu món đủ điều kiện và giá mua mới dưới 300.000đ.
4. Đơn đi qua `pending_owner → pending_payment → paid → active → return_pending → completed`. Chủ đồ duyệt trước khi mở phiên thanh toán. Đơn có thể hết hạn, bị từ chối hoặc hủy trước khi đã ghi nhận tiền. Sau khi thanh toán, hai bên có thể nhắn tin trong đơn. Người thuê xác nhận nhận và báo trả đồ. Chủ đồ xác nhận trả để quyết toán.
5. Nếu tranh chấp, đơn giữ số tiền liên quan đến khi admin đối chiếu và quyết định. Sổ giao dịch ghi hoàn cọc, phần chủ đồ nhận, bồi hoàn nếu có, số dư dành cho yêu cầu rút và hoàn lại khi từ chối. Số dư và quyết toán ở bản BTL là **mô phỏng nội bộ**.

Mức hoa hồng chốt là **12,5%**, theo các chương sau của báo cáo. Khi Arduino 220.000đ có giá thuê 4 tuần 47.000đ, gói bảo vệ 5.000đ cho tổng 52.000đ. Nếu dùng mức cọc 220.000đ của tin demo, tổng là 267.000đ và cọc được ghi hoàn lại khi trả nguyên vẹn. Phí sàn trên tiền thuê là 5.875đ và phần chủ đồ nhận là 41.125đ. Công thức này dùng để thuyết trình. Màn hình lấy báo giá hiện hành nên có thể hiển thị giá khác khi hệ số thay đổi.

### 2.4. Cấu hình và chạy lại

Trên máy đang bàn giao có `Frontend/.env`, `Backend/.env` và `Backend/.env.demo`. `.env.demo` chứa bốn bộ thông tin thử cho **người thuê**, **chủ đồ**, **quản trị viên** và **sinh viên chưa được duyệt**. Giữ file này trên máy dùng demo. Không đưa nội dung bí mật vào chat, ZIP chia sẻ, screenshot hoặc Git. `git check-ignore` đã xác nhận ba file đều được bỏ qua.

Nếu chuyển máy, dùng `Backend/.env.example` và `Frontend/.env.example`. Frontend dùng URL và **publishable key** của Supabase. Backend dùng URL, publishable key và chuỗi bí mật đối soát chỉ phía máy chủ. Hash SHA-256 của chuỗi đối soát được cấu hình trong `private.settings`. Nếu tạo project Supabase mới, triển khai migration đúng thứ tự, tạo tài khoản theo vai trò rồi chạy seed theo hướng dẫn. Project đã cấu hình sẵn có schema và dữ liệu mẫu.

Từ thư mục gốc, chuẩn bị Node.js 22 trở lên và cài dependencies nếu cần:

```powershell
npm.cmd ci --prefix '.\API from the third'
npm.cmd ci --prefix '.\Backend'
npm.cmd ci --prefix '.\Frontend'
```

Giữ hai terminal tại thư mục gốc để chạy:

```powershell
# Terminal 1
npm.cmd run start --prefix '.\Backend'

# Terminal 2
npm.cmd run dev --prefix '.\Frontend' -- --host localhost --strictPort
```

Mở `http://localhost:5173` và kiểm tra `http://localhost:4000/api/health`. Dùng đúng origin đã cấu hình. Nếu cổng đã được chiếm, kiểm tra tiến trình và health trước khi khởi động thêm một bản.

Để demo thanh toán, dùng hai phiên trình duyệt riêng cho người thuê và chủ đồ. Tài khoản thuê gửi đơn, chủ đồ duyệt, người thuê mở trang đơn và lấy mã cùng số tiền VND. Chạy lệnh sau ở terminal thứ ba, rồi kiểm tra đơn chuyển sang **Chờ nhận đồ**:

```powershell
Set-Location '.\Backend'
npm.cmd run demo:pay -- <ma-thanh-toan> <so-tien-VND>
```

### 2.5. Bằng chứng kiểm thử

| Kiểm tra | Kết quả đã quan sát |
| --- | --- |
| **Frontend** | `npm run build` đã qua trong lần triển khai trước. Kiểm tra lại TypeScript với `tsc --noEmit -p tsconfig.json` tại thời điểm bàn giao đã qua. Chromium đã tải chợ từ backend local và đọc được danh mục Supabase. Kịch bản chạy tiếp qua 390 px và admin dừng ở bộ chọn kiểm thử vì tiêu đề thẻ có nối mã môn. Cần chạy lại phần UI với selector phù hợp để có kết quả hoàn chỉnh. |
| **Backend + Supabase** | **2/2 pass** trên project cloud sau khi sửa assertion để chấp nhận giá theo cung cầu. Bài một xác nhận đăng tin và duyệt, phân quyền, chặn trùng lịch, sai số tiền, đối soát lặp, chat hậu thanh toán, giao nhận, hoàn cọc, đánh giá và hoàn số dư khi bác yêu cầu rút. Bài hai xác nhận gửi e-KYC và quyền truy cập ảnh thẻ. [Test](Backend/test/flows.test.mjs). |
| **Database** | `rental_flow.sql` đã qua trên PostgreSQL 17 thử nghiệm. Có kiểm tra quyền, cạnh tranh lịch, đối soát, hoàn cọc, mức chủ đồ thực nhận và từ chối rút quá số dư. Supabase Advisors tại lần kiểm tra có một cảnh báo cấu hình Auth về phòng mật khẩu rò rỉ và bảy thông tin FK chưa có index. [SQL test](Database/tests/rental_flow.sql) · [Chi tiết Advisors](Database/README.md#thiết-lập-và-kiểm-thử). |
| **payOS adapter** | **6/6 pass** khi chạy lại lúc bàn giao, với mẫu ký webhook và phản hồi HTTP giả lập qua SDK. Đã kiểm tra webhook, khóa thời hạn, mã đơn, QR và mở lại phiên. Đây là kiểm thử adapter. Kịch bản gọi payOS/Google chính thức chưa chạy vì thiếu khóa. [Test](API%20from%20the%20third/payments.test.mjs). |

`npm test` ở Backend thực hiện thao tác ghi trên project đã cấu hình. Dùng tài khoản và dữ liệu thử khi chạy lại, vì bài kiểm thử tạo tin và đơn mới. Nếu Windows chạy trong sandbox chặn mạng, chạy backend và kiểm thử từ terminal có quyền kết nối Supabase.

## 3. Trọng tâm và phần cần tiếp tục

1. **Chốt kiểm thử giao diện.** Chạy lại desktop 1.440 px và mobile 390 px. Kiểm tra tìm theo `EE2001`, ảnh tải được, báo giá, chuyển sang đăng nhập khi chưa có phiên, gửi yêu cầu, duyệt, mở thanh toán demo, nhận/trả, wallet và các tab quản trị. Thử một tài khoản thường vào `/admin` và xem ảnh e-KYC khi có/thiếu quyền. Mỗi vai trò nên có browser context riêng.
2. **Hoàn thiện đúng bộ tài liệu.** Đã có [Backend README](Backend/README.md), [Database README](Database/README.md) và [API README](API%20from%20the%20third/README.md) cho phần triển khai mới. [Frontend README](Frontend/README.md) còn nội dung của prototype, cần thay bằng màn hình, route và flow thật. Sau đó viết `Hoi-dap-thuyet-trinh.md` từ `Luu_y.docx`. Chốt link và mục cụ thể trong cả bốn README.
3. **Đọc tài liệu gốc khi chuẩn bị phần hỏi đáp.** Sáu chương và `Luu_y.docx` ở `C:\Users\ADMIN\Downloads`. Đề cương và slide ở `D:\Minh Hieu - Hoc ki 261\TMĐT\Slide`. Tách câu hỏi về mô hình C2C, nhu cầu khách hàng, USP và nhận diện, CTR/CPC/CPA và cách đo, kiến trúc/kiểm thử, bảo mật và thanh toán, ngân sách và khả năng sinh lời. Chú ý Chương 2 và 6 dùng giả định phễu khác nhau. Chương 5 phân biệt kịch bản đề xuất với bài test đã chạy. Dùng từ **gói bảo vệ** nhất quán.
4. **Kiểm tra tích hợp thật khi có thông tin nhà cung cấp.** Bật Google provider trong Supabase, cấu hình callback và redirect allow-list, bật công tắc Vite và thử bằng tài khoản hợp lệ. Với payOS, điền bộ khóa vào Backend, đặt `PAYMENT_MODE=payos` trên môi trường thử riêng, thêm callback HTTPS và thử thanh toán thành công, callback trùng và callback sai số tiền. Khi tiền đến trễ hoặc đơn đã hủy, cần quy trình đối soát ngân hàng. Hiện hoàn và rút tiền chỉ là bút toán BTL.
5. **Rà phù hợp với đề cương.** Tự động nhắc ngoài ứng dụng như Zalo OA, hạ tầng production, đo KPI/marketing với người dùng thật, UAT và kiểm thử tải là các hạng mục cần xác nhận phạm vi nếu định trình bày như tính năng triển khai. Chỉ báo cáo số đo đã thu được. Việc chốt Git và chuyển mã cho nhóm cần xử lý các file gốc đã chuyển vị trí trước.

## 4. Lỗi sai hay gặp

- **Mở nhầm bản cũ.** Clone GitHub ở commit `481506e` không chứa working tree đang bàn giao. Kiểm tra có đủ các thư mục `Frontend`, `Backend`, `Database` và `API from the third`.
- **Dùng sai vai trò hoặc dùng chung phiên đăng nhập.** Một phiên Supabase trên cùng origin sẽ bị thay thế khi đăng nhập người khác. Tách profile trình duyệt hoặc dùng browser context khác.
- **Cố chạy Google khi provider tắt.** Chọn đăng nhập email cho buổi demo hiện tại. Chỉ bật cờ Vite sau khi cấu hình OAuth rồi khởi động lại Vite.
- **Đọc mã demo và nhập giá ví dụ cố định.** Dùng đúng số tiền trên đơn hiện tại. Giá có thể đổi giữa các đơn theo cung cầu. Lệnh demo chỉ ghi nhận đơn đã duyệt và còn kỳ chờ thanh toán.
- **Đổi mật khẩu đối soát mỗi lần chạy.** Hash trong Supabase phải khớp với `PAYMENT_SETTLEMENT_SECRET` của Backend. Phần bí mật giữ ở máy chủ.
- **Hiểu nhầm trình duyệt quay lại là đã thanh toán.** Trạng thái `paid` đến từ đối soát phía máy chủ. Việc redirect chỉ dẫn người dùng về trang đơn.
- **Nhầm mô phỏng với vận hành thương mại.** Dữ liệu đơn, RLS và sổ giao dịch là thật trong Supabase. Tiền demo, giải ngân, hoàn tiền ngân hàng, cam kết bảo hiểm và kết quả KPI thực tế cần được diễn giải theo phạm vi BTL.

## 5. Kết luận

Điểm tiếp tục phù hợp là **mở workspace hiện tại, chạy lại luồng giao diện bằng tài khoản demo, rồi cập nhật Frontend README và viết phần hỏi đáp**. Có thể giữ mode demo để bảo vệ môn học. Khi có khóa Google và payOS, kiểm nghiệm riêng hai tích hợp trên môi trường thử trước khi trình bày kết quả kết nối thật.
