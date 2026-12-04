import React, { useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { BrandLogo } from '../components/BrandLogo';
import { Navbar } from '../components/Navbar';
import { useApp } from '../context/AppContext';
import { PaymentMethod, ProtectionType } from '../types';
import { formatVnd } from '../utils/format';

interface CheckoutLocationState {
  weeks?: number;
  startDate?: string;
  endDate?: string;
  pickupPoint?: string;
  protectionType?: ProtectionType;
  rentalFee?: number;
  protectionAmount?: number;
  totalPaid?: number;
}

export const CheckoutPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const { products, user, walletAvailable, createOrder } = useApp();

  const product = products.find((p) => p.id === id) || products[0];
  const state = (location.state as CheckoutLocationState) || {};

  const weeks = state.weeks ?? 4;
  const startDate = state.startDate ?? '04/12/2026';
  const endDate = state.endDate ?? '01/01/2027';
  const pickupPoint = state.pickupPoint ?? 'Sảnh KTX Khu B • ĐHQG-HCM';
  const protectionType: ProtectionType =
    state.protectionType ?? (product.hasInsurance5k ? 'insurance_5k' : 'escrow_deposit');
  const rentalFee = state.rentalFee ?? product.priceFourWeeks;
  const protectionAmount =
    state.protectionAmount ?? (protectionType === 'insurance_5k' ? 5000 : product.depositAmount);
  const totalPaid = state.totalPaid ?? rentalFee + protectionAmount;

  const [pickupSlot, setPickupSlot] = useState('Hôm nay, 04/12 (17:30 – 18:30)');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('vietqr');

  const handleConfirmPay = () => {
    createOrder({
      product,
      weeks,
      startDate,
      endDate,
      pickupPoint,
      pickupSlot,
      protectionType,
      paymentMethod,
      rentalFee,
      protectionAmount,
      totalPaid,
    });
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen w-full bg-surface-soft flex flex-col">
      <Navbar
        variant="checkout"
        backTo={`/product/${product.id}`}
        backLabel="Quay lại sản phẩm"
      />

      <main className="flex-1 py-space-8 px-space-6">
        <div className="max-w-[1200px] w-full mx-auto flex flex-col gap-space-6">
          <h1 className="font-h1 text-h1 text-on-surface">
            Xác nhận đơn thuê &amp; Thanh toán
          </h1>

          <div className="grid grid-cols-[720px_448px] gap-space-8 items-start">
            {/* Left Column (720px) */}
            <div className="w-full flex flex-col gap-space-6">
              {/* Section 1: Xác nhận thông tin giao nhận */}
              <section className="bg-surface border border-outline rounded-md p-space-6 flex flex-col gap-space-4">
                <div className="flex items-center justify-between border-b border-outline pb-space-3">
                  <h2 className="font-h2 text-h2 text-on-surface">
                    1. Xác nhận thông tin giao nhận
                  </h2>
                  <span className="inline-flex items-center gap-space-1 px-space-2 py-space-1 rounded-full bg-success-container text-on-success-container">
                    <span className="material-symbols-outlined text-[14px] text-success icon-filled" aria-hidden="true">
                      verified
                    </span>
                    <span className="font-caption text-caption">Đã xác thực SV</span>
                  </span>
                </div>

                {/* Pre-filled Verified Renter Info */}
                <div className="flex items-center gap-space-3 p-space-3 rounded bg-surface-soft border border-outline">
                  <div className="w-10 h-10 rounded-full overflow-hidden shrink-0 border border-outline">
                    <img
                      src={user.avatar}
                      alt={user.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex flex-col gap-space-1">
                    <span className="font-caption text-caption text-on-surface-variant">
                      Người thuê
                    </span>
                    <span className="font-body text-body-medium text-on-surface">
                      {user.name} • MSSV {user.mssv} • {user.university}
                    </span>
                  </div>
                </div>

                {/* Selected Pickup Spot Chip & Time Slot Selector */}
                <div className="grid grid-cols-2 gap-space-4">
                  <div className="flex flex-col gap-space-2">
                    <span className="font-body text-body-medium text-on-surface">
                      Điểm giao nhận đã chọn
                    </span>
                    <div className="inline-flex items-center gap-space-2 px-space-3 py-space-2.5 rounded bg-primary-container border border-primary text-primary self-start">
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        location_on
                      </span>
                      <span className="font-body text-body-medium">{pickupPoint}</span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-space-2">
                    <label
                      htmlFor="pickup-slot"
                      className="font-body text-body-medium text-on-surface"
                    >
                      Khung giờ nhận đồ
                    </label>
                    <select
                      id="pickup-slot"
                      value={pickupSlot}
                      onChange={(e) => setPickupSlot(e.target.value)}
                      className="h-11 px-space-3 rounded border border-outline bg-surface text-body font-body text-on-surface focus:border-primary focus:outline-none"
                    >
                      <option>Hôm nay, 04/12 (17:30 – 18:30)</option>
                      <option>Ngày mai, 05/12 (09:00 – 10:00)</option>
                      <option>Ngày mai, 05/12 (12:00 – 13:00)</option>
                    </select>
                  </div>
                </div>
              </section>

              {/* Section 2: Phương thức thanh toán trực tuyến */}
              <section className="bg-surface border border-outline rounded-md p-space-6 flex flex-col gap-space-4">
                <h2 className="font-h2 text-h2 text-on-surface border-b border-outline pb-space-3">
                  2. Phương thức thanh toán trực tuyến
                </h2>

                <div className="flex flex-col gap-space-3" role="radiogroup" aria-label="Phương thức thanh toán">
                  {/* Option 1: VietQR */}
                  <label
                    className={`flex items-center justify-between gap-space-4 p-space-4 rounded-md cursor-pointer transition-colors ${
                      paymentMethod === 'vietqr'
                        ? 'border-2 border-primary bg-primary-container'
                        : 'border border-outline bg-surface hover:border-outline-strong'
                    }`}
                  >
                    <div className="flex items-center gap-space-3">
                      <input
                        type="radio"
                        name="payment-method"
                        checked={paymentMethod === 'vietqr'}
                        onChange={() => setPaymentMethod('vietqr')}
                        className="w-4 h-4 accent-primary"
                      />
                      <span className="inline-flex items-center justify-center w-10 h-10 rounded bg-surface border border-outline shrink-0">
                        <span className="material-symbols-outlined text-[22px] text-primary" aria-hidden="true">
                          qr_code_2
                        </span>
                      </span>
                      <div className="flex flex-col gap-space-1">
                        <span className="font-body text-body-medium text-on-primary-container">
                          VietQR / Chuyển khoản nhanh
                        </span>
                        <span className="font-caption text-caption text-primary">
                          Khuyên dùng – 0đ phí giao dịch • Xác nhận tức thì
                        </span>
                      </div>
                    </div>
                    <span className="font-caption text-caption px-space-2 py-space-1 rounded-full bg-surface text-primary border border-primary/20">
                      Khuyên dùng
                    </span>
                  </label>

                  {/* Option 2: MoMo */}
                  <label
                    className={`flex items-center justify-between gap-space-4 p-space-4 rounded-md cursor-pointer transition-colors ${
                      paymentMethod === 'momo'
                        ? 'border-2 border-primary bg-primary-container'
                        : 'border border-outline bg-surface hover:border-outline-strong'
                    }`}
                  >
                    <div className="flex items-center gap-space-3">
                      <input
                        type="radio"
                        name="payment-method"
                        checked={paymentMethod === 'momo'}
                        onChange={() => setPaymentMethod('momo')}
                        className="w-4 h-4 accent-primary"
                      />
                      <span className="inline-flex items-center justify-center w-10 h-10 rounded bg-danger-container border border-danger/20 shrink-0">
                        <span className="material-symbols-outlined text-[22px] text-danger" aria-hidden="true">
                          account_balance_wallet
                        </span>
                      </span>
                      <div className="flex flex-col gap-space-1">
                        <span className="font-body text-body-medium text-on-surface">MoMo</span>
                        <span className="font-caption text-caption text-on-surface-variant">
                          Thanh toán nhanh qua ứng dụng MoMo
                        </span>
                      </div>
                    </div>
                  </label>

                  {/* Option 3: ZaloPay */}
                  <label
                    className={`flex items-center justify-between gap-space-4 p-space-4 rounded-md cursor-pointer transition-colors ${
                      paymentMethod === 'zalopay'
                        ? 'border-2 border-primary bg-primary-container'
                        : 'border border-outline bg-surface hover:border-outline-strong'
                    }`}
                  >
                    <div className="flex items-center gap-space-3">
                      <input
                        type="radio"
                        name="payment-method"
                        checked={paymentMethod === 'zalopay'}
                        onChange={() => setPaymentMethod('zalopay')}
                        className="w-4 h-4 accent-primary"
                      />
                      <span className="inline-flex items-center justify-center w-10 h-10 rounded bg-primary-container border border-primary/20 shrink-0">
                        <span className="material-symbols-outlined text-[22px] text-primary" aria-hidden="true">
                          payments
                        </span>
                      </span>
                      <div className="flex flex-col gap-space-1">
                        <span className="font-body text-body-medium text-on-surface">ZaloPay</span>
                        <span className="font-caption text-caption text-on-surface-variant">
                          Liên kết tài khoản ZaloPay sinh viên
                        </span>
                      </div>
                    </div>
                  </label>

                  {/* Option 4: Ví Thuê nhanh */}
                  <label
                    className={`flex items-center justify-between gap-space-4 p-space-4 rounded-md cursor-pointer transition-colors ${
                      paymentMethod === 'wallet'
                        ? 'border-2 border-primary bg-primary-container'
                        : 'border border-outline bg-surface hover:border-outline-strong'
                    }`}
                  >
                    <div className="flex items-center gap-space-3">
                      <input
                        type="radio"
                        name="payment-method"
                        checked={paymentMethod === 'wallet'}
                        onChange={() => setPaymentMethod('wallet')}
                        className="w-4 h-4 accent-primary"
                      />
                      <span className="inline-flex items-center justify-center w-10 h-10 rounded bg-accent-container border border-accent/20 shrink-0">
                        <BrandLogo size={26} />
                      </span>
                      <div className="flex flex-col gap-space-1">
                        <span className="font-body text-body-medium text-on-surface">
                          Ví Thuê nhanh
                        </span>
                        <span className="font-caption text-caption text-on-surface-variant tabular-nums">
                          Số dư khả dụng: {formatVnd(walletAvailable)}
                        </span>
                      </div>
                    </div>
                  </label>
                </div>
              </section>

              {/* Escrow Protection Banner */}
              <div className="rounded-md bg-primary-container border border-primary/20 p-space-4 flex items-start gap-space-3">
                <span className="material-symbols-outlined text-[22px] text-primary shrink-0 mt-0.5 icon-filled" aria-hidden="true">
                  verified_user
                </span>
                <p className="font-body text-body text-on-primary-container">
                  <span className="font-semibold">Bảo chứng giao dịch an toàn:</span> Tiền thuê chỉ
                  chuyển cho chủ đồ sau khi bạn xác nhận đã nhận thiết bị nguyên vẹn tại điểm hẹn.
                </p>
              </div>
            </div>

            {/* Right Column: Sticky Financial Transparency Card (448px) */}
            <aside className="sticky top-24 w-full bg-surface border border-outline rounded-md shadow-sm p-space-6 flex flex-col gap-space-6">
              <h2 className="font-h2 text-h2 text-on-surface border-b border-outline pb-space-3">
                Tóm tắt đơn thuê
              </h2>

              <div className="flex items-start gap-space-3">
                <div className="w-20 aspect-[4/3] rounded overflow-hidden bg-surface-container border border-outline shrink-0">
                  <img
                    src={product.images[0]}
                    alt={product.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex flex-col gap-space-1">
                  <h3 className="font-title text-card-title text-on-surface">
                    {product.title} (Độ mới {product.conditionPercent}% – Giá tham chiếu mới{' '}
                    {formatVnd(product.retailPrice)})
                  </h3>
                  <span className="font-body text-body text-on-surface-variant tabular-nums">
                    {weeks} tuần ({startDate} – {endDate})
                  </span>
                  <span className="inline-flex items-center gap-space-1 text-on-surface-variant">
                    <span className="material-symbols-outlined text-[14px] text-primary" aria-hidden="true">
                      location_on
                    </span>
                    <span className="font-caption text-caption">{pickupPoint}</span>
                  </span>
                </div>
              </div>

              <div className="border-t border-outline pt-space-4 flex flex-col gap-space-3">
                <div className="flex items-center justify-between gap-space-4">
                  <span className="font-body text-body text-on-surface-variant">
                    Tiền thuê thiết bị ({weeks} tuần):
                  </span>
                  <span className="font-body text-body-medium text-on-surface tabular-nums shrink-0">
                    {formatVnd(rentalFee)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-space-4">
                  <span className="font-body text-body text-on-surface-variant">
                    {protectionType === 'insurance_5k'
                      ? 'Gói bảo hiểm hư hỏng/mất mát (phí không hoàn lại):'
                      : 'Tiền cọc tạm giữ Ví trung gian (hoàn 100%):'}
                  </span>
                  <span className="font-body text-body-medium text-on-surface tabular-nums shrink-0">
                    {formatVnd(protectionAmount)}
                  </span>
                </div>
              </div>

              <div className="border-t border-outline pt-space-4 flex items-center justify-between">
                <span className="font-title text-card-title text-on-surface">Tổng thanh toán:</span>
                <span className="font-price text-price-lg text-primary tabular-nums">
                  {formatVnd(totalPaid)}
                </span>
              </div>

              <button
                type="button"
                onClick={handleConfirmPay}
                className="w-full h-12 rounded bg-accent text-on-accent flex items-center justify-center hover:opacity-95 transition-colors duration-state-change ease-state-change"
              >
                <span className="font-title text-card-title tabular-nums">
                  Xác nhận &amp; Thanh toán {formatVnd(totalPaid)}
                </span>
              </button>
            </aside>
          </div>
        </div>
      </main>
    </div>
  );
};
