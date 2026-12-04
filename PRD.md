# Tài liệu Yêu cầu Sản phẩm (PRD) — Thuê nhanh (ĐHQG-HCM)

**Phiên bản:** 2.0  
**Nền tảng:** Web Desktop (1440px) & Mobile App / Mobile Web (390px)  
**Đối tượng mục tiêu:** Sinh viên Đại học Quốc gia TP.HCM (ĐHQG-HCM: ĐH Bách Khoa, ĐH KHTN, ĐH CNTT, ĐH KHXH&NV, ĐH Kinh tế – Luật)

---

## 1. Tổng quan sản phẩm & Vấn đề giải quyết

### 1.1. Bối cảnh & Vấn đề
Sinh viên ĐHQG-HCM thường xuyên cần các thiết bị thực hành, dụng cụ thí nghiệm và giáo trình chuyên ngành theo từng học kỳ (như Kit thực hành Arduino Uno R3, áo blouse thí nghiệm, đồng hồ vạn năng, giáo trình Giải tích). Việc mua mới gây lãng phí lớn khi thiết bị chỉ dùng trong vài tuần (ví dụ: mua mới Kit Arduino 220.000đ chỉ để học môn Thực hành Vi điều khiển trong 4 tuần), trong khi nhiều sinh viên khóa trên lại để thiết bị nhàn rỗi trong ký túc xá.

### 1.2. Giải pháp "Thuê nhanh"
**Thuê nhanh** là nền tảng cho thuê thiết bị học tập C2C nội khu ĐHQG-HCM, giúp sinh viên thuê thiết bị trong 3 phút và tiết kiệm đến 80% chi phí so với mua mới, đồng thời giúp chủ đồ tạo thu nhập thụ động an toàn thông qua xác thực sinh viên e-KYC, Ví trung gian (Escrow) và Gói bảo hiểm vi mô 5.000đ.

---

## 2. Đối tượng người dùng (Personas)

1. **Người đi thuê (Student Renter):** Sinh viên cần thuê nhanh thiết bị/giáo trình theo mã môn học (VD: `EE2001`, `CH1003`, `MT1003`), ưu tiên chi phí thấp, không muốn đặt cọc số tiền lớn đầu kỳ và nhận đồ thuận tiện ngay tại sảnh KTX Khu A, KTX Khu B hoặc Thư viện Trung tâm.
2. **Người cho thuê (Student Lender):** Sinh viên có thiết bị/giáo trình nhàn rỗi, muốn đăng tin miễn phí 0đ, định giá hợp lý theo thị trường ĐHQG-HCM và nhận tiền vào Ví trung gian sau khi trừ hoa hồng 10%–15% (mặc định 12%).
3. **Quản trị viên vận hành (ĐHQG-HCM Admin):** Kiểm duyệt hồ sơ Student e-KYC, rà soát bản quyền giáo trình (bản gốc hợp pháp vs bản photo), phân xử tranh chấp dựa trên ảnh bàn giao/trả đồ và điều chỉnh hệ số định giá mùa vụ (`K_mùa`).

---

## 3. Cơ chế cốt lõi & Quy tắc nghiệp vụ

### 3.1. Xác thực Student e-KYC (2 bước)
- **Bước 1:** Xác thực email sinh viên `.edu.vn` (VD: `@hcmut.edu.vn`, `@uit.edu.vn`, `@hcmus.edu.vn`).
- **Bước 2:** Đối chiếu thẻ sinh viên vật lý. Dữ liệu định danh được mã hóa theo **Nghị định 13/2023/NĐ-CP** và chỉ hiển thị cho đối tác khi đơn thuê được xác nhận.
- Hiển thị huy hiệu xanh **Đã xác thực SV (.edu.vn)** (`#16A34A`) trên hồ sơ và thẻ sản phẩm.

### 3.2. Định giá động & Trần giá mùa cao điểm
- Giá thuê tham chiếu chuẩn: **47.000đ / 4 tuần** cho thiết bị có giá tham chiếu mới **220.000đ** (Kit thực hành Arduino Uno R3, độ mới 95%).
- **Hệ số mùa vụ (`K_mùa`):** Mặc định `K_mùa = 1,2` vào đầu học kỳ, nhưng áp dụng **trần tối đa 25% giá mới** (tối đa **55.000đ / 4 tuần** với đồ 220.000đ) để bảo vệ túi tiền sinh viên.
- Hoa hồng nền tảng: **0đ phí đăng tin**; thu **10%–15%** (mặc định **12%**, tương đương `-5.640đ` trên đơn `47.000đ`, thực nhận `41.360đ`) chỉ khi có đơn thành công.

### 3.3. Bảo chứng Ví trung gian (Escrow) & Gói bảo hiểm 5.000đ
Người đi thuê được chọn 1 trong 2 phương thức bảo vệ:
1. **Gói bảo hiểm hư hỏng/mất mát (phí không hoàn lại) – 5.000đ:** Áp dụng cho thiết bị dưới **300.000đ**, giúp **miễn tiền cọc lớn**. Tổng thanh toán cho đơn 4 tuần: `47.000đ + 5.000đ = 52.000đ`.
2. **Đặt cọc qua Ví trung gian – 220.000đ:** Tiền cọc được tạm giữ an toàn trong Ví Escrow và **hoàn lại 100% trong <= 24h** sau khi hai bên xác nhận trả đồ nguyên vẹn.

