import { useState, useEffect, useCallback } from 'react';
import { adminApi, formatPrice, formatDate } from '../services/api';

const ORDER_STATUS = {
  PENDING:   { label:'Chờ xác nhận', cls:'badge-pending' },
  CONFIRMED: { label:'Đã xác nhận',  cls:'badge-confirmed' },
  PACKING:   { label:'Đang đóng gói',cls:'badge-confirmed' },
  SHIPPING:  { label:'Đang giao',    cls:'badge-shipping' },
  DELIVERED: { label:'Đã giao',      cls:'badge-delivered' },
  CANCELLED: { label:'Đã hủy',       cls:'badge-cancelled' },
};
const PAY_STATUS = {
  UNPAID: { label:'Chưa TT', cls:'badge-unpaid' },
  PAID:   { label:'Đã TT',   cls:'badge-paid' },
};
const PAY_METHOD = { COD:'💵 COD', BANKING:'🏦 Chuyển khoản', MOMO:'💜 MoMo', VNPAY:'💳 VNPAY' };

export default function OrdersPage({ showToast }) {
  const [orders, setOrders]       = useState([]);
  const [loading, setLoading]     = useState(true);
  const [filterStatus, setFilterStatus] = useState('all');
  const [search, setSearch]       = useState('');
  const [page, setPage]           = useState(1);
  const [total, setTotal]         = useState(0);
  const [selected, setSelected]   = useState(null);   // order đang xem chi tiết
  const LIMIT = 15;

  const fetchOrders = useCallback(() => {
    setLoading(true);
    const params = { page, limit: LIMIT };
    if (filterStatus !== 'all') params.status = filterStatus;
    adminApi.getOrders(params)
      .then(data => { setOrders(data.orders || []); setTotal(data.total || 0); })
      .catch(() => showToast('Lỗi tải đơn hàng', 'error'))
      .finally(() => setLoading(false));
  }, [page, filterStatus]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  const handleUpdateStatus = async (orderId, updates) => {
    try {
      await adminApi.updateOrderStatus(orderId, updates);
      showToast('Cập nhật trạng thái thành công');
      fetchOrders();
      if (selected?._id === orderId) setSelected(prev => ({ ...prev, ...updates }));
    } catch (err) { showToast(err.message, 'error'); }
  };

  const filtered = orders.filter(o =>
    !search ||
    o.orderCode?.toLowerCase().includes(search.toLowerCase()) ||
    o.customerId?.fullName?.toLowerCase().includes(search.toLowerCase()) ||
    o.shippingPhone?.includes(search)
  );

  const totalPages = Math.ceil(total / LIMIT);

  return (
    <div>
      {/* Filters */}
      <div className="card" style={{ marginBottom:16 }}>
        <div className="card-body" style={{ padding:16 }}>
          <div className="filters">
            <input className="search-input" placeholder="🔍 Tìm mã đơn, tên, SĐT..."
              value={search} onChange={e => setSearch(e.target.value)} />
            <select className="filter-select" value={filterStatus} onChange={e => { setFilterStatus(e.target.value); setPage(1); }}>
              <option value="all">Tất cả trạng thái</option>
              {Object.entries(ORDER_STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="card">
        <div className="card-header">
          <div className="card-title">📦 Đơn hàng ({total})</div>
        </div>
        <div className="card-body">
          {loading ? <div className="loading">⏳ Đang tải...</div> : (
            <table>
              <thead>
                <tr>
                  <th>Mã đơn</th>
                  <th>Khách hàng</th>
                  <th>SĐT</th>
                  <th>Tổng tiền</th>
                  <th>Đơn hàng</th>
                  <th>Thanh toán</th>
                  <th>PT Thanh toán</th>
                  <th>Ngày tạo</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(order => {
                  const st = ORDER_STATUS[order.orderStatus] || ORDER_STATUS.PENDING;
                  const pt = PAY_STATUS[order.paymentStatus] || PAY_STATUS.UNPAID;
                  return (
                    <tr key={order._id}>
                      <td><strong style={{ color:'#2563eb' }}>#{order.orderCode}</strong></td>
                      <td>{order.customerId?.fullName || '—'}</td>
                      <td>{order.shippingPhone}</td>
                      <td><strong>{formatPrice(order.totalAmount)}</strong></td>
                      <td><span className={`badge ${st.cls}`}>{st.label}</span></td>
                      <td><span className={`badge ${pt.cls}`}>{pt.label}</span></td>
                      <td>{PAY_METHOD[order.payment?.paymentMethod] || '—'}</td>
                      <td>{formatDate(order.createdAt)}</td>
                      <td>
                        <div style={{ display:'flex', gap:6 }}>
                          <button className="btn btn-ghost btn-sm" onClick={() => setSelected(order)}>👁️ Xem</button>
                          {order.orderStatus === 'PENDING' && (
                            <button className="btn btn-success btn-sm" onClick={() => handleUpdateStatus(order._id, { orderStatus:'CONFIRMED' })}>✅ Xác nhận</button>
                          )}
                          {order.orderStatus === 'CONFIRMED' && (
                            <button className="btn btn-primary btn-sm" onClick={() => handleUpdateStatus(order._id, { orderStatus:'SHIPPING', shipmentStatus:'SHIPPING' })}>🚚 Giao hàng</button>
                          )}
                          {order.orderStatus === 'SHIPPING' && (
                            <button className="btn btn-success btn-sm" onClick={() => handleUpdateStatus(order._id, { orderStatus:'DELIVERED', paymentStatus:'PAID', shipmentStatus:'DELIVERED' })}>🎉 Đã giao</button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="pagination">
          <button className="page-btn" disabled={page===1} onClick={() => setPage(p=>p-1)}>‹</button>
          {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => i+1).map(p => (
            <button key={p} className={`page-btn ${p===page?'active':''}`} onClick={() => setPage(p)}>{p}</button>
          ))}
          <button className="page-btn" disabled={page===totalPages} onClick={() => setPage(p=>p+1)}>›</button>
        </div>
      )}

      {/* Detail Modal */}
      {selected && (
        <div className="modal-overlay" onClick={() => setSelected(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">📦 Đơn hàng #{selected.orderCode}</div>
              <button className="modal-close" onClick={() => setSelected(null)}>✕</button>
            </div>

            {/* Shipping info */}
            <div style={{ background:'#f9fafb', borderRadius:8, padding:14, marginBottom:16 }}>
              <div style={{ fontWeight:700, marginBottom:8, fontSize:13 }}>📍 Thông tin giao hàng</div>
              <div style={{ fontSize:13, color:'#4b5563', lineHeight:1.8 }}>
                <div><strong>{selected.shippingName}</strong> · {selected.shippingPhone}</div>
                <div>{selected.shippingAddress}</div>
              </div>
            </div>

            {/* Order items */}
            <div style={{ marginBottom:16 }}>
              <div style={{ fontWeight:700, marginBottom:8, fontSize:13 }}>🧸 Sản phẩm</div>
              {selected.items?.map((item, i) => (
                <div key={i} style={{ display:'flex', justifyContent:'space-between', padding:'8px 0', borderBottom:'1px solid #f3f4f6', fontSize:13 }}>
                  <div>
                    <div style={{ fontWeight:600 }}>{item.productNameSnapshot}</div>
                    <div style={{ fontSize:11, color:'#9ca3af' }}>{item.colorSnapshot} / {item.sizeSnapshot} × {item.quantity}</div>
                  </div>
                  <div style={{ fontWeight:700 }}>{formatPrice(item.lineTotal)}</div>
                </div>
              ))}
            </div>

            {/* Totals */}
            <div style={{ background:'#f9fafb', borderRadius:8, padding:14, marginBottom:16 }}>
              {[
                ['Tạm tính', formatPrice(selected.subtotal)],
                ['Phí vận chuyển', selected.shippingFee===0?'Miễn phí':formatPrice(selected.shippingFee)],
                ['Giảm giá', formatPrice(selected.discountAmount||0)],
              ].map(([k,v]) => (
                <div key={k} style={{ display:'flex', justifyContent:'space-between', fontSize:13, color:'#4b5563', marginBottom:6 }}>
                  <span>{k}</span><span>{v}</span>
                </div>
              ))}
              <div style={{ display:'flex', justifyContent:'space-between', fontWeight:800, fontSize:15, marginTop:8, paddingTop:8, borderTop:'1px dashed #e5e7eb' }}>
                <span>Tổng cộng</span><span style={{ color:'#2563eb' }}>{formatPrice(selected.totalAmount)}</span>
              </div>
            </div>

            {/* Status update */}
            <div style={{ marginBottom:0 }}>
              <div style={{ fontWeight:700, marginBottom:8, fontSize:13 }}>⚙️ Cập nhật trạng thái</div>
              <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
                {[
                  { status:'CONFIRMED', label:'✅ Xác nhận', show: selected.orderStatus==='PENDING' },
                  { status:'SHIPPING',  label:'🚚 Giao hàng', show: selected.orderStatus==='CONFIRMED' },
                  { status:'DELIVERED', label:'🎉 Đã giao',  show: selected.orderStatus==='SHIPPING' },
                  { status:'CANCELLED', label:'❌ Hủy đơn',  show: ['PENDING','CONFIRMED'].includes(selected.orderStatus) },
                ].filter(a => a.show).map(a => (
                  <button key={a.status} className={`btn btn-sm ${a.status==='CANCELLED'?'btn-danger':'btn-primary'}`}
                    onClick={() => {
                      const updates = { orderStatus: a.status };
                      if (a.status === 'DELIVERED') { updates.paymentStatus = 'PAID'; updates.shipmentStatus = 'DELIVERED'; }
                      if (a.status === 'SHIPPING')  { updates.shipmentStatus = 'SHIPPING'; }
                      handleUpdateStatus(selected._id, updates);
                    }}>{a.label}</button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
