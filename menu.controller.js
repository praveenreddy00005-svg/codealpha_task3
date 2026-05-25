const menuService = require('../services/menu.service');

async function list(req, res, next) {
  try {
    const data = await menuService.getAllMenuItems();
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const data = await menuService.createMenuItem(req.body);
    res.status(201).json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    const data = await menuService.updateMenuItem(Number(req.params.id), req.body);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    await menuService.deleteMenuItem(Number(req.params.id));
    res.json({ success: true, message: 'Menu item deleted' });
  } catch (err) {
    next(err);
  }
}

module.exports = { list, create, update, remove };
