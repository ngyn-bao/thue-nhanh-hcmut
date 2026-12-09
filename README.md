# Thuê nhanh — Sàn C2C Cho Thuê Thiết Bị & Giáo Trình ĐHQG-HCM (CO3027)

Kho mã nguồn hoàn chỉnh cho **Bài tập lớn môn Thương mại điện tử (CO3027 — Trường ĐH Bách Khoa, ĐHQG-HCM)**.  
**Thuê nhanh** là nền tảng C2C giúp sinh viên ĐHQG-HCM thuê ngắn hạn thiết bị thực hành (Kit Arduino, đồng hồ vạn năng, máy tính khoa học), áo blouse và giáo trình gốc ngay tại khu vực KTX/trường, đi kèm xác thực sinh viên (e-KYC), định giá động, gói bảo vệ 5.000đ hoặc đặt cọc hoàn lại qua sổ ví trung gian.

> **Cập nhật phiên bản mới:** Dự án đã nâng cấp từ bản giao diện mockdata ban đầu lên hệ thống **Full-stack hoàn chỉnh** chạy trên **React + TypeScript + Vite**, **Node.js 22 + Express**, **Supabase (PostgreSQL 17, Auth PKCE, Storage, RLS)** và bộ tích hợp **payOS VietQR / Google OAuth**.

---

## 1. Cấu trúc dự án & Tài liệu thành phần

```text
.
├── Frontend/                  # Ứng dụng Web React + TypeScript + Vite (Desktop 1440px & Mobile 390px)
├── Backend/                   # API Express (Node.js 22+), phân quyền JWT, SEO (/robots.txt, /sitemap.xml), CLI demo:pay
├── Database/                  # 3 file migration PostgreSQL 17, RLS 12 bảng, 14 hàm RPC, seed 5 tin mẫu & SQL test
├── API from the third/        # Adapter thanh toán VietQR qua payOS (HMAC-SHA256 webhook, QR) & hướng dẫn Google OAuth
├── Hoi-dap-thuyet-trinh.md    # Bộ câu hỏi bảo vệ chi tiết cho từng nhóm (Nhóm 1 → Nhóm 6) & kịch bản demo 7 bước
└── BAN-GIAO-THUE-NHANH.md     # Ghi chú bàn giao kỹ thuật & các điểm lưu ý
```

**Đọc chi tiết theo từng phân hệ:**

| Tài liệu | Nội dung chính |
| :--- | :--- |
| [Frontend/README.md](Frontend/README.md) | 9 màn hình & route thực tế, biến môi trường, Design System 60–30–10, responsive 390px/1440px |
| [Backend/README.md](Backend/README.md) | Danh sách API, vòng đời đơn thuê, cơ chế xác thực JWT + RLS, lệnh `demo:pay` và kiểm thử API |
| [Database/README.md](Database/README.md) | Mô hình 12 bảng, công thức định giá động, sổ cái ví, 3 bucket ảnh riêng/công khai, hướng dẫn seed & SQL test |
| [API from the third/README.md](API%20from%20the%20third/README.md) | Tích hợp Google OAuth (PKCE), payOS VietQR, xác minh webhook HMAC-SHA256 và đối chiếu chi phí |
| [Hoi-dap-thuyet-trinh.md](Hoi-dap-thuyet-trinh.md) | Bộ hỏi đáp chuẩn bị bảo vệ theo `Luu_y.docx`, đối chiếu chéo số liệu 6 chương và kịch bản chạy demo |

---

## 2. Hướng dẫn cài đặt và chạy nhanh cho thành viên nhóm

### Yêu cầu môi trường
- **Node.js 22+** và **npm** (đi kèm Node.js).
- Trình duyệt Chrome/Edge để kiểm thử giao diện và tách phiên theo vai trò.

### Bước 1: Clone kho mã và cài đặt thư viện

```powershell
git clone https://github.com/ngyn-bao/thue-nhanh-hcmut.git
Set-Location thue-nhanh-hcmut

npm.cmd ci --prefix '.\API from the third'
npm.cmd ci --prefix '.\Backend'
npm.cmd ci --prefix '.\Frontend'
```

### Bước 2: Cấu hình file môi trường (`.env`)

Các file bí mật (`.env`, `.env.demo`) **không được đưa lên GitHub** (đã chặn bởi `.gitignore`). Thành viên lấy bản cấu hình demo nội bộ từ nhóm kỹ thuật đặt vào đúng vị trí:
- `Frontend/.env` (tham khảo mẫu tại [Frontend/.env.example](Frontend/.env.example))
- `Backend/.env` (tham khảo mẫu tại [Backend/.env.example](Backend/.env.example))
- `Backend/.env.demo` (chứa 4 tài khoản thử: **Người thuê**, **Chủ thiết bị**, **Quản trị viên**, **Sinh viên chưa duyệt**)

