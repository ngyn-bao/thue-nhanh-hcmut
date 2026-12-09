# Hỏi đáp thuyết trình dự án Thuê nhanh — CO3027

Tài liệu chuẩn bị bảo vệ Bài tập lớn môn **Thương mại điện tử (CO3027)** cho nền tảng C2C **Thuê nhanh** (ĐHQG-HCM, mã ngành `7730`), tổng hợp từ 6 chương báo cáo, `Luu_y.docx`, đề cương môn học và kết quả triển khai thực tế của bản demo.

---

## 0. Nguyên tắc khi bảo vệ và Bảng đối chiếu số liệu toàn nhóm

### 0.1. Lưu ý sống còn theo kinh nghiệm kiểm tra trên lớp (`Luu_y.docx`)

1. **Ai làm phần nào, người đó trả lời trực tiếp.** Giảng viên hỏi đích danh theo từng chương và **không cho nhóm nhỏ khác trả lời hộ**. Nếu nhóm phụ trách im lặng sẽ bị trừ điểm trực tiếp.
2. **Trình bày ngắn gọn, đi thẳng vào trọng tâm.** Giảng viên có thể ngắt ngay từ slide 3–4 để hỏi sâu theo từng chương thay vì đợi đọc hết slide.
3. **Nói rõ xuất xứ mọi con số.** Mỗi chỉ số hoặc chi phí phải trả lời được 4 ý: *đo cái gì / tính thế nào / lấy từ nguồn nào (ngày tra cứu) / là số đo thật hay giả định*.
4. **Thống nhất thuật ngữ "gói bảo vệ".** Không gọi là "bảo hiểm thương mại" hay "hợp đồng bảo hiểm"; giải thích rõ đây là **phí dịch vụ bảo vệ thiết bị** đi vào quỹ dự phòng riêng của sàn (Chương 5, trang 1).
5. **Trung thực phạm vi BTL.** Phân biệt rõ phần **đã chạy thật trên bản demo** (Frontend React, Backend Express, Supabase Postgres 17/Auth/Storage/RLS, đối soát demo, adapter payOS qua unit test) với phần **thiết kế/kịch bản đề xuất cho vận hành thương mại** (CloudFly, Zalo OA, MoMo Sandbox/payOS ngân hàng thật, UAT 30 SV, tải k6, OWASP ZAP).

### 0.2. Phân công trực chiến theo 6 nhóm nhỏ

| Nhóm | Chương phụ trách | Trọng tâm giảng viên thường hỏi sâu |
| --- | --- | --- |
| **Nhóm 1** | Chương 1 — Môi trường, C2C, Khảo sát, BMC, SWOT, Pháp lý | Vì sao chọn C2C? Mẫu khảo sát $n=100$ có đáng tin không? Thủ tục đăng ký Sàn TMĐT (nhãn đỏ) khác Thông báo (nhãn xanh) thế nào? |
| **Nhóm 2** | Chương 2 — Tiếp thị số, SEO, Định giá động, KPI/CRO | CTR, CPC, CPM, CPA, CR, LTV đo gì, tính sao, đo bằng công cụ nào, nguồn ở đâu? Vì sao CPA cao hơn LTV ở giả định ban đầu? Công thức định giá động? |
| **Nhóm 3** | Chương 3 — Design Thinking, Nhận diện thương hiệu, UI/UX | USP là gì? Ý nghĩa Logo và màu 60–30–10? Product-Led Landing Page? Trang Admin kiểm soát gì? Thang đo SUS và UAT đã chạy chưa? |
| **Nhóm 4** | Chương 4 — Hạ tầng, Kiến trúc, CSDL, API, Kiểm thử | Vì sao Modular Monolith thay vì Microservices? Khác biệt giữa kiến trúc đề xuất và bản demo? Chống trùng lịch ở DB thế nào? Đã chạy những test nào? |
| **Nhóm 5** | Chương 5 — Bảo mật (OWASP, RLS, e-KYC) & Thanh toán | Dùng biện pháp bảo mật gì? Đã tích hợp thanh toán gì, làm thử chưa, từng bước và kết quả ra sao? Vì sao chọn VietQR mặc định? Vì sao "ví trung gian" không phải ví điện tử? |
| **Nhóm 6** | Chương 6 — Hoạch định, Ngân sách, Nhà cung cấp, Hòa vốn | *(Dễ bị hỏi sâu nhất)* Quy mô quảng cáo & ngân sách? Từng khoản chi lấy giá từ đâu? Chi phí bên thứ ba chính xác bao nhiêu? Có chắc có lãi không, bao nhiêu đơn mới hòa vốn? |

### 0.3. Sáu điểm lệch dễ bị hỏi vặn giữa các chương (cả nhóm cần thuộc)

| Chủ đề | Khác biệt giữa tài liệu / bản demo | Cách trả lời thống nhất trước giảng viên |
| --- | --- | --- |
| **1. Phễu kỳ ra mắt (Ch.2 vs Ch.6)** | Ch.2 Bảng 14–15: 10.000 lượt → 700 đặt → **420 đơn** (CR 4,2%, GMV ≈ 19,7 triệu đ, CPA ≈ 25.000đ ở CR 4%). Ch.6 Bảng 6.1 & 6.12: lấy kịch bản cơ sở **300 đơn** (CR 3%, GMV ≈ 14,1 triệu đ, CPA = 33.333đ) và xếp 420 đơn vào kịch bản lạc quan. | Ch.2 đặt **mục tiêu marketing** (420 đơn); khi lập dự toán tiền mặt ở Ch.6, nhóm chọn giả định **thận trọng hơn (300 đơn)** để không lạc quan quá mức về dòng tiền, đồng thời kiểm chứng độ nhạy qua cả 3 kịch bản (200 / 300 / 420 đơn). |
| **2. Tỷ lệ hoa hồng (Ch.3 vs phần còn lại)** | Ch.1 nêu khung 10%–15%; Ch.3 mục 3.2.2 minh họa **12%** (41.360đ). Ch.2, Ch.4, Ch.5, Ch.6 và **mã demo** chốt **12,5%** (5.875đ phí, chủ đồ nhận 41.125đ). | Khung khảo sát là 10%–15%; mức chuẩn thống nhất toàn hệ thống và trong PostgreSQL là **12,5%** (con số 12% ở Ch.3 là mức minh họa ban đầu của prototype). |
| **3. Tiền cọc Arduino (Ch.5–6 vs dữ liệu demo)** | Ch.5 Bảng 5.15 đặt công thức `Cọc = G_mới × K_tt` = `220.000 × 0,9 = 198.000đ` (tổng 245.000đ). Dữ liệu seed demo đặt cọc `220.000đ` (tổng 267.000đ). | Trong hệ thống thật, chủ đồ được cấu hình tiền cọc trong khoảng `1..G_mới`; công thức `G_mới × K_tt` là mức khuyến nghị tối ưu, còn tin demo chọn mức trần `220.000đ` để dễ đối chiếu trực quan khi thuyết trình. |
| **4. Công nghệ Ch.4 vs bản Demo BTL** | Ch.4 đề xuất production dùng Next.js (SSR) + NestJS + PostgreSQL + Redis + CloudFly + Cloudflare. Bản Demo BTL dùng React (Vite) + Express + Supabase (PostgreSQL 17, Auth, Storage, RLS). | Trong phạm vi thời gian BTL, nhóm dùng Supabase + Express + React Vite để chứng minh **trọn vẹn nghiệp vụ lõi**: PostgreSQL ACID, RLS, định giá động, chống trùng lịch, sổ cái ví và luồng thanh toán/e-KYC mà không tốn tiền thuê VPS production. |
| **5. Thuật ngữ "Gói bảo vệ"** | Ch.1–3 gọi "gói bảo hiểm vi mô"; Ch.5–6 và giao diện hiện tại gọi thống nhất là **gói bảo vệ**. | Ch.5 đã chuẩn hóa tên gọi là **gói bảo vệ** vì "Thuê nhanh" không có giấy phép kinh doanh bảo hiểm; đây là phí dịch vụ trích vào quỹ dự phòng riêng của sàn. |
| **6. Cổng thanh toán (MoMo vs payOS)** | Ch.5 chọn MoMo (tích hợp sandbox trước) + VietQR payOS (ưu tiên vận hành). Bản demo cài sẵn adapter **payOS VietQR** (pass 6/6 unit test) và chạy `PAYMENT_MODE=demo`. | Kiến trúc payment dùng mẫu **Adapter** nên tách biệt cổng thanh toán khỏi luồng đơn. Bản demo đã hiện thực hoàn chỉnh adapter payOS (ký request, sinh QR, xác minh HMAC-SHA256 webhook); khi trình diễn dùng `demo` vì chưa đăng ký tài khoản merchant thật. |

