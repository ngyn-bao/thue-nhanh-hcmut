import { useCallback, useEffect, useState } from 'react';
import { api } from '../api';
import { useApp } from '../context/AppContext';
import { Screen, useAction } from '../components/Screen';
import type { AdminData } from '../types/api';
import { formatVnd } from '../utils/format';

const metricNames: Record<string,string> = {users:'Thành viên',listings:'Tin được duyệt',orders:'Đơn thuê',completedOrders:'Đơn hoàn tất',openDisputes:'Tranh chấp mở',gmv:'Giá trị thuê đã hoàn tất'};
const stateNames: Record<string,string> = {open:'Đang mở',pending:'Chờ duyệt',approved:'Đã duyệt',rejected:'Từ chối',refunded_100:'Hoàn tiền',insurance_compensated:'Bồi hoàn'};
function Evidence({ src, label }: { src?:string; label:string }) {
    return src ? <a className="evidence" href={src} target="_blank" rel="noreferrer"><img src={src} alt={label}/>{label}</a> : null;
}
export function AdminPage() {
    const { seasonalMultiplier, mutate, showToast } = useApp();
    const [data,setData] = useState<AdminData | null>(null);
    const [tab,setTab] = useState('queue');
    const [season,setSeason] = useState(String(seasonalMultiplier));
    const [notes,setNotes] = useState<Record<string,string>>({});
    const [loadError,setLoadError] = useState('');
    const {error,busy,run} = useAction();
    const load = useCallback(async () => {
        try { setData(await api<AdminData>('/admin')); setLoadError(''); } catch (cause) { setLoadError((cause as Error).message); }
    },[]);
    useEffect(() => { void load(); },[load]);
    useEffect(() => setSeason(String(seasonalMultiplier)),[seasonalMultiplier]);
    const submit = (path:string, body:object) => run(async () => { await mutate('/admin/'+path,body); await load(); showToast('Đã lưu quyết định quản trị.'); });
    const pending = data?.moderationQueue.filter(i => i.status==='pending') || [];
    return <Screen title="Cổng quản trị Thuê nhanh" intro="Theo dõi hoạt động, kiểm duyệt hồ sơ sinh viên và xử lý giao dịch cần đối chiếu.">
        {(error || loadError) && <p className="notice" role="alert">{error || loadError} <button className="link" onClick={load}>Tải lại</button></p>}
        {!data ? <p>Đang tải bảng điều hành…</p> : <>
            <div className="stats">{Object.entries(data.metrics).map(([k,n]) => <div className="stat" key={k}><small>{metricNames[k] || k}</small><strong>{k==='gmv' ? formatVnd(n) : n}</strong></div>)}</div>
            <nav className="tabs">{[['queue','Hàng đợi duyệt'],['disputes','Tranh chấp'],['withdraw','Rút số dư'],['settings','Hệ số mùa']].map(([v,l]) => <button key={v} aria-pressed={tab===v} onClick={() => setTab(v)}>{l}</button>)}<button onClick={load}>Làm mới</button></nav>
            {tab==='queue' && <section className="panel"><h2>Hồ sơ và thiết bị chờ duyệt</h2>
                {pending.length===0 && <p>Đã xử lý hết hàng đợi.</p>}
                {pending.map(row => <div className="record stack" key={row.kind+row.id}><span className="chip">{row.kind==='listing' ? 'Tin đăng' : 'Hồ sơ xác thực'}</span><h3>{row.title || row.listingTitle || row.email}</h3>
                    <p>{[row.email,row.mssv,row.university,row.copyrightStatus].filter(Boolean).join(' · ')}</p>
                    <div className="thumbs"><Evidence src={row.proofUrl} label="Ảnh thẻ sinh viên"/>{row.images?.map((src,i) => <Evidence key={i} src={src} label={'Ảnh thiết bị '+(i+1)}/>)}</div>
                    <label>Ghi chú kiểm duyệt<input maxLength={1200} value={notes[row.kind+row.id] || ''} onChange={e => setNotes({...notes,[row.kind+row.id]:e.target.value})}/></label>
                    <div className="actions">{['approved','rejected'].map(d => <button key={d} disabled={busy} className={d==='approved' ? 'btn primary' : 'btn secondary'} onClick={() => submit('moderation',{id:row.id,kind:row.kind,decision:d,note:notes[row.kind+row.id] || ''})}>{d==='approved' ? 'Duyệt' : 'Từ chối'}</button>)}</div>
                </div>)}</section>}
            {tab==='disputes' && <section className="panel"><h2>Phân xử tranh chấp</h2>{!data.disputes.length && <p>Chưa có tranh chấp.</p>}{data.disputes.map(d => <article className="record stack" key={d.id}><h3>{d.itemTitle}</h3>
                <p>{d.description}</p><p>{d.pickupPoint} · Tổng giao dịch {formatVnd(d.frozenAmount)} · {stateNames[d.status] || d.status}</p>
                <div className="thumbs"><Evidence src={d.handoverImage} label="Khi nhận đồ"/><Evidence src={d.returnImage} label="Khi trả đồ"/><Evidence src={d.evidenceUrl} label="Ảnh khiếu nại"/></div>
                {[d.handoverNote,d.returnNote].filter(Boolean).map((n,i) => <p key={i}>{n}</p>)}
                {d.status==='open' && <div className="actions"><button className="btn primary" disabled={busy} onClick={() => submit('disputes',{id:d.orderId || d.id,decision:'refunded_100'})}>Quyết toán và hoàn cọc</button><button className="btn secondary" disabled={busy} onClick={() => submit('disputes',{id:d.orderId || d.id,decision:'insurance_compensated'})}>Bồi hoàn cho chủ đồ</button></div>}</article>)}</section>}
            {tab==='withdraw' && <section className="panel"><h2>Yêu cầu rút số dư</h2>{!data.withdrawals.length && <p>Chưa có yêu cầu rút tiền.</p>}
                {data.withdrawals.map(w => <div className="record stack" key={w.id}><strong>{w.name} · {formatVnd(w.amount)}</strong><p>{w.target} · {stateNames[w.status] || w.status}</p>
                    {w.status==='pending' && <div className="actions">{['approved','rejected'].map(d => <button key={d} className="btn secondary" disabled={busy} onClick={() => submit('withdrawals',{id:w.id,decision:d})}>{d==='approved' ? 'Duyệt chi' : 'Từ chối và hoàn số dư'}</button>)}</div>}</div>)}</section>}
            {tab==='settings' && <form className="panel" onSubmit={e => {e.preventDefault(); void submit('settings',{seasonalMultiplier:Number(season)});}}><h2>Định giá mùa vụ</h2><p>Hệ số thay đổi báo giá cho yêu cầu thuê mới. Mỗi đơn đang xử lý đã lưu số tiền tại thời điểm đặt.</p><label>Hệ số mùa từ 0,8 đến 1,3<input required type="number" min={0.8} max={1.3} step={.01} value={season} onChange={e => setSeason(e.target.value)}/></label><button disabled={busy} className="btn primary">Lưu hệ số</button></form>}
        </>}
    </Screen>;
}

