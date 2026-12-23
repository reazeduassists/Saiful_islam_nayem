import nodemailer from 'nodemailer';
import type { InquiryItem } from '../src/types';

function escapeHtml(input: string): string {
  return input
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function isSmtpConfigured(): boolean {
  return Boolean(
    process.env.SMTP_HOST?.trim() &&
      process.env.SMTP_USER?.trim() &&
      process.env.SMTP_PASS?.trim()
  );
}

export async function sendContactNotification(
  inquiry: InquiryItem
): Promise<'sent' | 'queued_no_smtp' | 'failed'> {
  if (!isSmtpConfigured()) {
    return 'queued_no_smtp';
  }

  const port = Number(process.env.SMTP_PORT || 587);
  const recipient =
    process.env.CONTACT_NOTIFY_TO?.trim() || 'reaz.edu.assists@gmail.com';
  const fromAddress =
    process.env.SMTP_FROM?.trim() || process.env.SMTP_USER!.trim();

  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST!.trim(),
      port,
      secure: port === 465,
      auth: {
        user: process.env.SMTP_USER!.trim(),
        pass: process.env.SMTP_PASS!.trim(),
      },
    });

    const subject = `New Website Inquiry: ${inquiry.topic} — ${inquiry.name}`;
    const text = [
      `New contact submission from Saiful Islam Nayem's website`,
      ``,
      `Name: ${inquiry.name}`,
      `Email: ${inquiry.email}`,
      `Organization: ${inquiry.organization || 'Not specified'}`,
      `Topic: ${inquiry.topic}`,
      `Received: ${inquiry.createdAt}`,
      ``,
      `Message:`,
      inquiry.message,
    ].join('\n');

    const html = `
      <div style="font-family: system-ui, -apple-system, sans-serif; color: #0f172a; line-height: 1.6; max-width: 600px;">
        <h2 style="margin: 0 0 12px; font-size: 20px;">New Website Inquiry</h2>
        <p style="margin: 0 0 16px; color: #475569;">Received via your personal website contact form.</p>
        <table style="border-collapse: collapse; width: 100%; margin-bottom: 18px;">
          <tr><td style="padding: 6px 0; font-weight: 600; width: 130px;">Name</td><td style="padding: 6px 0;">${escapeHtml(inquiry.name)}</td></tr>
          <tr><td style="padding: 6px 0; font-weight: 600;">Email</td><td style="padding: 6px 0;">${escapeHtml(inquiry.email)}</td></tr>
          <tr><td style="padding: 6px 0; font-weight: 600;">Organization</td><td style="padding: 6px 0;">${escapeHtml(inquiry.organization || 'Not specified')}</td></tr>
          <tr><td style="padding: 6px 0; font-weight: 600;">Topic</td><td style="padding: 6px 0;">${escapeHtml(inquiry.topic)}</td></tr>
        </table>
        <div style="padding: 16px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; white-space: pre-wrap;">${escapeHtml(inquiry.message)}</div>
      </div>
    `;

    await transporter.sendMail({
      from: fromAddress,
      to: recipient,
      replyTo: inquiry.email,
      subject,
      text,
      html,
    });

    return 'sent';
  } catch (err) {
    console.error('SMTP notification error:', err instanceof Error ? err.message : err);
    return 'failed';
  }
}