---

## 1. Nhóm 1 — Mô hình C2C, Khảo sát nhu cầu và Pháp lý (Chương 1)

### Q1.1. Vì sao chọn mô hình C2C mà không làm B2C (tự mua đồ cho thuê) hay B2B?
- **Loại B2B:** Nhu cầu thuê đồ học tập mang tính cá nhân, nhỏ lẻ, theo từng môn học (1–4 tuần), không phải mua sắm tập trung giữa doanh nghiệp.
- **Loại B2C:** Nhóm sinh viên khởi nghiệp nếu tự mua hàng trăm bộ kit Arduino, áo blouse, giáo trình sẽ chịu 3 rủi ro lớn: (1) vốn đầu tư ban đầu và kho bãi cao → giá thuê đắt, mất sức hút với sinh viên; (2) rủi ro khấu hao, hỏng linh kiện, tái bản giáo trình; (3) bỏ phí nguồn cung đồ cũ đang nằm im trong KTX.
- **Chọn C2C (Market Creator):** Không tồn kho, biến phòng trọ/KTX thành "kho phân tán", tận dụng 77% sinh viên đang dư đồ học tập nhàn rỗi (khảo sát Câu 7), giúp người thuê tiết kiệm 75%–85% và người cho thuê thu hồi 40%–60% vốn sau 2–3 lượt.

### Q1.2. Khảo sát 100 sinh viên có đại diện và đáng tin không? Số liệu chính là gì?
- **Cách thực hiện:** Google Form 12 câu hỏi chia 4 nhóm (nhân khẩu học, phía Cầu, phía Cung, kiểm chứng mô hình doanh thu), mẫu $n=100$ sinh viên, trong đó **67% học tại Cụm ĐHQG-HCM**, **48% Kỹ thuật – Công nghệ**, **28% Y – Dược – Sinh – Hóa**, phân bổ cân đối giữa khóa dưới cần thuê (năm 1–2 chiếm **57%**) và khóa trên có đồ nhàn rỗi (năm 3–4 chiếm **41%**).
- **Các con số cốt lõi:**
  - **84%** từng phải mua đồ dùng ngắn hạn rồi bỏ xó (44% thường xuyên $\ge 3$ lần, 40% từ 1–2 lần).
  - Nhu cầu cao nhất: Giáo trình (**66%**), Mạch điện/Kit Arduino (**43%**), Áo blouse (**35%**), Máy tính khoa học/dụng cụ (**34%**).
  - Rào cản hiện tại: **54%** thấy bài Facebook/Zalo trôi nhanh khó lọc; **21%** mua mới vì sợ lừa đảo/"bùng cọc".
  - Phía cung: **77%** đang dư đồ; **76%** sẵn sàng cho thuê (mức 4–5/5); **79%** lo hư hỏng/mất đồ; **50%** ngại giao nhận xa; **12%** khó định giá.
  - Đón nhận & doanh thu: **84%** sẵn sàng dùng (chỉ 3% từ chối); **80%** chấp nhận hoa hồng $\le 15\%$ (khung 10%–15% chiếm **52%**); **37%** ưu tiên gói bảo vệ 5k–10k thay cọc lớn, **44%** chọn cọc qua ví trung gian.
- **Thừa nhận hạn chế trung thực:** Mẫu $n=100$ mang tính thăm dò thuận tiện (convenience sampling), tỷ lệ "sẵn sàng dùng" (84%) trong khảo sát luôn cao hơn tỷ lệ chuyển đổi hành vi thật. Vì vậy ở Chương 2 và 6 nhóm đặt mục tiêu chuyển đổi thận trọng (3%–4,2%) và phải chạy thử nghiệm (M0) trước khi chi ngân sách lớn.

### Q1.3. Vì sao phải Đăng ký Sàn giao dịch TMĐT (nhãn đỏ) chứ không phải Thông báo (nhãn xanh)?
- Website **bán hàng B2C** tự kinh doanh chỉ cần thủ tục **Thông báo** (nhãn xanh "Đã thông báo Bộ Công Thương").
- "Thuê nhanh" là **Sàn giao dịch TMĐT C2C** cho phép các cá nhân khác đăng tin, kết nối giao dịch và thu phí dịch vụ → theo **Nghị định 52/2013/NĐ-CP** và **Nghị định 85/2021/NĐ-CP**, bắt buộc thực hiện 2 giai đoạn:
  1. **Đăng ký thành lập doanh nghiệp** trên `dangkykinhdoanh.gov.vn` với mã ngành chính `7730` (*Cho thuê máy móc, thiết bị và đồ dùng hữu hình khác*), cấp GPKD/MST trong 03 ngày làm việc.
  2. **Đăng ký Sàn giao dịch TMĐT** trên `online.gov.vn` (định danh doanh nghiệp qua VNeID SSO), nộp Đề án cung cấp dịch vụ TMĐT, Quy chế hoạt động, Điều khoản sử dụng; thẩm định 07–10 ngày làm việc → được gắn nhãn màu đỏ **"Đã đăng ký Bộ Công Thương"**.
- Ngoài ra lưu ý **Luật TMĐT số 122/2025/QH15** (hiệu lực 01/07/2026) và **Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15** / **NĐ 356/2025/NĐ-CP** (hiệu lực 01/01/2026, kế thừa NĐ 13/2023) đã được cập nhật ở Chương 5 và 6.

### Q1.4. Làm sao giải bài toán "con gà – quả trứng" và chống giao dịch ngoài sàn (off-platform)?
- **Giải bài toán nguồn cung trước:** Ra mắt hẹp tại **1 trường (ĐH Bách Khoa – ĐHQG)** thay vì dàn trải; miễn phí đăng tin 100% và miễn phí đẩy tin kỳ đầu; chạy chiến dịch "thu hồi vốn cuối kỳ" cùng Đoàn – Hội/CLB để gom tối thiểu **300 tin đăng** trước ngày mở đặt thuê.
- **Chống giao dịch ngoài sàn:** (1) Ẩn toàn bộ thông tin liên hệ và khóa chat nội bộ cho tới khi đơn đã thanh toán thành công trên sàn (đã hiện thực trong RLS `order_messages` của bản demo); (2) Quyền lợi gói bảo vệ, giữ cọc minh bạch và điểm uy tín chỉ áp dụng cho đơn hoàn tất trên sàn.

---

## 2. Nhóm 2 — Tiếp thị số, Chỉ số đo lường, SEO và Định giá động (Chương 2)

### Q2.1. CTR, CPC, CPM, CPA, CR (và "CTC") là gì? Tính thế nào, đo bằng công cụ nào, số liệu lấy ở đâu?

