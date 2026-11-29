const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { submitRequest, adminGetRequests, adminGetRequest, adminUpdateStatus, adminDeleteRequest } = require('../controllers/personalShopperController');

// Public
router.post('/', submitRequest);

// Admin
router.get('/admin', protect, adminGetRequests);
router.get('/admin/:id', protect, adminGetRequest);
router.put('/admin/:id/status', protect, adminUpdateStatus);
router.delete('/admin/:id', protect, adminDeleteRequest);

module.exports = router;
