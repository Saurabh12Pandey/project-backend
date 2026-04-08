import { leadModel } from '../models/Lead.js';
import { contactMessageModel } from '../models/ContactMessage.js';
import { errorResponse, successResponse, paginatedResponse, createdResponse, updatedResponse, deletedResponse } from '../utils/response.js';
import { paginate, getPaginationMeta } from '../utils/helpers.js';
import { validateEmail, validatePhone, validateRequiredFields } from '../utils/validation.js';
import { mailer } from '../utils/mailer.js';

export const leadController = {
  async create(req, res) {
    try {
      const { firstName, lastName, email, phone, company, message } = req.body;

      // Validation
      const errors = validateRequiredFields(req.body, ['firstName', 'email']);
      if (errors) {
        return errorResponse(res, 'Missing required fields', 400, errors);
      }

      if (!validateEmail(email)) {
        return errorResponse(res, 'Invalid email format', 400);
      }

      if (phone && !validatePhone(phone)) {
        return errorResponse(res, 'Invalid phone format', 400);
      }

      const leadId = await leadModel.create({
        firstName,
        lastName,
        email,
        phone,
        company,
        message,
        source: 'popup_form',
      });

      const lead = await leadModel.findById(leadId);
      
      // Notify Admin
      await mailer.notifyAdmins('Lead', {
        Name: `${firstName} ${lastName || ''}`,
        Email: email,
        Phone: phone,
        Company: company,
        Message: message,
        Source: 'Website Popup Form'
      });

      return createdResponse(res, lead);
    } catch (error) {
      console.error('Create lead error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async getAll(req, res) {
    try {
      const { page = 1, limit = 10, status } = req.query;
      const { offset, limit: pageLimit } = paginate(page, limit);

      const leads = await leadModel.getAll(pageLimit, offset, status);
      const total = await leadModel.count(status);
      const pagination = getPaginationMeta(total, parseInt(page), pageLimit);

      return paginatedResponse(res, leads, pagination);
    } catch (error) {
      console.error('Get all leads error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async getById(req, res) {
    try {
      const { id } = req.params;
      const lead = await leadModel.findById(id);

      if (!lead) {
        return errorResponse(res, 'Lead not found', 404);
      }

      return successResponse(res, lead);
    } catch (error) {
      console.error('Get lead error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async update(req, res) {
    try {
      const { id } = req.params;
      const { status, assignedTo, notes } = req.body;

      const lead = await leadModel.findById(id);
      if (!lead) {
        return errorResponse(res, 'Lead not found', 404);
      }

      await leadModel.update(id, {
        status,
        assignedTo,
        notes,
      });

      const updated = await leadModel.findById(id);
      return updatedResponse(res, updated);
    } catch (error) {
      console.error('Update lead error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async getStatistics(req, res) {
    try {
      const stats = await leadModel.getStatistics();
      return successResponse(res, stats[0]);
    } catch (error) {
      console.error('Get lead statistics error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async delete(req, res) {
    try {
      const { id } = req.params;

      const lead = await leadModel.findById(id);
      if (!lead) {
        return errorResponse(res, 'Lead not found', 404);
      }

      await leadModel.delete(id);
      return deletedResponse(res, 'Lead deleted successfully');
    } catch (error) {
      console.error('Delete lead error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },
};

export const contactMessageController = {
  async create(req, res) {
    try {
      const { name, email, phone, subject, message } = req.body;

      // Validation
      const errors = validateRequiredFields(req.body, ['name', 'email', 'message']);
      if (errors) {
        return errorResponse(res, 'Missing required fields', 400, errors);
      }

      if (!validateEmail(email)) {
        return errorResponse(res, 'Invalid email format', 400);
      }

      if (phone && !validatePhone(phone)) {
        return errorResponse(res, 'Invalid phone format', 400);
      }

      const messageId = await contactMessageModel.create({
        name,
        email,
        phone,
        subject,
        message,
      });

      const contactMsg = await contactMessageModel.findById(messageId);

      // Notify Admin
      await mailer.notifyAdmins('Contact Inquiry', {
        Name: name,
        Email: email,
        Phone: phone,
        Subject: subject,
        Message: message
      });

      return createdResponse(res, contactMsg, 'Message sent successfully');
    } catch (error) {
      console.error('Create contact message error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async getAll(req, res) {
    try {
      const { page = 1, limit = 10, status } = req.query;
      const { offset, limit: pageLimit } = paginate(page, limit);

      const messages = await contactMessageModel.getAll(pageLimit, offset, status);
      const total = await contactMessageModel.count(status);
      const pagination = getPaginationMeta(total, parseInt(page), pageLimit);

      return paginatedResponse(res, messages, pagination);
    } catch (error) {
      console.error('Get all contact messages error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async getById(req, res) {
    try {
      const { id } = req.params;
      const message = await contactMessageModel.findById(id);

      if (!message) {
        return errorResponse(res, 'Message not found', 404);
      }

      // Mark as read if unread
      if (message.status === 'unread') {
        await contactMessageModel.markAsRead(id);
      }

      const updated = await contactMessageModel.findById(id);
      return successResponse(res, updated);
    } catch (error) {
      console.error('Get contact message error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async reply(req, res) {
    try {
      const { id } = req.params;
      const { replyMessage } = req.body;

      if (!replyMessage) {
        return errorResponse(res, 'Reply message is required', 400);
      }

      const message = await contactMessageModel.findById(id);
      if (!message) {
        return errorResponse(res, 'Message not found', 404);
      }

      await contactMessageModel.update(id, {
        status: 'replied',
        repliedBy: req.user.id,
        replyMessage,
      });

      const updated = await contactMessageModel.findById(id);
      return updatedResponse(res, updated, 'Reply sent successfully');
    } catch (error) {
      console.error('Reply to message error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async delete(req, res) {
    try {
      const { id } = req.params;

      const message = await contactMessageModel.findById(id);
      if (!message) {
        return errorResponse(res, 'Message not found', 404);
      }

      await contactMessageModel.delete(id);
      return deletedResponse(res, 'Message deleted successfully');
    } catch (error) {
      console.error('Delete contact message error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },
};
