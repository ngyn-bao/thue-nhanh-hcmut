import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { BrandLogo } from '../components/BrandLogo';
import { useApp } from '../context/AppContext';
import { formatVnd } from '../utils/format';

type AdminSection = 'overview' | 'ekyc' | 'moderation' | 'disputes' | 'pricing';

export const AdminPage: React.FC = () => {
  const {
    moderationQueue,
    disputes,
    seasonalMultiplier,
    resolveModeration,
    resolveDispute,
    setSeasonalMultiplier,
    showToast,
  } = useApp();

  const [section, setSection] = useState<AdminSection>('overview');

  const pendingModerationCount = moderationQueue.filter(
    (m) => m.status === 'pending'
  ).length;
  const openDisputesCount = disputes.filter((d) => d.status === 'open').length;

  const navClass = (active: boolean) =>
    `flex items-center gap-space-2.5 px-space-3 py-space-2.5 rounded-md w-full text-left transition-colors ${
      active
        ? 'bg-primary-container text-primary'
        : 'text-on-surface-variant hover:bg-surface-soft'
    }`;

  return (
    <div className="min-h-screen w-full max-w-[1440px] mx-auto bg-surface-soft flex">
      {/* Left Sidebar (240px) */}
      <aside className="w-[240px] shrink-0 bg-surface border-r border-outline p-space-4 flex flex-col gap-space-6">
        <div className="flex items-center justify-between px-space-2 pt-space-2">
          <Link to="/" className="flex items-center gap-space-2">
            <BrandLogo size={34} />
            <span className="font-title text-card-title text-primary">Thuê nhanh Admin</span>
          </Link>
        </div>

        <nav aria-label="Điều hướng quản trị" className="flex flex-col gap-space-1.5">
          <button
            type="button"
            onClick={() => setSection('overview')}
            className={navClass(section === 'overview')}
          >
            <span className="material-symbols-outlined text-[18px] shrink-0" aria-hidden="true">
              dashboard
            </span>
            <span className="font-body text-body-medium">Tổng quan &amp; KPI</span>
          </button>
          <button
            type="button"
            onClick={() => setSection('ekyc')}
            className={navClass(section === 'ekyc')}
          >
            <span className="material-symbols-outlined text-[18px] shrink-0" aria-hidden="true">
              badge
            </span>
            <span className="font-body text-body-medium">
              Duyệt Student e-KYC ({pendingModerationCount})
            </span>
          </button>
          <button
            type="button"
            onClick={() => setSection('moderation')}
            className={navClass(section === 'moderation')}
          >
            <span className="material-symbols-outlined text-[18px] shrink-0" aria-hidden="true">
              fact_check
            </span>
            <span className="font-body text-body-medium">
              Kiểm duyệt Tin &amp; Bản quyền ({pendingModerationCount})
            </span>
          </button>
          <button
            type="button"
            onClick={() => setSection('disputes')}
            className={navClass(section === 'disputes')}
          >
            <span className="material-symbols-outlined text-[18px] shrink-0" aria-hidden="true">
              gavel
            </span>
            <span className="font-body text-body-medium">
              Tranh chấp &amp; Ví Escrow ({openDisputesCount})
            </span>
          </button>
          <button
            type="button"
            onClick={() => setSection('pricing')}
            className={navClass(section === 'pricing')}
          >
            <span className="material-symbols-outlined text-[18px] shrink-0" aria-hidden="true">
              tune
            </span>
            <span className="font-body text-body-medium">Cấu hình Định giá động (K_mùa)</span>
          </button>
        </nav>

        <div className="mt-auto pt-space-4 border-t border-outline">
          <Link
            to="/marketplace"
            className="flex items-center gap-space-2 px-space-3 py-space-2 rounded text-body text-on-surface-variant hover:text-primary hover:bg-surface-soft"
          >
            <span className="material-symbols-outlined text-[18px]">storefront</span>
            <span>Về Chợ sinh viên</span>
          </Link>
        </div>
      </aside>

      {/* Main Admin Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="h-navbar-h bg-surface border-b border-outline px-space-8 flex items-center justify-between">
          <div className="flex flex-col">
            <h1 className="font-h2 text-h2 text-on-surface">
              Trung tâm Vận hành &amp; Kiểm soát ĐHQG-HCM
            </h1>
            <span className="font-caption text-caption text-on-surface-variant">
              Giám sát e-KYC, bản quyền giáo trình, tranh chấp Escrow &amp; hệ số mùa vụ
            </span>
          </div>
          <div className="flex items-center gap-space-3">
            <span className="inline-flex items-center gap-space-1.5 px-space-3 py-space-1.5 rounded-full bg-success-container text-on-success-container">
              <span className="w-2 h-2 rounded-full bg-success" />
              <span className="font-caption text-caption">Hệ thống Escrow ổn định</span>
            </span>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 p-space-8 flex flex-col gap-space-6">
          {/* Top 4 KPI Cards */}
          <section className="grid grid-cols-4 gap-space-6">
            <div className="bg-surface border border-outline rounded-md p-space-5 flex flex-col gap-space-2">
              <span className="font-caption text-caption text-on-surface-variant">
                Đơn thuê hoàn tất/tuần
              </span>
              <span className="font-h1 text-h1 text-primary tabular-nums">128</span>
              <span className="font-caption text-caption text-on-success-container bg-success-container px-space-2 py-space-1 rounded-full self-start">
                +18% so với tuần trước
              </span>
            </div>

            <div className="bg-surface border border-outline rounded-md p-space-5 flex flex-col gap-space-2">
              <span className="font-caption text-caption text-on-surface-variant">
                Tỷ lệ tranh chấp
              </span>
              <span className="font-h1 text-h1 text-on-surface tabular-nums">1,2%</span>
              <span className="font-caption text-caption text-on-success-container bg-success-container px-space-2 py-space-1 rounded-full self-start">
                Mục tiêu &lt;= 2%
              </span>
            </div>

            <div className="bg-surface border border-outline rounded-md p-space-5 flex flex-col gap-space-2">
              <span className="font-caption text-caption text-on-surface-variant">
                Hoàn cọc TB
              </span>
              <span className="font-h1 text-h1 text-on-surface tabular-nums">14 giờ</span>
              <span className="font-caption text-caption text-primary bg-primary-container px-space-2 py-space-1 rounded-full self-start">
                Cam kết &lt;= 24h
              </span>
            </div>

            <div className="bg-surface border border-warning rounded-md p-space-5 flex flex-col gap-space-2">
              <span className="font-caption text-caption text-on-surface-variant">
                Hệ số mùa vụ hiện tại
              </span>
              <span className="font-h1 text-h1 text-on-warning-container tabular-nums">
                K_mùa = {seasonalMultiplier.toFixed(1).replace('.', ',')}
              </span>
              <span className="font-caption text-caption text-on-warning-container bg-warning-container px-space-2 py-space-1 rounded-full self-start">
                Đầu kỳ (Trần 25% giá mới)
              </span>
            </div>
          </section>

          {/* Dynamic Pricing Panel when selected */}
          {section === 'pricing' && (
            <section className="bg-surface border border-outline rounded-md p-space-6 flex flex-col gap-space-4">
              <h2 className="font-h2 text-h2 text-on-surface border-b border-outline pb-space-3">
                Cấu hình Định giá động &amp; Trần giá mùa cao điểm
              </h2>
              <div className="grid grid-cols-2 gap-space-8 items-center">
                <div className="flex flex-col gap-space-3">
                  <div className="flex items-center justify-between">
                    <span className="font-body text-body-medium text-on-surface">
                      Hệ số mùa vụ (K_mùa)
                    </span>
                    <span className="font-title text-card-title text-primary tabular-nums">
                      {seasonalMultiplier.toFixed(1)}x
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.8}
                    max={1.5}
                    step={0.1}
                    value={seasonalMultiplier}
                    onChange={(e) => setSeasonalMultiplier(parseFloat(e.target.value))}
                    className="w-full accent-primary cursor-pointer"
                  />
                  <p className="font-caption text-caption text-on-surface-variant">
                    Dù K_mùa tăng vào đầu học kỳ, hệ thống luôn khóa trần tối đa 25% giá mới (tối
                    đa 55.000đ / 4 tuần cho đồ 220.000đ) để bảo vệ sinh viên.
                  </p>
                </div>
                <div className="bg-primary-container border border-primary/20 rounded-md p-space-4 flex flex-col gap-space-2">
                  <span className="font-body text-body-medium text-on-primary-container">
                    Ví dụ: Kit Arduino Uno R3 (Giá mới 220.000đ)
                  </span>
                  <span className="font-price text-price text-primary tabular-nums">
                    Giá gợi ý: {formatVnd(Math.min(55000, Math.round(39000 * seasonalMultiplier)))} / 4 tuần
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      showToast(
                        `Đã cập nhật hệ số mùa vụ K_mùa = ${seasonalMultiplier.toFixed(1)}`,
                        'success'
                      )
                    }
                    className="mt-space-1 h-9 px-space-4 rounded bg-primary text-on-primary self-start font-caption text-caption"
                  >
                    Áp dụng toàn hệ thống ĐHQG-HCM
                  </button>
                </div>
              </div>
            </section>
          )}

          {/* Main Split Panels */}
          <section className="grid grid-cols-2 gap-space-6 items-start">
            {/* Left Panel: Hàng đợi duyệt Student e-KYC & Tin đăng */}
            {(section === 'overview' || section === 'ekyc' || section === 'moderation') && (
              <div
                className={`bg-surface border border-outline rounded-md p-space-6 flex flex-col gap-space-4 ${
                  section === 'ekyc' || section === 'moderation' ? 'col-span-2' : ''
                }`}
              >
                <div className="flex items-center justify-between border-b border-outline pb-space-3">
                  <h2 className="font-title text-card-title text-on-surface">
                    Hàng đợi duyệt Student e-KYC &amp; Tin đăng
                  </h2>
                  <span className="font-caption text-caption px-space-2.5 py-space-1 rounded-full bg-primary-container text-primary">
                    {pendingModerationCount} chờ xử lý
                  </span>
                </div>

                {moderationQueue.map((item) => (
                  <div
                    key={item.id}
                    className={`p-space-4 rounded-md border flex flex-col gap-space-3 ${
                      item.isFlagged
                        ? 'border-danger/40 bg-danger-container'
                        : 'border-outline bg-surface-soft'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-space-3">
                      <div className="flex flex-col gap-space-1">
                        <span
                          className={`font-body text-body-medium ${
                            item.isFlagged ? 'text-on-danger-container' : 'text-on-surface'
                          }`}
                        >
                          {item.email} • MSSV {item.mssv}
                        </span>
                        <span
                          className={`font-caption text-caption ${
                            item.isFlagged
                              ? 'text-on-danger-container'
                              : 'text-on-surface-variant'
                          }`}
                        >
                          Tin đăng: {item.listingTitle} • {item.university}
                        </span>
                      </div>
                      <span
                        className={`font-caption text-caption px-space-2 py-space-1 rounded-full shrink-0 ${
                          item.isFlagged
                            ? 'bg-danger text-on-danger'
                            : 'bg-success-container text-on-success-container'
                        }`}
                      >
                        {item.copyrightStatus}
                      </span>
                    </div>

                    <div
                      className={`flex items-center justify-between gap-space-3 pt-space-2 border-t ${
                        item.isFlagged ? 'border-danger/20' : 'border-outline'
                      }`}
                    >
                      <span
                        className={`inline-flex items-center gap-space-1 ${
                          item.isFlagged
                            ? 'text-on-danger-container'
                            : 'text-on-success-container'
                        }`}
                      >
                        <span
                          className={`material-symbols-outlined text-[15px] ${
                            item.isFlagged ? 'text-danger' : 'text-success icon-filled'
                          }`}
                          aria-hidden="true"
                        >
                          {item.isFlagged ? 'warning' : 'verified'}
                        </span>
                        <span className="font-caption text-caption">{item.ekycNote}</span>
                      </span>

                      {item.status === 'pending' ? (
                        <div className="flex items-center gap-space-2">
                          <button
                            type="button"
                            onClick={() => resolveModeration(item.id, 'approved')}
                            className={`h-8 px-space-3 rounded font-caption text-caption ${
                              item.isFlagged
                                ? 'border border-outline bg-surface text-on-surface hover:bg-surface-soft'
                                : 'bg-success-container border border-success text-on-success-container'
                            }`}
                          >
                            Duyệt
                          </button>
                          <button
                            type="button"
                            onClick={() => resolveModeration(item.id, 'rejected')}
                            className={`h-8 px-space-3 rounded font-caption text-caption ${
                              item.isFlagged
                                ? 'bg-danger text-on-danger'
                                : 'border border-outline bg-surface text-danger'
                            }`}
                          >
                            Từ chối
                          </button>
                        </div>
                      ) : (
                        <span
                          className={`font-caption text-caption px-space-2.5 py-space-1 rounded-full ${
                            item.status === 'approved'
                              ? 'bg-success-container text-on-success-container'
                              : 'bg-danger text-on-danger'
                          }`}
                        >
                          {item.status === 'approved' ? 'Đã duyệt' : 'Đã từ chối'}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Right Panel: Phân xử tranh chấp & Ví trung gian */}
            {(section === 'overview' || section === 'disputes') && (
              <div
                className={`bg-surface border border-outline rounded-md p-space-6 flex flex-col gap-space-4 ${
                  section === 'disputes' ? 'col-span-2' : ''
                }`}
              >
                <div className="flex items-center justify-between border-b border-outline pb-space-3">
                  <h2 className="font-title text-card-title text-on-surface">
                    Phân xử tranh chấp &amp; Ví trung gian
                  </h2>
                  <span className="font-caption text-caption px-space-2.5 py-space-1 rounded-full bg-warning-container text-on-warning-container">
                    {openDisputesCount} hồ sơ cần xử lý
                  </span>
                </div>

                {disputes.map((d) => (
                  <div
                    key={d.id}
                    className="p-space-4 rounded-md border border-outline bg-surface-soft flex flex-col gap-space-4"
                  >
                    <div className="flex items-start justify-between gap-space-3">
                      <div className="flex flex-col gap-space-1">
                        <span className="font-title text-card-title text-on-surface">
                          #{d.id} • {d.itemTitle}
                        </span>
                        <span className="font-caption text-caption text-on-surface-variant">
                          {d.pickupPoint} • {d.description}
                        </span>
                      </div>
                      <span className="font-caption text-caption px-space-2.5 py-space-1 rounded-full bg-primary-container text-primary tabular-nums shrink-0">
                        Đóng băng: {formatVnd(d.frozenAmount)}
                      </span>
                    </div>

                    {/* Side-by-side Handover vs Return Proof */}
                    <div className="grid grid-cols-2 gap-space-3">
                      <div className="flex flex-col gap-space-1.5">
                        <div className="aspect-[16/10] rounded overflow-hidden border border-outline bg-surface">
                          <img
                            src={d.handoverImage}
                            alt="Ảnh bàn giao lúc nhận"
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <span className="font-caption text-caption text-on-surface-variant">
                          {d.handoverNote}
                        </span>
                      </div>
                      <div className="flex flex-col gap-space-1.5">
                        <div className="aspect-[16/10] rounded overflow-hidden border border-warning bg-surface">
                          <img
                            src={d.returnImage}
                            alt="Ảnh đối chiếu lúc trả"
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <span className="font-caption text-caption text-on-warning-container">
                          {d.returnNote}
                        </span>
                      </div>
                    </div>

                    {d.status === 'open' ? (
                      <div className="flex items-center gap-space-3 pt-space-2 border-t border-outline">
                        <button
                          type="button"
                          onClick={() => resolveDispute(d.id, 'refunded_100')}
                          className="h-10 px-space-4 rounded bg-primary text-on-primary flex items-center justify-center shrink-0 hover:opacity-95"
                        >
                          <span className="font-body text-body-medium">Hoàn 100% cọc</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => resolveDispute(d.id, 'insurance_compensated')}
                          className="flex-1 h-10 px-space-3 rounded bg-warning-container border border-warning text-on-warning-container flex items-center justify-center hover:opacity-95"
                        >
                          <span className="font-caption text-caption">
                            Trích quỹ bảo hiểm bồi hoàn
                          </span>
                        </button>
                      </div>
                    ) : (
                      <div className="pt-space-2 border-t border-outline flex items-center justify-between">
                        <span className="font-caption text-caption text-on-success-container bg-success-container px-space-3 py-space-1 rounded-full">
                          {d.status === 'refunded_100'
                            ? 'Đã hoàn 100% tiền cọc về Ví sinh viên'
                            : 'Đã trích quỹ bảo hiểm 5.000đ bồi hoàn'}
                        </span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  );
};