| Chỉ số | Đo cái gì? | Công thức tính | Công cụ đo | Mục tiêu / Giá trị báo cáo & Xuất xứ | Ý nghĩa điều hành |
| --- | --- | --- | --- | --- | --- |
| **CTR** (Click-Through Rate) | Mức độ hấp dẫn của mẫu quảng cáo / kết quả tìm kiếm | $\text{Số lượt nhấp} / \text{Số lượt hiển thị}$ | Meta Ads Manager, TikTok Ads, Google Ads, Search Console | Mục tiêu **$\ge 1{,}5\%$** (Ch.2 Bảng 14 — mục tiêu kế hoạch) | CTR thấp → mẫu quảng cáo hoặc tệp đối tượng chưa đúng nỗi đau sinh viên, cần đổi nội dung/hình ảnh. |
| **CPC** (Cost Per Click) | Chi phí cho mỗi lượt nhấp đưa người dùng về website | $\text{Chi phí quảng cáo} / \text{Số lượt nhấp}$ | Ads Manager (Meta, TikTok, Google) | Tham khảo Facebook VN 2026: **600 – 1.500 đ/click** (*Thế Giới Di Động, 2026*); Ch.2 lấy **$\le 1.500$ đ** (giả định lập kế hoạch **1.000 đ** vì Meta không công bố CPC chuẩn theo quốc gia) | CPC vượt ngưỡng làm đội CPA. Ở Ch.6, CPC tối đa để giữ CPA $\le 20.000$ đ tại CR 3% là **600 đ**, nên phải chạy thử M0 (1 triệu đ) để đo số thật. |
| **CPM** (Cost Per Mille) | Chi phí cho 1.000 lượt hiển thị (giai đoạn Nhận biết) | $(\text{Chi phí} / \text{Số hiển thị}) \times 1.000$ | Meta Ads, TikTok Spark Ads | Tham khảo **3.500 – 8.000 đ / 1.000 hiển thị**, mùa cao điểm tăng 20–50% (*Thế Giới Di Động, 2026*) | Đánh giá độ đắt/rẻ của độ phủ thương hiệu trong 3 tuần đầu kỳ và 2 tuần trước thi. |
| **CPA** (Cost Per Acquisition / Action) | Chi phí để có **1 đơn thuê hoàn tất** từ quảng cáo | $\text{Chi phí QC} / \text{Số đơn} = \text{CPC} / \text{CR}$ | GA4 (`purchase`) + Meta Pixel/CAPI + TikTok Pixel + UTM | Ngưỡng dừng **$> 20.000$ đ/đơn** liên tục 7 ngày (Ch.2 Bảng 19–20). Tại CPC 1.000đ: CR 4% → 25.000đ (Ch.2); CR 3% → 33.333đ (Ch.6) | Nếu CPA > LTV đóng góp năm đầu (12.567đ ở Ch.6), quảng cáo lỗ → dừng nhóm yếu, chuyển sang SEO, giới thiệu, KOC (Kịch bản C). |
| **CR** (Conversion Rate) | Tỷ lệ lượt truy cập hoàn tất đơn thuê (hoặc đăng tin phía Cung) | $\text{Số đơn thanh toán} / \text{Tổng lượt truy cập}$ | GA4 (`purchase / session_start`) + đối chiếu bảng `orders` | Mục tiêu Ch.2: **$\ge 4\%$** (phễu 420/10.000 = 4,2%); Ch.6 lấy cơ sở thận trọng **3%** (300/10.000) | Phản ánh sức thuyết phục của trang chi tiết, giá, huy hiệu xác thực và quy trình đặt thuê. |
| **CTC** *(nếu hỏi theo cách viết trong `Luu_y.docx`)* | Có thể giảng viên hỏi **CPC** hoặc **Click-to-Conversion** (tỷ lệ chuyển đổi sau khi nhấp) | $\text{Số đơn chuyển đổi} / \text{Số lượt nhấp quảng cáo}$ | GA4 + UTM + Pixel | Tương đương bước chuyển đổi từ traffic quảng cáo về `purchase` (3%–4,2% trong phễu) | Giúp tách riêng chất lượng nguồn quảng cáo với lưu lượng tự nhiên (SEO/trực tiếp). |

### Q2.2. Các nguồn dữ liệu thị trường trong Chương 2 có đáng tin hay lỗi thời không?
- **Nguồn cập nhật 2025–2026:**
  - **DataReportal (Digital 2026: Vietnam, số liệu 10/2025):** 79,0 triệu danh tính người dùng MXH tại Việt Nam.
  - **Decision Lab (The Connected Consumer Q4/2025, qua Brands Vietnam & VietNamNet):** tỷ lệ dùng Facebook 94%, Zalo 89%, YouTube 87%, TikTok 77%; Facebook giảm sức hút với Gen Z trong khi Zalo thuộc nhóm ứng dụng không thể thiếu.
  - **Statista (2025):** >80% người dùng Internet Gen Z tại Việt Nam dùng TikTok.
  - **Khảo sát giá mua mới tháng 11/2026 (Bảng 9):** tra trực tiếp từ CellphoneS & Hoàng Hà Mobile (Casio fx-580VN X ≈ 745k), Lazada/Mua Thông Minh (Arduino Uno R3 ≈ 220k từ 13 nơi bán), Vietnam.vn (Raspberry Pi 5 ≈ 1,5 triệu), Thư viện UEL (giáo trình 64k–172k, trung vị 120k), riêng áo blouse 150k ghi rõ là *ước tính của nhóm*.
- **Điểm yếu của nguồn & cách khắc phục:** Giá CPC từ bài hướng dẫn phổ thông (*Thế Giới Di Động*) chỉ là khoảng tham khảo chung của nhiều ngành, không phải số đo riêng cho ngách thuê đồ sinh viên ĐHQG. Nhóm thừa nhận rõ đây là **giả định lập kế hoạch** và đặt đợt chạy thử **M0 (1 triệu đ, 2 tuần)** để thay bằng CPC/CTR thật.

### Q2.3. Giải thích công thức định giá động và vì sao không gây phản cảm "chặt chém" mùa thi?
- **Công thức (Ch.2 Bảng 10 — đã lập trình thật trong hàm PostgreSQL `quote_listing`):**
  $$P_{\text{thuê}} = \min\!\Big(\max\!\big(15.000;\; G_{\text{mới}} \times 7\% \times T_{\text{qđ}} \times K_{\text{mùa}} \times K_{\text{cc}} \times K_{\text{tt}}\big),\; 25\% \times G_{\text{mới}}\Big)$$
  - $T_{\text{qđ}}$ (giảm giá theo kỳ — phân biệt giá cấp 2): tuần 1 tính `1,0`; tuần 2–4 tính `0,8/tuần`; từ tuần 5 tính `0,6/tuần`. (Ví dụ 4 tuần: $1 + 3 \times 0{,}8 = 3{,}4$).
  - $K_{\text{tt}}$ (độ mới): $\ge 98\% \rightarrow 1{,}0$; $85\%\text{–}97\% \rightarrow 0{,}9$; $< 85\% \rightarrow 0{,}8$.
  - $K_{\text{mùa}}$: cao điểm `1,2` (3 tuần đầu kỳ, 2 tuần trước thi), bình thường `1,0`, nghỉ hè/Tết `0,8`.
  - $K_{\text{cc}}$ (tỷ lệ yêu cầu 7 ngày / tin trống cùng trường & danh mục): $< 0{,}5 \rightarrow 0{,}85$; $0{,}5\text{–}1{,}5 \rightarrow 1{,}0$; $> 1{,}5 \rightarrow 1{,}15$.
- **Ví dụ Arduino 220.000đ (4 tuần, độ mới 95% $\Rightarrow K_{\text{tt}}=0{,}9$):**
  - Mùa thường: $220.000 \times 7\% \times 3{,}4 \times 1{,}0 \times 1{,}0 \times 0{,}9 = 47.124 \rightarrow \mathbf{47.000\text{ đ}}$ (tiết kiệm 79%).
  - Mùa cao điểm: $1{,}2 \times 1{,}15 = 1{,}38$ bị **chặn còn `1,3`** $\rightarrow 61.261\text{ đ}$, vượt **trần 25%** ($55.000\text{ đ}$) $\Rightarrow$ chốt tối đa **55.000đ** (vẫn tiết kiệm 75%).
- **Chống "chặt chém" & đảm bảo đạo đức:** Chặn tích $K_{\text{mùa}} \times K_{\text{cc}} \in [0{,}8; 1{,}3]$, chặn trần 25% $G_{\text{mới}}$, không phân biệt giá cấp 1/3 theo từng cá nhân (mọi sinh viên thấy cùng 1 giá tại cùng thời điểm), và cho đặt trước sớm (early-bird) với giá mùa thường.

### Q2.4. Phễu chuyển đổi dự kiến rơi rụng nhiều nhất ở đâu? Tối ưu (CRO) thế nào?
- Hai điểm rơi rụng lớn nhất (Bảng 15–16):
  1. **Xem tin (`view_item`) → Bắt đầu đặt thuê (`begin_checkout`, 20%):** do lo rủi ro người lạ (79% lo hư hỏng/mất đồ, 21% sợ lừa đảo). *Giải pháp:* hiển thị huy hiệu "Chủ đồ đã xác thực", ảnh thật, số lượt đánh giá ngay trên thẻ và trang chi tiết.
  2. **Bắt đầu đặt thuê → Thanh toán (`purchase`, 60%):** do ngại bỏ tiền cọc lớn (37% chọn gói bảo vệ). *Giải pháp:* đặt **Gói bảo vệ 5.000đ** làm lựa chọn mặc định cho đồ $< 300.000$ đ và thanh toán VietQR nhanh.
