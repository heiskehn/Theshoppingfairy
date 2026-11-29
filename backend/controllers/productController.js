const { pool } = require('../config/db');
const { success, error } = require('../utils/apiResponse');
const path = require('path');
const fs = require('fs');

// ── Helpers ──────────────────────────────────────────────────────────────────
const parseJSON = (val) => {
  if (!val) return [];
  if (Array.isArray(val)) return val;
  try { return JSON.parse(val); } catch { return []; }
};

const buildImageUrl = (filename, folder = 'products') =>
  `/uploads/${folder}/${filename}`;

// ── PUBLIC: List products with filters ───────────────────────────────────────
const getProducts = async (req, res) => {
  try {
    const { category, minPrice, maxPrice, size, color, search, page = 1, limit = 12 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    let where = ['p.is_active = 1'];
    const params = [];

    if (category) { where.push('p.category = ?'); params.push(category); }
    if (minPrice) { where.push('p.price >= ?'); params.push(parseFloat(minPrice)); }
    if (maxPrice) { where.push('p.price <= ?'); params.push(parseFloat(maxPrice)); }
    if (search) {
      where.push('(p.name LIKE ? OR p.description LIKE ?)');
      params.push(`%${search}%`, `%${search}%`);
    }

    const whereStr = where.length ? 'WHERE ' + where.join(' AND ') : '';

    const [countRows] = await pool.query(
      `SELECT COUNT(*) as total FROM products p ${whereStr}`, params
    );
    const total = countRows[0].total;

    const [rows] = await pool.query(
      `SELECT p.*, pi.image_url as primary_image
       FROM products p
       LEFT JOIN product_images pi ON pi.product_id = p.id AND pi.is_primary = 1
       ${whereStr}
       ORDER BY p.created_at DESC
       LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), offset]
    );

    // Post-filter by size/color (stored as JSON)
    let products = rows.map(p => ({
      ...p,
      available_sizes: parseJSON(p.available_sizes),
      available_colors: parseJSON(p.available_colors),
    }));

    if (size) products = products.filter(p => p.available_sizes.includes(size));
    if (color) products = products.filter(p => p.available_colors.includes(color));

    return success(res, {
      products,
      pagination: { total, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    console.error(err);
    return error(res, 'Failed to fetch products', 500);
  }
};

// ── PUBLIC: Single product with all images ───────────────────────────────────
const getProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.query('SELECT * FROM products WHERE id = ? AND is_active = 1', [id]);
    if (!rows.length) return error(res, 'Product not found', 404);

    const product = rows[0];
    product.available_sizes = parseJSON(product.available_sizes);
    product.available_colors = parseJSON(product.available_colors);

    const [images] = await pool.query(
      'SELECT * FROM product_images WHERE product_id = ? ORDER BY is_primary DESC, sort_order ASC', [id]
    );
    product.images = images;

    // Related products (same category, different id)
    const [related] = await pool.query(
      `SELECT p.*, pi.image_url as primary_image
       FROM products p
       LEFT JOIN product_images pi ON pi.product_id = p.id AND pi.is_primary = 1
       WHERE p.category = ? AND p.id != ? AND p.is_active = 1
       ORDER BY RAND() LIMIT 4`,
      [product.category, id]
    );

    product.related = related.map(r => ({
      ...r,
      available_sizes: parseJSON(r.available_sizes),
      available_colors: parseJSON(r.available_colors),
    }));

    return success(res, product);
  } catch (err) {
    console.error(err);
    return error(res, 'Failed to fetch product', 500);
  }
};

// ── ADMIN: Create product ────────────────────────────────────────────────────
const createProduct = async (req, res) => {
  try {
    const { name, category, type, price, description, stock_quantity, available_sizes, available_colors } = req.body;

    if (!name || !category || !price) return error(res, 'Name, category, and price are required', 400);

    const sizes = typeof available_sizes === 'string' ? available_sizes : JSON.stringify(available_sizes || []);
    const colors = typeof available_colors === 'string' ? available_colors : JSON.stringify(available_colors || []);

    const [result] = await pool.query(
      `INSERT INTO products (name, category, type, price, description, stock_quantity, available_sizes, available_colors)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [name, category, type || null, parseFloat(price), description || null, parseInt(stock_quantity) || 0, sizes, colors]
    );

    const productId = result.insertId;

    // Handle uploaded images
    if (req.files && req.files.length > 0) {
      const imageValues = req.files.map((file, i) => [
        productId,
        buildImageUrl(file.filename),
        i === 0 ? 1 : 0,
        i + 1,
      ]);
      await pool.query(
        'INSERT INTO product_images (product_id, image_url, is_primary, sort_order) VALUES ?',
        [imageValues]
      );
    }

    const [newProduct] = await pool.query('SELECT * FROM products WHERE id = ?', [productId]);
    return success(res, newProduct[0], 'Product created successfully', 201);
  } catch (err) {
    console.error(err);
    return error(res, 'Failed to create product', 500);
  }
};

// ── ADMIN: Update product ────────────────────────────────────────────────────
const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, category, type, price, description, stock_quantity, available_sizes, available_colors, is_active } = req.body;

    const [existing] = await pool.query('SELECT id FROM products WHERE id = ?', [id]);
    if (!existing.length) return error(res, 'Product not found', 404);

    const sizes = typeof available_sizes === 'string' ? available_sizes : JSON.stringify(available_sizes || []);
    const colors = typeof available_colors === 'string' ? available_colors : JSON.stringify(available_colors || []);

    await pool.query(
      `UPDATE products SET name=?, category=?, type=?, price=?, description=?, stock_quantity=?,
       available_sizes=?, available_colors=?, is_active=? WHERE id=?`,
      [name, category, type || null, parseFloat(price), description || null,
       parseInt(stock_quantity) || 0, sizes, colors, is_active !== undefined ? is_active : 1, id]
    );

    // Handle new images if uploaded
    if (req.files && req.files.length > 0) {
      // Check if product already has a primary
      const [existingImages] = await pool.query('SELECT id FROM product_images WHERE product_id = ?', [id]);
      const hasPrimary = existingImages.length > 0;

      const imageValues = req.files.map((file, i) => [
        id,
        buildImageUrl(file.filename),
        !hasPrimary && i === 0 ? 1 : 0,
        existingImages.length + i + 1,
      ]);
      await pool.query(
        'INSERT INTO product_images (product_id, image_url, is_primary, sort_order) VALUES ?',
        [imageValues]
      );
    }

    const [updated] = await pool.query('SELECT * FROM products WHERE id = ?', [id]);
    return success(res, { ...updated[0], available_sizes: parseJSON(updated[0].available_sizes), available_colors: parseJSON(updated[0].available_colors) }, 'Product updated successfully');
  } catch (err) {
    console.error(err);
    return error(res, 'Failed to update product', 500);
  }
};

