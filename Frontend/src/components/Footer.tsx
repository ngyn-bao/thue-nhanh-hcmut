import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { BrandLogo } from './BrandLogo';

export function Footer({ variant = 'full' }: { variant?: 'compact' | 'full' }) {
    const { account } = useApp();
    return <footer className="foot"><div>
        <Link className="brand" to="/"><BrandLogo size={28}/>Thuê nhanh</Link>
        {variant === 'full' && <p>Chợ thiết bị học tập C2C dành cho sinh viên ĐHQG-HCM.</p>}
        <nav><Link to="/marketplace">Khám phá</Link><Link to="/ekyc">Xác thực sinh viên</Link><Link to="/dashboard">Đơn thuê &amp; ví</Link>{account?.user.isAdmin && <Link to="/admin">Quản trị</Link>}</nav>
        <small>Bài tập lớn Thương mại điện tử · CO3027</small>
    </div></footer>;
}

