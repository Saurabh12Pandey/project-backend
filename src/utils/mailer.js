import nodemailer from 'nodemailer';
import { globalSettingModel } from '../models/GlobalSettings.js';

/**
 * Mailer Utility - Sends emails using dynamic SMTP configuration from the database.
 * Usage:
 * import { mailer } from '../utils/mailer.js';
 * await mailer.sendMail({ to: 'admin@example.com', subject: 'New Lead', text: 'Hello!' });
 */
export const mailer = {
  async getTransporter() {
    // Fetch configuration from Global Settings table
    const settings = await globalSettingModel.getAll();
    
    const host = settings.smtp_host;
    const port = parseInt(settings.smtp_port) || 587;
    const user = settings.smtp_user;
    const pass = settings.smtp_pass;
    const secure = settings.smtp_secure === 'ssl' || port === 465;

    if (!host || !user || !pass) {
      console.warn('SMTP Settings are incomplete. Email not sent.');
      return null;
    }

    return nodemailer.createTransport({
      host,
      port,
      secure,
      auth: {
        user,
        pass,
      },
      tls: {
        rejectUnauthorized: false, // Helps with some mail providers
      },
    });
  },

  async sendMail({ to, subject, html, text }) {
    try {
      const transporter = await this.getTransporter();
      if (!transporter) return { success: false, message: 'SMTP Not Configured' };

      const settings = await globalSettingModel.getAll();
      const fromName = settings.site_title || 'Techni Plast';
      const fromEmail = settings.company_email || settings.smtp_user;

      const info = await transporter.sendMail({
        from: `"${fromName}" <${fromEmail}>`,
        to,
        subject,
        text,
        html,
      });

      console.log('Message sent: %s', info.messageId);
      return { success: true, messageId: info.messageId };
    } catch (error) {
      console.error('Send mail error:', error);
      return { success: false, error: error.message };
    }
  },

  /**
   * Helper to notify admins about new leads/messages
   */
  async notifyAdmins(type, data) {
    const settings = await globalSettingModel.getAll();
    const adminEmail = settings.notification_emails || settings.company_email;

    if (!adminEmail) {
      console.warn('No admin notification email set.');
      return;
    }

    const subject = `[Techni Plast] New ${type} Received!`;
    const html = `
      <div style="font-family: sans-serif; padding: 20px; color: #333;">
        <h2 style="color: #000;">New ${type} Notification</h2>
        <p>A new <strong>${type}</strong> has been submitted through the website.</p>
        <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;" />
        <table style="width: 100%; border-collapse: collapse;">
          ${Object.entries(data).map(([key, val]) => `
            <tr>
              <td style="padding: 8px 0; border-bottom: 1px solid #f9f9f9; font-weight: bold; width: 30%;">${key.charAt(0).toUpperCase() + key.slice(1)}</td>
              <td style="padding: 8px 0; border-bottom: 1px solid #f9f9f9;">${val || '-'}</td>
            </tr>
          `).join('')}
        </table>
        <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;" />
        <p style="font-size: 12px; color: #999;">Notification sent automatically from Techni Plast CMS.</p>
      </div>
    `;

    return await this.sendMail({ to: adminEmail, subject, html });
  }
};
