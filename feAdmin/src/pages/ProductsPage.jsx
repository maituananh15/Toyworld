import { useState, useEffect, useCallback } from 'react';
import { adminApi, formatPrice } from '../services/api';

const EMPTY_PRODUCT = {
  name:'', description:'', brand:'', material:'', basePrice:'', status:'ACTIVE', categoryId:'', supplierId:'',
  images:[{ imageUrl:'🧸', thumbnail:true }],
  variants:[{ color:'', size:'', priceOverride:'', stockQuantity:0, active:true }],
};

export default function ProductsPage({ showToast }) {
  const [products, setProducts]     = useState([]);
  const [categories, setCategories] = useState([]);
  const [suppliers, setSuppliers]   = useState([]);
  const [loading, setLoading]       = useState(true);
  const [search, setSearch]         = useState('');
  const [catFilter, setCatFilter]   = useState('');
  const [showModal, setShowModal]   = useState(false);
  const [editing, setEditing]       = useState(null);
  const [form, setForm]             = useState(EMPTY_PRODUCT);
  const [saving, setSaving]         = useState(false);
  const [page, setPage]             = useState(1);
  const [total, setTotal]           = useState(0);
  const LIMIT = 15;

  const fetchAll = useCallback(() => {
    setLoading(true);
    const p = { page, limit: LIMIT };
    if (search)    p.search   = search;
    if (catFilter) p.category = catFilter;
    adminApi.getProducts(p)
      .then(d => { setProducts(d.products||[]); setTotal(d.total||0); })
      .catch(() => showToast('Lỗi tải sản phẩm','error'))
      .finally(() => setLoading(false));
  }, [page, search, catFilter]);

  useEffect(() => { fetchAll(); }, [fetchAll]);
  useEffect(() => {
    adminApi.getCategories().then(setCategories).catch(()=>{});
    adminApi.getSuppliers().then(setSuppliers).catch(()=>{});
  }, []);

  const openCreate = () => { setEditing(null); setForm(EMPTY_PRODUCT); setShowModal(true); };
  const openEdit   = (p)  => { setEditing(p); setForm({ ...p, categoryId: p.categoryId?._id||p.categoryId, supplierId: p.supplierId?._id||p.supplierId }); setShowModal(true); };

  const handleSave = async () => {
    if (!form.name || !form.basePrice) { showToast('Nhập tên và giá sản phẩm','error'); return; }
    setSaving(true);
    try {
      if (editing) {
        await adminApi.updateProduct(editing._id, form);
        showToast('Đã cập nhật sản phẩm');
      } else {
        await adminApi.createProduct(form);
        showToast('Đã thêm sản phẩm mới');
      }
      setShowModal(false); fetchAll();
    } catch (err) { showToast(err.message,'error'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Xóa sản phẩm này?')) return;
    try { await adminApi.deleteProduct(id); showToast('Đã xóa sản phẩm'); fetchAll(); }
    catch (err) { showToast(err.message,'error'); }
  };

  // Variant helpers
  const addVariant    = () => setForm(f => ({ ...f, variants:[...f.variants,{color:'',size:'',priceOverride:'',stockQuantity:0,active:true}] }));
  const removeVariant = (i) => setForm(f => ({ ...f, variants: f.variants.filter((_,idx)=>idx!==i) }));
  const updateVariant = (i, field, val) => setForm(f => ({ ...f, variants: f.variants.map((v,idx) => idx===i?{...v,[field]:val}:v) }));

  const totalPages = Math.ceil(total / LIMIT);

  return (
    <div>
      {/* Toolbar */}
      <div className="card" style={{ marginBottom:16 }}>
        <div className="card-body" style={{ padding:16 }}>
          <div className="filters">
            <input className="search-input" placeholder="🔍 Tìm tên, thương hiệu..." value={search} onChange={e=>setSearch(e.target.value)} />
            <select className="filter-select" value={catFilter} onChange={e=>{setCatFilter(e.target.value);setPage(1);}}>
              <option value="">Tất cả danh mục</option>
              {categories.map(c=><option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
            <button className="btn btn-primary" onClick={openCreate}>+ Thêm sản phẩm</button>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="card">
        <div className="card-header">
          <div className="card-title">🧸 Sản phẩm ({total})</div>
        </div>
        <div className="card-body">
          {loading ? <div className="loading">⏳ Đang tải...</div> : (
            <table>
              <thead>
                <tr>
                  <th>Ảnh</th><th>Tên sản phẩm</th><th>Thương hiệu</th><th>Danh mục</th>
                  <th>Giá gốc</th><th>Variants</th><th>Đã bán</th><th>Trạng thái</th><th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {products.map(p => (
                  <tr key={p._id}>
                    <td style={{ fontSize:24 }}>{p.images?.[0]?.imageUrl||'🧸'}</td>
                    <td><div style={{ fontWeight:600, maxWidth:200 }}>{p.name}</div></td>
                    <td>{p.brand}</td>
                    <td>{p.categoryId?.name||'—'}</td>
                    <td>{formatPrice(p.basePrice)}</td>
                    <td>
                      {(p.variants||[]).map((v,i)=>(
                        <div key={i} style={{ fontSize:11, color:'#4b5563' }}>{v.color}/{v.size} — {formatPrice(v.priceOverride)} (còn {v.stockQuantity})</div>
                      ))}
                    </td>
                    <td>{p.sold}</td>
                    <td><span className={`badge ${p.status==='ACTIVE'?'badge-active':'badge-inactive'}`}>{p.status==='ACTIVE'?'Đang bán':'Ẩn'}</span></td>
                    <td>
                      <div style={{ display:'flex', gap:6 }}>
                        <button className="btn btn-ghost btn-sm" onClick={()=>openEdit(p)}>✏️</button>
                        <button className="btn btn-ghost btn-sm" style={{ color:'#dc2626' }} onClick={()=>handleDelete(p._id)}>🗑️</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {totalPages > 1 && (
        <div className="pagination">
          <button className="page-btn" disabled={page===1} onClick={()=>setPage(p=>p-1)}>‹</button>
          {Array.from({length:Math.min(totalPages,7)},(_,i)=>i+1).map(p=>(
            <button key={p} className={`page-btn ${p===page?'active':''}`} onClick={()=>setPage(p)}>{p}</button>
          ))}
          <button className="page-btn" disabled={page===totalPages} onClick={()=>setPage(p=>p+1)}>›</button>
        </div>
      )}

      {/* Modal thêm/sửa */}
      {showModal && (
        <div className="modal-overlay" onClick={()=>setShowModal(false)}>
          <div className="modal" style={{ maxWidth:680 }} onClick={e=>e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">{editing?'✏️ Sửa sản phẩm':'➕ Thêm sản phẩm'}</div>
              <button className="modal-close" onClick={()=>setShowModal(false)}>✕</button>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Tên sản phẩm *</label>
                <input className="form-input" value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))} />
              </div>
              <div className="form-group">
                <label className="form-label">Thương hiệu</label>
                <input className="form-input" value={form.brand} onChange={e=>setForm(f=>({...f,brand:e.target.value}))} />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Danh mục</label>
                <select className="form-select" value={form.categoryId} onChange={e=>setForm(f=>({...f,categoryId:e.target.value}))}>
                  <option value="">-- Chọn danh mục --</option>
                  {categories.map(c=><option key={c._id} value={c._id}>{c.name}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Nhà cung cấp</label>
                <select className="form-select" value={form.supplierId} onChange={e=>setForm(f=>({...f,supplierId:e.target.value}))}>
                  <option value="">-- Chọn NCC --</option>
                  {suppliers.map(s=><option key={s._id} value={s._id}>{s.name}</option>)}
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Giá gốc (basePrice) *</label>
                <input className="form-input" type="number" value={form.basePrice} onChange={e=>setForm(f=>({...f,basePrice:e.target.value}))} />
              </div>
              <div className="form-group">
                <label className="form-label">Chất liệu</label>
                <input className="form-input" value={form.material} onChange={e=>setForm(f=>({...f,material:e.target.value}))} />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Mô tả</label>
              <textarea className="form-input" rows={3} value={form.description} onChange={e=>setForm(f=>({...f,description:e.target.value}))} style={{ resize:'none' }} />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Icon/Emoji ảnh</label>
                <input className="form-input" value={form.images?.[0]?.imageUrl||''} onChange={e=>setForm(f=>({...f,images:[{imageUrl:e.target.value,thumbnail:true}]}))} placeholder="🧸" />
              </div>
              <div className="form-group">
                <label className="form-label">Trạng thái</label>
                <select className="form-select" value={form.status} onChange={e=>setForm(f=>({...f,status:e.target.value}))}>
                  <option value="ACTIVE">Đang bán</option>
                  <option value="INACTIVE">Ẩn</option>
                </select>
              </div>
            </div>

            {/* Variants */}
            <div style={{ marginBottom:16 }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:8 }}>
                <label className="form-label" style={{ margin:0 }}>Phân loại sản phẩm (Variants)</label>
                <button className="btn btn-outline btn-sm" onClick={addVariant}>+ Thêm phân loại</button>
              </div>
              {form.variants.map((v, i) => (
                <div key={i} style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr 80px 30px', gap:8, marginBottom:8, alignItems:'center' }}>
                  <input className="form-input" placeholder="Màu sắc" value={v.color} onChange={e=>updateVariant(i,'color',e.target.value)} />
                  <input className="form-input" placeholder="Kích thước" value={v.size} onChange={e=>updateVariant(i,'size',e.target.value)} />
                  <input className="form-input" type="number" placeholder="Giá bán" value={v.priceOverride} onChange={e=>updateVariant(i,'priceOverride',e.target.value)} />
                  <input className="form-input" type="number" placeholder="Tồn kho" value={v.stockQuantity} onChange={e=>updateVariant(i,'stockQuantity',e.target.value)} />
                  <button style={{ background:'none', border:'none', color:'#dc2626', fontSize:16, cursor:'pointer' }} onClick={()=>removeVariant(i)}>✕</button>
                </div>
              ))}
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
