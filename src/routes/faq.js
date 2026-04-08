import express from 'express';
import { faqCategoryController, faqItemController } from '../controllers/FAQController.js';
import { authenticateToken, authorize } from '../middleware/auth.js';

const router = express.Router();

// Public
router.get('/faq/page/:pageType', faqItemController.getForPage);  // e.g. /faq/page/homepage
router.get('/faq/homepage', faqItemController.getForHomepage);     // backward-compatible alias
router.get('/faq/category/:slug', faqItemController.getByCategory);
router.get('/faq/product-category/:slug', faqItemController.getByProductCategorySlug);

// Admin - Product Category FAQs
router.get('/admin/product-categories/:categoryId/faqs', authenticateToken, authorize('super_admin', 'admin'), faqItemController.getByProductCategory);
router.post('/admin/product-categories/:categoryId/faqs', authenticateToken, authorize('super_admin', 'admin'), faqItemController.create);

// Admin - Categories
router.get('/admin/faq-categories', authenticateToken, authorize('super_admin', 'admin'), faqCategoryController.getAll);
router.post('/admin/faq-categories', authenticateToken, authorize('super_admin', 'admin'), faqCategoryController.create);
router.delete('/admin/faq-categories/:id', authenticateToken, authorize('super_admin', 'admin'), faqCategoryController.delete);

// Admin - Items
router.get('/admin/faq', authenticateToken, authorize('super_admin', 'admin'), faqItemController.getAll);
router.post('/admin/faq', authenticateToken, authorize('super_admin', 'admin'), faqItemController.create);
router.put('/admin/faq/:id', authenticateToken, authorize('super_admin', 'admin'), faqItemController.update);
router.delete('/admin/faq/:id', authenticateToken, authorize('super_admin', 'admin'), faqItemController.delete);

export default router;
