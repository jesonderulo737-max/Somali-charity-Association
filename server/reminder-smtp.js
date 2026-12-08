import nodemailer from 'nodemailer';

export async function sendReminderSmtp(config, data) {
  const transport = nodemailer.createTransport({
    host: 'smtp-relay.brevo.com', port: 587, requireTLS: true,
    auth: { user: config.user, pass: config.key },
    tls: { minVersion: 'TLSv1.2' },
    connectionTimeout: 6000, greetingTimeout: 6000, socketTimeout: 12000,
    disableFileAccess: true, disableUrlAccess: true,
  });
  try {
    const result = await transport.sendMail({
      from: { name: data.sender.name, address: data.sender.email },
      to: data.to[0].email, replyTo: data.replyTo?.email,
      subject: data.subject, text: data.textContent, html: data.htmlContent,
      headers: { ...data.headers, 'X-Mailin-Tag': data.tags[1] },
    });
    return { ok: true, status: 201, data: { messageId: result.messageId } };
  } catch (error) {
    console.warn('SCO SMTP delivery failed', {
      code: /^[A-Z0-9_]{1,24}$/.test(error?.code ?? '') ? error.code : 'unknown',
      responseCode: Number.isInteger(error?.responseCode) ? error.responseCode : null,
    });
    // Authentication and envelope rejection happen before message acceptance.
    if (error?.code === 'EAUTH' || error?.code === 'EENVELOPE') return { ok: false, status: 400 };
    throw error;
  } finally {
    transport.close();
  }
}
