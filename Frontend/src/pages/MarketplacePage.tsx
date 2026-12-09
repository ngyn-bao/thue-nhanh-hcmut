import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { CatalogState } from '../components/Screen';
import { ProductCard } from '../components/ProductCard';
import { useApp } from '../context/AppContext';
import { Category, PickupZone, University } from '../types';
import { formatVnd } from '../utils/format';

const ALL_UNIVERSITIES: University[] = [
  'ĐH Bách Khoa',
  'ĐH Khoa học Tự nhiên',
  'ĐH CNTT',
  'ĐH Kinh tế – Luật',
  'ĐH KHXH&NV',
];

const ALL_ZONES: PickupZone[] = [
  'KTX Khu A',
  'KTX Khu B',
  'Thư viện Trung tâm',
  'Cổng ĐH Bách Khoa',
];

const CATEGORY_PILLS: { label: Category; icon: string }[] = [
  { label: 'Mạch điện & Kit', icon: 'memory' },
  { label: 'Áo blouse', icon: 'checkroom' },
  { label: 'Giáo trình gốc', icon: 'menu_book' },
  { label: 'Dụng cụ kỹ thuật', icon: 'architecture' },
];

type SortBy = 'popular' | 'title' | 'price_asc';

export const MarketplacePage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { products, selectedCampus, setSelectedCampus, catalogLoading, catalogError } = useApp();

  const urlQuery = searchParams.get('q') || '';
  const urlCampus = searchParams.get('campus') || '';
  const [searchQuery, setSearchQuery] = useState(urlQuery);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [selectedUniversities, setSelectedUniversities] = useState<University[]>([]);
  const [selectedZones, setSelectedZones] = useState<PickupZone[]>([]);
  const [maxWeeklyPrice, setMaxWeeklyPrice] = useState<number>(100000);
  const [onlyInsurance5k, setOnlyInsurance5k] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<SortBy>('popular');

  useEffect(() => {
    setSearchQuery(urlQuery);
  }, [urlQuery]);

  useEffect(() => {
    if (urlCampus && (urlCampus === 'Toàn khu ĐHQG-HCM' || ALL_ZONES.includes(urlCampus as PickupZone))) {
      setSelectedCampus(urlCampus);
    }
  }, [urlCampus, setSelectedCampus]);

  const toggleUniversity = (uni: University) => {
    setSelectedUniversities((prev) =>
      prev.includes(uni) ? prev.filter((u) => u !== uni) : [...prev, uni]
    );
  };

  const toggleZone = (zone: PickupZone) => {
    setSelectedZones((prev) =>
      prev.includes(zone) ? prev.filter((z) => z !== zone) : [...prev, zone]
    );
  };

  const handleReset = () => {
    setSearchQuery('');
    setSelectedCampus('Toàn khu ĐHQG-HCM');
    setSelectedCategory(null);
    setSelectedUniversities([]);
    setSelectedZones([]);
    setMaxWeeklyPrice(100000);
    setOnlyInsurance5k(false);
    setSortBy('popular');
    if (searchParams.toString()) {
      setSearchParams({}, { replace: true });
    }
  };

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      if (q) {
        const match =
          p.title.toLowerCase().includes(q) ||
          p.university.toLowerCase().includes(q) ||
          p.courseCode.toLowerCase().includes(q) ||
          p.courseName.toLowerCase().includes(q) ||
          p.pickupPointDetail.toLowerCase().includes(q);
        if (!match) return false;
      }

      if (selectedCategory && p.category !== selectedCategory) return false;

      if (
        selectedUniversities.length > 0 &&
        !selectedUniversities.includes(p.university)
      ) {
        return false;
      }

      if (selectedZones.length > 0 && !selectedZones.includes(p.pickupZone)) {
        return false;
      }

      if (
        selectedCampus !== 'Toàn khu ĐHQG-HCM' &&
        !p.pickupZone.includes(selectedCampus) &&
        !p.pickupPointDetail.includes(selectedCampus)
      ) {
        return false;
      }

      if (p.pricePerWeek > maxWeeklyPrice) return false;
      if (onlyInsurance5k && !p.hasInsurance5k) return false;

      return true;
    });

    if (sortBy === 'popular') {
      return [...list].sort((a, b) => b.popularityScore - a.popularityScore);
    }
    if (sortBy === 'title') {
      return [...list].sort((a, b) => a.title.localeCompare(b.title, 'vi'));
    }
    return [...list].sort((a, b) => a.pricePerWeek - b.pricePerWeek);
  }, [
    products,
    searchQuery,
    selectedCategory,
    selectedUniversities,
    selectedZones,
    selectedCampus,
    maxWeeklyPrice,
    onlyInsurance5k,
    sortBy,
  ]);

  return (
    <div className="min-h-screen w-full bg-surface-soft flex flex-col">
      <Navbar
        variant="marketplace"
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      <main className="flex-1 py-space-6 px-space-6 flex flex-col gap-space-8">
        {/* Compact Hero Banner (1200px wide, Cobalt #1E40AF) */}
        <section className="max-w-[1200px] w-full mx-auto">
          <div className="w-full rounded-lg bg-primary text-on-primary overflow-hidden grid grid-cols-12 items-center">
            <div className="col-span-8 p-space-8 flex flex-col gap-space-4">
              <h1 className="font-h1 text-h1 text-on-primary text-balance">
                Thuê đồ học tập ngắn hạn – Tiết kiệm đến 80% tại ĐHQG-HCM
              </h1>
              <p className="font-body text-body text-primary-container max-w-prose text-pretty">
                Xác thực sinh viên .edu.vn • Giao nhận ngay tại sảnh KTX &amp; trường
              </p>

              {/* Quick Category Pills */}
              <div className="flex flex-wrap items-center gap-space-2 pt-space-1">
                <button
                  type="button"
                  onClick={() => setSelectedCategory(null)}
                  className={`inline-flex items-center gap-space-1.5 px-space-3 py-space-2 rounded-full transition-colors duration-state-change ${
                    selectedCategory === null
                      ? 'bg-accent text-on-accent font-semibold'
                      : 'bg-surface text-on-surface hover:bg-primary-container'
                  }`}
                >
                  <span className="font-caption text-caption">Tất cả</span>
                </button>
                {CATEGORY_PILLS.map((cat) => {
                  const active = selectedCategory === cat.label;
                  return (
                    <button
                      key={cat.label}
                      type="button"
                      onClick={() =>
                        setSelectedCategory(active ? null : cat.label)
                      }
                      className={`inline-flex items-center gap-space-1.5 px-space-3 py-space-2 rounded-full transition-colors duration-state-change ${
                        active
                          ? 'bg-accent text-on-accent font-semibold'
                          : 'bg-surface text-on-surface hover:bg-primary-container'
                      }`}
                    >
                      <span
                        className={`material-symbols-outlined text-[16px] ${
                          active ? 'text-on-accent' : 'text-primary'
                        }`}
                        aria-hidden="true"
                      >
                        {cat.icon}
                      </span>
                      <span className="font-caption text-caption">{cat.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="col-span-4 h-full flex items-center justify-end p-space-6">
              <div className="bg-surface/10 border border-surface/20 rounded-lg p-space-4 flex flex-col gap-space-2 w-full">
                <div className="flex items-center gap-space-2">
                  <span className="material-symbols-outlined text-[20px] text-accent icon-filled">
                    shield
                  </span>
                  <span className="font-title text-card-title text-on-primary">
                    Gói bảo vệ 5.000đ
                  </span>
                </div>
                <p className="font-caption text-caption text-primary-container">
                  Miễn đặt cọc lớn cho thiết bị dưới 300.000đ. An tâm thuê đồ thực hành cả học kỳ.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Main Marketplace Layout: Left Filter Sidebar (260px) + Right 3-Column Product Grid */}
        <section className="max-w-[1200px] w-full mx-auto grid grid-cols-[260px_1fr] gap-space-6 items-start">
          {/* Left Filter Sidebar */}
          <aside className="w-full bg-surface border border-outline rounded-md p-space-4 flex flex-col gap-space-6">
            <div className="flex items-center justify-between border-b border-outline pb-space-3">
              <div className="inline-flex items-center gap-space-1.5">
                <span className="material-symbols-outlined text-[18px] text-primary" aria-hidden="true">
                  tune
                </span>
                <h2 className="font-title text-card-title text-on-surface">Bộ lọc tìm kiếm</h2>
              </div>
              <button
                type="button"
                onClick={handleReset}
                className="text-primary hover:underline font-caption text-caption"
              >
                Đặt lại
              </button>
            </div>

            {/* Member Universities */}
            <div className="flex flex-col gap-space-3">
              <h3 className="font-body text-body-medium text-on-surface">Trường thành viên</h3>
              <div className="flex flex-col gap-space-2">
                {ALL_UNIVERSITIES.map((uni) => (
                  <label key={uni} className="inline-flex items-center gap-space-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedUniversities.includes(uni)}
                      onChange={() => toggleUniversity(uni)}
                      className="w-4 h-4 rounded border-outline-strong text-primary focus:ring-primary accent-primary"
                    />
                    <span className="font-body text-body text-on-surface-variant">{uni}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Pickup Zones */}
            <div className="flex flex-col gap-space-3 border-t border-outline pt-space-4">
              <h3 className="font-body text-body-medium text-on-surface">Điểm giao nhận</h3>
              <div className="flex flex-col gap-space-2">
                {ALL_ZONES.map((zone) => (
                  <label key={zone} className="inline-flex items-center gap-space-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedZones.includes(zone)}
                      onChange={() => toggleZone(zone)}
                      className="w-4 h-4 rounded border-outline-strong text-primary focus:ring-primary accent-primary"
                    />
                    <span className="font-body text-body text-on-surface-variant">{zone}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Price Range Slider */}
            <div className="flex flex-col gap-space-3 border-t border-outline pt-space-4">
              <div className="flex items-center justify-between">
                <h3 className="font-body text-body-medium text-on-surface">Giá thuê tối đa</h3>
                <span className="font-caption text-caption text-primary tabular-nums">
                  {formatVnd(maxWeeklyPrice)}/tuần
                </span>
              </div>
              <input
                type="range"
                min={10000}
                max={100000}
                step={5000}
                value={maxWeeklyPrice}
                onChange={(e) => setMaxWeeklyPrice(parseInt(e.target.value, 10))}
                aria-label="Giá thuê tối đa mỗi tuần"
                className="w-full accent-primary cursor-pointer"
              />
              <div className="flex items-center justify-between text-on-surface-variant">
                <span className="font-caption text-caption tabular-nums">10.000đ</span>
                <span className="font-caption text-caption tabular-nums">100.000đ</span>
              </div>
            </div>

            {/* 5k Insurance Toggle */}
            <div className="flex items-center justify-between gap-space-2 border-t border-outline pt-space-4">
              <label htmlFor="insurance-toggle" className="flex flex-col gap-space-1 cursor-pointer">
                <span className="font-body text-body-medium text-on-surface">
                  Chỉ hiện đồ có Gói bảo vệ 5k
                </span>
                <span className="font-caption text-caption text-on-surface-variant">
                  Bảo vệ hư hỏng nhẹ
                </span>
              </label>
              <button
                id="insurance-toggle"
                type="button"
                role="switch"
                aria-checked={onlyInsurance5k}
                onClick={() => setOnlyInsurance5k((v) => !v)}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full p-0.5 transition-colors duration-state-change ${
                  onlyInsurance5k ? 'bg-primary' : 'bg-outline-strong'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 rounded-full bg-surface transition-transform duration-state-change ${
                    onlyInsurance5k ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </aside>

          {/* Right 3-Column Product Grid */}
          <div className="w-full flex flex-col gap-space-4">
            {/* Sort Bar */}
            <div className="bg-surface border border-outline rounded-md px-space-4 py-space-3 flex items-center justify-between gap-space-4">
              <div className="flex items-center gap-space-2">
                <span className="font-body text-body text-on-surface-variant">Sắp xếp:</span>
                {(
                  [
                    { key: 'popular', label: 'Nhiều đánh giá' },
                    { key: 'title', label: 'Tên thiết bị A–Z' },
                    { key: 'price_asc', label: 'Giá thuê thấp nhất' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setSortBy(tab.key)}
                    className={`px-space-3 py-space-1.5 rounded font-caption text-caption transition-colors ${
                      sortBy === tab.key
                        ? 'bg-primary text-on-primary'
                        : 'bg-surface-soft text-on-surface-variant hover:text-on-surface border border-outline'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <span className="font-caption text-caption text-on-surface-variant tabular-nums">
                {filteredProducts.length} tin đăng tại ĐHQG-HCM
              </span>
            </div>

            {/* Product Grid or Empty State */}
            <CatalogState/>
            {catalogLoading || catalogError ? null : filteredProducts.length > 0 ? (
              <div className="grid grid-cols-3 gap-space-6 items-stretch">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} priceMode="week" />
                ))}
              </div>
            ) : (
              <div className="bg-surface border border-outline rounded-md p-space-12 flex flex-col items-center justify-center gap-space-3 text-center">
                <span className="material-symbols-outlined text-[40px] text-on-surface-variant">
                  search_off
                </span>
                <h3 className="font-h2 text-h2 text-on-surface">
                  Không tìm thấy thiết bị phù hợp
                </h3>
                <p className="font-body text-body text-on-surface-variant max-w-md">
                  Thử xóa bớt bộ lọc trường/KTX hoặc tìm theo mã môn học khác (VD: EE2001, CH1003,
                  MT1003).
                </p>
                <button
                  type="button"
                  onClick={handleReset}
                  className="mt-space-2 h-10 px-space-4 rounded bg-primary text-on-primary font-body text-body-medium"
                >
                  Đặt lại bộ lọc
                </button>
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer variant="full" />
    </div>
  );
};
