const { body } = require('express-validator');

const createTableRules = [
  body('table_number').isInt({ min: 1 }).withMessage('Table number is required'),
  body('capacity').isInt({ min: 1 }).withMessage('Capacity must be at least 1'),
  body('status')
    .optional()
    .isIn(['available', 'reserved', 'occupied']),
];

module.exports = { createTableRules };
