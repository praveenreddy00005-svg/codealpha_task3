const tableService = require('../services/table.service');

async function list(req, res, next) {
  try {
    const data = await tableService.getAllTables();
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function listAvailable(req, res, next) {
  try {
    const data = await tableService.getAvailableTables();
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const data = await tableService.createTable(req.body);
    res.status(201).json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

module.exports = { list, listAvailable, create };
