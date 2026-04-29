// routes/categories.js
const express = require('express');
const { Category } = require('../models/index');
const { protect, adminOnly } = require('../middleware/auth');
const r = express.Router();

r.get('/',    async (req, res) => res.json(await Category.find({ active: true })));
r.post('/',   protect, adminOnly, async (req, res) => res.status(201).json(await Category.create(req.body)));
r.put('/:id', protect, adminOnly, async (req, res) => res.json(await Category.findByIdAndUpdate(req.params.id, req.body, { new: true })));
r.delete('/:id', protect, adminOnly, async (req, res) => {
  await Category.findByIdAndUpdate(req.params.id, { active: false });
  res.json({ message: 'Đã xóa danh mục' });
});
module.exports = r;
