import { globalSettingModel } from '../models/GlobalSettings.js';
import { errorResponse, successResponse, updatedResponse } from '../utils/response.js';

export const settingsController = {
  async getAll(req, res) {
    try {
      const settings = await globalSettingModel.getAllWithDetails();
      return successResponse(res, settings);
    } catch (error) {
      console.error('Get all settings error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async getPublic(req, res) {
    try {
      const settings = await globalSettingModel.getAll();
      const publicSettings = {
        site_title: settings.site_title,
        site_description: settings.site_description,
        site_logo: settings.site_logo,
        company_phone: settings.company_phone,
        company_email: settings.company_email,
        company_address: settings.company_address,
        google_analytics_id: settings.google_analytics_id,
        google_tag_manager_id: settings.google_tag_manager_id,
        meta_pixel_id: settings.meta_pixel_id,
        popup_form_enabled: settings.popup_form_enabled,
      };
      return successResponse(res, publicSettings);
    } catch (error) {
      console.error('Get public settings error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async update(req, res) {
    try {
      const settings = req.body;

      if (typeof settings !== 'object' || Array.isArray(settings)) {
        return errorResponse(res, 'Settings must be an object', 400);
      }

      await globalSettingModel.updateBulk(settings);
      const updated = await globalSettingModel.getAllWithDetails();
      return updatedResponse(res, updated, 'Settings updated successfully');
    } catch (error) {
      console.error('Update settings error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async getSetting(req, res) {
    try {
      const { key } = req.params;
      const setting = await globalSettingModel.get(key);

      if (!setting) {
        return errorResponse(res, 'Setting not found', 404);
      }

      return successResponse(res, setting);
    } catch (error) {
      console.error('Get setting error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async updateSetting(req, res) {
    try {
      const { key } = req.params;
      const { value } = req.body;

      if (value === undefined || value === null) {
        return errorResponse(res, 'Value is required', 400);
      }

      await globalSettingModel.update(key, typeof value === 'object' ? JSON.stringify(value) : value);
      const setting = await globalSettingModel.get(key);

      return updatedResponse(res, setting, 'Setting updated successfully');
    } catch (error) {
      console.error('Update setting error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async uploadLogo(req, res) {
    try {
      if (!req.file) {
        return errorResponse(res, 'No file uploaded', 400);
      }

      const logoPath = `settings/${req.file.filename}`;
      await globalSettingModel.update('site_logo', `/uploads/${logoPath}`);

      return successResponse(res, {
        message: 'Logo uploaded successfully',
        logoUrl: `/uploads/${logoPath}`,
      });
    } catch (error) {
      console.error('Upload logo error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async uploadBrochure(req, res) {
    try {
      if (!req.file) {
        return errorResponse(res, 'No brochure file uploaded', 400);
      }

      const docPath = `docs/${req.file.filename}`;
      await globalSettingModel.update('company_brochure', `/uploads/${docPath}`);

      return successResponse(res, {
        message: 'Brochure uploaded successfully',
        brochureUrl: `/uploads/${docPath}`,
      });
    } catch (error) {
      console.error('Upload brochure error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async getSEOSettings(req, res) {
    try {
      const seoSettings = {
        google_analytics: await globalSettingModel.get('google_analytics_id'),
        google_tag_manager: await globalSettingModel.get('google_tag_manager_id'),
        meta_pixel: await globalSettingModel.get('meta_pixel_id'),
        search_console: await globalSettingModel.get('search_console_verification'),
        robots_content: await globalSettingModel.get('robots_content'),
      };

      return successResponse(res, seoSettings);
    } catch (error) {
      console.error('Get SEO settings error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },

  async updateSEOSettings(req, res) {
    try {
      const { googleAnalytics, googleTagManager, metaPixel, searchConsole, robotsContent } = req.body;

      const updates = {};
      if (googleAnalytics) updates.google_analytics_id = googleAnalytics;
      if (googleTagManager) updates.google_tag_manager_id = googleTagManager;
      if (metaPixel) updates.meta_pixel_id = metaPixel;
      if (searchConsole) updates.search_console_verification = searchConsole;
      if (robotsContent) updates.robots_content = robotsContent;

      await globalSettingModel.updateBulk(updates);

      const updated = await this.getSEOSettings(req, res);
      return updatedResponse(res, updated, 'SEO settings updated successfully');
    } catch (error) {
      console.error('Update SEO settings error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  },
};
