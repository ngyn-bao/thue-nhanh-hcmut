import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { AccountSidebar } from '../components/AccountSidebar';
import { Screen, useAction } from '../components/Screen';
import { authClient, imageTypes, uploadPhoto } from '../api';
import { universities, zones } from '../utils/options';

export function EkycPage() {
    const { account, mutate, showToast } = useApp();
    const user = account!.user;
    const [name, setName] = useState(user.name);
    const [faculty, setFaculty] = useState(user.faculty);
    const [defaultCampus, setCampus] = useState(user.defaultCampus || zones[0]);
    const [refundAccount, setBank] = useState(user.refundAccount);
    const [preferred, setPreferred] = useState(user.preferredPickupPoints);
    const [mssv, setMssv] = useState(user.mssv);
    const [university, setSchool] = useState<string>(user.university || universities[0]);
    const [file, setFile] = useState<File | null>(null);
    const form = useAction();
    const proof = useAction();
    const navigate = useNavigate();
    const canSubmit = user.ekycStep1Verified && !['pending','approved'].includes(user.verificationStatus);
    return <Screen title="Hồ sơ & xác thực sinh viên"><div className="account-grid"><AccountSidebar/><div className="stack">
        <section className="panel"><h2>Xác thực tư cách sinh viên</h2><div className="record"><strong>1. Email trường</strong><p>{user.email} · {user.ekycStep1Verified ? 'Đã xác nhận email sinh viên' : 'Cần đăng nhập bằng email trường đã xác nhận để làm thủ tục'}</p></div>
            <strong>2. Đối chiếu thẻ sinh viên</strong>
            <p className="chip">{({approved:'Đã duyệt',rejected:'Bị từ chối',pending:'Đang chờ quản trị viên duyệt'} as Record<string,string>)[user.verificationStatus] || 'Chưa gửi hồ sơ'}</p>
            {user.verificationNote && <p>Ghi chú từ quản trị viên · {user.verificationNote}</p>}
            {canSubmit && <form className="stack" onSubmit={e => { e.preventDefault(); void proof.run(async () => {
                if (!file) throw new Error('Hãy chọn ảnh thẻ sinh viên.');
                const proofPath = await uploadPhoto('verification',user.id,file);
                await mutate('/verification',{ mssv,university,proofPath }); setFile(null); showToast('Đã gửi hồ sơ để kiểm duyệt.');
            }); }}>
                <div className="pair"><label>Mã số sinh viên<input required minLength={4} maxLength={24} pattern="[A-Za-z0-9\-]{4,24}" title="MSSV gồm 4 đến 24 ký tự chữ, số hoặc dấu gạch ngang" value={mssv} onChange={e => setMssv(e.target.value)}/></label>
                <label>Trường<select value={university} onChange={e => setSchool(e.target.value)}>{universities.map(u => <option key={u}>{u}</option>)}</select></label></div>
                <label>Ảnh thẻ sinh viên · tối đa 5 MB<input type="file" required accept={imageTypes} onChange={e => setFile(e.target.files?.[0] ?? null)}/></label>
                <p className="muted">Trong buổi demo, dùng ảnh thẻ minh họa. Ảnh được lưu trong kho riêng để quản trị viên đối chiếu.</p>
                <button className="btn primary" disabled={proof.busy}>Gửi hồ sơ xác thực</button>
            </form>}{proof.error && <p role="alert" className="notice">{proof.error}</p>}
        </section>
        <form className="panel" onSubmit={e => {e.preventDefault(); void form.run(async () => {
            await mutate('/profile',{name,faculty,defaultCampus,refundAccount,preferredPickupPoints:preferred}); showToast('Đã lưu hồ sơ và điểm hẹn.');
        });}}>
            <h2>Thông tin cá nhân</h2><label>Tên hiển thị<input required maxLength={120} value={name} onChange={e => setName(e.target.value)}/></label>
            <div className="pair"><label>Khoa<input maxLength={120} value={faculty} onChange={e => setFaculty(e.target.value)}/></label>
            <label>Khu vực chính<select value={defaultCampus} onChange={e => setCampus(e.target.value as typeof defaultCampus)}>{zones.map(z => <option key={z}>{z}</option>)}</select></label></div>
            <label>Thông tin nhận hoàn tiền<input maxLength={150} value={refundAccount} onChange={e => setBank(e.target.value)} placeholder="Ngân hàng · Số tài khoản"/></label>
            <fieldset><legend>Điểm giao nhận ưa thích</legend><div className="actions">{zones.map(z => <label className="option" key={z}><input type="checkbox" checked={preferred.includes(z)} onChange={e => setPreferred(e.target.checked ? [...preferred,z] : preferred.filter(p => p!==z))}/>{z}</label>)}</div></fieldset>
            {form.error && <p className="notice" role="alert">{form.error}</p>}
            <div className="actions"><button disabled={form.busy} className="btn primary">Lưu thay đổi</button><button type="button" className="btn secondary" onClick={() => form.run(async () => {
                const { error } = await authClient().auth.signOut({scope:'local'}); if (error) throw error; navigate('/');
            })}>Đăng xuất</button></div>
        </form>
    </div></div></Screen>;
}

