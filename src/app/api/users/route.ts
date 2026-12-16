export const runtime = 'edge';

import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { users } from '@/lib/db/schema';
import { eq, desc } from 'drizzle-orm';
import { getCurrentUser } from '@/lib/auth';
import { getISTDateAndTime } from '@/lib/timezone';
import bcrypt from 'bcryptjs';
import { requireModuleEnabled } from '@/lib/module-guard';

const ALLOWED_ROLES = ['super_admin', 'operations_manager', 'staff', 'accountant'] as const;

export async function GET() {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser || currentUser.role !== 'super_admin') {
      return NextResponse.json({ error: 'Unauthorized: Only Super Admin / Managing Director can access the Team Directory & Roles.' }, { status: 403 });
    }
    const disabled = await requireModuleEnabled('enableUserManagement', 'Team & Users Management');
    if (disabled) return disabled;

    const list = await db.select({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
      phone: users.phone,
      designation: users.designation,
      branch: users.branch,
      department: users.department,
      salary: users.salary,
      joiningDate: users.joiningDate,
      isActive: users.isActive,
      createdAt: users.createdAt,
    }).from(users).orderBy(desc(users.id));

    return NextResponse.json({ users: list });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser || currentUser.role !== 'super_admin') {
      return NextResponse.json({ error: 'Unauthorized: Only Super Admin/MD can create team members.' }, { status: 403 });
    }
    const disabled = await requireModuleEnabled('enableUserManagement', 'Team & Users Management');
    if (disabled) return disabled;

    const body = await req.json();
    if (!body.name || !body.email || !body.role) {
      return NextResponse.json({ error: 'Name, email, and role are required.' }, { status: 400 });
    }
    if (!ALLOWED_ROLES.includes(body.role)) {
      return NextResponse.json({ error: 'Invalid role specified. Must be super_admin, operations_manager, staff, or accountant.' }, { status: 400 });
    }

    const password = body.password || 'Staff@123';
    const passwordHash = await bcrypt.hash(password, 10);

    const res = await db.insert(users).values({
      name: body.name,
      email: body.email.toLowerCase().trim(),
      passwordHash,
      role: body.role, // 'super_admin' | 'operations_manager' | 'accountant' | 'staff'
      phone: body.phone || '',
      designation: body.designation || 'Executive',
      branch: body.branch || 'Head Office (Bhopal)',
      department: body.department || 'Operations',
      salary: Number(body.salary) || 35000.0,
      joiningDate: body.joiningDate || getISTDateAndTime().date,
      isActive: 1,
      createdAt: new Date().toISOString(),
    }).returning({ id: users.id });

    return NextResponse.json({
      success: true,
      message: 'New team member added successfully.',
      userId: res[0].id,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser || currentUser.role !== 'super_admin') {
      return NextResponse.json({ error: 'Unauthorized: Only Super Admin/MD can update team members.' }, { status: 403 });
    }
    const disabled = await requireModuleEnabled('enableUserManagement', 'Team & Users Management');
    if (disabled) return disabled;

    const body = await req.json();
    if (!body.id) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }
    if (body.role !== undefined && !ALLOWED_ROLES.includes(body.role)) {
      return NextResponse.json({ error: 'Invalid role specified. Must be super_admin, operations_manager, staff, or accountant.' }, { status: 400 });
    }

    const updateData: any = {};
    if (body.name !== undefined) updateData.name = body.name;
    if (body.role !== undefined) updateData.role = body.role;
    if (body.designation !== undefined) updateData.designation = body.designation;
    if (body.branch !== undefined) updateData.branch = body.branch;
    if (body.department !== undefined) updateData.department = body.department;
    if (body.phone !== undefined) updateData.phone = body.phone;
    if (body.salary !== undefined) updateData.salary = Number(body.salary);
    if (body.isActive !== undefined) updateData.isActive = body.isActive ? 1 : 0;
    if (body.password) {
      updateData.passwordHash = await bcrypt.hash(body.password, 10);
    }

    await db.update(users).set(updateData).where(eq(users.id, Number(body.id)));

    return NextResponse.json({ success: true, message: 'Team member updated successfully.' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
