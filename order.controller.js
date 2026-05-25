const orderService = require('../services/order.service');

async function list(req, res, next) {
  try {
    const data = await orderService.getAllOrders();
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function getById(req, res, next) {
  try {
    const data = await orderService.getOrderById(Number(req.params.id));
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const data = await orderService.placeOrder(req.body);
    res.status(201).json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function updateStatus(req, res, next) {
  try {
    const data = await orderService.updateOrderStatus(
      Number(req.params.id),
      req.body.status
    );
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

module.exports = { list, getById, create, updateStatus };
