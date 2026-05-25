const jwt = require('jsonwebtoken');
const { AppError } = require('../utils/errors');

function authenticateAdmin(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return next(new AppError('Authentication required', 401));
  }

  const token = header.split(' ')[1];
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.admin = payload;
    next();
  } catch {
    next(new AppError('Invalid or expired token', 401));
  }
}

module.exports = { authenticateAdmin };
