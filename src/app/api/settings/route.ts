export const runtime = 'edge';

import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { agencySettings } from '@/lib/db/schema';
import { getCurrentUser } from '@/lib/auth';
import { eq } from 'drizzle-orm';

export async function GET() {
  try {
    const settingsList = await db.select().from(agencySettings).limit(1);
    const settings = settingsList[0] || null;
    return NextResponse.json({ settings });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'super_admin') {
      return NextResponse.json({ error: 'Unauthorized: Only Super Admin can modify agency settings.' }, { status: 403 });
    }

    const body = await req.json();
    const existing = await db.select().from(agencySettings).limit(1);

    if (existing.length === 0) {
      await db.insert(agencySettings).values({
        ...body,
        updatedAt: new Date().toISOString(),
      });
    } else {
      await db.update(agencySettings)
        .set({
          ...body,
          updatedAt: new Date().toISOString(),
        })
        .where(eq(agencySettings.id, existing[0].id));
    }

    return NextResponse.json({ success: true, message: 'Settings updated successfully.' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
