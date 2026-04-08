import express from 'express';
import { leadController } from '../controllers/LeadController.js';
import { authenticateToken, authorize } from '../middleware/auth.js';

const router = express.Router();

// Public
router.post('/leads', leadController.create);

// Admin
router.get('/admin/leads', authenticateToken, authorize('super_admin', 'admin'), leadController.getAll);
router.get('/admin/leads/statistics', authenticateToken, authorize('super_admin', 'admin'), leadController.getStatistics);
router.get('/admin/leads/:id', authenticateToken, authorize('super_admin', 'admin'), leadController.getById);
router.put('/admin/leads/:id', authenticateToken, authorize('super_admin', 'admin'), leadController.update);
router.delete('/admin/leads/:id', authenticateToken, authorize('super_admin', 'admin'), leadController.delete);

export default router;
