const { getDb, save, nextId } = require('../config/database');
const { AppError } = require('../utils/errors');
const { TABLE_STATUS, RESERVATION_STATUS } = require('../config/constants');
const { setTableStatus } = require('./table.service');

function formatReservation(row) {
  const db = getDb();
  const table = db.tables.find((t) => t.id === row.table_id);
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
    date: row.date,
    time: row.time,
    guests_count: row.guests_count,
    status: row.status,
    created_at: row.created_at,
  };
}

function getAllReservations() {
  return getDb()
    .reservations.sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`))
    .map(formatReservation);
}

function createReservation(data) {
  const db = getDb();
  const table = db.tables.find((t) => t.id === data.table_id);
  if (!table) throw new AppError('Table not found', 404);

  if (data.guests_count > table.capacity) {
    throw new AppError(
      `Guest count (${data.guests_count}) exceeds table capacity (${table.capacity})`,
      400
    );
  }

  const conflicting = db.reservations.find(
    (r) =>
      r.table_id === data.table_id &&
      r.date === data.date &&
      r.time === data.time &&
      r.status !== RESERVATION_STATUS.CANCELLED
  );
  if (conflicting) throw new AppError('Table is already reserved for this date and time', 409);

  const activeOrder = db.orders.find(
    (o) => o.table_id === data.table_id && o.status !== 'completed'
  );
  if (activeOrder && table.status === TABLE_STATUS.OCCUPIED) {
    throw new AppError('Table is currently occupied and cannot be reserved', 400);
  }

  const reservation = {
    id: nextId('reservations'),
    customer_name: data.customer_name,
    table_id: data.table_id,
    date: data.date,
    time: data.time,
    guests_count: data.guests_count,
    status: data.status || RESERVATION_STATUS.CONFIRMED,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
  db.reservations.push(reservation);

  if (table.status === TABLE_STATUS.AVAILABLE) {
    setTableStatus(data.table_id, TABLE_STATUS.RESERVED);
  } else {
    save();
  }

  return formatReservation(reservation);
}

function updateReservation(id, data) {
  const db = getDb();
  const existing = db.reservations.find((r) => r.id === Number(id));
  if (!existing) throw new AppError('Reservation not found', 404);

  const newTableId = data.table_id ?? existing.table_id;
  const newDate = data.date ?? existing.date;
  const newTime = data.time ?? existing.time;
  const newStatus = data.status ?? existing.status;

  if (data.table_id || data.date || data.time) {
    const conflict = db.reservations.find(
      (r) =>
        r.id !== Number(id) &&
        r.table_id === newTableId &&
        r.date === newDate &&
        r.time === newTime &&
        r.status !== RESERVATION_STATUS.CANCELLED
    );
    if (conflict) throw new AppError('Table is already reserved for this date and time', 409);
  }

  if (data.customer_name !== undefined) existing.customer_name = data.customer_name;
  if (data.table_id !== undefined) existing.table_id = data.table_id;
  if (data.date !== undefined) existing.date = data.date;
  if (data.time !== undefined) existing.time = data.time;
  if (data.guests_count !== undefined) existing.guests_count = data.guests_count;
  if (data.status !== undefined) existing.status = data.status;
  existing.updated_at = new Date().toISOString();

  if (newStatus === RESERVATION_STATUS.CANCELLED) {
    const otherReservations = db.reservations.filter(
      (r) => r.table_id === existing.table_id && r.status === RESERVATION_STATUS.CONFIRMED && r.id !== existing.id
    );
    const activeOrder = db.orders.find(
      (o) => o.table_id === existing.table_id && o.status !== 'completed'
    );
    if (!activeOrder && otherReservations.length === 0) {
      setTableStatus(existing.table_id, TABLE_STATUS.AVAILABLE);
    }
  } else if (newStatus === RESERVATION_STATUS.CONFIRMED) {
    const tbl = db.tables.find((t) => t.id === existing.table_id);
    if (tbl?.status === TABLE_STATUS.AVAILABLE) {
      setTableStatus(existing.table_id, TABLE_STATUS.RESERVED);
    }
  }

  save();
  return formatReservation(existing);
}

module.exports = { getAllReservations, createReservation, updateReservation };
