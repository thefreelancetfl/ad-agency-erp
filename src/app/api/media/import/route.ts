import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { mediaMaster, rateCards } from '@/lib/db/schema';
import { getCurrentUser } from '@/lib/auth';
import { eq } from 'drizzle-orm';

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || (user.role !== 'super_admin' && user.role !== 'operations_manager')) {
      return NextResponse.json({ error: 'अनधिकृत: केवल एडमिन/मैनेजर ही इम्पोर्ट कर सकते हैं' }, { status: 403 });
    }

    const { items } = await req.json();

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: 'इम्पोर्ट के लिए कोई डेटा नहीं मिला' }, { status: 400 });
    }

    let importedCount = 0;
    let updatedCount = 0;

    for (const item of items) {
      const name = item.newspaperName || item['अखबार का नाम'] || item.name;
      const davp = item.davpCode || item['DAVP कोड'] || item.code || `IMP-${Math.random().toString(36).substring(7).toUpperCase()}`;
      const email = item.bookingEmail || item['ईमेल'] || item.email || 'advt@media.in';
      const edition = item.edition || item['एडिशन'] || 'Main';
      const language = item.language || item['भाषा'] || 'Hindi';
      const baseRate = Number(item.baseRateSqCm || item['बेस रेट'] || item.rate) || 120.0;
      const discount = Number(item.defaultAgencyDiscountPct || item['डिस्काउंट'] || item.discount) || 15.0;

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
          contactNumber: item.contactNumber || item['फ़ोन'] || '',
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
          effectiveFrom: new Date().toISOString().split('T')[0],
          updatedAt: new Date().toISOString(),
        });

        importedCount++;
      }
    }

    return NextResponse.json({
      success: true,
      message: `सफलतापूर्वक इम्पोर्ट: ${importedCount} नए अखबार जोड़े गए, ${updatedCount} अपडेट किए गए`,
      importedCount,
      updatedCount,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
