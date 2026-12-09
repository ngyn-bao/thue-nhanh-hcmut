# Frontend Thuê nhanh (ĐHQG-HCM)

## Tổng quát

Frontend là ứng dụng web React + TypeScript + Vite cho sàn C2C **Thuê nhanh** — nền tảng cho sinh viên ĐHQG-HCM thuê thiết bị học tập, dụng cụ thí nghiệm và giáo trình ngắn hạn (phạm vi BTL môn Thương mại điện tử CO3027).

Giao diện kết nối trực tiếp với **Backend Express** (`/api`) để đọc danh mục, lấy báo giá động từ PostgreSQL, quản lý đơn thuê, số dư ví và cổng quản trị; đồng thời sử dụng **Supabase Auth (PKCE)** để đăng nhập và **Supabase Storage** để tải ảnh thiết bị, ảnh thẻ sinh viên và ảnh chứng cứ bàn giao.

> Lưu ý: Tệp `src/data/mockData.ts` được giữ lại từ giai đoạn prototype để tham chiếu và **không được import** trong mã chạy thực tế. Các ảnh sản phẩm mẫu trong `public/images/` là ảnh minh họa WebP phục vụ dữ liệu demo.

---

## Cài đặt và chạy

Yêu cầu **Node.js 22+** và Backend đang chạy tại `http://localhost:4000`.

### 1. Biến môi trường

Sao chép `Frontend/.env.example` thành `Frontend/.env` (máy demo đã cấu hình sẵn):

```env
VITE_API_URL=http://localhost:4000/api
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
VITE_GOOGLE_OAUTH_ENABLED=false
```

