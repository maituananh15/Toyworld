import { useState } from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { orderApi, formatPrice } from '../services/api';
import './CheckoutPage.css';

const STEPS = ['Thông tin giao hàng', 'Thanh toán', 'Xác nhận'];

export default function CheckoutPage({ navigate }) {
  const { cart, subtotal, clearCart, getEmoji } = useCart();
  const { user } = useAuth();
  const [step, setStep]     = useState(0);
  const [form, setForm]     = useState({ shippingName: user?.fullName || '', shippingPhone: user?.phone || '', shippingEmail: user?.email || '', shippingAddress: '', city: 'Hà Nội', note: '' });
  const [payMethod, setPayMethod] = useState('COD');
  const [errors, setErrors] = useState({});
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [createdOrder, setCreatedOrder] = useState(null);
  const [submitting, setSubmitting]     = useState(false);

  const shippingFee    = subtotal >= 300000 ? 0 : 30000;
  const discountAmount = 0;
  const totalAmount    = subtotal + shippingFee - discountAmount;

  const validate = () => {
    const e = {};
    if (!form.shippingName.trim())    e.shippingName    = 'Vui lòng nhập họ tên';
    if (!form.shippingPhone.trim())   e.shippingPhone   = 'Vui lòng nhập số điện thoại';
    else if (!/^0\d{9}$/.test(form.shippingPhone)) e.shippingPhone = 'Số điện thoại không hợp lệ';
    if (!form.shippingEmail.trim())   e.shippingEmail   = 'Vui lòng nhập email';
    if (!form.shippingAddress.trim()) e.shippingAddress = 'Vui lòng nhập địa chỉ';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleNext = () => { if (step === 0 && !validate()) return; setStep(s => s + 1); };

  const handlePlaceOrder = async () => {
    setSubmitting(true);
    try {
      // Gửi lên backend — OrderItems dùng snapshot từ CartItems
      const orderItems = cart.map(item => ({
        variantId:   item.variantId,
        productName: item.productName,
        color:       item.color,
        size:        item.size,
        unitPrice:   item.unitPrice,
        quantity:    item.quantity,
        imageUrl:    item.imageUrl || '',
      }));

      const data = await orderApi.create({
        shippingName:    form.shippingName,
        shippingAddress: `${form.shippingAddress}, ${form.city}`,
        shippingPhone:   form.shippingPhone,
        paymentMethod:   payMethod,
        items:           orderItems,
      });

      setCreatedOrder(data.order);
      setOrderSuccess(true);
      clearCart();
    } catch (err) {
      alert('Đặt hàng thất bại: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const update = (f, v) => setForm(prev => ({ ...prev, [f]: v }));

  if (orderSuccess && createdOrder) {
    return (
      <div className="checkout-page">
        <div className="checkout-inner">
          <div className="order-success">
            <div className="success-icon">🎉</div>
            <h2>Đặt hàng thành công!</h2>
            <p>Cảm ơn bạn đã mua hàng tại ToyWorld.</p>
            <div className="order-id">Mã đơn hàng: <strong>{createdOrder.orderCode}</strong></div>
            <div style={{ display:'flex', gap:8, justifyContent:'center', flexWrap:'wrap', margin:'12px 0' }}>
              <span style={{ background:'#fff4e0', color:'#c96a00', borderRadius:20, padding:'5px 14px', fontSize:12, fontWeight:700 }}>⏳ Chờ xác nhận</span>
              <span style={{ background:'#ffe8f0', color:'var(--danger)', borderRadius:20, padding:'5px 14px', fontSize:12, fontWeight:700 }}>💳 Chưa thanh toán</span>
              <span style={{ background:'#e8f0ff', color:'#3a5bc7', borderRadius:20, padding:'5px 14px', fontSize:12, fontWeight:700 }}>📦 Chưa giao</span>
            </div>
            <p className="order-note">Chúng tôi sẽ gửi xác nhận đến <strong>{form.shippingEmail}</strong></p>
            <div className="success-actions">
              <button className="btn btn-primary btn-lg" onClick={() => navigate('orders')}>Xem đơn hàng</button>
              <button className="btn btn-outline btn-lg" onClick={() => navigate('home')}>Về trang chủ</button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) return (
    <div className="checkout-page"><div className="checkout-inner"><div className="empty-state">
      <div className="emoji">🛒</div><h3>Giỏ hàng trống</h3>
      <button className="btn btn-primary btn-lg" onClick={() => navigate('products')}>Xem sản phẩm</button>
    </div></div></div>
  );

  return (
    <div className="checkout-page">
      <div className="checkout-inner">
        <h1 className="checkout-title">💳 Thanh toán</h1>
        <div className="checkout-steps">
          {STEPS.map((s, i) => (
            <div key={i} className={`step ${i === step ? 'active' : ''} ${i < step ? 'done' : ''}`}>
              <div className="step-num">{i < step ? '✓' : i + 1}</div>
              <div className="step-label">{s}</div>
              {i < STEPS.length - 1 && <div className="step-line" />}
            </div>
          ))}
        </div>

        <div className="checkout-layout">
          <div className="checkout-form-panel">
            {step === 0 && (
              <div className="checkout-section">
                <h3>📍 Thông tin giao hàng</h3>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Họ và tên *</label>
                    <input className={`form-input ${errors.shippingName ? 'error' : ''}`} placeholder="Nguyễn Văn A" value={form.shippingName} onChange={e => update('shippingName', e.target.value)} />
                    {errors.shippingName && <div className="form-error">⚠️ {errors.shippingName}</div>}
                  </div>
                  <div className="form-group">
                    <label className="form-label">Số điện thoại *</label>
                    <input className={`form-input ${errors.shippingPhone ? 'error' : ''}`} placeholder="0901234567" value={form.shippingPhone} onChange={e => update('shippingPhone', e.target.value)} />
                    {errors.shippingPhone && <div className="form-error">⚠️ {errors.shippingPhone}</div>}
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Email *</label>
                  <input className={`form-input ${errors.shippingEmail ? 'error' : ''}`} placeholder="email@example.com" value={form.shippingEmail} onChange={e => update('shippingEmail', e.target.value)} />
                  {errors.shippingEmail && <div className="form-error">⚠️ {errors.shippingEmail}</div>}
                </div>
                <div className="form-group">
                  <label className="form-label">Địa chỉ nhận hàng *</label>
                  <input className={`form-input ${errors.shippingAddress ? 'error' : ''}`} placeholder="Số nhà, tên đường, phường/xã" value={form.shippingAddress} onChange={e => update('shippingAddress', e.target.value)} />
                  {errors.shippingAddress && <div className="form-error">⚠️ {errors.shippingAddress}</div>}
                </div>
                <div className="form-group">
                  <label className="form-label">Tỉnh / Thành phố</label>
                  <select className="form-select" value={form.city} onChange={e => update('city', e.target.value)}>
                    {['Hà Nội','TP. Hồ Chí Minh','Đà Nẵng','Hải Phòng','Cần Thơ','Bình Dương','Đồng Nai'].map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Ghi chú</label>
                  <textarea className="form-input" rows={2} placeholder="Ghi chú cho người giao..." value={form.note} onChange={e => update('note', e.target.value)} style={{ resize:'none' }} />
                </div>
              </div>
            )}

            {step === 1 && (
              <div className="checkout-section">
                <h3>💳 Phương thức thanh toán</h3>
                <div className="pay-methods">
                  {[
                    { key:'COD',     icon:'💵', label:'Thanh toán khi nhận hàng (COD)', desc:'Trả tiền mặt khi nhận được hàng' },
                    { key:'BANKING', icon:'🏦', label:'Chuyển khoản ngân hàng',          desc:'Chuyển khoản trước khi giao hàng' },
                    { key:'MOMO',    icon:'💜', label:'Ví MoMo',                          desc:'Thanh toán qua ứng dụng MoMo' },
                    { key:'VNPAY',   icon:'💳', label:'VNPAY QR',                         desc:'Quét mã QR qua ứng dụng ngân hàng' },
                  ].map(m => (
                    <label key={m.key} className={`pay-method ${payMethod === m.key ? 'selected' : ''}`}>
                      <input type="radio" name="pay" value={m.key} checked={payMethod === m.key} onChange={() => setPayMethod(m.key)} />
                      <span className="pm-icon">{m.icon}</span>
                      <div><div className="pm-label">{m.label}</div><div className="pm-desc">{m.desc}</div></div>
                    </label>
                  ))}
                </div>
                {payMethod === 'BANKING' && (
                  <div className="bank-info">
                    <div className="bank-row"><span>Ngân hàng:</span><strong>Vietcombank</strong></div>
                    <div className="bank-row"><span>Số TK:</span><strong>1234567890</strong></div>
                    <div className="bank-row"><span>Chủ TK:</span><strong>CONG TY TOYWORLD</strong></div>
                    <div className="bank-row"><span>Nội dung:</span><strong>THANHTOAN {form.shippingPhone}</strong></div>
                  </div>
                )}
              </div>
            )}

            {step === 2 && (
              <div className="checkout-section">
                <h3>✅ Xác nhận đơn hàng</h3>
                <div className="confirm-info">
                  <div className="confirm-block">
                    <h4>📍 Thông tin giao hàng</h4>
                    <p><strong>{form.shippingName}</strong> · {form.shippingPhone}</p>
                    <p>{form.shippingAddress}, {form.city}</p>
                    <p>{form.shippingEmail}</p>
                  </div>
                  <div className="confirm-block">
                    <h4>💳 Thanh toán: {payMethod}</h4>
                  </div>
                  <div className="confirm-block">
                    <h4>🧸 Sản phẩm ({cart.length})</h4>
                    {cart.map(item => (
                      <div key={item.variantId} className="confirm-item">
                        <span>{getEmoji?.(item) || item.imageUrl || '🧸'} {item.productName} ({item.color}/{item.size}) ×{item.quantity}</span>
                        <span>{formatPrice(item.unitPrice * item.quantity)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            <div className="checkout-nav">
              {step > 0 && <button className="btn btn-light btn-lg" onClick={() => setStep(s => s - 1)}>← Quay lại</button>}
              {step < 2
                ? <button className="btn btn-primary btn-lg" onClick={handleNext}>Tiếp theo →</button>
                : <button className="btn btn-primary btn-lg" onClick={handlePlaceOrder} disabled={submitting}>{submitting ? 'Đang đặt...' : '🎉 Đặt hàng ngay'}</button>
              }
            </div>
          </div>

          <div className="checkout-summary">
            <h3 className="summary-title">📦 Đơn hàng ({cart.length})</h3>
            <div className="co-items">
              {cart.map(item => (
                <div key={item.variantId} className="co-item">
                  <div className="co-img">{getEmoji?.(item) || item.imageUrl || '🧸'}</div>
                  <div className="co-name">{item.productName}<div style={{ fontSize:10, color:'var(--secondary-dark)', fontWeight:700 }}>{item.color}/{item.size}</div><span className="co-qty">×{item.quantity}</span></div>
                  <div className="co-price">{formatPrice(item.unitPrice * item.quantity)}</div>
                </div>
              ))}
            </div>
            <div className="co-totals">
              <div className="co-row"><span>Tạm tính</span><span>{formatPrice(subtotal)}</span></div>
              <div className="co-row"><span>Vận chuyển</span><span className={shippingFee === 0 ? 'free-ship' : ''}>{shippingFee === 0 ? 'Miễn phí' : formatPrice(shippingFee)}</span></div>
              <div className="co-total"><span>Tổng</span><span className="total-amount">{formatPrice(totalAmount)}</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
