export const runtime = 'edge';

import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { workOrders, creatives, runOrders } from '@/lib/db/schema';
import { desc } from 'drizzle-orm';
import { getCurrentUser } from '@/lib/auth';
import { getISTDateAndTime } from '@/lib/timezone';
import { requireModuleEnabled } from '@/lib/module-guard';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const disabled = await requireModuleEnabled('enableWorkOrders', 'Work Orders');
    if (disabled) return disabled;

    const [list, allCreatives, allRos] = await Promise.all([
      db.select().from(workOrders).orderBy(desc(workOrders.id)),
      db.select().from(creatives),
      db.select().from(runOrders),
    ]);

    const creativesByWo = new Map<number, typeof allCreatives>();
    for (const c of allCreatives) {
      const arr = creativesByWo.get(c.workOrderId) || [];
      arr.push(c);
      creativesByWo.set(c.workOrderId, arr);
    }

    const rosByWo = new Map<number, typeof allRos>();
    for (const r of allRos) {
      const arr = rosByWo.get(r.workOrderId) || [];
      arr.push(r);
      rosByWo.set(r.workOrderId, arr);
    }

    const isStaff = user.role === 'staff';
    const results = list.map((wo) => {
      const woCreatives = creativesByWo.get(wo.id) || [];
      const woRos = rosByWo.get(wo.id) || [];

      const totalGross = isStaff ? null : woRos.reduce((acc, r) => acc + r.grossAmount, 0);
      const totalNetPayable = isStaff ? null : woRos.reduce((acc, r) => acc + r.netPayable, 0);
      const totalDiscount = isStaff ? null : woRos.reduce((acc, r) => acc + r.discountAmount, 0);

      return {
        ...wo,
        govtGrossBudget: isStaff ? null : wo.govtGrossBudget,
        creativesCount: woCreatives.length,
        creatives: woCreatives,
        rosCount: woRos.length,
        totalGross,
        totalNetPayable,
        totalDiscount,
      };
    });

    return NextResponse.json({ workOrders: results });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to load work orders';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || (user.role !== 'super_admin' && user.role !== 'operations_manager' && user.role !== 'staff')) {
      return NextResponse.json(
        { error: 'Unauthorized: Only MD, Branch Managers and Media Managers can intake work orders.' },
        { status: 403 }
      );
    }
    const disabled = await requireModuleEnabled('enableWorkOrders', 'Work Orders');
    if (disabled) return disabled;

    const body = await req.json();
    const departmentName = typeof body.departmentName === 'string' ? body.departmentName.trim() : '';
    const subject = typeof body.subject === 'string' ? body.subject.trim() : '';
    if (!departmentName || !subject) {
      return NextResponse.json(
        { error: 'Department name and campaign subject are required.' },
        { status: 400 }
      );
    }

    const istToday = getISTDateAndTime().date;
    const width = Number(body.widthCm) || 12;
    const height = Number(body.heightCm) || 20;
    const totalSize = Math.round(width * height * 100) / 100;
    const suffix = crypto.randomUUID().slice(0, 6).toUpperCase();
    const woNumberVal = typeof body.woNumber === 'string' && body.woNumber.trim()
      ? body.woNumber.trim()
      : `WO-${istToday.slice(0, 4)}-${suffix}`;

    const res = await db
      .insert(workOrders)
      .values({
        woNumber: woNumberVal,
        stateCode: body.stateCode || 'MP',
        deptCode: body.deptCode || 'DIPR',
        departmentName,
        subject,
        targetDate: body.targetDate || istToday,
        widthCm: width,
        heightCm: height,
        totalSizeSqCm: totalSize,
        govtGrossBudget: Number(body.govtGrossBudget) || 0,
        originalPdfUrl: body.originalPdfUrl || '',
        govtInwardDiaryNumber: body.govtInwardDiaryNumber || `DIARY/${istToday.slice(0, 4)}/${suffix}`,
        govtInwardDiaryDate: body.govtInwardDiaryDate || istToday,
        status: 'draft',
        notes: body.notes || '',
        createdByUserId: user.id,
        createdAt: new Date().toISOString(),
      })
      .returning({ id: workOrders.id });

    const woId = res[0].id;

    if (Array.isArray(body.creatives)) {
      for (const c of body.creatives) {
        if (!c.fileName) continue;
        await db.insert(creatives).values({
          workOrderId: woId,
          language: c.language || 'Hindi',
          fileType: c.fileType || 'PDF',
          fileUrl: c.fileUrl || '',
          fileName: c.fileName,
          fileSize: c.fileSize || 0,
          createdAt: new Date().toISOString(),
        });
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Government work order successfully recorded.',
      workOrderId: woId,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to create work order';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
