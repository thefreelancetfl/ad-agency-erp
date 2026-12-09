export const runtime = 'edge';

import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { runOrders, workOrders, mediaMaster, rateCards, proofAndBilling, creatives } from '@/lib/db/schema';
import { eq, desc } from 'drizzle-orm';
import { getCurrentUser } from '@/lib/auth';
import { calculateRoFigures } from '@/lib/calculations';

export async function GET(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const isStaff = user.role === 'staff';
    const { searchParams } = new URL(req.url);
    const woId = searchParams.get('workOrderId');

    let query = db.select({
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
      callConfirmedBy: runOrders.callConfirmedBy,
      callRemarks: runOrders.callRemarks,
      createdAt: runOrders.createdAt,
      newspaperName: mediaMaster.newspaperName,
      davpCode: mediaMaster.davpCode,
      edition: mediaMaster.edition,
      language: mediaMaster.language,
      bookingEmail: mediaMaster.bookingEmail,
      contactNumber: mediaMaster.contactNumber,
      contactPerson: mediaMaster.contactPerson,
      woNumber: workOrders.woNumber,
      departmentName: workOrders.departmentName,
      subject: workOrders.subject,
      targetDate: workOrders.targetDate,
      totalSizeSqCm: workOrders.totalSizeSqCm,
      widthCm: workOrders.widthCm,
      heightCm: workOrders.heightCm,
    })
      .from(runOrders)
      .leftJoin(mediaMaster, eq(runOrders.newspaperId, mediaMaster.id))
      .leftJoin(workOrders, eq(runOrders.workOrderId, workOrders.id))
      .orderBy(desc(runOrders.id));

    const list = await query;
    const allCreatives = await db.select().from(creatives);

    const listWithCreatives = list.map((ro) => {
      const roCreatives = allCreatives.filter((c) => c.workOrderId === ro.workOrderId);
      const matchedCreative =
        roCreatives.find((c) => (c.language || '').toLowerCase() === (ro.language || 'hindi').toLowerCase()) ||
        roCreatives[0] ||
        null;
      return {
        ...ro,
        baseRate: isStaff ? null : ro.baseRate,
        effectiveRate: isStaff ? null : ro.effectiveRate,
        grossAmount: isStaff ? null : ro.grossAmount,
        discountAmount: isStaff ? null : ro.discountAmount,
        netPayable: isStaff ? null : ro.netPayable,
        creativesCount: roCreatives.length,
        matchedCreative,
        allCreatives: roCreatives,
      };
    });

    return NextResponse.json({ runOrders: listWithCreatives });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || (user.role !== 'super_admin' && user.role !== 'operations_manager' && user.role !== 'staff')) {
      return NextResponse.json({ error: 'Unauthorized: Only MD, Branch Managers and Media Managers can generate Release Orders.' }, { status: 403 });
    }

    const { workOrderId, items } = await req.json();

    if (!workOrderId || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: 'Invalid data: Select at least one newspaper.' }, { status: 400 });
    }

    const woList = await db.select().from(workOrders).where(eq(workOrders.id, workOrderId)).limit(1);
    if (woList.length === 0) {
      return NextResponse.json({ error: 'Work order not found.' }, { status: 404 });
    }
    const wo = woList[0];

    // Find last RO counter to create sequential RO numbers
    const allExistingRos = await db.select({ id: runOrders.id }).from(runOrders);
    let counter = allExistingRos.length + 1;

    const generatedRos = [];

    for (const item of items) {
      const paperId = item.newspaperId;
      const paperList = await db.select().from(mediaMaster).where(eq(mediaMaster.id, paperId)).limit(1);
      if (paperList.length === 0) continue;
      const paper = paperList[0];

      const rateList = await db.select().from(rateCards).where(eq(rateCards.newspaperId, paperId)).limit(1);
      const rate = rateList[0] || {
        baseRateSqCm: item.baseRate || 100,
        colorPremiumPct: 25,
        frontPagePremiumPct: 50,
        backPagePremiumPct: 25,
        page3PremiumPct: 25,
      };

      const position = item.position || 'Any / Inside Page';
      const printType = item.printType || 'Color';

      const figures = calculateRoFigures({
        baseRateSqCm: item.customRate ? Number(item.customRate) : rate.baseRateSqCm,
        widthCm: wo.widthCm,
        heightCm: wo.heightCm,
        position,
        printType,
        colorPremiumPct: rate.colorPremiumPct ?? 25,
        frontPagePremiumPct: rate.frontPagePremiumPct ?? 50,
        backPagePremiumPct: rate.backPagePremiumPct ?? 25,
        page3PremiumPct: rate.page3PremiumPct ?? 25,
        agencyDiscountPct: item.agencyDiscountPct !== undefined ? Number(item.agencyDiscountPct) : (paper.defaultAgencyDiscountPct ?? 15),
      });

      const roNumber = `RO-${new Date().getFullYear()}-${String(counter).padStart(4, '0')}`;
      counter++;

      const inserted = await db.insert(runOrders).values({
        roNumber,
        workOrderId: wo.id,
        newspaperId: paper.id,
        position,
        printType,
        baseRate: rate.baseRateSqCm,
        premiumPct: figures.totalPremiumPct,
        effectiveRate: figures.effectiveRate,
        grossAmount: figures.grossAmount,
        agencyDiscountPct: figures.agencyDiscountPct,
        discountAmount: figures.discountAmount,
        netPayable: figures.netPayable,
        emailStatus: 'Draft',
        callConfirmationStatus: 'Pending',
        createdAt: new Date().toISOString(),
      }).returning({ id: runOrders.id });

      const newRoId = inserted[0].id;

      // Link empty proof and billing
      await db.insert(proofAndBilling).values({
        roId: newRoId,
        workOrderId: wo.id,
        paymentStatus: 'Pending',
        objectionStatus: 'None',
        updatedAt: new Date().toISOString(),
      });

      generatedRos.push({
        id: newRoId,
        roNumber,
        newspaperName: paper.newspaperName,
        netPayable: figures.netPayable,
        grossAmount: figures.grossAmount,
      });
    }

    // Update work order status
    await db.update(workOrders).set({
      status: 'ro_generated',
    }).where(eq(workOrders.id, wo.id));

    return NextResponse.json({
      success: true,
      message: `Successfully generated ${generatedRos.length} Release Orders (ROs).`,
      ros: generatedRos,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
