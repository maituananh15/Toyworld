import { useState, useEffect } from 'react';
import { adminApi } from './services/api';
import LoginPage      from './pages/LoginPage';
import Dashboard      from './pages/Dashboard';
import OrdersPage     from './pages/OrdersPage';
import ProductsPage   from './pages/ProductsPage';
import CategoriesPage from './pages/CategoriesPage';
import SuppliersPage  from './pages/SuppliersPage';
import UsersPage      from './pages/UsersPage';
import ReviewsPage    from './pages/ReviewsPage';
import VouchersPage   from './pages/VouchersPage';
import LoyaltyPage    from './pages/LoyaltyPage';

const NAV = [
  { key:'dashboard',   label:'Dashboard',      icon:'📊' },
  { key:'orders',      label:'Đơn hàng',       icon:'📦' },
  { key:'products',    label:'Sản phẩm',       icon:'🧸' },
  { key:'categories',  label:'Danh mục',       icon:'📂' },
  { key:'suppliers',   label:'Nhà cung cấp',   icon:'🚚' },
  { key:'users',       label:'Người dùng',     icon:'👥' },
  { key:'reviews',     label:'Đánh giá',       icon:'⭐' },
  { key:'vouchers',    label:'Voucher',         icon:'🏷️' },
  { key:'loyalty',     label:'Điểm thưởng',    icon:'🎁' },
];

export default function App() {
  const [user, setUser]         = useState(null);
  const [loading, setLoading]   = useState(true);
  const [page, setPage]         = useState('dashboard');
  const [toast, setToast]       = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('admin_token');
    if (token) {
      adminApi.getMe()
        .then(d => { if (d.user?.role === 'ADMIN') setUser(d.user); else localStorage.removeItem('admin_token'); })
        .catch(() => localStorage.removeItem('admin_token'))
        .finally(() => setLoading(false));
    } else setLoading(false);
  }, []);

  const showToast = (msg, type='success') => { setToast({ msg, type }); setTimeout(() => setToast(null), 3000); };

  const handleLogin = async (email, password) => {
    const data = await adminApi.login({ email, password });
    if (data.user?.role !== 'ADMIN') throw new Error('Tài khoản không có quyền admin');
    localStorage.setItem('admin_token', data.token);
    setUser(data.user);
  };

  const handleLogout = () => { localStorage.removeItem('admin_token'); setUser(null); };

  if (loading) return <div className="loading">⏳ Đang tải...</div>;
  if (!user)   return <LoginPage onLogin={handleLogin} />;

  const renderPage = () => {
    const props = { showToast };
    switch (page) {
      case 'dashboard':  return <Dashboard   {...props} />;
      case 'orders':     return <OrdersPage  {...props} />;
      case 'products':   return <ProductsPage {...props} />;
      case 'categories': return <CategoriesPage {...props} />;
      case 'suppliers':  return <SuppliersPage {...props} />;
      case 'users':      return <UsersPage   {...props} />;
      case 'reviews':    return <ReviewsPage {...props} />;
      case 'vouchers':   return <VouchersPage {...props} />;
      case 'loyalty':    return <LoyaltyPage  {...props} />;
      default:           return <Dashboard   {...props} />;
    }
  };

  return (
    <div className="admin-layout">
      {toast && (
        <div className="toast-container">
          <div className={`toast-msg ${toast.type}`}>{toast.msg}</div>
        </div>
      )}

      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-logo">🧸 ToyWorld Admin</div>
        <nav className="sidebar-nav">
          {NAV.map(n => (
            <button key={n.key} className={`nav-item ${page===n.key?'active':''}`} onClick={() => setPage(n.key)}>
              <span className="nav-icon">{n.icon}</span>{n.label}
            </button>
          ))}
        </nav>
        <div className="sidebar-footer">
          <button className="logout-btn" onClick={handleLogout}>🚪 Đăng xuất</button>
        </div>
      </aside>

      {/* Main */}
      <div className="main-area">
        <header className="topbar">
          <div className="topbar-title">{NAV.find(n => n.key===page)?.label || 'Dashboard'}</div>
          <div className="topbar-user">👤 {user.fullName} <span style={{ fontSize:11, color:'#9ca3af' }}>({user.role})</span></div>
        </header>
        <main className="page-content">{renderPage()}</main>
      </div>
    </div>
  );
}
