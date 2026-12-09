export const runtime = 'edge';

import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { mediaMaster, rateCards } from '@/lib/db/schema';
import { getCurrentUser } from '@/lib/auth';
import { getISTDateAndTime } from '@/lib/timezone';
import { eq } from 'drizzle-orm';

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || (user.role !== 'super_admin' && user.role !== 'operations_manager' && user.role !== 'staff')) {
      return NextResponse.json({ error: 'Unauthorized: Only MD, Branch Managers and Media Managers can import media data.' }, { status: 403 });
    }

    const { items } = await req.json();

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: 'No data provided for import.' }, { status: 400 });
    }

    let importedCount = 0;
    let updatedCount = 0;

    for (const item of items) {
      const name = item.newspaperName || item.name;
      const davp = item.davpCode || item.code || `IMP-${crypto.randomUUID().slice(0, 6).toUpperCase()}`;
      const email = item.bookingEmail || item.email || 'advt@media.in';
      const edition = item.edition || 'Main';
      const language = item.language || 'Hindi';
      const baseRate = Number(item.baseRateSqCm || item.rate) || 120.0;
      const discount = Number(item.defaultAgencyDiscountPct || item.discount) || 15.0;

      if (!name) continue;

      // Check if existing by DAVP code
      const existing = await db.select().from(mediaMaster).where(eq(mediaMaster.davpCode, davp)).limit(1);

      if (existing.length > 0) {
        const paperId = existing[0].id;
        await db.update(mediaMaster).set({
          newspaperName: name,
          bookingEmail: email,
          edition: edition,
          language: language,
          defaultAgencyDiscountPct: discount,
        }).where(eq(mediaMaster.id, paperId));

        await db.update(rateCards).set({
          baseRateSqCm: baseRate,
          updatedAt: new Date().toISOString(),
        }).where(eq(rateCards.newspaperId, paperId));

        updatedCount++;
      } else {
        const res = await db.insert(mediaMaster).values({
          newspaperName: name,
          davpCode: davp,
          edition: edition,
          language: language,
          bookingEmail: email,
          contactNumber: item.contactNumber || item.phone || '',
          defaultAgencyDiscountPct: discount,
          isActive: 1,
          createdAt: new Date().toISOString(),
        }).returning({ id: mediaMaster.id });

        const paperId = res[0].id;
        await db.insert(rateCards).values({
          newspaperId: paperId,
          baseRateSqCm: baseRate,
          colorPremiumPct: Number(item.colorPremiumPct) || 25.0,
          frontPagePremiumPct: Number(item.frontPagePremiumPct) || 50.0,
          backPagePremiumPct: 25.0,
          page3PremiumPct: 25.0,
          effectiveFrom: getISTDateAndTime().date,
          updatedAt: new Date().toISOString(),
        });

        importedCount++;
      }
    }

    return NextResponse.json({
      success: true,
      message: `Successfully imported ${importedCount} new newspapers and updated ${updatedCount} records.`,
      importedCount,
      updatedCount,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
