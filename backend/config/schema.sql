-- ============================================================
-- THE SHOPPING FAIRY - MySQL Schema
-- ============================================================

CREATE DATABASE IF NOT EXISTS theshoppingfairy CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE theshoppingfairy;

-- ============================================================
-- ADMIN
-- ============================================================
CREATE TABLE IF NOT EXISTS admins (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(100) NOT NULL UNIQUE,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ============================================================
-- PRODUCTS (Owner's Shop)
-- ============================================================
CREATE TABLE IF NOT EXISTS products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  category ENUM('Clothes', 'Bags', 'Shoes', 'Wrist Watches') NOT NULL,
  type VARCHAR(100),
  price DECIMAL(12, 2) NOT NULL,
  description TEXT,
  stock_quantity INT DEFAULT 0,
  available_sizes JSON,       -- e.g. ["XS","S","M","L","XL"]
  available_colors JSON,      -- e.g. ["Black","White","Nude"]
  color_swatches JSON,        -- e.g. {"Nude":"#d4a88e"}
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_category (category),
  INDEX idx_price (price),
  INDEX idx_active (is_active)
);

-- ============================================================
-- PRODUCT IMAGES
-- ============================================================
CREATE TABLE IF NOT EXISTS product_images (
  id INT AUTO_INCREMENT PRIMARY KEY,
  product_id INT NOT NULL,
  image_url VARCHAR(500) NOT NULL,
  is_primary BOOLEAN DEFAULT FALSE,
  sort_order INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  INDEX idx_product (product_id)
);

-- ============================================================
-- OTHER STORE PRODUCTS
-- ============================================================
CREATE TABLE IF NOT EXISTS other_store_products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  store_name VARCHAR(255) NOT NULL,
  store_link VARCHAR(500),
  image_url VARCHAR(500),
  category VARCHAR(100),
  estimated_price DECIMAL(12, 2),
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_active (is_active)
);

-- ============================================================
-- CART ORDERS (Shop Purchases)
-- ============================================================
CREATE TABLE IF NOT EXISTS orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  reference_number VARCHAR(20) NOT NULL UNIQUE,
  full_name VARCHAR(255) NOT NULL,
  email VARCHAR(150) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  delivery_address TEXT NOT NULL,
  city VARCHAR(100) NOT NULL,
  state VARCHAR(100) NOT NULL,
  additional_note TEXT,
  total_amount DECIMAL(12, 2) NOT NULL,
  status ENUM('Pending', 'Confirmed', 'Processing', 'Shipped', 'Completed', 'Cancelled') DEFAULT 'Pending',
  stock_deducted BOOLEAN NOT NULL DEFAULT FALSE,  -- TRUE once stock has been taken for this order
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_reference (reference_number),
  INDEX idx_status (status),
  INDEX idx_email (email)
);

-- ============================================================
-- ORDER ITEMS
-- ============================================================
CREATE TABLE IF NOT EXISTS order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  product_id INT NOT NULL,
  product_name VARCHAR(255) NOT NULL,  -- snapshot at time of order
  product_price DECIMAL(12, 2) NOT NULL,
  selected_size VARCHAR(50),
  selected_color VARCHAR(50),
  quantity INT NOT NULL DEFAULT 1,
  subtotal DECIMAL(12, 2) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT,
  INDEX idx_order (order_id)
);

-- ============================================================
-- OTHER STORE REQUESTS
-- ============================================================
CREATE TABLE IF NOT EXISTS other_store_requests (
  id INT AUTO_INCREMENT PRIMARY KEY,
  reference_number VARCHAR(20) NOT NULL UNIQUE,
  product_id INT,                           -- the other store product requested
  product_name VARCHAR(255),                -- snapshot
  store_name VARCHAR(255),
  store_link VARCHAR(500),
  full_name VARCHAR(255) NOT NULL,
  email VARCHAR(150) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  delivery_address TEXT NOT NULL,
  city VARCHAR(100) NOT NULL,
  state VARCHAR(100) NOT NULL,
  selected_size VARCHAR(50),
  selected_color VARCHAR(50),
  additional_details TEXT,
  urgency ENUM('Normal', 'Urgent') DEFAULT 'Normal',
  status ENUM('Pending', 'Confirmed', 'Processing', 'Completed', 'Cancelled') DEFAULT 'Pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (product_id) REFERENCES other_store_products(id) ON DELETE SET NULL,
  INDEX idx_reference (reference_number),
  INDEX idx_status (status),
  INDEX idx_urgency (urgency)
);

-- ============================================================
-- PERSONAL SHOPPER REQUESTS
-- ============================================================
CREATE TABLE IF NOT EXISTS personal_shopper_requests (
  id INT AUTO_INCREMENT PRIMARY KEY,
  reference_number VARCHAR(20) NOT NULL UNIQUE,
  full_name VARCHAR(255) NOT NULL,
  email VARCHAR(150) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  delivery_address TEXT NOT NULL,
  city VARCHAR(100) NOT NULL,
  state VARCHAR(100) NOT NULL,
  what_they_want TEXT NOT NULL,
  product_link VARCHAR(500),
  category VARCHAR(100),
  budget_min DECIMAL(12, 2),
  budget_max DECIMAL(12, 2),
  urgency ENUM('Normal', 'Urgent') DEFAULT 'Normal',
  status ENUM('Pending', 'Confirmed', 'Processing', 'Completed', 'Cancelled') DEFAULT 'Pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_reference (reference_number),
  INDEX idx_status (status),
  INDEX idx_urgency (urgency)
);
