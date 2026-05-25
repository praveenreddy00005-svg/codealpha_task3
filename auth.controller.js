const authService = require('../services/auth.service');

async function login(req, res, next) {
  try {
    const data = await authService.login(req.body.username, req.body.password);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

module.exports = { login };
