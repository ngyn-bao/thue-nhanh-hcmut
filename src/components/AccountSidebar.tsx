import React from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';

interface AccountSidebarProps {
  activeTab: 'overview' | 'borrowing' | 'lending' | 'listings' | 'ekyc';
  onSelectDashboardTab?: (tab: 'overview' | 'borrowing' | 'lending' | 'listings') => void;
}

export const AccountSidebar: React.FC<AccountSidebarProps> = ({
  activeTab,
  onSelectDashboardTab,
}) => {
  const { user, orders, products } = useApp();
  const borrowingCount = orders.filter((o) => o.role === 'renter').length;
  const lendingCount = orders.filter((o) => o.role === 'lender').length;
  const myListingsCount = products.filter((p) => p.isMyListing).length;

  const navClass = (isActive: boolean) =>
    `flex items-center justify-between px-space-3 py-space-2.5 rounded transition-colors duration-state-change ${
      isActive
        ? 'bg-primary-container text-primary'
        : 'text-on-surface-variant hover:bg-surface-soft hover:text-on-surface'
    }`;

  return (
    <aside className="w-full bg-surface border border-outline rounded-md p-space-4 flex flex-col gap-space-4">
      <div className="flex flex-col gap-space-3 pb-space-4 border-b border-outline">
        <div className="flex items-center gap-space-3">
          <div className="w-12 h-12 rounded-full overflow-hidden shrink-0 border border-outline">
            <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
          </div>
          <div className="flex flex-col gap-space-1">
            <span className="font-title text-card-title text-on-surface">{user.name}</span>
            <span className="font-caption text-caption text-on-surface-variant">
              MSSV {user.mssv} • {user.university}
            </span>
          </div>
        </div>
        <span className="inline-flex items-center gap-space-1 px-space-2 py-space-1 rounded-full bg-success-container text-on-success-container self-start">
          <span className="material-symbols-outlined text-[14px] text-success icon-filled" aria-hidden="true">
            verified
          </span>
          <span className="font-caption text-caption">Đã xác thực SV</span>
        </span>
      </div>

      <nav aria-label="Menu tài khoản" className="flex flex-col gap-space-1">
        {onSelectDashboardTab ? (
          <>
            <button
              type="button"
              onClick={() => onSelectDashboardTab('overview')}
              className={navClass(activeTab === 'overview')}
            >
              <span className="inline-flex items-center gap-space-2.5">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  account_balance_wallet
                </span>
                <span className="font-body text-body-medium">Tổng quan &amp; Ví trung gian</span>
              </span>
            </button>
            <button
              type="button"
              onClick={() => onSelectDashboardTab('borrowing')}
              className={navClass(activeTab === 'borrowing')}
            >
              <span className="inline-flex items-center gap-space-2.5">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  shopping_bag
                </span>
                <span className="font-body text-body-medium">Đơn đi thuê ({borrowingCount})</span>
              </span>
            </button>
            <button
              type="button"
              onClick={() => onSelectDashboardTab('lending')}
              className={navClass(activeTab === 'lending')}
            >
              <span className="inline-flex items-center gap-space-2.5">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  inventory_2
                </span>
                <span className="font-body text-body-medium">Đơn cho thuê ({lendingCount})</span>
              </span>
            </button>
            <button
              type="button"
              onClick={() => onSelectDashboardTab('listings')}
              className={navClass(activeTab === 'listings')}
            >
              <span className="inline-flex items-center gap-space-2.5">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  storefront
                </span>
                <span className="font-body text-body-medium">Tin đăng của tôi ({myListingsCount})</span>
              </span>
            </button>
          </>
        ) : (
          <>
            <Link to="/dashboard" className={navClass(false)}>
              <span className="inline-flex items-center gap-space-2.5">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  account_balance_wallet
                </span>
                <span className="font-body text-body-medium">Tổng quan &amp; Ví trung gian</span>
              </span>
            </Link>
            <Link to="/dashboard?tab=borrowing" className={navClass(false)}>
              <span className="inline-flex items-center gap-space-2.5">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  shopping_bag
                </span>
                <span className="font-body text-body-medium">Đơn đi thuê ({borrowingCount})</span>
              </span>
            </Link>
            <Link to="/dashboard?tab=lending" className={navClass(false)}>
              <span className="inline-flex items-center gap-space-2.5">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  inventory_2
                </span>
                <span className="font-body text-body-medium">Đơn cho thuê ({lendingCount})</span>
              </span>
            </Link>
            <Link to="/dashboard?tab=listings" className={navClass(false)}>
              <span className="inline-flex items-center gap-space-2.5">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  storefront
                </span>
                <span className="font-body text-body-medium">Tin đăng của tôi ({myListingsCount})</span>
              </span>
            </Link>
          </>
        )}

        <Link to="/ekyc" className={navClass(activeTab === 'ekyc')}>
          <span className="inline-flex items-center gap-space-2.5">
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              badge
            </span>
            <span className="font-body text-body-medium">Xác thực Student e-KYC</span>
          </span>
        </Link>
      </nav>
    </aside>
  );
};
