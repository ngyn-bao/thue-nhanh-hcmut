import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Screen, useAction } from '../components/Screen';
import { checkImage, imageTypes, uploadPhoto } from '../api';
import { categories, zones } from '../utils/options';
import { formatVnd } from '../utils/format';

export function CreateListingPage() {
    const { account, mutate, showToast } = useApp();
    const user = account!.user;
    const [photos,setPhotos] = useState<File[]>([]);
    const [previews,setPreviews] = useState<string[]>([]);
    const [photoError,setPhotoError] = useState('');
    const [retail,setRetail] = useState(220000);
    const [deposit,setDeposit] = useState(220000);
    const [depositTouched,setDepositTouched] = useState(false);
    const [condition,setCondition] = useState(95);
    const [adjust,setAdjust] = useState(0);
    const [category,setCategory] = useState<string>(categories[0]);
    const [zone,setZone] = useState<string>(zones.includes(user.defaultCampus as typeof zones[number]) ? user.defaultCampus : zones[0]);
    const { busy, error, run } = useAction();
    const navigate = useNavigate();
    useEffect(() => {
        const urls = photos.map(f => URL.createObjectURL(f));
        setPreviews(urls);
        return () => urls.forEach(url => URL.revokeObjectURL(url));
    },[photos]);
    const factor = condition >= 98 ? 1 : condition >= 85 ? .9 : .8;
    const estimate = (weeks: number) => Math.min(Math.floor(retail*.25),Math.max(15000,Math.round(retail*.07*(weeks===4 ? 3.4 : 1)*factor/1000)*1000));
    const priceFourWeeks = Math.min(Math.floor(retail*.25),Math.max(15000,Math.round(estimate(4)*(1+adjust/100))));
    const pricePerWeek = Math.min(Math.floor(retail*.25),Math.max(15000,Math.round(estimate(1)*(1+adjust/100))));
    const fee = Math.round(priceFourWeeks*.125);
    if (!user.ekycStep2Verified) return <Screen title="Đăng tin cho thuê"><div className="panel"><h2>Xác thực sinh viên để đăng tin</h2><p>Hồ sơ đã duyệt giúp người thuê nhận biết chủ thiết bị.</p><Link className="btn primary" to="/ekyc">Mở hồ sơ xác thực</Link></div></Screen>;
    return <Screen title="Đăng tin cho thuê thiết bị học tập" intro="Gửi ảnh thật, mô tả tình trạng và chọn điểm nhận để quản trị viên duyệt tin.">
        <form className="split" onSubmit={e => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            void run(async () => {
                if (photos.length<2 || photos.length>4) throw new Error('Cần từ 2 đến 4 ảnh thực tế của thiết bị.');
                const images = await Promise.all(photos.map(file => uploadPhoto('listings',user.id,file)));
                await mutate('/listings',{
                    title:f.get('title'),courseCode:f.get('courseCode'),courseName:f.get('courseName'),category,
                    university:user.university,pickupZone:zone,pickupPointDetail:f.get('pickupPointDetail'), conditionPercent:condition,
                    accessories:f.get('accessories'), hasInsurance5k:retail<300000 && f.get('protect')==='on', depositAmount:deposit,
                    pricePerWeek,priceFourWeeks,retailPrice:retail,images,copyrightOriginal:category!== 'Giáo trình gốc' || f.get('original')==='on'
                });
                showToast('Đã gửi tin cho quản trị viên duyệt.'); navigate('/dashboard?tab=listings');
            });
        }}>
            <div className="stack"><section className="panel"><h2>Ảnh thực tế</h2><label className="dropzone">Chọn 2–4 ảnh · JPG, PNG, WEBP · tối đa 5 MB/ảnh
                <input type="file" multiple accept={imageTypes} onChange={e => {
                    const next = [...photos,...Array.from(e.target.files || [])];
                    e.target.value='';
                    try { if (next.length>4) throw new Error('Bạn có thể chọn tối đa 4 ảnh.'); next.forEach(checkImage); setPhotos(next); setPhotoError(''); }
                    catch (cause) { setPhotoError((cause as Error).message); }
                }}/></label>
                <div className="thumbs">{previews.map((url,i) => <button type="button" key={url} aria-label={'Gỡ ảnh ' + (i+1)} onClick={() => setPhotos(photos.filter((_,idx) => idx!==i))}><img src={url} alt={'Ảnh thiết bị ' + (i+1)}/>Gỡ ảnh</button>)}</div>{photoError && <p className="notice" role="alert">{photoError}</p>}
            </section><section className="panel"><h2>Thông tin thiết bị</h2>
                <label>Tên thiết bị<input required name="title" maxLength={120} placeholder="Kit thực hành Arduino Uno R3"/></label>
                <div className="pair"><label>Mã môn học<input required name="courseCode" maxLength={24} placeholder="EE2001"/></label><label>Tên môn học<input required name="courseName" maxLength={120}/></label></div>
                <label>Danh mục<select value={category} onChange={e => setCategory(e.target.value)}>{categories.map(v => <option key={v}>{v}</option>)}</select></label>
                {category==='Giáo trình gốc' && <label className="option"><input type="checkbox" name="original" required/>Tôi xác nhận đây là giáo trình bản gốc hợp pháp.</label>}
                <div className="pair"><label>Độ mới (%)<input required type="number" min={1} max={100} value={condition || ''} onChange={e => setCondition(Number(e.target.value))}/></label><label>Giá mua mới (đ)<input required type="number" min={60000} max={40000000} value={retail || ''} onChange={e => { const next = Number(e.target.value); setRetail(next); if (!depositTouched && next > 0) setDeposit(next); else if (next >= 60000 && deposit > next) setDeposit(next); }}/></label></div>
                <label>Phụ kiện và mô tả tình trạng<textarea name="accessories" rows={3} maxLength={1200}/></label>
                <div className="pair"><label>Khu vực nhận<select value={zone} onChange={e => setZone(e.target.value)}>{zones.map(v => <option key={v}>{v}</option>)}</select></label><label>Điểm hẹn cụ thể<input name="pickupPointDetail" maxLength={200} required placeholder="Sảnh tòa BA4"/></label></div>
            </section></div>
            <section className="panel booking"><h2>Giá thuê &amp; bảo vệ</h2><p className="muted">Giá tham chiếu tính theo giá mua mới, độ mới và thời hạn thuê. Báo giá khi đặt còn xét cung cầu và mùa vụ.</p>
                <label>Điều chỉnh giá đề xuất · {adjust > 0 ? '+' : ''}{adjust}%<input type="range" min={-15} max={15} value={adjust} onChange={e => setAdjust(Number(e.target.value))}/></label>
                <dl className="facts"><dt>Giá đề xuất 4 tuần</dt><dd>{formatVnd(priceFourWeeks)}</dd><dt>Hoa hồng 12,5%</dt><dd>{formatVnd(fee)}</dd><dt>Chủ đồ dự kiến nhận</dt><dd>{formatVnd(priceFourWeeks-fee)}</dd></dl>
                <label>Tiền cọc (đ)<input name="deposit" type="number" min={1} max={Math.max(1, retail)} value={deposit || ''} onChange={e => { setDepositTouched(true); setDeposit(Number(e.target.value)); }} required/></label>
                {retail<300000 && <label className="option"><input type="checkbox" defaultChecked name="protect"/>Cho phép gói bảo vệ 5.000đ thay cọc</label>}
                {error && <p className="notice" role="alert">{error}</p>}
                <button className="btn accent" disabled={busy}>{busy ? 'Đang gửi…' : 'Gửi tin chờ duyệt'}</button>
            </section>
        </form>
    </Screen>;
}

