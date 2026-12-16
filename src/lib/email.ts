export interface SendEmailOptions {
  to: string;
  cc?: string;
  subject: string;
  html: string;
  provider?: string;
  apiKey?: string;
  webhookUrl?: string;
  webhookSecret?: string;
  fromEmail?: string;
  fromName?: string;
  attachments?: Array<{
    filename: string;
    content?: string;
    path?: string;
    mimeType?: string;
  }>;
}

export interface SendEmailResult {
  success: boolean;
  messageId?: string;
  provider: string;
  error?: string;
}

export interface GoogleRelayAccount {
  email?: string;
  url: string;
}

export interface ZohoAccountConfig {
  email: string;
  region?: 'in' | 'com' | 'eu' | 'com.au';
  accountId?: string;
  token: string;
}

function parseGoogleRelayAccounts(raw?: string): GoogleRelayAccount[] {
  if (!raw || !raw.trim()) return [];
  const trimmed = raw.trim();
  if (trimmed.startsWith('[')) {
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        return parsed
          .map((item) => ({
            email: typeof item?.email === 'string' ? item.email.trim() : '',
            url: typeof item?.url === 'string' ? item.url.trim() : '',
          }))
          .filter((item) => item.url.startsWith('https://script.google.com/'));
      }
    } catch {
      // Fallback to newline/comma parsing
    }
  }
  return trimmed
    .split(/[\n,]+/)
    .map((u) => u.trim())
    .filter((u) => u.startsWith('https://script.google.com/'))
    .map((url) => ({ url }));
}

function parseZohoAccounts(raw?: string, fallbackEmail?: string, fallbackToken?: string): ZohoAccountConfig[] {
  if (raw && raw.trim().startsWith('[')) {
    try {
      const parsed = JSON.parse(raw.trim());
      if (Array.isArray(parsed)) {
        return parsed
          .map((item) => ({
            email: typeof item?.email === 'string' ? item.email.trim() : '',
            region: (item?.region === 'com' || item?.region === 'eu' || item?.region === 'com.au' ? item.region : 'in') as ZohoAccountConfig['region'],
            accountId: typeof item?.accountId === 'string' ? item.accountId.trim() : '',
            token: typeof item?.token === 'string' ? item.token.trim() : '',
          }))
          .filter((item) => item.email && item.token);
      }
    } catch {
      // Fallback
    }
  }
  if (fallbackEmail && fallbackToken) {
    return [{ email: fallbackEmail.trim(), region: 'in', token: fallbackToken.trim() }];
  }
  return [];
}

