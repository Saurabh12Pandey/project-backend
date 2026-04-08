-- Techniplast CMS Database Schema
-- This script creates all necessary tables for the Techniplast CMS system

-- Create Database
CREATE DATABASE IF NOT EXISTS techniplast_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE techniplast_db;

-- ==================== ADMIN & AUTHENTICATION ====================

-- Admin Users Table
CREATE TABLE IF NOT EXISTS admin_users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  first_name VARCHAR(100),
  last_name VARCHAR(100),
  role ENUM('super_admin', 'admin', 'editor') DEFAULT 'editor',
  status ENUM('active', 'inactive', 'suspended') DEFAULT 'active',
  last_login TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY idx_email (email),
  KEY idx_status (status),
  KEY idx_created_at (created_at)
);

-- ==================== GLOBAL SETTINGS ====================

-- Global Settings Table
CREATE TABLE IF NOT EXISTS global_settings (
  id INT PRIMARY KEY AUTO_INCREMENT,
  setting_key VARCHAR(255) UNIQUE NOT NULL,
  setting_value LONGTEXT,
  setting_type ENUM('string', 'json', 'boolean', 'number') DEFAULT 'string',
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY idx_setting_key (setting_key)
);

-- ==================== PAGES MANAGEMENT ====================

-- Pages Table
CREATE TABLE IF NOT EXISTS pages (
  id INT PRIMARY KEY AUTO_INCREMENT,
  page_type ENUM('home', 'about', 'infrastructure', 'contact', 'custom') DEFAULT 'custom',
  title VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE NOT NULL,
  content LONGTEXT,
  meta_title VARCHAR(255),
  meta_description TEXT,
  meta_keywords VARCHAR(500),
  custom_scripts LONGTEXT,
  og_title VARCHAR(255),
  og_description TEXT,
  og_image VARCHAR(500),
  status ENUM('draft', 'published', 'archived') DEFAULT 'draft',
  published_at TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY idx_slug (slug),
  KEY idx_status (status),
  KEY idx_page_type (page_type),
  KEY idx_created_at (created_at)
);

-- ==================== PRODUCT CATEGORIES ====================

-- Product Categories Table
CREATE TABLE IF NOT EXISTS product_categories (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE NOT NULL,
  description LONGTEXT,
  image_url VARCHAR(500),
  display_order INT DEFAULT 0,
  meta_title VARCHAR(255),
  meta_description TEXT,
  meta_keywords VARCHAR(500),
  custom_scripts LONGTEXT,
  status ENUM('active', 'inactive', 'archived') DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY idx_slug (slug),
  KEY idx_status (status),
  KEY idx_display_order (display_order),
  KEY idx_created_at (created_at)
);

-- ==================== PRODUCTS ====================

-- Products Table
CREATE TABLE IF NOT EXISTS products (
  id INT PRIMARY KEY AUTO_INCREMENT,
  category_id INT NOT NULL,
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE NOT NULL,
  short_description TEXT,
  full_description LONGTEXT,
  sku VARCHAR(100) UNIQUE,
  status ENUM('active', 'inactive', 'draft', 'archived') DEFAULT 'draft',
  meta_title VARCHAR(255),
  meta_description TEXT,
  meta_keywords VARCHAR(500),
  custom_scripts LONGTEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES product_categories(id) ON DELETE CASCADE,
  KEY idx_slug (slug),
  KEY idx_category_id (category_id),
  KEY idx_status (status),
  KEY idx_sku (sku),
  KEY idx_created_at (created_at)
);

-- Product Images Table
CREATE TABLE IF NOT EXISTS product_images (
  id INT PRIMARY KEY AUTO_INCREMENT,
  product_id INT NOT NULL,
  image_url VARCHAR(500) NOT NULL,
  alt_text VARCHAR(255),
  title_tag VARCHAR(255),
  display_order INT DEFAULT 0,
  is_primary BOOLEAN DEFAULT FALSE,
  uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  KEY idx_product_id (product_id),
  KEY idx_is_primary (is_primary),
  KEY idx_display_order (display_order)
);

-- Product Videos Table
CREATE TABLE IF NOT EXISTS product_videos (
  id INT PRIMARY KEY AUTO_INCREMENT,
  product_id INT NOT NULL,
  video_url VARCHAR(500) NOT NULL,
  video_type ENUM('youtube', 'vimeo', 'custom') DEFAULT 'youtube',
  title VARCHAR(255),
  description TEXT,
  display_order INT DEFAULT 0,
  uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  KEY idx_product_id (product_id),
  KEY idx_display_order (display_order)
);

