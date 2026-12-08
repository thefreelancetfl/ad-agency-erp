export const runtime = 'edge';

import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { users } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';
import { signSessionToken } from '@/lib/auth';
import { checkLoginSecurity, logSecurityEvent, getClientIp } from '@/lib/security';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email, password, hp_company_website, formLoadTime } = body;

    const ipAddress = getClientIp(req);
    const userAgent = req.headers.get('user-agent') || 'Unknown';

    // 1. Security Check (Honeypot, Fast Bot Submit, Brute Force 5-Attempt Lockout)
    const securityCheck = await checkLoginSecurity(req, email, hp_company_website, formLoadTime);
    if (!securityCheck.allowed) {
      const statusCode = securityCheck.isLocked ? 429 : 400;
      return NextResponse.json(
        {
          error: securityCheck.errorMessage || 'Access blocked by security filter.',
          isLocked: securityCheck.isLocked,
          minutesRemaining: securityCheck.minutesRemaining,
        },
        { status: statusCode }
      );
    }

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
    }

    const userList = await db.select().from(users).where(eq(users.email, email.trim().toLowerCase())).limit(1);
    const user = userList[0];

    // Invalid email or password handler
    if (!user || !user.isActive) {
      await logSecurityEvent(ipAddress, email, 'FAILED_PASSWORD', userAgent);
      const remaining = Math.max(0, (securityCheck.attemptsRemaining || 5) - 1);
      const remainingMsg = remaining > 0
        ? ` ${remaining} attempt(s) remaining before 15-minute security lockout.`
        : ' Account has now been locked for 15 minutes due to consecutive failed attempts.';

      return NextResponse.json(
        { error: `Invalid credentials.${remainingMsg}`, attemptsRemaining: remaining },
        { status: 401 }
      );
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      await logSecurityEvent(ipAddress, email, 'FAILED_PASSWORD', userAgent);
      const remaining = Math.max(0, (securityCheck.attemptsRemaining || 5) - 1);
      const remainingMsg = remaining > 0
        ? ` ${remaining} attempt(s) remaining before 15-minute security lockout.`
        : ' Account has now been locked for 15 minutes due to consecutive failed attempts.';

      return NextResponse.json(
        { error: `Invalid credentials.${remainingMsg}`, attemptsRemaining: remaining },
        { status: 401 }
      );
    }

    // Login successful
    await logSecurityEvent(ipAddress, email, 'SUCCESS', userAgent);

    const authUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role as any,
    };

    const token = await signSessionToken(authUser);

    const response = NextResponse.json({
      success: true,
      user: authUser,
      message: 'Logged in successfully',
    });

    response.cookies.set('auth_session', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    return response;
  } catch (error: any) {
    console.error('Login error:', error);
    return NextResponse.json({ error: 'Server error during login' }, { status: 500 });
  }
}
