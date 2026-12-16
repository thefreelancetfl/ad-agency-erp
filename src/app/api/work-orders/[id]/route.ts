export const runtime = 'edge';

import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { workOrders, creatives, runOrders, mediaMaster } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { getCurrentUser } from '@/lib/auth';
import { requireModuleEnabled } from '@/lib/module-guard';

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const disabled = await requireModuleEnabled('enableWorkOrders', 'Work Orders');
    if (disabled) return disabled;

    const { id } = await params;
    const woId = Number(id);
    if (!Number.isFinite(woId) || woId <= 0) {
      return NextResponse.json({ error: 'Invalid work order ID.' }, { status: 400 });
    }

    const woList = await db.select().from(workOrders).where(eq(workOrders.id, woId)).limit(1);
    if (woList.length === 0) {
      return NextResponse.json({ error: 'Work order not found.' }, { status: 404 });
    }

    const isStaff = currentUser.role === 'staff';
    const rawWo = woList[0];
    const wo = isStaff ? { ...rawWo, govtGrossBudget: null } : rawWo;
    const woCreatives = await db.select().from(creatives).where(eq(creatives.workOrderId, woId));

    const woRosRaw = await db
      .select({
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

    const woRos = isStaff
      ? woRosRaw.map((ro) => ({
          ...ro,
          baseRate: null,
          premiumPct: null,
          effectiveRate: null,
          grossAmount: null,
          agencyDiscountPct: null,
          discountAmount: null,
          netPayable: null,
        }))
      : woRosRaw;

    return NextResponse.json({
      workOrder: wo,
      creatives: woCreatives,
      runOrders: woRos,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to load work order';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const disabled = await requireModuleEnabled('enableWorkOrders', 'Work Orders');
    if (disabled) return disabled;
    if (currentUser.role !== 'super_admin' && currentUser.role !== 'operations_manager' && currentUser.role !== 'staff') {
      return NextResponse.json({ error: 'Forbidden: Role cannot modify work orders.' }, { status: 403 });
    }

    const { id } = await params;
    const woId = Number(id);
    if (!Number.isFinite(woId) || woId <= 0) {
      return NextResponse.json({ error: 'Invalid work order ID.' }, { status: 400 });
    }

    const body = await req.json();
    const updateData: Record<string, unknown> = {};
    if (typeof body.departmentName === 'string' && body.departmentName.trim()) updateData.departmentName = body.departmentName.trim();
    if (typeof body.stateCode === 'string' && body.stateCode.trim()) updateData.stateCode = body.stateCode.trim();
    if (typeof body.deptCode === 'string' && body.deptCode.trim()) updateData.deptCode = body.deptCode.trim();
    if (typeof body.subject === 'string' && body.subject.trim()) updateData.subject = body.subject.trim();
    if (typeof body.targetDate === 'string' && body.targetDate.trim()) updateData.targetDate = body.targetDate.trim();
    if (typeof body.widthCm === 'number' && Number.isFinite(body.widthCm)) updateData.widthCm = body.widthCm;
    if (typeof body.heightCm === 'number' && Number.isFinite(body.heightCm)) updateData.heightCm = body.heightCm;
    if (typeof body.totalSizeSqCm === 'number' && Number.isFinite(body.totalSizeSqCm)) updateData.totalSizeSqCm = body.totalSizeSqCm;
    if (typeof body.govtInwardDiaryNumber === 'string' && body.govtInwardDiaryNumber.trim()) updateData.govtInwardDiaryNumber = body.govtInwardDiaryNumber.trim();
    if (typeof body.govtInwardDiaryDate === 'string' && body.govtInwardDiaryDate.trim()) updateData.govtInwardDiaryDate = body.govtInwardDiaryDate.trim();
    if (typeof body.status === 'string') updateData.status = body.status;
    if (typeof body.originalPdfUrl === 'string' && body.originalPdfUrl.trim()) {
      updateData.originalPdfUrl = body.originalPdfUrl.trim();
    }

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json({ error: 'No valid update fields provided.' }, { status: 400 });
    }

    await db.update(workOrders).set(updateData).where(eq(workOrders.id, woId));

    return NextResponse.json({ success: true, message: 'Work order updated successfully.' });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to update work order';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
