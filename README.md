# Kart-Ease

A full-stack MERN e-commerce application. Customers can browse, search, filter, add products to a cart, place orders and track them. Administrators manage products, categories, inventory and orders from a protected dashboard.

## Key features

**Customer**
- Browse products with search, category, price and stock filters, sorting and pagination
- Product details page with a quantity selector limited by stock
- Cart with stock limits, saved in the browser
- Register, login, profile editing with a default address
- Checkout with a simulated payment (Cash on Delivery or Demo Card)
- Order confirmation, order history, order details with a status tracker
- Cancel pending or confirmed orders (stock is restored)

**Admin**
- Dashboard: total products, customers, orders, sales, pending orders, low-stock products
- Product management: add, edit, delete, activate/deactivate, quick stock update, search and filters
- Category management with protection against deleting categories in use
- Order management: search, status filter, order details, status updates

**Security and quality**
- Passwords hashed with bcrypt, JWT authentication
- Role-based authorization enforced on the backend
- Order totals and stock are calculated and validated on the backend only
- Atomic stock updates with rollback if an order fails
- Validation on both frontend and backend, consistent JSON errors and HTTP status codes
- Loading, error and empty states on every API-driven page, responsive layout

## Tech stack

React, React Router, Axios, Vite, Node.js, Express.js, MongoDB, Mongoose, JWT, bcryptjs

## Screenshots

Images live in `docs/screenshots/`.

| Home | Products | Cart |
|---|---|---|
| ![Home](docs/screenshots/home.png) | ![Products](docs/screenshots/products.png) | ![Cart](docs/screenshots/cart.png) |

| Checkout | Admin dashboard | Admin orders |
|---|---|---|
| ![Checkout](docs/screenshots/checkout.png) | ![Dashboard](docs/screenshots/dashboard.png) | ![Orders](docs/screenshots/admin-orders.png) |

## Project structure

```
kart-ease/
├── client/   React app (components, pages, layouts, services, context, hooks, utils)
└── server/   Express API (config, controllers, middleware, models, routes, utils)
```

## Setup

Requirements: Node.js 18+, MongoDB (local or Atlas)

### 1. Backend

```bash
cd server
npm install
cp .env.example .env      # Windows PowerShell: Copy-Item .env.example .env
```

Edit `.env` and set `MONGODB_URI`, a long random `JWT_SECRET`, and the admin values.
Generate a secret:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Load sample data and create the admin user:

```bash
npm run seed           # 6 categories, 24 products (deletes existing products and categories)
npm run create-admin   # uses ADMIN_EMAIL and ADMIN_PASSWORD from .env
npm run dev            # http://localhost:5000
```

### 2. Frontend

```bash
cd client
npm install
cp .env.example .env      # Windows PowerShell: Copy-Item .env.example .env
npm run dev               # http://localhost:5173
```

### Environment variables

| File | Variable | Purpose |
|---|---|---|
| server/.env | `PORT` | API port |
| server/.env | `MONGODB_URI` | MongoDB connection string |
| server/.env | `JWT_SECRET` | Secret used to sign tokens |
| server/.env | `JWT_EXPIRES_IN` | Token lifetime, for example `7d` |
| server/.env | `CLIENT_URL` | Allowed CORS origin |
| server/.env | `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Used by `create-admin` |
| client/.env | `VITE_API_URL` | API base URL |

## Authentication

- Register or login returns a JWT. The client sends it as `Authorization: Bearer <token>`.
- Roles: `customer` (default) and `admin`. Admins can only be created with `npm run create-admin`. The role is never accepted from the register request.
- Demo admin: use the `ADMIN_EMAIL` and `ADMIN_PASSWORD` you set in `server/.env`.

## API summary

| Area | Endpoint | Access |
|---|---|---|
| Auth | `POST /api/auth/register`, `POST /api/auth/login` | Public |
| Auth | `GET /api/auth/me`, `PATCH /api/auth/profile` | Logged in |
| Products | `GET /api/products`, `GET /api/products/:id` | Public |
| Products | `POST /api/products`, `PATCH /api/products/:id`, `DELETE /api/products/:id` | Admin |
| Categories | `GET /api/categories` | Public |
| Categories | `POST /api/categories`, `PATCH /api/categories/:id`, `DELETE /api/categories/:id` | Admin |
| Orders | `POST /api/orders`, `GET /api/orders/my-orders`, `GET /api/orders/:id`, `PATCH /api/orders/:id/cancel` | Logged in (own orders) |
| Orders | `GET /api/orders`, `PATCH /api/orders/:id/status` | Admin |
| Admin | `GET /api/admin/stats`, `/products`, `/categories`, `/customers` | Admin |

Product query parameters: `search`, `category`, `minPrice`, `maxPrice`, `inStock`, `sort` (`newest`, `price_asc`, `price_desc`, `rating`, `name_asc`), `page`, `limit`.

Order status flow: pending, confirmed, processing, shipped, delivered. Orders can also be cancelled while pending or confirmed (customer), or until shipped (admin).

## Testing

- API requests can be tested with Postman or Thunder Client using the endpoint table above.
- Manual checklist: register, login, search, filter, add to cart, checkout, view order, admin login, create product, update stock, change order status, verify the customer sees the new status.
- Authorization checks: a customer token on admin routes returns 403, a missing token returns 401, ordering more than the available stock returns 409.

## Known limitations

- Payments are simulated, there is no real gateway
- The JWT is stored in localStorage (an httpOnly cookie is safer in production)
- Product images are URLs, there is no file upload
- Cart prices are a snapshot. The server recalculates the final amount when the order is placed
- No email notifications, password reset or rate limiting
- Order creation uses a manual stock rollback because a standalone local MongoDB has no transactions

## Future improvements

Wishlist, coupon codes, product reviews, image upload, admin sales analytics, refresh tokens, rate limiting, automated tests, and moving data fetching to TanStack Query.