import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { BrandLogo } from './BrandLogo';

interface NavbarProps {
  variant?: 'landing' | 'marketplace' | 'checkout';
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
  backTo?: string;
  backLabel?: string;
}

const CAMPUSES = [
  'Toàn khu ĐHQG-HCM',
  'KTX Khu B',
  'KTX Khu A',
  'Thư viện Trung tâm',
  'Cổng ĐH Bách Khoa',
];

export const Navbar: React.FC<NavbarProps> = ({
  variant = 'marketplace',
  searchQuery = '',
  onSearchChange,
  backTo = '/marketplace',
  backLabel = 'Quay lại sản phẩm',
}) => {
  const navigate = useNavigate();
  const { user, selectedCampus, setSelectedCampus } = useApp();
  const [localSearch, setLocalSearch] = useState(searchQuery);
  const [campusOpen, setCampusOpen] = useState(false);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSearchChange) {
      onSearchChange(localSearch);
    } else {
      navigate(`/marketplace?q=${encodeURIComponent(localSearch)}`);
    }
  };

  if (variant === 'landing') {
    return (
      <header className="sticky top-0 z-30 w-full h-navbar-h bg-surface border-b border-outline flex items-center px-space-6">
        <div className="max-w-[1200px] w-full mx-auto flex items-center justify-between gap-space-6">
          <div className="flex items-center gap-space-8">
            <Link to="/" className="inline-flex items-center gap-space-1.5 shrink-0">
              <BrandLogo size={34} />
              <span className="font-h2 text-h2 text-primary tracking-tight">Thuê nhanh</span>
            </Link>

            <nav aria-label="Điều hướng chính" className="flex items-center gap-space-6">
              <Link
                to="/marketplace"
                className="font-body text-body-medium text-on-surface-variant hover:text-primary transition-colors duration-state-change"
              >
                Khám phá
              </Link>
              <a
                href="#savings-calculator"
                className="font-body text-body-medium text-on-surface-variant hover:text-primary transition-colors duration-state-change"
              >
                Tính tiết kiệm
              </a>
              <Link
                to="/create-listing"
                className="font-body text-body-medium text-on-surface-variant hover:text-primary transition-colors duration-state-change"
              >
                Đăng tin cho thuê
              </Link>
              <Link
                to="/dashboard"
                className="font-body text-body-medium text-on-surface-variant hover:text-primary transition-colors duration-state-change"
              >
                Đơn thuê &amp; Ví
              </Link>
              <Link
                to="/admin"
                className="font-body text-body-medium text-on-surface-variant hover:text-primary transition-colors duration-state-change"
              >
                Admin Portal
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-space-3 shrink-0">
            <Link
              to="/ekyc"
              className="h-10 px-space-4 rounded border border-outline bg-surface text-on-surface inline-flex items-center justify-center gap-space-1.5 hover:border-outline-strong transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-[16px] text-success icon-filled" aria-hidden="true">
                verified
              </span>
              <span className="font-body text-body-medium">Đăng nhập .edu.vn</span>
            </Link>
            <Link
              to="/marketplace"
              className="h-11 px-space-5 rounded bg-accent text-on-accent inline-flex items-center justify-center hover:opacity-95 transition-colors duration-state-change"
            >
              <span className="font-title text-card-title">Thuê ngay</span>
            </Link>
          </div>
        </div>
      </header>
    );
  }

  if (variant === 'checkout') {
    return (
      <header className="sticky top-0 z-30 w-full h-navbar-h bg-surface border-b border-outline flex items-center px-space-6">
        <div className="max-w-[1200px] w-full mx-auto flex items-center justify-between gap-space-6">
          <div className="flex items-center gap-space-6">
            <Link to="/marketplace" className="inline-flex items-center gap-space-1.5 shrink-0">
              <BrandLogo size={34} />
              <span className="font-h2 text-h2 text-primary tracking-tight">Thuê nhanh</span>
            </Link>
            <div className="h-6 w-px bg-outline" />
            <Link
              to={backTo}
              className="inline-flex items-center gap-space-1.5 text-on-surface-variant hover:text-primary transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                arrow_back
              </span>
              <span className="font-body text-body-medium">{backLabel}</span>
            </Link>
          </div>

          <div className="flex items-center gap-space-2 text-on-surface-variant">
            <span className="material-symbols-outlined text-[18px] text-success icon-filled" aria-hidden="true">
              lock
            </span>
            <span className="font-body text-body-medium text-on-surface">
              Thanh toán đảm bảo ĐHQG-HCM
            </span>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-30 w-full h-navbar-h bg-surface border-b border-outline flex items-center px-space-6">
      <div className="max-w-[1200px] w-full mx-auto flex items-center justify-between gap-space-4">
        <Link to="/" className="inline-flex items-center gap-space-1.5 shrink-0">
          <BrandLogo size={34} />
          <span className="font-h2 text-h2 text-primary tracking-tight">Thuê nhanh</span>
        </Link>

        <div className="flex items-center gap-space-2 flex-1 max-w-2xl">
          <form
            onSubmit={handleSearchSubmit}
            role="search"
            className="flex items-center flex-1 h-10 bg-surface-soft border border-outline rounded focus-within:border-primary focus-within:ring-1 focus-within:ring-primary overflow-hidden"
          >
            <input
              type="search"
              value={onSearchChange ? searchQuery : localSearch}
              onChange={(e) => {
                setLocalSearch(e.target.value);
                onSearchChange?.(e.target.value);
              }}
              aria-label="Tìm mạch Arduino, áo blouse, giáo trình theo tên hoặc mã môn"
              placeholder="Tìm mạch Arduino, áo blouse, giáo trình theo tên hoặc mã môn..."
              className="flex-1 h-full px-space-3 bg-transparent border-0 text-body text-on-surface placeholder:text-on-surface-variant focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Tìm kiếm"
              className="h-full px-space-3 bg-primary text-on-primary inline-flex items-center justify-center hover:opacity-95 transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                search
              </span>
            </button>
          </form>

          <div className="relative">
            <button
              type="button"
              onClick={() => setCampusOpen((o) => !o)}
              className="inline-flex items-center gap-space-1 h-10 px-space-3 rounded border border-outline bg-surface text-on-surface hover:bg-surface-soft shrink-0"
            >
              <span className="material-symbols-outlined text-[16px] text-primary" aria-hidden="true">
                location_on
              </span>
              <span className="font-body text-body-medium">{selectedCampus}</span>
              <span className="material-symbols-outlined text-[16px] text-on-surface-variant" aria-hidden="true">
                expand_more
              </span>
            </button>

            {campusOpen && (
              <div className="absolute right-0 mt-1 w-56 bg-surface border border-outline rounded-md shadow-md py-1 z-40">
                {CAMPUSES.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => {
                      setSelectedCampus(c);
                      setCampusOpen(false);
                    }}
                    className={`w-full text-left px-space-3 py-space-2 text-body hover:bg-surface-soft flex items-center justify-between ${
                      selectedCampus === c ? 'text-primary font-medium bg-primary-container/50' : 'text-on-surface'
                    }`}
                  >
                    <span>{c}</span>
                    {selectedCampus === c && (
                      <span className="material-symbols-outlined text-[16px] text-primary">check</span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-space-3 shrink-0">
          <Link
            to="/create-listing"
            className="inline-flex items-center justify-center gap-space-1.5 h-10 px-space-4 rounded bg-accent text-on-accent hover:opacity-95 transition-colors duration-state-change ease-state-change"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              add
            </span>
            <span className="font-body text-body-medium">Đăng tin miễn phí</span>
          </Link>

          <Link
            to="/dashboard"
            className="inline-flex items-center gap-space-2 pl-space-1 pr-space-3 h-10 rounded-full border border-outline bg-surface hover:bg-surface-soft transition-colors duration-state-change"
          >
            <div className="w-8 h-8 rounded-full overflow-hidden shrink-0">
              <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
            </div>
            <span className="font-body text-body-medium text-on-surface">Minh Khoa</span>
            <span
              className="material-symbols-outlined text-[16px] text-success icon-filled"
              aria-label="Đã xác thực .edu.vn"
            >
              verified
            </span>
          </Link>
        </div>
      </div>
    </header>
  );
};
