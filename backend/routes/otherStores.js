const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const { protect } = require('../middleware/auth');
const {
  getOtherStoreProducts, getOtherStoreProduct, submitOtherStoreRequest,
  adminGetOtherStoreProducts, createOtherStoreProduct, updateOtherStoreProduct,
  deleteOtherStoreProduct, adminGetRequests, adminGetRequest,
  adminUpdateRequestStatus, adminDeleteRequest,
} = require('../controllers/otherStoreController');

const setFolder = (folder) => (req, res, next) => { req.uploadFolder = folder; next(); };

// Public
router.get('/products', getOtherStoreProducts);
router.get('/products/:id', getOtherStoreProduct);
router.post('/requests', submitOtherStoreRequest);

// Admin - products
router.get('/admin/products', protect, adminGetOtherStoreProducts);
router.post('/admin/products', protect, setFolder('other-stores'), upload.single('image'), createOtherStoreProduct);
router.put('/admin/products/:id', protect, setFolder('other-stores'), upload.single('image'), updateOtherStoreProduct);
router.delete('/admin/products/:id', protect, deleteOtherStoreProduct);

// Admin - requests
router.get('/admin/requests', protect, adminGetRequests);
router.get('/admin/requests/:id', protect, adminGetRequest);
router.put('/admin/requests/:id/status', protect, adminUpdateRequestStatus);
router.delete('/admin/requests/:id', protect, adminDeleteRequest);

module.exports = router;
