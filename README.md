# The Shopping Fairy — Full Project

## Project Structure
```
theshoppingfairy/
├── backend/          → Node.js + Express API
├── admin/            → React admin dashboard (port 5174)
└── frontend/         → React buyer storefront (port 5173)
```

## Quick Start

### 1. Database Setup
```bash
mysql -u root -p < backend/config/schema.sql
```

### 2. Backend
```bash
cd backend
cp .env.example .env    # Fill in DB credentials & JWT secret
npm install
node utils/createAdmin.js
npm run dev             # → http://localhost:5000
```

### 3. Admin Panel
```bash
cd admin
npm install
npm run dev             # → http://localhost:5174
# Login: admin@theshoppingfairy.com / Admin@2024
```

### 4. Buyer Frontend
```bash
cd frontend
npm install
npm run dev             # → http://localhost:5173
```

## Default Admin Credentials
- Email: `admin@theshoppingfairy.com`
- Password: `Admin@2024`
- ⚠️ Change this after first login!

## Tech Stack
| Layer | Tech |
|-------|------|
| Backend | Node.js, Express, MySQL, JWT, Multer |
| Admin | React 18, Vite, React Router v6, Axios |
| Frontend | React 18, Vite, React Router v6, Axios |
| Database | MySQL 8+ |
