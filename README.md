# Thuê nhanh — Sàn C2C Cho Thuê Thiết Bị Học Tập & Giáo Trình ĐHQG-HCM

Dự án **Bài tập lớn môn Thương mại điện tử (`CO3027` — L01, Nhóm G3 — Trường ĐH Bách Khoa, ĐHQG-HCM)**.  
**Thuê nhanh** là nền tảng C2C kết nối sinh viên Cụm Đại học Quốc gia TP.HCM thuê ngắn hạn thiết bị thực hành (Kit Arduino, đồng hồ vạn năng, máy tính khoa học), áo blouse và giáo trình bản gốc ngay tại KTX/khuôn viên trường, tích hợp xác thực sinh viên (e-KYC), định giá động, **Gói bảo vệ 5.000đ** hoặc cọc hoàn lại qua sổ ví trung gian và thanh toán **VietQR qua payOS**.

---

## Mục lục

1. [Tính năng chính & Kiến trúc hệ thống](#1-tính-năng-chính--kiến-trúc-hệ-thống)
2. [Yêu cầu môi trường (Requirements) & Công nghệ sử dụng](#2-yêu-cầu-môi-trường-requirements--công-nghệ-sử-dụng)
3. [Cấu trúc đầy đủ các thư mục](#3-cấu-trúc-đầy-đủ-các-thư-mục)
4. [Hướng dẫn cài đặt & cấu hình biến môi trường](#4-hướng-dẫn-cài-đặt--cấu-hình-biến-môi-trường)
5. [Hướng dẫn chạy dự án (Development & Production)](#5-hướng-dẫn-chạy-dự-án-development--production)
6. [Hệ thống màn hình (Routes) & API Endpoints](#6-hệ-thống-màn-hình-routes--api-endpoints)
7. [Quy tắc nghiệp vụ, Vòng đời đơn & Thanh toán (`demo` vs `payos`)](#7-quy-tắc-nghiệp-vụ-vòng-đời-đơn--thanh-toán-demo-vs-payos)
8. [Bảo mật, Phân quyền & Sao lưu](#8-bảo-mật-phân-quyền--sao-lưu)
9. [Kiểm thử (Testing)](#9-kiểm-thử-testing)
10. [Xử lý lỗi thường gặp (Troubleshooting)](#10-xử-lý-lỗi-thường-gặp-troubleshooting)
11. [Tài liệu chi tiết theo phân hệ](#11-tài-liệu-chi-tiết-theo-phân-hệ)

---

## 1. Tính năng chính & Kiến trúc hệ thống

### Tính năng đã triển khai hoàn chỉnh
- **Khám phá & Tìm kiếm công khai:** Trang chủ *Product-Led Landing Page* (lọc nhanh theo mã môn & KTX, thẻ Live Preview từ dữ liệu thật, thanh trượt tính tiết kiệm), chợ thiết bị hỗ trợ tìm kiếm theo tên/mã môn/trường (`?q=&campus=`), lọc trường thành viên, điểm hẹn, giá tối đa/tuần và công tắc **Gói bảo vệ 5k**.
- **Định giá động từ PostgreSQL:** Hàm `quote_listing` tự tính giá theo kỳ thuê (`1–16` tuần), độ mới, hệ số mùa, cung–cầu 7 ngày và chặn trần `25%` giá mua mới.
- **Xác thực sinh viên (Student e-KYC):** Đăng nhập qua Supabase Auth (PKCE), đối chiếu email `.edu.vn` và ảnh thẻ sinh viên lưu trong bucket riêng tư `verification` (chỉ mở bằng URL ký có hạn 5 phút cho người nộp và Admin).
- **Đăng tin & Kiểm duyệt bản quyền:** Tải `2–4` ảnh thật (`JPG/PNG/WebP ≤ 5 MB`), gợi ý giá trong biên `±15%`, hiển thị hoa hồng `12,5%` và tiền thực nhận; bắt buộc xác nhận giáo trình bản gốc hợp pháp trước khi Admin duyệt.
- **Vòng đời đơn thuê & Chống trùng lịch:** Khóa dòng thiết bị (`FOR UPDATE`) trong PostgreSQL ngăn đặt trùng lịch; chụp ảnh chứng cứ lúc nhận/trả (`evidence`), mở khóa **Chat nội bộ** chỉ sau khi đã đối soát thanh toán, tự động tất toán sổ ví và đánh giá `1–5` sao.
- **Thanh toán VietQR thật qua payOS + Chế độ `demo`:** Hỗ trợ tạo mã VietQR động thật qua SDK `@payos/node`, xác minh webhook **HMAC-SHA256** (`POST /api/webhooks/payos`), **đối soát chủ động phía máy chủ (`reconcilePayOS`)** tránh treo đơn khi mất webhook và CLI `demo:pay` cho chế độ mô phỏng.
- **Cổng quản trị riêng (`/admin`):** 6 chỉ số KPI thực từ CSDL và 4 tab kiểm soát (*Hàng đợi duyệt e-KYC/Tin*, *Phân xử tranh chấp*, *Duyệt rút số dư*, *Điều chỉnh hệ số mùa `0,8–1,3`*).
- **Responsive & SEO:** Hỗ trợ Desktop `1.440 px` và Mobile `390 px` (thanh điều hướng đáy 4 mục), cung cấp `/robots.txt` và `/sitemap.xml` động qua proxy Vite.

### Sơ đồ kiến trúc tổng quan

```mermaid
flowchart LR
    U["Trình duyệt (Desktop 1440px / Mobile 390px)"]
    FE["Frontend: React + TypeScript + Vite (port 5173)"]
    BE["Backend: Node.js 22 + Express API (port 4000)"]
    PAY["API from the third: payOS Adapter + QRCode"]
    SB_AUTH["Supabase Auth (PKCE / JWT)"]
    SB_DB["Supabase PostgreSQL 17 (12 bảng RLS + 14 RPC)"]
    SB_ST["Supabase Storage (listings / verification / evidence)"]
    PAYOS["Cổng thanh toán payOS VietQR"]

    U --> FE
    FE -- "Auth PKCE & Upload ảnh" --> SB_AUTH
    FE -- "Upload ảnh trực tiếp" --> SB_ST
    FE -- "HTTP JSON + Bearer JWT" --> BE
    BE -- "Xác thực JWT & truy vấn RLS" --> SB_DB
    BE -- "Ký URL ảnh riêng 5 phút" --> SB_ST
    BE --> PAY
    PAY -- "Tạo link / QR & Đối soát chủ động" --> PAYOS
    PAYOS -- "Webhook HMAC-SHA256 (POST /api/webhooks/payos)" --> BE
```

---

## 2. Yêu cầu môi trường (Requirements) & Công nghệ sử dụng

### Yêu cầu cài đặt trên máy thành viên

| Thành phần | Phiên bản yêu cầu | Ghi chú |
| --- | --- | --- |
| **Node.js** | **`>= 22.0.0`** *(bắt buộc)* | Backend dùng cờ `--env-file-if-exists`, `node:test`, `fetch` và `crypto.randomUUID` có sẵn từ Node 22. Kiểm tra bằng `node -v`. |
| **npm** | `>= 10.x` | Đi kèm bộ cài Node.js 22+. |
| **Git** | Bất kỳ bản mới | Dùng để `clone` / `pull` mã nguồn. |
| **Trình duyệt** | Chrome / Edge mới nhất | Khuyến nghị dùng nhiều cửa sổ ẩn danh/profile để test đồng thời nhiều vai trò. |
| **Docker Desktop + Supabase CLI** | *(Tùy chọn)* | Chỉ cần nếu muốn tự dựng CSDL PostgreSQL local thay vì dùng project Supabase của nhóm. |
| **Tài khoản payOS** | *(Tùy chọn)* | Chỉ cần khi bật `PAYMENT_MODE=payos` cho giao dịch VietQR thật; chạy `PAYMENT_MODE=demo` không cần tài khoản payOS. |

### Công nghệ & Thư viện chính

| Phân hệ | Công nghệ / Thư viện | Phiên bản (`package.json`) |
| --- | --- | --- |
| **Frontend** | React, React DOM, React Router DOM, TypeScript, Vite, Tailwind CSS, `@supabase/supabase-js` | React `^18.3.1`, Router `^7.1.1`, TS `~5.6.2`, Vite `^6.0.5`, Tailwind `^3.4.17`, Supabase `2.120.0` |
| **Backend** | Node.js (ESM), Express, `@supabase/supabase-js` | Node `>= 22`, Express `5.3.0`, Supabase `2.120.0` |
| **Thanh toán bên thứ ba** | `@payos/node`, `qrcode` | `@payos/node` `2.0.6`, `qrcode` `1.5.4` |
| **Cơ sở dữ liệu & Lưu trữ** | Supabase PostgreSQL 17, Row Level Security (RLS), PL/pgSQL RPC, Supabase Auth (PKCE), Supabase Storage | Postgres 17 (3 migrations + `seed.sql`) |

---

## 3. Cấu trúc đầy đủ các thư mục

```text
.
├── README.md                                  # Tài liệu hướng dẫn chính toàn dự án (file này)
├── .gitignore                                 # Chặn commit .env*, node_modules/, dist/, *.tsbuildinfo
├── Hoi-dap-thuyet-trinh.md                    # Bộ câu hỏi bảo vệ theo 6 chương (Luu_y.docx) & kịch bản demo 7 bước
├── Bao-cao-thanh-qua-bao-mat-sao-luu.md       # Bảng đối chiếu thành quả Bảo mật, Hạ tầng, Sao lưu & Thanh toán
├── BAN-GIAO-THUE-NHANH.md                     # Tài liệu bàn giao kỹ thuật
├── Báo cáo thảo luận - L01 - nhóm G3 - Bài tập lớn Thương mại điện tử.docx.pdf
│
├── Frontend/                                  # Ứng dụng Web React + TypeScript + Vite
│   ├── README.md                              # Tài liệu chi tiết riêng cho Frontend
│   ├── .env.example                           # Mẫu biến môi trường Frontend (sao chép thành Frontend/.env)
│   ├── index.html                             # Entry HTML (font Inter, Material Symbols, SVG favicon)
│   ├── package.json & package-lock.json       # Khai báo thư viện và script dev/build/preview
│   ├── vite.config.ts                         # Cấu hình Vite & proxy SEO (/robots.txt, /sitemap.xml -> cổng 4000)
│   ├── tailwind.config.js & postcss.config.js # Token màu 60-30-10, spacing, typography Design System
│   ├── tsconfig.json                          # Cấu hình TypeScript strict
│   ├── PRD.md                                 # Tài liệu đặc tả sản phẩm giao diện tham chiếu
│   ├── public/images/                         # 6 ảnh WebP minh họa cho danh mục mẫu (arduino, blouse, book, meter, calculator, placeholder)
│   ├── stitch_thue_nhanh_design_system/       # Bộ thiết kế tham chiếu HTML/CSS từ Google Stitch
│   └── src/
│       ├── main.tsx                           # Điểm khởi chạy React root
│       ├── App.tsx                            # Khai báo 9 route + Access guard + Toast thông báo
│       ├── api.ts                             # Supabase client (PKCE), fetch wrapper kèm JWT, upload ảnh Storage
│       ├── index.css                          # Tailwind + CSS responsive Desktop 1440px & Mobile 390px
│       ├── context/AppContext.tsx             # Quản lý phiên Auth, catalog, account, mutate và toast
│       ├── types/
│       │   ├── index.ts                       # Kiểu dữ liệu miền nghiệp vụ
│       │   └── api.ts                         # Kiểu phản hồi thực tế từ Backend API
│       ├── utils/
│       │   ├── booking.ts                     # Lưu tạm cấu hình đặt thuê vào sessionStorage
│       │   ├── format.ts                      # Định dạng tiền VND, tính hoa hồng 12,5% và % tiết kiệm
│       │   ├── options.ts                     # Danh sách trường, khu vực, danh mục, nhãn trạng thái
│       │   └── quote.ts                       # Hook gọi GET /api/listings/:id/quote
│       ├── components/
│       │   ├── AccountSidebar.tsx             # Menu điều hướng khu vực thành viên
│       │   ├── BrandLogo.tsx                  # SVG Logo chính thức của Thuê nhanh
│       │   ├── Footer.tsx                     # Chân trang (compact / full)
│       │   ├── Navbar.tsx                     # Thanh điều hướng trên + thanh đáy .mobile-nav (390px)
│       │   ├── OrderCard.tsx                  # Thẻ đơn thuê, QR payOS/demo, ảnh chứng cứ, chat, đánh giá
│       │   ├── ProductCard.tsx                # Thẻ sản phẩm chuẩn hóa
│       │   └── Screen.tsx                     # Khung layout, Access guard (login/admin), useAction, CatalogState
│       ├── pages/
│       │   ├── LandingPage.tsx                # Trang chủ Product-Led (/)
│       │   ├── MarketplacePage.tsx            # Chợ tìm kiếm & bộ lọc (/marketplace)
│       │   ├── ProductDetailPage.tsx          # Chi tiết thiết bị & báo giá (/product/:id)
│       │   ├── LoginPage.tsx                  # Đăng nhập / Đăng ký email & Google OAuth (/login)
│       │   ├── CheckoutPage.tsx               # Xác nhận đặt thuê (/checkout/:id)
│       │   ├── CreateListingPage.tsx          # Đăng tin 2–4 ảnh & gợi ý giá (/create-listing)
│       │   ├── DashboardPage.tsx              # Quản lý đơn, tin đăng, ví & yêu thích (/dashboard)
│       │   ├── EkycPage.tsx                   # Hồ sơ cá nhân & xác thực sinh viên (/ekyc)
│       │   └── AdminPage.tsx                  # Cổng quản trị 4 tab (/admin)
│       └── data/mockData.ts                   # Dữ liệu mẫu cũ từ prototype (không được import)
│
├── Backend/                                   # API Server Node.js 22 + Express
│   ├── README.md                              # Tài liệu chi tiết riêng cho Backend
│   ├── .env.example                           # Mẫu biến môi trường Backend (sao chép thành Backend/.env)
│   ├── package.json & package-lock.json       # Khai báo Express, Supabase và các script start/dev/demo:pay/test
│   ├── src/
│   │   ├── server.mjs                         # Entry server: CORS, Security Headers, SEO routes, webhook payOS, middleware JWT
│   │   ├── config.mjs                         # Đọc & kiểm tra biến môi trường (demo / payos)
│   │   ├── db.mjs                             # Supabase client theo JWT người gọi, ánh xạ lỗi PostgreSQL -> HTTP, ký URL ảnh, settleTransfer
│   │   ├── input.mjs                          # Bộ kiểm tra kiểu, độ dài, UUID, số nguyên, ngày YYYY-MM-DD
│   │   ├── market.mjs                         # Route công khai (/catalog, /quote) & thành viên (/account, /orders, /listings, /withdrawals...)
│   │   ├── admin.mjs                          # Route quản trị (/api/admin, duyệt e-KYC/tin, tranh chấp, rút tiền, hệ số mùa)
│   │   ├── presentation.mjs                   # Chuẩn hóa bản ghi DB sang JSON phản hồi cho Frontend
│   │   └── demo-payment.mjs                   # CLI xác nhận thanh toán mô phỏng (npm run demo:pay)
│   └── test/
│       └── flows.test.mjs                     # Kiểm thử tích hợp 2 kịch bản đầy đủ trên Supabase
│
├── Database/                                  # Schema PostgreSQL 17, RLS, RPC và kiểm thử SQL
│   ├── README.md                              # Tài liệu chi tiết CSDL, công thức giá, hướng dẫn dựng local/hosted
│   ├── supabase/
│   │   ├── config.jsonc                       # Cấu hình Supabase CLI local
│   │   ├── seed.sql                           # Hàm private.seed_catalog tạo 5 tin mẫu ĐHQG-HCM
│   │   └── migrations/
│   │       ├── 20261208211005_rental_marketplace.sql            # 12 bảng public, RLS, Storage buckets, 14 hàm RPC
│   │       ├── 20261208211047_serialize_payment_and_booking.sql # Khóa FOR UPDATE chống trùng lịch & cạnh tranh thanh toán
│   │       └── 20261208211146_season_and_listing_validation.sql # Kiểm tra biên giá ±15% & cập nhật hệ số mùa
│   └── tests/
│       └── rental_flow.sql                    # Script kiểm thử SQL trong transaction có ROLLBACK
│
└── API from the third/                        # Module tích hợp cổng thanh toán & tài liệu dịch vụ bên thứ ba
    ├── README.md                              # Hướng dẫn cấu hình Google OAuth (PKCE), payOS VietQR & chi phí dịch vụ
    ├── package.json & package-lock.json       # Thư viện @payos/node và qrcode
    ├── payments.mjs                           # paymentSession (tạo/khôi phục QR), verifyPayOS (HMAC-SHA256), reconcilePayOS (đối soát chủ động)
    └── payments.test.mjs                      # 7 unit test xác minh chữ ký, QR, thời hạn, idempotency và đối soát
```

---

## 4. Hướng dẫn cài đặt & cấu hình biến môi trường

### Bước 1: Clone / Pull mã nguồn mới nhất

```powershell
# Nếu chưa clone
git clone https://github.com/ngyn-bao/thue-nhanh-hcmut.git
Set-Location thue-nhanh-hcmut

# Nếu đã clone trước đó, kéo bản mới nhất về
git pull origin main
```

Kiểm tra phiên bản Node.js (phải từ `v22.x` trở lên):

```powershell
node -v
```

### Bước 2: Cài đặt dependencies cho cả 3 thư mục

**Trên Windows (PowerShell):**
```powershell
npm.cmd ci --prefix '.\API from the third'
npm.cmd ci --prefix '.\Backend'
npm.cmd ci --prefix '.\Frontend'
```

**Trên macOS / Linux (Bash/Zsh):**
```bash
npm ci --prefix "./API from the third"
npm ci --prefix "./Backend"
npm ci --prefix "./Frontend"
```

### Bước 3: Tạo file biến môi trường (`.env`)

> **Quan trọng:** Vì lý do bảo mật, các file `.env` và `.env.demo` **không nằm trên GitHub** (`.gitignore` đã loại trừ). Thành viên trong nhóm xin bộ file `.env` nội bộ từ người phụ trách hạ tầng hoặc tự tạo từ các file `.env.example` theo bảng bên dưới.

#### a) File `Frontend/.env` (sao chép từ [Frontend/.env.example](Frontend/.env.example))

```env
VITE_API_URL=http://localhost:4000/api
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=<supabase-publishable-key>
VITE_GOOGLE_OAUTH_ENABLED=false
```

| Biến | Bắt buộc | Giải thích |
| --- | :---: | --- |
| `VITE_API_URL` | Có | Địa chỉ Backend API (mặc định `http://localhost:4000/api`). |
| `VITE_SUPABASE_URL` | Có | URL project Supabase (hosted hoặc `http://127.0.0.1:54321` khi chạy local). |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Có | Publishable / Anon key của Supabase (an toàn dùng ở trình duyệt, bị giới hạn bởi RLS). |
| `VITE_GOOGLE_OAUTH_ENABLED` | Không | Mặc định `false` (đăng nhập email/mật khẩu). Đặt `true` chỉ khi đã bật Google provider trên Supabase rồi khởi động lại Vite. |

#### b) File `Backend/.env` (sao chép từ [Backend/.env.example](Backend/.env.example))

```env
PORT=4000
HOST=127.0.0.1
FRONTEND_URL=http://localhost:5173
SUPABASE_URL=https://<project-ref>.supabase.co
SUPABASE_PUBLISHABLE_KEY=<supabase-publishable-key>
PAYMENT_MODE=demo
PAYMENT_SETTLEMENT_SECRET=<chuoi-bi-mat-toi-thieu-32-ky-tu>
PAYOS_CLIENT_ID=
PAYOS_API_KEY=
PAYOS_CHECKSUM_KEY=
```

| Biến | Bắt buộc | Giải thích |
| --- | :---: | --- |
| `PORT` / `HOST` | Không | Mặc định `4000` và `127.0.0.1`. |
| `FRONTEND_URL` | Có | Origin được phép gọi CORS và làm URL quay về của payOS (phải khớp đúng `http://localhost:5173`, không nhầm với `127.0.0.1:5173`). |
| `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` | Có | Trỏ cùng project Supabase với Frontend. |
| `PAYMENT_MODE` | Có | `demo` (mô phỏng qua CLI `demo:pay`) hoặc `payos` (thanh toán VietQR thật qua payOS). |
| `PAYMENT_SETTLEMENT_SECRET` | Có | Chuỗi bí mật $\ge 32$ ký tự chỉ giữ ở máy chủ; mã băm SHA-256 của chuỗi này phải khớp với khóa `transfer_secret_sha256` trong bảng `private.settings` trên Supabase. |
| `PAYOS_CLIENT_ID`, `PAYOS_API_KEY`, `PAYOS_CHECKSUM_KEY` | Khi `PAYMENT_MODE=payos` | 3 khóa lấy từ kênh thanh toán trên `https://my.payos.vn`. Bỏ trống nếu chạy chế độ `demo`. |

#### c) File `Backend/.env.demo` *(chỉ dùng cục bộ khi chạy kiểm thử / lấy tài khoản demo)*
Chứa 4 cặp email/mật khẩu thử cho các vai trò `DEMO_RENTER_*`, `DEMO_LENDER_*`, `DEMO_ADMIN_*`, `DEMO_STUDENT_*`. **Tuyệt đối không chia sẻ công khai, không chụp lên slide và không commit lên Git.**

### Bước 4: Thiết lập Database (nếu tự dựng project Supabase mới)

Nếu bạn dùng chung project Supabase demo đã cấu hình sẵn của nhóm, **bỏ qua bước này** và chạy thẳng Bước 5.  
Nếu muốn tự dựng Database mới (Docker local hoặc Supabase Cloud mới):
1. Áp lần lượt 3 file trong `Database/supabase/migrations/` theo đúng thứ tự tên file thời gian.
2. Chạy [Database/supabase/seed.sql](Database/supabase/seed.sql) trong SQL Editor để cài hàm `private.seed_catalog`.
3. Tạo các tài khoản thử trong **Authentication → Users**, cấp quyền `verified = true` / `is_admin = true`, gọi `select private.seed_catalog('<uuid-chu-do>'::uuid);` và lưu bản băm SHA-256 của `PAYMENT_SETTLEMENT_SECRET` vào `private.settings` theo hướng dẫn chi tiết tại [Database/README.md](Database/README.md#thiết-lập-và-kiểm-thử).

---

## 5. Hướng dẫn chạy dự án (Development & Production)

### Chạy cục bộ để phát triển / demo

Mở **2 cửa sổ terminal riêng biệt** tại thư mục gốc của dự án:

**Trên Windows (PowerShell):**
```powershell
# Terminal 1 — Khởi động Backend API (cổng 4000)
# Dùng 'start' để chạy ổn định hoặc 'dev' để tự reload khi sửa code
npm.cmd run start --prefix '.\Backend'

# Terminal 2 — Khởi động Frontend Vite (cổng 5173, đúng origin localhost)
npm.cmd run dev --prefix '.\Frontend' -- --host localhost --strictPort
```

**Trên macOS / Linux (Bash/Zsh):**
```bash
# Terminal 1 — Backend API
npm run start --prefix ./Backend

# Terminal 2 — Frontend Vite
npm run dev --prefix ./Frontend -- --host localhost --strictPort
```

### Kiểm tra sau khi khởi động
- Mở ứng dụng web tại: **`http://localhost:5173`** *(luôn mở đúng `localhost:5173`, không mở `127.0.0.1:5173`)*.
- Kiểm tra sức khỏe Backend tại: **`http://localhost:4000/api/health`** → kỳ vọng trả về `{"status":"ok","paymentMode":"demo"}` (hoặc `"payos"`).
- Kiểm tra SEO routes (qua Vite proxy): **`http://localhost:5173/robots.txt`** và **`http://localhost:5173/sitemap.xml`**.

### Build & Xem trước bản Production (Frontend)

```powershell
npm.cmd run build --prefix '.\Frontend'
npm.cmd run preview --prefix '.\Frontend' -- --host localhost --port 5173
```

---

## 6. Hệ thống màn hình (Routes) & API Endpoints

### Các đường dẫn Frontend ([Frontend/src/App.tsx](Frontend/src/App.tsx))

| Route | Màn hình | Quyền truy cập | Chức năng chính |
| :--- | :--- | :--- | :--- |
| `/` | `LandingPage` | Công khai | Hero lọc nhanh theo mã môn & KTX, thẻ Live Preview thật, công cụ tính tiết kiệm, thiết bị nổi bật. |
| `/marketplace` | `MarketplacePage` | Công khai | Tìm theo tên/mã môn/trường (`?q=&campus=`), lọc danh mục/trường/khu vực/giá/gói bảo vệ 5k, sắp xếp. |
| `/product/:id` | `ProductDetailPage` | Công khai | Gallery ảnh, phụ kiện, đánh giá, báo giá trực tiếp `1–16` tuần, chọn Gói bảo vệ 5k hoặc đặt cọc, lưu yêu thích. |
| `/login` | `LoginPage` | Công khai | Đăng nhập / Đăng ký email & mật khẩu (PKCE), hỗ trợ nút Google OAuth khi bật cờ, giữ tham số `next`. |
| `/checkout/:id` | `CheckoutPage` | Đăng nhập | Xác nhận lịch nhận/trả, giờ hẹn, báo giá từ DB, kiểm tra e-KYC và gửi đơn kèm `requestId` chống trùng. |
| `/create-listing` | `CreateListingPage` | Đã duyệt e-KYC | Tải `2–4` ảnh lên `listings`, xác nhận bản quyền giáo trình gốc, gợi ý giá `±15%` và tính thực nhận sau phí `12,5%`. |
| `/dashboard` | `DashboardPage` | Đăng nhập | 3 thẻ số dư/tạm giữ/đơn hoàn tất; 5 tab (*Đơn đi thuê*, *Đơn cho thuê*, *Tin của tôi*, *Lịch sử ví*, *Đã lưu*); QR payOS/demo, ảnh bàn giao/trả, chat, đánh giá, rút số dư. |
| `/ekyc` | `EkycPage` | Đăng nhập | Kiểm tra xác nhận email `.edu.vn`, nộp MSSV & ảnh thẻ sinh viên lên bucket `verification`, cập nhật hồ sơ & đăng xuất. |
| `/admin` | `AdminPage` | Quản trị viên | 6 KPI thực từ DB; 4 tab kiểm soát: *Hàng đợi duyệt*, *Tranh chấp*, *Rút số dư*, *Hệ số mùa*. |

### Nhóm API Backend ([Backend/src/server.mjs](Backend/src/server.mjs), [market.mjs](Backend/src/market.mjs), [admin.mjs](Backend/src/admin.mjs))

| Nhóm | Endpoint | Quyền | Trách nhiệm |
| :--- | :--- | :--- | :--- |
| **Hệ thống & SEO** | `GET /api/health`, `GET /robots.txt`, `GET /sitemap.xml` | Công khai | Kiểm tra trạng thái/chế độ thanh toán, quy tắc thu thập dữ liệu & sitemap động từ tin đã duyệt. |
| **Danh mục & Giá** | `GET /api/catalog`, `GET /api/listings/:id/quote?weeks=N` | Công khai | Đọc danh mục đã duyệt kèm đánh giá; tính báo giá động từ PostgreSQL. |
| **Hồ sơ & e-KYC** | `GET /api/account`, `POST /api/profile`, `POST /api/verification` | JWT | Tải dữ liệu tài khoản (kèm đối soát payOS cho đơn chờ thanh toán), sửa hồ sơ, nộp e-KYC. |
| **Tin & Yêu thích** | `POST /api/listings`, `POST /api/favorites/:id` | JWT (e-KYC) | Tạo tin chờ duyệt (2–4 ảnh trên `listings`), lưu/bỏ lưu thiết bị yêu thích. |
| **Đơn thuê & Chat** | `POST /api/orders`, `POST /api/orders/:id/actions`, `GET/POST /api/orders/:id/messages`, `POST /api/orders/:id/reviews` | JWT | Tạo đơn, chuyển trạng thái theo vai trò, chat sau thanh toán, gửi đánh giá sau hoàn tất. |
| **Thanh toán & Rút** | `GET /api/orders/:id/payment`, `POST /api/webhooks/payos`, `POST /api/withdrawals` | JWT / Chữ ký payOS | Mở/khôi phục phiên QR, nhận webhook đã ký HMAC-SHA256, gửi yêu cầu rút số dư BTL. |
| **Quản trị** | `GET /api/admin`, `POST /api/admin/{moderation,disputes,withdrawals,settings}` | JWT + `is_admin` | Thống kê KPI, duyệt hồ sơ/tin, phân xử tranh chấp, duyệt rút tiền, chỉnh hệ số mùa `0,8–1,3`. |

---

## 7. Quy tắc nghiệp vụ, Vòng đời đơn & Thanh toán (`demo` vs `payos`)

### Vòng đời đơn thuê

```mermaid
stateDiagram-v2
    [*] --> pending_owner: Người thuê gửi yêu cầu
    pending_owner --> pending_payment: Chủ đồ duyệt (giữ lịch 15 phút)
    pending_owner --> cancelled: Từ chối / Hủy / Hết hạn 24h
    pending_payment --> paid: Đối soát thanh toán (payOS / demo)
    pending_payment --> cancelled: Người thuê hủy / Hết hạn 15 phút
    paid --> active: Người thuê xác nhận nhận đồ (+ ảnh)
    active --> return_pending: Người thuê báo đã trả (+ ảnh)
    return_pending --> completed: Chủ đồ xác nhận trả & tất toán ví
    paid --> disputed: Mở khiếu nại
    active --> disputed: Mở khiếu nại
    return_pending --> disputed: Mở khiếu nại
    disputed --> completed: Admin phân xử (hoàn cọc / bồi hoàn)
```

### Công thức định giá & Con số chuẩn toàn dự án
- **Thuật ngữ thống nhất:** Dùng **Gói bảo vệ 5.000đ** (chỉ khả dụng với thiết bị giá mua mới `< 300.000đ`; thiết bị `≥ 300.000đ` bắt buộc đặt cọc).
- **Hoa hồng sàn:** **`12,5%`** tính trên tiền thuê (`round(rental_fee * 0.125)` trong PostgreSQL).
- **Ví dụ Kit Arduino Uno R3 (`220.000đ`, 4 tuần, độ mới `95%`, mùa thường):**
  - Tiền thuê: **`47.000đ`** (cao điểm chạm trần `25%` = **`55.000đ`**).
  - Hoa hồng `12,5%`: **`5.875đ`** → Chủ đồ thực nhận: **`41.125đ`**.
  - Tổng thanh toán người thuê: **`52.000đ`** (chọn Gói bảo vệ `5.000đ`) hoặc **`267.000đ`** (chọn cọc demo `220.000đ`, hoàn `100%` vào sổ ví khi trả nguyên vẹn).

### Chạy thanh toán ở 2 chế độ

> **Lưu ý khi thử nhiều vai trò:** Mở **3 cửa sổ ẩn danh hoặc profile trình duyệt riêng** cho Người thuê, Chủ đồ và Quản trị viên để không ghi đè phiên đăng nhập Supabase của nhau.

#### Chế độ 1: Thanh toán mô phỏng (`PAYMENT_MODE=demo`)
1. Người thuê gửi đơn → Chủ đồ duyệt (`Chờ thanh toán`).
2. Người thuê bấm **Mở thanh toán QR** → đọc đúng `<ma-thanh-toan>` và `<so-tien-VND>` trên màn hình.
3. Ở Terminal thứ 3 trong thư mục `Backend`, chạy lệnh:
   ```powershell
   Set-Location '.\Backend'
   npm.cmd run demo:pay -- <ma-thanh-toan> <so-tien-VND>
   ```
4. Bấm **Kiểm tra trạng thái** (hoặc chờ tự đồng bộ sau 5 giây) → đơn chuyển **Chờ nhận đồ** và mở **Chat nội bộ**.

#### Chế độ 2: Thanh toán VietQR thật qua payOS (`PAYMENT_MODE=payos`)
1. Điền `PAYMENT_MODE=payos` cùng 3 khóa `PAYOS_CLIENT_ID`, `PAYOS_API_KEY`, `PAYOS_CHECKSUM_KEY` (từ `https://my.payos.vn`) vào `Backend/.env` và khởi động lại Backend.
2. Khi người thuê bấm **Mở thanh toán QR**, Backend gọi payOS tạo link và vẽ mã **VietQR thật** trực tiếp trên giao diện (kèm nút **Mở cổng payOS**).
3. Người thuê quét QR chuyển khoản trên app ngân hàng:
   - **Đường đẩy nhanh (Webhook):** Nếu Backend có URL HTTPS công khai (deploy hoặc tunnel) đã xác nhận với payOS, payOS bắn `POST /api/webhooks/payos` kèm chữ ký HMAC-SHA256 để ghi nhận ngay lập tức.
   - **Đường đối soát chủ động (không lo mất webhook / chạy local):** Frontend tự làm mới mỗi 5 giây và Backend gọi `reconcilePayOS` truy vấn trực tiếp API payOS; ngay khi payOS xác nhận `PAID` đúng mã đơn, đúng số tiền và có tham chiếu ngân hàng, Backend tự gọi `settleTransfer` (idempotent) chuyển đơn sang **Chờ nhận đồ**.

---

## 8. Bảo mật, Phân quyền & Sao lưu

- **Xác thực & Kiểm soát truy cập:** Supabase Auth PKCE; mọi route thành viên xác thực JWT và dùng chính JWT của người gọi xuống PostgREST để **RLS trên cả 12 bảng** kiểm soát quyền từng bản ghi; cổng `/admin` kiểm tra quyền `is_admin` ở cả UI, API và DB.
- **Bảo vệ ảnh & Dữ liệu nhạy cảm:** Dữ liệu công khai tách sang `public_profiles`; bucket `verification` (ảnh thẻ SV) và `evidence` (ảnh giao nhận/tranh chấp) đặt **private**, chỉ cấp **URL ký có thời hạn 5 phút** cho đúng chủ thể có quyền; khóa bí mật và `private.settings` không công bố qua Data API.
- **HTTP Security Headers:** Backend cấu hình sẵn `X-Content-Type-Options: nosniff`, `Content-Security-Policy: default-src 'none'; frame-ancestors 'none'`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(self)`, `Cache-Control: no-store`, `Strict-Transport-Security` (khi qua HTTPS), tắt `x-powered-by` và khóa CORS đúng `FRONTEND_URL`.
- **Toàn vẹn tài chính:** Sổ cái `wallet_entries` hoạt động theo cơ chế **chỉ ghi thêm (append-only)** (đã thu hồi quyền `UPDATE`/`DELETE`), mọi quyết toán và chống trùng lịch chạy trong transaction ACID.
- **Phục hồi & Đối chiếu Slide Chương 5:** Toàn bộ schema và dữ liệu mẫu quản lý bằng 3 migration + `seed.sql` giúp tái dựng sạch CSDL trong vài phút. Xem bảng đối chiếu đầy đủ giữa phần đã hiện thực trên bản demo và phần thuộc hạ tầng Production tại [Bao-cao-thanh-qua-bao-mat-sao-luu.md](Bao-cao-thanh-qua-bao-mat-sao-luu.md).

---

## 9. Kiểm thử (Testing)

| Phạm vi kiểm thử | Lệnh chạy (từ thư mục gốc) | Kết quả xác minh |
| --- | --- | --- |
| **Frontend TypeScript + Build** | `npm.cmd run build --prefix '.\Frontend'` | **Pass** (`tsc -b && vite build`, 0 lỗi) |
| **Adapter thanh toán payOS** | `npm.cmd test --prefix '.\API from the third'` | **7/7 pass** (webhook HMAC-SHA256, QR, thời hạn, khôi phục phiên, đối soát chủ động `reconcilePayOS`) |
| **API tích hợp Backend + Supabase** | `npm.cmd test --prefix '.\Backend'` *(yêu cầu Backend chạy ở `PAYMENT_MODE=demo` và có `.env.demo`; lưu ý tạo dữ liệu thử trên DB)* | **2/2 pass** (đăng tin, phân quyền `401`/`403`, chặn trùng lịch `409`, đối soát lặp, chat, quyết toán, rút tiền, ảnh e-KYC riêng tư) |
| **Database SQL Test** | `psql "<DATABASE_URL>" -v ON_ERROR_STOP=1 -f Database/tests/rental_flow.sql` | **Pass** trên PostgreSQL 17 (tự `ROLLBACK` sạch sau khi chạy) |
| **Giao diện E2E (Desktop 1440px & Mobile 390px)** | Kiểm thử Chrome 4 browser context tách vai trò | **Pass toàn bộ luồng**, 0 lỗi console, 0 ảnh vỡ, 0 tràn ngang trên `390px` |

---

## 10. Xử lý lỗi thường gặp (Troubleshooting)

| Hiện tượng | Nguyên nhân & Cách khắc phục |
| --- | --- |
| `node: bad option: --env-file-if-exists` | Máy đang dùng Node `< 22`. Cài hoặc chuyển sang **Node.js 22+**. |
| Giao diện báo `Chưa kết nối được máy chủ` hoặc lỗi CORS | Kiểm tra Backend đã chạy ở cổng `4000` (`http://localhost:4000/api/health`) và mở Frontend bằng đúng `http://localhost:5173` (không dùng `127.0.0.1:5173`). |
| `EADDRINUSE` trên cổng `4000` hoặc `5173` | Đã có một tiến trình Backend/Frontend chạy sẵn. Kiểm tra `/api/health` hoặc tắt tiến trình cũ trước khi chạy lại. |
| Đăng nhập tài khoản thứ 2 làm đăng xuất tài khoản thứ 1 | Hai tab chung một profile chia sẻ phiên Supabase. Dùng **cửa sổ ẩn danh** hoặc profile trình duyệt riêng cho từng vai trò. |
| Không đặt thuê / không đăng tin được | Tài khoản chưa được duyệt e-KYC (`ekycStep2Verified = false`). Dùng tài khoản `RENTER`/`LENDER` đã duyệt hoặc vào `/admin` duyệt hồ sơ. |
| Lệnh `npm run demo:pay` báo lỗi | Kiểm tra `PAYMENT_MODE=demo` trong `Backend/.env`, đơn đang ở trạng thái `Chờ thanh toán` (chưa hết hạn 15 phút) và nhập đúng số tiền hiển thị trên đơn (không dùng số cứng cố định). |
| Nút **Tiếp tục bằng Google** bị mờ | `VITE_GOOGLE_OAUTH_ENABLED` đang là `false`. Dùng đăng nhập email/mật khẩu hoặc xem [API from the third/README.md](API%20from%20the%20third/README.md#đăng-nhập-google) để bật Google OAuth. |

---

## 11. Tài liệu chi tiết theo phân hệ

- **[Frontend/README.md](Frontend/README.md)** — Chi tiết 9 màn hình, Design System, responsive và cấu trúc `Frontend/`.
- **[Backend/README.md](Backend/README.md)** — Chi tiết API, vòng đời đơn thuê, bảo mật JWT/RLS và lệnh demo thanh toán.
- **[Database/README.md](Database/README.md)** — Mô hình 12 bảng, công thức định giá động, 3 bucket Storage, hướng dẫn seed & kiểm thử SQL.
- **[API from the third/README.md](API%20from%20the%20third/README.md)** — Thiết lập Google OAuth (PKCE), payOS VietQR và đối chiếu chi phí dịch vụ.
- **[Bao-cao-thanh-qua-bao-mat-sao-luu.md](Bao-cao-thanh-qua-bao-mat-sao-luu.md)** — Bảng đối chiếu thành quả Bảo mật, Hạ tầng, Sao lưu & Thanh toán theo Slide Chương 5.
- **[Hoi-dap-thuyet-trinh.md](Hoi-dap-thuyet-trinh.md)** — Bộ câu hỏi bảo vệ theo 6 chương (`Luu_y.docx`), đối chiếu chéo số liệu và kịch bản demo 7 bước.
- **[BAN-GIAO-THUE-NHANH.md](BAN-GIAO-THUE-NHANH.md)** — Ghi chú bàn giao kỹ thuật dự án.
