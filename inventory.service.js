const { getDb, save, nextId } = require('../config/database');
const { AppError } = require('../utils/errors');

function formatInventoryItem(row) {
  return {
    id: row.id,
    name: row.name,
    quantity_in_stock: row.quantity_in_stock,
    unit: row.unit,
    low_stock_limit: row.low_stock_limit,
    is_low_stock: row.quantity_in_stock <= row.low_stock_limit,
  };
}

function getAllInventory() {
  return getDb().inventory_items.sort((a, b) => a.name.localeCompare(b.name)).map(formatInventoryItem);
}

function getLowStockItems() {
  return getDb()
    .inventory_items.filter((i) => i.quantity_in_stock <= i.low_stock_limit)
    .map(formatInventoryItem);
}

function createInventoryItem(data) {
  const db = getDb();
  if (db.inventory_items.some((i) => i.name === data.name)) {
    throw new AppError('Inventory item already exists', 409);
  }

  const item = {
    id: nextId('inventory_items'),
    name: data.name,
    quantity_in_stock: data.quantity_in_stock,
    unit: data.unit,
    low_stock_limit: data.low_stock_limit ?? 10,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
  db.inventory_items.push(item);
  save();
  return formatInventoryItem(item);
}

function updateInventoryItem(id, data) {
  const db = getDb();
  const item = db.inventory_items.find((i) => i.id === Number(id));
  if (!item) throw new AppError('Inventory item not found', 404);

  if (data.name !== undefined) item.name = data.name;
  if (data.quantity_in_stock !== undefined) item.quantity_in_stock = data.quantity_in_stock;
  if (data.unit !== undefined) item.unit = data.unit;
  if (data.low_stock_limit !== undefined) item.low_stock_limit = data.low_stock_limit;
  item.updated_at = new Date().toISOString();
  save();
  return formatInventoryItem(item);
}

function reduceStockForOrderItems(lineItems) {
  const db = getDb();
  const lowStockAlerts = [];

  for (const line of lineItems) {
    if (!line.menuItem.inventory_item_id) continue;
    const inv = db.inventory_items.find((i) => i.id === line.menuItem.inventory_item_id);
    if (!inv) continue;

    const deduct = line.quantity;
    if (inv.quantity_in_stock < deduct) {
      throw new AppError(
        `Insufficient stock for "${inv.name}". Available: ${inv.quantity_in_stock} ${inv.unit}`,
        400
      );
    }

    inv.quantity_in_stock -= deduct;
    inv.updated_at = new Date().toISOString();

    if (inv.quantity_in_stock <= inv.low_stock_limit) {
      lowStockAlerts.push({
        inventory_item_id: inv.id,
        name: inv.name,
        quantity_in_stock: inv.quantity_in_stock,
        low_stock_limit: inv.low_stock_limit,
        unit: inv.unit,
      });
    }
  }

  save();
  return lowStockAlerts;
}

module.exports = {
  getAllInventory,
  getLowStockItems,
  createInventoryItem,
  updateInventoryItem,
  reduceStockForOrderItems,
};
