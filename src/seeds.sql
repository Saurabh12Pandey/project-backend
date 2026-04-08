-- Insert blog categories if they don't exist yet (they should already exist from database.sql)
INSERT IGNORE INTO blog_categories (id, name, slug, status) VALUES 
(1, 'News', 'news', 'active'),
(2, 'Updates', 'updates', 'active'),
(3, 'Industry', 'industry', 'active');

-- Insert initial blog posts
INSERT INTO blog_posts (blog_category_id, title, slug, content, excerpt, featured_image, author_id, status, published_at) VALUES 
(1, 'Sustainable Packaging Solutions for 2024', 'sustainable-packaging-solutions', '<p>Exploring the latest in eco-friendly packaging materials reducing carbon footprint across the supply chain.</p>', 'Exploring the latest in eco-friendly packaging materials...', '/uploads/blogs/sustainable.jpg', 1, 'published', NOW() - INTERVAL 5 DAY),
(3, 'Industry Trends in Cosmetics Packaging', 'industry-trends-cosmetics-packaging', '<p>An in-depth look at how luxury brands are shifting towards refillable cosmetic containers.</p>', 'An in-depth look at luxury cosmetic containers.', '/uploads/blogs/cosmetics.jpg', 1, 'published', NOW() - INTERVAL 10 DAY),
(2, 'How to Choose the Right Spray Pump', 'how-to-choose-spray-pump', '<p>A comprehensive guide to selecting the ideal spray pump mechanism for your specific product viscosity.</p>', 'Guide to selecting spray pumps.', '/uploads/blogs/spray-pump.jpg', 1, 'published', NOW() - INTERVAL 15 DAY);

-- Insert sample events
INSERT INTO events (title, slug, description, event_date, location, status) VALUES 
('Product Launch Event 2024', 'product-launch-2024', '<p>Join us for the launch of our new sustainable line.</p>', DATE(NOW() + INTERVAL 30 DAY), 'Delhi', 'upcoming'),
('Manufacturing Excellence Workshop', 'manufacturing-workshop', '<p>Workshop on best practices in plastic molding.</p>', DATE(NOW() + INTERVAL 60 DAY), 'Mumbai', 'upcoming'),
('International Packaging Expo', 'packaging-expo-germany', '<p>Visit our booth at the biggest packaging expo in Europe.</p>', DATE(NOW() + INTERVAL 90 DAY), 'Germany', 'upcoming');

-- Insert sample leads
INSERT INTO leads (first_name, last_name, email, phone, message, source, status) VALUES 
('John', 'Doe', 'john@example.com', '+1 234 567 890', 'I''m interested in your enterprise package. Can we schedule a demo?', 'Contact Form', 'new'),
('Jane', 'Smith', 'jane@company.com', '+1 345 678 901', 'Need pricing for 50+ licenses of your premium widget.', 'Product Inquiry', 'contacted');
