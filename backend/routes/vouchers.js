// routes/vouchers.js
const express = require('express');
const { Voucher, TypeVoucher, VoucherUsed } = require('../models/index');
const { protect, adminOnly } = require('../middleware/auth');
const r = express.Router();

r.post('/check', protect, async (req, res) => {
  try {
    const { code } = req.body;
    const voucher = await Voucher.findOne({ codeVoucher: code.toUpperCase() }).populate('typeVoucherId');
    if (!voucher) return res.status(404).json({ message: 'Mã voucher không hợp lệ' });
    if (voucher.quantity <= 0) return res.status(400).json({ message: 'Voucher đã hết lượt sử dụng' });
    const now = new Date();
    if (voucher.fromDate && now < voucher.fromDate) return res.status(400).json({ message: 'Voucher chưa đến ngày sử dụng' });
    if (voucher.toDate && now > voucher.toDate) return res.status(400).json({ message: 'Voucher đã hết hạn' });
    const used = await VoucherUsed.findOne({ userId: req.user._id, voucherId: voucher._id });
    if (used) return res.status(400).json({ message: 'Bạn đã dùng voucher này' });
    res.json({ voucher, valid: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

r.get('/',    protect, adminOnly, async (req, res) => res.json(await Voucher.find().populate('typeVoucherId')));
r.post('/',   protect, adminOnly, async (req, res) => res.status(201).json(await Voucher.create(req.body)));
r.delete('/:id', protect, adminOnly, async (req, res) => {
  await Voucher.findByIdAndDelete(req.params.id);
  res.json({ message: 'Đã xóa voucher' });
});

module.exports = r;
