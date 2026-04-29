import { useState, useEffect } from 'react';
import { adminApi, formatDate } from '../services/api';

// ── ReviewsPage ───────────────────────────────────────────────
export function ReviewsPage({ showToast }) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetch = () => { setLoading(true); adminApi.getPendingReviews().then(setReviews).catch(()=>showToast('Lỗi','error')).finally(()=>setLoading(false)); };
  useEffect(()=>{ fetch(); },[]);

  const handleApprove = async (id) => {
    try { await adminApi.approveReview(id); showToast('Đã duyệt đánh giá'); fetch(); }
    catch(err) { showToast(err.message,'error'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Xóa đánh giá này?')) return;
    try { await adminApi.deleteReview(id); showToast('Đã xóa'); fetch(); }
    catch(err) { showToast(err.message,'error'); }
  };

  return (
    <div className="card">
      <div className="card-header">
        <div className="card-title">⭐ Đánh giá chờ duyệt ({reviews.length})</div>
      </div>
      <div className="card-body">
        {loading ? <div className="loading">⏳</div> : reviews.length === 0 ? (
          <div className="empty"><div className="empty-icon">✅</div><div className="empty-text">Không có đánh giá nào chờ duyệt</div></div>
        ) : (
          <table>
            <thead><tr><th>Sản phẩm</th><th>Khách hàng</th><th>Đánh giá</th><th>Nhận xét</th><th>Ngày</th><th>Thao tác</th></tr></thead>
            <tbody>
              {reviews.map(r=>(
                <tr key={r._id}>
                  <td>{r.productId?.name||'—'}</td>
                  <td>{r.customerId?.fullName||'—'}</td>
                  <td>{'⭐'.repeat(r.rating)}</td>
                  <td style={{ maxWidth:250 }}><div style={{ fontSize:12, color:'#4b5563', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{r.comment}</div></td>
                  <td>{formatDate(r.createdAt)}</td>
                  <td>
                    <div style={{ display:'flex', gap:6 }}>
                      <button className="btn btn-success btn-sm" onClick={()=>handleApprove(r._id)}>✅ Duyệt</button>
                      <button className="btn btn-ghost btn-sm" style={{ color:'#dc2626' }} onClick={()=>handleDelete(r._id)}>🗑️</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default ReviewsPage;
