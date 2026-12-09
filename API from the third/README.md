# Dịch vụ bên thứ ba của Thuê nhanh

## Tổng quát

Google xác thực người dùng, Supabase Auth cấp phiên của Thuê nhanh, còn payOS nối đơn thuê với ngân hàng qua VietQR. Khi trình bày, dùng một đơn thuê để chỉ ra hai quyết định độc lập. Ai được phép trả cho đơn này? Ngân hàng đã xác nhận đúng khoản tiền của đơn chưa?

| Thành phần | Đầu vào | Kết quả dùng trong dự án |
| --- | --- | --- |
| Google và Supabase Auth | Người dùng chọn tài khoản Google và đồng ý đăng nhập | Phiên Supabase có định danh người dùng để gọi API |
| payOS | Mã đơn, số tiền VND, hạn trả do máy chủ lấy từ PostgreSQL | Liên kết thanh toán, QR ngân hàng, sau đó là webhook đã ký |
| Chế độ `demo` | Đơn đang chờ thanh toán và lệnh xác nhận tại máy chủ | Thay đổi trạng thái đơn, kiểm tra bàn giao và sổ ví bằng tiền mô phỏng |

## Diễn giải chi tiết

### Đăng nhập Google

1. Tại Google Auth Platform, cấu hình màn hình đồng ý và tạo **OAuth client ID** loại **Web application**. Nếu ứng dụng ở trạng thái thử nghiệm, thêm địa chỉ tài khoản người trình diễn vào danh sách test users.
2. Sao chép **Callback URL** hiển thị ở Supabase Dashboard → Authentication → Sign In / Providers → Google vào **Authorized redirect URIs** của Google. Project hosted thường dùng `https://<project-ref>.supabase.co/auth/v1/callback`. Dán Client ID và Client Secret của Google vào cấu hình provider trên Supabase rồi bật Google.
3. Trong Authentication → URL Configuration, đặt Site URL của frontend và cho phép đường dẫn trở về mà ứng dụng sử dụng. Ví dụ với Vite ở máy demo, cho phép `http://localhost:5173/login**` để khớp tham số `next`. Khi dùng tên miền khác, đặt lại origin tương ứng. Google gọi callback của Supabase. Supabase tiếp đó chuyển trình duyệt về trang đăng nhập của ứng dụng.
4. Mở **Đăng nhập → Tiếp tục bằng Google**. React dùng PKCE. SDK tạo cặp mã kiểm chứng, nhận mã ủy quyền và đổi mã lấy phiên. Khi React gọi API, backend kiểm tra access token bằng Supabase Auth rồi thực thi hành động dưới quyền tài khoản đó.
5. Với Gmail cá nhân, người dùng có thể có phiên đăng nhập ngay khi provider hoạt động. Việc giao dịch thuộc bước xác minh sinh viên riêng của hệ thống. Email trường đã xác nhận và kết quả duyệt hồ sơ quyết định quyền đăng tin, đặt thuê. Khi thiếu Client ID/Secret Google, có thể thuyết trình phần xác thực, phân quyền và luồng thuê bằng tài khoản email/mật khẩu được cấp cho demo. [Hướng dẫn Google của Supabase](https://supabase.com/docs/guides/auth/social-sign-in/auth-google) · [PKCE](https://supabase.com/docs/guides/auth/sessions/pkce-flow) · [Mã trang đăng nhập](../Frontend/src/pages/LoginPage.tsx)

### Thanh toán VietQR qua payOS

1. Chủ đồ duyệt đơn. Người thuê mở thanh toán. Backend xác thực người yêu cầu, truy vấn đơn của người đó và lấy số tiền, mã thanh toán cùng thời hạn từ PostgreSQL.
2. `paymentSession` kiểm tra trạng thái và hạn trả. Khi bật payOS, SDK ký yêu cầu rồi tạo link. Cả `returnUrl` và `cancelUrl` dẫn về `/dashboard`. Phản hồi tạo link có nội dung QR để thư viện `qrcode` vẽ ảnh ngay trên máy chủ. Người thuê dùng ứng dụng ngân hàng quét QR hoặc mở trang checkout của payOS.
3. Nếu bấm lại hay kết nối bị ngắt sau khi cổng đã tạo link, backend truy vấn theo cùng mã đơn và đối chiếu số tiền. Nếu link còn chờ, người dùng có thể mở lại trang payOS chứa mã QR. Link đã trả hoặc đang xử lý sẽ yêu cầu người dùng kiểm tra lại trạng thái.
4. Ngân hàng báo giao dịch đến payOS. payOS gửi `POST /api/webhooks/payos`. SDK kiểm tra HMAC-SHA256 trên dữ liệu ký. Backend kiểm tra trạng thái thành công, đơn vị VND, mã đơn, số tiền và tham chiếu. Cơ sở dữ liệu đối chiếu với đơn, khóa dòng và ghi nhận một lần. Webhook mẫu đăng ký kênh được trả lời sau xác thực mà không ghi tiền.
5. Người dùng trở về dashboard để đọc trạng thái ở máy chủ. Mở đường dẫn quay về, tải lại trang hay nhấn nút hủy trên trình duyệt đều không phải chứng từ tiền đến. Khi gặp giao dịch đến muộn hoặc số tiền lệch, đối chiếu tham chiếu trong cổng trước khi xử lý khoản tiền thực tế. [Mã adapter](payments.mjs) · [Tài liệu tạo link và webhook payOS](https://payos.vn/docs/api/) · [Dữ liệu URL quay về](https://payos.vn/docs/du-lieu-tra-ve/return-url/)

**Cấu hình kênh thật.** Sau khi chủ kênh xác minh danh tính, liên kết ngân hàng và tạo kênh thu, điền `PAYMENT_MODE=payos`, `PAYOS_CLIENT_ID`, `PAYOS_API_KEY`, `PAYOS_CHECKSUM_KEY` và `FRONTEND_URL` trong `Backend/.env`. Khởi động lại backend. Đăng ký webhook ở payOS trỏ tới URL HTTPS công khai của backend có đường dẫn `/api/webhooks/payos`. Nếu chạy local, chuyển tiếp HTTPS đến cổng backend; giao diện localhost chỉ phục vụ trình duyệt trên máy đó. payOS hiện dùng môi trường production cho giao dịch qua ngân hàng. Các khóa thử cố định trong bài kiểm thử chỉ kiểm chứng định dạng chữ ký trên máy. [Tài liệu môi trường payOS](https://payos.vn/docs/moi-truong-test/) · [Backend và biến môi trường](../Backend/README.md#chạy-backend)

**Đường dẫn cho bản staging.** Với frontend tại `https://staging.example.vn` và API tại `https://api-staging.example.vn`, đặt `FRONTEND_URL=https://staging.example.vn`. URL quay về của payOS là `https://staging.example.vn/dashboard`. Webhook đăng ký là `https://api-staging.example.vn/api/webhooks/payos`. Thay hai tên miền ví dụ bằng máy chủ của nhóm. Thêm `https://staging.example.vn/login**` vào danh sách redirect của Supabase nếu kiểm tra Google trên staging.

**Hết hạn và hủy.** Đơn đã duyệt có 15 phút chờ trả. payOS nhận cùng thời điểm hết hạn khi tạo link. Khi đơn đã hủy hoặc hết hạn, API từ chối cấp phiên tiếp theo. Hủy đơn ở ứng dụng chưa thu hồi ngay link đã cấp tại payOS. Nếu tiền đã tới sau khi hủy, đến muộn hoặc sai số tiền, lưu mã đơn, số tiền, thời điểm và tham chiếu ngân hàng. Đối chiếu khoản thu với lịch sử đơn trước khi người quản trị thực hiện hoàn tiền riêng qua ngân hàng. Adapter hiện không có lệnh hoàn tiền ngân hàng tự động.

### Chạy demo và kiểm chứng

Giữ `PAYMENT_MODE=demo` để diễn tập khi chưa có thông tin tài khoản merchant. Tạo yêu cầu thuê, dùng tài khoản chủ đồ duyệt rồi mở phiên thanh toán bằng tài khoản người thuê. Màn hình hiển thị mã và số tiền mô phỏng. Từ thư mục `Backend`, nhập đúng cặp giá trị đang hiển thị. Ví dụ với mã `100001` và số tiền `52000`:

```powershell
npm run demo:pay -- 100001 52000
```

Làm mới đơn, kiểm tra trạng thái **Chờ nhận đồ**, rồi tiếp tục bàn giao. CLI chỉ dùng được ở chế độ demo. Tiền hoàn cọc và tiền thực nhận hiển thị trong sổ ví nội bộ. Kênh tích hợp payOS ở đây thực hiện thu tiền. Bút toán nội bộ hoặc lệnh duyệt rút cần đối chiếu với chứng từ chuyển tiền nếu vận hành có chi trả ngoài ngân hàng. [Vòng đời đơn thuê](../Backend/README.md#vòng-đời-đơn-thuê)

Từ thư mục `API from the third`, chạy kiểm thử adapter:

```powershell
npm ci
npm test
```

Sáu bài kiểm thử bao gồm mẫu chữ ký do payOS công bố, xác nhận sự kiện hợp lệ và loại dữ liệu bị sửa, chế độ demo, điều kiện mở phiên, tạo QR từ phản hồi đã ký và mở lại link. Phần HTTP của kiểm thử được thay bằng phản hồi cố định. **Kết quả 6/6 tại máy phát triển** chứng minh các hành vi đó. Phiên OAuth với Google và giao dịch ngân hàng thực cần thông tin đăng ký riêng của nhóm để có bằng chứng đầu cuối. [Bộ kiểm thử](payments.test.mjs) · [Mẫu chữ ký chính thức](https://payos.vn/docs/tich-hop-webhook/kiem-tra-du-lieu-voi-signature/)

### Chi phí dịch vụ

Chế độ demo tạo ra **0 đồng phí giao dịch payOS**. Với kênh thu thương mại, bảng giá payOS công bố FREE-100 và PIONEER-500 cho tài khoản đủ điều kiện, tổng 600 lượt khi đăng ký. Gói PRO mua theo năm, giá công bố **từ 350 đồng/lượt** tùy số lượng. Mức 350 đồng mà Chương 6 dùng để lập ngân sách cần cập nhật theo đúng gói và ngân hàng được chọn. Với Supabase, gói Free niêm yết 0 USD/tháng, gồm hạn mức 50.000 người dùng hoạt động/tháng. Người dùng đăng nhập qua Google cũng tính vào hạn mức đó. Giá Pro công bố từ 25 USD/tháng. Số tiền thực trả của một tổ chức phải lấy từ hóa đơn. Giá đối chiếu ngày 09/12/2026. [Gói thu của payOS](https://payos.vn/bang-gia-payos-2026-goi-mien-phi-goi-pro-va-cach-tinh-phi-tung-giao-dich/) · [Giá Supabase](https://supabase.com/pricing) · [Quy tắc tính MAU](https://supabase.com/docs/guides/platform/manage-your-usage/monthly-active-users)

## Trọng tâm và tóm tắt

- Google xác nhận danh tính với Supabase. Backend và PostgreSQL quyết định quyền trên từng bản ghi. Hai tài khoản đăng nhập hợp lệ vẫn có thể có quyền khác nhau trên cùng đơn thuê.
- QR biểu diễn lệnh thanh toán. Webhook có chữ ký cùng dữ liệu đối soát mới xác nhận tiền đã đến. Cùng tham chiếu và cùng nội dung được xử lý lặp an toàn.
- Trong bài trình bày, mở đơn chưa trả, cho xem tổng tiền, xác nhận qua CLI và mở lại dashboard. Gọi thao tác đó là **thanh toán mô phỏng**. Chỉ ghi nhận kiểm chứng với nhà cung cấp sau khi có phiên đăng nhập hoặc giao dịch thực sự hoàn thành.

## Lỗi hay gặp

| Hiện tượng | Cách kiểm tra |
| --- | --- |
| Google báo `redirect_uri_mismatch` | So sánh chính xác callback URI của Supabase trong Google Console và cấu hình URL về frontend trong Supabase |
| Google trả về trang đăng nhập nhưng chưa thấy đơn | Kiểm tra origin, danh sách redirect được phép, phiên đang dùng và tài khoản sở hữu đơn |
| Chưa thể mở thanh toán | Kiểm tra người xem là người thuê, chủ đã duyệt đơn và thời hạn thanh toán còn hiệu lực |
| Người dùng quay về trước khi đơn cập nhật | Kiểm tra lịch sử webhook của kênh, phản hồi HTTP, tham chiếu và số tiền. Tải lại đơn sau khi máy chủ xử lý |
| Nút thanh toán chỉ hiện thông tin demo | Kiểm tra trường `paymentMode` của `GET /api/health`. payOS chỉ hoạt động khi backend đã nhận đủ bộ khóa của đúng kênh |

## Kết luận

Khi giảng viên hỏi cách chứng minh giao dịch, hãy nêu ba thứ có thể đối chiếu được là **mã đơn, số tiền và tham chiếu**. Sau đó mở trạng thái đơn và bút toán liên quan. Khi hỏi về đăng nhập, hãy chỉ ra đường đi từ danh tính Google đến phiên Supabase, rồi từ phiên đến quyền của sinh viên trên API. [Câu hỏi bảo vệ theo chương](../Hoi-dap-thuyet-trinh.md)
