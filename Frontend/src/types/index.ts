export type University =
  | 'ĐH Bách Khoa'
  | 'ĐH Khoa học Tự nhiên'
  | 'ĐH CNTT'
  | 'ĐH Kinh tế – Luật'
  | 'ĐH KHXH&NV';

export type Category =
  | 'Mạch điện & Kit'
  | 'Áo blouse'
  | 'Giáo trình gốc'
  | 'Dụng cụ kỹ thuật';

export type PickupZone =
  | 'KTX Khu A'
  | 'KTX Khu B'
  | 'Thư viện Trung tâm'
  | 'Cổng ĐH Bách Khoa';

export interface Review {
  id: string;
  author: string;
  university: University;
  rating: number;
  comment: string;
  date: string;
}

export interface Product {
  id: string;
  title: string;
  courseCode: string;
  courseName: string;
  category: Category;
  university: University;
  pickupZone: PickupZone;
  pickupPointDetail: string;
  pricePerWeek: number;
  priceFourWeeks: number;
  retailPrice: number;
  conditionPercent: number;
  accessories: string;
  hasInsurance5k: boolean;
  depositAmount: number;
  images: string[];
  owner: {
    name: string;
    university: University;
    avatar: string;
    rating: number;
    rentalCount: number;
    responseTime: string;
    verified: boolean;
  };
  reviews: Review[];
  popularityScore: number;
  distanceKm: number;
  isMyListing?: boolean;
}

export type OrderStatus =
  | 'Chờ nhận đồ'
  | 'Đang thuê'
  | 'Đã hoàn tất'
  | 'Đang khiếu nại';

export type ProtectionType = 'insurance_5k' | 'escrow_deposit';

export type PaymentMethod = 'vietqr' | 'momo' | 'zalopay' | 'wallet';

export interface Order {
  id: string;
  role: 'renter' | 'lender';
  productId: string;
  productTitle: string;
  productImage: string;
  counterpartyName: string;
  counterpartyUniversity: University;
  pickupPoint: string;
  pickupSlot: string;
  startDate: string;
  endDate: string;
  weeks: number;
  quantity?: number;
  rentalFee: number;
  protectionType: ProtectionType;
  protectionAmount: number; // 5000 if insurance, or depositAmount if escrow
  totalPaid: number;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  createdAt: string;
}

export interface WalletTransaction {
  id: string;
  title: string;
  description: string;
  amount: number; // positive = in, negative = out
  type: 'escrow_release' | 'deposit_refund' | 'rental_payment' | 'withdrawal' | 'insurance_fee';
  date: string;
  status: 'Thành công' | 'Đang tạm giữ';
}

export interface ModerationItem {
  id: string;
  email: string;
  mssv: string;
  listingTitle: string;
  university: University;
  copyrightStatus: 'Bản gốc hợp pháp' | 'Cờ kiểm tra bản photo';
  ekycNote: string;
  isFlagged: boolean;
  status: 'pending' | 'approved' | 'rejected';
}

export interface DisputeCase {
  id: string;
  itemTitle: string;
  pickupPoint: string;
  description: string;
  frozenAmount: number;
  handoverImage: string;
  handoverNote: string;
  returnImage: string;
  returnNote: string;
  status: 'open' | 'refunded_100' | 'insurance_compensated';
}

export interface UserProfile {
  name: string;
  mssv: string;
  email: string;
  faculty: string;
  university: University;
  avatar: string;
  rating: number;
  transactionsCount: number;
  onTimeRate: number;
  disputesCount: number;
  ekycStep1Verified: boolean;
  ekycStep2Verified: boolean;
  defaultCampus: string;
  refundAccount: string;
  preferredPickupPoints: string[];
}
