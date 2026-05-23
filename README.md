# AxioShop

Monorepo e-commerce app: Angular storefront + Express API + MySQL.

| Package | Path | Default URL |
|---------|------|-------------|
| Frontend | `packages/frontend` | http://localhost:4200 |
| Backend API | `packages/backend` | http://localhost:3500/api |
| Shared types | `packages/shared` | — |

---

## Prerequisites

- **Node.js** 18+ and npm
- **MySQL** 8+ (local or remote)

---

## 1. Install dependencies

From the repository root:

```bash
npm install
```

Build the shared TypeScript package (required before backend/frontend):

```bash
cd packages/shared
npm run build
cd ../..
```

---

## 2. Configure environment

Copy the backend env sample and fill in your MySQL and JWT values:

```bash
cp packages/backend/.env-sample packages/backend/.env
```

Edit `packages/backend/.env`:

```env
DB_DATABASE=axioshopdb
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=your_mysql_user
DB_PASSWORD=your_mysql_password

JWT_SECRET_KEY=your-long-random-secret
JWT_REFRESH_TOKEN_KEY=your-long-random-refresh-secret
```

Create the database in MySQL (if it does not exist):

```sql
CREATE DATABASE axioshopdb CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

The frontend is preconfigured to call `http://localhost:3500/api` (`packages/frontend/src/environments/environment.ts`).

---

## 3. Initial database setup

Run all commands from `packages/backend`:

```bash
cd packages/backend
```

### Create tables (migrations)

```bash
npm run migrate
```

### Seed roles and admin user

```bash
npm run seed
```

This creates:

- Roles: `admin`, `shop`, `customer`
- One **admin** account (see [Admin login](#admin-login))

**Alternative:** after `migrate`, you can run `npm run init-db` instead of `npm run seed` to insert roles and the same admin via the app models. Prefer `npm run seed` for a fresh install.

### Optional: demo catalog

To add a sample shop user, categories, and products (for local demos):

```bash
npm run seed-catalog
```

This is **not** required for production; use the admin panel to create shop users and catalogs.

---

## 4. Start the application

Use two terminals.

**API (port 3500):**

```bash
cd packages/backend
npm run start
```

On Windows you can use `npm run start-win`.

**Frontend (port 4200):**

```bash
cd packages/frontend
npm run start
```

Open http://localhost:4200 in the browser.

- **Admin panel:** http://localhost:4200/admin/dashboard (after login as admin)
- **Shop panel:** http://localhost:4200/shop/dashboard (shop role)
- **Customer store:** http://localhost:4200/

---

## Admin login

| Field | Value |
|-------|--------|
| Email | `darko.donev@vista-point.io` |
| Password | `Axios123` |

Sign in at http://localhost:4200/login, then go to the admin dashboard.

From **Admin → Users** you can create new **shop** and **customer** accounts.

---

## Reset database (admin only)

Use this when you want to **wipe shop/customer data** and keep only the admin account so you can add users again from scratch.

### Option A — Full reset (schema + data)

Drops all tables, reapplies migrations, and runs seeds (roles + admin only).

```bash
cd packages/backend
npx sequelize-cli db:migrate:undo:all
npm run migrate
npm run seed
```

You will have empty `products`, `categories`, `orders`, etc., and a single admin user.

### Option B — Clear data only (keep tables)

Run in MySQL against `axioshopdb` (adjust if your admin user id is not `1`):

```sql
SET FOREIGN_KEY_CHECKS = 0;

TRUNCATE TABLE order_items;
TRUNCATE TABLE orders;
TRUNCATE TABLE products;
TRUNCATE TABLE categories;
TRUNCATE TABLE shop_storefront_settings;

DELETE FROM user_roles WHERE idUser <> 1;
DELETE FROM users WHERE id <> 1;

SET FOREIGN_KEY_CHECKS = 1;
```

Roles (`admin`, `shop`, `customer`) stay. Admin `darko.donev@vista-point.io` (user id `1`) stays.

To undo seeders only (removes seeded admin/roles; tables remain):

```bash
cd packages/backend
npm run seed-undo
```

Then run `npm run seed` again to restore roles and admin.

---

## Useful backend scripts

| Command | Description |
|---------|-------------|
| `npm run migrate` | Apply pending migrations |
| `npm run seed` | Seed roles + admin |
| `npm run seed-undo` | Undo all seeders |
| `npm run init-db` | Insert roles + admin via models (after migrate) |
| `npm run seed-catalog` | Optional demo shop + products |
| `npm run build` | Compile backend TypeScript |

---

## Project structure

```
AxioShop/
├── packages/
│   ├── backend/     # Express API, Sequelize, migrations, seeders
│   ├── frontend/    # Angular 18 storefront + admin/shop panels
│   └── shared/      # Shared TypeScript types and labels
├── package.json     # npm workspaces root
└── README.md
```

---

## Troubleshooting

- **API cannot connect to MySQL** — Check `packages/backend/.env` and that MySQL is running and the database exists.
- **Frontend API errors** — Ensure the backend is running on port `3500` and `environment.ts` `apiUrl` matches.
- **Migration errors** — Run `db:migrate:undo:all` only on a dev database; it removes all tables.
- **Admin login fails after reset** — Run `npm run seed` again or use Option A above.
