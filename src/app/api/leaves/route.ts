export const runtime = 'edge';

import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { leaves, users } from '@/lib/db/schema';
import { eq, desc } from 'drizzle-orm';
import { getCurrentUser } from '@/lib/auth';

export async function GET() {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get leaves with user info
    const list = await db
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

    return NextResponse.json({ leaves: list, currentUser });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    if (!body.leaveType || !body.startDate || !body.endDate || !body.reason) {
      return NextResponse.json({ error: 'All leave details are required.' }, { status: 400 });
    }

    // Calculate days count
    const start = new Date(body.startDate);
    const end = new Date(body.endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const days = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

    const res = await db.insert(leaves).values({
      userId: currentUser.id,
      leaveType: body.leaveType,
      startDate: body.startDate,
      endDate: body.endDate,
      daysCount: Number(body.daysCount) || days,
      reason: body.reason,
      status: 'Pending',
      createdAt: new Date().toISOString(),
    }).returning({ id: leaves.id });

    return NextResponse.json({
      success: true,
      message: 'Leave application submitted successfully. Awaiting approval.',
      leaveId: res[0].id,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser || (currentUser.role !== 'super_admin' && currentUser.role !== 'operations_manager')) {
      return NextResponse.json({ error: 'Unauthorized: Only Managers and Admins can approve leaves.' }, { status: 403 });
    }

    const body = await req.json();
    if (!body.id || !body.status) {
      return NextResponse.json({ error: 'Leave ID and status are required.' }, { status: 400 });
    }

    await db.update(leaves).set({
      status: body.status, // 'Approved' | 'Rejected'
      approvedByUserId: currentUser.id,
      approvedAt: new Date().toISOString(),
      adminRemarks: body.adminRemarks || (body.status === 'Approved' ? 'Approved by Authority' : 'Rejected'),
    }).where(eq(leaves.id, Number(body.id)));

    return NextResponse.json({
      success: true,
      message: `Leave request marked as ${body.status}.`,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
