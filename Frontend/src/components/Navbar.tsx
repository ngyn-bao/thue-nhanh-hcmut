import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { BrandLogo } from './BrandLogo';
import { zones } from '../utils/options';

type Props = { variant?: 'landing' | 'marketplace' | 'checkout'; searchQuery?: string; onSearchChange?: (q: string) => void; backTo?: string; backLabel?: string };
export function Navbar({ variant = 'marketplace', searchQuery = '', onSearchChange, backTo = '/marketplace', backLabel = 'Quay lại' }: Props) {
    const { account, session, selectedCampus, setSelectedCampus } = useApp();
    const navigate = useNavigate();
    const [q, setQ] = useState(searchQuery);
    useEffect(() => setQ(searchQuery), [searchQuery]);
    return <><header className="topbar"><div className="nav-inner">
        <Link to="/" className="brand"><BrandLogo/><span>Thuê nhanh</span></Link>
        {variant === 'checkout' ? <Link className="link" to={backTo}>← {backLabel}</Link> : <>
            {variant === 'landing' ? <nav className="desktop-nav"><Link to="/marketplace">Khám phá</Link><a href="#savings-calculator">Tính tiết kiệm</a><Link to="/dashboard">Đơn thuê &amp; ví</Link></nav> :
                <form className="nav-search" role="search" onSubmit={e => { e.preventDefault(); if (!onSearchChange) navigate('/marketplace?q=' + encodeURIComponent(q)); }}>
                    <input value={q} aria-label="Tìm thiết bị hoặc mã môn" placeholder="Tìm thiết bị, mã môn học…" onChange={e => { setQ(e.target.value); onSearchChange?.(e.target.value); }}/>
                    <button aria-label="Tìm kiếm"><span className="material-symbols-outlined">search</span></button>
                </form>}
            {variant === 'marketplace' && <select className="campus-select" value={selectedCampus} aria-label="Lọc theo khu vực" onChange={e => { setSelectedCampus(e.target.value); navigate('/marketplace?q=' + encodeURIComponent(q)); }}><option>Toàn khu ĐHQG-HCM</option>{zones.map(z => <option key={z}>{z}</option>)}</select>}
            <Link className="btn accent desktop-add" to="/create-listing">+ Đăng tin</Link>
        </>}
        {account?.user.isAdmin && <Link className="link" to="/admin">Quản trị</Link>}
        <Link className="btn secondary account-link" to={session ? '/ekyc' : '/login'}>{session ? account?.user.name || 'Tài khoản' : 'Đăng nhập'}</Link>
    </div></header>
    <nav aria-label="Điều hướng nhanh" className="mobile-nav">
        {[['/marketplace','search','Khám phá'],['/create-listing','add_circle','Đăng tin'],['/dashboard','receipt_long','Đơn thuê'],['/ekyc','person','Tài khoản']].map(([to,icon,label]) => <NavLink key={to} to={to}><span className="material-symbols-outlined">{icon}</span>{label}</NavLink>)}
    </nav></>;
}

