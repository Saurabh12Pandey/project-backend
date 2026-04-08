import express from 'express';
import { mediaController } from '../controllers/MediaController.js';
import { authenticateToken, authorize } from '../middleware/auth.js';
import { uploadMedia, handleUploadError } from '../middleware/upload.js';
import { uploadLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

router.post('/admin/media/upload', authenticateToken, authorize('super_admin', 'admin'), uploadLimiter, uploadMedia.single('file'), handleUploadError, mediaController.uploadMedia);

export default router;
