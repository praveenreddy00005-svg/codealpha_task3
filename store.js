const fs = require('fs');
const path = require('path');

const dataDir = path.join(__dirname, '../../data');
const dbPath = process.env.DATABASE_PATH
  ? path.resolve(process.env.DATABASE_PATH)
  : path.join(dataDir, 'db.json');

const defaultData = {
  admins: [],
  inventory_items: [],
  menu_items: [],
  tables: [],
  orders: [],
  order_items: [],
  reservations: [],
  _counters: {
    admins: 0,
    inventory_items: 0,
    menu_items: 0,
    tables: 0,
    orders: 0,
    order_items: 0,
    reservations: 0,
  },
};

function ensureDir() {
  const dir = path.dirname(dbPath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

function load() {
  ensureDir();
  if (!fs.existsSync(dbPath)) {
    fs.writeFileSync(dbPath, JSON.stringify(defaultData, null, 2));
    return JSON.parse(JSON.stringify(defaultData));
  }
  return JSON.parse(fs.readFileSync(dbPath, 'utf8'));
}

let cache = load();

function save() {
  ensureDir();
  fs.writeFileSync(dbPath, JSON.stringify(cache, null, 2));
}

function nextId(table) {
  cache._counters[table] += 1;
  return cache._counters[table];
}

function getDb() {
  return cache;
}

function reload() {
  cache = load();
  return cache;
}

function resetCache(data) {
  cache = data;
  save();
}

module.exports = { getDb, save, nextId, reload, resetCache, dbPath };
