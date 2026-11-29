const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { submitOrder, adminGetOrders, adminGetOrder, adminUpdateOrderStatus, adminDeleteOrder } = require('../controllers/orderController');

// Public
router.post('/', submitOrder);

// Admin
router.get('/admin', protect, adminGetOrders);
router.get('/admin/:id', protect, adminGetOrder);
router.put('/admin/:id/status', protect, adminUpdateOrderStatus);
router.delete('/admin/:id', protect, adminDeleteOrder);

module.exports = router;
