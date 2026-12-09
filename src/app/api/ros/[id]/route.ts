export const runtime = 'edge';

import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { runOrders } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { getCurrentUser } from '@/lib/auth';

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (user.role !== 'super_admin' && user.role !== 'operations_manager' && user.role !== 'staff') {
      return NextResponse.json(
        { error: 'Forbidden: Only MD, Branch Managers and Media Managers can update Release Orders.' },
        { status: 403 }
      );
    }

    const { id } = await params;
    const roId = Number(id);
    if (!Number.isFinite(roId) || roId <= 0) {
      return NextResponse.json({ error: 'Invalid Release Order ID.' }, { status: 400 });
    }

    const body = await req.json();
    const updateData: Record<string, unknown> = {};

    if (typeof body.callConfirmationStatus === 'string' && body.callConfirmationStatus.trim()) {
      updateData.callConfirmationStatus = body.callConfirmationStatus.trim();
      updateData.callConfirmedBy = user.name;
      updateData.callConfirmedAt = new Date().toISOString();
    }
    if (body.callRemarks !== undefined) {
      updateData.callRemarks = String(body.callRemarks);
    }
    if (typeof body.emailStatus === 'string' && body.emailStatus.trim()) {
      if (user.role !== 'super_admin' && user.role !== 'operations_manager') {
        return NextResponse.json(
          { error: 'Forbidden: Only MD or Branch Managers can manually override RO email status.' },
          { status: 403 }
        );
      }
      updateData.emailStatus = body.emailStatus.trim();
    }

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json({ error: 'No valid update fields provided.' }, { status: 400 });
    }

    await db.update(runOrders).set(updateData).where(eq(runOrders.id, roId));

    return NextResponse.json({ success: true, message: 'RO status updated successfully.' });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to update Release Order';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
