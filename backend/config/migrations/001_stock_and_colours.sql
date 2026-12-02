-- Run once, only if your database was created with the ORIGINAL schema.sql.
-- Select your database first (phpMyAdmin: click it; terminal: mysql -u USER -p DBNAME < this_file).
ALTER TABLE products ADD COLUMN color_swatches JSON AFTER available_colors;
ALTER TABLE orders ADD COLUMN stock_deducted BOOLEAN NOT NULL DEFAULT FALSE AFTER status;
