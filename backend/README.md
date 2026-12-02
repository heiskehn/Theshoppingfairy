# The Shopping Fairy — Backend API

## Tech Stack
- Node.js + Express.js
- MySQL (mysql2)
- JWT Authentication
- Multer (file uploads)
- Bcrypt (password hashing)
- Helmet + Rate Limiting (security)

## Setup Instructions

### 1. Install Dependencies
```bash
cd backend
npm install
```

### 2. Configure Environment
```bash
cp .env.example .env
# Edit .env with your MySQL credentials and JWT secret
```

### 3. Set Up Database
```bash
# In MySQL:
mysql -u root -p < config/schema.sql
```

### 4. Create Admin Account
```bash
node utils/createAdmin.js you@example.com "a-strong-password"   # 8+ characters
```
(Or set `INITIAL_ADMIN_EMAIL` / `INITIAL_ADMIN_PASSWORD` and run it with no arguments.)

### 5. (Optional) Load Sample Data
```bash
mysql -u root -p theshoppingfairy < config/seed.sql
```
The sample data contains no admin account; use step 4 for that.

### Upgrading a database made with the older schema
```bash
mysql -u root -p theshoppingfairy < config/migrations/001_stock_and_colours.sql
```
Run it once. New installs do not need it.

### How stock works
Stock is reduced when staff move an order to Confirmed, Processing, Shipped or Completed, not when a customer submits it. It is given back if the order goes back to Pending or Cancelled, or if a Confirmed/Processing order is deleted. If there is not enough stock, the status change is refused with a message.

### 6. Start the Server
```bash
# Development
npm run dev

# Production
npm start
```

## API Endpoints

### Auth
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/auth/login | ❌ | Admin login |
| GET | /api/auth/profile | ✅ | Get admin profile |
| PUT | /api/auth/change-password | ✅ | Change password |

### Products (Owner's Shop)
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | /api/products | ❌ | List products (with filters) |
| GET | /api/products/:id | ❌ | Single product + related |
| GET | /api/products/admin/all | ✅ | Admin: all products |
| GET | /api/products/admin/:id | ✅ | Admin: single product with images |
| POST | /api/products | ✅ | Create product (multipart) |
| PUT | /api/products/:id | ✅ | Update product (multipart) |
| DELETE | /api/products/:id | ✅ | Delete product |
| DELETE | /api/products/images/:imageId | ✅ | Delete product image |
| PUT | /api/products/images/:imageId/primary | ✅ | Set primary image |

### Other Stores
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | /api/other-stores/products | ❌ | List other store products |
| GET | /api/other-stores/products/:id | ❌ | Single other store product |
| POST | /api/other-stores/requests | ❌ | Submit "Get it for me" request |
| GET | /api/other-stores/admin/products | ✅ | Admin: all store products |
| POST | /api/other-stores/admin/products | ✅ | Admin: create store product |
| PUT | /api/other-stores/admin/products/:id | ✅ | Admin: update store product |
| DELETE | /api/other-stores/admin/products/:id | ✅ | Admin: delete store product |
| GET | /api/other-stores/admin/requests | ✅ | Admin: all requests |
| GET | /api/other-stores/admin/requests/:id | ✅ | Admin: single request |
| PUT | /api/other-stores/admin/requests/:id/status | ✅ | Update request status |
| DELETE | /api/other-stores/admin/requests/:id | ✅ | Delete request |

### Orders (Shop Checkout)
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/orders | ❌ | Submit order (checkout) |
| GET | /api/orders/admin | ✅ | Admin: all orders |
| GET | /api/orders/admin/:id | ✅ | Admin: order + items |
| PUT | /api/orders/admin/:id/status | ✅ | Update order status |
| DELETE | /api/orders/admin/:id | ✅ | Delete order |

### Personal Shopper
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/personal-shopper | ❌ | Submit request |
| GET | /api/personal-shopper/admin | ✅ | Admin: all requests |
| GET | /api/personal-shopper/admin/:id | ✅ | Admin: single request |
| PUT | /api/personal-shopper/admin/:id/status | ✅ | Update status |
| DELETE | /api/personal-shopper/admin/:id | ✅ | Delete request |

### Dashboard
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | /api/dashboard | ✅ | Stats + recent activity |

## Query Params (GET /api/products)
- `category` — Clothes | Bags | Shoes | Wrist Watches
- `minPrice`, `maxPrice` — price range
- `size` — e.g. M, L, 38
- `color` — e.g. Black, Nude
- `search` — keyword search
- `page`, `limit` — pagination

## Authentication
All admin endpoints require:
```
Authorization: Bearer <token>
```
Token is returned from POST /api/auth/login.

## File Uploads
- Product images: multipart `images[]` field (up to 10)
- Other store image: multipart `image` field (1)
- Allowed: jpeg, jpg, png, webp (max 5MB each)
- Served at: /uploads/products/ and /uploads/other-stores/

## Order Reference Format
`TSF-YYYYMMDD-XXXXX` e.g. `TSF-20240801-A3F7K`