- Đo bằng GA4 + Microsoft Clarity + quy ước UTM chuẩn (`utm_source`, `utm_medium`, `utm_campaign`, `utm_content`), xin phép cookie **Opt-in** theo luật bảo vệ dữ liệu cá nhân, không đưa email/SĐT vào URL.

---

## 3. Nhóm 3 — USP, Nhận diện thương hiệu và UI/UX (Chương 3)

### Q3.1. USP (Lợi điểm bán hàng độc nhất) của "Thuê nhanh" so với hội nhóm Facebook/Zalo là gì?
1. **Tìm đúng đồ theo mã môn & điểm nhận KTX trong vài giây** (khắc phục 54% sinh viên than bài Facebook/Zalo trôi nhanh, khó lọc).
2. **Gói bảo vệ 5.000đ miễn cọc lớn** cho thiết bị dưới 300.000đ, hoặc đặt cọc hoàn 100% qua sổ cái minh bạch cho đồ giá trị cao (khắc phục 37% ngại cọc lớn & 21% sợ bùng cọc).
3. **Định giá gợi ý minh bạch, trần tối đa 25% giá mới** (tiết kiệm $\ge 75\%$, giải quyết 12% chủ đồ ngại định giá).
4. **An toàn hai chiều:** xác thực sinh viên `.edu.vn` + thẻ SV, khóa thông tin liên hệ/chat trước thanh toán, chụp ảnh chứng cứ lúc nhận và trả đồ để admin đối chiếu khi có tranh chấp.

### Q3.2. Thiết kế Logo và hệ thống màu sắc thể hiện mô hình kinh doanh như thế nào?
- **Logo riêng (`Frontend/src/components/BrandLogo.tsx`):** Không chỉ là chữ đơn giản mà kết hợp 3 biểu tượng gắn với mô hình:
  1. **Mũ tốt nghiệp (Xanh Cobalt `#1E40AF`):** định vị đúng tệp người dùng sinh viên ĐHQG-HCM và tính học thuật, tin cậy.
  2. **Cuốn sách mở ở trung tâm:** đại diện trực tiếp cho tài sản giao dịch cốt lõi (giáo trình gốc, học cụ, thiết bị thực hành).
  3. **Mũi tên vòng tròn khép kín (Cam `#F97316` & Xanh `#1E40AF`):** biểu thị dòng luân chuyển **Kinh tế chia sẻ C2C** — đồ nhàn rỗi từ sinh viên khóa trên xoay vòng sang khóa dưới nhanh chóng.
- **Hệ màu 60–30–10 (Design System):** Xanh Cobalt (`#1E40AF`) làm nền tảng tin cậy & giá thuê; Cam năng động (`#F97316`) nổi bật riêng cho nút CTA chuyển đổi; Xanh lá (`#16A34A`) cho huy hiệu xác thực & tiết kiệm; Vàng hổ phách (`#D97706`) cho nhãn **Gói bảo vệ 5.000đ**; Đỏ (`#DC2626`) cho cảnh báo tranh chấp/bản quyền. Mọi trạng thái đều đi kèm nhãn chữ rõ ràng để đảm bảo khả năng tiếp cận (accessibility).

### Q3.3. Vì sao trang chủ làm theo mô hình Product-Led Landing Page (như Notion, Miro)?
- Thay vì trang giới thiệu toàn chữ dài dòng, **Product-Led Landing Page** cho sinh viên **chạm ngay vào giá trị sản phẩm trong 5 giây đầu tiên** mà chưa cần đăng nhập:
  - Ô lọc nhanh theo **mã môn (`EE2001`) + khu vực KTX** gắn liền với thẻ **Live Preview** đọc trực tiếp từ danh mục thật trên Supabase (hiển thị giá thuê 4 tuần, % tiết kiệm, huy hiệu xác thực, nhãn Gói bảo vệ 5.000đ).
  - Thanh trượt **Công cụ tính chi phí học kỳ** (1–8 món) so sánh trực tiếp mua mới vs thuê 4 tuần.
  - Dải 5 trường thành viên ĐHQG-HCM, quy trình 3 bước và lưới sản phẩm nổi bật dẫn thẳng vào `/product/:id` hoặc `/marketplace`.

### Q3.4. Trang quản trị riêng (`/admin`) có những tính năng kiểm soát nào đã hiện thực?
- Bảo vệ hai lớp: Frontend `Access admin` chặn người dùng thường ngay ở UI, Backend `adminMarket()` kiểm tra `profiles.is_admin` + PostgreSQL RLS & `private.is_admin()` chặn ở tầng dữ liệu.
- Gồm 6 thẻ KPI lấy từ dữ liệu thật (Thành viên, Tin được duyệt, Đơn thuê, Đơn hoàn tất, Tranh chấp mở, Giá trị thuê đã hoàn tất) và **4 tab kiểm soát**:
  1. **Hàng đợi duyệt:** duyệt/từ chối hồ sơ e-KYC (xem ảnh thẻ sinh viên qua URL ký tạm 5 phút từ bucket riêng tư) và duyệt/từ chối tin đăng (kèm cờ kiểm tra **Giáo trình gốc hợp pháp** vs **Cờ kiểm tra bản photo**).
  2. **Tranh chấp:** xem lý do khiếu nại, tổng tiền tạm giữ, đặt cạnh nhau ảnh lúc nhận / lúc trả / ảnh khiếu nại và ra quyết định *Quyết toán & hoàn cọc* hoặc *Bồi hoàn cho chủ đồ*.
  3. **Rút số dư:** duyệt chi hoặc từ chối (tự động ghi bút toán hoàn nguyên dương về số dư khả dụng).
  4. **Hệ số mùa:** điều chỉnh `K_mùa` trong biên `[0,8; 1,3]` (áp dụng cho báo giá mới, không làm thay đổi giá các đơn đã chốt).

### Q3.5. Kết quả kiểm thử khả dụng (UAT 30 sinh viên & điểm SUS) đã chạy chưa?
- **Trả lời thẳng:** Kế hoạch kiểm thử trên $n=30$ sinh viên (18 người thuê, 12 người cho thuê, 3 tác vụ, mục tiêu SUS $\ge 80/100$) ở Chương 3 Bảng 3.5 là **kế hoạch nghiệm thu đề xuất trước khi go-live thương mại**, **chưa tiến hành khảo sát UAT 30 sinh viên thật** trong khuôn khổ BTL.
- Những gì nhóm **đã kiểm chứng thực tế trên giao diện chạy thật**: kiểm thử E2E đầy đủ trên Chrome ở cả **Desktop 1.440 px** và **Mobile 390 px** (kiểm tra lọc `EE2001`, báo giá trực tiếp, luồng 4 vai trò tách phiên, ảnh tải đủ 100%, không tràn ngang trên 390 px, thanh điều hướng đáy 4 mục hoạt động và 0 lỗi console).

---

## 4. Nhóm 4 — Kiến trúc hệ thống, CSDL, API và Kiểm thử (Chương 4)

### Q4.1. Vì sao chọn Modular Monolith mà không dùng Microservices?
1. **Tải thực tế rất thấp:** Theo ước lượng tải đỉnh (Định luật Little, Bảng 4.2): kịch bản cơ sở S0 chỉ **70 phiên/giờ đỉnh $\approx 0{,}62\text{ req/s}$** (~6 phiên đồng thời); ngay cả khi mở rộng 5 cơ sở + đột biến $\times 30$ (S2) cũng chỉ **$\approx 18{,}7\text{ req/s}$** (~175 phiên đồng thời). Một máy chủ 2 vCPU / 4 GB sau Cloudflare dư sức gánh tải gấp nhiều lần.
2. **Toàn vẹn tiền & chống trùng lịch (ACID):** Luồng tạo đơn, duyệt lịch, ghi nhận thanh toán và tất toán sổ ví cần transaction ACID trên cùng một PostgreSQL; tách microservices kéo theo giao dịch phân tán/Saga dễ sai lệch tiền.
3. **Nhân lực & ngân sách nhỏ:** Đội lập trình chỉ 2 sinh viên và doanh thu kỳ đầu thấp (~1,76–2,5 triệu đ hoa hồng), vận hành nhiều service sẽ đội chi phí hạ tầng và công sức không cần thiết.
4. **Vẫn sẵn sàng mở rộng:** Các module tách ranh giới rõ (`market.mjs`, `admin.mjs`, `payments.mjs`, các hàm RPC riêng) để chỉ tách Notification / Search / Pricing khi đo được nút thắt thật.

