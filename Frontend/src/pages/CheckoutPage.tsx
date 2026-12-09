import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { CatalogState, Screen, useAction } from '../components/Screen';
import { getBooking, saveBooking } from '../utils/booking';
import { useQuote } from '../utils/quote';
import { shortDate, returnDate } from '../utils/options';
import { formatVnd } from '../utils/format';
import type { Listing } from '../types/api';

export function CheckoutPage() {
    const { id } = useParams();
    const { products, catalogLoading, catalogError } = useApp();
    const item = products.find(p => p.id === id);
    if (!item) return <Screen title="Xác nhận đặt thuê"><CatalogState/>{!catalogLoading && !catalogError && <Link to="/marketplace">Tin đăng đã đóng. Xem thiết bị khác</Link>}</Screen>;
    return <Checkout key={item.id} item={item}/>;
}
function Checkout({ item }: { item: Listing }) {
    const { account, mutate, showToast, seasonalMultiplier } = useApp();
    const user = account!.user;
    const navigate = useNavigate();
    const [booking, setBooking] = useState(() => getBooking(item));
    const [requestId] = useState(() => crypto.randomUUID());
    const { error, busy, run } = useAction();
    const quote = useQuote(item.id, booking.weeks, seasonalMultiplier);
    const protection = booking.protectionType === 'insurance_5k' ? 5000 : item.depositAmount;
    return <Screen title="Xác nhận đơn thuê" intro="Chủ đồ sẽ kiểm tra lịch. Sau khi đơn được duyệt, bạn có thể mở hướng dẫn thanh toán trong Đơn thuê & ví.">
        <Link className="link" to={'/product/' + item.id}>← Điều chỉnh lịch thuê</Link>
        <form className="split" onSubmit={e => { e.preventDefault(); void run(async () => {
            await mutate('/orders', { productId:item.id, ...booking, requestId });
            sessionStorage.removeItem('booking:' + item.id);
            showToast('Đã gửi yêu cầu đến chủ đồ.'); navigate('/dashboard');
        }); }}>
            <section className="panel"><h2>Giao nhận trong khuôn viên</h2><strong>{user.name}</strong><p>{user.email} · {user.university}</p>
                <p>{booking.pickupPoint}</p><p>{shortDate(booking.startDate)} – {shortDate(returnDate(booking.startDate, booking.weeks))}</p>
                <label>Giờ hẹn nhận đồ<input required type="time" value={booking.pickupSlot} onChange={e => { const b = {...booking, pickupSlot:e.target.value}; setBooking(b); saveBooking(item.id,b); }}/></label>
                <h3>Phương thức thanh toán</h3><p>Chuyển khoản QR qua cổng thanh toán của Thuê nhanh. Mã tham chiếu được cấp riêng cho từng đơn.</p>
            </section>
            <section className="panel"><h2>Chi phí đơn thuê</h2><div className="summary-item"><img src={item.images[0]} alt={item.title}/><strong>{item.title}</strong></div>
                <dl className="facts"><dt>Tiền thuê {booking.weeks} tuần</dt><dd>{quote.amount ? formatVnd(quote.amount) : '…'}</dd><dt>{booking.protectionType==='insurance_5k' ? 'Gói bảo vệ' : 'Tiền cọc hoàn lại'}</dt><dd>{formatVnd(protection)}</dd></dl>
                <div className="total"><span>Tổng dự kiến</span><strong>{quote.amount ? formatVnd(quote.amount+protection) : '…'}</strong></div>
                {!user.ekycStep2Verified && <p className="notice">Hãy <Link className="link" to="/ekyc">hoàn tất xác thực sinh viên</Link> để gửi yêu cầu thuê.</p>}
                {(error || quote.error) && <p role="alert" className="notice">{error || quote.error}</p>}
                <button className="btn accent" disabled={busy || !quote.amount || !user.ekycStep2Verified || item.owner.id===user.id}>Gửi yêu cầu thuê</button>
            </section>
        </form>
    </Screen>;
}

