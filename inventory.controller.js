const inventoryService = require('../services/inventory.service');

async function list(req, res, next) {
  try {
    const data = await inventoryService.getAllInventory();
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function lowStock(req, res, next) {
  try {
    const data = await inventoryService.getLowStockItems();
    res.json({ success: true, data, alert_count: data.length });
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const data = await inventoryService.createInventoryItem(req.body);
    res.status(201).json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    const data = await inventoryService.updateInventoryItem(
      Number(req.params.id),
      req.body
    );
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

module.exports = { list, lowStock, create, update };
