// ── CategoriesPage ────────────────────────────────────────────
import { useState, useEffect } from 'react';
import { adminApi } from '../services/api';

export function CategoriesPage({ showToast }) {
  const [cats, setCats]       = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm]       = useState({ name:'', imageUrl:'', active:true });
  const [saving, setSaving]   = useState(false);

  const fetch = () => { setLoading(true); adminApi.getCategories().then(setCats).catch(()=>showToast('Lỗi tải danh mục','error')).finally(()=>setLoading(false)); };
  useEffect(()=>{ fetch(); },[]);

  const openCreate = () => { setEditing(null); setForm({name:'',imageUrl:'',active:true}); setShowModal(true); };
  const openEdit   = (c) => { setEditing(c); setForm({name:c.name,imageUrl:c.imageUrl,active:c.active}); setShowModal(true); };

  const handleSave = async () => {
    if (!form.name) { showToast('Nhập tên danh mục','error'); return; }
    setSaving(true);
    try {
      editing ? await adminApi.updateCategory(editing._id, form) : await adminApi.createCategory(form);
      showToast(editing?'Đã cập nhật':'Đã thêm danh mục');
      setShowModal(false); fetch();
    } catch(err) { showToast(err.message,'error'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Xóa danh mục này?')) return;
    try { await adminApi.deleteCategory(id); showToast('Đã xóa'); fetch(); }
    catch(err) { showToast(err.message,'error'); }
  };

  return (
    <div>
      <div className="card" style={{ marginBottom:16 }}>
        <div className="card-body" style={{ padding:16 }}>
          <button className="btn btn-primary" onClick={openCreate}>+ Thêm danh mục</button>
        </div>
      </div>
      <div className="card">
        <div className="card-header"><div className="card-title">📂 Danh mục ({cats.length})</div></div>
        <div className="card-body">
          {loading ? <div className="loading">⏳</div> : (
            <table>
              <thead><tr><th>Icon</th><th>Tên danh mục</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>
              <tbody>
                {cats.map(c=>(
                  <tr key={c._id}>
                    <td style={{ fontSize:24 }}>{c.imageUrl}</td>
                    <td><strong>{c.name}</strong></td>
                    <td><span className={`badge ${c.active?'badge-active':'badge-inactive'}`}>{c.active?'Hiện':'Ẩn'}</span></td>
                    <td>
                      <div style={{ display:'flex', gap:6 }}>
                        <button className="btn btn-ghost btn-sm" onClick={()=>openEdit(c)}>✏️</button>
                        <button className="btn btn-ghost btn-sm" style={{ color:'#dc2626' }} onClick={()=>handleDelete(c._id)}>🗑️</button>
                      </div>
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
              <div className="modal-title">{editing?'✏️ Sửa danh mục':'➕ Thêm danh mục'}</div>
              <button className="modal-close" onClick={()=>setShowModal(false)}>✕</button>
            </div>
            <div className="form-group"><label className="form-label">Tên danh mục *</label><input className="form-input" value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))} /></div>
            <div className="form-group"><label className="form-label">Icon / Emoji</label><input className="form-input" value={form.imageUrl} onChange={e=>setForm(f=>({...f,imageUrl:e.target.value}))} placeholder="🧸" /></div>
            <div className="form-group">
              <label className="form-label">Trạng thái</label>
              <select className="form-select" value={form.active} onChange={e=>setForm(f=>({...f,active:e.target.value==='true'}))}>
                <option value="true">Hiển thị</option><option value="false">Ẩn</option>
              </select>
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

export default CategoriesPage;
