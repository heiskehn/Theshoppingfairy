const { pool, withTransaction } = require('../config/db');
const { success, error } = require('../utils/apiResponse');
const { generateReference } = require('../utils/generateReference');
const { HttpError, fail } = require('../utils/httpError');
const { parsePage, pageInfo } = require('../utils/pagination');

// Stock is taken when staff confirm an order, not when a visitor submits it,
// so unpaid or fake requests cannot empty the shop.
const HOLDS_STOCK = ['Confirmed', 'Processing', 'Shipped', 'Completed'];

const asList = (value) => {
  if (Array.isArray(value)) return value;
  try { return JSON.parse(value) || []; } catch { return []; }
};

const orderQuantities = async (connection, orderId) => {
  const [rows] = await connection.query(
    `SELECT product_id, SUM(quantity) AS quantity, MAX(product_name) AS product_name
     FROM order_items WHERE order_id = ? GROUP BY product_id ORDER BY product_id`,
    [orderId]
  );
  return rows;
};

const takeStock = async (connection, orderId) => {
  for (const item of await orderQuantities(connection, orderId)) {
    const [result] = await connection.query(
      'UPDATE products SET stock_quantity = stock_quantity - ? WHERE id = ? AND stock_quantity >= ?',
      [item.quantity, item.product_id, item.quantity]
    );
    if (!result.affectedRows) {
      throw new HttpError(409, `Not enough stock for "${item.product_name}". Update its stock, then try again.`);
    }
  }
};

const returnStock = async (connection, orderId) => {
  for (const item of await orderQuantities(connection, orderId)) {
    await connection.query(
      'UPDATE products SET stock_quantity = stock_quantity + ? WHERE id = ?',
      [item.quantity, item.product_id]
    );
  }
};

const lockOrder = async (connection, id) => {
  const [rows] = await connection.query(
    'SELECT id, status, stock_deducted FROM orders WHERE id = ? FOR UPDATE', [id]
  );
  if (!rows.length) throw new HttpError(404, 'Order not found');
  return rows[0];
};

// ── PUBLIC: Submit order ──────────────────────────────────────────────────────
// Checks every item against the database. Nothing from the browser sets a price.
const validateItems = async (items) => {
  if (!Array.isArray(items) || items.length === 0) {
    throw new HttpError(400, 'Order must contain at least one item');
  }
  if (items.length > 50) throw new HttpError(400, 'Too many items in one order');

  const wanted = new Map(); // product id -> total quantity across sizes and colours
  const validated = [];

  for (const item of items) {
    const productId = Number(item?.product_id);
    const quantity = item?.quantity === undefined ? 1 : Number(item.quantity);
    if (!Number.isInteger(productId) || productId < 1) throw new HttpError(400, 'Invalid product');
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 1000) {
      throw new HttpError(400, 'Quantity must be a whole number of 1 or more');
    }

    const [rows] = await pool.query(
      `SELECT id, name, price, stock_quantity, is_active, available_sizes, available_colors
       FROM products WHERE id = ?`, [productId]
    );
    if (!rows.length || !rows[0].is_active) {
      throw new HttpError(400, 'An item in your bag is no longer available');
    }
    const product = rows[0];

    const total = (wanted.get(productId) || 0) + quantity;
    wanted.set(productId, total);
    if (total > product.stock_quantity) {
      throw new HttpError(400, product.stock_quantity > 0
        ? `Only ${product.stock_quantity} of "${product.name}" left in stock`
        : `"${product.name}" is sold out`);
    }

    for (const [label, chosen, options] of [
      ['size', item.selected_size, asList(product.available_sizes)],
      ['colour', item.selected_color, asList(product.available_colors)],
    ]) {
      if (options.length && !options.includes(chosen)) {
        throw new HttpError(400, `Please choose an available ${label} for "${product.name}"`);
      }
    }

    validated.push({
      product_id: product.id,
      product_name: product.name,
      product_price: product.price,
      selected_size: item.selected_size || null,
      selected_color: item.selected_color || null,
      quantity,
      subtotal: Number(product.price) * quantity,
    });
  }
  return validated;
};

const submitOrder = async (req, res) => {
  try {
    const { full_name, email, phone, delivery_address, city, state, additional_note, items } = req.body;

    if (!full_name || !email || !phone || !delivery_address || !city || !state) {
      throw new HttpError(400, 'Please fill in all required fields');
    }

    const validatedItems = await validateItems(items);
    const total_amount = validatedItems.reduce((sum, i) => sum + i.subtotal, 0);
    const reference_number = generateReference();

    await withTransaction(async (connection) => {
      const [orderResult] = await connection.query(
        `INSERT INTO orders (reference_number, full_name, email, phone, delivery_address, city, state, additional_note, total_amount)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [reference_number, full_name, email, phone, delivery_address, city, state, additional_note || null, total_amount]
      );

      const itemValues = validatedItems.map(i => [
        orderResult.insertId, i.product_id, i.product_name, i.product_price,
        i.selected_size, i.selected_color, i.quantity, i.subtotal,
      ]);

      await connection.query(
        `INSERT INTO order_items (order_id, product_id, product_name, product_price, selected_size, selected_color, quantity, subtotal)
         VALUES ?`,
        [itemValues]
      );
    });

    return success(res, {
      reference_number,
      total_amount,
      customer_name: full_name,
    }, 'Order submitted successfully', 201);
  } catch (err) {
    return fail(res, err, 'Failed to submit order');
  }
};

// ── ADMIN: Get all orders ─────────────────────────────────────────────────────
const adminGetOrders = async (req, res) => {
  try {
    const { status, search } = req.query;
    const paging = parsePage(req.query, 20);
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
      [...params, paging.limit, paging.offset]
    );

    return success(res, { orders: rows, pagination: pageInfo(countRows[0].total, paging) });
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
    if (!validStatuses.includes(status)) throw new HttpError(400, 'Invalid status');

    await withTransaction(async (connection) => {
      const order = await lockOrder(connection, req.params.id);
      const shouldHold = HOLDS_STOCK.includes(status);

      if (shouldHold && !order.stock_deducted) await takeStock(connection, order.id);
      if (!shouldHold && order.stock_deducted) await returnStock(connection, order.id);

      await connection.query(
        'UPDATE orders SET status = ?, stock_deducted = ? WHERE id = ?',
        [status, shouldHold, order.id]
      );
    });

    return success(res, null, 'Order status updated');
  } catch (err) {
    return fail(res, err, 'Failed to update status');
  }
};

// ── ADMIN: Delete order ───────────────────────────────────────────────────────
const adminDeleteOrder = async (req, res) => {
  try {
    await withTransaction(async (connection) => {
      const order = await lockOrder(connection, req.params.id);
      // Shipped or completed goods have left the shop, so only unsent orders give stock back.
      if (order.stock_deducted && ['Confirmed', 'Processing'].includes(order.status)) {
        await returnStock(connection, order.id);
      }
      await connection.query('DELETE FROM orders WHERE id = ?', [order.id]);
    });
    return success(res, null, 'Order deleted');
  } catch (err) {
    return fail(res, err, 'Failed to delete order');
  }
};

module.exports = { submitOrder, adminGetOrders, adminGetOrder, adminUpdateOrderStatus, adminDeleteOrder };
