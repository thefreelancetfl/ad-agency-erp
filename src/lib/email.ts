export interface SendEmailOptions {
  to: string;
  cc?: string;
  subject: string;
  html: string;
  attachments?: Array<{
    filename: string;
    content?: string;
    path?: string;
  }>;
}

export interface SendEmailResult {
  success: boolean;
  messageId?: string;
  provider: string;
  error?: string;
}

export async function sendEmail(options: SendEmailOptions): Promise<SendEmailResult> {
  const provider = process.env.EMAIL_PROVIDER || 'mock';
  const resendApiKey = process.env.RESEND_API_KEY;

  console.log(`[Email Dispatcher] Target: ${options.to} | Subject: "${options.subject}" | Provider: ${provider}`);

  // 1. Resend API
  if (provider === 'resend' || (resendApiKey && provider !== 'mock' && provider !== 'smtp')) {
    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: process.env.EMAIL_FROM || 'Release Orders <ro@rashtramedia.in>',
          to: [options.to],
          cc: options.cc ? options.cc.split(',').map(s => s.trim()) : undefined,
          subject: options.subject,
          html: options.html,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        return { success: false, provider: 'resend', error: data.message || 'Resend API error' };
      }
      return { success: true, provider: 'resend', messageId: data.id };
    } catch (err: any) {
      return { success: false, provider: 'resend', error: err.message };
    }
  }

  // 2. SMTP (can be wired with nodemailer on VPS)
  if (provider === 'smtp') {
    // When deploying to VPS with Node.js, nodemailer or direct socket can be used
    console.log('[SMTP Mode] SMTP Host:', process.env.SMTP_HOST);
  }

  // 3. Mock / Simulation Mode (Default for smooth zero-config testing)
  return {
    success: true,
    provider: 'mock-simulator',
    messageId: `mock_${Date.now()}_${Math.random().toString(36).substring(7)}`,
  };
}
