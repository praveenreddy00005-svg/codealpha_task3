const http = require('http');
const { loadEnv } = require('./utils/env');
const { Router, sendJson } = require('./http/router');
const handlers = require('./routes/handlers');
const { requireFields, requireAdmin } = require('./middleware/validate');

loadEnv();
require('./db/init');

const router = new Router();

router.get('/api/health', handlers.health);

router.post('/api/auth/login', requireFields(['username', 'password']), handlers.login);

router.get('/api/menu', handlers.listMenu);
router.post(
  '/api/menu',
  requireAdmin,
  requireFields(['name', 'price', 'category']),
  handlers.createMenu
);
router.put('/api/menu/:id', requireAdmin, handlers.updateMenu);
router.delete('/api/menu/:id', requireAdmin, handlers.deleteMenu);

router.post(
  '/api/orders',
  requireFields(['customer_name', 'table_id', 'items']),
  handlers.createOrder
);
router.get('/api/orders', handlers.listOrders);
router.get('/api/orders/:id', handlers.getOrder);
router.put('/api/orders/:id', requireAdmin, requireFields(['status']), handlers.updateOrder);

router.get('/api/tables', handlers.listTables);
router.get('/api/tables/available', handlers.listAvailableTables);
router.post(
  '/api/tables',
  requireAdmin,
  requireFields(['table_number', 'capacity']),
  handlers.createTable
);

router.post(
  '/api/reservations',
  requireFields(['customer_name', 'table_id', 'date', 'time', 'guests_count']),
  handlers.createReservation
);
router.get('/api/reservations', handlers.listReservations);
router.put('/api/reservations/:id', handlers.updateReservation);

router.get('/api/inventory', handlers.listInventory);
router.get('/api/inventory/low-stock', handlers.lowStock);
router.post(
  '/api/inventory',
  requireAdmin,
  requireFields(['name', 'quantity_in_stock', 'unit']),
  handlers.createInventory
);
router.put('/api/inventory/:id', requireAdmin, handlers.updateInventory);

router.get('/api/reports/daily-sales', requireAdmin, handlers.dailySales);
router.get('/api/reports/most-ordered', requireAdmin, handlers.mostOrdered);

const PORT = process.env.PORT || 3000;

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    sendJson(res, 204, {});
    return;
  }
  await router.handle(req, res);
});

server.listen(PORT, () => {
  console.log(`Restaurant Management API running on http://localhost:${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/api/health`);
});
