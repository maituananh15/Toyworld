const { Cart, Product } = require('../models/index');

// ── Cart Controller ───────────────────────────────────────────
exports.getCart = async (req, res) => {
  try {
    let cart = await Cart.findOne({ customerId: req.user._id });
    if (!cart) cart = await Cart.create({ customerId: req.user._id, items: [] });
    res.json(cart);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.addToCart = async (req, res) => {
  try {
    const { productId, variantId, quantity = 1 } = req.body;
    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: 'Sản phẩm không tồn tại' });

    const variant = product.variants.id(variantId);
    if (!variant) return res.status(404).json({ message: 'Phân loại không tồn tại' });
    if (variant.stockQuantity < quantity) return res.status(400).json({ message: 'Không đủ hàng' });

    let cart = await Cart.findOne({ customerId: req.user._id });
    if (!cart) cart = await Cart.create({ customerId: req.user._id, items: [] });

    const existing = cart.items.find(i => String(i.variantId) === String(variantId));
    const thumbnail = product.images.find(i => i.thumbnail)?.imageUrl || product.images[0]?.imageUrl || '';

    if (existing) {
      existing.quantity = Math.min(existing.quantity + quantity, variant.stockQuantity);
    } else {
      cart.items.push({
        variantId, productId,
        productName: product.name,
        color: variant.color,
        size: variant.size,
        unitPrice: variant.priceOverride,
        imageUrl: thumbnail,
        quantity,
      });
    }
    await cart.save();
    res.json(cart);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateCartItem = async (req, res) => {
  try {
    const { variantId, quantity } = req.body;
    const cart = await Cart.findOne({ customerId: req.user._id });
    if (!cart) return res.status(404).json({ message: 'Giỏ hàng trống' });

    if (quantity < 1) {
      cart.items = cart.items.filter(i => String(i.variantId) !== String(variantId));
    } else {
      const item = cart.items.find(i => String(i.variantId) === String(variantId));
      if (item) item.quantity = quantity;
    }
    await cart.save();
    res.json(cart);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.removeFromCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ customerId: req.user._id });
    if (!cart) return res.status(404).json({ message: 'Giỏ hàng trống' });
    cart.items = cart.items.filter(i => String(i.variantId) !== String(req.params.variantId));
    await cart.save();
    res.json(cart);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.clearCart = async (req, res) => {
  try {
    await Cart.findOneAndUpdate({ customerId: req.user._id }, { items: [] });
    res.json({ message: 'Đã xóa giỏ hàng' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
