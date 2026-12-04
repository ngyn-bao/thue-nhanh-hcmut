import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { AccountSidebar } from '../components/AccountSidebar';
import { ProductCard } from '../components/ProductCard';
import { useApp } from '../context/AppContext';
import { Order } from '../types';
import { formatVnd } from '../utils/format';

type DashTab = 'borrowing' | 'lending' | 'wallet' | 'listings';

export const DashboardPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialTab = (searchParams.get('tab') as DashTab) || 'borrowing';

  const {
    orders,
    products,
    walletAvailable,
    walletEscrow,
    walletTransactions,
    confirmOrderReceived,
    confirmOrderReturned,
    fileOrderDispute,
    withdrawWallet,
  } = useApp();

  const [activeTab, setActiveTab] = useState<DashTab>(initialTab);
  const [withdrawModalOpen, setWithdrawModalOpen] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState('100000');
  const [withdrawTarget, setWithdrawTarget] = useState('Vietcombank •••• 4829');
  const [disputeTargetOrder, setDisputeTargetOrder] = useState<Order | null>(null);
  const [disputeReason, setDisputeReason] = useState('');

  const borrowingOrders = orders.filter((o) => o.role === 'renter');
  const lendingOrders = orders.filter((o) => o.role === 'lender');
  const myListings = products.filter((p) => p.isMyListing);

  const sidebarTab =
    activeTab === 'borrowing'
      ? 'borrowing'
      : activeTab === 'lending'
      ? 'lending'
      : activeTab === 'listings'
      ? 'listings'
      : 'overview';

  const handleSidebarSelect = (
    tab: 'overview' | 'borrowing' | 'lending' | 'listings'
  ) => {
    if (tab === 'overview') setActiveTab('borrowing');
    else setActiveTab(tab);
  };

  const handleWithdrawSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseInt(withdrawAmount, 10) || 0;
    if (amt > 0 && amt <= walletAvailable) {
      withdrawWallet(amt, withdrawTarget);
      setWithdrawModalOpen(false);
    }
  };

  const handleDisputeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!disputeTargetOrder) return;
    fileOrderDispute(disputeTargetOrder.id, disputeReason);
    setDisputeTargetOrder(null);
    setDisputeReason('');
  };

  const renderStatusBadge = (status: Order['status']) => {
    if (status === 'Đang thuê') {
      return (
        <span className="inline-flex items-center gap-space-1 px-space-2 py-space-1 rounded-full bg-success-container text-on-success-container">
          <span className="material-symbols-outlined text-[13px] text-success icon-filled" aria-hidden="true">
            check_circle
          </span>
          <span className="font-caption text-caption">Đang thuê</span>
        </span>
      );
    }
    if (status === 'Chờ nhận đồ') {
      return (
        <span className="inline-flex items-center gap-space-1 px-space-2 py-space-1 rounded-full bg-warning-container text-on-warning-container">
          <span className="material-symbols-outlined text-[13px] text-warning icon-filled" aria-hidden="true">
            schedule
          </span>
          <span className="font-caption text-caption">Chờ nhận đồ</span>
        </span>
      );
    }
    if (status === 'Đang khiếu nại') {
      return (
        <span className="inline-flex items-center gap-space-1 px-space-2 py-space-1 rounded-full bg-danger-container text-on-danger-container">
          <span className="material-symbols-outlined text-[13px] text-danger icon-filled" aria-hidden="true">
            warning
          </span>
          <span className="font-caption text-caption">Đang khiếu nại</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-space-1 px-space-2 py-space-1 rounded-full bg-primary-container text-primary">
        <span className="material-symbols-outlined text-[13px] text-primary icon-filled" aria-hidden="true">
          task_alt
        </span>
        <span className="font-caption text-caption">Đã hoàn tất</span>
      </span>
    );
  };

  const displayedOrders =
    activeTab === 'lending' ? lendingOrders : borrowingOrders;

  return (
    <div className="min-h-screen w-full bg-surface-soft flex flex-col">
      <Navbar variant="marketplace" />

      <main className="flex-1 py-space-8 px-space-6">
        <div className="max-w-[1200px] w-full mx-auto grid grid-cols-[260px_1fr] gap-space-6 items-start">
          <AccountSidebar
            activeTab={sidebarTab}
            onSelectDashboardTab={handleSidebarSelect}
          />

          {/* Right Main Dashboard */}
          <div className="w-full flex flex-col gap-space-6">
            <div className="flex items-center justify-between">
              <h1 className="font-h1 text-h1 text-on-surface">
                Tổng quan &amp; Ví trung gian
              </h1>
              <span className="font-caption text-caption text-on-surface-variant">
                Cập nhật lúc 10:45 • 04/12/2026
              </span>
            </div>

            {/* Top Escrow Wallet Cards */}
            <div className="grid grid-cols-2 gap-space-6 items-stretch">
              {/* Card 1: Cobalt */}
              <div className="bg-primary text-on-primary rounded-md p-space-6 flex flex-col justify-between gap-space-4">
                <div className="flex items-start justify-between">
                  <div className="flex flex-col gap-space-1">
                    <span className="font-body text-body text-primary-container">
                      Số dư khả dụng
                    </span>
                    <span className="font-price text-price-lg text-on-primary tabular-nums">
                      {formatVnd(walletAvailable)}
                    </span>
                  </div>
                  <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface/15">
                    <span className="material-symbols-outlined text-[22px] text-on-primary" aria-hidden="true">
                      account_balance_wallet
                    </span>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setWithdrawModalOpen(true)}
                  className="inline-flex items-center justify-center gap-space-2 h-10 px-space-4 rounded bg-surface text-primary hover:bg-primary-container transition-colors duration-state-change self-start"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    arrow_outward
                  </span>
                  <span className="font-body text-body-medium">
                    Rút về ngân hàng / MoMo
                  </span>
                </button>
              </div>

              {/* Card 2: Escrow */}
              <div className="bg-surface border border-outline rounded-md p-space-6 flex flex-col justify-between gap-space-4">
                <div className="flex items-start justify-between gap-space-4">
                  <div className="flex flex-col gap-space-1">
                    <span className="font-body text-body text-on-surface-variant">
                      Tiền cọc &amp; Đơn đang tạm giữ (Escrow)
                    </span>
                    <span className="font-price text-price-lg text-on-surface tabular-nums">
                      {formatVnd(walletEscrow)}
                    </span>
                  </div>
                  <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-warning-container text-on-warning-container shrink-0">
                    <span className="material-symbols-outlined text-[22px] text-warning icon-filled" aria-hidden="true">
                      lock
                    </span>
                  </span>
                </div>
                <div className="inline-flex items-center gap-space-1.5 px-space-2.5 py-space-1 rounded-full bg-warning-container text-on-warning-container self-start">
                  <span className="material-symbols-outlined text-[14px] text-warning" aria-hidden="true">
                    info
                  </span>
                  <span className="font-caption text-caption">
                    Tự động hoàn trả 100% khi hoàn tất bàn giao
                  </span>
                </div>
              </div>
            </div>

            {/* Tabs Container */}
            <div className="bg-surface border border-outline rounded-md overflow-hidden flex flex-col">
              <div className="flex items-center gap-space-6 px-space-6 border-b border-outline">
                {(
                  [
                    { key: 'borrowing', label: `Đơn đi thuê (${borrowingOrders.length})` },
                    { key: 'lending', label: `Đơn cho thuê (${lendingOrders.length})` },
                    { key: 'wallet', label: 'Lịch sử giao dịch ví' },
                    { key: 'listings', label: `Tin đăng của tôi (${myListings.length})` },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setActiveTab(t.key)}
                    className={`py-space-4 border-b-2 transition-colors ${
                      activeTab === t.key
                        ? 'border-primary text-primary'
                        : 'border-transparent text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    <span className="font-body text-body-medium">{t.label}</span>
                  </button>
                ))}
              </div>

              {/* Orders View */}
              {(activeTab === 'borrowing' || activeTab === 'lending') && (
                <div className="divide-y divide-outline">
                  {displayedOrders.map((order) => (
                    <div
                      key={order.id}
                      className="p-space-6 flex items-center justify-between gap-space-6"
                    >
                      <div className="flex items-center gap-space-4 flex-1">
                        <div className="w-24 aspect-[4/3] rounded overflow-hidden bg-surface-container border border-outline shrink-0">
                          <img
                            src={order.productImage}
                            alt={order.productTitle}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex flex-col gap-space-1.5">
                          <div className="flex items-center gap-space-2">
                            <h2 className="font-title text-card-title text-on-surface">
                              {order.productTitle}
                            </h2>
                            {renderStatusBadge(order.status)}
                          </div>
                          <div className="flex flex-wrap items-center gap-space-4 text-on-surface-variant">
                            <span className="font-body text-body">
                              {order.role === 'renter' ? 'Người cho thuê:' : 'Người thuê:'}{' '}
                              <span className="text-on-surface">{order.counterpartyName}</span>
                            </span>
                            <span className="font-body text-body">
                              Giao nhận: {order.pickupPoint}
                            </span>
                            <span className="font-body text-body-medium text-primary tabular-nums">
                              {order.status === 'Chờ nhận đồ'
                                ? `Hẹn nhận: ${order.pickupSlot}`
                                : `Hạn trả: ${order.endDate}`}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-space-2 shrink-0">
                        {order.status === 'Chờ nhận đồ' && (
                          <button
                            type="button"
                            onClick={() => confirmOrderReceived(order.id)}
                            className="h-10 px-space-4 rounded bg-accent text-on-accent hover:opacity-95 transition-colors duration-state-change"
                          >
                            <span className="font-body text-body-medium">
                              Xác nhận đã nhận đồ nguyên vẹn
                            </span>
                          </button>
                        )}
                        {order.status === 'Đang thuê' && (
                          <>
                            <button
                              type="button"
                              onClick={() => confirmOrderReturned(order.id)}
                              className="h-10 px-space-4 rounded bg-primary text-on-primary hover:opacity-95 transition-colors duration-state-change"
                            >
                              <span className="font-body text-body-medium">
                                Xác nhận trả đồ
                              </span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setDisputeTargetOrder(order)}
                              className="h-10 px-space-3 rounded border border-outline bg-surface text-on-surface-variant hover:border-danger hover:text-danger transition-colors duration-state-change"
                            >
                              <span className="font-body text-body-medium">Khiếu nại</span>
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Wallet Transactions View */}
              {activeTab === 'wallet' && (
                <div className="divide-y divide-outline">
                  {walletTransactions.map((tx) => (
                    <div
                      key={tx.id}
                      className="p-space-5 flex items-center justify-between gap-space-4"
                    >
                      <div className="flex flex-col gap-space-1">
                        <span className="font-body text-body-medium text-on-surface">
                          {tx.title}
                        </span>
                        <span className="font-caption text-caption text-on-surface-variant">
                          {tx.description} • {tx.date}
                        </span>
                      </div>
                      <div className="flex items-center gap-space-3 shrink-0">
                        <span
                          className={`font-price text-card-title tabular-nums ${
                            tx.amount > 0 ? 'text-success' : 'text-on-surface'
                          }`}
                        >
                          {tx.amount > 0 ? `+${formatVnd(tx.amount)}` : formatVnd(tx.amount)}
                        </span>
                        <span
                          className={`font-caption text-caption px-space-2 py-space-1 rounded-full ${
                            tx.status === 'Thành công'
                              ? 'bg-success-container text-on-success-container'
                              : 'bg-warning-container text-on-warning-container'
                          }`}
                        >
                          {tx.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* My Listings View */}
              {activeTab === 'listings' && (
                <div className="p-space-6 flex flex-col gap-space-4">
                  <div className="flex items-center justify-between">
                    <span className="font-body text-body text-on-surface-variant">
                      Các thiết bị bạn đang cho sinh viên ĐHQG-HCM thuê
                    </span>
                    <Link
                      to="/create-listing"
                      className="h-9 px-space-3 rounded bg-accent text-on-accent inline-flex items-center gap-space-1 font-caption text-caption"
                    >
                      <span className="material-symbols-outlined text-[16px]">add</span>
                      Đăng thêm tin mới
                    </Link>
                  </div>
                  <div className="grid grid-cols-3 gap-space-4">
                    {myListings.map((p) => (
                      <ProductCard key={p.id} product={p} priceMode="week" />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Withdraw Modal */}
      {withdrawModalOpen && (
        <div className="fixed inset-0 z-50 bg-on-surface/40 flex items-center justify-center p-space-6">
          <form
            onSubmit={handleWithdrawSubmit}
            className="w-full max-w-md bg-surface border border-outline rounded-lg p-space-6 flex flex-col gap-space-4 shadow-lg"
          >
            <div className="flex items-center justify-between border-b border-outline pb-space-3">
              <h2 className="font-h2 text-h2 text-on-surface">Rút tiền từ Ví Thuê nhanh</h2>
              <button
                type="button"
                onClick={() => setWithdrawModalOpen(false)}
                className="text-on-surface-variant hover:text-on-surface"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="flex flex-col gap-space-1.5">
              <label className="font-body text-body-medium text-on-surface">
                Số tiền rút (Khả dụng: {formatVnd(walletAvailable)})
              </label>
              <input
                type="number"
                min={10000}
                max={walletAvailable}
                value={withdrawAmount}
                onChange={(e) => setWithdrawAmount(e.target.value)}
                className="h-10 px-space-3 rounded border border-outline bg-surface text-body tabular-nums focus:border-primary focus:outline-none"
              />
            </div>
            <div className="flex flex-col gap-space-1.5">
              <label className="font-body text-body-medium text-on-surface">
                Tài khoản nhận tiền
              </label>
              <select
                value={withdrawTarget}
                onChange={(e) => setWithdrawTarget(e.target.value)}
                className="h-10 px-space-3 rounded border border-outline bg-surface text-body focus:border-primary focus:outline-none"
              >
                <option>Vietcombank •••• 4829</option>
                <option>Ví MoMo (090x xxx 829)</option>
              </select>
            </div>
            <div className="flex justify-end gap-space-2 pt-space-2">
              <button
                type="button"
                onClick={() => setWithdrawModalOpen(false)}
                className="h-10 px-space-4 rounded border border-outline text-on-surface-variant"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="h-10 px-space-4 rounded bg-primary text-on-primary font-body text-body-medium"
              >
                Xác nhận rút tiền
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Dispute Modal */}
      {disputeTargetOrder && (
        <div className="fixed inset-0 z-50 bg-on-surface/40 flex items-center justify-center p-space-6">
          <form
            onSubmit={handleDisputeSubmit}
            className="w-full max-w-md bg-surface border border-outline rounded-lg p-space-6 flex flex-col gap-space-4 shadow-lg"
          >
            <div className="flex items-center justify-between border-b border-outline pb-space-3">
              <h2 className="font-h2 text-h2 text-on-surface">Gửi khiếu nại đơn thuê</h2>
              <button
                type="button"
                onClick={() => setDisputeTargetOrder(null)}
                className="text-on-surface-variant hover:text-on-surface"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <p className="font-body text-body text-on-surface-variant">
              Đơn hàng: <strong className="text-on-surface">{disputeTargetOrder.productTitle}</strong>.
              Tiền cọc/thuê sẽ được đóng băng trong Ví Escrow để Admin ĐHQG-HCM phân xử.
            </p>
            <textarea
              rows={3}
              required
              placeholder="Mô tả vấn đề (VD: thiếu cảm biến siêu âm, thiết bị không lên nguồn...)"
              value={disputeReason}
              onChange={(e) => setDisputeReason(e.target.value)}
              className="p-space-3 rounded border border-outline bg-surface text-body focus:border-primary focus:outline-none"
            />
            <div className="flex justify-end gap-space-2 pt-space-2">
              <button
                type="button"
                onClick={() => setDisputeTargetOrder(null)}
                className="h-10 px-space-4 rounded border border-outline text-on-surface-variant"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="h-10 px-space-4 rounded bg-danger text-on-danger font-body text-body-medium"
              >
                Gửi khiếu nại
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
