import { useState, useEffect } from 'react';
import { adminApi, formatPrice, formatDate } from '../services/api';

const ORDER_STATUS = {
  PENDING:   { label:'Chờ xác nhận', cls:'badge-pending' },
  CONFIRMED: { label:'Đã xác nhận',  cls:'badge-confirmed' },
  SHIPPING:  { label:'Đang giao',    cls:'badge-shipping' },
  DELIVERED: { label:'Đã giao',      cls:'badge-delivered' },
  CANCELLED: { label:'Đã hủy',       cls:'badge-cancelled' },
};

export default function Dashboard({ showToast }) {
  const [stats, setStats]   = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi.getStats()
      .then(setStats)
      .catch(() => showToast('Không tải được dữ liệu', 'error'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading">⏳ Đang tải dashboard...</div>;
  if (!stats)  return null;

  return (
    <div>
      {/* Stat cards */}
      <div className="stat-grid">
        {[
          { icon:'📦', label:'Tổng đơn hàng',   value: stats.totalOrders?.toLocaleString(),   sub:'Tất cả trạng thái' },
          { icon:'🧸', label:'Sản phẩm',         value: stats.totalProducts?.toLocaleString(),  sub:'Đang bán' },
          { icon:'👥', label:'Khách hàng',        value: stats.totalUsers?.toLocaleString(),     sub:'Đã đăng ký' },
          { icon:'💰', label:'Doanh thu',         value: formatPrice(stats.revenue || 0),       sub:'Đơn đã giao' },
        ].map((s, i) => (
          <div key={i} className="stat-card">
            <div className="stat-icon">{s.icon}</div>
            <div>
              <div className="stat-label">{s.label}</div>
              <div className="stat-value">{s.value}</div>
              <div className="stat-sub">{s.sub}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Pending orders alert */}
      {stats.pendingOrders > 0 && (
        <div style={{ background:'#fef9c3', border:'1px solid #fde68a', borderRadius:8, padding:'12px 16px', marginBottom:24, display:'flex', alignItems:'center', gap:10 }}>
          <span style={{ fontSize:20 }}>⏳</span>
          <div>
            <div style={{ fontWeight:700, color:'#92400e' }}>Có {stats.pendingOrders} đơn hàng chờ xác nhận</div>
            <div style={{ fontSize:12, color:'#b45309' }}>Vui lòng xử lý sớm để đảm bảo trải nghiệm khách hàng</div>
          </div>
        </div>
      )}

      {/* Recent orders */}
      <div className="card">
        <div className="card-header">
          <div className="card-title">📋 Đơn hàng gần đây</div>
        </div>
        <div className="card-body">
          <table>
            <thead>
              <tr>
                <th>Mã đơn</th>
                <th>Khách hàng</th>
                <th>Tổng tiền</th>
                <th>Trạng thái</th>
                <th>Ngày tạo</th>
              </tr>
            </thead>
            <tbody>
              {(stats.recentOrders || []).map(order => {
                const st = ORDER_STATUS[order.orderStatus] || ORDER_STATUS.PENDING;
                return (
                  <tr key={order._id}>
                    <td><strong>#{order.orderCode}</strong></td>
                    <td>{order.customerId?.fullName || '—'}</td>
                    <td><strong>{formatPrice(order.totalAmount)}</strong></td>
                    <td><span className={`badge ${st.cls}`}>{st.label}</span></td>
                    <td>{formatDate(order.createdAt)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
