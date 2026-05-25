const { body, param } = require('express-validator');

const createInventoryRules = [
  body('name').trim().notEmpty(),
  body('quantity_in_stock').isFloat({ min: 0 }),
  body('unit').trim().notEmpty(),
  body('low_stock_limit').optional().isFloat({ min: 0 }),
];

const updateInventoryRules = [
  param('id').isInt({ min: 1 }),
  body('name').optional().trim().notEmpty(),
  body('quantity_in_stock').optional().isFloat({ min: 0 }),
  body('unit').optional().trim().notEmpty(),
  body('low_stock_limit').optional().isFloat({ min: 0 }),
];

const inventoryIdRules = [param('id').isInt({ min: 1 })];

module.exports = { createInventoryRules, updateInventoryRules, inventoryIdRules };