-- Product Specifications Table
CREATE TABLE IF NOT EXISTS product_specifications (
  id INT PRIMARY KEY AUTO_INCREMENT,
  product_id INT NOT NULL,
  spec_name VARCHAR(255) NOT NULL,
  spec_value TEXT,
  display_order INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  KEY idx_product_id (product_id),
  KEY idx_display_order (display_order)
);

-- ==================== MEDIA (BLOGS & EVENTS) ====================

-- Blog Categories Table
CREATE TABLE IF NOT EXISTS blog_categories (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE NOT NULL,
  description TEXT,
  status ENUM('active', 'inactive') DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY idx_slug (slug),
  KEY idx_status (status)
);

-- Blog Posts Table
CREATE TABLE IF NOT EXISTS blog_posts (
  id INT PRIMARY KEY AUTO_INCREMENT,
  blog_category_id INT,
  title VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE NOT NULL,
  content LONGTEXT,
  excerpt TEXT,
  featured_image VARCHAR(500),
  author_id INT NOT NULL,
  meta_title VARCHAR(255),
  meta_description TEXT,
  meta_keywords VARCHAR(500),
  custom_scripts LONGTEXT,
  status ENUM('draft', 'published', 'archived') DEFAULT 'draft',
  published_at TIMESTAMP NULL,
  view_count INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (blog_category_id) REFERENCES blog_categories(id) ON DELETE SET NULL,
  FOREIGN KEY (author_id) REFERENCES admin_users(id) ON DELETE RESTRICT,
  KEY idx_slug (slug),
  KEY idx_status (status),
  KEY idx_blog_category_id (blog_category_id),
  KEY idx_published_at (published_at),
  KEY idx_created_at (created_at)
);

-- Blog Tags Table
CREATE TABLE IF NOT EXISTS blog_tags (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) UNIQUE NOT NULL,
  slug VARCHAR(100) UNIQUE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  KEY idx_slug (slug)
);

-- Blog Post Tags Junction Table
CREATE TABLE IF NOT EXISTS blog_post_tags (
  id INT PRIMARY KEY AUTO_INCREMENT,
  blog_post_id INT NOT NULL,
  blog_tag_id INT NOT NULL,
  FOREIGN KEY (blog_post_id) REFERENCES blog_posts(id) ON DELETE CASCADE,
  FOREIGN KEY (blog_tag_id) REFERENCES blog_tags(id) ON DELETE CASCADE,
  UNIQUE KEY unique_post_tag (blog_post_id, blog_tag_id),
  KEY idx_blog_tag_id (blog_tag_id)
);

-- Events Table
CREATE TABLE IF NOT EXISTS events (
  id INT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE NOT NULL,
  description LONGTEXT,
  featured_image VARCHAR(500),
  event_date DATE NOT NULL,
  event_time TIME,
  location VARCHAR(500),
  meta_title VARCHAR(255),
  meta_description TEXT,
  meta_keywords VARCHAR(500),
  custom_scripts LONGTEXT,
  status ENUM('upcoming', 'ongoing', 'completed', 'cancelled', 'archived') DEFAULT 'upcoming',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY idx_slug (slug),
  KEY idx_status (status),
  KEY idx_event_date (event_date),
  KEY idx_created_at (created_at)
);

-- Event Images Table
CREATE TABLE IF NOT EXISTS event_images (
  id INT PRIMARY KEY AUTO_INCREMENT,
  event_id INT NOT NULL,
  image_url VARCHAR(500) NOT NULL,
  display_order INT DEFAULT 0,
  uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
  KEY idx_event_id (event_id),
  KEY idx_display_order (display_order)
);

-- ==================== FAQ SECTION ====================

-- FAQ Categories Table
CREATE TABLE IF NOT EXISTS faq_categories (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE NOT NULL,
  display_order INT DEFAULT 0,
  page_type ENUM('homepage', 'category_page', 'all') DEFAULT 'all',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  KEY idx_slug (slug),
  KEY idx_display_order (display_order)
);

-- FAQ Items Table
CREATE TABLE IF NOT EXISTS faq_items (
  id INT PRIMARY KEY AUTO_INCREMENT,
  faq_category_id INT NULL,
  product_category_id INT NULL,
  question VARCHAR(500) NOT NULL,
  answer LONGTEXT,
  display_order INT DEFAULT 0,
  status ENUM('active', 'inactive') DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (faq_category_id) REFERENCES faq_categories(id) ON DELETE CASCADE,
  FOREIGN KEY (product_category_id) REFERENCES product_categories(id) ON DELETE CASCADE,
  KEY idx_faq_category_id (faq_category_id),
  KEY idx_product_category_id (product_category_id),
  KEY idx_status (status),
  KEY idx_display_order (display_order)
);

