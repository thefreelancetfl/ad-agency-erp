export const runtime = 'edge';

import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { attendance, attendanceSelfies } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { getCurrentUser } from '@/lib/auth';

function getKvBinding(): { get: (k: string) => Promise<string | null> } | null {
  try {
    const ctx = (globalThis as Record<symbol, unknown>)[Symbol.for('__cloudflare-request-context__')] as
      | { env?: { SELFIE_KV?: { get: (k: string) => Promise<string | null> } } }
      | undefined;
    return ctx?.env?.SELFIE_KV || null;
  } catch {
    return null;
  }
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const selfieId = (id || '').trim();
    if (!selfieId) {
      return NextResponse.json({ error: 'Selfie not found' }, { status: 404 });
    }

    // RBAC check: only MD, Branch Manager, or the selfie owner can view an attendance selfie
    const attRows = await db
      .select({ userId: attendance.userId })
      .from(attendance)
      .where(eq(attendance.punchInSelfieUrl, `/api/attendance/selfie/${selfieId}`))
      .limit(1);

    if (attRows.length === 0) {
      return NextResponse.json({ error: 'Selfie not found' }, { status: 404 });
    }

    const canViewAll = currentUser.role === 'super_admin' || currentUser.role === 'operations_manager';
    if (!canViewAll && attRows[0].userId !== currentUser.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    let imageData: string | null = null;
    const kv = getKvBinding();
    if (kv) {
      imageData = await kv.get(`selfie:${selfieId}`);
    }

    if (!imageData) {
      const rows = await db
        .select()
        .from(attendanceSelfies)
        .where(eq(attendanceSelfies.id, selfieId))
        .limit(1);

      if (rows.length === 0) {
        return NextResponse.json({ error: 'Selfie purged or unavailable' }, { status: 404 });
      }
      if (new Date(rows[0].expiresAt).getTime() <= Date.now()) {
        await db.delete(attendanceSelfies).where(eq(attendanceSelfies.id, selfieId));
        return NextResponse.json({ error: 'Selfie expired (60-day retention policy)' }, { status: 404 });
      }
      imageData = rows[0].imageData;
    }

    const match = imageData.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
    if (!match) {
      return NextResponse.json({ error: 'Invalid selfie format' }, { status: 404 });
    }

    const mimeType = match[1];
    const binaryStr = atob(match[2]);
    const bytes = new Uint8Array(binaryStr.length);
    for (let i = 0; i < binaryStr.length; i++) {
      bytes[i] = binaryStr.charCodeAt(i);
    }

    return new NextResponse(bytes, {
      status: 200,
      headers: {
        'Content-Type': mimeType,
        'Cache-Control': 'private, max-age=3600',
      },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to load selfie';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