### Q4.2. Vì sao kiến trúc Chương 4 ghi Next.js + NestJS + CloudFly nhưng bản Demo chạy React Vite + Express + Supabase?
- **Chương 4** thiết kế kiến trúc mục tiêu cho giai đoạn vận hành thương mại tại Việt Nam (Next.js SSR tối ưu SEO, NestJS Modular Monolith, Cloud nội địa CloudFly đáp ứng lưu dữ liệu trong nước).
- **Bản Demo BTL** ưu tiên đưa trọn vẹn logic nghiệp vụ thật chạy được ổn định với chi phí 0 đồng trong thời gian môn học:
  - Giữ đúng **PostgreSQL 17** làm hạt nhân (12 bảng `public`, 3 migration có phiên bản, 14 hàm RPC bảo mật `private.*`, khóa chống trùng lịch, sổ cái chỉ ghi thêm `wallet_entries`).
  - Dùng **Express (Node.js 22)** làm API tầng ứng dụng + phục vụ `/robots.txt` và `/sitemap.xml` (proxy qua Vite), xác thực JWT trên mọi route thành viên.
  - Dùng **React + TypeScript + Vite** giữ trọn Design System Chương 3 trên cả 1.440 px và 390 px.

### Q4.3. Hệ thống chống đặt trùng lịch (race condition) và đóng băng giá như thế nào?
- **Chống trùng lịch ở tầng PostgreSQL (`advance_order` & `create_order`):**
  - Khi chủ đồ duyệt đơn (`approve`), PostgreSQL thực hiện `SELECT 1 FROM public.listings WHERE id = o.listing_id FOR UPDATE` để **tuần tự hóa** mọi thao tác duyệt và xác nhận thanh toán trên cùng một thiết bị vật lý.
  - Sau khi giữ khóa dòng thiết bị, DB kiểm tra giao nhau nửa mở `[start_date, end_date)` (`start_date < o.end_date AND end_date > o.start_date`) với mọi đơn đang giữ lịch (`paid`, `active`, `return_pending`, `disputed`, hoặc `pending_payment` còn hạn). Nếu trùng, trả ngay mã `23P01` → HTTP `409 Conflict`.
  - Việc dùng khoảng nửa mở giúp ngày trả của người trước có thể trùng ngày nhận của người sau.
- **Đóng băng giá:** Khi `create_order` chạy, PostgreSQL gọi `quote_listing` và lưu cứng `rental_fee`, `protection_amount`, `total_amount` (cột sinh tự động), `platform_fee = round(rental_fee * 0.125)` vào bản ghi `orders`. Nếu sau đó Admin đổi `K_mùa`, giá các đơn cũ không bị thay đổi.
- **Chống gửi trùng đơn/rút tiền:** Ràng buộc `UNIQUE(renter_id, request_id)` trên `orders` và `UNIQUE(user_id, request_id)` trên `withdrawals` kèm `pg_advisory_xact_lock`.

### Q4.4. Các bài kiểm thử nào đã chạy thật, bài nào chỉ là kế hoạch đề xuất?
- **Đã chạy thật và đạt 100% trên bản demo:**
  1. **Kiểm thử CSDL (`Database/tests/rental_flow.sql`):** chạy trên PostgreSQL 17, kiểm tra RLS, công thức giá 47.000đ, idempotency, xung đột lịch, sai số tiền, đối soát lặp, chat hậu thanh toán, giới hạn số dư và trần mùa vụ.
  2. **Kiểm thử tích hợp API + Supabase cloud (`Backend/test/flows.test.mjs`, 2/2 pass):** đăng tin & duyệt, chặn sai quyền (`401`/`403`), chặn trùng lịch (`409`), chặn chat trước thanh toán (`403`), sai số tiền, đối soát lặp idempotent, giao nhận có ảnh chứng cứ, tất toán hoàn cọc + 41.125đ, đánh giá, rút tiền bị bác hoàn nguyên, và quyền truy cập ảnh e-KYC riêng tư.
  3. **Kiểm thử adapter thanh toán (`API from the third/payments.test.mjs`, 6/6 pass):** xác minh chữ ký webhook mẫu chính thức của payOS, từ chối payload bị sửa, khóa thời hạn, sinh mã QR, mở lại phiên thanh toán idempotent.
  4. **Kiểm thử giao diện E2E trên Chrome thật (Desktop 1.440 px & Mobile 390 px):** 4 browser context tách vai trò (Renter, Lender, Admin, Student chưa duyệt), trọn luồng tìm `EE2001` → báo giá → chuyển hướng `/login` → đặt thuê → duyệt → thanh toán demo → chat → nhận/trả kèm ảnh → quyết toán → ví → đánh giá → e-KYC & kiểm tra quyền ảnh → 4 tab Admin → 0 lỗi console, 0 ảnh vỡ, 0 tràn ngang trên 390 px.
- **Chưa chạy trong phạm vi BTL (chỉ là tiêu chí trước go-live ở Ch.4 & Ch.6):** kiểm thử tải `k6` (50 req/s), UAT 30 sinh viên/SUS, quét OWASP ZAP trên staging công khai, nhắc lịch tự động qua Zalo OA.

---

## 5. Nhóm 5 — Bảo mật và Tích hợp thanh toán trực tuyến (Chương 5)

### Q5.1. Hệ thống áp dụng các biện pháp bảo mật nào? Những biện pháp nào đã hiện thực trong demo?
- **Kiến trúc 5 lớp (Defense in Depth):** Biên mạng (Cloudflare WAF/DDoS) → Truyền tải (HTTPS/TLS 1.3, HSTS, CSP) → Ứng dụng (AuthN/AuthZ, chống OWASP Top 10:2025, rate limit) → Dữ liệu (RLS, bucket riêng tư, sổ cái chỉ ghi thêm) → Phục hồi (sao lưu + WAL, RPO $\le 15$ phút, RTO $\le 4$ giờ).
- **Các biện pháp đã hiện thực và kiểm chứng trực tiếp trên bản demo:**
  1. **Xác thực & phân quyền hai tầng:** Supabase Auth dùng **PKCE**; Backend kiểm tra JWT trên mọi route thành viên và chuyển tiếp chính JWT của người gọi xuống PostgREST để **PostgreSQL RLS** trên cả 12 bảng tiếp tục kiểm soát từng hàng dữ liệu (`A01 Broken Access Control`).
  2. **Chống sửa giá từ phía trình duyệt (`A06 Insecure Design`):** Client chỉ gửi `listingId`, `weeks`, `protectionType`; PostgreSQL tự tính giá từ `quote_listing`, Backend tự đọc số tiền/mã đơn từ DB trước khi tạo phiên thanh toán.
  3. **Bảo vệ dữ liệu nhạy cảm & ảnh thẻ SV (`A02`, `A04`):** Bucket `verification` và `evidence` đặt ở chế độ **private**, chỉ cấp **URL ký có thời hạn 5 phút** sau khi kiểm tra quyền (người nộp hoặc Admin; tài khoản khác gọi trực tiếp bị chặn 400/403). Thông tin công khai tách sang bảng `public_profiles`.
  4. **Toàn vẹn dữ liệu thanh toán & sổ ví (`A08`, `A10`):** Webhook payOS kiểm tra chữ ký **HMAC-SHA256** qua SDK, đối chiếu đúng đơn vị `VND`, mã đơn, số tiền, tham chiếu; chuỗi bí mật đối soát (`PAYMENT_SETTLEMENT_SECRET`) chỉ lưu ở máy chủ và đối chiếu bằng bản băm SHA-256 trong schema `private.settings` không công bố qua Data API; `wallet_entries` không cấp quyền `UPDATE`/`DELETE` cho user/API.
  5. **Chống Injection & XSS (`A05`):** Truy vấn tham số hóa qua PostgREST/RPC, kiểm tra đầu vào nghiêm ngặt (`input.mjs`), React tự escape chuỗi, header `X-Content-Type-Options: nosniff`, `Cache-Control: no-store`, CORS khóa đúng origin `FRONTEND_URL`.
