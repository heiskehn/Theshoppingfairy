const jwt = require('jsonwebtoken');
const { error } = require('../utils/apiResponse');

const protect = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return error(res, 'Unauthorized. No token provided.', 401);
  }
  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.admin = decoded;
    next();
  } catch (err) {
    return error(res, 'Unauthorized. Invalid or expired token.', 401);
  }
};

module.exports = { protect };
