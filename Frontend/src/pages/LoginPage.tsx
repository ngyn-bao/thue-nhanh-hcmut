import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { authClient } from '../api';
import { useApp } from '../context/AppContext';
import { Screen, useAction } from '../components/Screen';

export function LoginPage() {
    const { session, authReady } = useApp();
    const navigate = useNavigate();
    const [params] = useSearchParams();
    const requested = params.get('next');
    const next = requested && /^\/(?![\/\\])/.test(requested) ? requested : '/dashboard';
    const [signup, setSignup] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [notice, setNotice] = useState('');
    const { busy, error, run } = useAction();
    useEffect(() => {
        if (authReady && session) navigate(next, { replace: true });
    }, [authReady, session, next, navigate]);
    const googleEnabled = import.meta.env.VITE_GOOGLE_OAUTH_ENABLED === 'true';
    const redirectTo = window.location.origin + '/login?next=' + encodeURIComponent(next);
    return <Screen title={signup ? 'Tạo tài khoản Thuê nhanh' : 'Đăng nhập Thuê nhanh'}>
        <div className="panel auth-card">
            <button className="btn secondary" disabled={busy || !googleEnabled} onClick={() => run(async () => {
                const { error } = await authClient().auth.signInWithOAuth({ provider: 'google', options: { redirectTo } });
                if (error) throw error;
            })}>Tiếp tục bằng Google</button>
            {!googleEnabled && <p className="muted">Google OAuth chưa bật trên máy demo. Đăng nhập bằng email và mật khẩu được cấp cho buổi trình bày.</p>}
            <div className="divider">hoặc dùng email</div>
            <form className="stack" onSubmit={event => {
                event.preventDefault();
                void run(async () => {
                    const client = authClient().auth;
                    const result = signup
                        ? await client.signUp({ email: email.trim(), password, options: { emailRedirectTo: redirectTo } })
                        : await client.signInWithPassword({ email: email.trim(), password });
                    if (result.error) throw result.error;
                    if (signup && !result.data.session) setNotice('Kiểm tra hộp thư và mở liên kết xác nhận tài khoản.');
                });
            }}>
                <label>Email<input required type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)}/></label>
                <label>Mật khẩu<input required minLength={signup ? 6 : 1} type="password" autoComplete={signup ? 'new-password' : 'current-password'} value={password} onChange={e => setPassword(e.target.value)}/></label>
                <button className="btn primary" disabled={busy}>{signup ? 'Đăng ký bằng email' : 'Đăng nhập'}</button>
            </form>
            <button className="link" onClick={() => { setSignup(!signup); setNotice(''); }}>{signup ? 'Đã có tài khoản? Đăng nhập' : 'Chưa có tài khoản? Đăng ký'}</button>
            {(error || params.get('error_description')) && <p role="alert" className="notice">{error || params.get('error_description')}</p>}
            {notice && <p role="status" className="notice">{notice}</p>}
            <Link className="link" to="/marketplace">Xem thiết bị trước</Link>
        </div>
    </Screen>;
}
