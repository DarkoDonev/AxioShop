# AxioShop

Monorepo e-commerce platform: Angular storefront + Express API + MySQL. Supports **multiple shops** (each with its own slug, catalog, and storefront at `/s/{slug}`).

| Package | Path | Default URL |
|---------|------|-------------|
| Frontend | `packages/frontend` | http://localhost:4200 |
| Backend API | `packages/backend` | http://localhost:3500/api |
| Shared types | `packages/shared` | — |

---

## Recent changes (summary)

### Multi-tenant shops
- New `shops` table with **slug**, name, owner, logo, accent color.
- Public storefront per shop: **`/s/{slug}`** (browse, product, cart, checkout, login/register).
- Landing page lists shops; admin can create/manage shops and open shop panel or storefront.
- Shop-scoped customer auth (`/api/s/:shopSlug/auth`); JWT includes `shopId` where relevant.

### Products & inventory
- **Sizes and stock** per product (`product_sizes`); size required at checkout when product has sizes.
- Stock decremented on order; low-stock alerts on shop dashboard (≤3 per size).

### Orders & checkout
- Full **delivery address** on orders (postal code, city, street).
- **Order settings** per shop: require manual confirmation, notification email.
- **Order emails** to customer and shop on create/status change (Gmail SMTP via `EMAIL_*` env).
- **Shop internal notes** on orders (not visible to customers).
- **Fulfillment workflow**: tabs (to ship / in transit / completed), quick actions (confirm → ship → deliver, cancel).
- Order list **filters**: search (name/email/#id), date range, status/fulfillment.

### Shop owner panel (`/shop/*`)
- Sidebar shows **store name/logo**; preview storefront + **copy share link**.
- Dashboard: orders **today/this week**, pipeline stats, **last 5 orders**, low-stock list, fulfillment alert.
- Catalog: **duplicate product**, **bulk activate/deactivate**, storefront preview from product edit.
- Settings: **branding** tab (slug, logo, accent), storefront labels with **live preview**, order/email settings scoped to own shop.

### Customer & account
- Account page with order history; order detail with status and items (including size).
- Cart/checkout scoped to current shop; size selection on product pages.

### PWA & push notifications
- Service worker, web manifest, installable PWA.
- **Web Push** (VAPID): shop notified on new order; customer on status change.
- Pending-orders **badge** on shop nav (via push payload / API).

### SEO & misc
- `robots.txt`, SEO meta tags, per-shop **sitemap** (`/api/s/:slug/sitemap.xml`).
- Storefront labels extended (MK/EN); delivery and order settings in storefront config.
- Redis/BullMQ connection hardened (`lazyConnect`, graceful disable if `NOAUTH` / missing `REDIS_PASSWORD`).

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

# Optional: Redis (push queue). Set if your Redis uses requirepass.
REDIS_PASSWORD=

# Optional: order notification emails (Gmail SMTP)
EMAIL_USERNAME=
EMAIL_PASSWORD=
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

- **Shop directory (home):** http://localhost:4200/
- **Storefront (per shop):** http://localhost:4200/s/{slug}
- **Admin panel:** http://localhost:4200/admin/dashboard
- **Shop owner panel:** http://localhost:4200/shop/dashboard
- **Customer account:** http://localhost:4200/s/{slug}/account (when logged in as customer)

---

## PWA & push notifications

PWA: service worker + manifest (enabled on `build-production` / `build-test`, not on `ng serve`).

Push: Web Push + VAPID. After `npm run migrate`, start Redis and:

```bash
cd packages/backend
npm run start-push-worker
```

Production — same VAPID public key in `config/production.json` (`pushNotifications`) and `environment.prod.ts` (`vapidPublicKey`). Generate: `npx web-push generate-vapid-keys`.

| Event | Recipient |
|-------|-----------|
| New order | Shop |
| Status change | Customer (logged in) |

Shop badge = pending orders count.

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
TRUNCATE TABLE product_sizes;
TRUNCATE TABLE products;
TRUNCATE TABLE categories;
TRUNCATE TABLE shop_storefront_settings;
TRUNCATE TABLE shop_customers;
TRUNCATE TABLE push_subscriptions;
DELETE FROM shops;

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
| `npm run start-push-worker` | BullMQ worker for Web Push |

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
- **Redis `NOAUTH` errors** — Set `REDIS_PASSWORD` in `packages/backend/.env` to match your Redis, or run Redis without `requirepass`. Push queue is skipped until Redis works; the API still starts.
