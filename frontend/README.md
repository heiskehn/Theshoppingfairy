# The Shopping Fairy — Buyer Frontend

## Tech Stack
- React 18 + Vite
- React Router v6
- Axios (API calls)
- React Hot Toast (notifications)
- Lucide React (icons)
- Google Fonts: Cormorant Garamond + Jost

## Design
Soft luxury boutique aesthetic: warm cream backgrounds, mauve/blush accents, Cormorant Garamond serif display, Jost sans body.

## Setup

### 1. Install dependencies
```bash
cd frontend
npm install
```

### 2. Start dev server
```bash
npm run dev
# Frontend → http://localhost:5173
# Make sure backend is running on port 5000
```

### 3. Build for production
```bash
npm run build
```

## Pages

| Page | Route | Description |
|------|-------|-------------|
| Home | / | Hero, featured products, how it works, CTA |
| Shop | /shop | Full product catalog with search + filters |
| Product Detail | /shop/:id | Gallery, size/color selection, add to bag |
| Other Stores | /other-stores | External store products + "Get it for me" modal |
| Personal Shopper | /personal-shopper | 3-step explainer + full request form |
| Checkout | /checkout | Cart summary + delivery form + order submission |

## Features
- Cart persisted in localStorage (survives page reload)
- Cart drawer slides in from right
- Size & color selector on product detail
- Category + price range + search filters on shop
- "Get it for me" modal for other store products
- Success screen with reference number after order/request
- Urgency toggle on personal shopper + other store forms
- All 36 Nigerian states + FCT in dropdowns
- Fully responsive (mobile first)
- Smooth CSS animations throughout