// ── ADMIN: Delete product ────────────────────────────────────────────────────
const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    // Get images to delete files
    const [images] = await pool.query('SELECT image_url FROM product_images WHERE product_id = ?', [id]);
    
    await pool.query('DELETE FROM products WHERE id = ?', [id]);

    // Delete image files from disk
    images.forEach(img => {
      const filePath = path.join('.', img.image_url);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    });

    return success(res, null, 'Product deleted successfully');
  } catch (err) {
    console.error(err);
    return error(res, 'Failed to delete product', 500);
  }
};

// ── ADMIN: Delete single product image ───────────────────────────────────────
const deleteProductImage = async (req, res) => {
  try {
    const { imageId } = req.params;
    const [rows] = await pool.query('SELECT * FROM product_images WHERE id = ?', [imageId]);
    if (!rows.length) return error(res, 'Image not found', 404);

    const img = rows[0];
    await pool.query('DELETE FROM product_images WHERE id = ?', [imageId]);

    const filePath = path.join('.', img.image_url);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);

    // If deleted was primary, set next as primary
    if (img.is_primary) {
      await pool.query(
        'UPDATE product_images SET is_primary = 1 WHERE product_id = ? ORDER BY sort_order ASC LIMIT 1',
        [img.product_id]
      );
    }

    return success(res, null, 'Image deleted');
  } catch (err) {
    return error(res, 'Failed to delete image', 500);
  }
};

// ── ADMIN: Set primary image ──────────────────────────────────────────────────
const setPrimaryImage = async (req, res) => {
  try {
    const { imageId } = req.params;
    const [rows] = await pool.query('SELECT * FROM product_images WHERE id = ?', [imageId]);
    if (!rows.length) return error(res, 'Image not found', 404);

    await pool.query('UPDATE product_images SET is_primary = 0 WHERE product_id = ?', [rows[0].product_id]);
    await pool.query('UPDATE product_images SET is_primary = 1 WHERE id = ?', [imageId]);

    return success(res, null, 'Primary image updated');
  } catch (err) {
    return error(res, 'Failed to update primary image', 500);
  }
};

// ── ADMIN: Get all products (including inactive) ──────────────────────────────
const adminGetProducts = async (req, res) => {
  try {
    const { category, search, page = 1, limit = 20 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    let where = [];
    const params = [];

    if (category) { where.push('p.category = ?'); params.push(category); }
    if (search) { where.push('p.name LIKE ?'); params.push(`%${search}%`); }

    const whereStr = where.length ? 'WHERE ' + where.join(' AND ') : '';

    const [countRows] = await pool.query(`SELECT COUNT(*) as total FROM products p ${whereStr}`, params);
    const [rows] = await pool.query(
      `SELECT p.*, pi.image_url as primary_image
       FROM products p
       LEFT JOIN product_images pi ON pi.product_id = p.id AND pi.is_primary = 1
       ${whereStr} ORDER BY p.created_at DESC LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), offset]
    );

    return success(res, {
      products: rows.map(p => ({
        ...p,
        available_sizes: parseJSON(p.available_sizes),
        available_colors: parseJSON(p.available_colors),
      })),
      pagination: { total: countRows[0].total, page: parseInt(page), limit: parseInt(limit) },
    });
  } catch (err) {
    return error(res, 'Failed to fetch products', 500);
  }
};

// ── ADMIN: Get single product (admin view, includes all images) ───────────────
const adminGetProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.query('SELECT * FROM products WHERE id = ?', [id]);
    if (!rows.length) return error(res, 'Product not found', 404);

    const product = { ...rows[0], available_sizes: parseJSON(rows[0].available_sizes), available_colors: parseJSON(rows[0].available_colors) };
    const [images] = await pool.query('SELECT * FROM product_images WHERE product_id = ? ORDER BY is_primary DESC, sort_order ASC', [id]);
    product.images = images;

    return success(res, product);
  } catch (err) {
    return error(res, 'Failed to fetch product', 500);
  }
};

module.exports = {
  getProducts, getProduct, createProduct, updateProduct, deleteProduct,
  deleteProductImage, setPrimaryImage, adminGetProducts, adminGetProduct,
};
