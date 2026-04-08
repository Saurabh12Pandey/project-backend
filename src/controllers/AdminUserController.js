import { adminUserModel } from '../models/AdminUser.js';
import { hashPassword } from '../utils/helpers.js';
import { errorResponse, successResponse, paginatedResponse, createdResponse, updatedResponse, deletedResponse } from '../utils/response.js';
import { paginate, getPaginationMeta } from '../utils/helpers.js';
import { validateEmail } from '../utils/validation.js';

export const adminUserController = {
  // Create new admin user
  async create(req, res) {
    try {
      const { email, password, firstName, lastName, role, status } = req.body;

      if (!email || !password) {
        return errorResponse(res, 'Email and password are required', 400);
      }

      if (!validateEmail(email)) {
        return errorResponse(res, 'Invalid email format', 400);
      }

      if (password.length < 6) {
        return errorResponse(res, 'Password must be at least 6 characters', 400);
      }

      const existing = await adminUserModel.findByEmail(email);
      if (existing) {
        return errorResponse(res, 'Email is already in use', 400);
      }

      if (!['super_admin', 'admin', 'editor'].includes(role)) {
        return errorResponse(res, 'Invalid role', 400);
      }

      const hashedPassword = await hashPassword(password);
      const userId = await adminUserModel.create({
        email,
        password: hashedPassword,
        firstName,
        lastName,
        role: role || 'editor',
        status: status || 'active',
      });

      const user = await adminUserModel.findById(userId);
      return createdResponse(res, user);
    } catch (error) {
      console.error('Create admin user error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  // Get all admin users
  async getAll(req, res) {
    try {
      const { page = 1, limit = 10, role, status } = req.query;
      const { offset, limit: pageLimit } = paginate(page, limit);

      const users = await adminUserModel.getAll(pageLimit, offset);
      const total = await adminUserModel.count();
      const pagination = getPaginationMeta(total, parseInt(page), pageLimit);

      return paginatedResponse(res, users, pagination);
    } catch (error) {
      console.error('Get admin users error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  // Get admin user by ID
  async getById(req, res) {
    try {
      const { id } = req.params;
      const user = await adminUserModel.findById(id);

      if (!user) {
        return errorResponse(res, 'User not found', 404);
      }

      return successResponse(res, user);
    } catch (error) {
      console.error('Get admin user error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  // Update admin user
  async update(req, res) {
    try {
      const { id } = req.params;
      const { firstName, lastName, role, status } = req.body;

      const user = await adminUserModel.findById(id);
      if (!user) {
        return errorResponse(res, 'User not found', 404);
      }

      if (role && !['super_admin', 'admin', 'editor'].includes(role)) {
        return errorResponse(res, 'Invalid role', 400);
      }

      if (status && !['active', 'inactive', 'suspended'].includes(status)) {
        return errorResponse(res, 'Invalid status', 400);
      }

      await adminUserModel.update(id, {
        firstName,
        lastName,
        role: role || user.role,
        status: status || user.status,
      });

      const updatedUser = await adminUserModel.findById(id);
      return updatedResponse(res, updatedUser);
    } catch (error) {
      console.error('Update admin user error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  // Delete admin user
  async delete(req, res) {
    try {
      const { id } = req.params;

      // Prevent deleting the only super_admin
      const user = await adminUserModel.findById(id);
      if (!user) {
        return errorResponse(res, 'User not found', 404);
      }

      if (user.role === 'super_admin') {
        const superAdminCount = await adminUserModel.countByRole('super_admin');
        if (superAdminCount <= 1) {
          return errorResponse(res, 'Cannot delete the only super admin', 400);
        }
      }

      await adminUserModel.delete(id);
      return deletedResponse(res);
    } catch (error) {
      console.error('Delete admin user error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  // Update admin user role
  async updateRole(req, res) {
    try {
      const { id } = req.params;
      const { role } = req.body;

      if (!role || !['super_admin', 'admin', 'editor'].includes(role)) {
        return errorResponse(res, 'Invalid role', 400);
      }

      const user = await adminUserModel.findById(id);
      if (!user) {
        return errorResponse(res, 'User not found', 404);
      }

      await adminUserModel.update(id, { role });
      const updatedUser = await adminUserModel.findById(id);
      return successResponse(res, updatedUser);
    } catch (error) {
      console.error('Update role error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  // Update admin user status
  async updateStatus(req, res) {
    try {
      const { id } = req.params;
      const { status } = req.body;

      if (!status || !['active', 'inactive', 'suspended'].includes(status)) {
        return errorResponse(res, 'Invalid status', 400);
      }

      const user = await adminUserModel.findById(id);
      if (!user) {
        return errorResponse(res, 'User not found', 404);
      }

      await adminUserModel.update(id, { status });
      const updatedUser = await adminUserModel.findById(id);
      return successResponse(res, updatedUser);
    } catch (error) {
      console.error('Update status error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },
};