- **Phần thuộc lộ trình triển khai thật (chưa bật trên demo local):** Cloudflare WAF/TLS Full (strict), Redis rate-limit, 2FA TOTP cho Admin, OTP email khi đổi tài khoản hoàn tiền, bật tùy chọn Leaked Password Protection của Supabase Auth (đã ghi nhận từ Security Advisor).

### Q5.2. Em tích hợp phương thức thanh toán gì? Đã làm thử hay triển khai thật chưa, từng bước và kết quả ra sao?
- **Thiết kế vận hành (Ch.5):** Kết hợp **VietQR qua payOS** (ưu tiên mặc định, 0đ–350đ/giao dịch) và **Ví MoMo** (phổ biến với sinh viên, có API hoàn tiền tự động).
- **Thực tế đã hiện thực trong mã nguồn:**
  - Đã xây dựng hoàn chỉnh module adapter **`API from the third/payments.mjs`** tích hợp SDK `@payos/node` và `qrcode`:
    1. *Bước 1 (Tạo/mở lại phiên):* Người thuê mở thanh toán sau khi chủ đồ duyệt (`pending_payment` còn hạn 15 phút). Backend lấy đúng `payment_code`, `total_amount`, `expires_at` từ PostgreSQL, gọi payOS tạo link + sinh ảnh VietQR PNG/dataURL; nếu bấm lặp thì gọi `get(orderCode)` để khôi phục đúng phiên cũ.
    2. *Bước 2 (Nhận webhook `POST /api/webhooks/payos`):* Xác minh chữ ký **HMAC-SHA256** bằng `checksumKey`, kiểm tra `code === '00'`, `currency === 'VND'`, loại bỏ mẫu đăng ký kênh của payOS, đối chiếu mã đơn và số tiền.
    3. *Bước 3 (Đối soát nguyên tử trong PostgreSQL):* Gọi RPC `settle_transfer` với khóa bí mật máy chủ → khóa dòng đơn & thiết bị (`FOR UPDATE`), chuyển trạng thái sang `paid`, mở khóa chat; gọi lặp cùng tham chiếu trả kết quả cũ (**idempotent**).
    4. *Bước 4 (Trang quay về):* `returnUrl`/`cancelUrl` chỉ dẫn về `/dashboard` để đọc trạng thái từ máy chủ, **tuyệt đối không đổi trạng thái đơn theo tham số URL**.
  - **Kết quả kiểm chứng đã đạt:**
    - Bộ kiểm thử adapter `payments.test.mjs` đạt **6/6 pass** (bao gồm vector chữ ký mẫu chính thức của payOS và phản hồi giả lập).
    - Toàn bộ vòng đời đối soát từ DB đến UI chạy thật ở chế độ **`PAYMENT_MODE=demo`** qua lệnh máy chủ `npm run demo:pay -- <mã> <số tiền>` (kiểm chứng cả từ chối sai số tiền, xử lý lặp idempotent và tự cập nhật giao diện sang **Chờ nhận đồ**).
  - **Nêu rõ giới hạn:** Chưa thực hiện giao dịch tiền thật qua payOS và chưa nối MoMo Sandbox thật vì cần tài khoản merchant/doanh nghiệp và khóa kênh riêng; khi nhóm có khóa chỉ cần cấu hình biến môi trường `PAYMENT_MODE=payos` + webhook HTTPS công khai mà không phải sửa luồng đơn.

### Q5.3. Vì sao đặt VietQR (payOS) làm mặc định dù MoMo có điểm chấm cao hơn một chút (4,20 vs 4,15)?
- Nhìn vào **Bảng 5.12 (Chương 5)**: phí ví điện tử tính theo phần trăm trên **toàn bộ tổng tiền thu, bao gồm cả tiền cọc hoàn lại**.
- Với đơn Arduino 4 tuần (tiền thuê 47.000đ, **hoa hồng 5.875đ**):
  - Nếu chọn gói bảo vệ 5.000đ (tổng 52.000đ): phí ví 1,5% = `780đ` (13% hoa hồng).
  - Nếu chọn đặt cọc 198.000đ (tổng 245.000đ): phí ví 1,5% = **`3.675đ`**, ăn mất **63% hoa hồng**!
- Trong khi đó VietQR qua payOS có phí **0đ** (với ngân hàng đối tác / 600 giao dịch miễn phí đầu) hoặc tối đa **350đ/giao dịch** ở gói PRO → giữ trọn biên đóng góp cho sàn.

### Q5.4. "Ví trung gian" có vi phạm quy định về ví điện tử của Ngân hàng Nhà nước không?
- Theo **Nghị định 52/2024/NĐ-CP**, chỉ tổ chức được NHNN cấp phép mới được cung ứng dịch vụ ví điện tử hoặc thu hộ/chi hộ.
- "Thuê nhanh" thiết kế "Ví trung gian" **không phải ví điện tử**: không cho nạp tiền trước, không lưu số dư để tiêu tự do, không chuyển tiền giữa các người dùng. Đây chỉ là **sổ cái kế toán theo từng đơn** (tiền thu qua cổng được cấp phép, giải ngân cho chủ đồ và hoàn cọc theo đúng đơn kết thúc). Khi vận hành thương mại quy mô lớn, nhóm chuyển khâu tạm giữ/chi trả sang dịch vụ thu hộ – chi hộ được cấp phép và tham vấn luật sư ngay ở GĐ4 (đã dự trù 2 triệu đ trong Chương 6).

### Q5.5. Làm sao chống tình trạng "đặt cọc rồi ôm luôn đồ không trả" và rủi ro vỡ quỹ gói bảo vệ?
- **Với đơn đặt cọc:** Đặt nguyên tắc `Tiền cọc = G_mới × K_tt` (giá trị thay thế). Ví dụ Arduino 220.000đ ($K_{\text{tt}}=0{,}9$): cọc `198.000đ` + tiền thuê `47.000đ` = **`245.000đ` > giá mua mới `220.000đ`**. Người thuê ôm đồ luôn bị lỗ, triệt tiêu động cơ chiếm đoạt. Quá hạn trả 72 giờ bị khóa tài khoản và xử lý cọc đền chủ đồ.
- **Với Gói bảo vệ (5.000đ – 10.000đ):** (1) Chỉ mở cho đồ $G_{\text{mới}} < 300.000\text{ đ}$ (đồ đắt như Casio 750k hay Raspberry Pi 1,5 triệu bắt buộc đặt cọc); (2) Hạn mức theo uy tín (tài khoản mới giữ tối đa 300.000đ giá trị đồ cùng lúc; sau $\ge 3$ đơn sạch mới lên 600.000đ); (3) 1 MSSV = 1 tài khoản e-KYC; (4) Kỳ 1 đưa **100% phí gói vào quỹ riêng** (không ghi doanh thu) — quỹ chịu được tỷ lệ tổn thất ~3%, vượt 3% tự động bật Kịch bản D bắt buộc đặt cọc.

---

## 6. Nhóm 6 — Hoạch định, Dự toán ngân sách, Nguồn giá và Khả năng sinh lời (Chương 6)

> **Lưu ý đặc biệt cho Nhóm 6:** Đây là phần giảng viên kiểm tra kỹ nhất về **nguồn gốc từng khoản tiền**, **liên kết giữa Chương 2 và Chương 6**, và **tính thực tế của khả năng sinh lời**.