### 3.4. Giao nhận nội khu & Thanh toán trực tuyến
- **Điểm hẹn cố định (Quick-Select Chips):** Sảnh KTX Khu B (Sảnh BA4), Sảnh KTX Khu A, Thư viện Trung tâm ĐHQG, Cổng ĐH Bách Khoa.
- **Phương thức thanh toán:** VietQR / Chuyển khoản nhanh (0đ phí – khuyên dùng), Ví MoMo, ZaloPay, Số dư Ví Thuê nhanh.
- **Cơ chế Escrow:** Tiền thuê chỉ chuyển cho chủ đồ sau khi người thuê xác nhận đã nhận thiết bị nguyên vẹn tại điểm hẹn.

---

## 4. Kiến trúc hệ thống màn hình & Luồng người dùng

### 4.1. Luồng Web Desktop (1440px, Container 1200px)
- **Product-Led Landing Page:** Hero tương tác lọc theo mã môn & KTX, Live Preview Kit Arduino, Social Proof 5 trường thành viên ĐHQG-HCM, quy trình 3 bước, thanh trượt tính tiết kiệm và Footer có nhãn **ĐÃ ĐĂNG KÝ BỘ CÔNG THƯƠNG**.
- **Trang chủ & Khám phá (Marketplace):** Thanh tìm kiếm, bộ lọc khoa/trường/KTX, toggle Gói bảo hiểm 5k và lưới sản phẩm 3 cột.
- **Chi tiết sản phẩm:** Gallery ảnh thực tế, thông số độ mới 95%, thẻ chủ đồ Lê Thảo Vy (4.9 ★), chọn điểm giao nhận nhanh và so sánh 2 gói bảo vệ.
- **Thanh toán (Checkout):** Layout 2 cột (Thông tin giao nhận + Phương thức thanh toán bên trái; Tóm tắt minh bạch tài chính 47.000đ + 5.000đ = 52.000đ bên phải).
- **Đăng tin cho thuê:** Tải 2–4 ảnh, gợi ý giá thông minh theo khu vực ĐHQG-HCM và bảng tính thu nhập ròng trực tiếp.
- **Quản lý đơn thuê & Ví Escrow:** Số dư khả dụng (145.000đ), tiền tạm giữ (250.000đ / 220.000đ), tab Đơn đi thuê / Đơn cho thuê / Lịch sử ví.
- **Hồ sơ & Student e-KYC:** Tiến độ xác thực 2 bước và tùy chọn điểm hẹn mặc định.

### 4.2. Luồng Mobile Prototype (390px)
- **5 màn hình liên kết tương tác hoàn chỉnh:** Trang chủ Mobile → Chi tiết sản phẩm Mobile → Thanh toán Mobile → Đơn thuê & Ví trung gian Mobile, cùng màn hình Đăng tin cho thuê Mobile qua thanh điều hướng 4 tab cố định (`Khám phá`, `Đăng tin`, `Đơn thuê`, `Tài khoản`).

### 4.3. Cổng quản trị (Admin Control Portal – 1440px)
- Giám sát 4 chỉ số KPI chính, hàng đợi duyệt Student e-KYC & kiểm tra bản quyền giáo trình (phân biệt `Bản gốc hợp pháp` vs `Cờ kiểm tra bản photo`), và bảng phân xử tranh chấp đối chiếu ảnh bàn giao/trả đồ để quyết định hoàn 100% cọc hoặc trích quỹ bảo hiểm bồi hoàn.

---

## 5. Chỉ số đo lường thành công (KPIs)

| Chỉ số | Mục tiêu vận hành |
| :--- | :--- |
| Tỷ lệ sinh viên ĐHQG-HCM đón nhận | **84%** |
| Xác thực tài khoản `.edu.vn` | **100%** |
| Số đơn thuê hoàn tất mỗi tuần | **>= 128 đơn/tuần** |
| Tỷ lệ tranh chấp đơn hàng | **<= 2%** (hiện tại 1,2%) |
| Thời gian hoàn cọc Ví trung gian | **<= 24 giờ** (trung bình 14 giờ) |

---

## 6. Hệ thống nhận diện & Tiêu chuẩn thiết kế

- **Bảng màu 60–30–10:** Cobalt Blue `#1E40AF` (60% – Uy tín & thương hiệu), Vibrant Orange `#F97316` (30% – Tốc độ & CTA chính), Emerald Green `#16A34A` (10% – Xác thực SV & tái sử dụng xanh), kết hợp Amber `#D97706` (Bảo hiểm 5.000đ) trên nền trắng `#FFFFFF` và xám nhạt `#F8FAFC`.
- **Kiểu chữ:** `Inter` đồng nhất trên toàn bộ Web và Mobile, sử dụng `tabular-nums` cho mọi giá trị tiền tệ và ngày hạn trả.
