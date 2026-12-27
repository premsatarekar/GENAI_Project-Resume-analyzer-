import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

// SMTP server se connection
const transporter = nodemailer.createTransport({
  host: env.SMTP_HOST,
  port: env.SMTP_PORT,
  auth: {
    user: env.SMTP_USER,
    pass: env.SMTP_PASS,
  },
});

// User ke text me se HTML ke special characters hata do
const escapeHtml = (text) =>
  String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

// Generic mail bhejne wala function
export const sendEmail = async ({ to, subject, html, text }) => {
  await transporter.sendMail({
    from: env.EMAIL_FROM,
    to,
    subject,
    html,
    text,
  });
};

export const sendVerificationEmail = async (user, token) => {
  // Ye link frontend ke page pe jayega, wo token ko API ko bhejega
  const link = `${env.CLIENT_URL}/verify-email?token=${token}`;
  const name = escapeHtml(user.name);

  await sendEmail({
    to: user.email,
    subject: 'Verify your email - AI Interview Prep',
    text: `Hi ${user.name}, verify your email using this link (valid for 24 hours): ${link}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto;">
        <h2>Verify your email</h2>
        <p>Hi ${name},</p>
        <p>Thanks for signing up. Click the button below to verify your email address.</p>
        <p>
          <a href="${link}" style="display: inline-block; padding: 12px 24px; background: #2563eb; color: #ffffff; text-decoration: none; border-radius: 6px;">
            Verify email
          </a>
        </p>
        <p>This link is valid for 24 hours. If you did not create this account, you can ignore this email.</p>
      </div>
    `,
  });
};

export const sendPasswordResetEmail = async (user, token) => {
  // Ye link frontend ke reset page pe jayega
  const link = `${env.CLIENT_URL}/reset-password?token=${token}`;
  const name = escapeHtml(user.name);

  await sendEmail({
    to: user.email,
    subject: 'Reset your password - AI Interview Prep',
    text: `Hi ${user.name}, reset your password using this link (valid for 15 minutes): ${link}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto;">
        <h2>Reset your password</h2>
        <p>Hi ${name},</p>
        <p>We received a request to reset your password. Click the button below to choose a new one.</p>
        <p>
          <a href="${link}" style="display: inline-block; padding: 12px 24px; background: #2563eb; color: #ffffff; text-decoration: none; border-radius: 6px;">
            Reset password
          </a>
        </p>
        <p>This link is valid for 15 minutes and can be used only once. If you did not request this, you can safely ignore this email, your password will not change.</p>
      </div>
    `,
  });
};
