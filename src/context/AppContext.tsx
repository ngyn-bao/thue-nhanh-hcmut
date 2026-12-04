import React, { createContext, useContext, useState } from 'react';
import {
  DisputeCase,
  ModerationItem,
  Order,
  PaymentMethod,
  Product,
  ProtectionType,
  UserProfile,
  WalletTransaction,
} from '../types';
import {
  INITIAL_DISPUTES,
  INITIAL_MODERATION_QUEUE,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_USER,
  INITIAL_WALLET_TRANSACTIONS,
} from '../data/mockData';

interface ToastMessage {
  id: number;
  text: string;
  type: 'success' | 'info' | 'warning';
}

interface CreateOrderInput {
  product: Product;
  weeks: number;
  startDate: string;
  endDate: string;
  pickupPoint: string;
  pickupSlot: string;
  protectionType: ProtectionType;
  paymentMethod: PaymentMethod;
  rentalFee: number;
  protectionAmount: number;
  totalPaid: number;
}

interface AppContextValue {
  products: Product[];
  orders: Order[];
  user: UserProfile;
  walletAvailable: number;
  walletEscrow: number;
  walletTransactions: WalletTransaction[];
  moderationQueue: ModerationItem[];
  disputes: DisputeCase[];
  seasonalMultiplier: number;
  selectedCampus: string;
  setSelectedCampus: (campus: string) => void;
  toast: ToastMessage | null;
  showToast: (text: string, type?: 'success' | 'info' | 'warning') => void;
  addProduct: (product: Product) => void;
  createOrder: (input: CreateOrderInput) => Order;
  confirmOrderReceived: (orderId: string) => void;
  confirmOrderReturned: (orderId: string) => void;
  fileOrderDispute: (orderId: string, reason: string) => void;
  withdrawWallet: (amount: number, target: string) => void;
  updateUserPreferences: (updates: Partial<UserProfile>) => void;
  resolveModeration: (id: string, decision: 'approved' | 'rejected') => void;
  resolveDispute: (id: string, decision: 'refunded_100' | 'insurance_compensated') => void;
  setSeasonalMultiplier: (k: number) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [user, setUser] = useState<UserProfile>(INITIAL_USER);
  const [walletAvailable, setWalletAvailable] = useState<number>(145000);
  const [walletEscrow, setWalletEscrow] = useState<number>(250000);
  const [walletTransactions, setWalletTransactions] = useState<WalletTransaction[]>(
    INITIAL_WALLET_TRANSACTIONS
  );
  const [moderationQueue, setModerationQueue] = useState<ModerationItem[]>(
    INITIAL_MODERATION_QUEUE
  );
  const [disputes, setDisputes] = useState<DisputeCase[]>(INITIAL_DISPUTES);
  const [seasonalMultiplier, setSeasonalMultiplier] = useState<number>(1.2);
  const [selectedCampus, setSelectedCampus] = useState<string>('Toàn khu ĐHQG-HCM');
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = (text: string, type: 'success' | 'info' | 'warning' = 'success') => {
    const id = Date.now();
    setToast({ id, text, type });
    setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3500);
  };

  const addProduct = (product: Product) => {
    setProducts((prev) => [product, ...prev]);
    showToast(`Đã xuất bản tin "${product.title}" lên chợ ĐHQG-HCM!`, 'success');
  };

  const createOrder = (input: CreateOrderInput): Order => {
    const newOrder: Order = {
      id: `ORD-2612-${Math.floor(10 + Math.random() * 89)}`,
      role: 'renter',
      productId: input.product.id,
      productTitle: input.product.title,
      productImage: input.product.images[0],
      counterpartyName: input.product.owner.name,
      counterpartyUniversity: input.product.owner.university,
      pickupPoint: input.pickupPoint,
      pickupSlot: input.pickupSlot,
      startDate: input.startDate,
      endDate: input.endDate,
      weeks: input.weeks,
      rentalFee: input.rentalFee,
      protectionType: input.protectionType,
      protectionAmount: input.protectionAmount,
      totalPaid: input.totalPaid,
      paymentMethod: input.paymentMethod,
      status: 'Chờ nhận đồ',
      createdAt: '04/12/2026 10:45',
    };

    setOrders((prev) => [newOrder, ...prev]);

    if (input.paymentMethod === 'wallet') {
      setWalletAvailable((prev) => Math.max(0, prev - input.totalPaid));
    }
    if (input.protectionType === 'escrow_deposit') {
      setWalletEscrow((prev) => prev + input.protectionAmount);
    }

    const tx: WalletTransaction = {
      id: `TX-${Math.floor(910 + Math.random() * 89)}`,
      title: `Thanh toán đơn thuê #${newOrder.id}`,
      description: `${input.product.title} (${
        input.protectionType === 'insurance_5k' ? 'BH 5.000đ' : 'Cọc Escrow'
      })`,
      amount: -input.totalPaid,
      type: 'rental_payment',
      date: '04/12/2026 10:45',
      status: 'Thành công',
    };
    setWalletTransactions((prev) => [tx, ...prev]);
    showToast(`Đặt thuê thành công! Tiền được tạm giữ an toàn trong Ví Escrow.`, 'success');
    return newOrder;
  };

  const confirmOrderReceived = (orderId: string) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: 'Đang thuê' } : o))
    );
    showToast('Đã xác nhận nhận đồ nguyên vẹn! Tiền thuê đã giải ngân cho chủ đồ.', 'success');
  };

  const confirmOrderReturned = (orderId: string) => {
    const target = orders.find((o) => o.id === orderId);
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: 'Đã hoàn tất' } : o))
    );
    if (target && target.protectionType === 'escrow_deposit') {
      setWalletEscrow((prev) => Math.max(0, prev - target.protectionAmount));
      setWalletAvailable((prev) => prev + target.protectionAmount);
      setWalletTransactions((prev) => [
        {
          id: `TX-${Math.floor(910 + Math.random() * 89)}`,
          title: `Hoàn cọc 100% đơn #${orderId}`,
          description: target.productTitle,
          amount: target.protectionAmount,
          type: 'deposit_refund',
          date: '04/12/2026 10:50',
          status: 'Thành công',
        },
        ...prev,
      ]);
    }
    showToast('Đã xác nhận trả đồ hoàn tất! Tiền cọc được hoàn 100% trong <= 24h.', 'success');
  };

  const fileOrderDispute = (orderId: string, reason: string) => {
    const target = orders.find((o) => o.id === orderId);
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: 'Đang khiếu nại' } : o))
    );
    if (target) {
      const newDispute: DisputeCase = {
        id: `TC-${Math.floor(205 + Math.random() * 90)}`,
        itemTitle: target.productTitle,
        pickupPoint: target.pickupPoint,
        description: reason || 'Sinh viên gửi yêu cầu đối chiếu tình trạng thiết bị',
        frozenAmount:
          target.protectionType === 'escrow_deposit' ? target.protectionAmount : target.rentalFee,
        handoverImage: target.productImage,
        handoverNote: `Ảnh bàn giao (${target.startDate})`,
        returnImage: target.productImage,
        returnNote: `Ảnh phản ánh (04/12 • Chờ phân xử)`,
        status: 'open',
      };
      setDisputes((prev) => [newDispute, ...prev]);
    }
    showToast('Đã gửi khiếu nại lên Cổng quản trị ĐHQG-HCM. Tiền cọc đang được đóng băng.', 'warning');
  };

  const withdrawWallet = (amount: number, target: string) => {
    if (amount <= 0 || amount > walletAvailable) return;
    setWalletAvailable((prev) => prev - amount);
    setWalletTransactions((prev) => [
      {
        id: `TX-${Math.floor(910 + Math.random() * 89)}`,
        title: `Rút tiền về ${target}`,
        description: 'Chuyển khoản nhanh 24/7',
        amount: -amount,
        type: 'withdrawal',
        date: '04/12/2026 10:55',
        status: 'Thành công',
      },
      ...prev,
    ]);
    showToast(`Đã rút thành công về ${target}!`, 'success');
  };

  const updateUserPreferences = (updates: Partial<UserProfile>) => {
    setUser((prev) => ({ ...prev, ...updates }));
    showToast('Đã lưu thiết lập khu vực và tài khoản nhận tiền.', 'success');
  };

  const resolveModeration = (id: string, decision: 'approved' | 'rejected') => {
    setModerationQueue((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: decision } : item))
    );
    showToast(
      decision === 'approved'
        ? 'Đã duyệt hồ sơ e-KYC & bản quyền hợp pháp.'
        : 'Đã từ chối tin đăng vi phạm bản quyền / e-KYC.',
      decision === 'approved' ? 'success' : 'warning'
    );
  };

  const resolveDispute = (
    id: string,
    decision: 'refunded_100' | 'insurance_compensated'
  ) => {
    setDisputes((prev) =>
      prev.map((d) => (d.id === id ? { ...d, status: decision } : d))
    );
    showToast(
      decision === 'refunded_100'
        ? 'Đã quyết định hoàn 100% tiền cọc về Ví sinh viên.'
        : 'Đã trích quỹ bảo hiểm 5.000đ để bồi hoàn cho chủ đồ.',
      'success'
    );
  };

  return (
    <AppContext.Provider
      value={{
        products,
        orders,
        user,
        walletAvailable,
        walletEscrow,
        walletTransactions,
        moderationQueue,
        disputes,
        seasonalMultiplier,
        selectedCampus,
        setSelectedCampus,
        toast,
        showToast,
        addProduct,
        createOrder,
        confirmOrderReceived,
        confirmOrderReturned,
        fileOrderDispute,
        withdrawWallet,
        updateUserPreferences,
        resolveModeration,
        resolveDispute,
        setSeasonalMultiplier,
      }}
    >
      {children}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-6 right-6 z-50 flex items-center gap-space-2.5 px-space-4 py-space-3 rounded-md border shadow-md transition-all duration-surface-enter ${
            toast.type === 'success'
              ? 'bg-success-container border-success text-on-success-container'
              : toast.type === 'warning'
              ? 'bg-warning-container border-warning text-on-warning-container'
              : 'bg-primary-container border-primary text-on-primary-container'
          }`}
        >
          <span className="material-symbols-outlined text-[20px] icon-filled" aria-hidden="true">
            {toast.type === 'success' ? 'check_circle' : toast.type === 'warning' ? 'warning' : 'info'}
          </span>
          <span className="font-body text-body-medium">{toast.text}</span>
        </div>
      )}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
