import express from 'express';
import { categoryController } from '../controllers/ProductController.js';
import { authenticateToken, authorize } from '../middleware/auth.js';

const router = express.Router();

// Public
router.get('/categories', categoryController.getPublic);
router.get('/categories/:slug', categoryController.getBySlug);

// Admin
router.post('/admin/categories', authenticateToken, authorize('super_admin', 'admin'), categoryController.create);
router.get('/admin/categories', authenticateToken, authorize('super_admin', 'admin'), categoryController.getAll);
router.get('/admin/categories/:id', authenticateToken, authorize('super_admin', 'admin'), categoryController.getById);
router.put('/admin/categories/:id', authenticateToken, authorize('super_admin', 'admin'), categoryController.update);
router.delete('/admin/categories/:id', authenticateToken, authorize('super_admin', 'admin'), categoryController.delete);

export default router;
