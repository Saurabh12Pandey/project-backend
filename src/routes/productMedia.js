import express from 'express';
import { productMediaController } from '../controllers/ProductMediaController.js';
import { authenticateToken, authorize } from '../middleware/auth.js';
import { uploadProduct, uploadProductMedia, handleUploadError } from '../middleware/upload.js';
import { uploadLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

router.post('/admin/products/:productId/images', authenticateToken, authorize('super_admin', 'admin'), uploadLimiter, uploadProductMedia.array('files', 10), handleUploadError, productMediaController.uploadImages);
router.post('/admin/products/:productId/videos', authenticateToken, authorize('super_admin', 'admin'), productMediaController.addVideo);
router.post('/admin/products/:productId/specifications', authenticateToken, authorize('super_admin', 'admin'), productMediaController.addSpecifications);
router.delete('/admin/products/images/:imageId', authenticateToken, authorize('super_admin', 'admin'), productMediaController.deleteImage);
router.delete('/admin/products/videos/:videoId', authenticateToken, authorize('super_admin', 'admin'), productMediaController.deleteVideo);
router.delete('/admin/products/specifications/:specId', authenticateToken, authorize('super_admin', 'admin'), productMediaController.deleteSpecification);
router.put('/admin/products/specifications/:specId', authenticateToken, authorize('super_admin', 'admin'), productMediaController.updateSpecification);

export default router;
