const path = require('path');
require('../utils/env').loadEnv();
const { getDb, save, nextId } = require('./store');
const { hashPassword } = require('../utils/crypto');

require('./init');

const db = getDb();

if (!db.admins.find((a) => a.username === (process.env.ADMIN_USERNAME || 'admin'))) {
  db.admins.push({
    id: nextId('admins'),
    username: process.env.ADMIN_USERNAME || 'admin',
    password_hash: hashPassword(process.env.ADMIN_PASSWORD || 'admin123'),
    created_at: new Date().toISOString(),
  });
}

const inventoryData = [
  { name: 'Chicken Breast', quantity_in_stock: 50, unit: 'kg', low_stock_limit: 10 },
  { name: 'Tomatoes', quantity_in_stock: 30, unit: 'kg', low_stock_limit: 5 },
  { name: 'Pasta', quantity_in_stock: 40, unit: 'kg', low_stock_limit: 8 },
  { name: 'Mozzarella', quantity_in_stock: 20, unit: 'kg', low_stock_limit: 5 },
  { name: 'Coffee Beans', quantity_in_stock: 15, unit: 'kg', low_stock_limit: 3 },
  { name: 'Lettuce', quantity_in_stock: 4, unit: 'kg', low_stock_limit: 5 },
];

const invMap = {};
for (const inv of inventoryData) {
  let item = db.inventory_items.find((i) => i.name === inv.name);
  if (item) {
    Object.assign(item, inv, { updated_at: new Date().toISOString() });
  } else {
    item = { id: nextId('inventory_items'), ...inv, created_at: new Date().toISOString(), updated_at: new Date().toISOString() };
    db.inventory_items.push(item);
  }
  invMap[inv.name] = item;
}

const menuData = [
  ['Grilled Chicken', 'Herb-marinated grilled chicken', 18.99, 'Main Course', 'Chicken Breast'],
  ['Margherita Pizza', 'Classic pizza', 14.5, 'Main Course', 'Mozzarella'],
  ['Pasta Alfredo', 'Creamy fettuccine', 13.99, 'Main Course', 'Pasta'],
  ['Caesar Salad', 'Romaine lettuce salad', 9.99, 'Appetizer', 'Lettuce'],
  ['Espresso', 'Single shot', 3.5, 'Beverage', 'Coffee Beans'],
  ['Tomato Soup', 'Fresh tomato soup', 7.99, 'Appetizer', 'Tomatoes'],
];

for (const [name, desc, price, category, invName] of menuData) {
  let item = db.menu_items.find((m) => m.name === name);
  const payload = {
    name,
    description: desc,
    price,
    category,
    is_available: true,
    inventory_item_id: invMap[invName].id,
    updated_at: new Date().toISOString(),
  };
  if (item) Object.assign(item, payload);
  else db.menu_items.push({ id: nextId('menu_items'), ...payload, created_at: new Date().toISOString() });
}

const tables = [
  [1, 2, 'available'],
  [2, 4, 'reserved'],
  [3, 4, 'available'],
  [4, 6, 'available'],
  [5, 8, 'available'],
];

for (const [num, cap, status] of tables) {
  let t = db.tables.find((x) => x.table_number === num);
  if (t) Object.assign(t, { capacity: cap, status, updated_at: new Date().toISOString() });
  else db.tables.push({ id: nextId('tables'), table_number: num, capacity: cap, status, created_at: new Date().toISOString(), updated_at: new Date().toISOString() });
}

const table2 = db.tables.find((t) => t.table_number === 2);
const tomorrow = new Date();
tomorrow.setDate(tomorrow.getDate() + 1);
const dateStr = tomorrow.toISOString().slice(0, 10);

if (!db.reservations.find((r) => r.table_id === table2.id && r.date === dateStr && r.time === '19:00')) {
  db.reservations.push({
    id: nextId('reservations'),
    customer_name: 'Jane Doe',
    table_id: table2.id,
    date: dateStr,
    time: '19:00',
    guests_count: 3,
    status: 'confirmed',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  });
}

save();
console.log('Seed completed.');
console.log('Admin:', process.env.ADMIN_USERNAME || 'admin', '/', process.env.ADMIN_PASSWORD || 'admin123');
