import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { proofAndBilling, runOrders, workOrders, mediaMaster } from '@/lib/db/schema';
import { eq, desc } from 'drizzle-orm';
import { getCurrentUser } from '@/lib/auth';

export async function GET() {
  try {
    const list = await db.select({
      id: proofAndBilling.id,
      roId: proofAndBilling.roId,
      workOrderId: proofAndBilling.workOrderId,
      tearSheetUrl: proofAndBilling.tearSheetUrl,
      newspaperBillNumber: proofAndBilling.newspaperBillNumber,
      newspaperBillDate: proofAndBilling.newspaperBillDate,
      newspaperBillAmount: proofAndBilling.newspaperBillAmount,
      govtBillNumber: proofAndBilling.govtBillNumber,
      govtBillDate: proofAndBilling.govtBillDate,
      paymentStatus: proofAndBilling.paymentStatus,
      objectionStatus: proofAndBilling.objectionStatus,
      objectionRemarks: proofAndBilling.objectionRemarks,
      updatedAt: proofAndBilling.updatedAt,
      // RO Details
      roNumber: runOrders.roNumber,
      grossAmount: runOrders.grossAmount,
      discountAmount: runOrders.discountAmount,
      netPayable: runOrders.netPayable,
      callConfirmationStatus: runOrders.callConfirmationStatus,
      // Newspaper Details
      newspaperName: mediaMaster.newspaperName,
      edition: mediaMaster.edition,
      language: mediaMaster.language,
      // Work Order Details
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
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'अनधिकृत' }, { status: 401 });
    }

    const body = await req.json();
    const { id, roId, tearSheetUrl, newspaperBillNumber, newspaperBillAmount, govtBillNumber, paymentStatus, objectionStatus, objectionRemarks } = body;

    let targetId = id;
    if (!targetId && roId) {
      const existing = await db.select().from(proofAndBilling).where(eq(proofAndBilling.roId, roId)).limit(1);
      if (existing.length > 0) targetId = existing[0].id;
    }

    if (targetId) {
      await db.update(proofAndBilling).set({
        tearSheetUrl: tearSheetUrl !== undefined ? tearSheetUrl : undefined,
        newspaperBillNumber: newspaperBillNumber !== undefined ? newspaperBillNumber : undefined,
        newspaperBillAmount: newspaperBillAmount !== undefined ? Number(newspaperBillAmount) : undefined,
        govtBillNumber: govtBillNumber !== undefined ? govtBillNumber : undefined,
        paymentStatus: paymentStatus !== undefined ? paymentStatus : undefined,
        objectionStatus: objectionStatus !== undefined ? objectionStatus : undefined,
        objectionRemarks: objectionRemarks !== undefined ? objectionRemarks : undefined,
        updatedAt: new Date().toISOString(),
      }).where(eq(proofAndBilling.id, targetId));
    }

    return NextResponse.json({ success: true, message: 'बिलिंग एवं प्रूफ रिकॉर्ड अपडेट हुआ' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
