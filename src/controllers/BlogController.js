import { blogPostModel, blogCategoryModel, blogTagModel, blogPostTagModel } from '../models/Blog.js';
import { generateSlug } from '../utils/helpers.js';
import { errorResponse, successResponse, paginatedResponse, createdResponse, updatedResponse, deletedResponse } from '../utils/response.js';
import { paginate, getPaginationMeta } from '../utils/helpers.js';

export const blogController = {
  async create(req, res) {
    try {
      const { blogCategoryId, title, content, excerpt, featuredImage, metaTitle, metaDescription, metaKeywords, customScripts, status, tags } = req.body;

      if (!title || !content) {
        return errorResponse(res, 'Title and content are required', 400);
      }

      if (blogCategoryId) {
        const category = await blogCategoryModel.findById(blogCategoryId);
        if (!category) {
          return errorResponse(res, 'Blog category not found', 404);
        }
      }

      const slug = generateSlug(title);
      const existing = await blogPostModel.findBySlug(slug);
      if (existing) {
        return errorResponse(res, 'Blog post already exists', 400);
      }

      const blogId = await blogPostModel.create({
        blogCategoryId,
        title,
        slug,
        content,
        excerpt,
        featuredImage,
        authorId: req.user.id,
        metaTitle,
        metaDescription,
        metaKeywords,
        customScripts,
        status: status || 'draft',
      });

      // Add tags if provided
      if (tags && Array.isArray(tags)) {
        for (const tagName of tags) {
          let tag = await blogTagModel.findBySlug(generateSlug(tagName));
          if (!tag) {
            const tagId = await blogTagModel.create({
              name: tagName,
              slug: generateSlug(tagName),
            });
            tag = { id: tagId };
          }
          await blogPostTagModel.addTag(blogId, tag.id);
        }
      }

      const blog = await blogPostModel.getWithTags(blogId);
      return createdResponse(res, blog);
    } catch (error) {
      console.error('Create blog error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async update(req, res) {
    try {
      const { id } = req.params;
      const { 
        title = null, 
        content = null, 
        excerpt = null, 
        featuredImage = null, 
        metaTitle = null, 
        metaDescription = null, 
        metaKeywords = null, 
        customScripts = null, 
        status = null, 
        tags 
      } = req.body;

      const blog = await blogPostModel.findById(id);
      if (!blog) {
        return errorResponse(res, 'Blog post not found', 404);
      }

      const slug = generateSlug(title || blog.title);

      await blogPostModel.update(id, {
        title,
        slug,
        content,
        excerpt,
        featuredImage,
        metaTitle,
        metaDescription,
        metaKeywords,
        customScripts,
        status,
      });

      // Update tags
      if (tags && Array.isArray(tags)) {
        await blogPostTagModel.removeAllTags(id);
        for (const tagName of tags) {
          let tag = await blogTagModel.findBySlug(generateSlug(tagName));
          if (!tag) {
            const tagId = await blogTagModel.create({
              name: tagName,
              slug: generateSlug(tagName),
            });
            tag = { id: tagId };
          }
          await blogPostTagModel.addTag(id, tag.id);
        }
      }

      const updated = await blogPostModel.getWithTags(id);
      return updatedResponse(res, updated);
    } catch (error) {
      console.error('Update blog error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async getById(req, res) {
    try {
      const { id } = req.params;
      const blog = await blogPostModel.getWithTags(id);

      if (!blog || blog.length === 0) {
        return errorResponse(res, 'Blog post not found', 404);
      }

      return successResponse(res, blog[0]);
    } catch (error) {
      console.error('Get blog error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async getAll(req, res) {
    try {
      const { page = 1, limit = 10, status } = req.query;
      const { offset, limit: pageLimit } = paginate(page, limit);

      const blogs = await blogPostModel.getAll(pageLimit, offset, status);
      const total = await blogPostModel.count(status);
      const pagination = getPaginationMeta(total, parseInt(page), pageLimit);

      return paginatedResponse(res, blogs, pagination);
    } catch (error) {
      console.error('Get all blogs error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async getPublic(req, res) {
    try {
      const { page = 1, limit = 10 } = req.query;
      const { offset, limit: pageLimit } = paginate(page, limit);

      const blogs = await blogPostModel.getAll(pageLimit, offset, 'published');
      const total = await blogPostModel.count('published');
      const pagination = getPaginationMeta(total, parseInt(page), pageLimit);

      return paginatedResponse(res, blogs, pagination);
    } catch (error) {
      console.error('Get public blogs error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async getByCategory(req, res) {
    try {
      const { slug } = req.params;
      const { page = 1, limit = 10 } = req.query;
      const { offset, limit: pageLimit } = paginate(page, limit);

      const category = await blogCategoryModel.findBySlug(slug);
      if (!category) {
        return errorResponse(res, 'Category not found', 404);
      }

      const blogs = await blogPostModel.getByCategory(category.id, pageLimit, offset);
      const total = await blogPostModel.count('published');
      const pagination = getPaginationMeta(total, parseInt(page), pageLimit);

      return paginatedResponse(res, blogs, pagination);
    } catch (error) {
      console.error('Get blogs by category error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async getBySlug(req, res) {
    try {
      const { slug } = req.params;
      const blog = await blogPostModel.findBySlug(slug);

      if (!blog || blog.status !== 'published') {
        return errorResponse(res, 'Blog post not found', 404);
      }

      // Increment view count
      await blogPostModel.incrementViewCount(blog.id);

      const tags = await blogPostTagModel.getTagsByPost(blog.id);
      return successResponse(res, { ...blog, tags });
    } catch (error) {
      console.error('Get blog by slug error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async delete(req, res) {
    try {
      const { id } = req.params;

      const blog = await blogPostModel.findById(id);
      if (!blog) {
        return errorResponse(res, 'Blog post not found', 404);
      }

      await blogPostTagModel.removeAllTags(id);
      await blogPostModel.delete(id);

      return deletedResponse(res, 'Blog post deleted successfully');
    } catch (error) {
      console.error('Delete blog error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async search(req, res) {
    try {
      const { q, limit = 10, offset = 0 } = req.query;

      if (!q) {
        return errorResponse(res, 'Search query required', 400);
      }

      const results = await blogPostModel.search(q, parseInt(limit), parseInt(offset));
      return successResponse(res, results);
    } catch (error) {
      console.error('Search blogs error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },
};

export const blogCategoryController = {
  async create(req, res) {
    try {
      const { name, description, status } = req.body;

      if (!name) {
        return errorResponse(res, 'Category name is required', 400);
      }

      const slug = generateSlug(name);
      const existing = await blogCategoryModel.findBySlug(slug);
      if (existing) {
        return errorResponse(res, 'Category already exists', 400);
      }

      const catId = await blogCategoryModel.create({
        name,
        slug,
        description,
        status: status || 'active',
      });

      const category = await blogCategoryModel.findById(catId);
      return createdResponse(res, category);
    } catch (error) {
      console.error('Create blog category error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async update(req, res) {
    try {
      const { id } = req.params;
      const { 
        name = null, 
        description = null, 
        status = null 
      } = req.body;

      const category = await blogCategoryModel.findById(id);
      if (!category) {
        return errorResponse(res, 'Category not found', 404);
      }

      const slug = generateSlug(name || category.name);

      await blogCategoryModel.update(id, {
        name,
        slug,
        description,
        status,
      });

      const updated = await blogCategoryModel.findById(id);
      return updatedResponse(res, updated);
    } catch (error) {
      console.error('Update blog category error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async getAll(req, res) {
    try {
      const categories = await blogCategoryModel.all();
      return successResponse(res, categories);
    } catch (error) {
      console.error('Get all blog categories error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async delete(req, res) {
    try {
      const { id } = req.params;

      const category = await blogCategoryModel.findById(id);
      if (!category) {
        return errorResponse(res, 'Category not found', 404);
      }

      await blogCategoryModel.delete(id);
      return deletedResponse(res, 'Category deleted successfully');
    } catch (error) {
      console.error('Delete blog category error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },
};

export const blogTagController = {
  async create(req, res) {
    try {
      const { name } = req.body;

      if (!name) {
        return errorResponse(res, 'Tag name is required', 400);
      }

      const slug = generateSlug(name);
      const existing = await blogTagModel.findBySlug(slug);
      if (existing) {
        return errorResponse(res, 'Tag already exists', 400);
      }

      const tagId = await blogTagModel.create({
        name,
        slug,
      });

      const tag = await blogTagModel.findById(tagId);
      return createdResponse(res, tag);
    } catch (error) {
      console.error('Create blog tag error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async update(req, res) {
    try {
      const { id } = req.params;
      const { name = null } = req.body;

      if (!name) {
        return errorResponse(res, 'Tag name is required', 400);
      }

      const tag = await blogTagModel.findById(id);
      if (!tag) {
        return errorResponse(res, 'Tag not found', 404);
      }

      const slug = generateSlug(name);
      const existing = await blogTagModel.findBySlug(slug);
      if (existing && existing.id !== parseInt(id)) {
        return errorResponse(res, 'Tag with this name already exists', 400);
      }

      await blogTagModel.update(id, {
        name,
        slug,
      });

      const updated = await blogTagModel.findById(id);
      return updatedResponse(res, updated);
    } catch (error) {
      console.error('Update blog tag error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async getAll(req, res) {
    try {
      const tags = await blogTagModel.all();
      return successResponse(res, tags);
    } catch (error) {
      console.error('Get all blog tags error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async delete(req, res) {
    try {
      const { id } = req.params;

      const tag = await blogTagModel.findById(id);
      if (!tag) {
        return errorResponse(res, 'Tag not found', 404);
      }

      await blogTagModel.delete(id);
      return deletedResponse(res, 'Tag deleted successfully');
    } catch (error) {
      console.error('Delete blog tag error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },
};
