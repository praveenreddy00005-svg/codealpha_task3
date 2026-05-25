const { body, param } = require('express-validator');

const createMenuRules = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('description').optional().isString(),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('category').trim().notEmpty().withMessage('Category is required'),
  body('is_available').optional().isBoolean(),
  body('inventory_item_id').optional().isInt({ min: 1 }),
];

const updateMenuRules = [
  param('id').isInt({ min: 1 }),
  body('name').optional().trim().notEmpty(),
  body('description').optional().isString(),
  body('price').optional().isFloat({ min: 0 }),
  body('category').optional().trim().notEmpty(),
  body('is_available').optional().isBoolean(),
  body('inventory_item_id').optional().isInt({ min: 1 }),
];

const menuIdRules = [param('id').isInt({ min: 1 })];

module.exports = { createMenuRules, updateMenuRules, menuIdRules };
