-- =====================================================================
--  ONDORE  —  Database Schema & Seed Data
--  For: Ondore (China → Bangladesh import/wholesale storefront)
--  Engine: MySQL 8.0+ (also works on MariaDB 10.4+)
--  Usage : Open in MySQL Workbench and run the whole script
--          (or:  mysql -u root -p < ondore_database.sql)
-- =====================================================================

CREATE DATABASE IF NOT EXISTS ondore_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE ondore_db;

SET FOREIGN_KEY_CHECKS = 0;

-- ---------------------------------------------------------------------
-- Drop tables if re-running the script (children first)
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS product_reviews;
DROP TABLE IF EXISTS newsletter_subscribers;
DROP TABLE IF EXISTS contact_messages;
DROP TABLE IF EXISTS custom_sourcing_requests;
DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS wishlists;
DROP TABLE IF EXISTS cart_items;
DROP TABLE IF EXISTS carts;
DROP TABLE IF EXISTS addresses;
DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS users;

SET FOREIGN_KEY_CHECKS = 1;

-- =====================================================================
-- 1. USERS  (login.html / register.html / account.html)
-- =====================================================================
CREATE TABLE users (
  user_id        INT AUTO_INCREMENT PRIMARY KEY,
  name           VARCHAR(120)        NOT NULL,
  email          VARCHAR(150)        NOT NULL UNIQUE,
  phone          VARCHAR(30)         NULL,
  password_hash  VARCHAR(255)        NOT NULL,   -- store a bcrypt/argon2 hash, never plain text
  role           ENUM('customer','admin') NOT NULL DEFAULT 'customer',
  created_at     TIMESTAMP           NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at     TIMESTAMP           NOT NULL DEFAULT CURRENT_TIMESTAMP
                                      ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- =====================================================================
-- 2. CATEGORIES  (categories.html tiles / shop.html filters)
-- =====================================================================
CREATE TABLE categories (
  category_id    INT AUTO_INCREMENT PRIMARY KEY,
  name           VARCHAR(60)  NOT NULL UNIQUE,   -- canonical value, matches ?category= in shop.html
  display_name   VARCHAR(80)  NOT NULL,          -- marketing label shown on the tile
  image          VARCHAR(255) NULL,
  created_at     TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- =====================================================================
-- 3. PRODUCTS  (shop.html / product.html)
-- =====================================================================
CREATE TABLE products (
  product_id      INT AUTO_INCREMENT PRIMARY KEY,
  product_slug    VARCHAR(60)    NOT NULL UNIQUE,  -- e.g. "earbuds", used in product.html?id=
  name            VARCHAR(150)   NOT NULL,
  category_id     INT            NOT NULL,
  price           DECIMAL(10,2)  NOT NULL,
  old_price       DECIMAL(10,2)  NULL,
  image           VARCHAR(255)   NULL,
  rating          DECIMAL(2,1)   NOT NULL DEFAULT 0.0,
  description     TEXT           NULL,
  stock_quantity  INT            NOT NULL DEFAULT 100,
  is_active       TINYINT(1)     NOT NULL DEFAULT 1,
  created_at      TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP
                                  ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_products_category
    FOREIGN KEY (category_id) REFERENCES categories(category_id)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE INDEX idx_products_category ON products(category_id);

-- =====================================================================
-- 4. ADDRESSES  (saved delivery details for a returning customer)
-- =====================================================================
CREATE TABLE addresses (
  address_id     INT AUTO_INCREMENT PRIMARY KEY,
  user_id        INT           NOT NULL,
  label          VARCHAR(40)   NOT NULL DEFAULT 'Home',
  full_name      VARCHAR(120)  NOT NULL,
  phone          VARCHAR(30)   NOT NULL,
  address_line   VARCHAR(255)  NOT NULL,
  district       VARCHAR(80)   NOT NULL,
  note           VARCHAR(255)  NULL,
  is_default     TINYINT(1)    NOT NULL DEFAULT 0,
  created_at     TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_addresses_user
    FOREIGN KEY (user_id) REFERENCES users(user_id)
    ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB;

-- =====================================================================
-- 5. CARTS & CART ITEMS  (cart.html — mirrors the "ondoreCart" localStorage key)
-- =====================================================================
CREATE TABLE carts (
  cart_id        INT AUTO_INCREMENT PRIMARY KEY,
  user_id        INT          NULL,               -- NULL while the shopper is a guest
  session_token  VARCHAR(100) NULL,                -- used to identify a guest browser session
  created_at     TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at     TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
                                ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_carts_user
    FOREIGN KEY (user_id) REFERENCES users(user_id)
    ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE cart_items (
  cart_item_id   INT AUTO_INCREMENT PRIMARY KEY,
  cart_id        INT          NOT NULL,
  product_id     INT          NOT NULL,
  quantity       INT          NOT NULL DEFAULT 1,
  added_at       TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_cart_items_cart
    FOREIGN KEY (cart_id) REFERENCES carts(cart_id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_cart_items_product
    FOREIGN KEY (product_id) REFERENCES products(product_id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT uq_cart_product UNIQUE (cart_id, product_id),
  CONSTRAINT chk_cart_qty CHECK (quantity > 0)
) ENGINE=InnoDB;

-- =====================================================================
-- 6. WISHLISTS  (wishlist.html — mirrors "ondoreWishlist" localStorage key)
-- =====================================================================
CREATE TABLE wishlists (
  wishlist_id    INT AUTO_INCREMENT PRIMARY KEY,
  user_id        INT       NOT NULL,
  product_id     INT       NOT NULL,
  created_at     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_wishlists_user
    FOREIGN KEY (user_id) REFERENCES users(user_id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_wishlists_product
    FOREIGN KEY (product_id) REFERENCES products(product_id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT uq_wishlist_product UNIQUE (user_id, product_id)
) ENGINE=InnoDB;

-- =====================================================================
-- 7. ORDERS & ORDER ITEMS  (checkout.html / order-confirmation.html)
-- =====================================================================
CREATE TABLE orders (
  order_id         INT AUTO_INCREMENT PRIMARY KEY,
  order_reference  VARCHAR(30)   NOT NULL UNIQUE,   -- e.g. "ON-2026-0001"
  user_id          INT           NULL,              -- NULL allowed for guest checkout
  full_name        VARCHAR(120)  NOT NULL,
  phone            VARCHAR(30)   NOT NULL,
  email            VARCHAR(150)  NULL,
  address_line     VARCHAR(255)  NOT NULL,
  district         VARCHAR(80)   NOT NULL,
  delivery_note    VARCHAR(255)  NULL,
  payment_method   ENUM('cash_on_delivery','mobile_payment') NOT NULL DEFAULT 'cash_on_delivery',
  order_status     ENUM('pending','confirmed','processing','shipped','delivered','cancelled')
                     NOT NULL DEFAULT 'pending',
  subtotal         DECIMAL(10,2) NOT NULL,
  delivery_fee     DECIMAL(10,2) NOT NULL DEFAULT 80.00,
  total_amount     DECIMAL(10,2) NOT NULL,
  created_at       TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at       TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP
                                  ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_orders_user
    FOREIGN KEY (user_id) REFERENCES users(user_id)
    ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE order_items (
  order_item_id       INT AUTO_INCREMENT PRIMARY KEY,
  order_id            INT           NOT NULL,
  product_id          INT           NULL,          -- kept NULL-able so history survives a deleted product
  product_name_snap   VARCHAR(150)  NOT NULL,       -- product name at time of purchase
  unit_price          DECIMAL(10,2) NOT NULL,       -- price at time of purchase
  quantity            INT           NOT NULL,
  line_total          DECIMAL(10,2) NOT NULL,
  CONSTRAINT fk_order_items_order
    FOREIGN KEY (order_id) REFERENCES orders(order_id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_order_items_product
    FOREIGN KEY (product_id) REFERENCES products(product_id)
    ON UPDATE CASCADE ON DELETE SET NULL,
  CONSTRAINT chk_order_item_qty CHECK (quantity > 0)
) ENGINE=InnoDB;

-- =====================================================================
-- 8. CUSTOM SOURCING REQUESTS  (custom-sourcing.html form)
-- =====================================================================
CREATE TABLE custom_sourcing_requests (
  request_id       INT AUTO_INCREMENT PRIMARY KEY,
  user_id          INT          NULL,
  full_name        VARCHAR(120) NOT NULL,
  phone            VARCHAR(30)  NOT NULL,
  product_query    VARCHAR(255) NOT NULL,   -- "Product name or model" field
  reference_link   VARCHAR(255) NULL,       -- "Reference link or image description" field
  notes            TEXT         NOT NULL,   -- "Quantity and notes" field
  status           ENUM('new','reviewing','quoted','closed') NOT NULL DEFAULT 'new',
  created_at       TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_sourcing_user
    FOREIGN KEY (user_id) REFERENCES users(user_id)
    ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB;

-- =====================================================================
-- 9. CONTACT MESSAGES  (contact.html form)
-- =====================================================================
CREATE TABLE contact_messages (
  message_id   INT AUTO_INCREMENT PRIMARY KEY,
  name         VARCHAR(120)  NOT NULL,
  phone        VARCHAR(30)   NOT NULL,
  email        VARCHAR(150)  NOT NULL,
  message      TEXT          NOT NULL,
  status       ENUM('new','read','replied') NOT NULL DEFAULT 'new',
  created_at   TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- =====================================================================
-- 10. NEWSLETTER SUBSCRIBERS  (footer subscribe form)
-- =====================================================================
CREATE TABLE newsletter_subscribers (
  subscriber_id  INT AUTO_INCREMENT PRIMARY KEY,
  email          VARCHAR(150) NOT NULL UNIQUE,
  subscribed_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- =====================================================================
-- 11. PRODUCT REVIEWS  (for when real reviews replace the static rating)
-- =====================================================================
CREATE TABLE product_reviews (
  review_id     INT AUTO_INCREMENT PRIMARY KEY,
  product_id    INT       NOT NULL,
  user_id       INT       NULL,
  rating        TINYINT   NOT NULL,
  comment       TEXT      NULL,
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_reviews_product
    FOREIGN KEY (product_id) REFERENCES products(product_id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_reviews_user
    FOREIGN KEY (user_id) REFERENCES users(user_id)
    ON UPDATE CASCADE ON DELETE SET NULL,
  CONSTRAINT chk_review_rating CHECK (rating BETWEEN 1 AND 5)
) ENGINE=InnoDB;


-- =====================================================================
--  SEED DATA
-- =====================================================================

-- ---------------------------------------------------------------------
-- Categories (matches the 6 category values used by products in script.js)
-- ---------------------------------------------------------------------
INSERT INTO categories (name, display_name, image) VALUES
  ('Gadgets',        'Gadgets',            'Photos/Earbud.jpg'),
  ('Electronics',    'Electronics',        'Photos/Speaker.jpg'),
  ('Computer & Office', 'Computer & Office', 'Photos/Keyboard.jpeg'),
  ('Fashion',        'Fashion',            'Photos/Boys Shoe1.jpg'),
  ('Personal Care',  'Personal Care',      'Photos/Trimmer.jpeg'),
  ('Beauty & Accessories', 'Beauty & Accessories', 'Photos/Perfume.jpeg'),
  ('Home & Kitchen', 'Home & Kitchen',     'Photos/Grinder.jpg'),
  ('Home Improvement', 'Home Improvement',  'Photos/SS Shower.jpeg'),
  ('Sports & Fitness', 'Sports & Fitness',  'Photos/Football.jpeg'),
  ('Toys & Kids',    'Toys & Kids',        'Photos/WhatsApp Image 2026-09-24 at 2.50.12 PM (1).jpeg'),
  ('Power & Travel', 'Power & Travel',     'Photos/WhatsApp Image 2026-09-24 at 2.50.09 PM (1).jpeg');

-- ---------------------------------------------------------------------
-- Products (the 17 items hardcoded in script.js -> rawProducts)
-- ---------------------------------------------------------------------
INSERT INTO products (product_slug, name, category_id, price, old_price, image, rating, description) VALUES
  ('earbuds',   'Wireless Earbuds',      (SELECT category_id FROM categories WHERE name='Gadgets'),     1290.00, 1490.00, 'Photos/Earbud.jpg',      4.8, 'Compact wireless earbuds with a pocket-size charging case for clear everyday listening.'),
  ('watch',     'Smart Watch',           (SELECT category_id FROM categories WHERE name='Gadgets'),     1890.00, 2190.00, 'Photos/Smartwatch.jpg',  4.7, 'A sleek smart watch for notifications, activity tracking and an easier day on the go.'),
  ('urban-runner',   'Urban Runner Sneakers', (SELECT category_id FROM categories WHERE name='Fashion'), 1650.00, 1900.00, 'Photos/Boys Shoe1.jpg', 4.9, 'Comfortable all-day sneakers with a versatile shape that works from commute to weekend.'),
  ('speaker',   'Portable Speaker',      (SELECT category_id FROM categories WHERE name='Electronics'), 1150.00, 1300.00, 'Photos/Speaker.jpg',     4.6, 'Small Bluetooth speaker with big sound for rooms, desks and get-togethers.'),
  ('powerbank', 'Power Bank',            (SELECT category_id FROM categories WHERE name='Gadgets'),     1390.00, 1590.00, 'Photos/powerbank.jpg',   4.8, 'Reliable portable power for your phone and other daily essentials.'),
  ('mouse',     'Wireless Mouse',        (SELECT category_id FROM categories WHERE name='Computer & Office'), 650.00,  790.00,  'Photos/Mouse.jpg',       4.7, 'A comfortable wireless mouse for study sessions, office work and browsing.'),
  ('headphones','Over-Ear Headphones',   (SELECT category_id FROM categories WHERE name='Electronics'), 1490.00, 1690.00, 'Photos/Headphone.jpg',   4.7, 'Comfortable over-ear headphones for focused music, calls and content.'),
  ('trimmer',   'Grooming Trimmer',      (SELECT category_id FROM categories WHERE name='Personal Care'),890.00, 1050.00, 'Photos/Trimmer.jpeg',    4.8, 'A simple dependable grooming trimmer for a clean routine at home.'),
  ('grinder',   'Kitchen Grinder',       (SELECT category_id FROM categories WHERE name='Home & Kitchen'),1950.00, 2200.00, 'Photos/Grinder.jpg',     4.5, 'A practical kitchen grinder for ingredients and quick everyday preparation.'),
  ('bag',       'Travel Carry Bag',      (SELECT category_id FROM categories WHERE name='Fashion'),     990.00,  1150.00, 'Photos/Van Bag.jpg',     4.7, 'A durable, easy-to-carry bag for commuting, campus and short journeys.'),
  ('keyboard',  'Mechanical Keyboard',   (SELECT category_id FROM categories WHERE name='Computer & Office'),2350.00,2600.00,'Photos/Keyboard.jpeg',   4.9, 'A tactile keyboard built for comfortable typing and long work sessions.'),
  ('router',    'Wi-Fi Router',          (SELECT category_id FROM categories WHERE name='Electronics'), 1750.00, 2000.00, 'Photos/Router.jpeg',     4.6, 'Stay connected with a dependable router for home, study and small offices.'),
  ('perfume',   'Signature Perfume',     (SELECT category_id FROM categories WHERE name='Beauty & Accessories'),1190.00,1350.00,'Photos/Perfume.jpeg',   4.8, 'A lasting everyday fragrance with a clean, confident character.'),
  ('jersey',    'Sports Jersey',         (SELECT category_id FROM categories WHERE name='Fashion'),     780.00,  900.00,  'Photos/Jersey.jpeg',     4.7, 'A comfortable sports jersey with a light feel for casual wear.'),
  ('football',  'Training Football',    (SELECT category_id FROM categories WHERE name='Sports & Fitness'),690.00,790.00,'Photos/Football.jpeg',   4.6, 'A durable football for practice, friendly matches and everyday play.'),
  ('mousepad',  'Desk Mouse Pad',        (SELECT category_id FROM categories WHERE name='Computer & Office'),390.00,450.00,'Photos/Mouse Pad.jpeg',  4.5, 'A smooth desk mouse pad for a cleaner setup.'),
  ('usbhub',    'USB Hub',               (SELECT category_id FROM categories WHERE name='Gadgets'),     590.00,  690.00,  'Photos/USB Hub.jpeg',    4.6, 'Add useful ports to your laptop or desk setup with a compact USB hub.'),
  ('street-flex-shoe', 'Street Flex Shoe', (SELECT category_id FROM categories WHERE name='Fashion'), 1750.00, 2050.00, 'Photos/Boys Shoe2.jpg', 4.7, 'A lightweight everyday shoe with flexible comfort and a clean finish.'),
  ('canvas-classic', 'Canvas Classic Shoe', (SELECT category_id FROM categories WHERE name='Fashion'), 1450.00, 1700.00, 'Photos/Boys Shoe3.png', 4.6, 'Easy-to-style canvas shoes for everyday plans and casual looks.'),
  ('active-sole-shoe', 'Active Sole Shoe', (SELECT category_id FROM categories WHERE name='Fashion'), 1990.00, 2350.00, 'Photos/Boys Shoe4.jpg', 4.8, 'Supportive trainers built for busy days and light activity.'),
  ('city-walk-shoe', 'City Walk Shoe', (SELECT category_id FROM categories WHERE name='Fashion'), 1850.00, 2200.00, 'Photos/Boys Shoe5.jpeg', 4.7, 'A polished casual shoe designed for comfort from morning to evening.'),
  ('everyday-knit-shoe', 'Everyday Knit Shoe', (SELECT category_id FROM categories WHERE name='Fashion'), 2150.00, 2500.00, 'Photos/Boys Shoe6.jpg', 4.9, 'Breathable knit comfort with a modern, easy-to-wear profile.'),
  ('weekend-pace-shoe', 'Weekend Pace Shoe', (SELECT category_id FROM categories WHERE name='Fashion'), 1690.00, 1950.00, 'Photos/Boys Shoe7.jpg', 4.6, 'A durable, simple shoe for relaxed weekends and daily errands.'),
  ('trail-ready-shoe', 'Trail Ready Shoe', (SELECT category_id FROM categories WHERE name='Fashion'), 2290.00, 2650.00, 'Photos/Boys Shoe8.jpeg', 4.8, 'Grippy, durable footwear for outdoor walks and busy streets.'),
  ('precision-trimmer', 'Precision Trimmer', (SELECT category_id FROM categories WHERE name='Personal Care'), 1090.00, 1290.00, 'Photos/Trimmer1.webp', 4.8, 'A compact precision trimmer for a clean, comfortable grooming routine.'),
  ('pro-groom-trimmer', 'Pro Groom Trimmer', (SELECT category_id FROM categories WHERE name='Personal Care'), 1390.00, 1650.00, 'Photos/Trimmer2.jpg', 4.7, 'Reliable multi-use grooming with adjustable settings and a travel-ready size.'),
  ('mini-travel-trimmer', 'Mini Travel Trimmer', (SELECT category_id FROM categories WHERE name='Personal Care'), 790.00, 950.00, 'Photos/Trimmer3.jpg', 4.6, 'A small, practical trimmer for quick touch-ups wherever you are.'),
  ('mini-wireless-earbuds', 'Mini Wireless Earbuds', (SELECT category_id FROM categories WHERE name='Gadgets'), 1490.00, 1690.00, 'Photos/Earbud1.jpg', 4.7, 'Pocket-size wireless earbuds with a compact charging case for everyday listening.'),
  ('rainfall-shower-head', 'Rainfall Shower Head', (SELECT category_id FROM categories WHERE name='Home Improvement'), 690.00, 790.00, 'Photos/SS Shower.jpeg', 4.6, 'An easy-to-maintain shower head with a comfortable, even water flow.'),
  ('aa-battery-pair', 'AA Battery Pair', (SELECT category_id FROM categories WHERE name='Power & Travel'), 350.00, 420.00, 'Photos/WhatsApp Image 2026-09-24 at 2.50.09 PM (1).jpeg', 4.5, 'Reliable AA batteries for household devices, toys and everyday backup power.'),
  ('performance-sports-shoe', 'Performance Sports Shoe', (SELECT category_id FROM categories WHERE name='Sports & Fitness'), 2290.00, 2650.00, 'Photos/WhatsApp Image 2026-09-24 at 2.50.10 PM (3).jpeg', 4.8, 'A grippy, supportive sports shoe for active routines and training sessions.'),
  ('miyu-hair-clips', 'Miyu Hair Clip Set', (SELECT category_id FROM categories WHERE name='Beauty & Accessories'), 290.00, 390.00, 'Photos/WhatsApp Image 2026-09-24 at 2.50.11 PM.jpeg', 4.6, 'A cheerful multipack of hair clips for everyday styling and gifting.'),
  ('rc-helicopter-toy', 'RC Helicopter Toy', (SELECT category_id FROM categories WHERE name='Toys & Kids'), 1890.00, 2190.00, 'Photos/WhatsApp Image 2026-09-24 at 2.50.12 PM (1).jpeg', 4.7, 'A fun remote-control helicopter toy for imaginative indoor and outdoor play.'),
  ('classic-wrist-watch', 'Classic Wrist Watch', (SELECT category_id FROM categories WHERE name='Gadgets'), 1650.00, 1950.00, 'Photos/WhatsApp Image 2026-09-24 at 2.50.12 PM.jpeg', 4.7, 'A detailed classic watch with a confident mechanical-inspired look.'),
  ('handheld-massager', 'Handheld Massager', (SELECT category_id FROM categories WHERE name='Personal Care'), 1350.00, 1550.00, 'Photos/WhatsApp Image 2026-09-24 at 2.50.13 PM.jpeg', 4.6, 'A compact handheld massager with multiple heads for easy at-home comfort.'),
  ('wireless-keyboard-mouse-set', 'Wireless Keyboard & Mouse Set', (SELECT category_id FROM categories WHERE name='Computer & Office'), 2150.00, 2450.00, 'Photos/WhatsApp Image 2026-09-24 at 2.50.14 PM (1).jpeg', 4.8, 'A neat wireless keyboard and mouse pair for productive desks and home offices.');

-- ---------------------------------------------------------------------
-- Create the first dashboard administrator AFTER import:
--   py manage.py create_ondore_admin --name "Ondore Admin" --email "you@example.com"
-- The command asks for a password and hashes it securely. Do not place a
-- password or a placeholder password hash in this SQL file.
-- ---------------------------------------------------------------------

-- =====================================================================
--  Quick sanity checks (safe to delete — for use in MySQL Workbench)
-- =====================================================================
-- SELECT * FROM categories;
-- SELECT p.product_slug, p.name, c.name AS category, p.price, p.old_price FROM products p JOIN categories c ON c.category_id = p.category_id;
-- SELECT * FROM users;
