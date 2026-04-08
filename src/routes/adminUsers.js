import express from 'express';
import { adminUserController } from '../controllers/AdminUserController.js';
import { authenticateToken, authorize } from '../middleware/auth.js';

const router = express.Router();

// All admin user routes require authentication and super_admin role
router.use(authenticateToken, authorize('super_admin'));

// CRUD operations
router.post('/admin/users', adminUserController.create);
router.get('/admin/users', adminUserController.getAll);
router.get('/admin/users/:id', adminUserController.getById);
router.put('/admin/users/:id', adminUserController.update);
router.delete('/admin/users/:id', adminUserController.delete);

// Special operations
router.put('/admin/users/:id/role', adminUserController.updateRole);
router.put('/admin/users/:id/status', adminUserController.updateStatus);

export default router;
