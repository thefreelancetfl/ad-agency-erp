export const runtime = 'edge';

import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { mediaMaster, rateCards } from '@/lib/db/schema';
import { eq, desc } from 'drizzle-orm';
import { getCurrentUser } from '@/lib/auth';
import { getISTDateAndTime } from '@/lib/timezone';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const papers = await db.select().from(mediaMaster).orderBy(desc(mediaMaster.id));
    const allRates = await db.select().from(rateCards);

    const rateMap = new Map();
    for (const r of allRates) {
      rateMap.set(r.newspaperId, r);
    }

    const result = papers.map((p) => ({
      ...p,
      rateCard: rateMap.get(p.id) || {
        baseRateSqCm: 100,
        colorPremiumPct: 25,
        frontPagePremiumPct: 50,
        backPagePremiumPct: 25,
        page3PremiumPct: 25,
      },
    }));

    return NextResponse.json({ newspapers: result });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || (user.role !== 'super_admin' && user.role !== 'operations_manager' && user.role !== 'staff')) {
      return NextResponse.json({ error: 'Unauthorized: Only MD, Branch Managers and Media Managers can add media.' }, { status: 403 });
    }

    const data = await req.json();

    const insertPaper = await db.insert(mediaMaster).values({
      newspaperName: data.newspaperName,
      davpCode: data.davpCode || `GEN-${Date.now().toString().slice(-4)}`,
      stateCode: data.stateCode || 'MP',
      edition: data.edition || 'Main Edition',
      district: data.district || '',
      language: data.language || 'Hindi',
      bookingEmail: data.bookingEmail,
      ccEmails: data.ccEmails || '',
      contactNumber: data.contactNumber || '',
      contactPerson: data.contactPerson || '',
      defaultAgencyDiscountPct: Number(data.defaultAgencyDiscountPct) || 15.0,
      gstNumber: data.gstNumber || '',
      isActive: 1,
      createdAt: new Date().toISOString(),
    }).returning({ id: mediaMaster.id });

    const newPaperId = insertPaper[0].id;

    const istDate = getISTDateAndTime().date;
    await db.insert(rateCards).values({
      newspaperId: newPaperId,
      baseRateSqCm: Number(data.baseRateSqCm) || 100.0,
      colorPremiumPct: Number(data.colorPremiumPct) ?? 25.0,
      frontPagePremiumPct: Number(data.frontPagePremiumPct) ?? 50.0,
      backPagePremiumPct: Number(data.backPagePremiumPct) ?? 25.0,
      page3PremiumPct: Number(data.page3PremiumPct) ?? 25.0,
      effectiveFrom: istDate,
      updatedAt: new Date().toISOString(),
    });

    return NextResponse.json({
      success: true,
      message: 'New publication added to media directory successfully.',
      newspaperId: newPaperId,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
