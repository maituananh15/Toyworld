import { useState, useEffect } from 'react';
import { productApi, reviewApi, formatPrice } from '../services/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import './ProductDetailPage.css';

function StarRating({ rating, onChange }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="star-input">
      {[1,2,3,4,5].map(i => (
        <button key={i} className={`star-btn ${i <= (hover||rating) ? 'filled' : ''}`}
          onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(0)} onClick={() => onChange(i)}>★</button>
      ))}
    </div>
  );
}

export default function ProductDetailPage({ navigate, product: propProduct }) {
  const { addToCart } = useCart();
  const { user }      = useAuth();
  const [product, setProduct]   = useState(propProduct || null);
  const [reviews, setReviews]   = useState([]);
  const [loading, setLoading]   = useState(!propProduct);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [qty, setQty]           = useState(1);
  const [activeTab, setActiveTab] = useState('desc');
  const [toast, setToast]       = useState(null);
  const [reviewText, setReviewText]     = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [relatedProducts, setRelatedProducts] = useState([]);

  useEffect(() => {
    if (propProduct?._id) {
      productApi.getById(propProduct._id)
        .then(data => {
          setProduct(data.product);
          setReviews(data.reviews || []);
          const active = (data.product.variants || []).filter(v => v.active);
          setSelectedVariant(active.find(v => v.stockQuantity > 0) || active[0] || null);
          // Related products
          if (data.product.categoryId?._id) {
            productApi.getAll({ category: data.product.categoryId._id, limit: 4 })
              .then(r => setRelatedProducts((r.products || []).filter(p => p._id !== data.product._id).slice(0,4)));
          }
        })
        .finally(() => setLoading(false));
    } else if (propProduct) {
      setProduct(propProduct);
      const active = (propProduct.variants || []).filter(v => v.active);
      setSelectedVariant(active.find(v => v.stockQuantity > 0) || active[0] || null);
      setLoading(false);
    }
  }, [propProduct]);

  const showToast = (msg, type='success') => { setToast({ msg, type }); setTimeout(() => setToast(null), 2500); };

  const handleAddToCart = async () => {
    if (!selectedVariant) return;
    await addToCart(product, selectedVariant, qty);
    showToast(`Đã thêm "${product.name}" vào giỏ hàng!`);
  };

  const handleBuyNow = async () => {
    if (!selectedVariant) return;
    await addToCart(product, selectedVariant, qty);
    navigate('cart');
  };

  const handleSubmitReview = async () => {
    if (!user) { navigate('login'); return; }
    if (!reviewText.trim()) return;
    try {
      const r = await reviewApi.create({ productId: product._id, rating: reviewRating, comment: reviewText });
      setReviews(prev => [{ ...r, customerId: { fullName: user.fullName } }, ...prev]);
      setReviewText(''); setReviewRating(5);
      showToast('Đánh giá của bạn đang chờ duyệt!');
    } catch (err) { showToast(err.message, 'error'); }
  };

  if (loading) return <div className="pdp-page"><div className="pdp-inner" style={{ textAlign:'center', padding:'60px 0' }}>⏳ Đang tải...</div></div>;
  if (!product) return null;

  const activeVariants = (product.variants || []).filter(v => v.active);
  const displayPrice   = selectedVariant?.priceOverride ?? product.basePrice;
  const hasDiscount    = product.basePrice > displayPrice;
  const discountPct    = hasDiscount ? Math.round((1-displayPrice/product.basePrice)*100) : null;
  const totalStock     = activeVariants.reduce((s,v) => s + v.stockQuantity, 0);
  const inStock        = selectedVariant && selectedVariant.stockQuantity > 0;
  const avgRating      = reviews.length > 0 ? (reviews.reduce((s,r) => s+r.rating, 0)/reviews.length).toFixed(1) : product.rating;
  const thumbnail      = (product.images || []).find(i => i.thumbnail)?.imageUrl || product.images?.[0]?.imageUrl || '🧸';

  return (
    <div className="pdp-page">
      {toast && <div className="toast-container"><div className={`toast ${toast.type}`}>{toast.type==='success'?'✅':'❌'} {toast.msg}</div></div>}
      <div className="pdp-inner">
        <div className="breadcrumb">
          <button onClick={() => navigate('home')}>🏠 Trang chủ</button><span>›</span>
          <button onClick={() => navigate('products')}>Sản phẩm</button><span>›</span>
          <button onClick={() => navigate('products')}>{product.brand}</button><span>›</span>
          <span>{product.name}</span>
        </div>

        <div className="pdp-main">
          <div className="pdp-gallery">
            <div className="pdp-main-img">
              <div className="pdp-emoji">{thumbnail}</div>
              {discountPct && <span className="pdp-badge">-{discountPct}%</span>}
            </div>
            <div className="pdp-thumbnails">
              {(product.images || []).map((img, i) => (
                <div key={i} className={`pdp-thumb ${i===0?'active':''}`}>{img.imageUrl}</div>
              ))}
            </div>
          </div>

          <div className="pdp-info">
            <div className="pdp-brand">{product.brand}</div>
            <h1 className="pdp-name">{product.name}</h1>
            <div className="pdp-rating-row">
              <div className="stars">{[1,2,3,4,5].map(i=><span key={i} className={`star ${i<=Math.round(Number(avgRating))?'':'empty'}`}>★</span>)}</div>
              <span className="pdp-avg">{avgRating}</span>
              <span className="pdp-review-count">({reviews.length} đánh giá)</span>
              <span className="pdp-sold">• Đã bán {product.sold?.toLocaleString()}</span>
            </div>

            <div className="pdp-price-block">
              <span className="pdp-price">{formatPrice(displayPrice)}</span>
              {hasDiscount && <span className="pdp-price-old">{formatPrice(product.basePrice)}</span>}
              {discountPct && <span className="pdp-discount-badge">-{discountPct}%</span>}
            </div>

            <div className="pdp-meta-tags">
              <span className="meta-tag">🏭 {product.brand}</span>
              <span className="meta-tag">🧱 {product.material}</span>
              <span className="meta-tag">📦 Còn {selectedVariant?.stockQuantity ?? totalStock} sản phẩm</span>
            </div>

            {activeVariants.length > 1 && (
              <div className="variant-selector">
                <div className="variant-label">Chọn phân loại:</div>
                <div className="variant-options">
                  {activeVariants.map(v => (
                    <button key={v._id}
                      className={`variant-btn ${selectedVariant?._id===v._id?'selected':''} ${v.stockQuantity===0?'oos':''}`}
                      onClick={() => { setSelectedVariant(v); setQty(1); }} disabled={v.stockQuantity===0}>
                      <div className="vb-color">{v.color}</div>
                      <div className="vb-size">{v.size}</div>
                      <div className="vb-price">{formatPrice(v.priceOverride)}</div>
                      {v.stockQuantity===0 && <div className="vb-oos">Hết hàng</div>}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="pdp-qty-row">
              <label>Số lượng:</label>
              <div className="qty-control">
                <button onClick={() => setQty(q => Math.max(1,q-1))}>−</button>
                <span>{qty}</span>
                <button onClick={() => setQty(q => Math.min(selectedVariant?.stockQuantity||1, q+1))}>+</button>
              </div>
              <span className="stock-note">Còn {selectedVariant?.stockQuantity ?? totalStock} trong kho</span>
            </div>

            <div className="pdp-cta">
              <button className="btn btn-secondary btn-lg" onClick={handleAddToCart} disabled={!inStock}>🛒 Thêm vào giỏ hàng</button>
              <button className="btn btn-primary btn-lg"   onClick={handleBuyNow}    disabled={!inStock}>⚡ Mua ngay</button>
            </div>

            <div className="pdp-shipping">
              <div className="shipping-row"><span>🚚</span><span>Giao hàng nhanh 2-4h nội thành</span></div>
              <div className="shipping-row"><span>↩️</span><span>Đổi trả miễn phí trong 30 ngày</span></div>
              <div className="shipping-row"><span>🔒</span><span>Sản phẩm được kiểm định an toàn</span></div>
            </div>
          </div>
        </div>

        <div className="pdp-tabs-section">
          <div className="pdp-tabs">
            {[{key:'desc',label:'📋 Mô tả'},{key:'specs',label:'📊 Thông số'},{key:'reviews',label:`⭐ Đánh giá (${reviews.length})`}].map(tab => (
              <button key={tab.key} className={`pdp-tab ${activeTab===tab.key?'active':''}`} onClick={() => setActiveTab(tab.key)}>{tab.label}</button>
            ))}
          </div>
          <div className="pdp-tab-content">
            {activeTab==='desc' && (
              <div className="tab-desc">
                <p>{product.description}</p>
                <div className="desc-tags"><span className="desc-tag">#{product.brand}</span><span className="desc-tag">#{product.material}</span></div>
              </div>
            )}
            {activeTab==='specs' && (
              <div className="tab-specs">
                <table className="specs-table"><tbody>
                  <tr><td className="spec-key">Thương hiệu</td><td className="spec-val">{product.brand}</td></tr>
                  <tr><td className="spec-key">Chất liệu</td><td className="spec-val">{product.material}</td></tr>
                  <tr><td className="spec-key">Giá niêm yết</td><td className="spec-val">{formatPrice(product.basePrice)}</td></tr>
                  {activeVariants.map(v => (
                    <tr key={v._id}><td className="spec-key">{v.color} / {v.size}</td><td className="spec-val">{formatPrice(v.priceOverride)} · Còn {v.stockQuantity}</td></tr>
                  ))}
                </tbody></table>
              </div>
            )}
            {activeTab==='reviews' && (
              <div className="tab-reviews">
                <div className="rating-summary"><div className="rating-big">
                  <div className="rating-num">{avgRating}</div>
                  <div className="stars">{[1,2,3,4,5].map(i=><span key={i} className={`star ${i<=Math.round(Number(avgRating))?'':'empty'}`}>★</span>)}</div>
                  <div className="rating-total">{reviews.length} đánh giá</div>
                </div></div>
                <div className="write-review">
                  <h4>✍️ Viết đánh giá của bạn</h4>
                  {!user && <p className="login-prompt"><button className="btn-link" onClick={() => navigate('login')}>Đăng nhập</button> để viết đánh giá</p>}
                  <div className="review-rating-row"><span>Đánh giá:</span><StarRating rating={reviewRating} onChange={setReviewRating} /></div>
                  <textarea className="form-input review-textarea" placeholder={user?'Chia sẻ cảm nhận...':'Đăng nhập để viết đánh giá'} value={reviewText} onChange={e => setReviewText(e.target.value)} disabled={!user} rows={3} />
                  <button className="btn btn-primary btn-sm" onClick={handleSubmitReview} disabled={!user||!reviewText.trim()}>Gửi đánh giá</button>
                </div>
                <div className="review-list">
                  {reviews.map((r, i) => (
                    <div key={r._id||i} className="review-item">
                      <div className="review-header">
                        <span className="review-avatar">👤</span>
                        <div>
                          <div className="review-user">{r.customerId?.fullName || 'Khách hàng'}</div>
                          <div className="review-meta-row">
                            <div className="stars">{[1,2,3,4,5].map(i=><span key={i} className={`star ${i<=r.rating?'':'empty'}`}>★</span>)}</div>
                            <span className="review-date">{new Date(r.createdAt).toLocaleDateString('vi-VN')}</span>
                          </div>
                        </div>
                      </div>
                      <p className="review-comment">{r.comment}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {relatedProducts.length > 0 && (
          <div className="pdp-related">
            <h2 className="sec-title">🔗 Sản phẩm liên quan</h2>
            <div className="related-grid">
              {relatedProducts.map(rp => (
                <div key={rp._id} className="related-card" onClick={() => navigate('product-detail', rp)}>
                  <div className="related-img">{rp.images?.[0]?.imageUrl || '🧸'}</div>
                  <div className="related-body">
                    <div className="related-name">{rp.name}</div>
                    <div className="related-price">{formatPrice(rp.variants?.[0]?.priceOverride || rp.basePrice)}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
