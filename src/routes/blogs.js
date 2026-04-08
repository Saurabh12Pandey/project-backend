import express from 'express';
import { blogController, blogCategoryController, blogTagController } from '../controllers/BlogController.js';
import { authenticateToken, authorize } from '../middleware/auth.js';

const router = express.Router();

// Public
router.get('/blogs', blogController.getPublic);
router.get('/blogs/:slug', blogController.getBySlug);
router.get('/blogs/category/:slug', blogController.getByCategory);
router.get('/blogs/search', blogController.search);

// Admin - Blogs
router.post('/admin/blogs', authenticateToken, authorize('super_admin', 'admin', 'editor'), blogController.create);
router.get('/admin/blogs', authenticateToken, authorize('super_admin', 'admin', 'editor'), blogController.getAll);
router.get('/admin/blogs/:id', authenticateToken, authorize('super_admin', 'admin', 'editor'), blogController.getById);
router.put('/admin/blogs/:id', authenticateToken, authorize('super_admin', 'admin', 'editor'), blogController.update);
router.delete('/admin/blogs/:id', authenticateToken, authorize('super_admin', 'admin'), blogController.delete);

// Blog Categories
router.get('/admin/blog-categories', authenticateToken, authorize('super_admin', 'admin'), blogCategoryController.getAll);
router.post('/admin/blog-categories', authenticateToken, authorize('super_admin', 'admin'), blogCategoryController.create);
router.put('/admin/blog-categories/:id', authenticateToken, authorize('super_admin', 'admin'), blogCategoryController.update);
router.delete('/admin/blog-categories/:id', authenticateToken, authorize('super_admin', 'admin'), blogCategoryController.delete);

// Blog Tags
router.get('/admin/blog-tags', authenticateToken, authorize('super_admin', 'admin'), blogTagController.getAll);
router.post('/admin/blog-tags', authenticateToken, authorize('super_admin', 'admin'), blogTagController.create);
router.put('/admin/blog-tags/:id', authenticateToken, authorize('super_admin', 'admin'), blogTagController.update);
router.delete('/admin/blog-tags/:id', authenticateToken, authorize('super_admin', 'admin'), blogTagController.delete);

export default router;
