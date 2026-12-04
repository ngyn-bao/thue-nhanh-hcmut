import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { useApp } from '../context/AppContext';
import { IMAGES } from '../data/mockData';
import { Category, PickupZone, Product } from '../types';
import {
  calculateNetEarnings,
  calculatePlatformFee,
  formatVnd,
  parseVndInput,
} from '../utils/format';

const SAMPLE_PHOTOS = [
  IMAGES.arduinoMain,
  IMAGES.arduinoUsb,
  IMAGES.arduinoDupont,
  IMAGES.multimeter,
];

const PICKUP_ZONES: PickupZone[] = [
  'KTX Khu A',
  'KTX Khu B',
  'Thư viện Trung tâm',
  'Cổng ĐH Bách Khoa',
];

export const CreateListingPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, addProduct } = useApp();

  const [photos, setPhotos] = useState<string[]>(SAMPLE_PHOTOS.slice(0, 3));
  const [title, setTitle] = useState('Bộ Kit Arduino Uno R3 & Cảm biến');
  const [category, setCategory] = useState<Category>('Mạch điện & Kit');
  const [courseCode, setCourseCode] = useState('EE2013');
  const [condition, setCondition] = useState(95);
  const [pickupZone, setPickupZone] = useState<PickupZone>('KTX Khu B');
  const [weeklyPrice, setWeeklyPrice] = useState(25000);
  const [depositAmount, setDepositAmount] = useState(250000);
  const [allowInsurance5k, setAllowInsurance5k] = useState(true);

  const platformFee = calculatePlatformFee(weeklyPrice, 0.12);
  const netEarnings = calculateNetEarnings(weeklyPrice, 0.12);

  const handleAddSamplePhoto = () => {
    if (photos.length >= 4) return;
    const nextPhoto = SAMPLE_PHOTOS[photos.length % SAMPLE_PHOTOS.length];
    setPhotos((prev) => [...prev, nextPhoto]);
  };

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || weeklyPrice <= 0) return;

    const newProduct: Product = {
      id: `listing-${Date.now()}`,
      title: title.trim(),
      courseCode: courseCode.trim() || 'GEN101',
      courseName: `Môn ${courseCode.trim() || 'Thực hành'}`,
      category,
      university: user.university,
      pickupZone,
      pickupPointDetail: `Sảnh ${pickupZone} • ${user.university}`,
      pricePerWeek: weeklyPrice,
      priceFourWeeks: Math.round(weeklyPrice * 3.2),
      retailPrice: depositAmount > 0 ? depositAmount : 220000,
      conditionPercent: condition,
      accessories: 'Đầy đủ phụ kiện theo ảnh thực tế',
      hasInsurance5k: allowInsurance5k,
      depositAmount: depositAmount > 0 ? depositAmount : 220000,
      images: photos.length > 0 ? photos : [IMAGES.arduinoMain],
      owner: {
        name: user.name,
        university: user.university,
        avatar: user.avatar,
        rating: user.rating,
        rentalCount: user.transactionsCount,
        responseTime: 'Phản hồi trong 10 phút',
        verified: true,
      },
      reviews: [],
      popularityScore: 99,
      distanceKm: 0.2,
      isMyListing: true,
    };

    addProduct(newProduct);
    navigate('/marketplace');
  };

  return (
    <div className="min-h-screen w-full bg-surface-soft flex flex-col">
      <Navbar variant="marketplace" />

      <main className="flex-1 py-space-8 px-space-6">
        <div className="max-w-[1040px] w-full mx-auto flex flex-col gap-space-6">
          <div className="flex flex-col gap-space-1">
            <h1 className="font-h1 text-h1 text-on-surface">
              Đăng tin cho thuê thiết bị học tập
            </h1>
            <p className="font-body text-body text-on-surface-variant">
              Miễn phí đăng tin 100% • Chỉ thu phí hoa hồng 10%–15% khi có đơn thành công
            </p>
          </div>

          <div className="grid grid-cols-[640px_368px] gap-space-8 items-start">
            {/* Left Input Form (640px) */}
            <form onSubmit={handlePublish} className="w-full flex flex-col gap-space-6">
              {/* Photo Upload Zone */}
              <section className="bg-surface border border-outline rounded-md p-space-6 flex flex-col gap-space-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-title text-card-title text-on-surface">
                    1. Hình ảnh thực tế thiết bị
                  </h2>
                  <span className="font-caption text-caption text-on-surface-variant">
                    {photos.length} / 4 ảnh
                  </span>
                </div>

                <div
                  onClick={handleAddSamplePhoto}
                  className="border-2 border-dashed border-outline-strong rounded-md bg-surface-soft p-space-4 flex flex-col items-center justify-center gap-space-2 text-center cursor-pointer hover:border-primary transition-colors"
                >
                  <span className="material-symbols-outlined text-[28px] text-primary" aria-hidden="true">
                    cloud_upload
                  </span>
                  <span className="font-body text-body-medium text-on-surface">
                    Kéo thả hoặc bấm để tải lên 2–4 ảnh thực tế thiết bị
                  </span>
                  <span className="font-caption text-caption text-on-surface-variant">
                    Hỗ trợ JPG, PNG tối đa 5MB/ảnh
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-space-3">
                  {photos.map((src, idx) => (
                    <div
                      key={idx}
                      className={`relative aspect-[4/3] rounded overflow-hidden ${
                        idx === 0 ? 'border-2 border-primary' : 'border border-outline'
                      }`}
                    >
                      <img src={src} alt={`Ảnh ${idx + 1}`} className="w-full h-full object-cover" />
                      {idx === 0 && (
                        <span className="font-caption text-caption absolute bottom-1 left-1 px-space-1.5 py-0.5 rounded bg-primary text-on-primary">
                          Ảnh bìa
                        </span>
                      )}
                    </div>
                  ))}
                  {photos.length < 4 && (
                    <button
                      type="button"
                      onClick={handleAddSamplePhoto}
                      className="aspect-[4/3] rounded border border-dashed border-outline-strong bg-surface-soft flex flex-col items-center justify-center gap-space-1 text-on-surface-variant hover:border-primary hover:text-primary transition-colors duration-state-change"
                    >
                      <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                        add_photo_alternate
                      </span>
                      <span className="font-caption text-caption">Thêm ảnh</span>
                    </button>
                  )}
                </div>
              </section>

              {/* Structured Inputs */}
              <section className="bg-surface border border-outline rounded-md p-space-6 flex flex-col gap-space-4">
                <h2 className="font-title text-card-title text-on-surface">
                  2. Thông tin thiết bị &amp; Môn học
                </h2>

                <div className="flex flex-col gap-space-1.5">
                  <label
                    htmlFor="equipment-name"
                    className="font-body text-body-medium text-on-surface"
                  >
                    Tên thiết bị
                  </label>
                  <input
                    id="equipment-name"
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="h-10 px-space-3 rounded border border-outline bg-surface text-body font-body text-on-surface focus:border-primary focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-space-4">
                  <div className="flex flex-col gap-space-1.5">
                    <label
                      htmlFor="category"
                      className="font-body text-body-medium text-on-surface"
                    >
                      Danh mục
                    </label>
                    <select
                      id="category"
                      value={category}
                      onChange={(e) => setCategory(e.target.value as Category)}
                      className="h-10 px-space-3 rounded border border-outline bg-surface text-body font-body text-on-surface focus:border-primary focus:outline-none"
                    >
                      <option value="Mạch điện & Kit">Mạch điện &amp; Kit</option>
                      <option value="Áo blouse">Áo blouse</option>
                      <option value="Giáo trình gốc">Giáo trình gốc</option>
                      <option value="Dụng cụ kỹ thuật">Dụng cụ kỹ thuật</option>
                    </select>
                  </div>

                  <div className="flex flex-col gap-space-1.5">
                    <label
                      htmlFor="course-code"
                      className="font-body text-body-medium text-on-surface"
                    >
                      Mã môn học liên quan
                    </label>
                    <input
                      id="course-code"
                      type="text"
                      value={courseCode}
                      onChange={(e) => setCourseCode(e.target.value)}
                      className="h-10 px-space-3 rounded border border-outline bg-surface text-body font-body text-on-surface focus:border-primary focus:outline-none"
                    />
                  </div>
                </div>

                {/* Condition Slider */}
                <div className="flex flex-col gap-space-2 pt-space-1">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="condition-slider"
                      className="font-body text-body-medium text-on-surface"
                    >
                      Tình trạng thiết bị
                    </label>
                    <span className="font-caption text-caption px-space-2 py-space-1 rounded-full bg-success-container text-on-success-container">
                      {condition}% – {condition >= 90 ? 'Như mới' : 'Hoạt động tốt'}
                    </span>
                  </div>
                  <input
                    id="condition-slider"
                    type="range"
                    min={60}
                    max={100}
                    step={5}
                    value={condition}
                    onChange={(e) => setCondition(parseInt(e.target.value, 10))}
                    className="w-full accent-primary cursor-pointer"
                  />
                </div>

                {/* Pickup Location Quick-Select Chips */}
                <div className="flex flex-col gap-space-2 pt-space-1">
                  <span className="font-body text-body-medium text-on-surface">
                    Điểm giao nhận tại ĐHQG-HCM
                  </span>
                  <div className="flex flex-wrap gap-space-2">
                    {PICKUP_ZONES.map((zone) => {
                      const active = pickupZone === zone;
                      return (
                        <button
                          key={zone}
                          type="button"
                          onClick={() => setPickupZone(zone)}
                          className={`inline-flex items-center gap-space-1 px-space-3 py-space-2 rounded-full border transition-colors ${
                            active
                              ? 'bg-primary-container border-primary text-primary'
                              : 'bg-surface border-outline text-on-surface-variant hover:border-primary'
                          }`}
                        >
                          <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                            location_on
                          </span>
                          <span className="font-caption text-caption">Sảnh {zone}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </section>

              {/* Pricing & Smart Market Suggestion */}
              <section className="bg-surface border border-outline rounded-md p-space-6 flex flex-col gap-space-4">
                <h2 className="font-title text-card-title text-on-surface">
                  3. Giá thuê &amp; Bảo vệ thiết bị
                </h2>

                <div className="rounded-md bg-primary-container border border-primary/20 p-space-4 flex items-center justify-between gap-space-4">
                  <div className="flex items-start gap-space-2.5">
                    <span className="material-symbols-outlined text-[20px] text-primary shrink-0 mt-0.5" aria-hidden="true">
                      auto_awesome
                    </span>
                    <div className="flex flex-col gap-space-1">
                      <span className="font-body text-body-medium text-on-primary-container">
                        Khung giá thuê gợi ý tại ĐHQG-HCM: 20.000đ – 30.000đ/tuần
                      </span>
                      <span className="font-caption text-caption text-primary">
                        Dựa trên 24 tin đăng tương tự của môn {courseCode || 'EE2013'}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setWeeklyPrice(25000)}
                    className="px-space-3 py-space-2 rounded bg-primary text-on-primary shrink-0 hover:opacity-95 transition-colors duration-state-change"
                  >
                    <span className="font-caption text-caption">Áp dụng mức 25.000đ</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-space-4">
                  <div className="flex flex-col gap-space-1.5">
                    <label
                      htmlFor="rental-price"
                      className="font-body text-body-medium text-on-surface"
                    >
                      Giá cho thuê / tuần
                    </label>
                    <input
                      id="rental-price"
                      type="text"
                      value={formatVnd(weeklyPrice)}
                      onChange={(e) => setWeeklyPrice(parseVndInput(e.target.value))}
                      className="h-10 px-space-3 rounded border border-outline bg-surface text-body-medium font-body text-on-surface tabular-nums focus:border-primary focus:outline-none"
                    />
                  </div>
                  <div className="flex flex-col gap-space-1.5">
                    <label
                      htmlFor="custom-deposit"
                      className="font-body text-body-medium text-on-surface"
                    >
                      Tiền cọc tùy chọn (nếu không chọn BH)
                    </label>
                    <input
                      id="custom-deposit"
                      type="text"
                      value={formatVnd(depositAmount)}
                      onChange={(e) => setDepositAmount(parseVndInput(e.target.value))}
                      className="h-10 px-space-3 rounded border border-outline bg-surface text-body font-body text-on-surface tabular-nums focus:border-primary focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between gap-space-4 p-space-3 rounded bg-surface-soft border border-outline">
                  <label
                    htmlFor="allow-insurance"
                    className="flex items-center gap-space-2.5 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[20px] text-warning icon-filled" aria-hidden="true">
                      shield
                    </span>
                    <span className="font-body text-body-medium text-on-surface">
                      Cho phép người thuê chọn Gói bảo hiểm 5.000đ (thay thế tiền cọc)
                    </span>
                  </label>
                  <button
                    id="allow-insurance"
                    type="button"
                    role="switch"
                    aria-checked={allowInsurance5k}
                    onClick={() => setAllowInsurance5k((v) => !v)}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full p-0.5 transition-colors duration-state-change ${
                      allowInsurance5k ? 'bg-primary' : 'bg-outline-strong'
                    }`}
                  >
                    <span
                      className={`inline-block h-5 w-5 rounded-full bg-surface transition-transform duration-state-change ${
                        allowInsurance5k ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </section>
            </form>

            {/* Right Sticky Sidebar (368px): Live Preview & Net Earnings Calculator */}
            <aside className="sticky top-24 w-full flex flex-col gap-space-6">
              {/* Live Product Card Preview */}
              <div className="bg-surface border border-outline rounded-md p-space-4 flex flex-col gap-space-3">
                <div className="flex items-center justify-between">
                  <span className="font-body text-body-medium text-on-surface">
                    Xem trước thẻ tin đăng
                  </span>
                  <span className="font-caption text-caption text-primary">Trực tiếp</span>
                </div>

                <div className="flex justify-center bg-surface-soft rounded p-space-3 border border-outline">
                  <article className="w-card-w bg-surface border border-outline rounded-md overflow-hidden flex flex-col">
                    <div className="relative aspect-[4/3] w-full bg-surface-container overflow-hidden">
                      <img
                        src={photos[0] || IMAGES.arduinoMain}
                        alt={title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-space-3 flex flex-col gap-space-2">
                      <h3 className="font-title text-card-title text-on-surface line-clamp-2">
                        {title || 'Tên thiết bị'} • {courseCode || 'MÃ MÔN'}
                      </h3>
                      <div className="flex items-baseline gap-space-1">
                        <span className="font-price text-price text-primary tabular-nums">
                          {formatVnd(weeklyPrice)}
                        </span>
                        <span className="font-caption text-caption text-on-surface-variant">
                          /tuần
                        </span>
                      </div>
                      <div className="inline-flex items-center gap-space-1 text-on-surface-variant">
                        <span className="material-symbols-outlined text-[15px] text-primary" aria-hidden="true">
                          location_on
                        </span>
                        <span className="font-caption text-caption truncate">
                          Sảnh {pickupZone} • {user.university}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-space-1.5 pt-space-2 border-t border-outline">
                        <span className="inline-flex items-center gap-space-1 px-space-2 py-space-1 rounded-full bg-success-container text-on-success-container">
                          <span className="material-symbols-outlined text-[13px] text-success icon-filled" aria-hidden="true">
                            verified
                          </span>
                          <span className="font-caption text-caption">SV ĐHQG</span>
                        </span>
                        {allowInsurance5k && (
                          <span className="inline-flex items-center gap-space-1 px-space-2 py-space-1 rounded-full bg-warning-container text-on-warning-container">
                            <span className="material-symbols-outlined text-[13px] text-warning icon-filled" aria-hidden="true">
                              shield
                            </span>
                            <span className="font-caption text-caption">Bảo hiểm 5k</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </article>
                </div>
              </div>

              {/* Transparent Net Earnings Card */}
              <div className="bg-surface border border-outline rounded-md p-space-4 flex flex-col gap-space-4">
                <h2 className="font-title text-card-title text-on-surface border-b border-outline pb-space-3">
                  Ước tính thu nhập thực nhận
                </h2>

                <div className="flex flex-col gap-space-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-body text-body text-on-surface-variant">
                      Giá cho thuê / tuần
                    </span>
                    <span className="font-body text-body-medium text-on-surface tabular-nums">
                      {formatVnd(weeklyPrice)}/tuần
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-body text-body text-on-surface-variant">
                      Phí nền tảng (12%)
                    </span>
                    <span className="font-body text-body-medium text-on-surface tabular-nums">
                      -{formatVnd(platformFee)}
                    </span>
                  </div>
                </div>

                <div className="border-t border-outline pt-space-3 flex items-center justify-between">
                  <span className="font-body text-body-medium text-on-surface">
                    Thực nhận về ví
                  </span>
                  <span className="font-price text-price px-space-3 py-space-1 rounded-full bg-success-container text-on-success-container tabular-nums">
                    {formatVnd(netEarnings)}/tuần
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handlePublish}
                  className="w-full h-12 rounded bg-primary text-on-primary flex items-center justify-center hover:opacity-95 transition-colors duration-state-change ease-state-change"
                >
                  <span className="font-title text-card-title">Xuất bản tin cho thuê</span>
                </button>
              </div>
            </aside>
          </div>
        </div>
      </main>
    </div>
  );
};
