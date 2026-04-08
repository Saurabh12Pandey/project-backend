import { pageModel } from '../models/Page.js';
import { generateSlug } from '../utils/helpers.js';
import { errorResponse, successResponse, paginatedResponse, createdResponse, updatedResponse, deletedResponse } from '../utils/response.js';
import { paginate, getPaginationMeta } from '../utils/helpers.js';

export const pageController = {
  async create(req, res) {
    try {
      const { title, content, metaTitle, metaDescription, metaKeywords, customScripts, ogTitle, ogDescription, ogImage, status } = req.body;

      if (!title || !content) {
        return errorResponse(res, 'Title and content are required', 400);
      }

      const slug = req.body.slug || generateSlug(title);
      const existingPage = await pageModel.findBySlug(slug);
      if (existingPage) {
        return errorResponse(res, 'A page with this title already exists', 400);
      }

      const pageId = await pageModel.create({
        pageType: 'custom',
        title,
        slug,
        content,
        metaTitle,
        metaDescription,
        metaKeywords,
        customScripts,
        ogTitle,
        ogDescription,
        ogImage,
        status,
      });

      const page = await pageModel.findById(pageId);
      return createdResponse(res, page);
    } catch (error) {
      console.error('Create page error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async update(req, res) {
    try {
      const { id } = req.params;
      const { title, content, metaTitle, metaDescription, metaKeywords, customScripts, ogTitle, ogDescription, ogImage, status } = req.body;

      const page = await pageModel.findById(id);
      if (!page) {
        return errorResponse(res, 'Page not found', 404);
      }

      const slug = req.body.slug || generateSlug(title || page.title);
      
      await pageModel.update(id, {
        title,
        slug,
        content,
        metaTitle,
        metaDescription,
        metaKeywords,
        customScripts,
        ogTitle,
        ogDescription,
        ogImage,
        status,
      });

      const updatedPage = await pageModel.findById(id);
      return updatedResponse(res, updatedPage);
    } catch (error) {
      console.error('Update page error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async getById(req, res) {
    try {
      const { id } = req.params;
      const page = await pageModel.findById(id);

      if (!page) {
        return errorResponse(res, 'Page not found', 404);
      }

      return successResponse(res, page);
    } catch (error) {
      console.error('Get page error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async getAll(req, res) {
    try {
      const { page = 1, limit = 10, status } = req.query;
      const { offset, limit: pageLimit } = paginate(page, limit);

      const pages = await pageModel.getAll(pageLimit, offset, status);
      const total = await pageModel.count(status);
      const pagination = getPaginationMeta(total, parseInt(page), pageLimit);

      return paginatedResponse(res, pages, pagination);
    } catch (error) {
      console.error('Get all pages error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async getBySlug(req, res) {
    try {
      const { slug } = req.params;
      const page = await pageModel.findBySlug(slug);

      if (!page) {
        return errorResponse(res, 'Page not found', 404);
      }

      return successResponse(res, page);
    } catch (error) {
      console.error('Get page by slug error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async delete(req, res) {
    try {
      const { id } = req.params;
      const page = await pageModel.findById(id);

      if (!page) {
        return errorResponse(res, 'Page not found', 404);
      }

      await pageModel.delete(id);
      return deletedResponse(res, 'Page deleted successfully');
    } catch (error) {
      console.error('Delete page error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async search(req, res) {
    try {
      const { q, limit = 10, offset = 0 } = req.query;

      if (!q) {
        return errorResponse(res, 'Search query required', 400);
      }

      const results = await pageModel.search(q, parseInt(limit), parseInt(offset));
      return successResponse(res, results);
    } catch (error) {
      console.error('Search pages error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },
};
