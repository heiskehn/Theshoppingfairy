const { pool } = require('../config/db');
const { success, error } = require('../utils/apiResponse');
const { generateReference } = require('../utils/generateReference');
const { HttpError, fail } = require('../utils/httpError');
const { parsePage, pageInfo } = require('../utils/pagination');
const { parseBool, parseAmount, requiredText } = require('../utils/fields');
const path = require('path');
const fs = require('fs');

const isWebLink = (value) => /^https?:\/\//i.test(value);

// Only fields that were actually sent are returned, so an update never wipes the rest.
const readStoreProductFields = (body) => {
  const readers = {
    name: v => requiredText(v, 'Name'),
    store_name: v => requiredText(v, 'Store name'),
    store_link: v => {
      if (v && !isWebLink(v)) throw new HttpError(400, 'Store link must start with http:// or https://');
      return v || null;
    },
    category: v => v || null,
    estimated_price: v => (v === '' || v === null || v === 'null' ? null : parseAmount(v, 'Estimated price')),
    is_active: v => parseBool(v, 'Active'),
  };
  return Object.fromEntries(
    Object.entries(readers)
      .filter(([key]) => body[key] !== undefined)
      .map(([key, read]) => [key, read(body[key])])
  );
};

// ── PUBLIC ────────────────────────────────────────────────────────────────────
const getOtherStoreProducts = async (req, res) => {
  try {
    const { category, search } = req.query;
    const paging = parsePage(req.query, 12);
    let where = ['is_active = 1'];
    const params = [];

    if (category) { where.push('category = ?'); params.push(category); }
    if (search) { where.push('(name LIKE ? OR store_name LIKE ?)'); params.push(`%${search}%`, `%${search}%`); }

    const whereStr = 'WHERE ' + where.join(' AND ');
    const [countRows] = await pool.query(`SELECT COUNT(*) as total FROM other_store_products ${whereStr}`, params);
    const [rows] = await pool.query(
      `SELECT * FROM other_store_products ${whereStr} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      [...params, paging.limit, paging.offset]
    );

    return success(res, { products: rows, pagination: pageInfo(countRows[0].total, paging) });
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
    const paging = parsePage(req.query, 20);
    const [countRows] = await pool.query('SELECT COUNT(*) as total FROM other_store_products');
    const [rows] = await pool.query('SELECT * FROM other_store_products ORDER BY created_at DESC LIMIT ? OFFSET ?', [paging.limit, paging.offset]);
    return success(res, { products: rows, pagination: pageInfo(countRows[0].total, paging) });
  } catch (err) {
    return error(res, 'Failed to fetch products', 500);
  }
};

const createOtherStoreProduct = async (req, res) => {
  try {
    const { name, store_name } = req.body;
    if (!name || !store_name) throw new HttpError(400, 'Name and store name are required');

    const fields = readStoreProductFields(req.body);
    fields.image_url = req.file ? `/uploads/other-stores/${req.file.filename}` : null;

    const [result] = await pool.query('INSERT INTO other_store_products SET ?', [fields]);
    const [newProduct] = await pool.query('SELECT * FROM other_store_products WHERE id = ?', [result.insertId]);
    return success(res, newProduct[0], 'Product created', 201);
  } catch (err) {
    return fail(res, err, 'Failed to create product');
  }
};

const updateOtherStoreProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const [existing] = await pool.query('SELECT * FROM other_store_products WHERE id = ?', [id]);
    if (!existing.length) throw new HttpError(404, 'Product not found');

    const fields = readStoreProductFields(req.body || {});
    if (req.file) fields.image_url = `/uploads/other-stores/${req.file.filename}`;

    if (Object.keys(fields).length) {
      await pool.query('UPDATE other_store_products SET ? WHERE id = ?', [fields, id]);
    }
    // Remove the old picture only after the new one is saved
    if (req.file && existing[0].image_url) {
      const oldPath = path.join('.', existing[0].image_url);
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
    }

    const [updated] = await pool.query('SELECT * FROM other_store_products WHERE id = ?', [id]);
    return success(res, updated[0], 'Product updated');
  } catch (err) {
    return fail(res, err, 'Failed to update product');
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
    const { status, urgency } = req.query;
    const paging = parsePage(req.query, 20);
    let where = [];
    const params = [];
    if (status) { where.push('status = ?'); params.push(status); }
    if (urgency) { where.push('urgency = ?'); params.push(urgency); }
    const whereStr = where.length ? 'WHERE ' + where.join(' AND ') : '';

    const [countRows] = await pool.query(`SELECT COUNT(*) as total FROM other_store_requests ${whereStr}`, params);
    const [rows] = await pool.query(
      `SELECT * FROM other_store_requests ${whereStr} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      [...params, paging.limit, paging.offset]
    );
    return success(res, { requests: rows, pagination: pageInfo(countRows[0].total, paging) });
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
