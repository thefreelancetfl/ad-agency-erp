export const runtime = 'edge';

import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { proofAndBilling, runOrders, mediaMaster, workOrders } from '@/lib/db/schema';
import { eq, desc } from 'drizzle-orm';
import { getCurrentUser } from '@/lib/auth';
import { requireModuleEnabled } from '@/lib/module-guard';

/**
 * Operational Print & Physical Voucher Tracker endpoint.
 * Strictly excludes confidential agency financial rates & rupee amounts so Media Managers (staff)
 * can confirm morning print insertions and upload hardcopy vouchers without billing data access.
 */
export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const disabled = await requireModuleEnabled('enableStaffTracker', 'Staff Follow-up Tracker');
    if (disabled) return disabled;

    const list = await db
      .select({
        id: proofAndBilling.id,
        roId: proofAndBilling.roId,
        workOrderId: proofAndBilling.workOrderId,
        isPublished: proofAndBilling.isPublished,
        publishedDate: proofAndBilling.publishedDate,
        isFullNewspaperReceived: proofAndBilling.isFullNewspaperReceived,
        voucherCopiesCount: proofAndBilling.voucherCopiesCount,
        voucherArchiveRef: proofAndBilling.voucherArchiveRef,
        tearSheetUrl: proofAndBilling.tearSheetUrl,
        newspaperBillNumber: proofAndBilling.newspaperBillNumber,
        newspaperBillDate: proofAndBilling.newspaperBillDate,
        paymentStatus: proofAndBilling.paymentStatus,
        updatedAt: proofAndBilling.updatedAt,
        roNumber: runOrders.roNumber,
        position: runOrders.position,
        printType: runOrders.printType,
        callConfirmationStatus: runOrders.callConfirmationStatus,
        newspaperName: mediaMaster.newspaperName,
        edition: mediaMaster.edition,
        language: mediaMaster.language,
        contactNumber: mediaMaster.contactNumber,
        contactPerson: mediaMaster.contactPerson,
        woNumber: workOrders.woNumber,
        departmentName: workOrders.departmentName,
        subject: workOrders.subject,
        targetDate: workOrders.targetDate,
        totalSizeSqCm: workOrders.totalSizeSqCm,
      })
      .from(proofAndBilling)
      .leftJoin(runOrders, eq(proofAndBilling.roId, runOrders.id))
      .leftJoin(mediaMaster, eq(runOrders.newspaperId, mediaMaster.id))
      .leftJoin(workOrders, eq(proofAndBilling.workOrderId, workOrders.id))
      .orderBy(desc(proofAndBilling.id));

    return NextResponse.json({ billingRecords: list });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to load tracker records';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const disabled = await requireModuleEnabled('enableStaffTracker', 'Staff Follow-up Tracker');
    if (disabled) return disabled;

    const body = await req.json();
    const targetId = Number(body.id);
    if (!Number.isFinite(targetId) || targetId <= 0) {
      return NextResponse.json({ error: 'Valid tracker record ID is required.' }, { status: 400 });
    }

    const existingRows = await db
      .select({ paymentStatus: proofAndBilling.paymentStatus })
      .from(proofAndBilling)
      .where(eq(proofAndBilling.id, targetId))
      .limit(1);

    const currentPayStatus = existingRows[0]?.paymentStatus || 'Pending';

    const updateData: Record<string, unknown> = {
      updatedAt: new Date().toISOString(),
    };
    if (body.isPublished !== undefined) updateData.isPublished = body.isPublished ? 1 : 0;
    if (body.publishedDate !== undefined) updateData.publishedDate = body.publishedDate;
    if (body.isFullNewspaperReceived !== undefined) {
      updateData.isFullNewspaperReceived = body.isFullNewspaperReceived ? 1 : 0;
      if (body.isFullNewspaperReceived && currentPayStatus === 'Pending') {
        updateData.paymentStatus = 'Verified';
      }
    }
    if (body.voucherCopiesCount !== undefined) updateData.voucherCopiesCount = Number(body.voucherCopiesCount);
    if (body.voucherArchiveRef !== undefined) updateData.voucherArchiveRef = body.voucherArchiveRef;
    if (body.tearSheetUrl !== undefined) updateData.tearSheetUrl = body.tearSheetUrl;
    if (body.newspaperBillNumber !== undefined) updateData.newspaperBillNumber = body.newspaperBillNumber;
    if (body.newspaperBillDate !== undefined) updateData.newspaperBillDate = body.newspaperBillDate;
    if (
      user.role !== 'staff' &&
      body.newspaperBillAmount !== undefined &&
      body.newspaperBillAmount !== '' &&
      Number.isFinite(Number(body.newspaperBillAmount)) &&
      Number(body.newspaperBillAmount) > 0
    ) {
      updateData.newspaperBillAmount = Number(body.newspaperBillAmount);
    }

    await db.update(proofAndBilling).set(updateData).where(eq(proofAndBilling.id, targetId));

    return NextResponse.json({ success: true, message: 'Voucher & publication status recorded.' });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to update tracker';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
