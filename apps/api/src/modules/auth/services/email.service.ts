import { Resend } from 'resend';

import { config } from '../../../config/config.js';
import { logger } from '../../../infrastructure/logging/logger.js';

const resend = new Resend(config.RESEND_API_KEY);

interface SendVerificationEmailOptions {
  email: string;
  name: string;
  verificationToken: string;
}

interface SendPasswordResetEmailOptions {
  email: string;
  name: string;
  resetToken: string;
}

interface SendEmailOptions {
  email: string;
  subject: string;
  html: string;
  logMessage: string;
  errorMessage: string;
}

interface SendInvitationEmailOptions {
  email: string;
  tenantName: string;
  inviterName: string;
  invitationToken: string;
}

// Escape HTML values before inserting them into email templates.
const escapeHtml = (value: string): string => {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    };

    return entities[character] ?? character;
  });
};

// Shared email delivery handler.
const sendEmail = async ({
  email,
  subject,
  html,
  logMessage,
  errorMessage,
}: SendEmailOptions): Promise<void> => {
  try {
    const { data, error } = await resend.emails.send({
      from: config.EMAIL_FROM,
      to: email,
      subject,
      html,
    });

    if (error) {
      logger.error({ err: error, email }, errorMessage);

      throw new Error(errorMessage);
    }

    logger.info(
      {
        email,
        emailId: data?.id,
      },
      logMessage,
    );
  } catch (error) {
    if (!(error instanceof Error && error.message === errorMessage)) {
      logger.error({ err: error, email }, 'Email delivery service error.');
    }

    throw new Error(errorMessage);
  }
};

// Send Email Verification.
export const sendVerificationEmail = async (
  options: SendVerificationEmailOptions,
): Promise<void> => {
  const { email, name, verificationToken } = options;

  const verificationUrl = new URL('/verify-email', config.FRONTEND_URL);

  verificationUrl.searchParams.set('token', verificationToken);

  await sendEmail({
    email,
    subject: 'Verify your TenantOS account',
    logMessage: 'Verification email sent successfully.',
    errorMessage: 'Unable to send verification email.',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto;">
        <h2>Welcome to TenantOS, ${escapeHtml(name)}!</h2>

        <p>Please verify your email address to activate your account.</p>

        <a
          href="${escapeHtml(verificationUrl.toString())}"
          style="display: inline-block; padding: 12px 20px;
          background: #2563eb; color: white; text-decoration: none;
          border-radius: 6px;"
        >
          Verify Email
        </a>

        <p>This link expires in 24 hours.</p>

        <p>If you did not create this account, ignore this email.</p>
      </div>
    `,
  });
};

// Send Password Reset Email.
export const sendPasswordResetEmail = async (
  options: SendPasswordResetEmailOptions,
): Promise<void> => {
  const { email, name, resetToken } = options;

  const resetUrl = new URL('/reset-password', config.FRONTEND_URL);

  resetUrl.searchParams.set('token', resetToken);

  await sendEmail({
    email,
    subject: 'Reset your TenantOS password',
    logMessage: 'Password reset email sent successfully.',
    errorMessage: 'Unable to send password reset email.',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto;">
        <h2>Hello ${escapeHtml(name)},</h2>

        <p>We received a request to reset your TenantOS password.</p>

        <a
          href="${escapeHtml(resetUrl.toString())}"
          style="display: inline-block; padding: 12px 20px;
          background: #2563eb; color: white; text-decoration: none;
          border-radius: 6px;"
        >
          Reset Password
        </a>

        <p>This link expires in 30 minutes.</p>

        <p>If you did not request a password reset, ignore this email.</p>
      </div>
    `,
  });
};


// Send Tenant Invitation Email.
export const sendInvitationEmail = async (
  options: SendInvitationEmailOptions,
): Promise<void> => {
  const { email, tenantName, inviterName, invitationToken } = options;

  const invitationUrl = new URL(
    '/accept-invitation',
    config.FRONTEND_URL,
  );

  invitationUrl.searchParams.set('token', invitationToken);

  await sendEmail({
    email,
    subject: `Invitation to join ${tenantName} on TenantOS`,
    logMessage: 'Invitation email sent successfully.',
    errorMessage: 'Unable to send invitation email.',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto;">
        <h2>You have been invited to TenantOS!</h2>

        <p>
          ${escapeHtml(inviterName)} has invited you to join
          <strong>${escapeHtml(tenantName)}</strong>.
        </p>

        <a
          href="${escapeHtml(invitationUrl.toString())}"
          style="display: inline-block; padding: 12px 20px;
          background: #2563eb; color: white; text-decoration: none;
          border-radius: 6px;"
        >
          Accept Invitation
        </a>

        <p>
          If you were not expecting this invitation, you can ignore this email.
        </p>
      </div>
    `,
  });
};
