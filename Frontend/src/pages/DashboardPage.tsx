import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { AccountSidebar } from '../components/AccountSidebar';
import { Screen, useAction } from '../components/Screen';
import { ProductCard } from '../components/ProductCard';
import { OrderCard } from '../components/OrderCard';
import { formatVnd } from '../utils/format';
import { shortDate } from '../utils/options';

const tabs = [['renter','Đơn đi thuê'],['lender','Đơn cho thuê'],['listings','Tin của tôi'],['wallet','Lịch sử ví'],['saved','Đã lưu']];
const statusLabels: Record<string,string> = {pending:'Chờ duyệt',approved:'Đã duyệt',rejected:'Từ chối'};
export function DashboardPage() {
    const { account, products, refreshAccount, accountError, showToast, mutate } = useApp();
    const data = account!;
    const [params,setParams] = useSearchParams();
    const tab = params.get('tab') || 'renter';
    const [requestId,setRequestId] = useState(() => crypto.randomUUID());
    const [amount,setAmount] = useState('');
    const [target,setTarget] = useState(data.user.refundAccount);
    const { busy,error,run } = useAction();
    const orders = data.orders.filter(o => o.role===tab);
    const favorites = products.filter(p => data.favorites.includes(p.id));
    return <Screen title="Đơn thuê & ví trung gian"><div className="account-grid"><AccountSidebar/><div className="stack">
        <div className="stats"><div className="stat primary-stat"><small>Số dư khả dụng</small><strong>{formatVnd(data.walletAvailable)}</strong></div>
        <div className="stat"><small>Tiền tạm giữ liên quan</small><strong>{formatVnd(data.walletEscrow)}</strong></div><div className="stat"><small>Đơn đã hoàn tất</small><strong>{data.user.transactionsCount}</strong></div></div>
        <nav className="tabs" aria-label="Nội dung tài khoản">{tabs.map(([key,label]) => <button key={key} aria-pressed={key===tab} onClick={() => setParams({tab:key})}>{label}</button>)}<button onClick={() => run(async () => { await refreshAccount(); })} disabled={busy}>Làm mới</button></nav>
        {(error || accountError) && <p className="notice" role="alert">{error || accountError}</p>}
        {['renter','lender'].includes(tab) && (orders.length ? orders.map(o => <OrderCard key={o.id} order={o}/>) : <div className="panel"><h2>Chưa có đơn {tab==='renter' ? 'đi thuê' : 'cho thuê'}</h2><Link className="link" to={tab==='renter' ? '/marketplace' : '/create-listing'}>{tab==='renter' ? 'Tìm thiết bị đầu tiên' : 'Đăng tin thiết bị'}</Link></div>)}
        {tab==='listings' && <section className="panel"><h2>Tin đăng của tôi</h2>{data.myListings.length ? data.myListings.map(p => <div key={p.id} className="record"><strong>{p.title}</strong><p>{statusLabels[p.status || ''] || p.status} · {p.courseCode}</p>{p.moderationNote && <p>{p.moderationNote}</p>}{p.status==='approved' && <Link className="link" to={'/product/'+p.id}>Xem trên chợ thiết bị</Link>}</div>) : <p>Bạn chưa đăng thiết bị nào.</p>}<Link to="/create-listing" className="btn primary">Đăng thiết bị</Link></section>}
        {tab==='saved' && (favorites.length ? <div className="card-grid">{favorites.map(p => <ProductCard key={p.id} product={p}/>)}</div> : <p className="panel">Chưa có thiết bị đã lưu đang mở cho thuê.</p>)}
        {tab==='wallet' && <><section className="panel"><h2>Lịch sử số dư</h2>{data.walletTransactions.length ? data.walletTransactions.map(t => <div key={t.id} className="ledger"><div><strong>{t.title}</strong><p>{t.description} · {shortDate(t.date)}</p></div><b>{formatVnd(t.amount)}</b></div>) : <p>Chưa có bút toán nào.</p>}</section>
            <form className="panel" onSubmit={e => {e.preventDefault(); void run(async () => {
                await mutate('/withdrawals',{amount:Number(amount),target,requestId});
                setAmount(''); setRequestId(crypto.randomUUID()); showToast('Đã gửi yêu cầu rút số dư.');
            });}}><h2>Yêu cầu rút số dư</h2><p className="muted">Quản trị viên đối chiếu và duyệt yêu cầu. Trong bài tập lớn, số dư và việc chi trả được mô phỏng.</p>
                <div className="pair"><label>Số tiền (đ)<input type="number" min={1} max={Math.max(1, data.walletAvailable)} required value={amount} onChange={e => setAmount(e.target.value)}/></label>
                <label>Tài khoản nhận<input required maxLength={150} value={target} onChange={e => setTarget(e.target.value)}/></label></div>
                <button className="btn primary" disabled={busy || data.walletAvailable<=0}>Gửi yêu cầu</button>
                {data.withdrawals?.map(x => <p className="record" key={x.id}>{shortDate(x.created_at)} · {formatVnd(x.amount)} · {statusLabels[x.status] || x.status}</p>)}
            </form></>}
    </div></div></Screen>;
}