export async function sendEmail(options: SendEmailOptions): Promise<SendEmailResult> {
  const provider = (options.provider || process.env.EMAIL_PROVIDER || 'mock').toLowerCase();
  const resendApiKey = options.apiKey || process.env.RESEND_API_KEY;
  const webhookUrl = options.webhookUrl || process.env.GOOGLE_MAIL_WEBHOOK_URL;
  const webhookSecret = options.webhookSecret || process.env.GOOGLE_MAIL_WEBHOOK_SECRET || '';
  const fromEmail = options.fromEmail || process.env.EMAIL_FROM || 'ro@nationalmedia.in';
  const fromHeader = options.fromName ? `${options.fromName} <${fromEmail}>` : fromEmail;

  console.log(`[Email Dispatcher] Target: ${options.to} | Subject: "${options.subject}" | Provider: ${provider}`);

  // 1. Zoho Domain Email Pool (Zoho ZeptoMail API & Zoho Mail REST API — Multi-Account Rotation & Failover)
  if (provider === 'zoho') {
    const zohoAccounts = parseZohoAccounts(webhookUrl, fromEmail, webhookSecret);
    if (zohoAccounts.length === 0) {
      return {
        success: false,
        provider: 'zoho',
        error: 'No Zoho email account configured in Settings. Please add at least one Zoho sender email & token.',
      };
    }

    const startOffset = zohoAccounts.length > 1 ? Math.floor(Math.random() * zohoAccounts.length) : 0;
    let lastZohoError = 'Zoho dispatch rejected email';

    for (let i = 0; i < zohoAccounts.length; i++) {
      const acc = zohoAccounts[(startOffset + i) % zohoAccounts.length];
      const region = acc.region || 'in';

      try {
        if (acc.accountId) {
          // Zoho Mail REST API: upload any inline base64 attachments first, then attach descriptors to /messages
          const zohoAttachments: Array<{ storeName: string; attachmentName: string; attachmentPath: string }> = [];
          if (options.attachments && options.attachments.length > 0) {
            for (const att of options.attachments) {
              if (!att.content) continue;
              try {
                const binStr = atob(att.content);
                const bytes = new Uint8Array(binStr.length);
                for (let b = 0; b < binStr.length; b++) bytes[b] = binStr.charCodeAt(b);
                const upRes = await fetch(
                  `https://mail.zoho.${region}/api/accounts/${encodeURIComponent(acc.accountId)}/messages/attachments?fileName=${encodeURIComponent(att.filename)}`,
                  {
                    method: 'POST',
                    headers: {
                      Authorization: `Zoho-oauthtoken ${acc.token}`,
                      'Content-Type': att.mimeType || 'application/octet-stream',
                    },
                    body: bytes,
                  }
                );
                const upData = await upRes.json().catch(() => ({}));
                if (upRes.ok && upData?.data) {
                  zohoAttachments.push({
                    storeName: upData.data.storeName,
                    attachmentName: upData.data.attachmentName,
                    attachmentPath: upData.data.attachmentPath,
                  });
                }
              } catch {
                // Continue sending email even if attachment upload fails on Zoho REST
              }
            }
          }

          const res = await fetch(`https://mail.zoho.${region}/api/accounts/${encodeURIComponent(acc.accountId)}/messages`, {
            method: 'POST',
            headers: {
              Authorization: `Zoho-oauthtoken ${acc.token}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              fromAddress: acc.email,
              toAddress: options.to,
              ...(options.cc ? { ccAddress: options.cc } : {}),
              subject: options.subject,
              content: options.html,
              mailFormat: 'html',
              ...(zohoAttachments.length > 0 ? { attachments: zohoAttachments } : {}),
            }),
          });
          const data = await res.json().catch(() => ({}));
          if (res.ok) {
            return { success: true, provider: 'zoho', messageId: data?.data?.messageId || `zoho_${Date.now()}` };
          }
          lastZohoError = data?.data?.moreInfo || data?.status?.description || `Zoho Mail HTTP ${res.status}`;
        } else {
          // Zoho ZeptoMail API (api.zeptomail.in / api.zeptomail.com)
          const ccList = options.cc
            ? options.cc
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean)
                .map((address) => ({ email_address: { address } }))
            : undefined;
          const res = await fetch(`https://api.zeptomail.${region}/v1.1/email`, {
            method: 'POST',
            headers: {
              Accept: 'application/json',
              'Content-Type': 'application/json',
              Authorization: `Zoho-enczapikey ${acc.token}`,
            },
            body: JSON.stringify({
              from: { address: acc.email, name: options.fromName || 'National Media Advertising Agency' },
              to: [{ email_address: { address: options.to } }],
              ...(ccList && ccList.length > 0 ? { cc: ccList } : {}),
              subject: options.subject,
              htmlbody: options.html,
              ...(options.attachments && options.attachments.some((a) => a.content)
                ? {
                    attachments: options.attachments
                      .filter((a) => Boolean(a.content))
                      .map((a) => ({
                        name: a.filename,
                        content: a.content,
                        mime_type: a.mimeType || 'application/pdf',
                      })),
                  }
                : {}),
            }),
          });
          const data = await res.json().catch(() => ({}));
          if (res.ok) {
            return { success: true, provider: 'zoho', messageId: data?.request_id || `zeptomail_${Date.now()}` };
          }
          lastZohoError = data?.error?.details?.[0]?.message || data?.error?.message || `ZeptoMail HTTP ${res.status}`;
        }
      } catch (err: unknown) {
        lastZohoError = err instanceof Error ? err.message : 'Zoho API network error';
      }
    }

    return { success: false, provider: 'zoho', error: lastZohoError };
  }

  // 2. Normal Email / Google Pool (Gmail & Google Workspace Relay — Multi-Account Auto-Rotation & Failover)
  const relayAccounts = parseGoogleRelayAccounts(webhookUrl);

  if (provider === 'google_script' || (relayAccounts.length > 0 && provider !== 'mock' && provider !== 'resend')) {
    if (relayAccounts.length === 0) {
      return {
        success: false,
        provider: 'google_script',
        error: 'No Gmail / Google Workspace Relay URL configured in Settings.',
      };
    }
    if (!webhookSecret) {
      return {
        success: false,
        provider: 'google_script',
        error: 'Relay Secret Key is missing in Settings. Configure a secret key to dispatch emails.',
      };
    }

    const startOffset = relayAccounts.length > 1 ? Math.floor(Math.random() * relayAccounts.length) : 0;
    let lastRelayError = 'Apps Script rejected email';

    for (let i = 0; i < relayAccounts.length; i++) {
      const target = relayAccounts[(startOffset + i) % relayAccounts.length];
      try {
        const res = await fetch(target.url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          redirect: 'follow',
          body: JSON.stringify({
            secret: webhookSecret,
            to: options.to,
            cc: options.cc || '',
            subject: options.subject,
            html: options.html,
            fromName: options.fromName || 'National Media Advertising Agency',
            ...(options.attachments && options.attachments.length > 0 ? { attachments: options.attachments } : {}),
          }),
        });

        const rawText = await res.text();
        let data: { success?: boolean; messageId?: string; error?: string } = {};
        try {
          data = JSON.parse(rawText);
        } catch {
          if (res.ok) {
            return { success: true, provider: 'google_script', messageId: `gmail_${Date.now()}` };
          }
          lastRelayError = `Apps Script HTTP ${res.status}`;
          continue;
        }

        if (data.success) {
          return { success: true, provider: 'google_script', messageId: data.messageId || `gmail_${Date.now()}` };
        }
        lastRelayError = data.error || 'Apps Script rejected email';
      } catch (err: unknown) {
        lastRelayError = err instanceof Error ? err.message : 'Google Script network error';
      }
    }

    return { success: false, provider: 'google_script', error: lastRelayError };
  }

  // 2. Resend API (works seamlessly on Cloudflare Edge & VPS)
  if (provider === 'resend' || (resendApiKey && resendApiKey.trim().length > 0 && provider !== 'mock' && provider !== 'google_script')) {
    if (!resendApiKey || resendApiKey.trim().length === 0) {
      return {
        success: false,
        provider: 'resend',
        error: 'Resend API Key is missing in Agency Settings. Please add your API key or switch Email Provider.',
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
      if (options.attachments && options.attachments.length > 0) {
        payload.attachments = options.attachments.map((a) => ({
          filename: a.filename,
          ...(a.content ? { content: a.content } : {}),
          ...(a.path ? { path: a.path } : {}),
        }));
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

  // 4. Simulation / Mock Mode (Zero-config testing & staging)
  return {
    success: true,
    provider: 'mock-simulator',
    messageId: `mock_${Date.now()}_${crypto.randomUUID().slice(0, 8)}`,
  };
}
