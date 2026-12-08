export interface SendEmailOptions {
  to: string;
  cc?: string;
  subject: string;
  html: string;
  provider?: string;
  apiKey?: string;
  fromEmail?: string;
  fromName?: string;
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
  const provider = (options.provider || process.env.EMAIL_PROVIDER || 'mock').toLowerCase();
  const resendApiKey = options.apiKey || process.env.RESEND_API_KEY;
  const fromEmail = options.fromEmail || process.env.EMAIL_FROM || 'ro@nationalmedia.in';
  const fromHeader = options.fromName ? `${options.fromName} <${fromEmail}>` : fromEmail;

  console.log(`[Email Dispatcher] Target: ${options.to} | Subject: "${options.subject}" | Provider: ${provider}`);

  // 1. Resend API (works seamlessly on Cloudflare Edge & VPS)
  if (provider === 'resend' || (resendApiKey && resendApiKey.trim().length > 0 && provider !== 'mock')) {
    if (!resendApiKey || resendApiKey.trim().length === 0) {
      return {
        success: false,
        provider: 'resend',
        error: 'Resend API Key is missing in Agency Settings. Please add your API key or switch Email Provider to Simulation/Mock mode.',
      };
    }

    try {
      const payload: Record<string, unknown> = {
        from: fromHeader,
        to: [options.to],
        subject: options.subject,
        html: options.html,
      };
      if (options.cc && options.cc.trim()) {
        payload.cc = options.cc.split(',').map((s) => s.trim()).filter(Boolean);
      }

      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendApiKey.trim()}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        return { success: false, provider: 'resend', error: data?.message || 'Resend API error' };
      }
      return { success: true, provider: 'resend', messageId: data?.id };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Resend network error';
      return { success: false, provider: 'resend', error: msg };
    }
  }

  // 2. Simulation / Mock Mode (Zero-config testing & staging)
  return {
    success: true,
    provider: 'mock-simulator',
    messageId: `mock_${Date.now()}_${Math.random().toString(36).substring(7)}`,
  };
}
