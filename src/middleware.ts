import { NextResponse, type NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

const PROTECTED_PREFIXES = [
  '/dashboard',
  '/work-orders',
  '/maker-checker',
  '/staff-tracker',
  '/billing',
  '/confidential',
  '/media-master',
  '/users',
  '/settings',
  '/attendance',
  '/leaves',
  '/payroll',
];

function getMiddlewareJwtSecret(): Uint8Array | null {
  const envSecret = process.env.JWT_SECRET;
  if (envSecret && envSecret.trim().length >= 16) {
    return new TextEncoder().encode(envSecret);
  }
  if (process.env.NODE_ENV !== 'production') {
    return new TextEncoder().encode('local-dev-ephemeral-jwt-secret-key-only');
  }
  return null;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  if (!isProtected) {
    return NextResponse.next();
  }

  const token = request.cookies.get('auth_session')?.value;
  if (!token) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  const secret = getMiddlewareJwtSecret();
  if (!secret) {
    // Allow page load through to client Auth check if env secret isn't exposed cleanly in edge middleware
    return NextResponse.next();
  }

  try {
    await jwtVerify(token, secret);
    return NextResponse.next();
  } catch {
    const res = NextResponse.redirect(new URL('/login', request.url));
    res.cookies.delete('auth_session');
    return res;
  }
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/work-orders/:path*',
    '/maker-checker/:path*',
    '/staff-tracker/:path*',
    '/billing/:path*',
    '/confidential/:path*',
    '/media-master/:path*',
    '/users/:path*',
    '/settings/:path*',
    '/attendance/:path*',
    '/leaves/:path*',
    '/payroll/:path*',
  ],
};
