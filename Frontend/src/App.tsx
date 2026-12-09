import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import { Access } from './components/Screen';
import { LandingPage } from './pages/LandingPage';
import { MarketplacePage } from './pages/MarketplacePage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { CreateListingPage } from './pages/CreateListingPage';
import { DashboardPage } from './pages/DashboardPage';
import { EkycPage } from './pages/EkycPage';
import { AdminPage } from './pages/AdminPage';
import { LoginPage } from './pages/LoginPage';

function Notifications() {
    const { toast } = useApp();
    return toast ? <div className="toast" role="status">{toast}</div> : null;
}
export default function App() {
    return <BrowserRouter><AppProvider><Routes>
        <Route path="/" element={<LandingPage/>}/>
        <Route path="/marketplace" element={<MarketplacePage/>}/>
        <Route path="/product/:id" element={<ProductDetailPage/>}/>
        <Route path="/login" element={<LoginPage/>}/>
        <Route path="/checkout/:id" element={<Access><CheckoutPage/></Access>}/>
        <Route path="/create-listing" element={<Access><CreateListingPage/></Access>}/>
        <Route path="/dashboard" element={<Access><DashboardPage/></Access>}/>
        <Route path="/ekyc" element={<Access><EkycPage/></Access>}/>
        <Route path="/admin" element={<Access admin><AdminPage/></Access>}/>
        <Route path="*" element={<Navigate to="/" replace/>}/>
    </Routes><Notifications/></AppProvider></BrowserRouter>;
}

