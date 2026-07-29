import { Resend } from 'resend';

function getResendClient() {
  const apiKey = process.env.RESEND_API_KEY;
  if (apiKey) {
    return new Resend(apiKey);
  }
  return null;
}

/**
 * Send email verification code
 * @param {string} toEmail
 * @param {string} code
 * @param {string} displayName
 */
export async function sendVerificationEmail(toEmail, code, displayName = 'there') {
  const emailFrom = process.env.EMAIL_FROM || 'verify@auth.browsey.space';
  const resendClient = getResendClient();

  const subject = `${code} is your Browsey verification code`;
  const htmlContent = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 520px; margin: 0 auto; padding: 32px 24px; background: #fafaf7; color: #1a1a18; border-radius: 16px; border: 1px solid #e2e2dc;">
      <div style="margin-bottom: 24px; text-align: center;">
        <h2 style="font-family: Georgia, serif; font-size: 26px; font-weight: 400; margin: 0 0 6px 0; color: #1a1a18;">Browsey.</h2>
        <p style="font-size: 13px; color: #75756e; margin: 0;">Email Verification</p>
      </div>

      <p style="font-size: 14px; line-height: 1.5; color: #3b3b36; margin-bottom: 20px;">
        Hi ${displayName},
      </p>
      <p style="font-size: 14px; line-height: 1.5; color: #3b3b36; margin-bottom: 24px;">
        Use the following 6-digit code to verify your email address and proceed with your action on Browsey:
      </p>

      <div style="background: #ffffff; border: 1px solid #d5d5cd; border-radius: 12px; padding: 20px; text-align: center; margin-bottom: 24px; box-shadow: 0 2px 8px rgba(0,0,0,0.03);">
        <span style="font-family: 'SF Mono', Consolas, monospace; font-size: 32px; font-weight: 700; letter-spacing: 8px; color: #1a1a18;">${code}</span>
      </div>

      <p style="font-size: 12px; color: #85857e; line-height: 1.5; margin-bottom: 0;">
        This code expires in 15 minutes. If you didn't request this code, you can safely ignore this email.
      </p>
    </div>
  `;

  console.log(`\n==================================================`);
  console.log(`📧 [SENDING REAL EMAIL FROM: ${emailFrom}]`);
  console.log(`To: ${toEmail}`);
  console.log(`Subject: ${subject}`);
  console.log(`Verification Code: [ ${code} ]`);
  console.log(`==================================================\n`);

  if (resendClient) {
    try {
      const response = await resendClient.emails.send({
        from: `Browsey <${emailFrom}>`,
        to: [toEmail],
        subject,
        html: htmlContent,
      });

      if (response.error) {
        console.error('❌ Resend API Error:', response.error);
        return { success: false, error: response.error.message || 'Resend API error', devCode: code };
      }

      console.log('✅ Resend Email Sent Successfully! ID:', response.data?.id);
      return { success: true, messageId: response.data?.id };
    } catch (err) {
      console.error('❌ Failed to send email via Resend:', err.message);
      return { success: false, error: err.message, devCode: code };
    }
  }

  console.warn('⚠️ RESEND_API_KEY is not configured. Falling back to simulated mode.');
  return { success: true, simulated: true, devCode: code };
}

/**
 * Send password reset email with magic link
 * @param {string} toEmail
 * @param {string} resetLink
 * @param {string} displayName
 */
export async function sendPasswordResetEmail(toEmail, resetLink, displayName = 'there') {
  const emailFrom = process.env.EMAIL_FROM || 'verify@auth.browsey.space';
  const resendClient = getResendClient();

  const subject = `Reset your Browsey password`;
  const htmlContent = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 520px; margin: 0 auto; padding: 32px 24px; background: #fafaf7; color: #1a1a18; border-radius: 16px; border: 1px solid #e2e2dc;">
      <div style="margin-bottom: 24px; text-align: center;">
        <h2 style="font-family: Georgia, serif; font-size: 26px; font-weight: 400; margin: 0 0 6px 0; color: #1a1a18;">Browsey.</h2>
        <p style="font-size: 13px; color: #75756e; margin: 0;">Password Reset Request</p>
      </div>

      <p style="font-size: 14px; line-height: 1.5; color: #3b3b36; margin-bottom: 16px;">
        Hi ${displayName},
      </p>
      <p style="font-size: 14px; line-height: 1.5; color: #3b3b36; margin-bottom: 24px;">
        We received a request to reset your password for your Browsey account. Click the button below to set up a new password:
      </p>

      <div style="text-align: center; margin-bottom: 28px;">
        <a href="${resetLink}" style="display: inline-block; background: #1a1a18; color: #ffffff; text-decoration: none; padding: 12px 28px; border-radius: 20px; font-size: 14px; font-weight: 600;">
          Reset Password →
        </a>
      </div>

      <p style="font-size: 12px; color: #85857e; line-height: 1.5; margin-bottom: 12px;">
        Or copy and paste this link into your browser:<br/>
        <a href="${resetLink}" style="color: #1a1a18; word-break: break-all;">${resetLink}</a>
      </p>

      <p style="font-size: 12px; color: #85857e; line-height: 1.5; margin-bottom: 0;">
        This link will expire in 30 minutes. If you did not request a password reset, you can safely ignore this email.
      </p>
    </div>
  `;

  console.log(`\n==================================================`);
  console.log(`📧 [SENDING PASSWORD RESET EMAIL FROM: ${emailFrom}]`);
  console.log(`To: ${toEmail}`);
  console.log(`Subject: ${subject}`);
  console.log(`Reset Link: [ ${resetLink} ]`);
  console.log(`==================================================\n`);

  if (resendClient) {
    try {
      const response = await resendClient.emails.send({
        from: `Browsey <${emailFrom}>`,
        to: [toEmail],
        subject,
        html: htmlContent,
      });

      if (response.error) {
        console.error('❌ Resend API Error:', response.error);
        return { success: false, error: response.error.message || 'Resend API error', resetLink };
      }

      console.log('✅ Resend Password Reset Email Sent! ID:', response.data?.id);
      return { success: true, messageId: response.data?.id };
    } catch (err) {
      console.error('❌ Failed to send reset email via Resend:', err.message);
      return { success: false, error: err.message, resetLink };
    }
  }

  console.warn('⚠️ RESEND_API_KEY is not configured. Falling back to simulated mode.');
  return { success: true, simulated: true, resetLink };
}