- `VITE_GOOGLE_OAUTH_ENABLED` mặc định `false` cho buổi demo bằng email/mật khẩu; chỉ bật `true` sau khi cấu hình Google OAuth trên Supabase và khởi động lại Vite. [Hướng dẫn Google OAuth](../API%20from%20the%20third/README.md#đăng-nhập-google).
- `vite.config.ts` cấu hình proxy cho `/robots.txt` và `/sitemap.xml` trỏ sang `http://127.0.0.1:4000` ở cả chế độ `dev` và `preview`.

### 2. Lệnh chạy từ thư mục `Frontend`

```powershell
# Cài đặt dependencies theo lockfile
npm ci

# Chạy dev server đúng origin cấu hình CORS với Backend
npm run dev -- --host localhost --strictPort

# Kiểm tra TypeScript và build bản production
npm run build

# Xem trước bản build production
npm run preview
```

Mở trình duyệt tại `http://localhost:5173`. Dùng đúng origin `http://localhost:5173` (không dùng `127.0.0.1:5173`) để khớp `FRONTEND_URL` của Backend. [Khởi động Backend](../Backend/README.md#chạy-backend).

---

## Hệ thống màn hình và Đường dẫn (Routes)

| Đường dẫn | Màn hình | Quyền truy cập | Chức năng đã triển khai |
| :--- | :--- | :--- | :--- |
| `/` | **Product-Led Landing Page** (`LandingPage`) | Công khai | Hero lọc nhanh theo mã môn & khu vực KTX, thẻ Live Preview đọc từ danh mục thật, dải 5 trường ĐHQG-HCM, quy trình 3 bước, thanh trượt tính tiết kiệm 4 tuần, danh sách thiết bị nổi bật. |
| `/marketplace` | **Khám phá & Bộ lọc** (`MarketplacePage`) | Công khai | Tìm theo tên, mã môn, trường, điểm nhận (đồng bộ tham số `?q=` và `?campus=`); lọc theo danh mục, trường thành viên, điểm giao nhận, giá tối đa/tuần, công tắc **Gói bảo vệ 5k**; sắp xếp và lưới thẻ sản phẩm. |
| `/product/:id` | **Chi tiết thiết bị** (`ProductDetailPage`) | Công khai | Gallery ảnh, độ mới, phụ kiện, hồ sơ chủ đồ và đánh giá; gọi `GET /api/listings/:id/quote` theo kỳ 1–16 tuần; chọn **Gói bảo vệ 5.000đ** (chỉ hiện với đồ giá mua mới < 300.000đ) hoặc **Đặt cọc hoàn lại**; lưu yêu thích và giữ cấu hình đặt thuê trong `sessionStorage`. |
| `/login` | **Đăng nhập / Đăng ký** (`LoginPage`) | Công khai | Supabase Auth PKCE bằng email/mật khẩu (và nút Google OAuth khi bật cờ); giữ tham số `next` để quay lại đúng trang sau khi đăng nhập. |
| `/checkout/:id` | **Xác nhận đặt thuê** (`CheckoutPage`) | Đã đăng nhập (`Access`) | Rà soát điểm hẹn, ngày nhận/trả, chọn giờ hẹn; đọc báo giá hiện hành từ DB; kiểm tra trạng thái e-KYC trước khi gửi `POST /api/orders` kèm `requestId` chống trùng đơn. |
| `/create-listing` | **Đăng tin cho thuê** (`CreateListingPage`) | Đã đăng nhập & e-KYC | Tải 2–4 ảnh (JPG/PNG/WebP ≤ 5 MB) lên bucket `listings`; xác nhận bản quyền giáo trình gốc; tính giá gợi ý trong biên ±15%, hiển thị hoa hồng **12,5%** và tiền thực nhận; gửi tin vào hàng đợi duyệt. |
| `/dashboard` | **Đơn thuê & Ví trung gian** (`DashboardPage` + `OrderCard`) | Đã đăng nhập (`Access`) | 3 thẻ thống kê số dư khả dụng, tiền tạm giữ liên quan và đơn hoàn tất; 5 tab (`Đơn đi thuê`, `Đơn cho thuê`, `Tin của tôi`, `Lịch sử ví`, `Đã lưu`); duyệt/từ chối/hủy đơn, mở thanh toán demo hoặc payOS VietQR, tải ảnh nhận/trả/khiếu nại lên bucket `evidence`, chat sau thanh toán, đánh giá 1–5 sao và gửi yêu cầu rút số dư mô phỏng BTL. |
| `/ekyc` | **Hồ sơ & Xác thực sinh viên** (`EkycPage`) | Đã đăng nhập (`Access`) | Kiểm tra trạng thái xác nhận email trường `.edu.vn` và duyệt thẻ sinh viên; nhập MSSV và tải ảnh thẻ lên bucket riêng tư `verification`; cập nhật tên, khoa, khu vực, tài khoản nhận hoàn tiền, điểm nhận ưa thích và đăng xuất. |
| `/admin` | **Cổng quản trị** (`AdminPage`) | Quản trị viên (`Access admin`) | Chặn tài khoản thường; 6 thẻ KPI từ dữ liệu thật; 4 tab: **Hàng đợi duyệt** (e-KYC kèm URL ảnh ký 5 phút + tin đăng kèm cờ bản quyền), **Tranh chấp** (đối chiếu ảnh nhận/trả/khiếu nại và quyết định hoàn cọc hoặc bồi hoàn), **Rút số dư** (duyệt chi hoặc từ chối hoàn nguyên) và **Hệ số mùa** (0,8–1,3). |

---

## Luồng nghiệp vụ thực tế và Quy ước hiển thị

1. **Responsive Mobile-First & Desktop:** Hỗ trợ khung di động `390px` (thanh điều hướng đáy 4 mục `.mobile-nav`: Khám phá, Đăng tin, Đơn thuê, Tài khoản) và khung desktop `1440px` (vùng nội dung `1200px–1248px`).
2. **Hệ thống nhận diện (Design System):**
   - **Cobalt Blue (`#1E40AF`):** Màu thương hiệu chính, liên kết điều hướng, giá thuê và thẻ số dư khả dụng.
   - **Vibrant Orange (`#F97316`):** Nút hành động chính (`Tìm thuê đồ ngay`, `Tiếp tục đặt thuê`, `Gửi yêu cầu thuê`, `Mở thanh toán QR`).
   - **Emerald Green (`#16A34A`):** Huy hiệu xác thực sinh viên và nhãn tiết kiệm.
   - **Amber (`#D97706`):** Nhãn **Gói bảo vệ 5.000đ** (áp dụng cho thiết bị giá mua mới dưới `300.000đ`).
   - **Typography & Logo:** Font `Inter` (`tabular-nums`), biểu tượng `Material Symbols Outlined` và SVG logo riêng tại `src/components/BrandLogo.tsx`.
3. **Thống nhất thuật ngữ và tỷ lệ:** Giao diện dùng nhất quán thuật ngữ **Gói bảo vệ** (không gọi là hợp đồng bảo hiểm thương mại) và mức hoa hồng **12,5%** khớp PostgreSQL (`round(rental_fee * 0.125)`). Ví dụ đơn Arduino 4 tuần 47.000đ có hoa hồng 5.875đ và chủ đồ thực nhận 41.125đ. [Công thức định giá và sổ ví](../Database/README.md#định-giá-và-ví-trung-gian).
4. **Demo nhiều vai trò:** Supabase lưu phiên theo origin trong `localStorage`, nên khi trình diễn song song người thuê, chủ đồ và quản trị viên cần mở các profile trình duyệt hoặc cửa sổ ẩn danh riêng biệt.

---

## Cấu trúc thư mục

```text
Frontend/
├── public/images/                # 6 ảnh WebP minh họa cho danh mục demo
├── src/
│   ├── main.tsx                  # Điểm vào React
│   ├── App.tsx                   # Định tuyến (BrowserRouter + Access guard)
│   ├── api.ts                    # Supabase client (PKCE), gọi Backend API, upload ảnh
│   ├── index.css                 # Tailwind + CSS layout desktop & mobile 390px
│   ├── context/AppContext.tsx    # Phiên đăng nhập, danh mục, hồ sơ, mutate & toast
│   ├── types/
│   │   ├── index.ts              # Kiểu miền dữ liệu cơ sở
│   │   └── api.ts                # Kiểu phản hồi API thực tế (Listing, Rental, AdminData, Payment)
│   ├── utils/
│   │   ├── booking.ts            # Lưu cấu hình đặt thuê theo sản phẩm trong sessionStorage
│   │   ├── format.ts             # Định dạng VND, tính hoa hồng 12,5% và % tiết kiệm
│   │   ├── options.ts            # Danh sách trường, khu vực, danh mục, nhãn trạng thái
│   │   └── quote.ts              # Hook gọi GET /api/listings/:id/quote
│   ├── components/
│   │   ├── AccountSidebar.tsx    # Thanh điều hướng khu vực tài khoản
│   │   ├── BrandLogo.tsx         # SVG Logo chính thức của Thuê nhanh
│   │   ├── Footer.tsx            # Chân trang (compact / full)
│   │   ├── Navbar.tsx            # Thanh điều hướng trên + .mobile-nav ở màn hình nhỏ
│   │   ├── OrderCard.tsx         # Thẻ đơn thuê, thanh toán demo/payOS, ảnh chứng cứ, chat, đánh giá
│   │   ├── ProductCard.tsx       # Thẻ sản phẩm chuẩn hóa trên Landing và Marketplace
│   │   └── Screen.tsx            # Layout khung trang, Access guard, useAction, CatalogState
│   └── pages/
│       ├── LandingPage.tsx
│       ├── MarketplacePage.tsx
│       ├── ProductDetailPage.tsx
│       ├── LoginPage.tsx
│       ├── CheckoutPage.tsx
│       ├── CreateListingPage.tsx
│       ├── DashboardPage.tsx
│       ├── EkycPage.tsx
│       └── AdminPage.tsx
├── vite.config.ts                # Proxy /robots.txt và /sitemap.xml sang Backend
├── tailwind.config.js            # Design tokens (màu 60-30-10, spacing, font)
└── .env.example                  # Mẫu biến môi trường Frontend
```

---

## Lỗi hay gặp

- **Trang báo `Chưa kết nối được máy chủ`:** Kiểm tra Backend đã chạy ở cổng `4000` (`GET http://localhost:4000/api/health`) và đúng origin `http://localhost:5173`.
- **Nút Google bị vô hiệu hóa:** `VITE_GOOGLE_OAUTH_ENABLED` đang là `false` trong chế độ BTL. Dùng tài khoản email/mật khẩu trong `Backend/.env.demo` hoặc cấu hình Google provider rồi bật cờ và khởi động lại Vite.
- **Đặt thuê hoặc đăng tin bị khóa:** Tài khoản phải xác nhận email trường và được quản trị viên duyệt e-KYC (`ekycStep2Verified = true`).
- **Đăng nhập tài khoản thứ hai làm mất phiên tài khoản thứ nhất:** Hai tab chung một profile chia sẻ chung phiên Supabase. Mở cửa sổ ẩn danh hoặc profile trình duyệt khác cho từng vai trò.

## Tài liệu liên quan

[Backend API](../Backend/README.md) · [Database và RLS](../Database/README.md) · [Google OAuth và payOS](../API%20from%20the%20third/README.md) · [Hỏi đáp thuyết trình](../Hoi-dap-thuyet-trinh.md)
