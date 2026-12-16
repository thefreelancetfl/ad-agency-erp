import { db } from '@/lib/db';
import { loginSecurityLogs } from '@/lib/db/schema';
import { eq, desc, and, gte, or } from 'drizzle-orm';

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_WINDOW_MINUTES = 15;

export interface SecurityCheckResult {
  allowed: boolean;
  isBot?: boolean;
  isLocked?: boolean;
  minutesRemaining?: number;
  attemptsRemaining?: number;
  errorMessage?: string;
}

export function getClientIp(req: Request): string {
  // Cloudflare sets authoritative cf-connecting-ip which cannot be spoofed by clients
  const cfIp = req.headers.get('cf-connecting-ip');
  if (cfIp && cfIp.trim()) {
    return cfIp.trim();
  }
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  const realIp = req.headers.get('x-real-ip');
  if (realIp) {
    return realIp.trim();
  }
  return '127.0.0.1';
}

export async function checkLoginSecurity(
  req: Request,
  email?: string,
  honeypot?: string,
  formLoadTime?: number
): Promise<SecurityCheckResult> {
  const ipAddress = getClientIp(req);
  const userAgent = req.headers.get('user-agent') || 'Unknown';

  // 1. Hidden Captcha / Honeypot Check (Bot Trap)
  if (honeypot && honeypot.trim().length > 0) {
    await logSecurityEvent(ipAddress, email, 'HONEYPOT_BOT_BLOCKED', userAgent);
    return {
      allowed: false,
      isBot: true,
      errorMessage: 'Automated request detected. Bot verification failed.',
    };
  }

  // 2. Fast Submission Bot Check (< 350ms form submission)
  if (formLoadTime && typeof formLoadTime === 'number') {
    const elapsed = Date.now() - formLoadTime;
    if (elapsed < 350) {
      await logSecurityEvent(ipAddress, email, 'HONEYPOT_BOT_BLOCKED', userAgent);
      return {
        allowed: false,
        isBot: true,
        errorMessage: 'Suspicious automation timing detected. Please try again normally.',
      };
    }
  }

  // 3. Brute Force Protection (Check failed attempts in lockout window)
  const windowStart = new Date(Date.now() - LOCKOUT_WINDOW_MINUTES * 60 * 1000).toISOString();

  // Fetch failed attempts in the window directly filtered for this IP or email
  const identityFilter = email?.trim()
    ? or(eq(loginSecurityLogs.ipAddress, ipAddress), eq(loginSecurityLogs.email, email.trim().toLowerCase()))
    : eq(loginSecurityLogs.ipAddress, ipAddress);

  const failedMatches = await db
    .select()
    .from(loginSecurityLogs)
    .where(
      and(
        gte(loginSecurityLogs.attemptTime, windowStart),
        eq(loginSecurityLogs.status, 'FAILED_PASSWORD'),
        identityFilter
      )
    )
    .orderBy(desc(loginSecurityLogs.id));

  const failedCount = failedMatches.length;

  if (failedCount >= MAX_FAILED_ATTEMPTS) {
    // Determine lockout remaining time
    const oldestInWindow = failedMatches[failedMatches.length - 1];
    const lockExpiry = new Date(oldestInWindow.attemptTime).getTime() + LOCKOUT_WINDOW_MINUTES * 60 * 1000;
    const msRemaining = Math.max(0, lockExpiry - Date.now());
    const minutesRemaining = Math.max(1, Math.ceil(msRemaining / (60 * 1000)));

    await logSecurityEvent(ipAddress, email, 'LOCKED_OUT', userAgent);

    return {
      allowed: false,
      isLocked: true,
      minutesRemaining,
      errorMessage: `Security Lockout Active: Too many failed login attempts. Your IP/Account is temporarily locked for ${minutesRemaining} minute(s) to protect against brute-force attacks.`,
    };
  }

  const attemptsRemaining = MAX_FAILED_ATTEMPTS - failedCount;

  return {
    allowed: true,
    attemptsRemaining,
  };
}

export async function logSecurityEvent(
  ipAddress: string,
  email: string | undefined,
  status: 'SUCCESS' | 'FAILED_PASSWORD' | 'LOCKED_OUT' | 'HONEYPOT_BOT_BLOCKED',
  userAgent?: string
) {
  try {
    await db.insert(loginSecurityLogs).values({
      ipAddress,
      email: email || 'anonymous',
      attemptTime: new Date().toISOString(),
      status,
      userAgent: userAgent || 'Unknown',
    });
  } catch (err) {
    console.error('Failed to log security event:', err);
  }
}

export async function getRecentSecurityLogs(limit = 10) {
  try {
    return await db
      .select()
      .from(loginSecurityLogs)
      .orderBy(desc(loginSecurityLogs.id))
      .limit(limit);
  } catch (err) {
    return [];
  }
}
