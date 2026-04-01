-- Seed Data for ACU Cafeteria

-- Default Admin User (password: admin123)
INSERT OR IGNORE INTO users (name, email, phone, password_hash, role) VALUES 
  ('Admin', 'admin@acu.edu.ng', '08000000000', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin');

-- Restaurants / Cafeterias
INSERT OR IGNORE INTO restaurants (id, name, description, whatsapp_number, account_number, account_name, bank_name) VALUES 
  (1, 'Emeka Food Kabar', 'Premium cafeteria offering delicious meals including shawarma, spaghetti, chicken and chips. Quality food at affordable prices.', '2348000000001', '0123456789', 'Emeka Food Kabar', 'First Bank'),
  (2, 'Green Corner', 'Your go-to spot for fresh rice, yam and protein dishes served hot and fast. Affordable and tasty.', '2348000000002', '0123456790', 'Green Corner Restaurant', 'GTBank'),
  (3, 'Bolbus Delight', 'Serving mouth-watering Nigerian meals with love. Rice, yam, proteins and more at student-friendly prices.', '2348000000003', '0123456791', 'Bolbus Delight', 'Access Bank'),
  (4, 'Yellow Corner', 'Bright flavors, warm service. Get your daily meals — rice, yam, proteins — fresh and ready.', '2348000000004', '0123456792', 'Yellow Corner', 'UBA'),
  (5, 'Iya Debo', 'Home-style Nigerian cooking served daily. Rich soups, rice varieties and proteins just like mama makes it.', '2348000000005', '0123456793', 'Iya Debo Kitchen', 'Zenith Bank');

-- Menu Items for Emeka Food Kabar (id=1)
INSERT OR IGNORE INTO menu_items (restaurant_id, name, description, price, category) VALUES 
  (1, 'Spaghetti & Turkey', 'Perfectly cooked spaghetti served with juicy turkey. A satisfying combo!', 4700, 'Main'),
  (1, 'Bread & Eggs', 'Fresh bread served with fried eggs. Great for breakfast or a quick snack.', 1000, 'Snacks'),
  (1, 'Yam & Egg Sauce', 'Boiled yam slices served with rich egg sauce. Classic and filling.', 1500, 'Main'),
  (1, 'Shawarma', 'Crispy shawarma wrap filled with veggies, chicken and sauce. A crowd favourite!', 3600, 'Fast Food'),
  (1, 'Chicken & Chips', 'Crispy fried chicken served with hot chips. The ultimate comfort meal.', 4500, 'Fast Food');

-- Menu Items for Green Corner (id=2)
INSERT OR IGNORE INTO menu_items (restaurant_id, name, description, price, category) VALUES 
  (2, 'White Rice (per scoop)', 'Fluffy steamed white rice served fresh daily.', 200, 'Rice'),
  (2, 'Jollof Rice (per scoop)', 'Spiced tomato jollof rice cooked to perfection.', 200, 'Rice'),
  (2, 'Fried Rice (per scoop)', 'Colourful stir-fried rice with mixed vegetables.', 200, 'Rice'),
  (2, 'Spaghetti (per scoop)', 'Saucy Nigerian-style spaghetti.', 200, 'Rice'),
  (2, 'Eggs', 'Boiled or fried egg — your choice.', 200, 'Protein'),
  (2, 'Meat', 'Tasty seasoned beef stew meat.', 200, 'Protein'),
  (2, 'Takeaway Pack', 'Food-grade takeaway pack for your meal.', 200, 'Extras'),
  (2, 'Yam (1 piece)', 'One piece of boiled yam.', 100, 'Main'),
  (2, 'Chicken', 'Well-seasoned stewed or fried chicken.', 700, 'Protein');

-- Menu Items for Bolbus Delight (id=3)
INSERT OR IGNORE INTO menu_items (restaurant_id, name, description, price, category) VALUES 
  (3, 'White Rice (per scoop)', 'Fluffy steamed white rice served fresh daily.', 200, 'Rice'),
  (3, 'Jollof Rice (per scoop)', 'Spiced tomato jollof rice cooked to perfection.', 200, 'Rice'),
  (3, 'Fried Rice (per scoop)', 'Colourful stir-fried rice with mixed vegetables.', 200, 'Rice'),
  (3, 'Spaghetti (per scoop)', 'Saucy Nigerian-style spaghetti.', 200, 'Rice'),
  (3, 'Eggs', 'Boiled or fried egg — your choice.', 200, 'Protein'),
  (3, 'Meat', 'Tasty seasoned beef stew meat.', 200, 'Protein'),
  (3, 'Takeaway Pack', 'Food-grade takeaway pack for your meal.', 200, 'Extras'),
  (3, 'Yam (1 piece)', 'One piece of boiled yam.', 100, 'Main'),
  (3, 'Chicken', 'Well-seasoned stewed or fried chicken.', 700, 'Protein');

-- Menu Items for Yellow Corner (id=4)
INSERT OR IGNORE INTO menu_items (restaurant_id, name, description, price, category) VALUES 
  (4, 'White Rice (per scoop)', 'Fluffy steamed white rice served fresh daily.', 200, 'Rice'),
  (4, 'Jollof Rice (per scoop)', 'Spiced tomato jollof rice cooked to perfection.', 200, 'Rice'),
  (4, 'Fried Rice (per scoop)', 'Colourful stir-fried rice with mixed vegetables.', 200, 'Rice'),
  (4, 'Spaghetti (per scoop)', 'Saucy Nigerian-style spaghetti.', 200, 'Rice'),
  (4, 'Eggs', 'Boiled or fried egg — your choice.', 200, 'Protein'),
  (4, 'Meat', 'Tasty seasoned beef stew meat.', 200, 'Protein'),
  (4, 'Takeaway Pack', 'Food-grade takeaway pack for your meal.', 200, 'Extras'),
  (4, 'Yam (1 piece)', 'One piece of boiled yam.', 100, 'Main'),
  (4, 'Chicken', 'Well-seasoned stewed or fried chicken.', 700, 'Protein');

-- Menu Items for Iya Debo (id=5)
INSERT OR IGNORE INTO menu_items (restaurant_id, name, description, price, category) VALUES 
  (5, 'White Rice (per scoop)', 'Fluffy steamed white rice served fresh daily.', 200, 'Rice'),
  (5, 'Jollof Rice (per scoop)', 'Spiced tomato jollof rice cooked to perfection.', 200, 'Rice'),
  (5, 'Fried Rice (per scoop)', 'Colourful stir-fried rice with mixed vegetables.', 200, 'Rice'),
  (5, 'Spaghetti (per scoop)', 'Saucy Nigerian-style spaghetti.', 200, 'Rice'),
  (5, 'Eggs', 'Boiled or fried egg — your choice.', 200, 'Protein'),
  (5, 'Meat', 'Tasty seasoned beef stew meat.', 200, 'Protein'),
  (5, 'Takeaway Pack', 'Food-grade takeaway pack for your meal.', 200, 'Extras'),
  (5, 'Yam (1 piece)', 'One piece of boiled yam.', 100, 'Main'),
  (5, 'Chicken', 'Well-seasoned stewed or fried chicken.', 700, 'Protein');
