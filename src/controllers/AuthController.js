import { adminUserModel } from '../models/AdminUser.js';
import { comparePassword, hashPassword } from '../utils/helpers.js';
import { generateToken } from '../middleware/auth.js';
import { errorResponse, successResponse } from '../utils/response.js';
import { validateEmail } from '../utils/validation.js';

export const authController = {
  async login(req, res) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return errorResponse(res, 'Email and password are required', 400);
      }

      if (!validateEmail(email)) {
        return errorResponse(res, 'Invalid email format', 400);
      }

      const user = await adminUserModel.findByEmail(email);
      if (!user) {
        return errorResponse(res, 'Invalid email or password', 401);
      }

      if (user.status !== 'active') {
        return errorResponse(res, 'Account is not active', 403);
      }

      const passwordMatch = await comparePassword(password, user.password);
      if (!passwordMatch) {
        return errorResponse(res, 'Invalid email or password', 401);
      }

      await adminUserModel.updateLastLogin(user.id);

      const token = generateToken({
        id: user.id,
        email: user.email,
        role: user.role,
      });

      return successResponse(res, {
        token,
        user: {
          id: user.id,
          email: user.email,
          firstName: user.first_name,
          lastName: user.last_name,
          role: user.role,
        },
      });
    } catch (error) {
      console.error('Login error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async getProfile(req, res) {
    try {
      const user = await adminUserModel.findById(req.user.id);
      if (!user) {
        return errorResponse(res, 'User not found', 404);
      }

      return successResponse(res, user);
    } catch (error) {
      console.error('Get profile error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async updateProfile(req, res) {
    try {
      const { firstName, lastName } = req.body;

      await adminUserModel.update(req.user.id, {
        firstName,
        lastName,
      });

      const user = await adminUserModel.findById(req.user.id);
      return successResponse(res, user);
    } catch (error) {
      console.error('Update profile error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async changePassword(req, res) {
    try {
      const { oldPassword, newPassword, confirmPassword } = req.body;

      if (!oldPassword || !newPassword || !confirmPassword) {
        return errorResponse(res, 'All fields are required', 400);
      }

      if (newPassword !== confirmPassword) {
        return errorResponse(res, 'New passwords do not match', 400);
      }

      if (newPassword.length < 6) {
        return errorResponse(res, 'Password must be at least 6 characters', 400);
      }

      const user = await adminUserModel.findById(req.user.id);
      const passwordMatch = await comparePassword(oldPassword, user.password);

      if (!passwordMatch) {
        return errorResponse(res, 'Old password is incorrect', 401);
      }

      const hashedPassword = await hashPassword(newPassword);
      await adminUserModel.updatePassword(req.user.id, hashedPassword);

      return successResponse(res, { message: 'Password changed successfully' });
    } catch (error) {
      console.error('Change password error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },
};
