import { useState, useEffect } from 'react';
import { adminApi, formatPrice, formatDate } from '../services/api';

const EMPTY = { codeVoucher:'', typeVoucherId:'', fromDate:'', toDate:'', quantity:100 };

export default function VouchersPage({ showToast }) {
  const [vouchers, setVouchers]   = useState([]);
  const [loading, setLoading]     = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm]           = useState(EMPTY);
  const [saving, setSaving]       = useState(false);

  const fetch = () => { setLoading(true); adminApi.getVouchers().then(setVouchers).catch(()=>showToast('Lỗi','error')).finally(()=>setLoading(false)); };
  useEffect(()=>{ fetch(); },[]);

  const handleSave = async () => {
    if (!form.codeVoucher) { showToast('Nhập mã voucher','error'); return; }
    setSaving(true);
    try { await adminApi.createVoucher(form); showToast('Đã tạo voucher'); setShowModal(false); fetch(); }
    catch(err) { showToast(err.message,'error'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Xóa voucher này?')) return;
    try { await adminApi.deleteVoucher(id); showToast('Đã xóa'); fetch(); }
    catch(err) { showToast(err.message,'error'); }
  };

  const upd = (f,v) => setForm(p=>({...p,[f]:v}));

  const isValid = (v) => {
    const now = new Date();
    if (v.fromDate && new Date(v.fromDate) > now) return false;
    if (v.toDate   && new Date(v.toDate)   < now) return false;
    if (v.quantity <= 0) return false;
    return true;
  };

  return (
    <div>
      <div className="card" style={{ marginBottom:16 }}>
        <div className="card-body" style={{ padding:16 }}>
          <button className="btn btn-primary" onClick={()=>{ setForm(EMPTY); setShowModal(true); }}>+ Tạo Voucher</button>
        </div>
      </div>

      <div className="card">
        <div className="card-header"><div className="card-title">🏷️ Voucher ({vouchers.length})</div></div>
        <div className="card-body">
          {loading ? <div className="loading">⏳</div> : (
            <table>
              <thead><tr><th>Mã Voucher</th><th>Loại</th><th>Giá trị</th><th>Số lượng</th><th>Từ ngày</th><th>Đến ngày</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>
              <tbody>
                {vouchers.map(v=>(
                  <tr key={v._id}>
                    <td><strong style={{ fontFamily:'monospace', letterSpacing:1 }}>{v.codeVoucher}</strong></td>
                    <td>{v.typeVoucherId?.typeVoucher==='PERCENT'?'Phần trăm':'Số tiền cố định'}</td>
                    <td>
                      {v.typeVoucherId?.typeVoucher==='PERCENT'
                        ? `${v.typeVoucherId.value}% (tối đa ${formatPrice(v.typeVoucherId.maxValue||0)})`
                        : formatPrice(v.typeVoucherId?.value||0)}
                    </td>
                    <td>{v.quantity}</td>
                    <td>{formatDate(v.fromDate)}</td>
                    <td>{formatDate(v.toDate)}</td>
                    <td><span className={`badge ${isValid(v)?'badge-active':'badge-inactive'}`}>{isValid(v)?'Còn hiệu lực':'Hết hiệu lực'}</span></td>
                    <td>
                      <button className="btn btn-ghost btn-sm" style={{ color:'#dc2626' }} onClick={()=>handleDelete(v._id)}>🗑️</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={()=>setShowModal(false)}>
          <div className="modal" onClick={e=>e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">➕ Tạo Voucher</div>
              <button className="modal-close" onClick={()=>setShowModal(false)}>✕</button>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Mã Voucher *</label>
                <input className="form-input" placeholder="SALE50K" style={{ textTransform:'uppercase' }} value={form.codeVoucher} onChange={e=>upd('codeVoucher',e.target.value.toUpperCase())} />
              </div>
              <div className="form-group">
                <label className="form-label">Số lượng</label>
                <input className="form-input" type="number" value={form.quantity} onChange={e=>upd('quantity',e.target.value)} />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Từ ngày</label>
                <input className="form-input" type="date" value={form.fromDate} onChange={e=>upd('fromDate',e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Đến ngày</label>
                <input className="form-input" type="date" value={form.toDate} onChange={e=>upd('toDate',e.target.value)} />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={()=>setShowModal(false)}>Hủy</button>
              <button className="btn btn-primary" onClick={handleSave} disabled={saving}>{saving?'Đang lưu...':'💾 Lưu'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
