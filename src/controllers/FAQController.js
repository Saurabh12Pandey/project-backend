import { faqCategoryModel, faqItemModel } from '../models/FAQ.js';
import { generateSlug } from '../utils/helpers.js';
import { errorResponse, successResponse, paginatedResponse, createdResponse, updatedResponse, deletedResponse } from '../utils/response.js';
import { paginate, getPaginationMeta } from '../utils/helpers.js';

export const faqCategoryController = {
  async create(req, res) {
    try {
      const { name, pageType, displayOrder } = req.body;

      if (!name) {
        return errorResponse(res, 'Category name is required', 400);
      }

      const slug = generateSlug(name);
      const existing = await faqCategoryModel.findBySlug(slug);
      if (existing) {
        return errorResponse(res, 'FAQ category already exists', 400);
      }

      const catId = await faqCategoryModel.create({
        name,
        slug,
        pageType: pageType || 'all',
        displayOrder: displayOrder || 0,
      });

      const category = await faqCategoryModel.findById(catId);
      return createdResponse(res, category);
    } catch (error) {
      console.error('Create FAQ category error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async getAll(req, res) {
    try {
      const categories = await faqCategoryModel.all();
      return successResponse(res, categories);
    } catch (error) {
      console.error('Get FAQ categories error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async delete(req, res) {
    try {
      const { id } = req.params;

      const category = await faqCategoryModel.findById(id);
      if (!category) {
        return errorResponse(res, 'Category not found', 404);
      }

      await faqCategoryModel.delete(id);
      return deletedResponse(res, 'Category deleted successfully');
    } catch (error) {
      console.error('Delete FAQ category error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },
};

export const faqItemController = {
  async create(req, res) {
    try {
      const { faqCategoryId, productCategoryId, question, answer, displayOrder } = req.body;

      if (!question || !answer) {
        return errorResponse(res, 'Question and answer are required', 400);
      }

      if (!faqCategoryId && !productCategoryId) {
        return errorResponse(res, 'Either faqCategoryId or productCategoryId is required', 400);
      }

      if (faqCategoryId) {
        const category = await faqCategoryModel.findById(faqCategoryId);
        if (!category) {
          return errorResponse(res, 'FAQ category not found', 404);
        }
      }

      const itemId = await faqItemModel.create({
        faqCategoryId: faqCategoryId || null,
        productCategoryId: productCategoryId || null,
        question,
        answer,
        displayOrder: displayOrder || 0,
        status: 'active',
      });

      const item = await faqItemModel.findById(itemId);
      return createdResponse(res, item);
    } catch (error) {
      console.error('Create FAQ item error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async update(req, res) {
    try {
      const { id } = req.params;
      const { question, answer, displayOrder, status } = req.body;

      const item = await faqItemModel.findById(id);
      if (!item) {
        return errorResponse(res, 'FAQ item not found', 404);
      }

      await faqItemModel.update(id, {
        question,
        answer,
        displayOrder,
        status,
      });

      const updated = await faqItemModel.findById(id);
      return updatedResponse(res, updated);
    } catch (error) {
      console.error('Update FAQ item error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async getAll(req, res) {
    try {
      const { page = 1, limit = 10 } = req.query;
      const { offset, limit: pageLimit } = paginate(page, limit);

      const items = await faqItemModel.getAll(pageLimit, offset);
      const total = await faqItemModel.count();
      const pagination = getPaginationMeta(total, parseInt(page), pageLimit);

      return paginatedResponse(res, items, pagination);
    } catch (error) {
      console.error('Get FAQ items error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async getByCategory(req, res) {
    try {
      const { slug } = req.params;
      const category = await faqCategoryModel.findBySlug(slug);

      if (!category) {
        return errorResponse(res, 'Category not found', 404);
      }

      const items = await faqItemModel.getByCategory(category.id, true);
      return successResponse(res, items);
    } catch (error) {
      console.error('Get FAQ by category error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async getForPage(req, res) {
    try {
      const { pageType } = req.params;
      if (!pageType) {
        return errorResponse(res, 'pageType is required', 400);
      }
      const categories = await faqCategoryModel.getByPageType(pageType);

      const faqData = [];
      for (const cat of categories) {
        const items = await faqItemModel.getByCategory(cat.id, true);
        faqData.push({ category: cat, items });
      }

      return successResponse(res, faqData);
    } catch (error) {
      console.error('Get FAQ for page error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  // Dedicated alias for /faq/homepage (backward-compatible)
  async getForHomepage(req, res) {
    try {
      const categories = await faqCategoryModel.getByPageType('homepage');

      const faqData = [];
      for (const cat of categories) {
        const items = await faqItemModel.getByCategory(cat.id, true);
        faqData.push({ category: cat, items });
      }

      return successResponse(res, faqData);
    } catch (error) {
      console.error('Get FAQ for homepage error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async getByProductCategory(req, res) {
    try {
      const { categoryId } = req.params;
      const items = await faqItemModel.getByProductCategory(categoryId, true);
      return successResponse(res, items);
    } catch (error) {
      console.error('Get FAQ by product category error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async getByProductCategorySlug(req, res) {
    try {
      const { slug } = req.params;
      const items = await faqItemModel.getByProductCategorySlug(slug, true);
      return successResponse(res, items);
    } catch (error) {
      console.error('Get FAQ by product category slug error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async delete(req, res) {
    try {
      const { id } = req.params;

      const item = await faqItemModel.findById(id);
      if (!item) {
        return errorResponse(res, 'FAQ item not found', 404);
      }

      await faqItemModel.delete(id);
      return deletedResponse(res, 'FAQ item deleted successfully');
    } catch (error) {
      console.error('Delete FAQ item error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },
};
