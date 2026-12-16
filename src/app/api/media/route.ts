export const runtime = 'edge';

import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { mediaMaster, rateCards } from '@/lib/db/schema';
import { eq, desc } from 'drizzle-orm';
import { getCurrentUser } from '@/lib/auth';
import { getISTDateAndTime } from '@/lib/timezone';
import { requireModuleEnabled } from '@/lib/module-guard';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const disabled = await requireModuleEnabled('enableMediaMaster', 'Media Master');
    if (disabled) return disabled;

    const isStaff = user.role === 'staff';
    const papers = await db.select().from(mediaMaster).orderBy(desc(mediaMaster.id));
    const allRates = isStaff ? [] : await db.select().from(rateCards);

    const rateMap = new Map();
    for (const r of allRates) {
      rateMap.set(r.newspaperId, r);
    }

    const result = papers.map((p) => ({
      ...p,
      defaultAgencyDiscountPct: isStaff ? null : p.defaultAgencyDiscountPct,
      rateCard: isStaff
        ? null
        : rateMap.get(p.id) || {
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
    const disabled = await requireModuleEnabled('enableMediaMaster', 'Media Master');
    if (disabled) return disabled;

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

export async function PUT(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || (user.role !== 'super_admin' && user.role !== 'operations_manager' && user.role !== 'staff')) {
      return NextResponse.json({ error: 'Forbidden: Role cannot edit media directory.' }, { status: 403 });
    }
    const disabled = await requireModuleEnabled('enableMediaMaster', 'Media Master');
    if (disabled) return disabled;

    const data = await req.json();
    const id = Number(data.id);
    if (!Number.isFinite(id) || id <= 0) {
      return NextResponse.json({ error: 'Valid publication ID is required.' }, { status: 400 });
    }

    const canEditRates = user.role === 'super_admin' || user.role === 'operations_manager';
    const mediaUpdates: Record<string, unknown> = {};
    if (typeof data.newspaperName === 'string' && data.newspaperName.trim()) mediaUpdates.newspaperName = data.newspaperName.trim();
    if (typeof data.davpCode === 'string' && data.davpCode.trim()) mediaUpdates.davpCode = data.davpCode.trim();
    if (typeof data.stateCode === 'string' && data.stateCode.trim()) mediaUpdates.stateCode = data.stateCode.trim();
    if (typeof data.edition === 'string' && data.edition.trim()) mediaUpdates.edition = data.edition.trim();
    if (typeof data.language === 'string' && data.language.trim()) mediaUpdates.language = data.language.trim();
    if (typeof data.bookingEmail === 'string' && data.bookingEmail.trim()) mediaUpdates.bookingEmail = data.bookingEmail.trim();
    if (data.contactNumber !== undefined) mediaUpdates.contactNumber = String(data.contactNumber || '');
    if (data.contactPerson !== undefined) mediaUpdates.contactPerson = String(data.contactPerson || '');
    if (data.isActive !== undefined) mediaUpdates.isActive = data.isActive ? 1 : 0;
    if (canEditRates && data.defaultAgencyDiscountPct !== undefined && Number.isFinite(Number(data.defaultAgencyDiscountPct))) {
      mediaUpdates.defaultAgencyDiscountPct = Number(data.defaultAgencyDiscountPct);
    }

    if (Object.keys(mediaUpdates).length > 0) {
      await db.update(mediaMaster).set(mediaUpdates).where(eq(mediaMaster.id, id));
    }

    if (canEditRates && data.baseRateSqCm !== undefined && Number.isFinite(Number(data.baseRateSqCm))) {
      const existingRate = await db.select().from(rateCards).where(eq(rateCards.newspaperId, id)).limit(1);
      const rateUpdates = {
        baseRateSqCm: Number(data.baseRateSqCm),
        colorPremiumPct: data.colorPremiumPct !== undefined ? Number(data.colorPremiumPct) : existingRate[0]?.colorPremiumPct ?? 25,
        frontPagePremiumPct: data.frontPagePremiumPct !== undefined ? Number(data.frontPagePremiumPct) : existingRate[0]?.frontPagePremiumPct ?? 50,
        backPagePremiumPct: data.backPagePremiumPct !== undefined ? Number(data.backPagePremiumPct) : existingRate[0]?.backPagePremiumPct ?? 25,
        page3PremiumPct: data.page3PremiumPct !== undefined ? Number(data.page3PremiumPct) : existingRate[0]?.page3PremiumPct ?? 25,
        updatedAt: new Date().toISOString(),
      };
      if (existingRate.length > 0) {
        await db.update(rateCards).set(rateUpdates).where(eq(rateCards.newspaperId, id));
      } else {
        await db.insert(rateCards).values({
          newspaperId: id,
          ...rateUpdates,
          effectiveFrom: getISTDateAndTime().date,
        });
      }
    }

    return NextResponse.json({ success: true, message: 'Publication updated successfully.' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to update media' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || (user.role !== 'super_admin' && user.role !== 'operations_manager')) {
      return NextResponse.json({ error: 'Forbidden: Only MD or Branch Managers can remove publications.' }, { status: 403 });
    }
    const disabled = await requireModuleEnabled('enableMediaMaster', 'Media Master');
    if (disabled) return disabled;

    const { searchParams } = new URL(req.url);
    const id = Number(searchParams.get('id'));
    if (!Number.isFinite(id) || id <= 0) {
      return NextResponse.json({ error: 'Valid publication ID is required.' }, { status: 400 });
    }

    // Soft-deactivate so historical Release Orders referencing newspaperId stay intact
    await db.update(mediaMaster).set({ isActive: 0 }).where(eq(mediaMaster.id, id));
    return NextResponse.json({ success: true, message: 'Publication archived (inactive).' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to archive media' }, { status: 500 });
  }
}
