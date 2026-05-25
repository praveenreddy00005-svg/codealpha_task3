# Restaurant Management System — Backend API

A production-style REST API for restaurant operations: menu, orders, tables, reservations, and inventory.

## Stack choice: Node.js (native HTTP) + JSON persistence

**Django REST Framework** is the stronger default when you want an ORM, migrations, admin UI, and serializer validation in one framework — ideal for relational domains like orders and inventory.

This project uses **Node.js with built-in modules only** (no `npm install` required) because:

- Node.js is available in the environment; Python was not installed.
- Native `http` + a service layer gives a thin, scalable REST surface (swap JSON store for PostgreSQL in production).
- File-based JSON DB runs immediately with zero external services.

For production scale, either add **Express + Prisma/PostgreSQL** on Node, or rebuild the same API in **Django REST Framework** — both are excellent choices.

---

## Project structure

```
restaurant-management-api/
├── data/db.json           # JSON database (created on init)
├── src/
│   ├── db/
│   │   ├── store.js       # Persistence layer
│   │   ├── init.js        # Initialize DB file
│   │   └── seed.js        # Sample seed data
│   ├── config/            # Constants
│   ├── services/          # Business logic (orders, inventory, etc.)
│   ├── routes/handlers.js # Route handlers
│   ├── http/router.js     # Lightweight HTTP router
│   ├── middleware/        # Auth & validation
│   ├── utils/             # JWT, env loader
│   └── server.js          # Entry point
├── .env.example
├── postman_collection.json
└── README.md
```

---

## Database models

| Model | Key fields |
|-------|------------|
| **MenuItem** | name, description, price, category, is_available, inventory link |
| **Table** | table_number, capacity, status (available / reserved / occupied) |
| **Order** | customer_name, table FK, total_price, status, created_at |
| **OrderItem** | order FK, menu_item FK, quantity, price |
| **Reservation** | customer_name, table, date, time, guests_count, status |
| **InventoryItem** | name, quantity_in_stock, unit, low_stock_limit |
| **Admin** | username, passwordHash (JWT auth) |

---

## Setup instructions

### Prerequisites

- Node.js 18+ and npm

### 1. Configure environment

```bash
copy .env.example .env
```

Edit `.env` and set a strong `JWT_SECRET` for production.

### 2. Initialize database

```bash
npm run db:init
npm run db:seed
```

### 3. Start the server

```bash
npm run dev
```

API base URL: `http://localhost:3000/api`

Health check: `GET http://localhost:3000/api/health`

---

## API endpoints

All responses are JSON: `{ "success": true, "data": ... }`.

| Resource | Method | Endpoint | Auth |
|----------|--------|----------|------|
| Health | GET | `/api/health` | No |
| Login | POST | `/api/auth/login` | No |
| Menu | GET | `/api/menu` | No |
| Menu | POST | `/api/menu` | Admin |
| Menu | PUT | `/api/menu/:id` | Admin |
| Menu | DELETE | `/api/menu/:id` | Admin |
| Orders | POST | `/api/orders` | No |
| Orders | GET | `/api/orders` | No |
| Orders | GET | `/api/orders/:id` | No |
| Orders | PUT | `/api/orders/:id` | Admin |
| Tables | GET | `/api/tables` | No |
| Tables | GET | `/api/tables/available` | No |
| Tables | POST | `/api/tables` | Admin |
| Reservations | POST | `/api/reservations` | No |
| Reservations | GET | `/api/reservations` | No |
| Reservations | PUT | `/api/reservations/:id` | No |
| Inventory | GET | `/api/inventory` | No |
| Inventory | GET | `/api/inventory/low-stock` | No |
| Inventory | POST | `/api/inventory` | Admin |
| Inventory | PUT | `/api/inventory/:id` | Admin |
| Reports | GET | `/api/reports/daily-sales?date=YYYY-MM-DD` | Admin |
| Reports | GET | `/api/reports/most-ordered?limit=10` | Admin |

**Admin auth:** `POST /api/auth/login` → use `Authorization: Bearer <token>` on protected routes.

Default admin (from seed): `admin` / `admin123`

---

## Business logic

### Orders

1. Verifies table status is `available`.
2. Validates menu items exist and are available.
3. Calculates `total_price` from menu prices × quantities.
4. Reduces linked inventory stock per menu item (1 unit per menu quantity).
5. Sets table to `occupied`.
6. Returns `low_stock_alerts` in the response when stock crosses the limit.

### Tables & reservations

- Unique constraint on `(table_id, date, time)` prevents double booking.
- Guest count cannot exceed table capacity.
- Creating a reservation marks an available table as `reserved`.
- Cancelling a reservation frees the table when no active orders remain.

### Order completion

- When order status becomes `completed`, table returns to `available` (or `reserved` if a confirmed reservation exists).

### Inventory

- Stock deducted inside a DB transaction with the order.
- `GET /api/inventory/low-stock` lists items at or below `low_stock_limit`.

---

## Sample API requests (curl / Postman)

### Admin login

```http
POST http://localhost:3000/api/auth/login
Content-Type: application/json

{
  "username": "admin",
  "password": "admin123"
}
```

### Place order

```http
POST http://localhost:3000/api/orders
Content-Type: application/json

{
  "customer_name": "John Smith",
  "table_id": 1,
  "items": [
    { "menu_item_id": 1, "quantity": 2 },
    { "menu_item_id": 5, "quantity": 1 }
  ]
}
```

### Update order status (admin)

```http
PUT http://localhost:3000/api/orders/1
Authorization: Bearer <your-jwt-token>
Content-Type: application/json

{
  "status": "completed"
}
```

### Create reservation

```http
POST http://localhost:3000/api/reservations
Content-Type: application/json

{
  "customer_name": "Alice Brown",
  "table_id": 3,
  "date": "2026-06-01",
  "time": "18:30",
  "guests_count": 4
}
```

### Low stock alert

```http
GET http://localhost:3000/api/inventory/low-stock
```

### Daily sales report (admin)

```http
GET http://localhost:3000/api/reports/daily-sales?date=2026-05-25
Authorization: Bearer <your-jwt-token>
```

Import `postman_collection.json` into Postman for a full request set.

---

## Scripts

| Command | Description |
|---------|-------------|
| `npm start` | Run server |
| `npm run dev` | Run with file watch |
| `npm run db:init` | Create database tables |
| `npm run db:seed` | Load sample data |

---

## Production notes

- Replace SQLite with PostgreSQL/MySQL using a pooled driver and the same service layer.
- Use strong `JWT_SECRET` and rotate admin credentials.
- Put the API behind HTTPS and a reverse proxy (nginx, etc.).
