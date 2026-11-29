const { pool } = require('../config/db');
const { success, error } = require('../utils/apiResponse');

const getDashboardStats = async (req, res) => {
  try {
    const [[products]] = await pool.query('SELECT COUNT(*) as count FROM products WHERE is_active = 1');
    const [[totalOrders]] = await pool.query('SELECT COUNT(*) as count FROM orders');
    const [[pendingOrders]] = await pool.query("SELECT COUNT(*) as count FROM orders WHERE status = 'Pending'");
    const [[pendingPersonal]] = await pool.query("SELECT COUNT(*) as count FROM personal_shopper_requests WHERE status = 'Pending'");
    const [[pendingOtherStore]] = await pool.query("SELECT COUNT(*) as count FROM other_store_requests WHERE status = 'Pending'");
    const [[urgentPersonal]] = await pool.query("SELECT COUNT(*) as count FROM personal_shopper_requests WHERE urgency = 'Urgent' AND status = 'Pending'");
    const [[urgentOtherStore]] = await pool.query("SELECT COUNT(*) as count FROM other_store_requests WHERE urgency = 'Urgent' AND status = 'Pending'");
    const [[totalRevenue]] = await pool.query("SELECT COALESCE(SUM(total_amount), 0) as total FROM orders WHERE status NOT IN ('Cancelled')");

    // Recent orders
    const [recentOrders] = await pool.query(
      'SELECT id, reference_number, full_name, total_amount, status, created_at FROM orders ORDER BY created_at DESC LIMIT 5'
    );
    const [recentPersonal] = await pool.query(
      'SELECT id, reference_number, full_name, urgency, status, created_at FROM personal_shopper_requests ORDER BY created_at DESC LIMIT 5'
    );
    const [recentOtherStore] = await pool.query(
      'SELECT id, reference_number, full_name, urgency, status, created_at FROM other_store_requests ORDER BY created_at DESC LIMIT 5'
    );

    return success(res, {
      stats: {
        totalProducts: products.count,
        totalOrders: totalOrders.count,
        pendingOrders: pendingOrders.count,
        pendingPersonalShopperRequests: pendingPersonal.count,
        pendingOtherStoreRequests: pendingOtherStore.count,
        urgentPersonalShopperRequests: urgentPersonal.count,
        urgentOtherStoreRequests: urgentOtherStore.count,
        totalRevenue: parseFloat(totalRevenue.total),
      },
      recentOrders,
      recentPersonalShopperRequests: recentPersonal,
      recentOtherStoreRequests: recentOtherStore,
    });
  } catch (err) {
    console.error(err);
    return error(res, 'Failed to fetch dashboard stats', 500);
  }
};

module.exports = { getDashboardStats };
