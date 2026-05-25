const { getDb, save, nextId } = require('../config/database');
const { AppError } = require('../utils/errors');
const { TABLE_STATUS, ORDER_STATUS } = require('../config/constants');
const { setTableStatus } = require('./table.service');
const { reduceStockForOrderItems } = require('./inventory.service');

function formatOrder(row) {
  const db = getDb();
  const table = db.tables.find((t) => t.id === row.table_id);
  const items = db.order_items
    .filter((oi) => oi.order_id === row.id)
    .map((oi) => {
      const menu = db.menu_items.find((m) => m.id === oi.menu_item_id);
      return {
        id: oi.id,
        menu_item_id: oi.menu_item_id,
        menu_item_name: menu?.name,
        quantity: oi.quantity,
        price: oi.price,
        subtotal: oi.price * oi.quantity,
      };
    });

  return {
    id: row.id,
    customer_name: row.customer_name,
    table_id: row.table_id,
    table: table
      ? {
          id: table.id,
          table_number: table.table_number,
          capacity: table.capacity,
          status: table.status,
        }
      : undefined,
    total_price: row.total_price,
    status: row.status,
    created_at: row.created_at,
    items,
  };
}

function getAllOrders() {
  return getDb()
    .orders.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .map(formatOrder);
}

function getOrderById(id) {
  const order = getDb().orders.find((o) => o.id === Number(id));
  if (!order) throw new AppError('Order not found', 404);
  return formatOrder(order);
}

function placeOrder(data) {
  const db = getDb();
  const table = db.tables.find((t) => t.id === data.table_id);
  if (!table) throw new AppError('Table not found', 404);

  if (table.status !== TABLE_STATUS.AVAILABLE) {
    throw new AppError(
      `Table ${table.table_number} is not available (status: ${table.status})`,
      400
    );
  }

  const menuItems = data.items.map((item) => {
    const menu = db.menu_items.find((m) => m.id === item.menu_item_id);
    if (!menu) throw new AppError('One or more menu items not found', 404);
    if (!menu.is_available) throw new AppError(`Menu item "${menu.name}" is unavailable`, 400);
    return { menuItem: menu, ...item };
  });

  let totalPrice = 0;
  const lineItems = menuItems.map((item) => {
    totalPrice += item.menuItem.price * item.quantity;
    return {
      menuItem: item.menuItem,
      menuItemId: item.menuItem.id,
      quantity: item.quantity,
      price: item.menuItem.price,
    };
  });

  const lowStockAlerts = reduceStockForOrderItems(lineItems);

  const order = {
    id: nextId('orders'),
    customer_name: data.customer_name,
    table_id: data.table_id,
    total_price: totalPrice,
    status: ORDER_STATUS.PENDING,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
  db.orders.push(order);

  for (const li of lineItems) {
    db.order_items.push({
      id: nextId('order_items'),
      order_id: order.id,
      menu_item_id: li.menuItemId,
      quantity: li.quantity,
      price: li.price,
    });
  }

  setTableStatus(data.table_id, TABLE_STATUS.OCCUPIED);

  const formatted = getOrderById(order.id);
  if (lowStockAlerts.length > 0) formatted.low_stock_alerts = lowStockAlerts;
  return formatted;
}

function updateOrderStatus(id, status) {
  const db = getDb();
  const order = db.orders.find((o) => o.id === Number(id));
  if (!order) throw new AppError('Order not found', 404);

  order.status = status;
  order.updated_at = new Date().toISOString();

  if (status === ORDER_STATUS.COMPLETED) {
    const activeOrders = db.orders.filter(
      (o) => o.table_id === order.table_id && o.id !== order.id && o.status !== ORDER_STATUS.COMPLETED
    );

    if (activeOrders.length === 0) {
      const today = new Date().toISOString().slice(0, 10);
      const reservation = db.reservations.find(
        (r) => r.table_id === order.table_id && r.status === 'confirmed' && r.date === today
      );
      setTableStatus(order.table_id, reservation ? TABLE_STATUS.RESERVED : TABLE_STATUS.AVAILABLE);
    }
  }

  save();
  return getOrderById(id);
}

module.exports = { getAllOrders, getOrderById, placeOrder, updateOrderStatus };
