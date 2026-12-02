const { pool } = require('../config/db');
const { success, error } = require('../utils/apiResponse');
const { generateReference } = require('../utils/generateReference');
const { parsePage, pageInfo } = require('../utils/pagination');

// ── PUBLIC: Submit personal shopper request ───────────────────────────────────
const submitRequest = async (req, res) => {
  try {
    const { full_name, email, phone, delivery_address, city, state,
            what_they_want, product_link, category, budget_min, budget_max, urgency } = req.body;

    if (!full_name || !email || !phone || !delivery_address || !city || !state || !what_they_want) {
      return error(res, 'Please fill in all required fields', 400);
    }

    if (product_link && !/^https?:\/\//i.test(product_link)) {
      return error(res, 'Product link must start with http:// or https://', 400);
    }

    const reference_number = generateReference();

    await pool.query(
      `INSERT INTO personal_shopper_requests
       (reference_number, full_name, email, phone, delivery_address, city, state,
        what_they_want, product_link, category, budget_min, budget_max, urgency)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [reference_number, full_name, email, phone, delivery_address, city, state,
       what_they_want, product_link || null, category || null,
       budget_min ? parseFloat(budget_min) : null,
       budget_max ? parseFloat(budget_max) : null,
       urgency || 'Normal']
    );

    return success(res, { reference_number }, 'Personal shopper request submitted successfully', 201);
  } catch (err) {
    console.error(err);
    return error(res, 'Failed to submit request', 500);
  }
};

// ── ADMIN: Get all personal shopper requests ──────────────────────────────────
const adminGetRequests = async (req, res) => {
  try {
    const { status, urgency } = req.query;
    const paging = parsePage(req.query, 20);
    let where = [];
    const params = [];

    if (status) { where.push('status = ?'); params.push(status); }
    if (urgency) { where.push('urgency = ?'); params.push(urgency); }

    const whereStr = where.length ? 'WHERE ' + where.join(' AND ') : '';
    const [countRows] = await pool.query(`SELECT COUNT(*) as total FROM personal_shopper_requests ${whereStr}`, params);
    const [rows] = await pool.query(
      `SELECT * FROM personal_shopper_requests ${whereStr} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      [...params, paging.limit, paging.offset]
    );

    return success(res, { requests: rows, pagination: pageInfo(countRows[0].total, paging) });
  } catch (err) {
    return error(res, 'Failed to fetch requests', 500);
  }
};

// ── ADMIN: Get single request ─────────────────────────────────────────────────
const adminGetRequest = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM personal_shopper_requests WHERE id = ?', [req.params.id]);
    if (!rows.length) return error(res, 'Request not found', 404);
    return success(res, rows[0]);
  } catch (err) {
    return error(res, 'Failed to fetch request', 500);
  }
};

// ── ADMIN: Update status ──────────────────────────────────────────────────────
const adminUpdateStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['Pending', 'Confirmed', 'Processing', 'Completed', 'Cancelled'];
    if (!validStatuses.includes(status)) return error(res, 'Invalid status', 400);
    const [result] = await pool.query('UPDATE personal_shopper_requests SET status = ? WHERE id = ?', [status, req.params.id]);
    if (!result.affectedRows) return error(res, 'Request not found', 404);
    return success(res, null, 'Status updated');
  } catch (err) {
    return error(res, 'Failed to update status', 500);
  }
};

// ── ADMIN: Delete request ─────────────────────────────────────────────────────
const adminDeleteRequest = async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM personal_shopper_requests WHERE id = ?', [req.params.id]);
    if (!result.affectedRows) return error(res, 'Request not found', 404);
    return success(res, null, 'Request deleted');
  } catch (err) {
    return error(res, 'Failed to delete request', 500);
  }
};

module.exports = { submitRequest, adminGetRequests, adminGetRequest, adminUpdateStatus, adminDeleteRequest };
