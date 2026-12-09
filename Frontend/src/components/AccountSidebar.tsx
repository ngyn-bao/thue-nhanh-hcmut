import { NavLink } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export function AccountSidebar() {
    const { account } = useApp();
    if (!account) return null;
    return <aside className="panel side-menu">
        <strong>{account.user.name}</strong><p>{account.user.email}</p>
        <span className="chip">{account.user.ekycStep2Verified ? 'Đã xác thực sinh viên' : 'Chưa xác thực sinh viên'}</span>
        <NavLink to="/dashboard">Đơn thuê &amp; ví</NavLink><NavLink to="/create-listing">Đăng thiết bị</NavLink><NavLink to="/ekyc">Hồ sơ &amp; xác thực</NavLink>
        {account.user.isAdmin && <NavLink to="/admin">Quản trị</NavLink>}
    </aside>;
}

