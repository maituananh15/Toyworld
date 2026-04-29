const express = require('express');
const { LoyaltyAccount, LoyaltyTransaction, LoyaltyPolicy } = require('../models/index');
const { protect, adminOnly } = require('../middleware/auth');
const r = express.Router();

r.get('/my', protect, async (req, res) => {
  const account = await LoyaltyAccount.findOne({ userId: req.user._id });
  const txs     = await LoyaltyTransaction.find({ userId: req.user._id }).sort({ createdAt: -1 }).limit(20);
  res.json({ account, transactions: txs });
});

r.get('/policy', async (req, res) => {
  const policy = await LoyaltyPolicy.findOne({ enabled: true });
  res.json(policy || { amountPerPoint: 10000, pointValue: 100 });
});

r.get('/',    protect, adminOnly, async (req, res) => res.json(await LoyaltyAccount.find().populate('userId', 'fullName email')));
r.put('/policy', protect, adminOnly, async (req, res) => {
  let policy = await LoyaltyPolicy.findOne();
  if (!policy) policy = new LoyaltyPolicy();
  Object.assign(policy, req.body);
  await policy.save();
  res.json(policy);
});

module.exports = r;
