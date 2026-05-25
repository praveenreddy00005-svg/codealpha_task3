const { getDb } = require('../config/database');
const { AppError } = require('../utils/errors');
const { verifyPassword, signJwt } = require('../utils/crypto');

function login(username, password) {
  const admin = getDb().admins.find((a) => a.username === username);
  if (!admin) throw new AppError('Invalid credentials', 401);

  if (!verifyPassword(password, admin.password_hash)) {
    throw new AppError('Invalid credentials', 401);
  }

  const token = signJwt(
    { id: admin.id, username: admin.username },
    process.env.JWT_SECRET,
    process.env.JWT_EXPIRES_IN || '24h'
  );

  return {
    token,
    expires_in: process.env.JWT_EXPIRES_IN || '24h',
    admin: { id: admin.id, username: admin.username },
  };
}

module.exports = { login };
