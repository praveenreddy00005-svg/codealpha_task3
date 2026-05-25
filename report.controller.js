const reportService = require('../services/report.service');

async function dailySales(req, res, next) {
  try {
    const data = await reportService.getDailySalesReport(req.query.date);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function mostOrdered(req, res, next) {
  try {
    const limit = req.query.limit ? Number(req.query.limit) : 10;
    const data = await reportService.getMostOrderedItems(limit);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

module.exports = { dailySales, mostOrdered };
