const express = require('express');
const r = express.Router();
const c = require('../controllers/cartController');
const { protect } = require('../middleware/auth');

r.use(protect);
r.get('/',                       c.getCart);
r.post('/add',                   c.addToCart);
r.put('/update',                 c.updateCartItem);
r.delete('/item/:variantId',     c.removeFromCart);
r.delete('/clear',               c.clearCart);

module.exports = r;
