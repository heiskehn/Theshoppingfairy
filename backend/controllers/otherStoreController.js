const { pool } = require('../config/db');
const { success, error } = require('../utils/apiResponse');
const { generateReference } = require('../utils/generateReference');
const path = require('path');
const fs = require('fs');

// ── PUBLIC ────────────────────────────────────────────────────────────────────
const getOtherStoreProducts = async (req, res) => {
  try {
    const { category, search, page = 1, limit = 12 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    let where = ['is_active = 1'];
    const params = [];

    if (category) { where.push('category = ?'); params.push(category); }
    if (search) { where.push('(name LIKE ? OR store_name LIKE ?)'); params.push(`%${search}%`, `%${search}%`); }

    const whereStr = 'WHERE ' + where.join(' AND ');
    const [countRows] = await pool.query(`SELECT COUNT(*) as total FROM other_store_products ${whereStr}`, params);
    const [rows] = await pool.query(
      `SELECT * FROM other_store_products ${whereStr} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), offset]
    );

    return success(res, {
      products: rows,
      pagination: { total: countRows[0].total, page: parseInt(page), limit: parseInt(limit) },
    });
  } catch (err) {
    return error(res, 'Failed to fetch store products', 500);
  }
};

const getOtherStoreProduct = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM other_store_products WHERE id = ? AND is_active = 1', [req.params.id]);
    if (!rows.length) return error(res, 'Product not found', 404);
    return success(res, rows[0]);
  } catch (err) {
    return error(res, 'Failed to fetch product', 500);
  }
};

// ── PUBLIC: Submit "Get it for me" request ────────────────────────────────────
const submitOtherStoreRequest = async (req, res) => {
  try {
    const { product_id, full_name, email, phone, delivery_address, city, state,
            selected_size, selected_color, additional_details, urgency } = req.body;

    if (!full_name || !email || !phone || !delivery_address || !city || !state) {
      return error(res, 'Please fill in all required fields', 400);
    }

    // Get product snapshot
    let product_name = null, store_name = null, store_link = null;
    if (product_id) {
      const [rows] = await pool.query('SELECT name, store_name, store_link FROM other_store_products WHERE id = ?', [product_id]);
      if (rows.length) { product_name = rows[0].name; store_name = rows[0].store_name; store_link = rows[0].store_link; }
    }

    const reference_number = generateReference();

    await pool.query(
      `INSERT INTO other_store_requests
       (reference_number, product_id, product_name, store_name, store_link, full_name, email, phone,
        delivery_address, city, state, selected_size, selected_color, additional_details, urgency)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [reference_number, product_id || null, product_name, store_name, store_link,
       full_name, email, phone, delivery_address, city, state,
       selected_size || null, selected_color || null, additional_details || null,
       urgency || 'Normal']
    );

    return success(res, { reference_number }, 'Request submitted successfully', 201);
  } catch (err) {
    console.error(err);
    return error(res, 'Failed to submit request', 500);
  }
};

// ── ADMIN ─────────────────────────────────────────────────────────────────────
const adminGetOtherStoreProducts = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const [countRows] = await pool.query('SELECT COUNT(*) as total FROM other_store_products');
    const [rows] = await pool.query('SELECT * FROM other_store_products ORDER BY created_at DESC LIMIT ? OFFSET ?', [parseInt(limit), offset]);
    return success(res, { products: rows, pagination: { total: countRows[0].total, page: parseInt(page), limit: parseInt(limit) } });
  } catch (err) {
    return error(res, 'Failed to fetch products', 500);
  }
};

const createOtherStoreProduct = async (req, res) => {
  try {
    const { name, store_name, store_link, category, estimated_price } = req.body;
    if (!name || !store_name) return error(res, 'Name and store name are required', 400);

    const image_url = req.file ? `/uploads/other-stores/${req.file.filename}` : null;

    const [result] = await pool.query(
      'INSERT INTO other_store_products (name, store_name, store_link, image_url, category, estimated_price) VALUES (?, ?, ?, ?, ?, ?)',
      [name, store_name, store_link || null, image_url, category || null, estimated_price ? parseFloat(estimated_price) : null]
    );

    const [newProduct] = await pool.query('SELECT * FROM other_store_products WHERE id = ?', [result.insertId]);
    return success(res, newProduct[0], 'Product created', 201);
  } catch (err) {
    return error(res, 'Failed to create product', 500);
  }
};

const updateOtherStoreProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, store_name, store_link, category, estimated_price, is_active } = req.body;
    const [existing] = await pool.query('SELECT * FROM other_store_products WHERE id = ?', [id]);
    if (!existing.length) return error(res, 'Product not found', 404);

    let image_url = existing[0].image_url;
    if (req.file) {
      if (image_url) {
        const oldPath = path.join('.', image_url);
        if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      }
      image_url = `/uploads/other-stores/${req.file.filename}`;
    }

    await pool.query(
      'UPDATE other_store_products SET name=?, store_name=?, store_link=?, image_url=?, category=?, estimated_price=?, is_active=? WHERE id=?',
      [name, store_name, store_link || null, image_url, category || null, estimated_price ? parseFloat(estimated_price) : null, is_active !== undefined ? is_active : 1, id]
    );

    const [updated] = await pool.query('SELECT * FROM other_store_products WHERE id = ?', [id]);
    return success(res, updated[0], 'Product updated');
  } catch (err) {
    return error(res, 'Failed to update product', 500);
  }
};

const deleteOtherStoreProduct = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT image_url FROM other_store_products WHERE id = ?', [req.params.id]);
    if (!rows.length) return error(res, 'Product not found', 404);
    if (rows[0].image_url) {
      const filePath = path.join('.', rows[0].image_url);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }
    await pool.query('DELETE FROM other_store_products WHERE id = ?', [req.params.id]);
    return success(res, null, 'Product deleted');
  } catch (err) {
    return error(res, 'Failed to delete product', 500);
  }
};

// ── ADMIN: Other store requests ───────────────────────────────────────────────
const adminGetRequests = async (req, res) => {
  try {
    const { status, urgency, page = 1, limit = 20 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    let where = [];
    const params = [];
    if (status) { where.push('status = ?'); params.push(status); }
    if (urgency) { where.push('urgency = ?'); params.push(urgency); }
    const whereStr = where.length ? 'WHERE ' + where.join(' AND ') : '';

    const [countRows] = await pool.query(`SELECT COUNT(*) as total FROM other_store_requests ${whereStr}`, params);
    const [rows] = await pool.query(
      `SELECT * FROM other_store_requests ${whereStr} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), offset]
    );
    return success(res, { requests: rows, pagination: { total: countRows[0].total, page: parseInt(page), limit: parseInt(limit) } });
  } catch (err) {
    return error(res, 'Failed to fetch requests', 500);
  }
};

const adminGetRequest = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM other_store_requests WHERE id = ?', [req.params.id]);
    if (!rows.length) return error(res, 'Request not found', 404);
    return success(res, rows[0]);
  } catch (err) {
    return error(res, 'Failed to fetch request', 500);
  }
};

const adminUpdateRequestStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['Pending', 'Confirmed', 'Processing', 'Completed', 'Cancelled'];
    if (!validStatuses.includes(status)) return error(res, 'Invalid status', 400);
    await pool.query('UPDATE other_store_requests SET status = ? WHERE id = ?', [status, req.params.id]);
    return success(res, null, 'Status updated');
  } catch (err) {
    return error(res, 'Failed to update status', 500);
  }
};

const adminDeleteRequest = async (req, res) => {
  try {
    await pool.query('DELETE FROM other_store_requests WHERE id = ?', [req.params.id]);
    return success(res, null, 'Request deleted');
  } catch (err) {
    return error(res, 'Failed to delete request', 500);
  }
};

module.exports = {
  getOtherStoreProducts, getOtherStoreProduct, submitOtherStoreRequest,
  adminGetOtherStoreProducts, createOtherStoreProduct, updateOtherStoreProduct,
  deleteOtherStoreProduct, adminGetRequests, adminGetRequest,
  adminUpdateRequestStatus, adminDeleteRequest,
};
