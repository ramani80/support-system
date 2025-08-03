// src/app/lib/emailService.js
import nodemailer from 'nodemailer';

// Configure your email transporter using environment variables.
// It's crucial to use environment variables for sensitive information like credentials.
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST, // e.g., 'smtp.smtp2go.com' or 'smtp-relay.sendinblue.com'
  port: parseInt(process.env.EMAIL_PORT || '587', 10), // e.g., 587 for TLS, 465 for SSL
  secure: process.env.EMAIL_SECURE === 'true', // true for port 465 (SSL), false for other ports (TLS)
  auth: {
    user: process.env.EMAIL_USER, // Your SMTP username (often your API Key ID or email)
    pass: process.env.EMAIL_PASS, // Your SMTP password (often your API Key)
  },
});

/**
 * Sends an activation email to a new agent.
 * @param {string} toEmail - The email address of the recipient.
 * @param {string} agentName - The name of the agent.
 * @param {string} activationLink - The full URL of the activation link.
 */
export const sendActivationEmail = async (toEmail, agentName, activationLink) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_FROM, // Sender email address, e.g., 'no-reply@yourdomain.com'
      to: toEmail,
      subject: 'Activate Your Ticketing System Account',
      html: `
        <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
          <h2 style="color: #0056b3;">Welcome, ${agentName}!</h2>
          <p>Thank you for joining our ticketing system. To activate your account and set your password, please click the link below:</p>
          <p style="margin: 20px 0;">
            <a href="${activationLink}" style="display: inline-block; padding: 10px 20px; background-color: #007bff; color: #ffffff; text-decoration: none; border-radius: 5px;">
              Activate Your Account
            </a>
          </p>
          <p>This link is valid for 24 hours. If it expires, you can request a new one from the login page.</p>
          <p>If you did not sign up for this account, please ignore this email.</p>
          <p>Best regards,<br>The Ticketing System Team</p>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
    console.log(`Activation email sent to ${toEmail}`);
  } catch (error) {
    console.error(`Error sending activation email to ${toEmail}:`, error);
    // Re-throw the error to be caught by the calling API route
    throw new Error('Failed to send activation email.');
  }
};
