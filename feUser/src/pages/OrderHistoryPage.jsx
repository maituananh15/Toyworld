import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { orderApi, formatPrice } from '../services/api';
import './OrderHistoryPage.css';

const ORDER_STATUS = {
  PENDING:   { label: 'Chờ xác nhận', color: 'warn',      icon: '⏳' },
  CONFIRMED: { label: 'Đã xác nhận',  color: 'primary',   icon: '✅' },
  PACKING:   { label: 'Đang đóng gói',color: 'secondary', icon: '📦' },
  SHIPPING:  { label: 'Đang giao',    color: 'secondary', icon: '🚚' },
  DELIVERED: { label: 'Đã giao',      color: 'success',   icon: '🎉' },
  CANCELLED: { label: 'Đã hủy',       color: 'danger',    icon: '❌' },
};

const PAY_LABEL = { COD:'💵 Tiền mặt khi nhận', BANKING:'🏦 Chuyển khoản', MOMO:'💜 Ví MoMo', VNPAY:'💳 VNPAY QR' };

const SHIPMENT_STEPS = (order) => [
  { label:'Đặt hàng',  done: true,                                                            icon:'🛒' },
  { label:'Xác nhận',  done: order.orderStatus !== 'PENDING',                                 icon:'✅' },
  { label:'Đóng gói',  done: ['PACKING','SHIPPING','DELIVERED'].includes(order.shipment?.shipmentStatus), icon:'📦' },
  { label:'Đang giao', done: ['SHIPPING','DELIVERED'].includes(order.shipment?.shipmentStatus),           icon:'🚚' },
  { label:'Đã giao',   done: order.shipment?.shipmentStatus === 'DELIVERED',                             icon:'🎉' },
];

