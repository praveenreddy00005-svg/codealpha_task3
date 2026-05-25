const { getDb } = require('../config/database');

function getDailySalesReport(date) {
  const targetDate = date || new Date().toISOString().slice(0, 10);
  const orders = getDb().orders.filter(
    (o) => o.status === 'completed' && o.created_at.slice(0, 10) === targetDate
  );

  const totalRevenue = orders.reduce((sum, o) => sum + o.total_price, 0);

  return {
    date: targetDate,
    order_count: orders.length,
    total_revenue: Math.round(totalRevenue * 100) / 100,
    orders: orders.map((o) => ({
      id: o.id,
      customer_name: o.customer_name,
      total_price: o.total_price,
      created_at: o.created_at,
    })),
  };
}

function getMostOrderedItems(limit = 10) {
  const db = getDb();
  const totals = {};

  for (const oi of db.order_items) {
    totals[oi.menu_item_id] = (totals[oi.menu_item_id] || 0) + oi.quantity;
  }

  const sorted = Object.entries(totals)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit);

  return sorted.map(([menuItemId, qty], index) => {
    const menu = db.menu_items.find((m) => m.id === Number(menuItemId));
    return {
      rank: index + 1,
      menu_item_id: Number(menuItemId),
      name: menu?.name || 'Unknown',
      category: menu?.category,
      total_quantity_ordered: qty,
    };
  });
}

module.exports = { getDailySalesReport, getMostOrderedItems };
