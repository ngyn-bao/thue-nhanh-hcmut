import { useRef, useState, type ReactNode } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { useApp } from '../context/AppContext';

export function Screen({ title, children, intro }: { title: string; children: ReactNode; intro?: string }) {
    return <div className="page"><Navbar/><main className="workspace"><header className="page-heading"><h1>{title}</h1>{intro && <p>{intro}</p>}</header>{children}</main><Footer variant="compact"/></div>;
}

export function Access({ children, admin = false }: { children: ReactNode; admin?: boolean }) {
    const { authReady, session, account, accountError, refreshAccount } = useApp();
    const location = useLocation();
    if (!authReady) return <Screen title="Đang mở phiên đăng nhập…"><p>Vui lòng chờ.</p></Screen>;
    if (!session) return <Navigate replace to={'/login?next=' + encodeURIComponent(location.pathname + location.search)}/>;
    if (!account) return <Screen title="Tài khoản">{accountError ? <div role="alert" className="notice">{accountError} <button className="link" onClick={refreshAccount}>Thử lại</button></div> : <p>Đang tải hồ sơ…</p>}</Screen>;
    if (admin && !account.user.isAdmin) return <Screen title="Khu vực quản trị"><p>Tài khoản cần quyền quản trị để mở trang này.</p><Link className="link" to="/dashboard">Quay lại đơn thuê</Link></Screen>;
    return <>{children}</>;
}

export function useAction() {
    const lock = useRef(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    async function run(task: () => Promise<void>) {
        if (lock.current) return;
        lock.current = true;
        setBusy(true);
        setError('');
        try { await task(); }
        catch (cause) { setError(cause instanceof Error ? cause.message : 'Yêu cầu chưa thành công. Hãy thử lại.'); }
        finally { lock.current = false; setBusy(false); }
    }
    return { busy, error, run };
}

export function CatalogState() {
    const { catalogError, catalogLoading, refreshCatalog } = useApp();
    if (catalogLoading) return <p role="status" className="notice">Đang tải danh mục thiết bị…</p>;
    if (catalogError) return <p role="alert" className="notice">{catalogError} <button className="link" onClick={refreshCatalog}>Thử lại</button></p>;
    return null;
}

