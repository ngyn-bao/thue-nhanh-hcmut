# Đối chiếu Thành quả Bảo mật, Hạ tầng, Sao lưu & Thanh toán (Chương 5)

Tài liệu đối chiếu ngắn gọn giữa **yêu cầu trên slide Chương 5 (Bảo mật đường truyền, hạ tầng, sao lưu, phân quyền, OWASP & thanh toán)** với **kết quả đã hiện thực và kiểm chứng thực tế** trên bản demo **Thuê nhanh (CO3027)**.

> **Nguyên tắc báo cáo:** Tách bạch rõ **Đã hiện thực & kiểm chứng trên bản demo** với **Thuộc hạ tầng Production khi triển khai thương mại**, đảm bảo trung thực khi bảo vệ trước giảng viên.

---

## 1. Bảng tổng hợp đối chiếu theo Slide yêu cầu

| Nhóm yêu cầu trên Slide | Yêu cầu cụ thể | Trạng thái bản Demo | Minh chứng thực tế trong mã nguồn / kiểm thử |
| --- | --- | :---: | --- |
| **1. Mã hóa đường truyền & HTTP Headers** | Bắt buộc HTTPS, TLS 1.2 / ưu tiên 1.3 | **Đạt một phần (Cloud)** | Toàn bộ kết nối tới **Supabase** (`https://*.supabase.co`) và **payOS** (`https://api-merchant.payos.vn`, `https://pay.payos.vn`) chạy trên **HTTPS/TLS 1.3**. Frontend/Backend bản BTL chạy local (`localhost`), HTTPS đầu cuối bật khi deploy tên miền thật. |
| | HSTS, CSP, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` | **Đã làm** | Cấu hình trực tiếp tại `Backend/src/server.mjs` (`X-Content-Type-Options: nosniff`, `Content-Security-Policy: default-src 'none'; frame-ancestors 'none'`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(self)`, `Strict-Transport-Security` khi chạy HTTPS, `Cache-Control: no-store`, tắt `x-powered-by`, CORS khóa đúng origin `FRONTEND_URL`). |
| | Cookie phiên `HttpOnly; Secure; SameSite=Lax` | **Thiết kế Production** | Bản demo SPA dùng **Supabase Auth PKCE** (JWT xác thực qua header `Authorization: Bearer`); cookie `HttpOnly` áp dụng khi chuyển sang kiến trúc SSR Production. |
| **2. Bảo mật hạ tầng & Toàn vẹn sổ cái** | **Sổ cái chỉ ghi thêm (append-only), không sửa hay xóa được** | **Đã làm & kiểm chứng** | `Database/supabase/migrations/20261208211005_rental_marketplace.sql` thu hồi toàn bộ quyền ghi trên `public.wallet_entries` (`revoke all ...; grant select`), người dùng/API **không có quyền `UPDATE`/`DELETE`**. Mọi hoàn nguyên (ví dụ bác rút tiền) ghi bằng bút toán mới (`withdrawal_reversal`), khóa duy nhất `unique(order_id, user_id, kind)`. |
| | Tách schema bí mật, ẩn khóa khỏi client | **Đã làm** | Khóa đối soát lưu bản băm SHA-256 trong schema `private.settings` (không công bố qua Data API). Khóa `PAYOS_*` và `PAYMENT_SETTLEMENT_SECRET` chỉ nằm ở `Backend/.env` (đã `.gitignore`, không có trên GitHub hay Frontend). |
| | Cloudflare WAF/DDoS, ẩn IP gốc, chỉ mở cổng 443 cho IP Cloudflare | **Thiết kế Production** | Thuộc hạ tầng triển khai trên CloudFly VPS + tên miền `thuenhanh.vn` ở giai đoạn go-live (không áp dụng cho server chạy local demo). |
| **3. Sao lưu và phục hồi** | Tái dựng nhanh toàn bộ CSDL & RTO $\le 4$ giờ | **Đạt mức Demo** | Toàn bộ cấu trúc 12 bảng, RLS, 14 hàm RPC và dữ liệu mẫu được quản lý theo phiên bản tại `Database/supabase/migrations/` (3 file SQL) và `Database/supabase/seed.sql` → dựng lại hoàn chỉnh môi trường mới trong vài phút (**RTO < 4 giờ**). |
| | WAL liên tục (RPO $\le 15$ phút), `pg_dump` mã hóa AES-256 hằng ngày (7 bản ngày + 4 bản tuần), diễn tập định kỳ | **Thiết kế Production** | Hạ tầng Supabase Managed Postgres hỗ trợ Daily Backup & PITR ở gói Pro; gói Free dùng cho BTL không bật sẵn PITR/sao lưu khác vùng tự động. Quy trình `pg_dump` AES-256 và diễn tập phục hồi thuộc kế hoạch vận hành GĐ4–GĐ6. |
| **4. Xác thực, Phân quyền & Dữ liệu nhạy cảm** | Xác thực sinh viên (`.edu.vn` + thẻ SV) & phân quyền RBAC + chủ sở hữu | **Đã làm & kiểm chứng** | **Bật RLS trên cả 12 bảng `public`**. Backend chuyển tiếp đúng JWT của người gọi xuống PostgREST; kiểm tra quyền `is_admin` hai lớp (UI + API + DB). Đã kiểm thử thực tế tài khoản thường vào `/admin` bị chặn (`403`) và không đọc được đơn của người khác. |
| | Phân loại dữ liệu 3 mức & ảnh thẻ SV riêng tư có hạn 5 phút | **Đã làm & kiểm chứng** | Tách dữ liệu công khai sang `public_profiles`; bucket `verification` và `evidence` đặt **private**, giới hạn JPG/PNG/WebP $\le 5\text{ MB}$, chỉ cấp **URL ký có hạn 300 giây (5 phút)** cho người nộp/các bên trong đơn/Admin. Kiểm thử thực tế xác nhận tài khoản khác truy cập ảnh e-KYC bị chặn (`HTTP 400`). |
| **5. Chống OWASP Top 10:2025** | Chống SQLi, XSS, sửa giá phía client, trùng lịch, giả mạo webhook | **Đã làm & kiểm chứng** | Truy vấn tham số hóa qua PostgREST/RPC; React escape chống XSS; PostgreSQL tự tính giá (`quote_listing`, bỏ qua giá client); khóa dòng `FOR UPDATE` chống trùng lịch (`409`); khóa chat trước khi đơn `paid` (`403`). |
| **6. Thanh toán trực tuyến bên thứ ba** | Tích hợp **payOS VietQR thật**, xác minh HMAC-SHA256 & đối soát chủ động | **Đã làm & giao dịch thật thành công** | Kết nối thành công **payOS VietQR** với tài khoản **OCB `****7784`**: tạo mã VietQR động thật, xác nhận webhook URL có chữ ký **HMAC-SHA256**, bổ sung **đối soát chủ động phía máy chủ (`reconcilePayOS`)** theo đúng Chương 5 mục 5.3.1.f để tránh treo đơn khi rớt webhook. Đã kiểm chứng giao dịch thật **20.000đ** (đơn `ec47f54f`, mã `100009`, tham chiếu ngân hàng `FT263431P43N`) tự động cập nhật sang **Chờ nhận đồ**. |

