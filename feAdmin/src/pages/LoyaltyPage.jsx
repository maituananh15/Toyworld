import { useState, useEffect } from 'react';
import { adminApi, formatPrice } from '../services/api';

export default function LoyaltyPage({ showToast }) {
  const [accounts, setAccounts] = useState([]);
  const [policy, setPolicy]     = useState(null);
  const [loading, setLoading]   = useState(true);
  const [policyForm, setPolicyForm] = useState({ amountPerPoint:10000, pointValue:100, enabled:true });
  const [savingPolicy, setSavingPolicy] = useState(false);

  useEffect(() => {
    Promise.all([adminApi.getLoyaltyAccounts(), adminApi.getLoyaltyPolicy()])
      .then(([acc, pol]) => {
        setAccounts(acc || []);
        setPolicy(pol);
        if (pol) setPolicyForm({ amountPerPoint: pol.amountPerPoint, pointValue: pol.pointValue, enabled: pol.enabled });
      })
      .catch(() => showToast('Lỗi tải dữ liệu', 'error'))
      .finally(() => setLoading(false));
  }, []);

  const handleSavePolicy = async () => {
    setSavingPolicy(true);
    try {
      const updated = await adminApi.updateLoyaltyPolicy(policyForm);
      setPolicy(updated);
      showToast('Đã cập nhật chính sách điểm thưởng');
    } catch(err) { showToast(err.message, 'error'); }
    finally { setSavingPolicy(false); }
  };

  return (
    <div>
      {/* Policy settings */}
      <div className="card" style={{ marginBottom:24 }}>
        <div className="card-header"><div className="card-title">⚙️ Chính sách điểm thưởng (LoyaltyPolicies)</div></div>
        <div className="card-body" style={{ padding:20 }}>
          {loading ? <div className="loading">⏳</div> : (
            <div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">amountPerPoint — Tiền / điểm (VNĐ)</label>
                  <input className="form-input" type="number"
                    value={policyForm.amountPerPoint}
                    onChange={e=>setPolicyForm(p=>({...p,amountPerPoint:Number(e.target.value)}))}
                  />
                  <div style={{ fontSize:11, color:'#9ca3af', marginTop:4 }}>Ví dụ: 10000 → cứ 10.000đ mua hàng = 1 điểm</div>
                </div>
                <div className="form-group">
                  <label className="form-label">pointValue — Điểm cần để đổi giảm 10.000đ</label>
                  <input className="form-input" type="number"
                    value={policyForm.pointValue}
                    onChange={e=>setPolicyForm(p=>({...p,pointValue:Number(e.target.value)}))}
                  />
                  <div style={{ fontSize:11, color:'#9ca3af', marginTop:4 }}>Ví dụ: 100 → 100 điểm = giảm 10.000đ</div>
                </div>
              </div>
              <div className="form-group" style={{ maxWidth:200 }}>
                <label className="form-label">Kích hoạt chương trình</label>
                <select className="form-select"
                  value={policyForm.enabled}
                  onChange={e=>setPolicyForm(p=>({...p,enabled:e.target.value==='true'}))}>
                  <option value="true">Đang hoạt động</option>
                  <option value="false">Tạm dừng</option>
                </select>
              </div>
              <button className="btn btn-primary" onClick={handleSavePolicy} disabled={savingPolicy}>
                {savingPolicy?'Đang lưu...':'💾 Lưu chính sách'}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Accounts list */}
      <div className="card">
        <div className="card-header"><div className="card-title">🎁 Tài khoản điểm thưởng ({accounts.length})</div></div>
        <div className="card-body">
          {loading ? <div className="loading">⏳</div> : (
            <table>
              <thead>
                <tr>
                  <th>Khách hàng</th>
                  <th>Email</th>
                  <th>Điểm hiện tại</th>
                  <th>Tổng đã tích</th>
                  <th>Tổng đã dùng</th>
                  <th>Quy đổi hiện tại</th>
                </tr>
              </thead>
              <tbody>
                {accounts.map(acc=>(
                  <tr key={acc._id}>
                    <td><strong>{acc.userId?.fullName||'—'}</strong></td>
                    <td style={{ fontSize:12, color:'#9ca3af' }}>{acc.userId?.email||'—'}</td>
                    <td><strong style={{ color:'#2563eb' }}>{(acc.currentPoints||0).toLocaleString()} điểm</strong></td>
                    <td style={{ color:'#16a34a' }}>+{(acc.lifetimeEarnedPoints||0).toLocaleString()}</td>
                    <td style={{ color:'#dc2626' }}>-{(acc.lifetimeSpentPoints||0).toLocaleString()}</td>
                    <td style={{ fontSize:12 }}>
                      {policy ? formatPrice((acc.currentPoints||0) / policy.pointValue * 10000) : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
