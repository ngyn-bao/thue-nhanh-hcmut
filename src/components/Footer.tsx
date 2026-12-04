import React from 'react';
import { Link } from 'react-router-dom';
import { BrandLogo } from './BrandLogo';

interface FooterProps {
  variant?: 'compact' | 'full';
}

export const Footer: React.FC<FooterProps> = ({ variant = 'full' }) => {
  if (variant === 'compact') {
    return (
      <footer className="w-full bg-surface-soft border-t border-outline py-space-6 px-space-6 mt-auto">
        <div className="max-w-[1200px] w-full mx-auto flex items-center justify-between gap-space-6">
          <div className="flex items-center gap-space-6">
            <span className="font-body text-body-medium text-primary">Thuê nhanh • ĐHQG-HCM</span>
            <nav aria-label="Liên kết chân trang" className="flex items-center gap-space-6">
              <Link to="/" className="font-body text-body text-on-surface-variant hover:text-primary">
                Giới thiệu
              </Link>
              <Link
                to="/marketplace"
                className="font-body text-body text-on-surface-variant hover:text-primary"
              >
                Chính sách bảo hiểm &amp; cọc
              </Link>
              <Link
                to="/admin"
                className="font-body text-body text-on-surface-variant hover:text-primary"
              >
                Cổng quản trị (Admin)
              </Link>
            </nav>
          </div>

          <div className="inline-flex items-center gap-space-2 px-space-3 py-space-2 rounded bg-danger text-on-danger shrink-0">
            <span className="material-symbols-outlined text-[18px] icon-filled" aria-hidden="true">
              verified
            </span>
            <span className="font-caption text-caption">ĐÃ ĐĂNG KÝ BỘ CÔNG THƯƠNG</span>
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer className="w-full bg-surface border-t border-outline mt-auto px-space-6">
      <div className="max-w-[1200px] mx-auto py-space-12 grid grid-cols-12 gap-space-6">
        <div className="col-span-4 flex flex-col gap-space-3">
          <div className="inline-flex items-center gap-space-1.5">
            <BrandLogo size={34} />
            <span className="font-h2 text-h2 text-primary">Thuê nhanh</span>
          </div>
          <p className="font-body text-body text-on-surface-variant">
            Nền tảng cho thuê đồ dùng học tập C2C dành cho sinh viên ĐHQG-HCM. Giao nhận trực tiếp
            tại sảnh KTX Khu A, Khu B và các trường thành viên.
          </p>
          <div className="inline-flex items-center gap-space-1.5 px-space-2 py-space-1 rounded-full bg-success-container text-on-success-container self-start">
            <span className="material-symbols-outlined text-[15px] text-success icon-filled" aria-hidden="true">
              verified
            </span>
            <span className="font-caption text-caption">Xác thực sinh viên .edu.vn</span>
          </div>
        </div>

        <div className="col-span-3 flex flex-col gap-space-3">
          <h3 className="font-title text-card-title text-on-surface">Khu vực ĐHQG-HCM</h3>
          <ul className="flex flex-col gap-space-2 text-on-surface-variant">
            <li>
              <Link to="/marketplace" className="font-body text-body hover:text-primary">
                ĐH Bách Khoa
              </Link>
            </li>
            <li>
              <Link to="/marketplace" className="font-body text-body hover:text-primary">
                ĐH Khoa học Tự nhiên
              </Link>
            </li>
            <li>
              <Link to="/marketplace" className="font-body text-body hover:text-primary">
                ĐH Công nghệ Thông tin
              </Link>
            </li>
            <li>
              <Link to="/marketplace" className="font-body text-body hover:text-primary">
                ĐH Kinh tế – Luật
              </Link>
            </li>
          </ul>
        </div>

        <div className="col-span-3 flex flex-col gap-space-3">
          <h3 className="font-title text-card-title text-on-surface">Hỗ trợ &amp; Chính sách</h3>
          <ul className="flex flex-col gap-space-2 text-on-surface-variant">
            <li>
              <Link to="/dashboard" className="font-body text-body hover:text-primary">
                Hướng dẫn thuê &amp; hoàn cọc
              </Link>
            </li>
            <li>
              <Link to="/marketplace" className="font-body text-body hover:text-primary">
                Gói bảo hiểm vi mô 5.000đ
              </Link>
            </li>
            <li>
              <Link to="/ekyc" className="font-body text-body hover:text-primary">
                Xác thực Student e-KYC
              </Link>
            </li>
            <li>
              <Link to="/admin" className="font-body text-body hover:text-primary">
                Cổng quản trị (Admin)
              </Link>
            </li>
          </ul>
        </div>

        <div className="col-span-2 flex flex-col gap-space-3 items-end justify-end">
          <div className="inline-flex items-center gap-space-2 px-space-3 py-space-2 rounded bg-danger text-on-danger border border-danger">
            <span className="material-symbols-outlined text-[24px] text-on-danger shrink-0 icon-filled" aria-hidden="true">
              check_circle
            </span>
            <div className="flex flex-col leading-tight">
              <span className="font-caption text-caption uppercase tracking-tight">Đã đăng ký</span>
              <span className="font-caption text-caption uppercase tracking-tight">Bộ Công Thương</span>
            </div>
          </div>
          <span className="font-caption text-caption text-on-surface-variant">© 2026 Thuê nhanh</span>
        </div>
      </div>
    </footer>
  );
};