---

## 2. Tóm tắt thành quả nổi bật để trình bày trước giảng viên

1. **Đã triển khai thật ở tầng cốt lõi (Ứng dụng + CSDL + Thanh toán):**
   - **12/12 bảng bật RLS** + phân tách dữ liệu Công khai / Nội bộ / Nhạy cảm + ảnh e-KYC/chứng cứ lưu bucket riêng tư dùng **URL ký 5 phút**.
   - **Sổ cái ví chỉ ghi thêm (`wallet_entries`)** chặn hoàn toàn `UPDATE`/`DELETE` ở tầng PostgreSQL và giao dịch **ACID** chống trùng lịch (`FOR UPDATE`).
   - **Thanh toán bên thứ ba thật qua payOS VietQR (OCB `****7784`)**: đạt **7/7 unit test** adapter (xác minh chữ ký HMAC-SHA256, chống sửa tiền, idempotent, đối soát chủ động) và **đã chạy thành công giao dịch chuyển khoản thật `20.000đ`** tự động đổi trạng thái đơn trên web sang **Chờ nhận đồ**.
   - **HTTP Security Headers** đầy đủ trên Backend (`CSP`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, `HSTS` khi qua HTTPS, `Cache-Control: no-store`).
   - **Kiểm chứng E2E tự động & thủ công:** `2/2` API integration test trên Supabase cloud, `7/7` payOS test, SQL test `rental_flow.sql`, và `19/19` kịch bản UI Chrome Desktop `1.440 px` + Mobile `390 px` không lỗi console.

2. **Chủ động làm rõ ranh giới Demo BTL vs Production (tránh bị hỏi vặn):**
   - Các hạng mục gắn với hạ tầng VPS/Cloud trả phí (**Cloudflare WAF/IP whitelist 443**, **WAL khác vùng PITR RPO $\le 15$ phút**, **cron `pg_dump` AES-256 7 ngày + 4 tuần**, **cookie `HttpOnly` qua SSR**, **quét OWASP ZAP trên staging công khai**) thuộc **kiến trúc triển khai thương mại (GĐ4–GĐ5)** đã thiết kế ở Chương 4–5 và dự toán chi phí ở Chương 6.
   - Riêng trong phạm vi BTL, khả năng phục hồi được chứng minh qua **migration có phiên bản + `seed.sql`** dựng lại sạch CSDL trong vài phút, còn bảo mật ứng dụng, RLS, sổ cái append-only và thanh toán VietQR thật đã chạy kiểm chứng trực tiếp.
