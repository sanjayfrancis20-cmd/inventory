-- products table
CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  unit TEXT,
  category TEXT,
  brand TEXT,
  stock INTEGER DEFAULT 0,
  status TEXT,
  image TEXT,
  createdAt DATETIME DEFAULT (datetime('now')),
  updatedAt DATETIME DEFAULT (datetime('now'))
);

-- inventory logs
CREATE TABLE IF NOT EXISTS inventory_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  productId INTEGER NOT NULL,
  oldStock INTEGER,
  newStock INTEGER,
  changedBy TEXT,
  timestamp DATETIME DEFAULT (datetime('now')),
  FOREIGN KEY(productId) REFERENCES products(id)
);
INSERT OR IGNORE INTO products (name, unit, category, brand, stock, status, image) VALUES
('Apple iPhone 14', 'pcs', 'Electronics', 'Apple', 12, 'In Stock', 'https://example.com/iphone.jpg'),
('Logitech Wireless Mouse','pcs','Electronics','Logitech', 0,'Out of Stock','https://images.pexels.com/photos/204611/pexels-photo-204611.jpeg'),
('Nike Running Shoes','pair','Fashion','Nike',5,'In Stock','https://images.pexels.com/photos/2529148/pexels-photo-2529148.jpeg'),
('Office Chair','pcs','Furniture','Ikea',2,'In Stock','https://images.pexels.com/photos/37347/office-chair-ergonomic.jpg'),
('USB-C Cable','pcs','Accessories','Anker',0,'Out of Stock','https://images.pexels.com/photos/325153/pexels-photo-325153.jpeg');







