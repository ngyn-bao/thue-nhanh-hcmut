# Backend Thuê nhanh

## Tổng quát

Backend là API Node.js và Express cho sàn thuê thiết bị học tập C2C trong ĐHQG-HCM. React gửi yêu cầu qua HTTP. Supabase Auth xác thực phiên, Supabase Postgres lưu dữ liệu, kiểm tra quyền và thực hiện các thay đổi nghiệp vụ trong giao dịch. Adapter payOS tạo phiên VietQR và xác minh webhook ở máy chủ.

## Diễn giải chi tiết

### Chạy backend

Yêu cầu Node.js 22 trở lên. Từ thư mục dự án, chạy lần lượt:

```powershell
Set-Location 'API from the third'
npm ci
Set-Location ../Backend
npm ci
npm run dev
```

Trên máy demo, `.env` đã trỏ đến Supabase và `http://localhost:5173`. Khi thiết lập máy khác, sao chép `.env.example` thành `.env`. Điền URL và publishable key của Supabase, đặt `FRONTEND_URL` đúng origin của React, sau đó cấu hình khóa đối soát theo mục thiết lập dữ liệu. `GET http://localhost:4000/api/health` trả về trạng thái và chế độ thanh toán. [Thiết lập database](../Database/README.md#thiết-lập-và-kiểm-thử).

Thông tin ba tài khoản của máy demo nằm trong `Backend/.env.demo`. Mở file đó tại máy, dùng cặp email và mật khẩu tương ứng với người thuê, chủ thiết bị và quản trị viên. Mỗi vai trò có dữ liệu và quyền riêng. Đơn mẫu có thể bắt đầu từ một kit Arduino có sẵn trong danh mục.

### Các nhóm API

| Đường dẫn | Trách nhiệm |
| --- | --- |
| `GET /api/catalog`, `GET /api/listings/:id/quote` | Đọc tin được duyệt và tính giá theo số tuần |
| `GET /api/account` | Hồ sơ cá nhân, đơn hai vai trò, tin đã đăng, yêu thích, số dư và sổ giao dịch |
| `POST /api/profile`, `POST /api/verification` | Lưu tùy chọn và gửi hồ sơ e-KYC |
| `POST /api/listings`, `POST /api/favorites/:id` | Đăng tin chờ kiểm duyệt và lưu tin |
| `POST /api/orders`, `POST /api/orders/:id/actions` | Tạo yêu cầu và chuyển trạng thái theo quyền |
| `GET /api/orders/:id/payment`, `POST /api/webhooks/payos` | Phiên thanh toán của người thuê và callback từ payOS |
| `POST /api/orders/:id/reviews`, `POST /api/withdrawals` | Đánh giá đơn đã hoàn thành và yêu cầu chi số dư BTL |
| `GET /api/admin`, `POST /api/admin/{moderation,disputes,withdrawals,settings}` | KPI từ dữ liệu, duyệt hồ sơ/tin, xử lý tranh chấp, xử lý yêu cầu rút, hệ số mùa |

### Vòng đời đơn thuê

```mermaid
stateDiagram-v2
    [*] --> ChoChuDoDuyet
    ChoChuDoDuyet --> ChoThanhToan: Chủ đồ duyệt
    ChoChuDoDuyet --> DaHuy: Từ chối hoặc khách hủy
    ChoThanhToan --> ChoNhanDo: Đã đối soát thanh toán
    ChoNhanDo --> DangThue: Người thuê xác nhận nhận đồ
    DangThue --> ChoXacNhanTra: Người thuê báo đã trả
    ChoXacNhanTra --> HoanTat: Chủ đồ xác nhận
    DangThue --> TranhChap: Gửi lý do và bằng chứng
    ChoXacNhanTra --> TranhChap: Gửi lý do và bằng chứng
    TranhChap --> HoanTat: Admin ra quyết định
```

Khi tạo đơn, database tính và lưu lại giá thuê, khoản cọc hoặc phí bảo vệ. Chủ đồ duyệt thì hệ thống mới cấp thời hạn thanh toán. Ràng buộc ngày thuê ở database xử lý hai yêu cầu trùng lịch. Chủ đồ nhận phần tiền thuê sau khi hoàn tất. Database khấu trừ 12,5% trên tiền thuê và hoàn cọc theo kết quả giao nhận. Nếu phát sinh tranh chấp, tiền được giữ để chờ quyết định.

### Bảo mật và dữ liệu

1. Các route thành viên xác thực access token với Supabase Auth. Client PostgREST chạy với JWT thật của người gọi, để RLS tiếp tục giới hạn từng hàng. Role admin lấy từ bảng hồ sơ được kiểm soát quyền ghi.
2. Backend kiểm tra kiểu, độ dài và giá trị đầu vào. Database kiểm tra trạng thái, chủ sở hữu, khoảng thuê, tình trạng xác minh và các bất biến thanh toán.
3. Ảnh e-KYC và bằng chứng nằm trong bucket riêng tư. Admin được cấp URL ký có thời hạn 5 phút. Trang công khai chỉ sử dụng dữ liệu người dùng được phép công bố.
4. Mã và số tiền do database xác định. Webhook của payOS phải qua xác minh chữ ký, đối chiếu đơn và đối chiếu số tiền. Khóa đối soát chỉ dùng trên máy chủ. Ghi nhận thanh toán lặp có cùng tham chiếu và cùng nội dung cho kết quả idempotent. [Google OAuth và payOS](../API%20from%20the%20third/README.md).

### Demo thanh toán và kiểm thử

Người thuê gửi yêu cầu, chủ đồ duyệt, người thuê mở chi tiết thanh toán và đọc mã cùng số tiền. Ở terminal Backend, chạy lệnh với hai giá trị vừa hiện. Sau đó tải lại đơn để thấy trạng thái **Chờ nhận đồ**.

```powershell
npm run demo:pay -- <ma-thanh-toan> <so-tien-VND>
```

Giao dịch BTL ghi trạng thái và sổ giao dịch trong Supabase. Đơn demo chỉ sử dụng số dư mô phỏng. Kịch bản `npm test` dùng ba tài khoản BTL và tạo dữ liệu thử trên Supabase đã cấu hình. Chạy API trước khi chạy kiểm thử, dùng database demo dành cho nhóm.

## Trọng tâm và tóm tắt

Trình bày một đơn 4 tuần với giá 47.000đ và gói bảo vệ 5.000đ. Tổng số tiền hiển thị là 52.000đ. Khi đơn hoàn tất, phí sàn trên giá thuê là 5.875đ và chủ đồ được ghi có 41.125đ. Trạng thái và bút toán lấy từ database nên cùng một đơn có thể hiển thị ở hai máy đăng nhập khác nhau.

## Lỗi hay gặp

- `401` khi API không nhận được token còn hạn. Đăng nhập lại và kiểm tra kết nối Supabase.
- `403` khi tài khoản thiếu quyền. Thử đúng vai trò cho bước duyệt hồ sơ, duyệt đơn hoặc xác nhận trả.
- `409` khi có đơn đang giữ trùng khoảng thời gian. Chọn kỳ thuê khác. Khoảng ngày hết hạn được giải phóng khi có thao tác nghiệp vụ tiếp theo.
- `422` khi dữ liệu hoặc chuyển trạng thái không hợp lệ. Kiểm tra e-KYC, trạng thái hiện tại và các giá trị tiền.
- Trình duyệt có thể chặn request nếu `FRONTEND_URL` khác origin đang mở. Ví dụ `http://localhost:5173` và `http://127.0.0.1:5173` là hai origin.

## Kết luận

Phần demo backend nên bắt đầu từ bảng trạng thái và một đơn thực trong Supabase. Khi giảng viên hỏi về chống đặt trùng, phân quyền hoặc xác nhận thanh toán, đối chiếu quy tắc ở database với thao tác cụ thể trên màn hình. [Frontend](../Frontend/README.md) · [Database](../Database/README.md) · [Hỏi đáp thuyết trình](../Hoi-dap-thuyet-trinh.md).
