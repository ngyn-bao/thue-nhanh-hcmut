import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { CatalogState } from '../components/Screen';
import { ProductCard } from '../components/ProductCard';
import { useApp } from '../context/AppContext';
import { calculateSavingsPercent, formatVnd } from '../utils/format';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { products, setSelectedCampus } = useApp();

  const [courseQuery, setCourseQuery] = useState('EE2001');
  const [heroCampus, setHeroCampus] = useState('KTX Khu B');
  const [itemCount, setItemCount] = useState(4);

  const previewProduct = useMemo(() => {
    const q = courseQuery.trim().toLowerCase();
    if (!q) return products[0];
    return (
      products.find(
        (p) =>
          p.courseCode.toLowerCase().includes(q) ||
          p.title.toLowerCase().includes(q)
      ) || products[0]
    );
  }, [courseQuery, products]);

  const buyCost = itemCount * 220000;
  const rentCost = itemCount * 47000;
  const savedAmount = buyCost - rentCost;

  const handleQuickFilter = (e: React.FormEvent) => {
    e.preventDefault();
    setSelectedCampus(heroCampus);
    navigate(`/marketplace?q=${encodeURIComponent(courseQuery)}&campus=${encodeURIComponent(heroCampus)}`);
  };

  const featuredProducts = products.slice(0, 3);

  return (
    <div className="min-h-screen w-full bg-surface-soft flex flex-col">
      <Navbar variant="landing" />

      <main id="top" className="flex-1 flex flex-col">
        {/* Section 1: Interactive Hero */}
        <section className="w-full bg-surface border-b border-outline py-space-12 px-space-6">
          <div className="max-w-[1200px] w-full mx-auto grid grid-cols-12 gap-space-8 items-center">
            {/* Left Hero Column (7 cols) */}
            <div className="col-span-7 flex flex-col gap-space-6">
              <span className="inline-flex items-center gap-space-1.5 px-space-3 py-space-1.5 rounded-full bg-primary-container text-primary self-start">
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  school
                </span>
                <span className="font-caption text-caption">
                  Nền tảng C2C dành riêng cho sinh viên ĐHQG-HCM
                </span>
              </span>

              <h1 className="font-h1 text-h1 text-on-surface text-balance">
                Thuê thiết bị học tập trong 3 phút – Tiết kiệm đến 80% tại ĐHQG-HCM
              </h1>

              {/* Instant Interactive Search / Filter Bar */}
              <form
                onSubmit={handleQuickFilter}
                className="bg-surface-soft border border-outline rounded-md p-space-2 flex items-center gap-space-2"
              >
                <div className="flex-1 flex items-center gap-space-2 px-space-2">
                  <span className="material-symbols-outlined text-[20px] text-primary shrink-0" aria-hidden="true">
                    search
                  </span>
                  <input
                    id="hero-course-input"
                    type="text"
                    value={courseQuery}
                    onChange={(e) => setCourseQuery(e.target.value)}
                    aria-label="Mã môn học hoặc tên thiết bị"
                    placeholder="Nhập mã môn (VD: EE2001, CH1003, MT1003)..."
                    className="w-full h-10 border-0 bg-transparent text-body font-body text-on-surface focus:outline-none p-0"
                  />
                </div>
                <div className="h-6 w-px bg-outline shrink-0" />
                <select
                  id="hero-campus-select"
                  value={heroCampus}
                  onChange={(e) => setHeroCampus(e.target.value)}
                  aria-label="Chọn khu vực giao nhận"
                  className="h-10 border-0 bg-transparent text-body-medium font-body text-on-surface focus:outline-none pr-space-4 cursor-pointer"
                >
                  <option value="Toàn khu ĐHQG-HCM">Toàn khu ĐHQG-HCM</option>
                  <option value="KTX Khu B">KTX Khu B</option>
                  <option value="KTX Khu A">KTX Khu A</option>
                  <option value="Cổng ĐH Bách Khoa">ĐH Bách Khoa</option>
                  <option value="Thư viện Trung tâm">Thư viện Trung tâm</option>
                </select>
                <button
                  type="submit"
                  className="h-10 px-space-4 rounded bg-primary text-on-primary inline-flex items-center justify-center shrink-0 hover:opacity-95 transition-opacity"
                >
                  <span className="font-body text-body-medium">Lọc nhanh</span>
                </button>
              </form>

              {/* Dual CTAs */}
              <div className="flex items-center gap-space-4">
                <Link
                  to="/marketplace"
                  className="h-11 px-space-6 rounded bg-accent text-on-accent inline-flex items-center justify-center gap-space-2 hover:opacity-95 transition-colors duration-state-change"
                >
                  <span className="font-title text-card-title">Tìm thuê đồ ngay</span>
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    arrow_forward
                  </span>
                </Link>
                <Link
                  to="/create-listing"
                  className="h-11 px-space-6 rounded bg-primary text-on-primary inline-flex items-center justify-center gap-space-2 hover:opacity-95 transition-colors duration-state-change"
                >
                  <span className="font-title text-card-title">Đăng đồ nhàn rỗi</span>
                </Link>
              </div>
            </div>

            {/* Right Hero Column: Live Interactive Preview Card (5 cols) */}
            <div className="col-span-5"><CatalogState/>{previewProduct ? (
              <div className="bg-surface border-2 border-primary rounded-lg p-space-5 shadow-sm flex flex-col gap-space-4">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-space-1.5 px-space-2.5 py-space-1 rounded-full bg-success-container text-on-success-container">
                    <span className="material-symbols-outlined text-[14px] text-success icon-filled" aria-hidden="true">
                      verified
                    </span>
                    <span className="font-caption text-caption">{previewProduct.owner.verified ? 'Chủ đồ đã xác thực' : 'Thiết bị đang cho thuê'}</span>
                  </span>
                  {previewProduct.hasInsurance5k && (
                    <span className="inline-flex items-center gap-space-1 px-space-2.5 py-space-1 rounded-full bg-warning-container text-on-warning-container">
                      <span className="material-symbols-outlined text-[14px] text-warning icon-filled" aria-hidden="true">
                        shield
                      </span>
                      <span className="font-caption text-caption">Gói bảo vệ 5.000đ</span>
                    </span>
                  )}
                </div>

                <div className="aspect-[16/10] w-full rounded-md overflow-hidden bg-surface-container border border-outline">
                  <img
                    src={previewProduct.images[0]}
                    alt={previewProduct.title}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex flex-col gap-space-2">
                  <h2 className="font-h2 text-h2 text-on-surface tabular-nums">
                    {previewProduct.title} – {formatVnd(previewProduct.priceFourWeeks)} / 4 tuần
                  </h2>
                  <div className="flex items-center justify-between p-space-3 rounded bg-primary-container border border-primary/20">
                    <span className="font-body text-body-medium text-on-primary-container tabular-nums">
                      Mua mới {formatVnd(previewProduct.retailPrice)} (Tiết kiệm{' '}
                      {calculateSavingsPercent(
                        previewProduct.priceFourWeeks,
                        previewProduct.retailPrice
                      )}
                      %)
                    </span>
                    <Link
                      to={`/product/${previewProduct.id}`}
                      className="font-body text-body-medium text-primary underline shrink-0"
                    >
                      Xem chi tiết
                    </Link>
                  </div>
                </div>
              </div>
            ) : <p className="muted">Thiết bị được duyệt sẽ xuất hiện tại đây.</p>}</div>
          </div>
        </section>

        {/* Section 2: Social Proof Strip */}
        <section className="w-full bg-surface-soft border-b border-outline py-space-6 px-space-6">
          <div className="max-w-[1200px] w-full mx-auto flex items-center justify-between gap-space-6">
            <div className="flex items-center gap-space-3 flex-wrap">
              <span className="font-caption text-caption text-on-surface-variant">
                Thành viên ĐHQG-HCM:
              </span>
              {[
                'ĐH Bách Khoa',
                'ĐH KHTN',
                'ĐH CNTT',
                'ĐH KHXH&NV',
                'ĐH Kinh tế – Luật',
              ].map((uni) => (
                <span
                  key={uni}
                  className="font-body text-body-medium px-space-3 py-space-1.5 rounded bg-surface border border-outline text-on-surface"
                >
                  {uni}
                </span>
              ))}
            </div>

            <div className="flex items-center gap-space-3 shrink-0">
              <span className="font-caption text-caption px-space-3 py-space-1.5 rounded-full bg-primary-container text-primary">
                Đăng tin miễn phí
              </span>
              <span className="font-caption text-caption px-space-3 py-space-1.5 rounded-full bg-success-container text-on-success-container">
                Giao nhận trong khu đại học
              </span>
            </div>
          </div>
        </section>

        {/* Section 3: 3-Step Interactive Product Showcase */}
        <section className="w-full bg-surface border-b border-outline py-space-12 px-space-6">
          <div className="max-w-[1200px] w-full mx-auto flex flex-col gap-space-8">
            <div className="flex flex-col gap-space-2">
              <span className="font-caption text-caption text-primary">
                QUY TRÌNH THUÊ ĐỒ THÔNG MINH
              </span>
              <h2 className="font-h1 text-h1 text-on-surface">
                3 bước thuê thiết bị không lo cọc lớn
              </h2>
            </div>

            <div className="grid grid-cols-3 gap-space-6">
              <div className="bg-surface-soft border border-outline rounded-lg p-space-6 flex flex-col gap-space-3">
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-primary text-on-primary">
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    filter_alt
                  </span>
                </span>
                <h3 className="font-h2 text-h2 text-on-surface">
                  (1) Lọc theo trường &amp; môn học
                </h3>
                <p className="font-body text-body text-on-surface-variant">
                  Tìm chính xác Kit Arduino, áo blouse, giáo trình theo mã môn và khu vực KTX gần
                  bạn nhất.
                </p>
              </div>

              <div className="bg-warning-container border border-warning rounded-lg p-space-6 flex flex-col gap-space-3">
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-warning text-on-primary">
                  <span className="material-symbols-outlined text-[20px] icon-filled" aria-hidden="true">
                    shield
                  </span>
                </span>
                <h3 className="font-h2 text-h2 text-on-warning-container">
                  (2) Chọn gói bảo vệ 5.000đ miễn cọc lớn (đồ &lt; 300.000đ)
                </h3>
                <p className="font-body text-body text-on-warning-container">
                  Không cần bỏ ra vài trăm nghìn tiền cọc đầu kỳ; chỉ 5.000đ phí bảo vệ hư hỏng
                  nhẹ.
                </p>
              </div>

              <div className="bg-surface-soft border border-outline rounded-lg p-space-6 flex flex-col gap-space-3">
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-success text-on-primary">
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    verified_user
                  </span>
                </span>
                <h3 className="font-h2 text-h2 text-on-surface">
                  (3) Nhận đồ tại sảnh KTX &amp; hoàn cọc &lt;= 24h
                </h3>
                <p className="font-body text-body text-on-surface-variant">
                  Gặp trực tiếp tại Sảnh BA4 KTX Khu B hoặc Thư viện Trung tâm; tiền thuê tạm giữ
                  Escrow an toàn.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Section 4: Savings Calculator & Featured Listings */}
        <section id="savings-calculator" className="w-full bg-surface-soft py-space-12 px-space-6">
          <div className="max-w-[1200px] w-full mx-auto flex flex-col gap-space-10">
            {/* Interactive Savings Calculator */}
            <div className="bg-surface border border-outline rounded-lg p-space-8 grid grid-cols-12 gap-space-8 items-center">
              <div className="col-span-7 flex flex-col gap-space-4">
                <span className="font-caption text-caption text-primary">
                  CÔNG CỤ TÍNH CHI PHÍ HỌC KỲ
                </span>
                <h2 className="font-h1 text-h1 text-on-surface">
                  So sánh mua mới và thuê trong 4 tuần
                </h2>
                <div className="flex flex-col gap-space-2">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="calc-items-slider"
                      className="font-body text-body-medium text-on-surface"
                    >
                      Ví dụ mỗi món có giá mua 220.000đ và tiền thuê 47.000đ. Chọn số món để so sánh.
                    </label>
                    <span className="font-title text-card-title text-primary tabular-nums">
                      {itemCount} món
                    </span>
                  </div>
                  <input
                    id="calc-items-slider"
                    type="range"
                    min={1}
                    max={8}
                    value={itemCount}
                    onChange={(e) => setItemCount(parseInt(e.target.value, 10))}
                    className="w-full accent-primary cursor-pointer"
                  />
                  <div className="flex items-center justify-between text-on-surface-variant">
                    <span className="font-caption text-caption">1 món</span>
                    <span className="font-caption text-caption">8 món</span>
                  </div>
                </div>
              </div>

              <div className="col-span-5 bg-primary-container border border-primary/20 rounded-md p-space-6 flex flex-col gap-space-3">
                <div className="flex items-center justify-between">
                  <span className="font-body text-body text-on-primary-container">
                    Nếu mua mới toàn bộ:
                  </span>
                  <span className="font-body text-body-medium text-on-surface-variant line-through tabular-nums">
                    {formatVnd(buyCost)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-body text-body text-on-primary-container">
                    Tiền thuê 4 tuần, chưa gồm gói bảo vệ hoặc cọc
                  </span>
                  <span className="font-price text-price text-primary tabular-nums">
                    {formatVnd(rentCost)}
                  </span>
                </div>
                <div className="border-t border-primary/20 pt-space-3 flex items-center justify-between">
                  <span className="font-title text-card-title text-on-primary-container">
                    Bạn tiết kiệm được:
                  </span>
                  <span className="font-price text-price-lg px-space-2.5 py-space-1 rounded bg-success-container text-on-success-container tabular-nums">
                    {formatVnd(savedAmount)}
                  </span>
                </div>
              </div>
            </div>

            {/* 3-Column Featured Listings Grid */}
            <div className="flex flex-col gap-space-6">
              <div className="flex items-center justify-between">
                <h2 className="font-h1 text-h1 text-on-surface">
                  Thiết bị nổi bật tại ĐHQG-HCM
                </h2>
                <Link
                  to="/marketplace"
                  className="font-body text-body-medium text-primary hover:underline"
                >
                  Xem tất cả {products.length} tin đăng →
                </Link>
              </div>

              <div className="grid grid-cols-3 gap-space-6 items-stretch">
                {featuredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} priceMode="4weeks" />
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer variant="compact" />
    </div>
  );
};