### Q6.1. Quy mô quảng cáo ở đâu, ngân sách bao nhiêu, mỗi CPA tốn bao nhiêu?
- **Phạm vi ra mắt (GĐ5 — HK2 2026–2027):** Thí điểm tập trung tại **Trường ĐH Bách Khoa (Khu đô thị ĐHQG-HCM)** trước khi mở rộng sang 4 trường còn lại và cơ sở Lý Thường Kiệt.
- **Ngân sách tiếp thị kỳ ra mắt:** **10.000.000đ** (kế thừa Chương 2), chia thành:
  - **7.000.000đ quảng cáo trả phí:** Facebook/Instagram Ads 3,5 triệu (35%), TikTok/Spark Ads 2,0 triệu (20%), Google Search Ads 1,5 triệu (15%) — trong đó trích **1.000.000đ chạy thử M0** trong 2 tuần trước khi mở bán.
  - **3.000.000đ kênh cộng đồng & tối ưu:** Sự kiện offline + poster QR tại KTX 1,5 triệu (15%), KOC sinh viên 1,0 triệu (10%), thử nghiệm A/B 0,5 triệu (5%).
  - Cộng thêm quỹ thưởng giới thiệu (10.000đ/mỗi bên = 20.000đ/khách mới, trả sau đơn hoàn tất đầu tiên): `920.000đ` ở GĐ5 và `1.520.000đ` ở GĐ6.
  - GĐ6 (HK1 2027–2028) giảm quảng cáo trả phí xuống trần **4.000.000đ** nhờ SEO tích lũy và khách quay lại.
- **Chi phí mỗi CPA (đối chiếu Ch.2 & Ch.6):**
  - Công thức: $\text{CPA} = \text{CPC} \div \text{CR}$.
  - Với CPC giả định `1.000đ`: tại CR cơ sở **3%** (Ch.6) $\Rightarrow$ **CPA = 33.333đ/đơn**; tại CR **4,2%** (Ch.2) $\Rightarrow$ **CPA = 23.810đ/đơn**; tại CR bi quan **2%** $\Rightarrow$ **CPA = 50.000đ/đơn**.
  - **Phản biện thẳng thắn của Ch.6:** Mức CPA 33.333đ đã **vượt ngưỡng dừng 20.000đ** của Ch.2 và gấp **8 lần** đóng góp 1 đơn kỳ đầu (`4.189đ`). Do đó ngân sách 6 triệu đ còn lại **KHÔNG tự động tiêu hết**, mà bị khóa bởi **4 cổng giải ngân (Bảng 6.11)**: chỉ mở cổng M1 khi đợt chạy thử M0 chứng minh **CPC thật $\le 600\text{ đ}$**; nếu không đạt thì dừng quảng cáo trả phí, chỉ giữ retargeting và chuyển 50% sang KOC/thưởng giới thiệu/hội nhóm (Kịch bản C).

### Q6.2. Các bên cung cấp dịch vụ thứ ba là ai? Chi phí chính xác bao nhiêu và lấy nguồn ở đâu?

| Hạng mục / Bên thứ ba | Giá dùng trong dự toán | Nguồn trích dẫn & ngày tra cứu | Phân loại |
| --- | --- | --- | --- |
| **CloudFly** (máy chủ production 2 vCPU / 4 GB) | **484.000 đ/tháng** (440k + VAT) × 13 tháng = 6.292.000đ | `cloudfly.vn/en/cloud-server` (truy cập 07/12/2026); đối chiếu Viettel IDC 614k, HostingViet 230k | Giá niêm yết |
| **Bizfly Cloud** (máy chủ staging 1 vCPU / 1 GB) | **105.000 đ/tháng** (95k + VAT) × 14 tháng = 1.470.000đ | `bizflycloud.vn/en/cloud-vps` (Ch.4 Bảng 4.4) | Giá niêm yết |
| **Object Storage & sao lưu khác vùng** (~1,3 GB ảnh) | **100.000 đ/tháng** × 13 tháng = 1.300.000đ | Mức thận trọng (Ch.4 ước tính ~1,3 GB); chốt theo báo giá khi mua | Ước tính |
| **Tên miền** (`thuenhanh.vn`, `thue-nhanh.vn`, `thuenhanh.com`) | **1.930.000 đ** (`750k × 2 + 430k` năm đầu) | Bảng giá **Sapo** (07/12/2026) & **Thông tư 149/2026/TT-BTC** | Giá niêm yết |
| **Cloudflare, GitHub, Sentry, GA4, Microsoft Clarity** | **0 đ** (gói Free; Cloudflare Pro 20–25 USD/tháng chỉ bật theo mùa từ quỹ dự phòng) | `cloudflare.com/plans` (Ch.4 Bảng 4.4) | Giá niêm yết |
| **payOS (VietQR)** | **0 – 350 đ/giao dịch** (dự toán lấy mức thận trọng **350đ**; gói FREE-100 + PIONEER-500 miễn phí 600 lượt đầu, gói PRO từ 350đ/lượt) | `payos.vn` (đối chiếu 04/12 & 09/12/2026) | Giá niêm yết |
| **MoMo (Ví điện tử)** | Giả định **1,5%** trên tổng thu (30% đơn qua ví + 70% VietQR → bình quân **1.026 đ/đơn**) | MoMo không niêm yết công khai; tham khảo khoảng 0,5–2% từ bài so sánh **SePay (2026)** | Tham khảo ngành |
| **Zalo ZNS (ZBS Template Message)** | **330 đ/tin** (300đ + VAT) × 2 tin/đơn = **660 đ/đơn** | Bảng giá ZBS áp dụng từ 11/2026 qua **Adtek** (07/12/2026) | Giá niêm yết |
| **ACC Group (Dịch vụ kế toán & khai thuế)** | **880.000 đ/tháng** có phát sinh (800k + VAT); **550.000 đ** tháng chưa phát sinh → 11.110.000đ | `accgroup.vn/bang-gia-dich-vu-ke-toan-thue` (07/12/2026) | Giá niêm yết |
| **Đăng ký nhãn hiệu (1 nhóm dịch vụ)** | **1.400.000 đ** | **Luật Việt An (2026)** (phí nhà nước ≈ 1,36 triệu đ) | Giá niêm yết |
| **Đăng ký Sàn TMĐT (`online.gov.vn`)** | **0 đ** | Cổng thông tin Bộ Công Thương (không thu lệ phí) | Quy định nhà nước |
| **Pháp lý khác** (khắc dấu 300k, chữ ký số 1,5tr, công bố ĐKDN 100k, hóa đơn ĐT 500k, tư vấn luật sư 2tr) | **4.400.000 đ** (8,6% tổng chi tiền mặt) | **Ước tính** — ghi rõ trong Bảng 6.5 phải lấy ít nhất 2 báo giá trước GĐ4; chênh lệch bù từ dự phòng 10% | Ước tính minh bạch |
| **Supabase (trên bản Demo BTL hiện tại)** | **0 USD/tháng** gói Free (hạn mức 50.000 MAU; gói Pro từ 25 USD/tháng nếu nâng cấp) | `supabase.com/pricing` (đối chiếu 09/12/2026) | Giá niêm yết |
| **Công sức quy đổi của nhóm** (1.780 giờ: 1.220h xây dựng + 560h vận hành) | **30.000 đ/giờ** = 53.400.000đ (không chi tiền mặt, tính vào TCO/chi phí cơ hội) | Cao hơn lương tối thiểu giờ vùng I 2027 là **27.400đ/giờ** (**NĐ 399/2026/NĐ-CP**) | Quy đổi TCO |

### Q6.3. Tổng vốn cần bao nhiêu và em có chắc đạt lợi nhuận không?
- **Tổng ngân sách 14 tháng (12/2026 – 01/2028):**
  - Chi tiền mặt: **51.236.000đ** (đã gồm 10% dự phòng `4.657.000đ`).
  - Công sức quy đổi: **53.400.000đ** → Tổng chi phí sở hữu (**TCO**) ≈ **104,6 triệu đ**.
  - **Cơ chế giải ngân 2 đợt để giới hạn rủi ro:** Đợt 1 góp **30,5 triệu đ** chạy hết kỳ thí điểm đến cổng **G3 (30/06/2027)**; chỉ giải ngân đợt 2 (**14,5 triệu đ**) nếu đạt chỉ tiêu tại G3. Nếu rơi vào kịch bản bi quan thì dừng tại G3, **giới hạn lỗ tối đa ở 30,5 triệu đ**.
