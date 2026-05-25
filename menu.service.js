const { getDb, save, nextId } = require('../config/database');
const { AppError } = require('../utils/errors');

function formatMenuItem(row) {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    price: row.price,
    category: row.category,
    is_available: Boolean(row.is_available),
    inventory_item_id: row.inventory_item_id,
  };
}

function getAllMenuItems() {
  const db = getDb();
  return db.menu_items.map(formatMenuItem);
}

function createMenuItem(data) {
  const db = getDb();
  if (data.inventory_item_id) {
    const inv = db.inventory_items.find((i) => i.id === data.inventory_item_id);
    if (!inv) throw new AppError('Inventory item not found', 404);
  }

  const item = {
    id: nextId('menu_items'),
    name: data.name,
    description: data.description || null,
    price: data.price,
    category: data.category,
    is_available: data.is_available !== false,
    inventory_item_id: data.inventory_item_id || null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
  db.menu_items.push(item);
  save();
  return formatMenuItem(item);
}

function updateMenuItem(id, data) {
  const db = getDb();
  const item = db.menu_items.find((m) => m.id === Number(id));
  if (!item) throw new AppError('Menu item not found', 404);

  if (data.name !== undefined) item.name = data.name;
  if (data.description !== undefined) item.description = data.description;
  if (data.price !== undefined) item.price = data.price;
  if (data.category !== undefined) item.category = data.category;
  if (data.is_available !== undefined) item.is_available = data.is_available;
  if (data.inventory_item_id !== undefined) item.inventory_item_id = data.inventory_item_id;
  item.updated_at = new Date().toISOString();
  save();
  return formatMenuItem(item);
}

function deleteMenuItem(id) {
  const db = getDb();
  const idx = db.menu_items.findIndex((m) => m.id === Number(id));
  if (idx === -1) throw new AppError('Menu item not found', 404);
  db.menu_items.splice(idx, 1);
  save();
}

module.exports = { getAllMenuItems, createMenuItem, updateMenuItem, deleteMenuItem };
