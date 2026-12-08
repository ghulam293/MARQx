import nodemailer from 'nodemailer';

/**
 * Send a 6-digit Password Reset OTP email via SMTP (Gmail App Password, Zoho, Resend, etc.)
 * Configure in backend/.env:
 *   SMTP_HOST=smtp.gmail.com
 *   SMTP_PORT=465
 *   SMTP_USER=your-email@gmail.com
 *   SMTP_PASS=your-16-char-app-password
 *   SMTP_FROM="MARQ GCC Store <your-email@gmail.com>"
 */
export async function sendPasswordResetOtpEmail(toEmail, otpCode, customerName = 'Customer') {
  const host = process.env.SMTP_HOST || 'smtp.gmail.com';
  const port = parseInt(process.env.SMTP_PORT || '465', 10);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const from = process.env.SMTP_FROM || (user ? `"MARQ GCC Store" <${user}>` : '"MARQ GCC Store" <no-reply@marq.store>');

  if (!user || !pass) {
    return {
      sent: false,
      reason: 'SMTP_NOT_CONFIGURED'
    };
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass }
  });

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; background: #1C1B1A; color: #F5F5F4; border-radius: 14px; overflow: hidden; border: 1px solid #3F3B36;">
      <div style="background: #D97706; padding: 18px 24px; text-align: center;">
        <h1 style="margin: 0; font-family: Georgia, serif; letter-spacing: 4px; color: #1C1B1A; font-size: 24px;">MARQ</h1>
        <p style="margin: 4px 0 0; color: #1C1B1A; font-size: 11px; font-weight: bold; letter-spacing: 2px;">GCC OFFICIAL STORE</p>
      </div>
      <div style="padding: 28px 24px;">
        <p style="margin: 0 0 12px; font-size: 15px;">Hello <strong>${customerName}</strong>,</p>
        <p style="margin: 0 0 20px; font-size: 14px; color: #D6D3D1; line-height: 1.6;">
          We received a request to reset your MARQ account password. Enter the 6-digit verification code below to continue:
        </p>
        <div style="background: #292524; border: 1.5px dashed #D97706; border-radius: 12px; padding: 18px; text-align: center; margin: 0 0 20px;">
          <span style="font-size: 32px; font-weight: 900; letter-spacing: 8px; color: #F59E0B;">${otpCode}</span>
        </div>
        <p style="margin: 0 0 8px; font-size: 12px; color: #A8A29E;">
          This code expires in <strong>15 minutes</strong>. If you did not request a password reset, you can safely ignore this email.
        </p>
      </div>
    </div>
  `;

  await transporter.sendMail({
    from,
    to: toEmail,
    subject: 'MARQ GCC Store — Your Password Reset OTP Code',
    text: `Your MARQ GCC Store password reset OTP code is: ${otpCode}. This code expires in 15 minutes.`,
    html
  });

  return { sent: true };
}
