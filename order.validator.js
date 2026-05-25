const { body, param } = require('express-validator');

const createOrderRules = [
  body('customer_name').trim().notEmpty().withMessage('Customer name is required'),
  body('table_id').isInt({ min: 1 }).withMessage('Valid table_id is required'),
  body('items').isArray({ min: 1 }).withMessage('At least one item is required'),
  body('items.*.menu_item_id').isInt({ min: 1 }),
  body('items.*.quantity').isInt({ min: 1 }),
];

const updateOrderRules = [
  param('id').isInt({ min: 1 }),
  body('status')
    .isIn(['pending', 'preparing', 'served', 'completed'])
    .withMessage('Invalid order status'),
];

const orderIdRules = [param('id').isInt({ min: 1 })];

module.exports = { createOrderRules, updateOrderRules, orderIdRules };
