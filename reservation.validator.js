const { body, param } = require('express-validator');

const createReservationRules = [
  body('customer_name').trim().notEmpty(),
  body('table_id').isInt({ min: 1 }),
  body('date').matches(/^\d{4}-\d{2}-\d{2}$/).withMessage('Date must be YYYY-MM-DD'),
  body('time').matches(/^\d{2}:\d{2}$/).withMessage('Time must be HH:MM'),
  body('guests_count').isInt({ min: 1 }),
  body('status').optional().isIn(['confirmed', 'cancelled', 'completed']),
];

const updateReservationRules = [
  param('id').isInt({ min: 1 }),
  body('customer_name').optional().trim().notEmpty(),
  body('table_id').optional().isInt({ min: 1 }),
  body('date').optional().matches(/^\d{4}-\d{2}-\d{2}$/),
  body('time').optional().matches(/^\d{2}:\d{2}$/),
  body('guests_count').optional().isInt({ min: 1 }),
  body('status').optional().isIn(['confirmed', 'cancelled', 'completed']),
];

const reservationIdRules = [param('id').isInt({ min: 1 })];

module.exports = { createReservationRules, updateReservationRules, reservationIdRules };
