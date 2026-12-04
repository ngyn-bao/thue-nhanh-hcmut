# Thuê nhanh (ĐHQG-HCM) — Frontend

Giao diện Web Desktop (`1440px` / container `1200px`) cho nền tảng **Thuê nhanh** — chợ cho thuê thiết bị học tập, dụng cụ thí nghiệm và giáo trình C2C dành riêng cho sinh viên Đại học Quốc gia TP.HCM (ĐHQG-HCM).

> Dự án hiện sử dụng dữ liệu giả lập (Mockdata) và state phía client qua React Context (`AppContext`) để mô phỏng đầy đủ các luồng nghiệp vụ trước khi tích hợp Backend & Database.

---

## Công nghệ sử dụng

- **Framework:** React `^18.3.1` + TypeScript `~5.6.2`
- **Build tool:** Vite `^6.0.5`
- **Routing:** React Router DOM `^7.1.1`
- **Styling:** Tailwind CSS `^3.4.17` (cấu hình token màu 60–30–10 và font `Inter` từ Design System)
- **Icons & Font:** Google Fonts `Inter` (`tabular-nums`), `Material Symbols Outlined`, và SVG Logo từ `stitch_thue_nhanh_design_system`

---

## Cài đặt & Chạy dự án

Yêu cầu: **Node.js** (v18+ hoặc v22+) và **npm**.

```bash
# 1. Cài đặt dependencies
npm install

# 2. Chạy dev server (Vite)
npm run dev

# 3. Kiểm tra TypeScript & build production
npm run build

# 4. Xem trước bản build production
npm run preview
```

---

## Hệ thống màn hình & Đường dẫn (Routes)

| Đường dẫn | Màn hình | Mô tả chức năng chính |
| :--- | :--- | :--- |
| `/` | **Product-Led Landing Page** | Hero lọc nhanh theo mã môn & KTX, thẻ Live Preview, Social Proof 5 trường ĐHQG-HCM, quy trình 3 bước, thanh trượt tính tiết kiệm, thiết bị nổi bật. |
| `/marketplace` | **Trang chủ & Khám phá** | Tìm kiếm theo tên/mã môn, chọn khu vực, bộ lọc trường thành viên, điểm giao nhận, giá tối đa/tuần, toggle **Gói bảo hiểm 5k**, sắp xếp & lưới sản phẩm 3 cột. |
| `/product/:id` | **Chi tiết sản phẩm** | Gallery 4 ảnh, thông số độ mới & phụ kiện, hồ sơ chủ đồ `.edu.vn`, chọn thời gian thuê (1/2/4 tuần), chip điểm hẹn, so sánh **Bảo hiểm 5.000đ** vs **Cọc Ví trung gian**. |
| `/checkout/:id` | **Thanh toán (Checkout)** | Xác nhận thông tin giao nhận, chọn khung giờ, chọn phương thức thanh toán (`VietQR`, `MoMo`, `ZaloPay`, `Ví Thuê nhanh`), bảng minh bạch tài chính. |
| `/create-listing` | **Đăng tin cho thuê** | Upload/chọn tối đa 4 ảnh, slider độ mới, gợi ý giá theo thị trường ĐHQG-HCM, **Xem trước thẻ tin đăng trực tiếp** và tính thu nhập thực nhận sau phí nền tảng `12%`. |
| `/dashboard` | **Quản lý đơn & Ví Escrow** | Số dư khả dụng & tiền tạm giữ Escrow, rút tiền, tab Đơn đi thuê / Đơn cho thuê / Lịch sử ví / Tin đăng của tôi, xác nhận nhận/trả đồ và gửi khiếu nại. |
| `/ekyc` | **Hồ sơ & Student e-KYC** | Huy hiệu uy tín sinh viên, tiến độ xác thực 2 bước (`.edu.vn` + Thẻ sinh viên theo Nghị định 13/2023/NĐ-CP), cấu hình KTX & tài khoản hoàn tiền mặc định. |
| `/admin` | **Cổng quản trị (Admin)** | 4 thẻ KPI vận hành, hàng đợi duyệt e-KYC & kiểm tra bản quyền giáo trình (`Bản gốc hợp pháp` vs `Cờ kiểm tra bản photo`), phân xử tranh chấp Escrow và cấu hình hệ số mùa vụ (`K_mùa`). |

---

## Cấu trúc thư mục

```text
frontend/
├── PRD.md                              # Tài liệu yêu cầu sản phẩm (v2.0)
├── stitch_thue_nhanh_design_system/    # Design System & HTML mockups tham chiếu
├── index.html                          # Entry HTML (Inter + Material Symbols)
├── tailwind.config.js                  # Design tokens (màu 60-30-10, spacing, typography)
├── package.json
└── src/
    ├── main.tsx                        # Mount React root
    ├── App.tsx                         # Cấu hình React Router
    ├── index.css                       # Tailwind directives & icon utilities
    ├── types/index.ts                  # Định nghĩa kiểu dữ liệu TypeScript
    ├── utils/format.ts                 # Định dạng tiền VND, tính phí 12% & tiết kiệm
    ├── data/mockData.ts                # Mockdata sản phẩm, đơn hàng, ví, e-KYC, tranh chấp
    ├── context/AppContext.tsx          # State toàn cục & thông báo Toast
    ├── components/
    │   ├── BrandLogo.tsx               # SVG Logo chính thức của Thuê nhanh
    │   ├── Navbar.tsx                  # Header 3 biến thể (Landing, Marketplace, Checkout)
    │   ├── Footer.tsx                  # Footer kèm nhãn Đã đăng ký Bộ Công Thương
    │   ├── ProductCard.tsx             # Thẻ sản phẩm chuẩn hóa
    │   └── AccountSidebar.tsx          # Sidebar điều hướng tài khoản sinh viên
    └── pages/
        ├── LandingPage.tsx
        ├── MarketplacePage.tsx
        ├── ProductDetailPage.tsx
        ├── CheckoutPage.tsx
        ├── CreateListingPage.tsx
        ├── DashboardPage.tsx
        ├── EkycPage.tsx
        └── AdminPage.tsx
```

---

## Hệ thống nhận diện (Design System)

- **Cobalt Blue (`#1E40AF` — 60%):** Màu thương hiệu chính, liên kết điều hướng, Ví trung gian.
- **Vibrant Orange (`#F97316` — 30%):** Nút hành động chính (`Thuê ngay`, `Đăng tin miễn phí`, `Đặt thuê ngay`, `Xác nhận & Thanh toán`).
- **Emerald Green (`#16A34A` — 10%):** Huy hiệu xác thực sinh viên `.edu.vn` và hoàn cọc thành công.
- **Amber (`#D97706`):** Nhãn **Gói bảo hiểm 5.000đ** (áp dụng cho thiết bị dưới `300.000đ`, miễn cọc lớn).
- **Danger (`#DC2626`):** Cảnh báo tranh chấp, cờ bản quyền giáo trình photo và nhãn **Đã đăng ký Bộ Công Thương**.
