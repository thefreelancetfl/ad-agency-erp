export const runtime = 'edge';

import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { workOrders, creatives, runOrders } from '@/lib/db/schema';
import { desc, eq } from 'drizzle-orm';
import { getCurrentUser } from '@/lib/auth';

export async function GET() {
  try {
    const list = await db.select().from(workOrders).orderBy(desc(workOrders.id));

    // Enhance with creatives and RO stats
    const results = await Promise.all(list.map(async (wo) => {
      const woCreatives = await db.select().from(creatives).where(eq(creatives.workOrderId, wo.id));
      const woRos = await db.select().from(runOrders).where(eq(runOrders.workOrderId, wo.id));

      const totalGross = woRos.reduce((acc, r) => acc + r.grossAmount, 0);
      const totalNetPayable = woRos.reduce((acc, r) => acc + r.netPayable, 0);
      const totalDiscount = woRos.reduce((acc, r) => acc + r.discountAmount, 0);

      return {
        ...wo,
        creativesCount: woCreatives.length,
        creatives: woCreatives,
        rosCount: woRos.length,
        totalGross,
        totalNetPayable,
        totalDiscount,
      };
    }));

    return NextResponse.json({ workOrders: results });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || (user.role !== 'super_admin' && user.role !== 'operations_manager' && user.role !== 'staff')) {
      return NextResponse.json({ error: 'Unauthorized: Only MD, Branch Managers and Media Managers can intake work orders.' }, { status: 403 });
    }

    const body = await req.json();

    const width = Number(body.widthCm) || 12;
    const height = Number(body.heightCm) || 20;
    const totalSize = Math.round(width * height * 100) / 100;

    const res = await db.insert(workOrders).values({
      woNumber: body.woNumber || `WO-${Date.now().toString().slice(-6)}`,
      stateCode: body.stateCode || 'MP',
      deptCode: body.deptCode || 'DIPR',
      departmentName: body.departmentName,
      subject: body.subject,
      targetDate: body.targetDate || new Date().toISOString().split('T')[0],
      widthCm: width,
      heightCm: height,
      totalSizeSqCm: totalSize,
      govtGrossBudget: Number(body.govtGrossBudget) || 0,
      originalPdfUrl: body.originalPdfUrl || '/uploads/sanctions/govt_sanction_dipr.pdf',
      govtInwardDiaryNumber: body.govtInwardDiaryNumber || `DIARY-${Math.floor(1000 + Math.random() * 9000)}`,
      govtInwardDiaryDate: body.govtInwardDiaryDate || new Date().toISOString().split('T')[0],
      status: 'draft',
      notes: body.notes || '',
      createdByUserId: user.id,
      createdAt: new Date().toISOString(),
    }).returning({ id: workOrders.id });

    const woId = res[0].id;

    // If initial creatives were passed
    if (Array.isArray(body.creatives)) {
      for (const c of body.creatives) {
        await db.insert(creatives).values({
          workOrderId: woId,
          language: c.language || 'Hindi',
          fileType: c.fileType || 'PDF',
          fileUrl: c.fileUrl || '/uploads/creatives/sample.pdf',
          fileName: c.fileName || `${c.language}_creative.pdf`,
          fileSize: c.fileSize || 1024000,
          createdAt: new Date().toISOString(),
        });
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Government work order successfully recorded.',
      workOrderId: woId,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
