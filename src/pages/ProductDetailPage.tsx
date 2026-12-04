import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { useApp } from '../context/AppContext';
import { ProtectionType } from '../types';
import { formatVnd } from '../utils/format';

const PICKUP_CHIPS = [
  'Sảnh KTX Khu B',
  'Thư viện Trung tâm ĐHQG',
  'Cổng ĐH Bách Khoa',
];

export const ProductDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { products, seasonalMultiplier } = useApp();

  const product = products.find((p) => p.id === id) || products[0];

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [weeks, setWeeks] = useState<1 | 2 | 4>(4);
  const [startDate, setStartDate] = useState('04/12/2026');
  const [endDate, setEndDate] = useState('01/01/2027');
  const [pickupPoint, setPickupPoint] = useState(PICKUP_CHIPS[0]);
  const [protection, setProtection] = useState<ProtectionType>(
    product.hasInsurance5k ? 'insurance_5k' : 'escrow_deposit'
  );

  const rentalFee =
    weeks === 4 ? product.priceFourWeeks : product.pricePerWeek * weeks;
  const protectionAmount =
    protection === 'insurance_5k' ? 5000 : product.depositAmount;
  const totalAmount = rentalFee + protectionAmount;
  const ceilingPrice = Math.round(product.retailPrice * 0.25);

  const handleWeeksChange = (w: 1 | 2 | 4) => {
    setWeeks(w);
    if (w === 1) setEndDate('11/12/2026');
    else if (w === 2) setEndDate('18/12/2026');
    else setEndDate('01/01/2027');
  };

  const handleBookNow = () => {
    navigate(`/checkout/${product.id}`, {
      state: {
        weeks,
        startDate,
        endDate,
        pickupPoint,
        protectionType: protection,
        rentalFee,
        protectionAmount,
        totalPaid: totalAmount,
      },
    });
  };

  return (
    <div className="min-h-screen w-full bg-surface-soft flex flex-col">
      <Navbar variant="marketplace" />

      <main className="flex-1 py-space-6 px-space-6 flex flex-col gap-space-6">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="max-w-[1200px] w-full mx-auto flex items-center gap-space-2 text-on-surface-variant"
        >
          <Link to="/marketplace" className="font-body text-body hover:text-primary">
            Trang chủ
          </Link>
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
            chevron_right
          </span>
          <Link to="/marketplace" className="font-body text-body hover:text-primary">
            {product.category}
          </Link>
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
            chevron_right
          </span>
          <span className="font-body text-body-medium text-on-surface">
            {product.title}
          </span>
        </nav>

        {/* 2-Column Asymmetric Layout */}
        <div className="max-w-[1200px] w-full mx-auto grid grid-cols-[680px_488px] gap-space-8 items-start">
          {/* Left Column (680px) */}
          <div className="w-full flex flex-col gap-space-6">
            {/* Product Gallery */}
            <section className="bg-surface border border-outline rounded-md p-space-4 flex flex-col gap-space-3">
              <div className="aspect-[16/10] w-full rounded overflow-hidden bg-surface-container">
                <img
                  src={product.images[activeImageIndex] || product.images[0]}
                  alt={product.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="grid grid-cols-4 gap-space-3">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImageIndex(idx)}
                    className={`aspect-[4/3] rounded overflow-hidden border-2 transition-colors ${
                      activeImageIndex === idx
                        ? 'border-primary'
                        : 'border-outline hover:border-primary'
                    }`}
                  >
                    <img
                      src={img}
                      alt={`${product.title} ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </section>

            {/* Item Condition & Specs Card */}
            <section className="bg-surface border border-outline rounded-md p-space-6 flex flex-col gap-space-4">
              <h1 className="font-h1 text-h1 text-on-surface text-balance">
                {product.title} (Độ mới {product.conditionPercent}% – Giá tham chiếu mới{' '}
                {formatVnd(product.retailPrice)})
              </h1>
              <div className="grid grid-cols-3 gap-space-4 pt-space-2 border-t border-outline">
                <div className="flex flex-col gap-space-1">
                  <span className="font-caption text-caption text-on-surface-variant">Độ mới</span>
                  <span className="font-body text-body-medium text-on-surface">
                    {product.conditionPercent}% (Hoạt động chuẩn)
                  </span>
                </div>
                <div className="flex flex-col gap-space-1">
                  <span className="font-caption text-caption text-on-surface-variant">Môn học</span>
                  <span className="font-body text-body-medium text-on-surface">
                    {product.courseName} ({product.courseCode})
                  </span>
                </div>
                <div className="flex flex-col gap-space-1">
                  <span className="font-caption text-caption text-on-surface-variant">
                    Phụ kiện đi kèm
                  </span>
                  <span className="font-body text-body-medium text-on-surface">
                    {product.accessories}
                  </span>
                </div>
              </div>
            </section>

            {/* Lender Trust Profile Card */}
            <section className="bg-surface border border-outline rounded-md p-space-6 flex flex-col gap-space-4">
              <div className="flex items-center justify-between gap-space-4">
                <div className="flex items-center gap-space-3">
                  <div className="w-12 h-12 rounded-full overflow-hidden shrink-0 border border-outline">
                    <img
                      src={product.owner.avatar}
                      alt={product.owner.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex flex-col gap-space-1">
                    <div className="flex items-center gap-space-2">
                      <h2 className="font-title text-card-title text-on-surface">
                        {product.owner.name} • SV {product.owner.university}
                      </h2>
                      <span className="inline-flex items-center gap-space-1 px-space-2 py-space-1 rounded-full bg-success-container text-on-success-container">
                        <span className="material-symbols-outlined text-[13px] text-success icon-filled" aria-hidden="true">
                          verified
                        </span>
                        <span className="font-caption text-caption">Đã xác thực SV (.edu.vn)</span>
                      </span>
                    </div>
                    <div className="flex items-center gap-space-2 text-on-surface-variant">
                      <span className="material-symbols-outlined text-[16px] text-warning icon-filled" aria-hidden="true">
                        star
                      </span>
                      <span className="font-body text-body-medium text-on-surface tabular-nums">
                        {product.owner.rating} ★ ({product.owner.rentalCount} lượt cho thuê)
                      </span>
                      <span className="font-caption text-caption">
                        • {product.owner.responseTime}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Recent Student Reviews */}
              <div className="border-t border-outline pt-space-4 flex flex-col gap-space-3">
                <h3 className="font-body text-body-medium text-on-surface">
                  Đánh giá từ sinh viên đã thuê
                </h3>
                {product.reviews.length > 0 ? (
                  <div className="grid grid-cols-2 gap-space-4">
                    {product.reviews.map((rev) => (
                      <div
                        key={rev.id}
                        className="bg-surface-soft border border-outline rounded p-space-3 flex flex-col gap-space-1"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-body text-body-medium text-on-surface">
                            {rev.author} • {rev.university}
                          </span>
                          <span className="font-caption text-caption bg-warning-container text-on-warning-container px-space-2 py-space-1 rounded-full">
                            {rev.rating.toFixed(1)} ★
                          </span>
                        </div>
                        <p className="font-body text-body text-on-surface-variant">{rev.comment}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="font-body text-body text-on-surface-variant">
                    Thiết bị mới đăng • Chủ đồ đã hoàn tất xác thực Student e-KYC 2 bước.
                  </p>
                )}
              </div>
            </section>
          </div>

          {/* Right Sticky Booking Card (488px) */}
          <aside className="sticky top-24 w-full bg-surface border border-outline rounded-md shadow-sm p-space-6 flex flex-col gap-space-6">
            {/* Price Header */}
            <div className="flex flex-col gap-space-1.5 border-b border-outline pb-space-4">
              <div className="flex items-baseline gap-space-2">
                <span className="font-price text-price-lg text-primary tabular-nums">
                  {formatVnd(rentalFee)} / {weeks} tuần
                </span>
              </div>
              <span className="font-caption text-caption text-on-surface-variant tabular-nums">
                Trần tối đa 25% giá mới = {formatVnd(ceilingPrice)}/4 tuần vào mùa cao điểm (K_mùa ={' '}
                {seasonalMultiplier.toFixed(1).replace('.', ',')})
              </span>
            </div>

            {/* Duration & Date Range Picker */}
            <div className="flex flex-col gap-space-3">
              <div className="flex items-center justify-between">
                <span className="font-body text-body-medium text-on-surface">
                  Thời gian thuê ({weeks} tuần)
                </span>
                <div className="flex items-center gap-space-1.5">
                  {([1, 2, 4] as const).map((w) => (
                    <button
                      key={w}
                      type="button"
                      onClick={() => handleWeeksChange(w)}
                      className={`px-space-2.5 py-space-1 rounded text-caption font-caption border transition-colors ${
                        weeks === w
                          ? 'bg-primary text-on-primary border-primary'
                          : 'bg-surface-soft text-on-surface-variant border-outline hover:border-primary'
                      }`}
                    >
                      {w} tuần
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-space-3">
                <label className="flex flex-col gap-space-1 p-space-3 rounded border border-outline bg-surface-soft">
                  <span className="font-caption text-caption text-on-surface-variant">
                    Ngày nhận đồ
                  </span>
                  <input
                    type="text"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    aria-label="Ngày nhận đồ"
                    className="p-0 bg-transparent border-0 text-body-medium font-body text-on-surface tabular-nums focus:outline-none"
                  />
                </label>
                <label className="flex flex-col gap-space-1 p-space-3 rounded border border-outline bg-surface-soft">
                  <span className="font-caption text-caption text-on-surface-variant">
                    Ngày trả đồ
                  </span>
                  <input
                    type="text"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    aria-label="Ngày trả đồ"
                    className="p-0 bg-transparent border-0 text-body-medium font-body text-on-surface tabular-nums focus:outline-none"
                  />
                </label>
              </div>
            </div>

            {/* Pickup Point Quick-Select Chips */}
            <div className="flex flex-col gap-space-2">
              <span className="font-body text-body-medium text-on-surface">
                Điểm giao nhận nhanh
              </span>
              <div className="flex flex-wrap gap-space-2">
                {PICKUP_CHIPS.map((chip) => {
                  const selected = pickupPoint === chip;
                  return (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => setPickupPoint(chip)}
                      className={`inline-flex items-center gap-space-1 px-space-3 py-space-2 rounded-full border transition-colors ${
                        selected
                          ? 'bg-primary-container border-primary text-primary'
                          : 'bg-surface border-outline text-on-surface-variant hover:border-primary'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                        location_on
                      </span>
                      <span className="font-caption text-caption">{chip}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Visual Protection Comparison Cards */}
            <div className="flex flex-col gap-space-2">
              <span className="font-body text-body-medium text-on-surface">
                Chọn phương thức bảo vệ
              </span>
              <div className="grid grid-cols-2 gap-space-3 items-stretch">
                {/* Card 1: 5k Micro Insurance */}
                <button
                  type="button"
                  disabled={!product.hasInsurance5k}
                  onClick={() => setProtection('insurance_5k')}
                  className={`text-left p-space-3 rounded-md flex flex-col gap-space-2 transition-all ${
                    !product.hasInsurance5k
                      ? 'border border-outline bg-surface-container opacity-50 cursor-not-allowed'
                      : protection === 'insurance_5k'
                      ? 'border-2 border-warning bg-warning-container'
                      : 'border border-outline bg-surface hover:border-outline-strong'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`material-symbols-outlined text-[18px] icon-filled ${
                        protection === 'insurance_5k' && product.hasInsurance5k
                          ? 'text-warning'
                          : 'text-on-surface-variant'
                      }`}
                      aria-hidden="true"
                    >
                      shield
                    </span>
                    <span
                      className={`material-symbols-outlined text-[18px] ${
                        protection === 'insurance_5k' && product.hasInsurance5k
                          ? 'text-warning icon-filled'
                          : 'text-outline-strong'
                      }`}
                      aria-hidden="true"
                    >
                      {protection === 'insurance_5k' && product.hasInsurance5k
                        ? 'check_circle'
                        : 'radio_button_unchecked'}
                    </span>
                  </div>
                  <span className="font-body text-body-medium text-on-warning-container">
                    Gói bảo hiểm hư hỏng/mất mát (phí không hoàn lại) – 5.000đ
                  </span>
                  <span className="font-caption text-caption text-on-warning-container">
                    {product.hasInsurance5k
                      ? 'Áp dụng cho thiết bị dưới 300.000đ • Miễn cọc lớn'
                      : 'Không áp dụng cho thiết bị trên 300.000đ'}
                  </span>
                </button>

                {/* Card 2: Escrow Deposit */}
                <button
                  type="button"
                  onClick={() => setProtection('escrow_deposit')}
                  className={`text-left p-space-3 rounded-md flex flex-col gap-space-2 transition-all ${
                    protection === 'escrow_deposit'
                      ? 'border-2 border-primary bg-primary-container'
                      : 'border border-outline bg-surface hover:border-outline-strong'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`material-symbols-outlined text-[18px] ${
                        protection === 'escrow_deposit'
                          ? 'text-primary'
                          : 'text-on-surface-variant'
                      }`}
                      aria-hidden="true"
                    >
                      account_balance_wallet
                    </span>
                    <span
                      className={`material-symbols-outlined text-[18px] ${
                        protection === 'escrow_deposit'
                          ? 'text-primary icon-filled'
                          : 'text-outline-strong'
                      }`}
                      aria-hidden="true"
                    >
                      {protection === 'escrow_deposit'
                        ? 'check_circle'
                        : 'radio_button_unchecked'}
                    </span>
                  </div>
                  <span className="font-body text-body-medium text-on-surface">
                    Đặt cọc qua Ví trung gian – {formatVnd(product.depositAmount)}
                  </span>
                  <span className="font-caption text-caption text-on-surface-variant">
                    Hoàn lại 100% trong &lt;= 24h
                  </span>
                </button>
              </div>
            </div>

            {/* Total Breakdown & Primary CTA */}
            <div className="border-t border-outline pt-space-4 flex flex-col gap-space-3">
              <div className="flex items-center justify-between">
                <span className="font-body text-body text-on-surface-variant">
                  Tổng thanh toán ({weeks} tuần +{' '}
                  {protection === 'insurance_5k' ? 'BH 5k' : 'Cọc Escrow'})
                </span>
                <span className="font-price text-price text-primary tabular-nums">
                  {formatVnd(totalAmount)}
                </span>
              </div>
              <button
                type="button"
                onClick={handleBookNow}
                className="w-full h-12 rounded bg-accent text-on-accent flex items-center justify-center hover:opacity-95 transition-colors duration-state-change ease-state-change"
              >
                <span className="font-title text-card-title">Đặt thuê ngay</span>
              </button>
            </div>
          </aside>
        </div>
      </main>

      <Footer variant="full" />
    </div>
  );
};
