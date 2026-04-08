import express from 'express';
import { settingsController } from '../controllers/SettingsController.js';
import { authenticateToken, authorize } from '../middleware/auth.js';
import { uploadSettings, uploadBrochure, handleUploadError } from '../middleware/upload.js';
import { uploadLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

// Public
router.get('/settings', settingsController.getPublic);

// Admin
router.get('/admin/settings', authenticateToken, authorize('super_admin', 'admin'), settingsController.getAll);
router.put('/admin/settings', authenticateToken, authorize('super_admin', 'admin'), settingsController.update);
router.get('/admin/settings/:key', authenticateToken, authorize('super_admin', 'admin'), settingsController.getSetting);
router.put('/admin/settings/:key', authenticateToken, authorize('super_admin', 'admin'), settingsController.updateSetting);
router.post('/admin/settings/logo', authenticateToken, authorize('super_admin', 'admin'), uploadLimiter, uploadSettings.single('file'), handleUploadError, settingsController.uploadLogo);
router.post('/admin/settings/brochure', authenticateToken, authorize('super_admin', 'admin'), uploadLimiter, uploadBrochure.single('file'), handleUploadError, settingsController.uploadBrochure);
router.get('/admin/settings/seo', authenticateToken, authorize('super_admin', 'admin'), settingsController.getSEOSettings);
router.put('/admin/settings/seo', authenticateToken, authorize('super_admin', 'admin'), settingsController.updateSEOSettings);

export default router;
