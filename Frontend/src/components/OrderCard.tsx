import { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { api, imageTypes, uploadPhoto } from '../api';
import type { Rental, Payment } from '../types/api';
import { useAction } from './Screen';
import { shortDate, orderLabels, today } from '../utils/options';
import { formatVnd } from '../utils/format';

const labels: Record<string,string> = {approve:'Duyệt cho thuê',reject:'Từ chối',cancel:'Hủy yêu cầu',pickup:'Xác nhận đã nhận đồ',return:'Báo đã trả đồ',complete:'Xác nhận trả & quyết toán',dispute:'Mở khiếu nại'};
function available(order: Rental) {
    const status = order.rawStatus;
    const renter = order.role==='renter';
    if (status==='pending_owner') return renter ? ['cancel'] : ['approve','reject'];
    if (status==='pending_payment') return renter ? ['cancel'] : [];
    if (status==='paid') return renter ? ['pickup','dispute'] : ['dispute'];
    if (status==='active') return renter ? ['return','dispute'] : ['dispute'];
    if (status==='return_pending') return renter ? ['dispute'] : ['complete','dispute'];
    return [];
}

function Pay({ order }: { order: Rental }) {
    const [payment, setPayment] = useState<Payment | null>(null);
    const { refreshAccount, showToast } = useApp();
    const { error,busy,run } = useAction();
    useEffect(() => {
        const timer = window.setInterval(() => { if (!document.hidden) void refreshAccount(); },5000);
        return () => window.clearInterval(timer);
    },[refreshAccount]);
    return <div className="stack">
        {!payment && <button className="btn accent" disabled={busy} onClick={() => run(async () => {
            const session = await api<Payment>('/orders/' + order.id + '/payment');
            if (session.status === 'paid') { await refreshAccount(); showToast('Đã xác nhận thanh toán thành công.'); return; }
            setPayment(session);
        })}>{busy ? 'Đang mở…' : 'Mở thanh toán QR'}</button>}
        {error && <p className="notice" role="alert">{error}</p>}
        {payment && <div className="payment-panel"><h3>{payment.mode==='demo' ? 'Thanh toán mô phỏng BTL' : 'Thanh toán chuyển khoản qua payOS'}</h3>
            <p>Số tiền <b>{formatVnd(payment.amount)}</b> · Mã tham chiếu <b>{payment.code}</b></p>
            {payment.mode==='demo' ? <><p>Thành viên phụ trách máy chủ chạy lệnh sau trong thư mục Backend. Trang tự cập nhật khi máy chủ ghi nhận giao dịch.</p><code>npm run demo:pay -- {payment.code} {payment.amount}</code></> :
                <>{payment.qrUrl && <img width={240} height={240} src={payment.qrUrl} alt="Mã VietQR của đơn"/>}
                {payment.bank && payment.account && <p>Ngân hàng {payment.bank} · Tài khoản {payment.account}</p>}
                {payment.checkoutUrl && <a className="btn primary" href={payment.checkoutUrl} target="_blank" rel="noreferrer">Mở cổng payOS</a>}</>}
            <button className="link" onClick={refreshAccount}>Kiểm tra trạng thái</button></div>}
    </div>;
}
type Message = {id:string; authorId:string; body:string; createdAt:string};
function Chat({ order }: { order: Rental }) {
    const { account } = useApp();
    const [open,setOpen] = useState(false);
    const [messages,setMessages] = useState<Message[]>([]);
    const [draft,setDraft] = useState('');
    const [loadError,setLoadError] = useState('');
    const [version,setVersion] = useState(0);
    const send = useAction();
    const url = '/orders/' + order.id + '/messages';
    useEffect(() => {
        if (!open) return;
        const controller = new AbortController();
        async function load() {
            try {
                const value = await api<{messages:Message[]}>(url,undefined,controller.signal);
                if (!controller.signal.aborted) { setMessages(value.messages); setLoadError(''); }
            } catch (cause) { if (!controller.signal.aborted) setLoadError((cause as Error).message); }
        }
        void load();
        const timer = window.setInterval(() => { if (!document.hidden) void load(); },7000);
        return () => { controller.abort(); window.clearInterval(timer); };
    },[url,open,version]);
    return <div><button className="link" onClick={() => setOpen(!open)}>{open ? 'Thu gọn trao đổi' : 'Trao đổi với ' + order.counterpartyName}</button>
        {open && <div className="chat"><h3>Tin nhắn trong đơn</h3>
            {messages.length ? <ol>{messages.map(m => <li key={m.id}><b>{m.authorId===account!.user.id ? 'Bạn' : order.counterpartyName}</b> · {new Date(m.createdAt).toLocaleString('vi-VN')}<p>{m.body}</p></li>)}</ol> : <p>Chưa có tin nhắn.</p>}
            <form className="stack" onSubmit={e => { e.preventDefault(); void send.run(async () => { await api(url,{body:draft.trim()}); setDraft(''); setVersion(v=>v+1); }); }}>
                <label>Tin nhắn<textarea required maxLength={2000} rows={2} value={draft} onChange={e => setDraft(e.target.value)}/></label>
                <button className="btn secondary" disabled={send.busy || !draft.trim()}>Gửi tin nhắn</button>
            </form>{(send.error || loadError) && <p className="notice" role="alert">{send.error || loadError}</p>}
        </div>}
    </div>;
}

export function OrderCard({ order }: { order: Rental }) {
    const { account,mutate,showToast } = useApp();
    const [action,setAction] = useState('');
    const [note,setNote] = useState('');
    const [photo,setPhoto] = useState<File | null>(null);
    const [rating,setRating] = useState(5);
    const [comment,setComment] = useState('');
    const {busy,error,run} = useAction();
    const readyActions = available(order);
    const chosen = readyActions.includes(action) ? action : '';
    const evidence = ['pickup','return','dispute'].includes(chosen);
    const dueDays = (Date.parse(order.endDate)-Date.parse(today())) / 86400000;
    return <article className="panel order-card">
        <header className="order-head"><img src={order.productImage} alt=""/><div><small>Đơn {order.id.slice(0,8)} · {order.role==='renter' ? 'Đi thuê' : 'Cho thuê'}</small><h3>{order.productTitle}</h3></div><span className="chip">{orderLabels[order.rawStatus] || order.status}</span></header>
        <dl className="facts"><dt>Đối tác</dt><dd>{order.counterpartyName}</dd><dt>Số lượng</dt><dd>{order.quantity ?? 1} món</dd><dt>Thời hạn</dt><dd>{shortDate(order.startDate)} – {shortDate(order.endDate)}</dd><dt>Điểm hẹn</dt><dd>{order.pickupPoint} · {order.pickupSlot}</dd><dt>Tiền thuê</dt><dd>{formatVnd(order.rentalFee)}</dd><dt>{order.protectionType==='insurance_5k' ? 'Gói bảo vệ' : 'Cọc hoàn lại'}</dt><dd>{formatVnd(order.protectionAmount)}</dd><dt>Tổng tiền</dt><dd>{formatVnd(order.totalPaid)}</dd>
            {order.role==='lender' && <><dt>Thực nhận dự kiến</dt><dd>{formatVnd(order.rentalFee-(order.platformFee ?? Math.round(order.rentalFee*.125)))}</dd></>}
        </dl>
        {order.rawStatus==='active' && dueDays<=1 && <p className="notice">{dueDays<0 ? 'Đã quá ngày trả.' : 'Sắp đến hạn trả đồ.'} Hẹn lại với đối tác trong phần trao đổi.</p>}
        {order.rawStatus==='pending_payment' && order.expiresAt && <p>Hạn thanh toán · {new Date(order.expiresAt).toLocaleString('vi-VN')}</p>}
        {order.rawStatus==='pending_payment' && order.role==='renter' && <Pay order={order}/>}
        {(order.handoverImage || order.returnImage) && <div className="thumbs">{[[order.handoverImage,'Ảnh khi nhận'],[order.returnImage,'Ảnh khi trả']].map(([src,label]) => src && <a key={label} href={src} target="_blank" rel="noreferrer"><img src={src} alt={label}/>{label}</a>)}</div>}
        <div className="actions">{readyActions.map(a => <button className="btn secondary" key={a} aria-pressed={chosen===a} onClick={() => { setAction(a); setPhoto(null); setNote(''); }}>{labels[a]}</button>)}</div>
        {chosen && <form className="action-form" onSubmit={e => {e.preventDefault(); void run(async () => {
            if (chosen==='dispute' && note.trim().length < 3) throw new Error('Vui lòng nhập lý do khiếu nại tối thiểu 3 ký tự.');
            const evidencePath = photo && evidence ? await uploadPhoto('evidence',account!.user.id,photo) : '';
            await mutate('/orders/' + order.id + '/actions',{ action:chosen,note,evidencePath }); setAction(''); showToast('Đã cập nhật đơn thuê.');
        });}}>
            <strong>{labels[chosen]}</strong>{evidence && <><label>{chosen==='dispute' ? 'Lý do khiếu nại' : 'Ghi chú hiện trạng'}<textarea maxLength={1200} minLength={chosen==='dispute' ? 3 : undefined} required={chosen==='dispute'} value={note} onChange={e => setNote(e.target.value)}/></label>
                <label>Ảnh minh chứng<input type="file" accept={imageTypes} onChange={e => setPhoto(e.target.files?.[0] || null)}/></label></>}
            <div className="actions"><button disabled={busy} className="btn primary">Xác nhận</button><button type="button" className="btn secondary" onClick={() => setAction('')}>Quay lại</button></div>
        </form>}
        {order.role==='renter' && order.rawStatus==='completed' && !order.reviewed && <form className="action-form" onSubmit={e => {e.preventDefault(); void run(async () => {
            await mutate('/orders/' + order.id + '/reviews',{rating,comment}); showToast('Đã đăng đánh giá.');
        });}}><h3>Đánh giá sau khi thuê</h3><label>Số sao<select value={rating} onChange={e => setRating(Number(e.target.value))}>{[5,4,3,2,1].map(n => <option key={n} value={n}>{n} ★</option>)}</select></label><label>Nhận xét<textarea maxLength={1200} value={comment} onChange={e => setComment(e.target.value)}/></label><button className="btn primary" disabled={busy}>Đăng đánh giá</button></form>}
        {error && <p role="alert" className="notice">{error}</p>}
        {['paid','active','return_pending','disputed','completed'].includes(order.rawStatus) && <Chat order={order}/>}
    </article>;
}

