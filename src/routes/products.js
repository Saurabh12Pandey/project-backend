import express from 'express';
import { productController } from '../controllers/ProductController.js';
import { authenticateToken, authorize } from '../middleware/auth.js';

const router = express.Router();

// Public
router.get('/products', productController.getAll);
router.get('/products/category/:slug', productController.getByCategory);
router.get('/products/:slug', productController.getBySlug);
router.get('/products/search', productController.search);


// Admin
router.post('/admin/products', authenticateToken, authorize('super_admin', 'admin'), productController.create);
router.get('/admin/products', authenticateToken, authorize('super_admin', 'admin'), productController.getAll);
router.get('/admin/products/:id', authenticateToken, authorize('super_admin', 'admin'), productController.getById);
router.put('/admin/products/:id', authenticateToken, authorize('super_admin', 'admin'), productController.update);
router.delete('/admin/products/:id', authenticateToken, authorize('super_admin', 'admin'), productController.delete);

export default router;