> Nếu muốn tự dựng project Supabase riêng từ đầu (local Docker hoặc hosted cloud), làm theo mục **Thiết lập và kiểm thử** trong [Database/README.md](Database/README.md#thiết-lập-và-kiểm-thử).

### Bước 3: Khởi động Backend và Frontend

Mở **2 cửa sổ terminal** tại thư mục gốc dự án:

```powershell
# Terminal 1 — Chạy Backend API (cổng 4000)
npm.cmd run start --prefix '.\Backend'

# Terminal 2 — Chạy Frontend Vite (cổng 5173)
npm.cmd run dev --prefix '.\Frontend' -- --host localhost --strictPort
```

Kiểm tra nhanh sau khi khởi động:
- Frontend: `http://localhost:5173` *(dùng đúng `localhost`, không dùng `127.0.0.1` để khớp CORS `FRONTEND_URL`)*
- Backend health: `http://localhost:4000/api/health` → trả về `{"status":"ok","paymentMode":"demo"}`
- SEO proxy: `http://localhost:5173/robots.txt` và `http://localhost:5173/sitemap.xml`

---

## 3. Hướng dẫn chạy luồng Demo đầy đủ

### Tách phiên đăng nhập theo vai trò
Supabase lưu phiên theo origin trong trình duyệt, vì vậy khi demo song song nhiều vai trò hãy mở **3 cửa sổ ẩn danh hoặc profile trình duyệt khác nhau**:
1. **Người thuê (`RENTER`)**: tìm theo mã môn (`EE2001`), xem báo giá động theo tuần, đặt thuê, mở thanh toán, chat sau thanh toán, xác nhận nhận/trả kèm ảnh, xem hoàn cọc và đánh giá.
2. **Chủ thiết bị (`LENDER`)**: duyệt/từ chối yêu cầu thuê, đăng tin mới (2–4 ảnh), xem ảnh bàn giao/trả, xác nhận trả & quyết toán, xem số dư ví và gửi yêu cầu rút thử.
3. **Quản trị viên (`ADMIN`)**: mở `/admin` để xem 6 chỉ số KPI thực từ DB, duyệt hồ sơ e-KYC (xem ảnh thẻ qua URL ký tạm 5 phút), duyệt tin đăng (có cờ kiểm tra bản quyền giáo trình gốc), phân xử tranh chấp, duyệt rút số dư và chỉnh hệ số mùa `K_mùa` (`0,8–1,3`).
4. **Sinh viên chưa duyệt (`STUDENT`)**: nộp hồ sơ e-KYC + ảnh thẻ và kiểm chứng việc bị chặn đặt thuê/đăng tin/vào `/admin`.

### Xác nhận thanh toán mô phỏng (`PAYMENT_MODE=demo`)
Sau khi **Chủ thiết bị** duyệt đơn (`Chờ thanh toán`), **Người thuê** bấm **Mở thanh toán QR** để lấy `<ma-thanh-toan>` và `<so-tien-VND>` hiện trên màn hình, sau đó chạy ở **Terminal thứ 3**:

```powershell
Set-Location '.\Backend'
npm.cmd run demo:pay -- <ma-thanh-toan> <so-tien-VND>
```

Bấm **Kiểm tra trạng thái** (hoặc chờ tự làm mới sau 5 giây) để thấy đơn chuyển sang **Chờ nhận đồ** và mở khóa khung **Chat nội bộ**.

---

## 4. Quy tắc nghiệp vụ & Con số thống nhất toàn nhóm

Để tránh lệch số liệu giữa các chương khi thuyết trình, toàn bộ mã nguồn và tài liệu thống nhất các quy tắc sau:

- **Vòng đời đơn thuê:** `pending_owner` (Chờ chủ đồ duyệt) → `pending_payment` (Chờ thanh toán, giữ lịch 15 phút) → `paid` (Chờ nhận đồ, mở chat) → `active` (Đang thuê) → `return_pending` (Chờ xác nhận trả) → `completed` (Đã hoàn tất, tự động ghi sổ ví). Hỗ trợ nhánh `cancelled` và `disputed`.
- **Thuật ngữ thống nhất:** Dùng **Gói bảo vệ 5.000đ** (không gọi là "bảo hiểm thương mại"), chỉ mở cho thiết bị giá mua mới `< 300.000đ`. Thiết bị `≥ 300.000đ` (ví dụ máy tính Casio fx-580VN X giá 750.000đ) tự động ẩn gói bảo vệ và bắt buộc đặt cọc.
- **Công thức định giá động (chạy trực tiếp trong PostgreSQL `quote_listing`):**
  - Giá cơ sở `7% × G_mới × T_qđ × K_tt × clamp(K_mùa × K_cc, 0.8, 1.3)`, làm tròn đến nghìn đồng, áp sàn `15.000đ` và **trần `25% × G_mới`** (đảm bảo tiết kiệm `≥ 75%`).
  - **Ví dụ thuyết trình (Kit Arduino Uno R3 — 220.000đ, kỳ 4 tuần, mùa thường):**
    - Tiền thuê: **`47.000đ`** (cao điểm chạm trần **`55.000đ`**)
    - Hoa hồng sàn (**12,5%**): **`5.875đ`** → Chủ thiết bị thực nhận: **`41.125đ`**
    - Tổng thanh toán người thuê: **`52.000đ`** (nếu chọn Gói bảo vệ 5.000đ) hoặc **`267.000đ`** (nếu chọn mức cọc demo 220.000đ, hoàn 100% khi trả nguyên vẹn).
- **Chống trùng lịch & toàn vẹn ví:** PostgreSQL khóa dòng thiết bị (`FOR UPDATE`) khi duyệt đơn và đối soát thanh toán; sổ ví `wallet_entries` chỉ ghi thêm (append-only). Số dư và hoàn/rút tiền trong bản BTL là **mô phỏng nội bộ** trên dữ liệu thật của Supabase.

---

## 5. Kiểm thử & Trạng thái xác minh

| Bộ kiểm thử | Lệnh chạy | Kết quả đã xác minh |
| --- | --- | --- |
| **Frontend TypeScript + Production build** | `npm.cmd run build --prefix '.\Frontend'` | **Pass** (0 lỗi TypeScript/Vite) |
| **Adapter thanh toán payOS** | `npm.cmd test --prefix '.\API from the third'` | **6/6 pass** (xác minh chữ ký HMAC-SHA256, QR, khóa thời hạn, mở lại phiên idempotent) |
| **API tích hợp Backend + Supabase** | `npm.cmd test --prefix '.\Backend'` *(cần Backend đang chạy; tạo dữ liệu thử)* | **2/2 pass** (đăng tin, phân quyền, chặn trùng lịch `409`, đối soát lặp, chat, quyết toán, e-KYC riêng tư) |
| **Database SQL test** | `psql ... -f Database/tests/rental_flow.sql` | **Pass** trên PostgreSQL 17 (có `ROLLBACK` sạch dữ liệu) |
| **Giao diện E2E (Chrome Desktop 1440px & Mobile 390px)** | Kiểm thử đa vai trò 4 browser context | **Pass toàn bộ luồng**: lọc `EE2001`, báo giá, redirect `/login`, trọn vòng đời đơn, ảnh chứng cứ, quyền ảnh e-KYC, 4 tab Admin, 0 lỗi console, 0 tràn ngang trên `390px` |

---

## 6. Chuẩn bị nhanh theo từng nhóm nhỏ trước buổi bảo vệ

Mọi thành viên đọc trước [Hoi-dap-thuyet-trinh.md](Hoi-dap-thuyet-trinh.md), đặc biệt chú ý bảng đối chiếu 6 điểm chênh lệch giữa các chương và phần chuyên sâu của nhóm mình:

- **Nhóm 1 (Chương 1):** Mô hình C2C, kết quả khảo sát `n = 100`, thủ tục Đăng ký Sàn TMĐT (nhãn đỏ, mã ngành 7730).
- **Nhóm 2 (Chương 2):** Định nghĩa/công thức/công cụ đo `CTR, CPC, CPM, CPA, CR, LTV`, nguồn dữ liệu và công thức định giá động.
- **Nhóm 3 (Chương 3):** USP, ý nghĩa Logo (`BrandLogo.tsx`), Product-Led Landing Page, giao diện Mobile `390px` và cổng `/admin`.
- **Nhóm 4 (Chương 4):** Modular Monolith vs Microservices, sơ đồ CSDL/API, chống trùng lịch PostgreSQL và phân biệt test đã chạy vs kế hoạch go-live.
- **Nhóm 5 (Chương 5):** 5 lớp bảo mật, OWASP Top 10:2025, RLS & ảnh riêng tư 5 phút, luồng payOS VietQR vs chế độ `demo` và lưu ý pháp lý ví trung gian.
- **Nhóm 6 (Chương 6):** Bảng nguồn giá từng dịch vụ bên thứ ba (CloudFly, Bizfly, ACC Group, Adtek ZNS, payOS, Sapo), giải ngân 2 đợt, kinh tế đơn vị (`4.189đ` / `5.577đ`) và điểm hòa vốn (`~5.247 đơn/năm ≈ 5 cơ sở`).

---

## 7. Lưu ý bảo mật khi làm việc với Git

- **Tuyệt đối không** đẩy `Frontend/.env`, `Backend/.env`, `Backend/.env.demo` hoặc khóa thật (`PAYMENT_SETTLEMENT_SECRET`, khóa payOS/Google) lên GitHub hay chụp ảnh màn hình vào slide.
- **Không** commit thư mục `node_modules/` hay `Frontend/dist/` (đã được `.gitignore` loại trừ).
- Khi nhóm có tài khoản Google OAuth và payOS merchant thật, cấu hình theo [API from the third/README.md](API%20from%20the%20third/README.md) trên môi trường thử riêng trước khi trình bày kết quả tích hợp trực tiếp.
