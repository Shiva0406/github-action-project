-- MySQL initializes this schema on the first empty data volume.
CREATE DATABASE IF NOT EXISTS bakery;
USE bakery;

CREATE TABLE IF NOT EXISTS products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  description VARCHAR(500) NOT NULL,
  price_cents INT UNSIGNED NOT NULL,
  category VARCHAR(60) NOT NULL,
  image_url VARCHAR(500) NOT NULL,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS orders (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  customer_name VARCHAR(120) NOT NULL,
  customer_email VARCHAR(190) NOT NULL,
  customer_phone VARCHAR(40) NOT NULL,
  delivery_address VARCHAR(500) NOT NULL,
  total_cents INT UNSIGNED NOT NULL,
  payment_status ENUM('pending','paid','failed') NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_orders_email (customer_email),
  INDEX idx_orders_created (created_at)
);

CREATE TABLE IF NOT EXISTS order_items (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  order_id BIGINT NOT NULL,
  product_id INT NOT NULL,
  product_name VARCHAR(120) NOT NULL,
  quantity INT UNSIGNED NOT NULL,
  unit_price_cents INT UNSIGNED NOT NULL,
  line_total_cents INT UNSIGNED NOT NULL,
  CONSTRAINT fk_items_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  CONSTRAINT fk_items_product FOREIGN KEY (product_id) REFERENCES products(id)
);

INSERT INTO products (name, description, price_cents, category, image_url) VALUES
('Butter Croissant','Flaky, golden layers made with cultured butter.',425,'Pastry','https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=900'),
('Sourdough Loaf','Slow-fermented country loaf with a crisp crust.',850,'Bread','https://images.unsplash.com/photo-1585478259715-876acc5be8eb?w=900'),
('Strawberry Tart','Vanilla pastry cream, fresh berries and a buttery shell.',675,'Dessert','https://images.unsplash.com/photo-1488477181946-6428a0291777?w=900'),
('Chocolate Cupcake','Rich cocoa sponge topped with silky chocolate frosting.',375,'Cake','https://images.unsplash.com/photo-1486427944299-d1955d23e34d?w=900'),
('Cinnamon Roll','Soft spiral roll finished with a light vanilla glaze.',450,'Pastry','https://images.unsplash.com/photo-1509365465985-25d11c17e812?w=900'),
('Lemon Drizzle Cake','Bright lemon sponge with a delicate citrus glaze.',550,'Cake','https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=900');
