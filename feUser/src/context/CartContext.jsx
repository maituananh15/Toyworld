import { createContext, useContext, useState, useEffect } from 'react';
import { cartApi } from '../services/api';
import { useAuth } from './AuthContext';

const CartContext = createContext();

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [cart, setCart] = useState([]);  // = CartItems[]

  // Load giỏ từ server nếu đã login, ngược lại từ localStorage
  useEffect(() => {
    if (user) {
      cartApi.get().then(data => setCart(data.items || [])).catch(() => {});
    } else {
      const saved = localStorage.getItem('tw_cart');
      setCart(saved ? JSON.parse(saved) : []);
    }
  }, [user]);

  // Lưu local khi chưa login
  useEffect(() => {
    if (!user) localStorage.setItem('tw_cart', JSON.stringify(cart));
  }, [cart, user]);

  const addToCart = async (product, variant, quantity = 1) => {
    if (user) {
      const data = await cartApi.add({ productId: product._id || product.id, variantId: variant._id || variant.id, quantity });
      setCart(data.items || []);
    } else {
      setCart(prev => {
        const exists = prev.find(i => String(i.variantId) === String(variant._id || variant.id));
        if (exists) return prev.map(i => String(i.variantId) === String(variant._id || variant.id)
          ? { ...i, quantity: Math.min(i.quantity + quantity, variant.stockQuantity) } : i);
        return [...prev, {
          cartItemId: Date.now(), productId: product._id || product.id,
          variantId: variant._id || variant.id, productName: product.name,
          color: variant.color, size: variant.size, unitPrice: variant.priceOverride,
          imageUrl: product.images?.[0]?.imageUrl || product.images?.[0] || '🧸',
          quantity, stockQuantity: variant.stockQuantity,
        }];
      });
    }
  };

  const removeFromCart = async (variantId) => {
    if (user) {
      const data = await cartApi.remove(variantId);
      setCart(data.items || []);
    } else {
      setCart(prev => prev.filter(i => String(i.variantId) !== String(variantId)));
    }
  };

  const updateQuantity = async (variantId, qty) => {
    if (qty < 1) { removeFromCart(variantId); return; }
    if (user) {
      const data = await cartApi.update({ variantId, quantity: qty });
      setCart(data.items || []);
    } else {
      setCart(prev => prev.map(i => String(i.variantId) === String(variantId) ? { ...i, quantity: qty } : i));
    }
  };

  const clearCart = async () => {
    if (user) await cartApi.clear();
    setCart([]);
  };

  // Normalize item field (server dùng imageUrl, local dùng emoji)
  const getEmoji = (item) => item.imageUrl || item.emoji || '🧸';

  const subtotal = cart.reduce((s, i) => s + (i.unitPrice || 0) * (i.quantity || 0), 0);
  const count    = cart.reduce((s, i) => s + (i.quantity || 0), 0);

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, updateQuantity, clearCart, subtotal, total: subtotal, count, getEmoji }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
