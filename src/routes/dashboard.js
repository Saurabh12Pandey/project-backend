import express from 'express';
import { dashboardController } from '../controllers/DashboardController.js';
import { authenticateToken, authorize } from '../middleware/auth.js';

const router = express.Router();

// Admin dashboard stats — requires authentication
router.get(
  '/admin/dashboard',
  authenticateToken,
  authorize('super_admin', 'admin', 'editor'),
  dashboardController.getStats
);

export default router;
