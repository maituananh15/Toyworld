import { useCart } from '../context/CartContext';
import { formatPrice } from '../services/api';
import './ProductCard.css';

export default function ProductCard({ product, navigate, onAddToCart }) {
  const { addToCart } = useCart();
  const variants   = product.variants || [];
  const active     = variants.filter(v => v.active);
  const inStock    = active.some(v => v.stockQuantity > 0);
  const minPrice   = active.length ? Math.min(...active.map(v => v.priceOverride)) : product.basePrice;
  const hasDiscount = product.basePrice > minPrice;
  const discountPct = hasDiscount ? Math.round((1 - minPrice / product.basePrice) * 100) : null;
  const thumbnail  = (product.images || []).find(i => i.thumbnail)?.imageUrl || product.images?.[0]?.imageUrl || '🧸';
  const firstAvail = active.find(v => v.stockQuantity > 0);

  const handleAdd = async (e) => {
    e.stopPropagation();
    if (!firstAvail) return;
    await addToCart(product, firstAvail, 1);
    onAddToCart?.(product.name);
  };

  return (
    <div className="product-card" onClick={() => navigate('product-detail', product)}>
      <div className="product-img-wrap">
        <div className="product-emoji">{thumbnail}</div>
        {discountPct && <span className="product-badge badge-sale">-{discountPct}%</span>}
        {!inStock && <div className="out-of-stock">Hết hàng</div>}
      </div>
      <div className="product-body">
        <div className="product-brand">{product.brand}</div>
        <h3 className="product-name">{product.name}</h3>
        {active.length > 1 && <div className="variant-count">{active.length} lựa chọn</div>}
        <div className="product-meta">
          <div className="product-stars">
            {[1,2,3,4,5].map(i => <span key={i} className={`star ${i<=Math.round(product.rating)?'':'empty'}`}>★</span>)}
            <span className="review-count">({product.reviewCount})</span>
          </div>
          <span className="sold-count">Đã bán {product.sold}</span>
        </div>
        <div className="product-price-row">
          <span className="price-current">{formatPrice(minPrice)}</span>
          {hasDiscount && <span className="price-original">{formatPrice(product.basePrice)}</span>}
        </div>
        <button className="btn-add-cart" onClick={handleAdd} disabled={!inStock}>
          {inStock ? '🛒 Thêm vào giỏ' : 'Hết hàng'}
        </button>
      </div>
    </div>
  );
}
