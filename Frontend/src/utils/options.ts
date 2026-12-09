import type { Category, PickupZone, University } from '../types';

export const universities: University[] = ['ĐH Bách Khoa', 'ĐH Khoa học Tự nhiên', 'ĐH CNTT', 'ĐH Kinh tế – Luật', 'ĐH KHXH&NV'];
export const zones: PickupZone[] = ['KTX Khu A', 'KTX Khu B', 'Thư viện Trung tâm', 'Cổng ĐH Bách Khoa'];
export const categories: Category[] = ['Mạch điện & Kit', 'Áo blouse', 'Giáo trình gốc', 'Dụng cụ kỹ thuật'];
export function today() {
    return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date());
}
export function returnDate(startDate: string, weeks: number) {
    if (!startDate) return '';
    const date = new Date(startDate + 'T00:00:00Z');
    date.setUTCDate(date.getUTCDate() + weeks * 7);
    return date.toISOString().slice(0, 10);
}
export function shortDate(date: string) {
    if (!date) return '—';
    const parsed = new Date(date);
    return Number.isNaN(parsed.getTime()) ? date : parsed.toLocaleDateString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });
}
export const orderLabels: Record<string, string> = {
    pending_owner: 'Chờ chủ đồ duyệt', pending_payment: 'Chờ thanh toán', paid: 'Chờ nhận đồ',
    active: 'Đang thuê', return_pending: 'Chờ chủ đồ xác nhận trả', completed: 'Đã hoàn tất',
    disputed: 'Đang khiếu nại', cancelled: 'Đã hủy', rejected: 'Chủ đồ từ chối', expired: 'Đã hết hạn'
};

