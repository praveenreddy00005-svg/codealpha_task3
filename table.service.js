const { getDb, save, nextId } = require('../config/database');
const { AppError } = require('../utils/errors');
const { TABLE_STATUS } = require('../config/constants');

function formatTable(row) {
  return {
    id: row.id,
    table_number: row.table_number,
    capacity: row.capacity,
    status: row.status,
  };
}

function getAllTables() {
  return getDb().tables.sort((a, b) => a.table_number - b.table_number).map(formatTable);
}

function getAvailableTables() {
  return getDb()
    .tables.filter((t) => t.status === TABLE_STATUS.AVAILABLE)
    .sort((a, b) => a.table_number - b.table_number)
    .map(formatTable);
}

function createTable(data) {
  const db = getDb();
  if (db.tables.some((t) => t.table_number === data.table_number)) {
    throw new AppError('Table number already exists', 409);
  }

  const table = {
    id: nextId('tables'),
    table_number: data.table_number,
    capacity: data.capacity,
    status: data.status || TABLE_STATUS.AVAILABLE,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
  db.tables.push(table);
  save();
  return formatTable(table);
}

function setTableStatus(tableId, status) {
  const db = getDb();
  const table = db.tables.find((t) => t.id === tableId);
  if (table) {
    table.status = status;
    table.updated_at = new Date().toISOString();
    save();
  }
}

module.exports = { getAllTables, getAvailableTables, createTable, setTableStatus, formatTable };
