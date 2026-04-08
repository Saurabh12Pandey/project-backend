import express from 'express';
import { contactMessageController } from '../controllers/LeadController.js';
import { authenticateToken, authorize } from '../middleware/auth.js';

const router = express.Router();

// Public
router.post('/contact', contactMessageController.create);

// Admin
router.get('/admin/contact-messages', authenticateToken, authorize('super_admin', 'admin'), contactMessageController.getAll);
router.get('/admin/contact-messages/:id', authenticateToken, authorize('super_admin', 'admin'), contactMessageController.getById);
router.put('/admin/contact-messages/:id', authenticateToken, authorize('super_admin', 'admin'), contactMessageController.reply);
router.delete('/admin/contact-messages/:id', authenticateToken, authorize('super_admin', 'admin'), contactMessageController.delete);

export default router;
