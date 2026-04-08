import express from 'express';
import { eventController } from '../controllers/EventController.js';
import { authenticateToken, authorize } from '../middleware/auth.js';
import { uploadEvent, handleUploadError } from '../middleware/upload.js';

const router = express.Router();

// Public
router.get('/events', eventController.getAll);
router.get('/events/upcoming', eventController.getUpcoming);
router.get('/events/:slug', eventController.getBySlug);

// Admin
router.post('/admin/events', authenticateToken, authorize('super_admin', 'admin'), eventController.create);
router.get('/admin/events', authenticateToken, authorize('super_admin', 'admin'), eventController.getAll);
router.get('/admin/events/:id', authenticateToken, authorize('super_admin', 'admin'), eventController.getById);
router.put('/admin/events/:id', authenticateToken, authorize('super_admin', 'admin'), eventController.update);
router.delete('/admin/events/:id', authenticateToken, authorize('super_admin', 'admin'), eventController.delete);

// Media
router.post('/admin/events/:id/images', authenticateToken, authorize('super_admin', 'admin'), uploadEvent.array('files', 10), handleUploadError, eventController.uploadImages);
router.delete('/admin/events/images/:imageId', authenticateToken, authorize('super_admin', 'admin'), eventController.deleteImage);

export default router;
