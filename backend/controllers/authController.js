const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');
const { success, error } = require('../utils/apiResponse');

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return error(res, 'Email and password are required', 400);

    const [rows] = await pool.query('SELECT * FROM admins WHERE email = ?', [email]);
    if (!rows.length) return error(res, 'Invalid credentials', 401);

    const admin = rows[0];
    const valid = await bcrypt.compare(password, admin.password_hash);
    if (!valid) return error(res, 'Invalid credentials', 401);




    const token = jwt.sign(
      { id: admin.id, email: admin.email, username: admin.username },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    return success(res, {
      token,
      admin: { id: admin.id, username: admin.username, email: admin.email },
    }, 'Login successful');
  } catch (err) {
    console.error(err);
    return error(res, 'Login failed', 500);
  }

};

const getProfile = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT id, username, email, created_at FROM admins WHERE id = ?', [req.admin.id]);
    if (!rows.length) return error(res, 'Admin not found', 404);
    return success(res, rows[0]);
  } catch (err) {
    return error(res, 'Failed to fetch profile', 500);
  }
};

const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) return error(res, 'Both passwords are required', 400);
    if (typeof newPassword !== 'string' || newPassword.length < 8) return error(res, 'New password must be at least 8 characters', 400);

    const [rows] = await pool.query('SELECT * FROM admins WHERE id = ?', [req.admin.id]);
    const admin = rows[0];
    const valid = await bcrypt.compare(currentPassword, admin.password_hash);
    if (!valid) return error(res, 'Current password is incorrect', 400);

    const hash = await bcrypt.hash(newPassword, 12);
    await pool.query('UPDATE admins SET password_hash = ? WHERE id = ?', [hash, req.admin.id]);

    return success(res, null, 'Password updated successfully');
  } catch (err) {
    return error(res, 'Failed to update password', 500);
  }
};

module.exports = { login, getProfile, changePassword };
