const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const { protect } = require('../middleware/auth');
const {
  getProducts, getProduct, createProduct, updateProduct, deleteProduct,
  deleteProductImage, setPrimaryImage, adminGetProducts, adminGetProduct,
} = require('../controllers/productController');

const setFolder = (folder) => (req, res, next) => { req.uploadFolder = folder; next(); };

// Public
router.get('/', getProducts);
router.get('/:id', getProduct);

// Admin
router.get('/admin/all', protect, adminGetProducts);
router.get('/admin/:id', protect, adminGetProduct);
router.post('/', protect, setFolder('products'), upload.array('images', 10), createProduct);
router.put('/:id', protect, setFolder('products'), upload.array('images', 10), updateProduct);
router.delete('/:id', protect, deleteProduct);
router.delete('/images/:imageId', protect, deleteProductImage);
router.put('/images/:imageId/primary', protect, setPrimaryImage);

module.exports = router;
