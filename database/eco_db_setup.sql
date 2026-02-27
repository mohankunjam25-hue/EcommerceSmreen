-- Eco Shop database setup (MySQL 8+)
-- Run: mysql -u root -p < database/eco_db_setup.sql

SET NAMES utf8mb4;

CREATE DATABASE IF NOT EXISTS eco_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE eco_db;

-- Optional: create an app user (uncomment and set a strong password)
-- CREATE USER IF NOT EXISTS 'eco_app'@'localhost' IDENTIFIED BY 'change_me_strong_password';
-- GRANT ALL PRIVILEGES ON eco_db.* TO 'eco_app'@'localhost';
-- FLUSH PRIVILEGES;

CREATE TABLE IF NOT EXISTS users (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS products (
  id VARCHAR(50) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  brand VARCHAR(100) NOT NULL,
  category VARCHAR(100) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  mrp DECIMAL(10,2) NULL,
  rating DECIMAL(3,2) NOT NULL DEFAULT 0.00,
  reviews INT UNSIGNED NOT NULL DEFAULT 0,
  popularity INT UNSIGNED NOT NULL DEFAULT 0,
  unit_type ENUM('unit', 'meter') NOT NULL DEFAULT 'unit',
  unit_label VARCHAR(80) NULL,
  qty_step DECIMAL(10,2) NOT NULL DEFAULT 1.00,
  min_qty DECIMAL(10,2) NOT NULL DEFAULT 1.00,
  thumbnail VARCHAR(700) NULL,
  description TEXT NULL,
  images JSON NULL,
  specs JSON NULL,
  tags JSON NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CHECK (price >= 0),
  CHECK (mrp IS NULL OR mrp >= 0),
  CHECK (rating >= 0 AND rating <= 5),
  CHECK (qty_step > 0),
  CHECK (min_qty > 0),
  INDEX idx_products_category (category),
  INDEX idx_products_brand (brand),
  INDEX idx_products_popularity (popularity)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS cart_items (
  user_id BIGINT UNSIGNED NOT NULL,
  product_id VARCHAR(50) NOT NULL,
  qty DECIMAL(10,2) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, product_id),
  CHECK (qty > 0),
  CONSTRAINT fk_cart_user
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_cart_product
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS orders (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  order_number VARCHAR(24) NOT NULL UNIQUE,
  user_id BIGINT UNSIGNED NOT NULL,
  status ENUM('pending', 'paid', 'processing', 'shipped', 'delivered', 'cancelled', 'payment_failed')
    NOT NULL DEFAULT 'pending',
  payment_method ENUM('card', 'upi', 'cod') NOT NULL DEFAULT 'card',
  payment_status ENUM('pending', 'success', 'failed', 'refunded') NOT NULL DEFAULT 'pending',
  payment_reference VARCHAR(120) NULL,
  subtotal_amount DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  shipping_amount DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  discount_amount DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  total_amount DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  shipping_name VARCHAR(120) NOT NULL,
  shipping_phone VARCHAR(20) NOT NULL,
  shipping_pincode VARCHAR(12) NOT NULL,
  shipping_address VARCHAR(255) NOT NULL,
  shipping_city VARCHAR(80) NOT NULL,
  shipping_state VARCHAR(80) NOT NULL,
  placed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  paid_at TIMESTAMP NULL DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CHECK (subtotal_amount >= 0),
  CHECK (shipping_amount >= 0),
  CHECK (discount_amount >= 0),
  CHECK (total_amount >= 0),
  CONSTRAINT fk_orders_user
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_orders_user_created (user_id, created_at),
  INDEX idx_orders_status (status)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS order_items (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  order_id BIGINT UNSIGNED NOT NULL,
  product_id VARCHAR(50) NOT NULL,
  product_title VARCHAR(255) NOT NULL,
  unit_type ENUM('unit', 'meter') NOT NULL DEFAULT 'unit',
  unit_label VARCHAR(80) NULL,
  qty DECIMAL(10,2) NOT NULL,
  unit_price DECIMAL(10,2) NOT NULL,
  line_total DECIMAL(10,2) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CHECK (qty > 0),
  CHECK (unit_price >= 0),
  CHECK (line_total >= 0),
  CONSTRAINT fk_order_items_order
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  CONSTRAINT fk_order_items_product
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT,
  UNIQUE KEY uk_order_product (order_id, product_id),
  INDEX idx_order_items_product (product_id)
) ENGINE=InnoDB;

INSERT INTO products (
  id, title, brand, category, price, mrp, rating, reviews, popularity,
  unit_type, unit_label, qty_step, min_qty, thumbnail, description, images, specs, tags
) VALUES
(
  'p-mob-001',
  'Nova X1 5G Smartphone (8GB,128GB)',
  'Nova',
  'Mobiles',
  19999.00,
  24999.00,
  4.40,
  1287,
  8950,
  'unit',
  NULL,
  1.00,
  1.00,
  'https://picsum.photos/seed/phone1/480/360',
  'Sleek 5G phone with AMOLED display, 5000mAh battery and 64MP camera.',
  JSON_ARRAY(
    'https://picsum.photos/seed/phone1/960/720',
    'https://picsum.photos/seed/phone1b/960/720',
    'https://picsum.photos/seed/phone1c/960/720'
  ),
  JSON_OBJECT(
    'Display', '6.6" AMOLED 120Hz',
    'Processor', 'Octa-core 6nm',
    'Battery', '5000 mAh',
    'Camera', '64MP + 8MP + 2MP',
    'OS', 'Android 14'
  ),
  JSON_ARRAY('5G', 'AMOLED', 'Fast Charging')
),
(
  'p-mob-002',
  'Kite Z Pro 5G (6GB,128GB)',
  'Kite',
  'Mobiles',
  15999.00,
  18999.00,
  4.20,
  934,
  7410,
  'unit',
  NULL,
  1.00,
  1.00,
  'https://picsum.photos/seed/phone2/480/360',
  'Balanced performance, 120Hz display and 50MP main camera.',
  JSON_ARRAY(
    'https://picsum.photos/seed/phone2/960/720',
    'https://picsum.photos/seed/phone2b/960/720'
  ),
  JSON_OBJECT(
    'Display', '6.5" IPS 120Hz',
    'Processor', 'Snap 6 Gen',
    'Battery', '5000 mAh',
    'Camera', '50MP + 2MP',
    'OS', 'Android 14'
  ),
  JSON_ARRAY('Value', '5G')
),
(
  'p-lap-001',
  'AeroBook 14 Laptop (i5,16GB,512GB SSD)',
  'Aero',
  'Laptops',
  48999.00,
  62999.00,
  4.50,
  543,
  5120,
  'unit',
  NULL,
  1.00,
  1.00,
  'https://picsum.photos/seed/laptop1/480/360',
  'Lightweight productivity laptop with 14" FHD display and long battery life.',
  JSON_ARRAY(
    'https://picsum.photos/seed/laptop1/960/720',
    'https://picsum.photos/seed/laptop1b/960/720'
  ),
  JSON_OBJECT(
    'CPU', 'Intel Core i5 12th Gen',
    'RAM', '16 GB',
    'Storage', '512 GB NVMe',
    'Display', '14" FHD IPS',
    'Weight', '1.3 kg'
  ),
  JSON_ARRAY('Work', 'Lightweight')
),
(
  'p-tv-001',
  'PixelView 55" 4K Smart TV',
  'PixelView',
  'Appliances',
  34999.00,
  49999.00,
  4.30,
  812,
  4620,
  'unit',
  NULL,
  1.00,
  1.00,
  'https://picsum.photos/seed/tv1/480/360',
  '4K UHD TV with Dolby Audio and popular streaming apps built-in.',
  JSON_ARRAY(
    'https://picsum.photos/seed/tv1/960/720',
    'https://picsum.photos/seed/tv1b/960/720'
  ),
  JSON_OBJECT(
    'Resolution', '3840x2160',
    'OS', 'Android TV',
    'Audio', '20W Dolby',
    'HDMI', '3 ports'
  ),
  JSON_ARRAY('4K', 'Smart TV')
),
(
  'p-fash-001',
  'AirStride Running Shoes',
  'Stride',
  'Fashion',
  2499.00,
  3999.00,
  4.10,
  271,
  2980,
  'unit',
  NULL,
  1.00,
  1.00,
  'https://picsum.photos/seed/shoes1/480/360',
  'Breathable mesh upper with cushioned sole for everyday runs.',
  JSON_ARRAY(
    'https://picsum.photos/seed/shoes1/960/720',
    'https://picsum.photos/seed/shoes1b/960/720'
  ),
  JSON_OBJECT(
    'Material', 'Mesh + EVA',
    'Weight', '240 g',
    'Sole', 'Rubber'
  ),
  JSON_ARRAY('Sports', 'Lightweight')
),
(
  'p-aud-001',
  'SoundBeam Wireless Earbuds',
  'SoundBeam',
  'Audio',
  1999.00,
  2999.00,
  4.00,
  598,
  3510,
  'unit',
  NULL,
  1.00,
  1.00,
  'https://picsum.photos/seed/buds1/480/360',
  'Bluetooth 5.3 earbuds with ENC and 30H total playtime.',
  JSON_ARRAY(
    'https://picsum.photos/seed/buds1/960/720',
    'https://picsum.photos/seed/buds1b/960/720'
  ),
  JSON_OBJECT(
    'Bluetooth', '5.3',
    'Battery', '30H case',
    'Waterproof', 'IPX5'
  ),
  JSON_ARRAY('Wireless', 'ENC')
),
(
  'p-kit-001',
  'ChefPro 500W Mixer Grinder',
  'ChefPro',
  'Kitchen',
  1899.00,
  2799.00,
  4.20,
  402,
  2210,
  'unit',
  NULL,
  1.00,
  1.00,
  'https://picsum.photos/seed/mixer1/480/360',
  '3 jars, overload protection and stainless steel blades.',
  JSON_ARRAY(
    'https://picsum.photos/seed/mixer1/960/720'
  ),
  JSON_OBJECT(
    'Power', '500 W',
    'Jars', '3 (1.5L, 1L, 0.3L)'
  ),
  JSON_ARRAY('Home', 'Durable')
),
(
  'p-watch-001',
  'PulseFit Smartwatch',
  'Pulse',
  'Wearables',
  2499.00,
  3499.00,
  4.10,
  713,
  3870,
  'unit',
  NULL,
  1.00,
  1.00,
  'https://picsum.photos/seed/watch1/480/360',
  'AMOLED display, SpO2, GPS and 100+ sports modes.',
  JSON_ARRAY(
    'https://picsum.photos/seed/watch1/960/720',
    'https://picsum.photos/seed/watch1b/960/720'
  ),
  JSON_OBJECT(
    'Display', '1.78" AMOLED',
    'Sensors', 'SpO2, HR, GPS',
    'Waterproof', '5 ATM'
  ),
  JSON_ARRAY('Fitness', 'AMOLED')
),
(
  'p-fab-001',
  'Shirting Fabric (Pure Cotton) - per meter',
  'WeaveCraft',
  'Clothing',
  299.00,
  399.00,
  4.30,
  412,
  12000,
  'meter',
  'per meter',
  0.50,
  0.50,
  'https://picsum.photos/seed/fabric1/480/360',
  'Soft breathable cotton shirting fabric ideal for men''s shirts. Sold per meter.',
  JSON_ARRAY(
    'https://picsum.photos/seed/fabric1/960/720',
    'https://picsum.photos/seed/fabric1b/960/720'
  ),
  JSON_OBJECT(
    'Width', '58 inches',
    'Material', '100% Cotton',
    'Pattern', 'Solid',
    'GSM', '150',
    'Suitable For', 'Men''s Shirts'
  ),
  JSON_ARRAY('Men', 'Fabric', 'Meter')
),
(
  'p-fab-002',
  'Shirting Fabric (Poly-Cotton) - per meter',
  'TexBlend',
  'Clothing',
  219.00,
  299.00,
  4.10,
  286,
  9800,
  'meter',
  'per meter',
  0.25,
  0.50,
  'https://picsum.photos/seed/fabric2/480/360',
  'Durable poly-cotton shirting fabric with easy-care finish. Sold per meter.',
  JSON_ARRAY(
    'https://picsum.photos/seed/fabric2/960/720'
  ),
  JSON_OBJECT(
    'Width', '60 inches',
    'Material', 'Poly-Cotton',
    'Pattern', 'Checks',
    'GSM', '140',
    'Suitable For', 'Men''s Shirts'
  ),
  JSON_ARRAY('Men', 'Fabric', 'Meter')
),
(
  'p-shirt-001',
  'Men''s Classic Oxford Shirt',
  'UrbanStitch',
  'Clothing',
  999.00,
  1499.00,
  4.20,
  673,
  9300,
  'unit',
  NULL,
  1.00,
  1.00,
  'https://picsum.photos/seed/shirt1/480/360',
  'Classic oxford men''s shirt with a regular fit and button-down collar.',
  JSON_ARRAY(
    'https://picsum.photos/seed/shirt1/960/720',
    'https://picsum.photos/seed/shirt1b/960/720'
  ),
  JSON_OBJECT(
    'Material', '100% Cotton',
    'Fit', 'Regular',
    'Sleeve', 'Full'
  ),
  JSON_ARRAY('Men', 'Shirts')
)
ON DUPLICATE KEY UPDATE
  title = VALUES(title),
  brand = VALUES(brand),
  category = VALUES(category),
  price = VALUES(price),
  mrp = VALUES(mrp),
  rating = VALUES(rating),
  reviews = VALUES(reviews),
  popularity = VALUES(popularity),
  unit_type = VALUES(unit_type),
  unit_label = VALUES(unit_label),
  qty_step = VALUES(qty_step),
  min_qty = VALUES(min_qty),
  thumbnail = VALUES(thumbnail),
  description = VALUES(description),
  images = VALUES(images),
  specs = VALUES(specs),
  tags = VALUES(tags),
  updated_at = CURRENT_TIMESTAMP;

INSERT INTO users (name, email, password_hash)
VALUES ('Eco User', 'eco@example.com', NULL)
ON DUPLICATE KEY UPDATE
  name = VALUES(name),
  updated_at = CURRENT_TIMESTAMP;
