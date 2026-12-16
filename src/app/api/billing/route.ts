import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { proofAndBilling, runOrders, mediaMaster, workOrders } from '@/lib/db/schema';
import { eq, desc, inArray } from 'drizzle-orm';
import { getCurrentUser } from '@/lib/auth';
import { requireModuleEnabled } from '@/lib/module-guard';

export const runtime = 'edge';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const disabled = await requireModuleEnabled('enableBillingModule', 'Billing & Reconciliation');
    if (disabled) return disabled;
    if (user.role === 'staff') {
      return NextResponse.json(
        { error: 'Forbidden: Financial rates and billing records are restricted for Media Managers.' },
        { status: 403 }
      );
    }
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
        newspaperBillAmount: proofAndBilling.newspaperBillAmount,
        govtBillNumber: proofAndBilling.govtBillNumber,
        govtBillDate: proofAndBilling.govtBillDate,
        govtInwardDiaryNumber: proofAndBilling.govtInwardDiaryNumber,
        govtInwardDiaryDate: proofAndBilling.govtInwardDiaryDate,
        paymentStatus: proofAndBilling.paymentStatus,
        objectionStatus: proofAndBilling.objectionStatus,
        objectionRemarks: proofAndBilling.objectionRemarks,
        updatedAt: proofAndBilling.updatedAt,
        roNumber: runOrders.roNumber,
        position: runOrders.position,
        printType: runOrders.printType,
        effectiveRate: runOrders.effectiveRate,
        grossAmount: runOrders.grossAmount,
        discountAmount: runOrders.discountAmount,
        netPayable: runOrders.netPayable,
        callConfirmationStatus: runOrders.callConfirmationStatus,
        newspaperName: mediaMaster.newspaperName,
        edition: mediaMaster.edition,
        language: mediaMaster.language,
        contactNumber: mediaMaster.contactNumber,
        contactPerson: mediaMaster.contactPerson,
        woNumber: workOrders.woNumber,
        stateCode: workOrders.stateCode,
        deptCode: workOrders.deptCode,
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
    const message = error instanceof Error ? error.message : 'Failed to load billing records';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (user.role === 'staff') {
      return NextResponse.json(
        { error: 'Forbidden: Billing & invoice modifications are restricted for Media Managers.' },
        { status: 403 }
      );
    }
    const disabled = await requireModuleEnabled('enableBillingModule', 'Billing & Reconciliation');
    if (disabled) return disabled;

    const body = await req.json();
    const {
      id,
      ids,
      roId,
      workOrderId,
      isPublished,
      publishedDate,
      isFullNewspaperReceived,
      voucherCopiesCount,
      voucherArchiveRef,
      newspaperBillNumber,
      newspaperBillDate,
      newspaperBillAmount,
      govtBillNumber,
      govtInwardDiaryNumber,
      govtInwardDiaryDate,
      paymentStatus,
      objectionStatus,
      objectionRemarks,
    } = body;

    const targetIds: number[] = Array.isArray(ids)
      ? ids.map((n: unknown) => Number(n)).filter((n: number) => Number.isFinite(n) && n > 0)
      : [];

    let targetId = id ? Number(id) : undefined;
    if (!targetId && roId) {
      const rows = await db
        .select({ id: proofAndBilling.id })
        .from(proofAndBilling)
        .where(eq(proofAndBilling.roId, Number(roId)))
        .limit(1);
      if (rows[0]) targetId = rows[0].id;
    }
    if (targetId && !targetIds.includes(targetId)) {
      targetIds.push(targetId);
    }

    if (targetIds.length > 0) {
      const updateData: Record<string, unknown> = {
        updatedAt: new Date().toISOString(),
      };

      if (isPublished !== undefined) updateData.isPublished = isPublished ? 1 : 0;
      if (publishedDate !== undefined) updateData.publishedDate = publishedDate;
      if (isFullNewspaperReceived !== undefined) updateData.isFullNewspaperReceived = isFullNewspaperReceived ? 1 : 0;
      if (voucherCopiesCount !== undefined) updateData.voucherCopiesCount = Number(voucherCopiesCount);
      if (voucherArchiveRef !== undefined) updateData.voucherArchiveRef = voucherArchiveRef;
      if (newspaperBillNumber !== undefined) updateData.newspaperBillNumber = newspaperBillNumber;
      if (newspaperBillDate !== undefined) updateData.newspaperBillDate = newspaperBillDate;
      if (newspaperBillAmount !== undefined) updateData.newspaperBillAmount = Number(newspaperBillAmount);
      if (govtBillNumber !== undefined) updateData.govtBillNumber = govtBillNumber;
      if (govtInwardDiaryNumber !== undefined) updateData.govtInwardDiaryNumber = govtInwardDiaryNumber;
      if (govtInwardDiaryDate !== undefined) updateData.govtInwardDiaryDate = govtInwardDiaryDate;
      if (paymentStatus !== undefined) updateData.paymentStatus = paymentStatus;
      if (objectionStatus !== undefined) updateData.objectionStatus = objectionStatus;
      if (objectionRemarks !== undefined) updateData.objectionRemarks = objectionRemarks;

      await db
        .update(proofAndBilling)
        .set(updateData)
        .where(inArray(proofAndBilling.id, targetIds));

      // Keep parent work_orders diary fields synchronized when diary details are saved
      if (workOrderId && (govtInwardDiaryNumber || govtInwardDiaryDate)) {
        const woUpdates: Record<string, unknown> = {};
        if (govtInwardDiaryNumber) woUpdates.govtInwardDiaryNumber = govtInwardDiaryNumber;
        if (govtInwardDiaryDate) woUpdates.govtInwardDiaryDate = govtInwardDiaryDate;
        await db.update(workOrders).set(woUpdates).where(eq(workOrders.id, Number(workOrderId)));
      }
    }

    return NextResponse.json({ success: true, message: 'Record updated successfully' });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to update billing record';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
