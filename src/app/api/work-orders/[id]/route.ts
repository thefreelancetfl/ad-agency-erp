export const runtime = 'edge';

import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { workOrders, creatives, runOrders, mediaMaster } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const woId = Number(id);

    const woList = await db.select().from(workOrders).where(eq(workOrders.id, woId)).limit(1);
    if (woList.length === 0) {
      return NextResponse.json({ error: 'Work order not found.' }, { status: 404 });
    }

    const wo = woList[0];
    const woCreatives = await db.select().from(creatives).where(eq(creatives.workOrderId, woId));
    
    // Get ROs with Newspaper details
    const woRos = await db.select({
      id: runOrders.id,
      roNumber: runOrders.roNumber,
      workOrderId: runOrders.workOrderId,
      newspaperId: runOrders.newspaperId,
      position: runOrders.position,
      printType: runOrders.printType,
      baseRate: runOrders.baseRate,
      premiumPct: runOrders.premiumPct,
      effectiveRate: runOrders.effectiveRate,
      grossAmount: runOrders.grossAmount,
      agencyDiscountPct: runOrders.agencyDiscountPct,
      discountAmount: runOrders.discountAmount,
      netPayable: runOrders.netPayable,
      emailStatus: runOrders.emailStatus,
      emailSentAt: runOrders.emailSentAt,
      callConfirmationStatus: runOrders.callConfirmationStatus,
      newspaperName: mediaMaster.newspaperName,
      davpCode: mediaMaster.davpCode,
      edition: mediaMaster.edition,
      language: mediaMaster.language,
      bookingEmail: mediaMaster.bookingEmail,
      contactNumber: mediaMaster.contactNumber,
    })
      .from(runOrders)
      .leftJoin(mediaMaster, eq(runOrders.newspaperId, mediaMaster.id))
      .where(eq(runOrders.workOrderId, woId));

    return NextResponse.json({
      workOrder: wo,
      creatives: woCreatives,
      runOrders: woRos,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const woId = Number(id);
    const body = await req.json();

    await db.update(workOrders).set({
      ...body,
    }).where(eq(workOrders.id, woId));

    return NextResponse.json({ success: true, message: 'Work order updated successfully.' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
