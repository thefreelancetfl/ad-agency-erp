export const runtime = 'edge';

import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { creatives } from '@/lib/db/schema';
import { getCurrentUser } from '@/lib/auth';
import { requireModuleEnabled } from '@/lib/module-guard';

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const disabled = await requireModuleEnabled('enableWorkOrders', 'Work Orders');
    if (disabled) return disabled;
    if (user.role !== 'super_admin' && user.role !== 'operations_manager' && user.role !== 'staff') {
      return NextResponse.json({ error: 'Forbidden: Unauthorized to attach creatives.' }, { status: 403 });
    }

    const { id } = await params;
    const woId = Number(id);
    if (!Number.isFinite(woId) || woId <= 0) {
      return NextResponse.json({ error: 'Invalid work order ID.' }, { status: 400 });
    }

    const body = await req.json();
    const rawFileUrl = typeof body.fileUrl === 'string' ? body.fileUrl.trim() : '';

    // Enforce genuine uploaded Data URL, internal /api/uploads/ link, or valid HTTPS URL (no dummy sample paths)
    const isValidUpload =
      (rawFileUrl.startsWith('data:') ||
        rawFileUrl.startsWith('/api/uploads/') ||
        rawFileUrl.startsWith('https://')) &&
      !rawFileUrl.includes('/uploads/creatives/sample.pdf');

    if (!isValidUpload) {
      return NextResponse.json(
        { error: 'Please upload a real artwork file (PDF/PNG/JPG/CDR) rather than a placeholder filename.' },
        { status: 400 }
      );
    }

    const language = typeof body.language === 'string' && body.language.trim() ? body.language.trim() : 'Hindi';
    const fileType = typeof body.fileType === 'string' && body.fileType.trim() ? body.fileType.trim() : 'PDF';
    const fileName =
      typeof body.fileName === 'string' && body.fileName.trim()
        ? body.fileName.trim()
        : `${language}_creative.pdf`;
    const fileSize = Number.isFinite(Number(body.fileSize)) && Number(body.fileSize) > 0 ? Number(body.fileSize) : rawFileUrl.length;

    const res = await db
      .insert(creatives)
      .values({
        workOrderId: woId,
        language,
        fileType,
        fileUrl: rawFileUrl,
        fileName,
        fileSize,
        createdAt: new Date().toISOString(),
      })
      .returning({ id: creatives.id });

    return NextResponse.json({
      success: true,
      creativeId: res[0].id,
      message: 'Creative artwork successfully uploaded and linked to work order.',
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to attach creative';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
