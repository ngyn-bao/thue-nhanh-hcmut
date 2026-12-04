import React, { useState } from 'react';
import { Navbar } from '../components/Navbar';
import { AccountSidebar } from '../components/AccountSidebar';
import { useApp } from '../context/AppContext';

const PICKUP_OPTIONS = [
  'Sảnh tòa BA4 – KTX Khu B',
  'Cổng ĐH Bách Khoa',
  'Thư viện Trung tâm ĐHQG',
  'Sảnh KTX Khu A',
];

export const EkycPage: React.FC = () => {
  const { user, updateUserPreferences } = useApp();

  const [defaultCampus, setDefaultCampus] = useState(user.defaultCampus);
  const [refundAccount, setRefundAccount] = useState(user.refundAccount);
  const [preferredPoints, setPreferredPoints] = useState<string[]>(
    user.preferredPickupPoints
  );

  const togglePoint = (pt: string) => {
    setPreferredPoints((prev) =>
      prev.includes(pt) ? prev.filter((p) => p !== pt) : [...prev, pt]
    );
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserPreferences({
      defaultCampus,
      refundAccount,
      preferredPickupPoints: preferredPoints,
    });
  };

  return (
    <div className="min-h-screen w-full bg-surface-soft flex flex-col">
      <Navbar variant="marketplace" />

      <main className="flex-1 py-space-8 px-space-6">
        <div className="max-w-[1200px] w-full mx-auto grid grid-cols-[260px_1fr] gap-space-6 items-start">
          <AccountSidebar activeTab="ekyc" />

          {/* Right Main Content */}
          <div className="w-full flex flex-col gap-space-6">
            {/* Student Trust Header Card */}
            <section className="bg-surface border border-outline rounded-md p-space-6 flex flex-col gap-space-6">
              <div className="flex items-center justify-between gap-space-6">
                <div className="flex items-center gap-space-4">
                  <div className="w-16 h-16 rounded-full overflow-hidden shrink-0 border-2 border-success">
                    <img
                      src={user.avatar}
                      alt={user.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex flex-col gap-space-1">
                    <div className="flex flex-wrap items-center gap-space-2">
                      <h1 className="font-h1 text-h1 text-on-surface">{user.name}</h1>
                      <span className="inline-flex items-center gap-space-1 px-space-3 py-space-1 rounded-full bg-success-container text-on-success-container">
                        <span className="material-symbols-outlined text-[16px] text-success icon-filled" aria-hidden="true">
                          verified
                        </span>
                        <span className="font-caption text-caption">
                          Đã xác thực Sinh viên ĐHQG
                        </span>
                      </span>
                    </div>
                    <p className="font-body text-body text-on-surface-variant">
                      {user.faculty} • Trường {user.university} (ĐHQG-HCM)
                    </p>
                  </div>
                </div>
              </div>

              {/* Trust Metrics */}
              <div className="grid grid-cols-3 gap-space-4 pt-space-4 border-t border-outline">
                <div className="bg-surface-soft border border-outline rounded p-space-3 flex items-center gap-space-3">
                  <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-warning-container text-on-warning-container shrink-0">
                    <span className="material-symbols-outlined text-[20px] text-warning icon-filled" aria-hidden="true">
                      star
                    </span>
                  </span>
                  <div className="flex flex-col">
                    <span className="font-title text-card-title text-on-surface tabular-nums">
                      {user.rating} ★ Đánh giá
                    </span>
                    <span className="font-caption text-caption text-on-surface-variant">
                      Từ {user.transactionsCount} giao dịch thành công
                    </span>
                  </div>
                </div>

                <div className="bg-surface-soft border border-outline rounded p-space-3 flex items-center gap-space-3">
                  <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-success-container text-on-success-container shrink-0">
                    <span className="material-symbols-outlined text-[20px] text-success icon-filled" aria-hidden="true">
                      schedule
                    </span>
                  </span>
                  <div className="flex flex-col">
                    <span className="font-title text-card-title text-on-surface tabular-nums">
                      {user.onTimeRate}% Trả đồ đúng hạn
                    </span>
                    <span className="font-caption text-caption text-on-surface-variant">
                      Không có lượt trễ hạn
                    </span>
                  </div>
                </div>

                <div className="bg-surface-soft border border-outline rounded p-space-3 flex items-center gap-space-3">
                  <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-primary-container text-primary shrink-0">
                    <span className="material-symbols-outlined text-[20px] icon-filled" aria-hidden="true">
                      verified_user
                    </span>
                  </span>
                  <div className="flex flex-col">
                    <span className="font-title text-card-title text-on-surface tabular-nums">
                      {user.disputesCount} Khiếu nại
                    </span>
                    <span className="font-caption text-caption text-on-surface-variant">
                      Uy tín cấp độ Sinh viên Vàng
                    </span>
                  </div>
                </div>
              </div>
            </section>

            {/* 2-Step Student e-KYC Verification Card */}
            <section className="bg-surface border border-outline rounded-md p-space-6 flex flex-col gap-space-4">
              <h2 className="font-h2 text-h2 text-on-surface border-b border-outline pb-space-3">
                Hồ sơ xác thực Student e-KYC (2 bước)
              </h2>

              <div className="flex flex-col gap-space-4">
                <div className="p-space-4 rounded-md bg-surface-soft border border-success/30 flex items-center justify-between gap-space-4">
                  <div className="flex items-start gap-space-3">
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-success-container text-on-success-container shrink-0 mt-0.5">
                      <span className="material-symbols-outlined text-[18px] text-success icon-filled" aria-hidden="true">
                        check_circle
                      </span>
                    </span>
                    <div className="flex flex-col gap-space-1">
                      <span className="font-title text-card-title text-on-surface">
                        Bước 1: Xác thực Email sinh viên (.edu.vn)
                      </span>
                      <span className="font-body text-body text-on-surface-variant">
                        {user.email}
                      </span>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-space-1 px-space-3 py-space-1 rounded-full bg-success-container text-on-success-container shrink-0">
                    <span className="font-caption text-caption">Đã xác minh</span>
                  </span>
                </div>

                <div className="p-space-4 rounded-md bg-surface-soft border border-success/30 flex items-start justify-between gap-space-4">
                  <div className="flex items-start gap-space-3">
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-success-container text-on-success-container shrink-0 mt-0.5">
                      <span className="material-symbols-outlined text-[18px] text-success icon-filled" aria-hidden="true">
                        check_circle
                      </span>
                    </span>
                    <div className="flex flex-col gap-space-1">
                      <span className="font-title text-card-title text-on-surface">
                        Bước 2: Đối chiếu Thẻ sinh viên vật lý
                      </span>
                      <p className="font-body text-body text-on-surface-variant max-w-prose">
                        Thông tin định danh được mã hóa theo Nghị định 13/2023/NĐ-CP và chỉ hiển thị
                        cho đối tác khi đơn thuê được xác nhận.
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-space-1 px-space-3 py-space-1 rounded-full bg-success-container text-on-success-container shrink-0">
                    <span className="font-caption text-caption">Đã đối chiếu</span>
                  </span>
                </div>
              </div>
            </section>

            {/* Default Campus Preferences Form */}
            <form
              onSubmit={handleSave}
              className="bg-surface border border-outline rounded-md p-space-6 flex flex-col gap-space-4"
            >
              <h2 className="font-h2 text-h2 text-on-surface border-b border-outline pb-space-3">
                Thiết lập khu vực &amp; Tài khoản nhận tiền
              </h2>

              <div className="grid grid-cols-2 gap-space-4">
                <div className="flex flex-col gap-space-1.5">
                  <label
                    htmlFor="default-campus"
                    className="font-body text-body-medium text-on-surface"
                  >
                    Khu vực KTX / Trường mặc định
                  </label>
                  <select
                    id="default-campus"
                    value={defaultCampus}
                    onChange={(e) => setDefaultCampus(e.target.value)}
                    className="h-10 px-space-3 rounded border border-outline bg-surface text-body font-body text-on-surface focus:border-primary focus:outline-none"
                  >
                    <option>KTX Khu B – ĐHQG-HCM</option>
                    <option>KTX Khu A – ĐHQG-HCM</option>
                    <option>ĐH Bách Khoa (Cơ sở Dĩ An)</option>
                    <option>ĐH Khoa học Tự nhiên (Linh Trung)</option>
                  </select>
                </div>

                <div className="flex flex-col gap-space-1.5">
                  <label
                    htmlFor="refund-account"
                    className="font-body text-body-medium text-on-surface"
                  >
                    Tài khoản ngân hàng / Ví hoàn tiền chính
                  </label>
                  <input
                    id="refund-account"
                    type="text"
                    value={refundAccount}
                    onChange={(e) => setRefundAccount(e.target.value)}
                    className="h-10 px-space-3 rounded border border-outline bg-surface text-body font-body text-on-surface focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-space-2">
                <span className="font-body text-body-medium text-on-surface">
                  Điểm giao nhận ưu tiên
                </span>
                <div className="flex flex-wrap gap-space-2">
                  {PICKUP_OPTIONS.map((pt) => {
                    const active = preferredPoints.includes(pt);
                    return (
                      <button
                        key={pt}
                        type="button"
                        onClick={() => togglePoint(pt)}
                        className={`inline-flex items-center gap-space-1 px-space-3 py-space-2 rounded-full border transition-colors ${
                          active
                            ? 'bg-primary-container border-primary text-primary'
                            : 'bg-surface border-outline text-on-surface-variant hover:border-primary'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                          location_on
                        </span>
                        <span className="font-caption text-caption">{pt}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-space-2 flex justify-end">
                <button
                  type="submit"
                  className="h-10 px-space-6 rounded bg-primary text-on-primary inline-flex items-center justify-center hover:opacity-95 transition-colors duration-state-change"
                >
                  <span className="font-body text-body-medium">Lưu thay đổi</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
};
