import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';

function getJwtSecret(): Uint8Array {
  const envSecret = process.env.JWT_SECRET;
  if (!envSecret || envSecret.trim().length < 16) {
    if (process.env.NODE_ENV !== 'production') {
      return new TextEncoder().encode('local-dev-ephemeral-jwt-secret-key-only');
    }
    throw new Error('Server configuration error: JWT_SECRET environment variable is not set.');
  }
  return new TextEncoder().encode(envSecret);
}

export type UserRole = 'super_admin' | 'operations_manager' | 'staff' | 'accountant';

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
}

export async function signSessionToken(user: AuthUser): Promise<string> {
  return await new SignJWT({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(getJwtSecret());
}

export async function verifySessionToken(token: string): Promise<AuthUser | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    return {
      id: payload.id as number,
      name: payload.name as string,
      email: payload.email as string,
      role: payload.role as UserRole,
    };
  } catch {
    return null;
  }
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('auth_session')?.value;
    if (!token) return null;
    const sessionUser = await verifySessionToken(token);
    if (!sessionUser || !sessionUser.id) return null;

    // Verify user is still active in DB and reflect any real-time role/name changes
    try {
      const [{ db }, { users }, { eq }] = await Promise.all([
        import('@/lib/db'),
        import('@/lib/db/schema'),
        import('drizzle-orm'),
      ]);
      const dbUsers = await db
        .select({
          id: users.id,
          name: users.name,
          email: users.email,
          role: users.role,
          isActive: users.isActive,
        })
        .from(users)
        .where(eq(users.id, sessionUser.id))
        .limit(1);

      const dbUser = dbUsers[0];
      if (!dbUser || dbUser.isActive !== 1) {
        return null;
      }

      return {
        id: dbUser.id,
        name: dbUser.name,
        email: dbUser.email,
        role: dbUser.role as UserRole,
      };
    } catch {
      return sessionUser;
    }
  } catch {
    return null;
  }
}

export function hasPermission(role: UserRole, resource: string): boolean {
  switch (resource) {
    case 'confidential_expenses':
    case 'real_profit':
    case 'system_settings':
    case 'user_management':
      return role === 'super_admin';

    case 'create_work_order':
    case 'edit_work_order':
    case 'generate_ro':
    case 'approve_dispatch':
    case 'maker_checker':
      return role === 'super_admin' || role === 'operations_manager';

    case 'call_tracker':
    case 'upload_tear_sheet':
    case 'view_dispatched_ros':
      return true; // All roles can see or staff

    case 'financial_rates':
    case 'billing_amount':
      return role !== 'staff'; // Staff cannot view financial rates / billing amount

    case 'consolidated_govt_bill':
    case 'newspaper_reconciliation':
    case 'gst_reports':
      return role === 'super_admin' || role === 'accountant';

    default:
      return true;
  }
}
