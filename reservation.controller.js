const reservationService = require('../services/reservation.service');

async function list(req, res, next) {
  try {
    const data = await reservationService.getAllReservations();
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const data = await reservationService.createReservation(req.body);
    res.status(201).json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    const data = await reservationService.updateReservation(
      Number(req.params.id),
      req.body
    );
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

module.exports = { list, create, update };
