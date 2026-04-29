import { useState, useEffect } from 'react';
import { adminApi, formatDate } from '../services/api';

const STATUS_MAP = { ACTIVE:'badge-active', INACTIVE:'badge-inactive', BANNED:'badge-cancelled' };

export default function UsersPage({ showToast }) {
  const [users, setUsers]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch]   = useState('');

  const fetch = () => { setLoading(true); adminApi.getUsers().then(setUsers).catch(()=>showToast('Lỗi','error')).finally(()=>setLoading(false)); };
  useEffect(()=>{ fetch(); },[]);

  const handleStatus = async (id, status) => {
    try { await adminApi.updateUserStatus(id, status); showToast('Đã cập nhật'); fetch(); }
    catch(err) { showToast(err.message,'error'); }
  };

  const filtered = users.filter(u =>
    !search ||
    u.fullName?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase()) ||
    u.phone?.includes(search)
  );

  return (
    <div>
      <div className="card" style={{ marginBottom:16 }}>
        <div className="card-body" style={{ padding:16 }}>
          <input className="search-input" placeholder="🔍 Tìm tên, email, SĐT..." value={search} onChange={e=>setSearch(e.target.value)} />
        </div>
      </div>
      <div className="card">
        <div className="card-header"><div className="card-title">👥 Người dùng ({filtered.length})</div></div>
        <div className="card-body">
          {loading ? <div className="loading">⏳</div> : (
            <table>
              <thead><tr><th>Họ tên</th><th>Email</th><th>Điện thoại</th><th>Vai trò</th><th>Trạng thái</th><th>Ngày đăng ký</th><th>Thao tác</th></tr></thead>
              <tbody>
                {filtered.map(u=>(
                  <tr key={u._id}>
                    <td><strong>{u.fullName}</strong><div style={{ fontSize:11, color:'#9ca3af' }}>@{u.userName}</div></td>
                    <td>{u.email}</td>
                    <td>{u.phone}</td>
                    <td><span className="badge badge-confirmed">{u.role}</span></td>
                    <td><span className={`badge ${STATUS_MAP[u.status]||'badge-inactive'}`}>{u.status}</span></td>
                    <td>{formatDate(u.createdAt)}</td>
                    <td>
                      {u.role !== 'ADMIN' && (
                        <select className="filter-select" style={{ padding:'4px 8px', fontSize:12 }}
                          value={u.status}
                          onChange={e=>handleStatus(u._id, e.target.value)}>
                          <option value="ACTIVE">ACTIVE</option>
                          <option value="INACTIVE">INACTIVE</option>
                          <option value="BANNED">BANNED</option>
                        </select>
                      )}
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
