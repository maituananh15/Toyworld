const express = require('express');
const { Review, Product } = require('../models/index');
const { protect, adminOnly } = require('../middleware/auth');
const r = express.Router();

// Lấy reviews theo sản phẩm
r.get('/product/:productId', async (req, res) => {
  const reviews = await Review.find({ productId: req.params.productId, approved: true })
    .populate('customerId', 'fullName')
    .sort({ createdAt: -1 });
  res.json(reviews);
});

// Gửi review (user đã đăng nhập)
r.post('/', protect, async (req, res) => {
  try {
    const { productId, orderItemId, rating, comment } = req.body;
    const review = await Review.create({
      productId, customerId: req.user._id, orderItemId, rating, comment, approved: false,
    });
    // Cập nhật rating trung bình
    const reviews = await Review.find({ productId, approved: true });
    if (reviews.length > 0) {
      const avg = reviews.reduce((s, r) => s + r.rating, 0) / reviews.length;
      await Product.findByIdAndUpdate(productId, { rating: avg.toFixed(1), reviewCount: reviews.length });
    }
    res.status(201).json(review);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Admin: duyệt / xóa review
r.put('/:id/approve', protect, adminOnly, async (req, res) => {
  const review = await Review.findByIdAndUpdate(req.params.id, { approved: true }, { new: true });
  // Cập nhật rating sản phẩm
  const reviews = await Review.find({ productId: review.productId, approved: true });
  const avg = reviews.reduce((s, r) => s + r.rating, 0) / reviews.length;
  await Product.findByIdAndUpdate(review.productId, { rating: avg.toFixed(1), reviewCount: reviews.length });
  res.json(review);
});

r.delete('/:id', protect, adminOnly, async (req, res) => {
  await Review.findByIdAndDelete(req.params.id);
  res.json({ message: 'Đã xóa đánh giá' });
});

module.exports = r;
