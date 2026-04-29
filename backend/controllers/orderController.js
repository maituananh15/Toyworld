const { Order, Payment, Shipment, Cart, Product, LoyaltyAccount, LoyaltyTransaction } = require('../models/index');

// POST /api/orders — tạo đơn hàng
exports.createOrder = async (req, res) => {
  try {
    const { shippingName, shippingAddress, shippingPhone, paymentMethod, items, voucherId } = req.body;

    if (!items || items.length === 0) return res.status(400).json({ message: 'Giỏ hàng trống' });

    // Tính toán
    const subtotal = items.reduce((s, i) => s + i.unitPrice * i.quantity, 0);
    const shippingFee = subtotal >= 300000 ? 0 : 30000;
    const totalAmount = subtotal + shippingFee;

    // Tạo Order
    const order = await Order.create({
      customerId:   req.user._id,
      voucherId:    voucherId || null,
      shippingName, shippingAddress, shippingPhone,
      orderStatus:  'PENDING',
      paymentStatus:'UNPAID',
      shippingStatus:'NOT_SHIPPED',
      subtotal, shippingFee,
      discountAmount: 0,
      totalAmount,
      items: items.map(i => ({
        variantId:           i.variantId,
        productNameSnapshot: i.productName,
        colorSnapshot:       i.color,
        sizeSnapshot:        i.size,
        unitPrice:           i.unitPrice,
        quantity:            i.quantity,
        lineTotal:           i.unitPrice * i.quantity,
        imageUrl:            i.imageUrl || '',
      })),
    });

    // Tạo Payment
    await Payment.create({
      orderId: order._id,
      paymentMethod,
      paymentStatus: 'UNPAID',
      amount: totalAmount,
      providerName: paymentMethod === 'MOMO' ? 'MoMo' : paymentMethod === 'VNPAY' ? 'VNPAY' : paymentMethod === 'BANKING' ? 'Vietcombank' : null,
    });

    // Tạo Shipment
    await Shipment.create({ orderId: order._id, shipmentStatus: 'NOT_SHIPPED' });

    // Cập nhật stockQuantity
    for (const item of items) {
      await Product.updateOne(
        { 'variants._id': item.variantId },
        {
          $inc: {
            'variants.$.stockQuantity': -item.quantity,
            sold: item.quantity,
          }
        }
      );
    }

    // Xóa giỏ hàng
    await Cart.findOneAndUpdate({ customerId: req.user._id }, { items: [] });

    res.status(201).json({ order, message: 'Đặt hàng thành công' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/orders/my — đơn hàng của user
exports.getMyOrders = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const filter = { customerId: req.user._id };
    if (status && status !== 'all') filter.orderStatus = status;

    const orders = await Order.find(filter)
      .populate({ path: 'customerId', select: 'fullName email' })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    // Gắn payment
    const orderIds = orders.map(o => o._id);
    const payments  = await Payment.find({ orderId: { $in: orderIds } });
    const shipments = await Shipment.find({ orderId: { $in: orderIds } });

    const result = orders.map(o => ({
      ...o.toObject(),
      payment:  payments.find(p => String(p.orderId) === String(o._id)),
      shipment: shipments.find(s => String(s.orderId) === String(o._id)),
    }));

    res.json({ orders: result, total: await Order.countDocuments(filter) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/orders/:id — chi tiết đơn
exports.getOrder = async (req, res) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, customerId: req.user._id });
    if (!order) return res.status(404).json({ message: 'Không tìm thấy đơn hàng' });
    const payment  = await Payment.findOne({ orderId: order._id });
    const shipment = await Shipment.findOne({ orderId: order._id });
    res.json({ ...order.toObject(), payment, shipment });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/orders/:id/cancel — hủy đơn (PENDING)
exports.cancelOrder = async (req, res) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, customerId: req.user._id });
    if (!order) return res.status(404).json({ message: 'Không tìm thấy đơn hàng' });
    if (order.orderStatus !== 'PENDING') return res.status(400).json({ message: 'Chỉ hủy đơn đang chờ xác nhận' });

    order.orderStatus = 'CANCELLED';
    order.cancelReason = req.body.reason || 'Khách hàng hủy';
    await order.save();
    res.json({ message: 'Đã hủy đơn hàng', order });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ── Admin routes ──────────────────────────────────────────────

// GET /api/admin/orders
exports.getAllOrders = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (status && status !== 'all') filter.orderStatus = status;

    const orders = await Order.find(filter)
      .populate('customerId', 'fullName email phone')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({ orders, total: await Order.countDocuments(filter) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/admin/orders/:id/status
exports.updateOrderStatus = async (req, res) => {
  try {
    const { orderStatus, paymentStatus, shipmentStatus } = req.body;
    const order = await Order.findByIdAndUpdate(req.params.id,
      { ...(orderStatus && { orderStatus }), ...(paymentStatus && { paymentStatus }) },
      { new: true }
    );
    if (shipmentStatus) {
      await Shipment.findOneAndUpdate({ orderId: order._id }, { shipmentStatus });
    }
    res.json({ order, message: 'Cập nhật trạng thái thành công' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
