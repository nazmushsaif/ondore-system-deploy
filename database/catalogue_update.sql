-- ONDORE CATALOGUE UPDATE
-- Run this ONCE in MySQL Workbench only if ondore_db already exists.
-- It does not drop tables, customer accounts, orders, carts or messages.

USE ondore_db;

START TRANSACTION;

-- Add the expanded category set. Existing category rows are refreshed safely.
INSERT INTO categories (name, display_name, image) VALUES
  ('Gadgets', 'Gadgets', 'Photos/Earbud.jpg'),
  ('Electronics', 'Electronics', 'Photos/Speaker.jpg'),
  ('Computer & Office', 'Computer & Office', 'Photos/Keyboard.jpeg'),
  ('Fashion', 'Fashion', 'Photos/Boys Shoe1.jpg'),
  ('Personal Care', 'Personal Care', 'Photos/Trimmer.jpeg'),
  ('Beauty & Accessories', 'Beauty & Accessories', 'Photos/Perfume.jpeg'),
  ('Home & Kitchen', 'Home & Kitchen', 'Photos/Grinder.jpg'),
  ('Home Improvement', 'Home Improvement', 'Photos/SS Shower.jpeg'),
  ('Sports & Fitness', 'Sports & Fitness', 'Photos/Football.jpeg'),
  ('Toys & Kids', 'Toys & Kids', 'Photos/WhatsApp Image 2026-09-24 at 2.50.12 PM (1).jpeg'),
  ('Power & Travel', 'Power & Travel', 'Photos/WhatsApp Image 2026-09-24 at 2.50.09 PM (1).jpeg')
ON DUPLICATE KEY UPDATE
  display_name = VALUES(display_name), image = VALUES(image);

-- Move original products into their clearer new groups without changing stock.
UPDATE products SET category_id = (SELECT category_id FROM categories WHERE name = 'Computer & Office')
WHERE product_slug IN ('mouse', 'keyboard', 'mousepad');
UPDATE products SET category_id = (SELECT category_id FROM categories WHERE name = 'Beauty & Accessories')
WHERE product_slug = 'perfume';
UPDATE products SET category_id = (SELECT category_id FROM categories WHERE name = 'Home & Kitchen')
WHERE product_slug = 'grinder';
UPDATE products SET category_id = (SELECT category_id FROM categories WHERE name = 'Sports & Fitness')
WHERE product_slug = 'football';

-- Old installations used a missing sneaker asset. Correct its name and image.
UPDATE products
SET product_slug = 'urban-runner', name = 'Urban Runner Sneakers',
    image = 'Photos/Boys Shoe1.jpg', description = 'Comfortable all-day sneakers with a versatile shape that works from commute to weekend.'
WHERE product_slug = 'sneaker';

-- Insert the 19 product images added after the original 17-item catalogue.
-- If this file is run again, prices, stock and past orders are left untouched.
INSERT INTO products (product_slug, name, category_id, price, old_price, image, rating, description) VALUES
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
  ('wireless-keyboard-mouse-set', 'Wireless Keyboard & Mouse Set', (SELECT category_id FROM categories WHERE name='Computer & Office'), 2150.00, 2450.00, 'Photos/WhatsApp Image 2026-09-24 at 2.50.14 PM (1).jpeg', 4.8, 'A neat wireless keyboard and mouse pair for productive desks and home offices.')
ON DUPLICATE KEY UPDATE product_slug = product_slug;

COMMIT;

-- Confirm the expected result:
SELECT COUNT(*) AS catalogue_product_count FROM products WHERE is_active = 1;
SELECT name, display_name FROM categories ORDER BY display_name;
