const express = require('express');
const { Order, Product, User, Review } = require('../models/index');
const { protect, adminOnly } = require('../middleware/auth');
const orderCtrl = require('../controllers/orderController');
const r = express.Router();

r.use(protect, adminOnly);

// Dashboard stats
r.get('/stats', async (req, res) => {
  try {
    const [totalOrders, totalProducts, totalUsers, pendingOrders] = await Promise.all([
      Order.countDocuments(),
      Product.countDocuments({ status: 'ACTIVE' }),
      User.countDocuments({ role: 'CUSTOMER' }),
      Order.countDocuments({ orderStatus: 'PENDING' }),
    ]);
    const revenue = await Order.aggregate([
      { $match: { orderStatus: 'DELIVERED' } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } },
    ]);
    const recentOrders = await Order.find().sort({ createdAt: -1 }).limit(5).populate('customerId', 'fullName');
    res.json({
      totalOrders, totalProducts, totalUsers, pendingOrders,
      revenue: revenue[0]?.total || 0,
      recentOrders,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Orders
r.get('/orders',              orderCtrl.getAllOrders);
r.put('/orders/:id/status',   orderCtrl.updateOrderStatus);

// Pending reviews
r.get('/reviews/pending', async (req, res) => {
  const reviews = await Review.find({ approved: false })
    .populate('customerId', 'fullName')
    .populate('productId', 'name');
  res.json(reviews);
});

module.exports = r;
