import express from 'express';
import dotenv from 'dotenv';
import 'express-async-errors';
import app from './config/app.js';
import authRoutes from './routes/auth.js';
import pagesRoutes from './routes/pages.js';
import categoriesRoutes from './routes/categories.js';
import productsRoutes from './routes/products.js';
import productMediaRoutes from './routes/productMedia.js';
import blogsRoutes from './routes/blogs.js';
import eventsRoutes from './routes/events.js';
import faqRoutes from './routes/faq.js';
import leadsRoutes from './routes/leads.js';
import contactRoutes from './routes/contact.js';
import settingsRoutes from './routes/settings.js';
import adminUsersRoutes from './routes/adminUsers.js';
import mediaRoutes from './routes/media.js';
import dashboardRoutes from './routes/dashboard.js';

// Load environment variables
dotenv.config();

const PORT = process.env.PORT || 5000;

// ==================== AUTH ROUTES ====================

// ==================== PAGES ROUTES ====================
// Public
// Admin

// ==================== CATEGORIES ROUTES ====================
// Public
// Admin

// ==================== PRODUCTS ROUTES ====================
// Public
// Admin

// ==================== PRODUCT MEDIA ROUTES ====================

// ==================== BLOGS ROUTES ====================
// Public
// Admin

// Blog Categories

// Blog Tags

// ==================== EVENTS ROUTES ====================
// Public
// Admin

// ==================== FAQ ROUTES ====================
// Public
// Admin - Categories
// Admin - Items

// ==================== LEADS ROUTES ====================
// Public
// Admin

// ==================== CONTACT ROUTES ====================
// Public
// Admin

// ==================== SETTINGS ROUTES ====================
// Public
// Admin
// Mount modular routers
app.use('/api/auth', authRoutes);
app.use('/api', pagesRoutes);
app.use('/api', categoriesRoutes);
app.use('/api', productsRoutes);
app.use('/api', productMediaRoutes);
app.use('/api', blogsRoutes);
app.use('/api', eventsRoutes);
app.use('/api', faqRoutes);
app.use('/api', leadsRoutes);
app.use('/api', contactRoutes);
app.use('/api', settingsRoutes);
app.use('/api', adminUsersRoutes);
app.use('/api', mediaRoutes);
app.use('/api', dashboardRoutes);

// ==================== 404 HANDLER ====================
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
  });
});

// ==================== ERROR HANDLER ====================
app.use((error, req, res, next) => {
  console.error('Unhandled error:', error);
  res.status(500).json({
    success: false,
    message: error.message || 'Internal server error',
  });
});

// ==================== START SERVER ====================
app.listen(PORT, () => {
  console.log(`
    ╔══════════════════════════════════════════╗
    ║  Techniplast Backend Server              ║
    ║  Environment: ${process.env.NODE_ENV === 'production' ? 'PRODUCTION    ' : 'DEVELOPMENT    '}║
    ║  Port: ${PORT}                               ║
    ║  Database: ${process.env.DB_NAME}           ║
    ╚══════════════════════════════════════════╝
  `);
});

export default app;
