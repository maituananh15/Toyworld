// ─────────────────────────────────────────────────────────────
// routes/users.js
// ─────────────────────────────────────────────────────────────
const express  = require('express');
const User     = require('../models/User');
const { AddressUser, LoyaltyAccount } = require('../models/index');
const { protect, adminOnly } = require('../middleware/auth');

const r = express.Router();
r.use(protect);

r.get('/profile', async (req, res) => {
  const loyalty   = await LoyaltyAccount.findOne({ userId: req.user._id });
  const addresses = await AddressUser.find({ userId: req.user._id });
  res.json({ user: req.user, loyaltyAccount: loyalty, addresses });
});

r.put('/profile', async (req, res) => {
  const { fullName, phone, email } = req.body;
  const user = await User.findByIdAndUpdate(req.user._id, { fullName, phone, email }, { new: true });
  res.json(user);
});

// AddressUsers
r.get('/addresses',     async (req, res) => res.json(await AddressUser.find({ userId: req.user._id })));
r.post('/addresses',    async (req, res) => {
  const addr = await AddressUser.create({ userId: req.user._id, ...req.body });
  res.status(201).json(addr);
});
r.put('/addresses/:id', async (req, res) => {
  const addr = await AddressUser.findOneAndUpdate({ _id: req.params.id, userId: req.user._id }, req.body, { new: true });
  res.json(addr);
});
r.delete('/addresses/:id', async (req, res) => {
  await AddressUser.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
  res.json({ message: 'Đã xóa địa chỉ' });
});

// Admin: quản lý user
r.get('/', adminOnly, async (req, res) => {
  const users = await User.find().sort({ createdAt: -1 });
  res.json(users);
});
r.put('/:id/status', adminOnly, async (req, res) => {
  const user = await User.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
  res.json(user);
});

module.exports = r;
