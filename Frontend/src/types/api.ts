import type { Product, UserProfile, Order, ModerationItem, DisputeCase, WalletTransaction } from './index';

export type Listing = Product & { status?: string; moderationNote?: string; owner: Product['owner'] & { id?: string } };
export type Member = UserProfile & { id: string; isAdmin: boolean; verificationStatus: string; verificationNote?: string };
export type Rental = Order & { rawStatus: string; paymentCode?: string; reviewed?: boolean; expiresAt?: string; platformFee?: number; handoverImage?: string; returnImage?: string };
export type Catalog = { products: Listing[]; seasonalMultiplier: number };
export type Account = {
    user: Member;
    orders: Rental[];
    walletAvailable: number;
    walletEscrow: number;
    walletTransactions: WalletTransaction[];
    withdrawals?: {id:string; amount:number; status:string; created_at:string}[];
    favorites: string[];
    myListings: Listing[];
};
export type QueueItem = ModerationItem & { kind: 'listing' | 'verification'; title?:string; proofUrl?: string; images?: string[] };
export type Claim = DisputeCase & { orderId?: string; evidenceUrl?:string };
export type Withdrawal = { id: string; amount: number; target: string; status: string; name?: string; createdAt?: string };
export type AdminData = {
    moderationQueue: QueueItem[];
    disputes: Claim[];
    withdrawals: Withdrawal[];
    metrics: Record<string, number>;
};
export type Payment = {
    amount: number;
    code: string;
    qrUrl?: string;
    checkoutUrl?: string;
    bank?: string;
    account?: string;
    mode: string;
    status: string;
};