- **Trả lời thẳng câu hỏi "Có chắc đạt lợi nhuận không?":**
  - **KHÔNG có lãi trong 14 tháng đầu thí điểm.** Kịch bản cơ sở (793 đơn trong 14 tháng) cho doanh thu **6,94 triệu đ**, lỗ tiền mặt **~44,3 triệu đ** (vì chi phí cố định kế toán + hạ tầng + pháp lý + xây thị trường ban đầu lớn hơn nhiều hoa hồng từ 1 cơ sở).
  - **Kinh tế đơn vị (đơn Arduino 47.000đ):**
    - Hoa hồng 12,5% = `5.875đ` − phí cổng bình quân `1.026đ` − 2 tin ZNS `660đ` = **đóng góp `4.189đ/đơn`** ở kỳ 1 (chưa trích quỹ gói bảo vệ).
    - Từ kỳ 2 (khi tổn thất < 1%, giữ lại 50% quỹ gói bảo vệ = `+1.388đ/đơn`) $\Rightarrow$ **đóng góp ổn định `5.577đ/đơn`**.
  - **Điểm hòa vốn (trạng thái ổn định):**
    - Chi phí cố định năm = Hạ tầng 8,27tr + Kế toán 10,56tr + Tên miền & HĐĐT 2,43tr + Tiếp thị duy trì 8tr = **29,26 triệu đ/năm**.
    - Sản lượng hòa vốn: $Q_{\text{hòa vốn}} = 29{,}26\text{ triệu} \div 5.577 \approx \mathbf{5.247\text{ đơn/năm}} \approx \mathbf{2.623\text{ đơn/học kỳ}}$.
    - Tương đương quy mô **~5 cơ sở/trường ĐHQG**, mỗi trường ~525 đơn/kỳ (vẫn nằm dưới mức tải S2 của 1 máy chủ).
  - **Phân tích độ nhạy (chứng minh không lạc quan mù quáng):**
    - Nếu tính lương vận hành (14h/tuần × 40 tuần = 16,8tr/năm) → điểm hòa vốn tăng lên **~8.260 đơn/năm**.
    - Nếu giá trị đơn bình quân tụt về `37.747đ` (do sinh viên thuê giáo trình 30k nhiều hơn kit 47k) → đóng góp kỳ đầu giảm còn `3.032đ/đơn` → khắc phục bằng **combo theo môn** (nâng đơn lên 55k + hoa hồng 15% sẽ hạ điểm hòa vốn xuống còn **~3.680 đơn/năm**).

### Q6.4. Lịch triển khai tránh rủi ro Tết Nguyên đán và kiểm soát tiến độ thế nào?
- Lịch bám 3 mốc cứng: (1) Demo môn học `14/12/2026` → nộp hồ sơ ĐKDN ngay; (2) Nghỉ Tết Đinh Mùi `04/02 – 10/02/2027` → nộp hồ sơ Sàn TMĐT từ `11/01/2027` (mở chế độ chỉ đăng tin để gom $\ge 300$ tin và cho Bộ Công Thương thẩm định), chốt xác nhận & khóa thanh toán trước `03/02/2027`; (3) Go-live đúng tuần đầu HK2 `22/02/2027` sau khi giao dịch thử thật 1.000đ ở `T−3`.
- Dùng **Agile/Scrum** (4 sprint × 2 tuần + 1 tuần ổn định), ma trận **RACI** (mỗi dòng đúng 1 người `A`), giảm công suất lập kế hoạch còn **50%** trong tuần thi, có bảng **13 rủi ro (DA1–DA5, SP1–SP3, KD1–KD6)** kèm ngưỡng kích hoạt và người chịu trách nhiệm.

---

## 7. Kịch bản chạy Demo trực tiếp không vấp lỗi (5–7 phút)

### 7.1. Chuẩn bị trước khi lên trình bày (kiểm tra 5 phút trước giờ)
1. Mở sẵn **2 terminal** tại thư mục gốc `Project Demo`:
   - Terminal 1 (Backend): `npm.cmd run start --prefix '.\Backend'` → kiểm tra `http://localhost:4000/api/health` trả `{"status":"ok","paymentMode":"demo"}`.
   - Terminal 2 (Frontend): `npm.cmd run dev --prefix '.\Frontend' -- --host localhost --strictPort` → mở đúng origin `http://localhost:5173`.
   - Terminal 3 (Chờ chạy `demo:pay`): `Set-Location '.\Backend'`.
2. Mở **3 profile trình duyệt hoặc cửa sổ ẩn danh riêng biệt** (để không đè phiên Supabase của nhau) lấy tài khoản từ `Backend/.env.demo` (không chiếu file `.env.demo` lên màn hình!):
   - **Cửa sổ 1 (Khách → Người thuê):** mở `http://localhost:5173`.
   - **Cửa sổ 2 (Chủ thiết bị):** đăng nhập sẵn ở `http://localhost:5173/dashboard?tab=lender`.
   - **Cửa sổ 3 (Quản trị viên):** đăng nhập sẵn ở `http://localhost:5173/admin`.

### 7.2. Trình tự 7 bước trình diễn mượt
1. **Trang chủ Product-Led (`/`):** Chỉ vào Logo, ô lọc nhanh `EE2001` + `KTX Khu B`, thẻ Live Preview Arduino (47.000đ / 4 tuần, tiết kiệm 79%) và thanh trượt tính tiết kiệm. Bấm **Lọc nhanh** sang `/marketplace`.
2. **Chợ & Chi tiết (`/marketplace` → `/product/...`):** Mở `Kit thực hành Arduino Uno R3 • EE2001`. Đổi thời hạn thuê `1 tuần` ↔ `4 tuần` để thấy báo giá động lấy trực tiếp từ PostgreSQL; chỉ rõ lựa chọn **Gói bảo vệ 5.000đ** vs **Đặt cọc hoàn lại** (có thể mở thêm Casio fx-580VN X giá 750.000đ để chứng minh gói bảo vệ bị ẩn với đồ $\ge 300.000$ đ).
3. **Chặn chưa đăng nhập & Đặt thuê:** Bấm **Tiếp tục đặt thuê** khi chưa đăng nhập → tự chuyển về `/login?next=...`. Đăng nhập tài khoản **Người thuê**, chọn ngày tương lai, giờ hẹn, bấm **Gửi yêu cầu thuê** → đơn vào trạng thái **Chờ chủ đồ duyệt**.
4. **Chủ đồ duyệt lịch (Cửa sổ 2):** Bấm **Làm mới** → bấm **Duyệt cho thuê** → đơn sang **Chờ thanh toán** (giữ lịch 15 phút, chống trùng lịch).
5. **Thanh toán mô phỏng phía máy chủ (Cửa sổ 1 + Terminal 3):** Người thuê bấm **Làm mới** → **Mở thanh toán QR** → đọc đúng `<mã>` và `<số tiền>` đang hiện trên màn hình → chạy lệnh:
   ```powershell
   npm.cmd run demo:pay -- <ma-thanh-toan> <so-tien-VND>
   ```
   Bấm **Kiểm tra trạng thái** → đơn chuyển **Chờ nhận đồ**, mở khóa **Chat nội bộ** (chứng minh trước thanh toán chat bị khóa).
6. **Giao nhận có ảnh & Quyết toán (Cửa sổ 1 ↔ Cửa sổ 2):** Người thuê bấm **Xác nhận đã nhận đồ** → **Báo đã trả đồ**; Chủ đồ bấm **Làm mới** → **Xác nhận trả & quyết toán** → đơn sang **Đã hoàn tất**. Mở tab **Lịch sử ví** ở cả hai phía để chứng minh bút toán **41.125đ** cho chủ đồ (đã trừ hoa hồng 12,5% = 5.875đ) và hoàn cọc (nếu chọn cọc).
7. **Cổng quản trị & Phân quyền (Cửa sổ 3 + Cửa sổ 1):** Mở `/admin` ở Cửa sổ 3 giới thiệu 6 KPI thật, 4 tab kiểm duyệt / tranh chấp / rút số dư / hệ số mùa; sau đó thử gõ `/admin` trên Cửa sổ 1 (tài khoản thường) để chứng minh bị từ chối truy cập ngay lập tức.

---

## Liên kết tài liệu dự án

[Frontend README](Frontend/README.md) · [Backend README](Backend/README.md) · [Database README](Database/README.md) · [Google OAuth và payOS](API%20from%20the%20third/README.md) · [Bàn giao dự án](BAN-GIAO-THUE-NHANH.md)