-- ==================== LEAD MANAGEMENT ====================

-- Leads Table
CREATE TABLE IF NOT EXISTS leads (
  id INT PRIMARY KEY AUTO_INCREMENT,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100),
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  company VARCHAR(255),
  message LONGTEXT,
  source VARCHAR(100),
  status ENUM('new', 'contacted', 'qualified', 'converted', 'rejected') DEFAULT 'new',
  notes TEXT,
  assigned_to INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (assigned_to) REFERENCES admin_users(id) ON DELETE SET NULL,
  KEY idx_email (email),
  KEY idx_status (status),
  KEY idx_created_at (created_at),
  KEY idx_phone (phone)
);

-- ==================== CONTACT INQUIRIES ====================

-- Contact Messages Table
CREATE TABLE IF NOT EXISTS contact_messages (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  subject VARCHAR(255),
  message LONGTEXT NOT NULL,
  status ENUM('unread', 'read', 'replied', 'archived') DEFAULT 'unread',
  replied_by INT,
  reply_message LONGTEXT,
  replied_at TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (replied_by) REFERENCES admin_users(id) ON DELETE SET NULL,
  KEY idx_email (email),
  KEY idx_status (status),
  KEY idx_created_at (created_at)
);

-- ==================== AUDIT LOGS ====================

-- Admin Activity Logs Table
CREATE TABLE IF NOT EXISTS admin_activity_logs (
  id INT PRIMARY KEY AUTO_INCREMENT,
  admin_id INT,
  action VARCHAR(255) NOT NULL,
  entity_type VARCHAR(100),
  entity_id INT,
  old_values JSON,
  new_values JSON,
  ip_address VARCHAR(45),
  user_agent TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (admin_id) REFERENCES admin_users(id) ON DELETE SET NULL,
  KEY idx_admin_id (admin_id),
  KEY idx_entity_type (entity_type),
  KEY idx_created_at (created_at)
);

-- ==================== INSERT DEFAULT DATA ====================

-- Insert default global settings
INSERT INTO global_settings (setting_key, setting_value, setting_type, description) VALUES
('site_title', 'Techniplast - Packaging Solutions', 'string', 'Website title'),
('site_description', 'Premium plastic packaging solutions for pharmaceutical, cosmetic, and industrial sectors', 'string', 'Website meta description'),
('google_analytics_id', '', 'string', 'Google Analytics tracking ID'),
('google_tag_manager_id', '', 'string', 'Google Tag Manager ID'),
('meta_pixel_id', '', 'string', 'Facebook Meta Pixel ID'),
('search_console_verification', '', 'string', 'Google Search Console verification code'),
('robots_content', 'User-agent: *\nDisallow:\n', 'string', 'Robots.txt content'),
('site_logo', '/uploads/settings/logo.png', 'string', 'Site logo URL'),
('company_phone', '+91-XXXXXXXXXX', 'string', 'Company contact number'),
('company_email', 'info@techniplast.com', 'string', 'Company email'),
('company_address', 'Your Office Address', 'string', 'Company address'),
('popup_form_enabled', 'true', 'boolean', 'Enable popup form on website');

-- Insert default FAQ categories
INSERT INTO faq_categories (name, slug, page_type, display_order) VALUES
('General', 'general', 'homepage', 1),
('Products', 'products', 'category_page', 2),
('Shipping', 'shipping', 'homepage', 3);

-- Insert default blog category
INSERT INTO blog_categories (name, slug, status) VALUES
('News', 'news', 'active'),
('Updates', 'updates', 'active'),
('Industry', 'industry', 'active');

-- Insert default admin user (password is 'Admin@123' - CHANGE IN PRODUCTION)
INSERT INTO admin_users (email, password, first_name, last_name, role, status) VALUES
('admin@techniplast.com', '$2a$10$3WfM.YvN0L5qU7K2j.X7IOvJYdF.6y/7A3N8q.q5W4M3kX9L2Q9e.', 'Admin', 'User', 'super_admin', 'active');

-- Create indexes for performance optimization
CREATE INDEX idx_products_category_status ON products(category_id, status);
CREATE INDEX idx_blog_posts_category_status ON blog_posts(blog_category_id, status);
CREATE INDEX idx_product_images_product_display ON product_images(product_id, display_order);
CREATE INDEX idx_event_images_event_display ON event_images(event_id, display_order);

-- Add fulltext indexes for search
ALTER TABLE products ADD FULLTEXT INDEX ft_product_search (name, short_description, full_description);
ALTER TABLE blog_posts ADD FULLTEXT INDEX ft_blog_search (title, content);
ALTER TABLE pages ADD FULLTEXT INDEX ft_pages_search (title, content);
