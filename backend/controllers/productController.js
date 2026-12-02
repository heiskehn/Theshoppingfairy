const { pool } = require('../config/db');
const { success, error } = require('../utils/apiResponse');
const { HttpError, fail } = require('../utils/httpError');
const { parsePage, pageInfo } = require('../utils/pagination');
const { parseBool, parseAmount, parseCount, requiredText, parseList, parseSwatches } = require('../utils/fields');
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

const parseObject = (val) => {
  if (!val) return {};
  if (typeof val === 'object') return val;
  try { return JSON.parse(val) || {}; } catch { return {}; }
};

// Database row -> API shape
const present = (p) => ({
  ...p,
  available_sizes: parseJSON(p.available_sizes),
  available_colors: parseJSON(p.available_colors),
  color_swatches: parseObject(p.color_swatches),
});

const CATEGORIES = ['Clothes', 'Bags', 'Shoes', 'Wrist Watches'];

// Only fields that were actually sent are returned, so an update never wipes the rest.
const readProductFields = (body) => {
  const readers = {
    name: v => requiredText(v, 'Name'),
    category: v => {
      if (!CATEGORIES.includes(v)) throw new HttpError(400, 'Choose a valid category');
      return v;
    },
    type: v => v || null,
    price: v => parseAmount(v, 'Price'),
    description: v => v || null,
    stock_quantity: v => parseCount(v, 'Stock quantity'),
    available_sizes: v => JSON.stringify(parseList(v, 'Sizes')),
    available_colors: v => JSON.stringify(parseList(v, 'Colours')),
    color_swatches: v => JSON.stringify(parseSwatches(v)),
    is_active: v => parseBool(v, 'Active'),
  };
  return Object.fromEntries(
    Object.entries(readers)
      .filter(([key]) => body[key] !== undefined)
      .map(([key, read]) => [key, read(body[key])])
  );
};

// ── PUBLIC: List products with filters ───────────────────────────────────────
const getProducts = async (req, res) => {
  try {
    const { category, minPrice, maxPrice, size, color, search } = req.query;
    const paging = parsePage(req.query, 12);

    let where = ['p.is_active = 1'];
    const params = [];

    if (category) { where.push('p.category = ?'); params.push(category); }
    if (minPrice) { where.push('p.price >= ?'); params.push(parseFloat(minPrice)); }
    if (maxPrice) { where.push('p.price <= ?'); params.push(parseFloat(maxPrice)); }
    if (search) {
      where.push('(p.name LIKE ? OR p.description LIKE ?)');
      params.push(`%${search}%`, `%${search}%`);
    }

    // Filter in SQL so that totals and page numbers match what is shown
    if (size) { where.push('JSON_CONTAINS(p.available_sizes, JSON_QUOTE(?))'); params.push(String(size)); }
    if (color) { where.push('JSON_CONTAINS(p.available_colors, JSON_QUOTE(?))'); params.push(String(color)); }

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
      [...params, paging.limit, paging.offset]
    );

    return success(res, { products: rows.map(present), pagination: pageInfo(total, paging) });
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

    const product = present(rows[0]);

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

    product.related = related.map(present);

    return success(res, product);
  } catch (err) {
    console.error(err);
    return error(res, 'Failed to fetch product', 500);
  }
};

// ── ADMIN: Create product ────────────────────────────────────────────────────
const createProduct = async (req, res) => {
  try {
    const { name, category, price } = req.body;
    if (!name || !category || !price) throw new HttpError(400, 'Name, category, and price are required');

    const fields = readProductFields({
      stock_quantity: 0, available_sizes: [], available_colors: [], ...req.body,
    });

    const [result] = await pool.query('INSERT INTO products SET ?', [fields]);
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
    return success(res, present(newProduct[0]), 'Product created successfully', 201);
  } catch (err) {
    return fail(res, err, 'Failed to create product');
  }
};

// ── ADMIN: Update product ────────────────────────────────────────────────────
const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const [existing] = await pool.query('SELECT id FROM products WHERE id = ?', [id]);
    if (!existing.length) throw new HttpError(404, 'Product not found');

    const fields = readProductFields(req.body || {});
    if (Object.keys(fields).length) {
      await pool.query('UPDATE products SET ? WHERE id = ?', [fields, id]);
    }

    // Handle new images if uploaded
    if (req.files && req.files.length > 0) {
      const [images] = await pool.query('SELECT is_primary, sort_order FROM product_images WHERE product_id = ?', [id]);
      const hasPrimary = images.some(i => i.is_primary);
      const lastOrder = Math.max(0, ...images.map(i => i.sort_order));

      const imageValues = req.files.map((file, i) => [
        id,
        buildImageUrl(file.filename),
        !hasPrimary && i === 0 ? 1 : 0,
        lastOrder + i + 1,
      ]);
      await pool.query(
        'INSERT INTO product_images (product_id, image_url, is_primary, sort_order) VALUES ?',
        [imageValues]
      );
    }

    const [updated] = await pool.query('SELECT * FROM products WHERE id = ?', [id]);
    return success(res, present(updated[0]), 'Product updated successfully');
  } catch (err) {
    return fail(res, err, 'Failed to update product');
  }
};

// ── ADMIN: Delete product ────────────────────────────────────────────────────
const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    // Get images to delete files
    const [images] = await pool.query('SELECT image_url FROM product_images WHERE product_id = ?', [id]);
    
    const [[{ ordered }]] = await pool.query('SELECT COUNT(*) AS ordered FROM order_items WHERE product_id = ?', [id]);
    if (ordered) return error(res, 'This product is on an order, so it cannot be deleted. Hide it instead.', 409);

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
    const { category, search } = req.query;
    const paging = parsePage(req.query, 20);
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
      [...params, paging.limit, paging.offset]
    );

    return success(res, { products: rows.map(present), pagination: pageInfo(countRows[0].total, paging) });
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

    const product = present(rows[0]);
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
