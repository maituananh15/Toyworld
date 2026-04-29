const express = require('express');
const { Supplier } = require('../models/index');
const { protect, adminOnly } = require('../middleware/auth');
const r = express.Router();

r.get('/',    protect, adminOnly, async (req, res) => res.json(await Supplier.find({ active: true })));
r.post('/',   protect, adminOnly, async (req, res) => res.status(201).json(await Supplier.create(req.body)));
r.put('/:id', protect, adminOnly, async (req, res) => res.json(await Supplier.findByIdAndUpdate(req.params.id, req.body, { new: true })));
r.delete('/:id', protect, adminOnly, async (req, res) => {
  await Supplier.findByIdAndUpdate(req.params.id, { active: false });
  res.json({ message: 'Đã xóa nhà cung cấp' });
});
module.exports = r;
