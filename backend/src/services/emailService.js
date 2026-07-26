const logger = require('../utils/logger');

const emailService = {
  sendEmail: async ({ to, subject, html }) => {
    try {
      if (process.env.NODE_ENV === 'production') {
        const nodemailer = require('nodemailer');
        const transporter = nodemailer.createTransport({
          host: process.env.SMTP_HOST,
          port: parseInt(process.env.SMTP_PORT) || 587,
          secure: process.env.SMTP_SECURE === 'true',
          auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
          },
        });

        await transporter.sendMail({
          from: process.env.EMAIL_FROM || 'noreply@educms.com',
          to,
          subject,
          html,
        });
        logger.info(`Email sent to ${to}: ${subject}`);
      } else {
        logger.info(`[DEV] Email would be sent to ${to}: ${subject}`);
      }
      return true;
    } catch (error) {
      logger.error('Email sending failed:', error);
      return false;
    }
  },

  sendVerificationEmail: async (email, token) => {
    const verificationUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/verify-email?token=${token}`;
    return emailService.sendEmail({
      to: email,
      subject: 'Verify your EduCMS account',
      html: `<h1>Welcome to EduCMS!</h1><p>Click <a href="${verificationUrl}">here</a> to verify your email address.</p>`
    });
  },

  sendPasswordResetEmail: async (email, token) => {
    const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password?token=${token}`;
    return emailService.sendEmail({
      to: email,
      subject: 'Reset your EduCMS password',
      html: `<h1>Password Reset</h1><p>Click <a href="${resetUrl}">here</a> to reset your password.</p>`
    });
  }
};

module.exports = emailService;
