export const runtime = 'edge';

import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { leaves, users } from '@/lib/db/schema';
import { eq, desc } from 'drizzle-orm';
import { getCurrentUser } from '@/lib/auth';
import { requireModuleEnabled } from '@/lib/module-guard';

const ALLOWED_LEAVE_TYPES = [
  'Casual Leave',
  'Casual Leave (CL)',
  'Sick Leave',
  'Sick Leave (SL)',
  'Paid Leave',
  'Earned / Paid Leave (EL)',
  'Earned Leave',
  'Emergency',
  'Emergency Duty Leave',
];

export async function GET() {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const disabled = await requireModuleEnabled('enableLeaves', 'Leave Management');
    if (disabled) return disabled;

    const allLeaves = await db
      .select({
        id: leaves.id,
        userId: leaves.userId,
        userName: users.name,
        userEmail: users.email,
        designation: users.designation,
        branch: users.branch,
        leaveType: leaves.leaveType,
        startDate: leaves.startDate,
        endDate: leaves.endDate,
        daysCount: leaves.daysCount,
        reason: leaves.reason,
        status: leaves.status,
        approvedByUserId: leaves.approvedByUserId,
        approvedAt: leaves.approvedAt,
        adminRemarks: leaves.adminRemarks,
        createdAt: leaves.createdAt,
      })
      .from(leaves)
      .leftJoin(users, eq(leaves.userId, users.id))
      .orderBy(desc(leaves.id));

    const visibleLeaves =
      currentUser.role === 'staff'
        ? allLeaves.filter((l) => l.userId === currentUser.id)
        : allLeaves;

    return NextResponse.json({ leaves: visibleLeaves, currentUser });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to load leaves';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const disabled = await requireModuleEnabled('enableLeaves', 'Leave Management');
    if (disabled) return disabled;

    const body = await req.json();
    const leaveType = typeof body.leaveType === 'string' ? body.leaveType.trim() : '';
    const startDate = typeof body.startDate === 'string' ? body.startDate.trim() : '';
    const endDate = typeof body.endDate === 'string' ? body.endDate.trim() : '';
    const reason = typeof body.reason === 'string' ? body.reason.trim() : '';

    if (!leaveType || !startDate || !endDate || reason.length < 5) {
      return NextResponse.json(
        { error: 'Leave type, start date, end date, and reason (min 5 characters) are required.' },
        { status: 400 }
      );
    }

    if (!ALLOWED_LEAVE_TYPES.includes(leaveType)) {
      return NextResponse.json({ error: 'Invalid leave type selected.' }, { status: 400 });
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate) || !/^\d{4}-\d{2}-\d{2}$/.test(endDate)) {
      return NextResponse.json({ error: 'Dates must follow YYYY-MM-DD format.' }, { status: 400 });
    }

    const start = new Date(`${startDate}T00:00:00Z`);
    const end = new Date(`${endDate}T00:00:00Z`);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end.getTime() < start.getTime()) {
      return NextResponse.json({ error: 'End date must be on or after start date.' }, { status: 400 });
    }

    const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
    if (days > 60) {
      return NextResponse.json({ error: 'Leave duration cannot exceed 60 days per application.' }, { status: 400 });
    }

    const res = await db
      .insert(leaves)
      .values({
        userId: currentUser.id,
        leaveType,
        startDate,
        endDate,
        daysCount: days,
        reason,
        status: 'Pending',
        createdAt: new Date().toISOString(),
      })
      .returning({ id: leaves.id });

    return NextResponse.json({
      success: true,
      message: 'Leave application submitted successfully. Awaiting approval.',
      leaveId: res[0].id,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to submit leave application';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser || (currentUser.role !== 'super_admin' && currentUser.role !== 'operations_manager')) {
      return NextResponse.json({ error: 'Unauthorized: Only Branch Managers and MD can approve leaves.' }, { status: 403 });
    }
    const disabled = await requireModuleEnabled('enableLeaves', 'Leave Management');
    if (disabled) return disabled;

    const body = await req.json();
    const leaveId = Number(body.id);
    const status = body.status;

    if (!Number.isFinite(leaveId) || leaveId <= 0 || (status !== 'Approved' && status !== 'Rejected')) {
      return NextResponse.json(
        { error: 'Valid leave ID and status ("Approved" or "Rejected") are required.' },
        { status: 400 }
      );
    }

    const existing = await db.select().from(leaves).where(eq(leaves.id, leaveId)).limit(1);
    if (existing.length === 0) {
      return NextResponse.json({ error: 'Leave application not found.' }, { status: 404 });
    }

    await db
      .update(leaves)
      .set({
        status,
        approvedByUserId: currentUser.id,
        approvedAt: new Date().toISOString(),
        adminRemarks:
          typeof body.adminRemarks === 'string' && body.adminRemarks.trim()
            ? body.adminRemarks.trim()
            : status === 'Approved'
              ? 'Approved by Authority'
              : 'Rejected by Authority',
      })
      .where(eq(leaves.id, leaveId));

    return NextResponse.json({
      success: true,
      message: `Leave request marked as ${status}.`,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to update leave request';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