export default function OrderHistoryPage({ navigate }) {
  const { user } = useAuth();
  const [orders, setOrders]       = useState([]);
  const [loading, setLoading]     = useState(true);
  const [filter, setFilter]       = useState('all');
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    orderApi.getMy({ status: filter })
      .then(data => setOrders(data.orders || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user, filter]);

  const handleCancel = async (orderId) => {
    if (!window.confirm('Bạn có chắc muốn hủy đơn hàng này?')) return;
    try {
      await orderApi.cancel(orderId, 'Khách hàng hủy');
      setOrders(prev => prev.map(o => o._id === orderId ? { ...o, orderStatus: 'CANCELLED' } : o));
    } catch (err) { alert(err.message); }
  };

  if (!user) return (
    <div style={{ padding:'60px 20px', textAlign:'center' }}>
      <div style={{ fontSize:64, marginBottom:16 }}>📦</div>
      <h3 style={{ fontFamily:'var(--font-display)', fontSize:22, marginBottom:12 }}>Đăng nhập để xem đơn hàng</h3>
      <button className="btn btn-primary btn-lg" onClick={() => navigate('login')}>Đăng nhập ngay</button>
    </div>
  );

  return (
    <div className="orders-page">
      <div className="orders-inner">
        <div className="orders-header">
          <h1 className="orders-title">📦 Đơn hàng của tôi</h1>
          <button className="btn btn-outline btn-sm" onClick={() => navigate('profile')}>← Hồ sơ</button>
        </div>

        <div className="order-filter-tabs">
          {[
            { key:'all', label:'Tất cả' },
            { key:'PENDING',   label:'⏳ Chờ xác nhận' },
            { key:'CONFIRMED', label:'✅ Đã xác nhận' },
            { key:'SHIPPING',  label:'🚚 Đang giao' },
            { key:'DELIVERED', label:'🎉 Đã giao' },
            { key:'CANCELLED', label:'❌ Đã hủy' },
          ].map(f => (
            <button key={f.key} className={`filter-tab ${filter === f.key ? 'active' : ''}`} onClick={() => setFilter(f.key)}>{f.label}</button>
          ))}
        </div>

        {loading ? (
          <div className="empty-state"><div className="emoji">⏳</div><h3>Đang tải...</h3></div>
        ) : orders.length === 0 ? (
          <div className="empty-state">
            <div className="emoji">📭</div><h3>Không có đơn hàng nào</h3>
            <button className="btn btn-primary" onClick={() => navigate('products')}>🧸 Tiếp tục mua sắm</button>
          </div>
        ) : (
          <div className="orders-list">
            {orders.map(order => {
              const status     = ORDER_STATUS[order.orderStatus] || ORDER_STATUS.PENDING;
              const isExpanded = expandedId === order._id;
              const steps      = SHIPMENT_STEPS(order);
              return (
                <div key={order._id} className="order-card">
                  <div className="order-header" onClick={() => setExpandedId(isExpanded ? null : order._id)}>
                    <div className="order-id-wrap">
                      <span className="order-icon">📦</span>
                      <div>
                        <div className="order-id">#{order.orderCode}</div>
                        <div className="order-date">{new Date(order.createdAt).toLocaleDateString('vi-VN')}</div>
                      </div>
                    </div>
                    <div className="order-status-wrap">
                      <span className={`order-status status-${status.color}`}>{status.icon} {status.label}</span>
                    </div>
                    <div className="order-total-wrap">
                      <div className="order-total-label">Tổng tiền</div>
                      <div className="order-total">{formatPrice(order.totalAmount)}</div>
                    </div>
                    <div className="order-expand">{isExpanded ? '▲' : '▼'}</div>
                  </div>

                  {isExpanded && (
                    <div className="order-detail">
                      <div className="order-timeline">
                        {steps.map((s, i, arr) => (
                          <div key={i} className={`tl-step ${s.done ? 'done' : ''}`}>
                            <div className="tl-icon">{s.icon}</div>
                            <div className="tl-label">{s.label}</div>
                            {i < arr.length - 1 && <div className={`tl-line ${s.done ? 'done' : ''}`} />}
                          </div>
                        ))}
                      </div>

                      <div className="order-items">
                        {order.items?.map((item, i) => (
                          <div key={i} className="oi-row">
                            <div className="oi-img">{item.imageUrl || '🧸'}</div>
                            <div className="oi-info">
                              <div className="oi-name">{item.productNameSnapshot}</div>
                              <div style={{ fontSize:11, color:'var(--secondary-dark)', fontWeight:700 }}>{item.colorSnapshot} · {item.sizeSnapshot}</div>
                              <div className="oi-qty">× {item.quantity}</div>
                            </div>
                            <div className="oi-price">{formatPrice(item.lineTotal)}</div>
                          </div>
                        ))}
                      </div>

                      <div style={{ padding:'10px 20px', fontSize:13, color:'var(--dark2)', background:'var(--light)', borderTop:'1px solid var(--border)' }}>
                        <strong>Thanh toán:</strong> {PAY_LABEL[order.payment?.paymentMethod] || order.payment?.paymentMethod}
                        {' · '}
                        <span style={{ color: order.payment?.paymentStatus === 'PAID' ? 'var(--success)' : 'var(--warn)' }}>
                          {order.payment?.paymentStatus === 'PAID' ? '✅ Đã thanh toán' : '⏳ Chờ thanh toán'}
                        </span>
                      </div>

                      <div style={{ padding:'10px 20px 14px', fontSize:12, color:'var(--gray)', display:'flex', gap:16, flexWrap:'wrap' }}>
                        <span>Tạm tính: {formatPrice(order.subtotal)}</span>
                        <span>Ship: {order.shippingFee === 0 ? 'Miễn phí' : formatPrice(order.shippingFee)}</span>
                        <strong>Tổng: {formatPrice(order.totalAmount)}</strong>
                      </div>

                      <div className="order-actions">
                        {order.orderStatus === 'DELIVERED' && (
                          <button className="btn btn-outline btn-sm" onClick={() => navigate('products')}>⭐ Đánh giá</button>
                        )}
                        {order.orderStatus === 'PENDING' && (
                          <button className="btn btn-light btn-sm" style={{ color:'var(--danger)' }} onClick={() => handleCancel(order._id)}>❌ Hủy đơn</button>
                        )}
                        <button className="btn btn-light btn-sm">📞 Liên hệ hỗ trợ</button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
