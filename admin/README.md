# The Shopping Fairy — Admin Dashboard

## Tech Stack
- React 18 + Vite
- React Router v6
- Axios (API calls)
- React Hot Toast (notifications)
- React Dropzone (image uploads)
- Lucide React (icons)

## Design
Dark luxury aesthetic: deep charcoal backgrounds, gold accents, Cormorant Garamond display font + DM Sans body.

## Setup

### 1. Install dependencies
```bash
cd admin
npm install
```

### 2. Configure API proxy
The Vite dev server proxies `/api` and `/uploads` to `http://localhost:5000`.
Make sure the backend is running on port 5000.

### 3. Start dev server
```bash
npm run dev
# Admin panel → http://localhost:5174
```

### 4. Build for production
```bash
npm run build
# Output in /dist — deploy to any static host or serve via Express
```

## Admin login
There is no default account. Create one from the backend folder:
```bash
node utils/createAdmin.js you@example.com "a-strong-password"
```
Change the password any time with the "Change password" button in the sidebar.

## Pages

| Page | Route | Description |
|------|-------|-------------|
| Login | /login | Admin authentication |
| Dashboard | /dashboard | Stats overview + recent activity |
| Shop Products | /products | CRUD for owner's boutique products |
| Other Store Products | /other-store-products | CRUD for external store listings |
| Shop Orders | /orders | View + manage customer purchase requests |
| Other Store Requests | /other-store-requests | "Get it for me" requests |
| Personal Shopper | /personal-shopper | Custom shopping requests |

## Features
- JWT authentication with auto-logout on token expiry
- Image upload via drag & drop (Dropzone)
- Tag-based input for sizes and colors
- Status management for all request types
- Urgency badges for personal shopper + other store requests
- Live pending count badges in sidebar navigation
- Full order detail modal with line items
- Pagination on all list views
- Confirm dialogs for destructive actions
- Toast notifications for all actions
- Responsive sidebar (mobile hamburger menu)
