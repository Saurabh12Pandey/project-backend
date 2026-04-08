import express from 'express';
import { pageController } from '../controllers/PageController.js';
import { authenticateToken, authorize } from '../middleware/auth.js';

const router = express.Router();

// Public
router.get('/pages/:slug', pageController.getBySlug);

// Admin
router.post('/admin/pages', authenticateToken, authorize('super_admin', 'admin'), pageController.create);
router.get('/admin/pages', authenticateToken, authorize('super_admin', 'admin'), pageController.getAll);
router.get('/admin/pages/:id', authenticateToken, authorize('super_admin', 'admin'), pageController.getById);
router.put('/admin/pages/:id', authenticateToken, authorize('super_admin', 'admin'), pageController.update);
router.delete('/admin/pages/:id', authenticateToken, authorize('super_admin', 'admin'), pageController.delete);
router.get('/admin/pages/search', authenticateToken, authorize('super_admin', 'admin'), pageController.search);

export default router;
