const express = require('express');
const r = express.Router();
const c = require('../controllers/orderController');
const { protect } = require('../middleware/auth');

r.use(protect);
r.post('/',             c.createOrder);
r.get('/my',            c.getMyOrders);
r.get('/:id',           c.getOrder);
r.put('/:id/cancel',    c.cancelOrder);

module.exports = r;
