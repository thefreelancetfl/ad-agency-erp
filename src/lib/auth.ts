import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { NextRequest } from 'next/server';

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
    return await verifySessionToken(token);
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
