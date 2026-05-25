const { AppError } = require('../utils/errors');

function requireFields(fields) {
  return (req, res, next) => {
    const missing = fields.filter((f) => req.body[f] === undefined || req.body[f] === '');
    if (missing.length) {
      return next(new AppError(`Missing required fields: ${missing.join(', ')}`, 400));
    }
    next();
  };
}

function requireAdmin(req, res, next) {
  const { verifyJwt } = require('../utils/crypto');
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    return next(new AppError('Authentication required', 401));
  }
  try {
    req.admin = verifyJwt(header.slice(7), process.env.JWT_SECRET);
    next();
  } catch {
    next(new AppError('Invalid or expired token', 401));
  }
}

module.exports = { requireFields, requireAdmin };
