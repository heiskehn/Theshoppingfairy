# Changes in this version

## Bugs fixed
- **Site freezing:** a failed or invalid order left a database connection open; ten of them froze every request. Orders now run in a transaction and always release the connection.
- **Order quantities:** quantity must be a whole number from 1 to 1000, at most 50 lines, the product must be active, size/colour must be ones the product offers, and quantity cannot exceed stock (negative totals and over-ordering are no longer possible).
- **Product editing:** editing or hiding/showing a product only changes the fields sent, so it no longer wipes other fields or fails. Existing images now show in the editor. Deleting a product that is on an order is refused ("hide it instead").
- Pagination now returns `pages` everywhere; size filter totals are right.
- Upload errors return a clear 400 message.
- Link fields (store link, product link) must be http(s).

## Stock behaviour (new)
Stock is taken when an order is moved to Confirmed/Processing/Shipped/Completed and returned on Pending/Cancelled or deleting a Confirmed/Processing order. Insufficient stock blocks the change.

## Security / setup
- Removed the default password `Admin@2024`, the broken seed admin, `hash.js`, and the password/token console logging and "Debug info" box on the login page.
- `node utils/createAdmin.js <email> "<password>"` is now required to make an admin. Admins can change their password from the sidebar.

## Database upgrade (existing databases only)
Run `backend/config/migrations/001_stock_and_colours.sql` once. It adds `products.color_swatches` and `orders.stock_deducted`.

## Admin
Phone menu now works and the page no longer overflows; sidebar counts refresh after changes; colour values can be set per colour; error messages from the server are shown.

## Storefront design
- View Cart on mobile opens the cart; colour dots use real colours (or a striped dot if unknown); Sold Out button and stock-capped quantities.
- Text on dark backgrounds is readable; "Shopping" title no longer clipped; duplicate hero stats removed on desktop.
- Add to Bag centred; product page gap removed; phone checkout shows the summary above the form; home store cards centred and sized properly.

## Not changed
Feature ideas (WhatsApp buttons, email notices, policy pages…), the marketing claims text ("100+ Happy Clients" etc.), and the revenue figure (it counts pending orders).
