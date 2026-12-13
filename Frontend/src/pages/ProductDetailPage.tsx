import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { CatalogState, Screen, useAction } from '../components/Screen';
import { getBooking, MAX_BOOKING_QUANTITY, saveBooking } from '../utils/booking';
import { returnDate, today, shortDate } from '../utils/options';
import { useQuote } from '../utils/quote';
import { formatVnd } from '../utils/format';
import type { Listing } from '../types/api';

export function ProductDetailPage() {
    const { id } = useParams();
    const { products, catalogLoading, catalogError } = useApp();
    const item = products.find(p => p.id === id);
    if (!item) return <Screen title="Chi tiết thiết bị"><CatalogState/>{!catalogLoading && !catalogError && <p>Tin đăng không có trong danh mục. <Link className="link" to="/marketplace">Về chợ thiết bị</Link></p>}</Screen>;
    return <ProductDetail key={item.id} item={item}/>;
}

function ProductDetail({ item }: { item: Listing }) {
    const { session, account, seasonalMultiplier, mutate, showToast } = useApp();
    const navigate = useNavigate();
    const [index, setIndex] = useState(0);
    const [booking, setBooking] = useState(() => getBooking(item));
    const quote = useQuote(item.id, booking.weeks, seasonalMultiplier);
    const { busy, error, run } = useAction();
    const saved = account?.favorites.includes(item.id);
    const unitProtection = booking.protectionType === 'insurance_5k' ? 5000 : item.depositAmount;
    const rentalTotal = quote.amount * booking.quantity;
    const protectionTotal = unitProtection * booking.quantity;
    const change = (patch: Partial<typeof booking>) => {
        const updated = { ...booking, ...patch };
        setBooking(updated);
        saveBooking(item.id, updated);
    };
    return <Screen title={item.title} intro={[item.courseCode, item.courseName, item.university].filter(Boolean).join(' · ')}>
        <Link className="link" to="/marketplace">← Khám phá thiết bị</Link>
        <div className="split"><div className="stack">
            <section className="panel"><img className="hero-photo" src={item.images[index]} alt={item.title}/><div className="thumbs">
                {item.images.map((image, i) => <button key={i} aria-label={'Xem ảnh ' + (i+1)} aria-pressed={index===i} onClick={() => setIndex(i)}><img src={image} alt={'Góc chụp ' + (i+1)}/></button>)}</div>
            </section>
            <section className="panel"><h2>Tình trạng &amp; bàn giao</h2><dl className="facts"><dt>Độ mới</dt><dd>{item.conditionPercent}%</dd><dt>Giá mua tham chiếu</dt><dd>{formatVnd(item.retailPrice)}</dd><dt>Phụ kiện</dt><dd>{item.accessories || 'Chủ đồ chưa ghi chú'}</dd><dt>Điểm nhận</dt><dd>{item.pickupPointDetail}</dd></dl></section>
            <section className="panel"><h2>Chủ đồ</h2><strong>{item.owner.name}</strong><p>{item.owner.university} {item.owner.verified && ' · Đã xác thực sinh viên'}</p>
                <h3>Đánh giá sau khi thuê</h3>{item.reviews.length ? item.reviews.map(r => <div className="record" key={r.id}><strong>{r.author} · {r.rating}/5 ★</strong><p>{r.comment}</p></div>) : <p>Chưa có đánh giá cho thiết bị này.</p>}
            </section>
        </div><form className="panel booking" onSubmit={e => { e.preventDefault(); saveBooking(item.id, booking); navigate('/checkout/' + item.id); }}>
            <h2>Đặt lịch thuê</h2><div className="price">{quote.amount ? formatVnd(quote.amount) : '…'} <small>/ {booking.weeks} tuần / món</small></div>
            <div className="pair"><label>Ngày nhận<input required min={today()} type="date" value={booking.startDate} onChange={e => change({startDate:e.target.value})}/></label>
            <label>Thời gian thuê<select value={booking.weeks} onChange={e => change({weeks:Number(e.target.value)})}>{Array.from({length:16},(_,i) => <option key={i} value={i+1}>{i+1} tuần</option>)}</select></label></div>
            <label>Số lượng thuê<input required type="number" min={1} max={MAX_BOOKING_QUANTITY} step={1} value={booking.quantity} onChange={e => {
                const parsed = Number(e.target.value);
                const nextQty = Number.isFinite(parsed) ? Math.min(MAX_BOOKING_QUANTITY, Math.max(1, Math.trunc(parsed))) : 1;
                change({ quantity: nextQty });
            }}/></label>
            <p className="muted">Ngày trả dự kiến {shortDate(returnDate(booking.startDate, booking.weeks))}</p>
            <label>Điểm giao nhận<input required maxLength={200} value={booking.pickupPoint} onChange={e => change({pickupPoint:e.target.value})}/></label>
            <fieldset className="stack"><legend>Chọn hình thức bảo vệ</legend>
                {item.hasInsurance5k && <label className="option"><input type="radio" name="protect" checked={booking.protectionType==='insurance_5k'} onChange={() => change({protectionType:'insurance_5k'})}/>Gói bảo vệ 5.000đ/món · miễn cọc</label>}
                <label className="option"><input type="radio" name="protect" checked={booking.protectionType==='escrow_deposit'} onChange={() => change({protectionType:'escrow_deposit'})}/>Đặt cọc hoàn lại {formatVnd(item.depositAmount)}/món</label></fieldset>
            {quote.amount > 0 && booking.quantity > 1 && <p className="muted">Tiền thuê: {formatVnd(quote.amount)} × {booking.quantity} = {formatVnd(rentalTotal)} · {booking.protectionType === 'insurance_5k' ? 'Gói bảo vệ' : 'Cọc'}: {formatVnd(unitProtection)} × {booking.quantity} = {formatVnd(protectionTotal)}</p>}
            <div className="total"><span>Tổng dự kiến ({booking.quantity} món)</span><strong>{quote.amount ? formatVnd(rentalTotal + protectionTotal) : '…'}</strong></div>
            {(error || quote.error) && <p role="alert" className="notice">{error || quote.error}</p>}
            <button className="btn accent" disabled={!quote.amount || item.owner.id === session?.user.id}>{item.owner.id === session?.user.id ? 'Thiết bị của bạn' : 'Tiếp tục đặt thuê'}</button>
            <button type="button" className="btn secondary" disabled={busy} onClick={() => {
                if (!session) return navigate('/login?next=' + encodeURIComponent('/product/' + item.id));
                void run(async () => { await mutate('/favorites/' + item.id, {saved:!saved}); showToast(saved ? 'Đã bỏ lưu thiết bị.' : 'Đã lưu thiết bị.'); });
            }}>{saved ? 'Bỏ lưu thiết bị' : 'Lưu vào danh sách yêu thích'}</button>
        </form></div>
    </Screen>;
}

