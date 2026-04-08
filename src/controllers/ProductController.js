import { productCategoryModel } from '../models/ProductCategory.js';
import { productModel, productImageModel, productVideoModel, productSpecificationModel } from '../models/Product.js';
import { generateSlug } from '../utils/helpers.js';
import { errorResponse, successResponse, paginatedResponse, createdResponse, updatedResponse, deletedResponse } from '../utils/response.js';
import { paginate, getPaginationMeta } from '../utils/helpers.js';

export const categoryController = {
  async create(req, res) {
    try {
      const { name, description, imageUrl, metaTitle, metaDescription, metaKeywords, customScripts } = req.body;

      if (!name) {
        return errorResponse(res, 'Category name is required', 400);
      }

      const slug = generateSlug(name);
      const existing = await productCategoryModel.findBySlug(slug);
      if (existing) {
        return errorResponse(res, 'Category already exists', 400);
      }

      const categoryId = await productCategoryModel.create({
        name,
        slug,
        description,
        imageUrl,
        metaTitle,
        metaDescription,
        metaKeywords,
        customScripts,
        status: 'active',
      });

      const category = await productCategoryModel.findById(categoryId);
      return createdResponse(res, category);
    } catch (error) {
      console.error('Create category error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async update(req, res) {
    try {
      const { id } = req.params;
      const { name, description, imageUrl, metaTitle, metaDescription, metaKeywords, customScripts, status, displayOrder } = req.body;

      const category = await productCategoryModel.findById(id);
      if (!category) {
        return errorResponse(res, 'Category not found', 404);
      }

      const slug = generateSlug(name || category.name);

      await productCategoryModel.update(id, {
        name,
        slug,
        description,
        imageUrl,
        metaTitle,
        metaDescription,
        metaKeywords,
        customScripts,
        status,
        displayOrder,
      });

      const updated = await productCategoryModel.findById(id);
      return updatedResponse(res, updated);
    } catch (error) {
      console.error('Update category error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async getById(req, res) {
    try {
      const { id } = req.params;
      const category = await productCategoryModel.findById(id);

      if (!category) {
        return errorResponse(res, 'Category not found', 404);
      }

      return successResponse(res, category);
    } catch (error) {
      console.error('Get category error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async getAll(req, res) {
    try {
      const { page = 1, limit = 10, status } = req.query;
      const { offset, limit: pageLimit } = paginate(page, limit);

      const categories = await productCategoryModel.getAll(pageLimit, offset, status);
      const total = await productCategoryModel.count(status);
      const pagination = getPaginationMeta(total, parseInt(page), pageLimit);

      return paginatedResponse(res, categories, pagination);
    } catch (error) {
      console.error('Get all categories error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async getPublic(req, res) {
    try {
      const categories = await productCategoryModel.getWithProductCount();
      return successResponse(res, categories);
    } catch (error) {
      console.error('Get public categories error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async getBySlug(req, res) {
    try {
      const { slug } = req.params;
      const category = await productCategoryModel.findBySlug(slug);

      if (!category) {
        return errorResponse(res, 'Category not found', 404);
      }

      return successResponse(res, category);
    } catch (error) {
      console.error('Get category by slug error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async delete(req, res) {
    try {
      const { id } = req.params;

      const category = await productCategoryModel.findById(id);
      if (!category) {
        return errorResponse(res, 'Category not found', 404);
      }

      await productCategoryModel.delete(id);
      return deletedResponse(res, 'Category deleted successfully');
    } catch (error) {
      console.error('Delete category error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },
};

export const productController = {
  async create(req, res) {
    try {
      const { categoryId, name, shortDescription, fullDescription, sku, metaTitle, metaDescription, metaKeywords, customScripts, status } = req.body;

      if (!categoryId || !name) {
        return errorResponse(res, 'Category and product name are required', 400);
      }

      const category = await productCategoryModel.findById(categoryId);
      if (!category) {
        return errorResponse(res, 'Category not found', 404);
      }

      const slug = generateSlug(name);
      const existing = await productModel.findBySlug(slug);
      if (existing) {
        return errorResponse(res, 'Product already exists', 400);
      }

      const productId = await productModel.create({
        categoryId,
        name,
        slug,
        shortDescription,
        fullDescription,
        sku,
        metaTitle,
        metaDescription,
        metaKeywords,
        customScripts,
        status: status || 'draft',
      });

      const product = await productModel.findById(productId);
      return createdResponse(res, product);
    } catch (error) {
      console.error('Create product error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async update(req, res) {
    try {
      const { id } = req.params;
      const { name, shortDescription, fullDescription, sku, metaTitle, metaDescription, metaKeywords, customScripts, status } = req.body;

      const product = await productModel.findById(id);
      if (!product) {
        return errorResponse(res, 'Product not found', 404);
      }

      const slug = generateSlug(name || product.name);

      await productModel.update(id, {
        name,
        slug,
        shortDescription,
        fullDescription,
        sku,
        metaTitle,
        metaDescription,
        metaKeywords,
        customScripts,
        status,
      });

      const updated = await productModel.findById(id);
      return updatedResponse(res, updated);
    } catch (error) {
      console.error('Update product error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async getById(req, res) {
    try {
      const { id } = req.params;
      const product = await productModel.findById(id);

      if (!product) {
        return errorResponse(res, 'Product not found', 404);
      }

      // Get related data
      const images = await productImageModel.getByProduct(id);
      const videos = await productVideoModel.getByProduct(id);
      const specs = await productSpecificationModel.getByProduct(id);

      return successResponse(res, {
        ...product,
        images,
        videos,
        specifications: specs,
      });
    } catch (error) {
      console.error('Get product error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async getAll(req, res) {
    try {
      const { page = 1, limit = 10, status } = req.query;
      const { offset, limit: pageLimit } = paginate(page, limit);

      const products = await productModel.getAll(pageLimit, offset, status);
      const total = await productModel.count(status);
      const pagination = getPaginationMeta(total, parseInt(page), pageLimit);

      return paginatedResponse(res, products, pagination);
    } catch (error) {
      console.error('Get all products error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async getByCategory(req, res) {
    try {
      const { slug } = req.params;
      const { page = 1, limit = 12 } = req.query;
      const { offset, limit: pageLimit } = paginate(page, limit);

      const category = await productCategoryModel.findBySlug(slug);
      if (!category) {
        return errorResponse(res, 'Category not found', 404);
      }

      const products = await productModel.getByCategory(category.id, pageLimit, offset);
      const total = await productModel.countByCategory(category.id);
      const pagination = getPaginationMeta(total, parseInt(page), pageLimit);

      return paginatedResponse(res, products, pagination);
    } catch (error) {
      console.error('Get products by category error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async getBySlug(req, res) {
    try {
      const { slug } = req.params;
      const product = await productModel.findBySlug(slug);

      if (!product) {
        return errorResponse(res, 'Product not found', 404);
      }

      const images = await productImageModel.getByProduct(product.id);
      const videos = await productVideoModel.getByProduct(product.id);
      const specs = await productSpecificationModel.getByProduct(product.id);

      return successResponse(res, {
        ...product,
        images,
        videos,
        specifications: specs,
      });
    } catch (error) {
      console.error('Get product by slug error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async delete(req, res) {
    try {
      const { id } = req.params;

      const product = await productModel.findById(id);
      if (!product) {
        return errorResponse(res, 'Product not found', 404);
      }

      // Delete related data
      await productImageModel.deleteByProduct(id);
      await productVideoModel.deleteByProduct(id);
      await productSpecificationModel.deleteByProduct(id);
      await productModel.delete(id);

      return deletedResponse(res, 'Product deleted successfully');
    } catch (error) {
      console.error('Delete product error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async search(req, res) {
    try {
      const { q, limit = 10, offset = 0 } = req.query;

      if (!q) {
        return errorResponse(res, 'Search query required', 400);
      }

      const results = await productModel.search(q, parseInt(limit), parseInt(offset));
      return successResponse(res, results);
    } catch (error) {
      console.error('Search products error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },
};
