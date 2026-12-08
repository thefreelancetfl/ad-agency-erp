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

    const { id } = await params;
    const roId = Number(id);
    const body = await req.json();

    const updateData: any = {};
    if (body.callConfirmationStatus) {
      updateData.callConfirmationStatus = body.callConfirmationStatus;
      updateData.callConfirmedBy = user.name;
      updateData.callConfirmedAt = new Date().toISOString();
    }
    if (body.callRemarks !== undefined) {
      updateData.callRemarks = body.callRemarks;
    }
    if (body.emailStatus) {
      updateData.emailStatus = body.emailStatus;
    }

    await db.update(runOrders).set(updateData).where(eq(runOrders.id, roId));

    return NextResponse.json({ success: true, message: 'RO status updated successfully.' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
