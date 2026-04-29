import { useState, useEffect, useCallback } from 'react';
import { productApi, categoryApi, formatPrice } from '../services/api';
import ProductCard from '../components/ProductCard';
import { useCart } from '../context/CartContext';
import './ProductListPage.css';

function ProductListItem({ product, navigate, onAddToCart }) {
  const { addToCart } = useCart();
  const minPrice = Math.min(...(product.variants || []).map(v => v.priceOverride));
  const hasDiscount = product.basePrice > minPrice;
  const discountPct = hasDiscount ? Math.round((1 - minPrice / product.basePrice) * 100) : null;
  const firstVariant = (product.variants || []).find(v => v.active && v.stockQuantity > 0);

  return (
    <div className="product-list-item" onClick={() => navigate('product-detail', product)}>
      <div className="pli-img">{product.images?.[0]?.imageUrl || '🧸'}</div>
      <div className="pli-body">
        <div className="pli-brand">{product.brand}</div>
        <h3 className="pli-name">{product.name}</h3>
        <p className="pli-desc">{product.description?.substring(0, 120)}...</p>
        <div className="pli-meta">
          <div className="product-stars">
            {[1,2,3,4,5].map(i => <span key={i} className={`star ${i <= Math.round(product.rating) ? '' : 'empty'}`}>★</span>)}
            <span className="review-count">({product.reviewCount})</span>
          </div>
          <span className="sold-label">Đã bán {product.sold}</span>
        </div>
      </div>
      <div className="pli-right">
        <div className="price-current">{formatPrice(minPrice)}</div>
        {hasDiscount && <div className="price-original">{formatPrice(product.basePrice)}</div>}
        {discountPct && <div className="pli-discount">-{discountPct}%</div>}
        <button className="btn btn-secondary btn-sm" onClick={e => {
          e.stopPropagation();
          if (firstVariant) { addToCart(product, firstVariant); onAddToCart?.(product.name); }
        }}>🛒 Thêm vào giỏ</button>
      </div>
    </div>
  );
}

export default function ProductListPage({ navigate }) {
  const [products, setProducts]         = useState([]);
  const [categories, setCategories]     = useState([]);
  const [loading, setLoading]           = useState(true);
  const [search, setSearch]             = useState('');
  const [selectedCatId, setSelectedCatId] = useState('all');
  const [priceMin, setPriceMin]         = useState('');
  const [priceMax, setPriceMax]         = useState('');
  const [sortBy, setSortBy]             = useState('default');
  const [toast, setToast]               = useState(null);
  const [viewMode, setViewMode]         = useState('grid');

  const showToast = (name) => { setToast(name); setTimeout(() => setToast(null), 2500); };

  useEffect(() => {
    categoryApi.getAll().then(setCategories).catch(() => {});
  }, []);

  const fetchProducts = useCallback(() => {
    setLoading(true);
    const params = {};
    if (search)           params.search   = search;
    if (selectedCatId !== 'all') params.category = selectedCatId;
    if (priceMin)         params.minPrice = priceMin * 1000;
    if (priceMax)         params.maxPrice = priceMax * 1000;
    if (sortBy !== 'default') params.sort = sortBy;

    productApi.getAll(params)
      .then(data => setProducts(data.products || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [search, selectedCatId, priceMin, priceMax, sortBy]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const handleClear = () => { setSearch(''); setSelectedCatId('all'); setPriceMin(''); setPriceMax(''); setSortBy('default'); };

  return (
    <div className="product-list-page">
      {toast && <div className="toast-container"><div className="toast success">✅ {toast} đã thêm vào giỏ!</div></div>}
      <div className="plp-inner">
        <aside className="plp-sidebar">
          <div className="sidebar-header">
            <h3>🔍 Bộ lọc</h3>
            <button className="clear-btn" onClick={handleClear}>Xóa tất cả</button>
          </div>
          <div className="filter-group">
            <label className="filter-label">Tìm kiếm</label>
            <input className="form-input" placeholder="Tên sản phẩm, thương hiệu..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <div className="filter-group">
            <label className="filter-label">Danh mục</label>
            <div className="filter-list">
              <button className={`filter-cat-btn ${selectedCatId === 'all' ? 'active' : ''}`} onClick={() => setSelectedCatId('all')}>
                🏷️ Tất cả
              </button>
              {categories.map(cat => (
                <button key={cat._id} className={`filter-cat-btn ${selectedCatId === cat._id ? 'active' : ''}`} onClick={() => setSelectedCatId(cat._id)}>
                  {cat.imageUrl} {cat.name}
                </button>
              ))}
            </div>
          </div>
          <div className="filter-group">
            <label className="filter-label">Khoảng giá (nghìn đồng)</label>
            <div className="price-inputs">
              <input className="form-input" type="number" placeholder="Từ" value={priceMin} onChange={e => setPriceMin(e.target.value)} />
              <span className="price-sep">—</span>
              <input className="form-input" type="number" placeholder="Đến" value={priceMax} onChange={e => setPriceMax(e.target.value)} />
            </div>
            <div className="price-presets">
              {[{l:'< 200k',min:'',max:'200'},{l:'200–500k',min:'200',max:'500'},{l:'> 500k',min:'500',max:''}].map(p => (
                <button key={p.l} className="price-preset" onClick={() => { setPriceMin(p.min); setPriceMax(p.max); }}>{p.l}</button>
              ))}
            </div>
          </div>
        </aside>

        <div className="plp-main">
          <div className="plp-toolbar">
            <span className="result-count">Tìm thấy <strong>{products.length}</strong> sản phẩm</span>
            <div className="toolbar-right">
              <select className="sort-select" value={sortBy} onChange={e => setSortBy(e.target.value)}>
                <option value="default">Sắp xếp mặc định</option>
                <option value="price-asc">Giá: Thấp → Cao</option>
                <option value="price-desc">Giá: Cao → Thấp</option>
                <option value="rating">Đánh giá cao nhất</option>
                <option value="sold">Bán chạy nhất</option>
              </select>
              <div className="view-toggle">
                <button className={viewMode === 'grid' ? 'active' : ''} onClick={() => setViewMode('grid')}>⊞</button>
                <button className={viewMode === 'list' ? 'active' : ''} onClick={() => setViewMode('list')}>≡</button>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="empty-state"><div className="emoji">⏳</div><h3>Đang tải...</h3></div>
          ) : products.length === 0 ? (
            <div className="empty-state"><div className="emoji">🔍</div><h3>Không tìm thấy sản phẩm</h3><button className="btn btn-primary" onClick={handleClear}>Xóa bộ lọc</button></div>
          ) : viewMode === 'grid' ? (
            <div className="product-grid-plp">
              {products.map(p => <ProductCard key={p._id} product={p} navigate={navigate} onAddToCart={showToast} />)}
            </div>
          ) : (
            <div className="product-list-view">
              {products.map(p => <ProductListItem key={p._id} product={p} navigate={navigate} onAddToCart={showToast} />)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
