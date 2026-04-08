import { eventModel, eventImageModel } from '../models/Event.js';
import { generateSlug, formatDate } from '../utils/helpers.js';
import { errorResponse, successResponse, paginatedResponse, createdResponse, updatedResponse, deletedResponse } from '../utils/response.js';
import { paginate, getPaginationMeta } from '../utils/helpers.js';

export const eventController = {
  async create(req, res) {
    try {
      const { title, description, featuredImage, eventDate, eventTime, location, metaTitle, metaDescription, metaKeywords, customScripts, status } = req.body;

      if (!title || !eventDate) {
        return errorResponse(res, 'Title and event date are required', 400);
      }

      const slug = generateSlug(title);
      const existing = await eventModel.findBySlug(slug);
      if (existing) {
        return errorResponse(res, 'Event already exists', 400);
      }

      const eventId = await eventModel.create({
        title,
        slug,
        description,
        featuredImage,
        eventDate,
        eventTime,
        location,
        metaTitle,
        metaDescription,
        metaKeywords,
        customScripts,
        status: status || 'upcoming',
      });

      const event = await eventModel.findById(eventId);
      return createdResponse(res, event);
    } catch (error) {
      console.error('Create event error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async update(req, res) {
    try {
      const { id } = req.params;
      const { title, description, featuredImage, eventDate, eventTime, location, metaTitle, metaDescription, metaKeywords, customScripts, status } = req.body;

      const event = await eventModel.findById(id);
      if (!event) {
        return errorResponse(res, 'Event not found', 404);
      }

      const slug = generateSlug(title || event.title);

      const updateData = {
        title: title || event.title || null,
        slug,
        description: description || event.description || null,
        featuredImage: featuredImage || event.featured_image || null,
        eventDate: eventDate || (event.event_date ? formatDate(event.event_date) : null),
        eventTime: eventTime || event.event_time || null,
        location: location || event.location || null,
        metaTitle: metaTitle || event.meta_title || null,
        metaDescription: metaDescription || event.meta_description || null,
        metaKeywords: metaKeywords || event.meta_keywords || null,
        customScripts: customScripts || event.custom_scripts || null,
        status: status || event.status || 'upcoming',
      };

      await eventModel.update(id, updateData);

      const updated = await eventModel.findById(id);
      return updatedResponse(res, updated);
    } catch (error) {
      console.error('Update event error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async getById(req, res) {
    try {
      const { id } = req.params;
      const event = await eventModel.findById(id);

      if (!event) {
        return errorResponse(res, 'Event not found', 404);
      }

      return successResponse(res, event);
    } catch (error) {
      console.error('Get event error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async getAll(req, res) {
    try {
      const { page = 1, limit = 10, status } = req.query;
      const { offset, limit: pageLimit } = paginate(page, limit);

      const events = await eventModel.getAll(pageLimit, offset, status);
      const total = await eventModel.count(status);
      const pagination = getPaginationMeta(total, parseInt(page), pageLimit);

      return paginatedResponse(res, events, pagination);
    } catch (error) {
      console.error('Get all events error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async getBySlug(req, res) {
    try {
      const { slug } = req.params;
      const event = await eventModel.findBySlug(slug);

      if (!event) {
        return errorResponse(res, 'Event not found', 404);
      }

      return successResponse(res, event);
    } catch (error) {
      console.error('Get event by slug error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async getUpcoming(req, res) {
    try {
      const { limit = 5 } = req.query;
      const events = await eventModel.getUpcoming(parseInt(limit));
      return successResponse(res, events);
    } catch (error) {
      console.error('Get upcoming events error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async delete(req, res) {
    try {
      const { id } = req.params;

      const event = await eventModel.findById(id);
      if (!event) {
        return errorResponse(res, 'Event not found', 404);
      }

      // Delete related images from DB (Multer doesn't delete files automatically here)
      await eventImageModel.deleteByEvent(id);
      await eventModel.delete(id);
      return deletedResponse(res, 'Event deleted successfully');
    } catch (error) {
      console.error('Delete event error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async uploadImages(req, res) {
    try {
      const { id } = req.params;

      if (!req.files || req.files.length === 0) {
        return errorResponse(res, 'No files uploaded', 400);
      }

      const uploadedImages = [];
      for (let i = 0; i < req.files.length; i++) {
        const file = req.files[i];
        const imageUrl = `/uploads/events/${file.filename}`;

        const imageId = await eventImageModel.create({
          eventId: id,
          imageUrl,
          displayOrder: i,
        });

        uploadedImages.push({
          id: imageId,
          imageUrl,
        });
      }

      return successResponse(res, uploadedImages);
    } catch (error) {
      console.error('Upload event images error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async deleteImage(req, res) {
    try {
      const { imageId } = req.params;
      await eventImageModel.delete(imageId);
      return deletedResponse(res, 'Event image deleted successfully');
    } catch (error) {
      console.error('Delete event image error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },
};
