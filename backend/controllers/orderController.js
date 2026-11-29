const { pool } = require('../config/db');
const { success, error } = require('../utils/apiResponse');
const { generateReference } = require('../utils/generateReference');

// ── PUBLIC: Submit order ──────────────────────────────────────────────────────
const submitOrder = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    const { full_name, email, phone, delivery_address, city, state, additional_note, items } = req.body;

    if (!full_name || !email || !phone || !delivery_address || !city || !state) {
      return error(res, 'Please fill in all required fields', 400);
    }
    if (!items || !Array.isArray(items) || items.length === 0) {
      return error(res, 'Order must contain at least one item', 400);
    }

    // Validate and price items from DB
    let total_amount = 0;
    const validatedItems = [];

    for (const item of items) {
      const [rows] = await pool.query(
        'SELECT id, name, price, stock_quantity, is_active FROM products WHERE id = ?', [item.product_id]
      );
      if (!rows.length || !rows[0].is_active) {
        return error(res, `Product ID ${item.product_id} is unavailable`, 400);
      }
      const product = rows[0];
      const qty = parseInt(item.quantity) || 1;
      const subtotal = product.price * qty;
      total_amount += subtotal;

      validatedItems.push({
        product_id: product.id,
        product_name: product.name,
        product_price: product.price,
        selected_size: item.selected_size || null,
        selected_color: item.selected_color || null,
        quantity: qty,
        subtotal,
      });
    }

    await connection.beginTransaction();

    const reference_number = generateReference();

    const [orderResult] = await connection.query(
      `INSERT INTO orders (reference_number, full_name, email, phone, delivery_address, city, state, additional_note, total_amount)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [reference_number, full_name, email, phone, delivery_address, city, state, additional_note || null, total_amount]
    );

    const order_id = orderResult.insertId;

    const itemValues = validatedItems.map(i => [
      order_id, i.product_id, i.product_name, i.product_price,
      i.selected_size, i.selected_color, i.quantity, i.subtotal,
    ]);

    await connection.query(
      `INSERT INTO order_items (order_id, product_id, product_name, product_price, selected_size, selected_color, quantity, subtotal)
       VALUES ?`,
      [itemValues]
    );

    await connection.commit();
    connection.release();

    return success(res, {
      reference_number,
      total_amount,
      customer_name: full_name,
    }, 'Order submitted successfully', 201);
  } catch (err) {
    await connection.rollback();
    connection.release();
    console.error(err);
    return error(res, 'Failed to submit order', 500);
  }
};

// ── ADMIN: Get all orders ─────────────────────────────────────────────────────
const adminGetOrders = async (req, res) => {
  try {
    const { status, search, page = 1, limit = 20 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    let where = [];
    const params = [];

    if (status) { where.push('status = ?'); params.push(status); }
    if (search) {
      where.push('(reference_number LIKE ? OR full_name LIKE ? OR email LIKE ?)');
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    const whereStr = where.length ? 'WHERE ' + where.join(' AND ') : '';
    const [countRows] = await pool.query(`SELECT COUNT(*) as total FROM orders ${whereStr}`, params);
    const [rows] = await pool.query(
      `SELECT * FROM orders ${whereStr} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), offset]
    );

    return success(res, { orders: rows, pagination: { total: countRows[0].total, page: parseInt(page), limit: parseInt(limit) } });
  } catch (err) {
    return error(res, 'Failed to fetch orders', 500);
  }
};

// ── ADMIN: Get single order with items ────────────────────────────────────────
const adminGetOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.query('SELECT * FROM orders WHERE id = ?', [id]);
    if (!rows.length) return error(res, 'Order not found', 404);

    const [items] = await pool.query('SELECT * FROM order_items WHERE order_id = ?', [id]);
    return success(res, { ...rows[0], items });
  } catch (err) {
    return error(res, 'Failed to fetch order', 500);
  }
};

// ── ADMIN: Update order status ────────────────────────────────────────────────
const adminUpdateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Completed', 'Cancelled'];
    if (!validStatuses.includes(status)) return error(res, 'Invalid status', 400);
    const [result] = await pool.query('UPDATE orders SET status = ? WHERE id = ?', [status, req.params.id]);
    if (!result.affectedRows) return error(res, 'Order not found', 404);
    return success(res, null, 'Order status updated');
  } catch (err) {
    return error(res, 'Failed to update status', 500);
  }
};

// ── ADMIN: Delete order ───────────────────────────────────────────────────────
const adminDeleteOrder = async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM orders WHERE id = ?', [req.params.id]);
    if (!result.affectedRows) return error(res, 'Order not found', 404);
    return success(res, null, 'Order deleted');
  } catch (err) {
    return error(res, 'Failed to delete order', 500);
  }
};

module.exports = { submitOrder, adminGetOrders, adminGetOrder, adminUpdateOrderStatus, adminDeleteOrder };
