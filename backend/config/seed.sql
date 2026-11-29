-- ============================================================
-- THE SHOPPING FAIRY - Seed Data
-- Run this AFTER schema.sql
-- Default admin password: Admin@2024 (bcrypt hashed)
-- CHANGE THIS PASSWORD after first login!
-- ============================================================

USE theshoppingfairy;

-- Default admin (password: Admin@2024)
INSERT INTO admins (username, email, password_hash) VALUES (
  'admin',
  'admin@theshoppingfairy.com',
  '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMdv5pZ5Q6KTGmjgZ4FqFXYOSa'
) ON DUPLICATE KEY UPDATE username = username;

-- Sample products
INSERT INTO products (name, category, type, price, description, stock_quantity, available_sizes, available_colors) VALUES
('Linen Co-ord Set', 'Clothes', 'Two-piece Set', 45000, 'Elegant linen co-ord set perfect for any occasion. Breathable fabric, relaxed silhouette.', 10, '["XS","S","M","L","XL"]', '["Cream","Sage Green","Dusty Rose"]'),
('Mini Crossbody Bag', 'Bags', 'Crossbody', 38000, 'Compact and stylish mini crossbody bag with gold-tone hardware. Perfect everyday carry.', 5, NULL, '["Black","Tan","White"]'),
('Block Heel Mules', 'Shoes', 'Mules', 29000, 'Chic block heel mules with cushioned insole. Easy to style, all-day comfort.', 8, '["36","37","38","39","40","41"]', '["Nude","Black","Chocolate"]'),
('Slim Wrist Watch', 'Wrist Watches', 'Analogue', 55000, 'Minimalist slim-profile wrist watch with leather strap. Water resistant.', 3, NULL, '["Gold/Brown","Silver/Black"]');

-- Sample product images (using placeholder URLs — swap with real uploads)
INSERT INTO product_images (product_id, image_url, is_primary, sort_order) VALUES
(1, '/uploads/products/linen-coord-1.jpg', TRUE, 1),
(1, '/uploads/products/linen-coord-2.jpg', FALSE, 2),
(2, '/uploads/products/crossbody-1.jpg', TRUE, 1),
(3, '/uploads/products/mules-1.jpg', TRUE, 1),
(4, '/uploads/products/watch-1.jpg', TRUE, 1);

-- Sample other store products
INSERT INTO other_store_products (name, store_name, store_link, image_url, category, estimated_price) VALUES
('Zara Pleated Midi Skirt', 'Zara', 'https://www.zara.com', '/uploads/other-stores/zara-skirt.jpg', 'Clothes', 25000),
('H&M Linen Blazer', 'H&M', 'https://www.hm.com', '/uploads/other-stores/hm-blazer.jpg', 'Clothes', 30000),
('ASOS Strappy Heels', 'ASOS', 'https://www.asos.com', '/uploads/other-stores/asos-heels.jpg', 'Shoes', 18000);
