const { body } = require('express-validator');

const loginRules = [
  body('username').trim().notEmpty(),
  body('password').notEmpty(),
];

module.exports = { loginRules };
