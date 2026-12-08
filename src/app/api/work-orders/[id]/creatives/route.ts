export const runtime = 'edge';

import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { creatives } from '@/lib/db/schema';
import { getCurrentUser } from '@/lib/auth';

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const woId = Number(id);
    const body = await req.json();

    const res = await db.insert(creatives).values({
      workOrderId: woId,
      language: body.language || 'Hindi',
      fileType: body.fileType || 'PDF',
      fileUrl: body.fileUrl || '/uploads/creatives/sample.pdf',
      fileName: body.fileName || `${body.language}_creative.pdf`,
      fileSize: body.fileSize || 1048576,
      createdAt: new Date().toISOString(),
    }).returning({ id: creatives.id });

    return NextResponse.json({
      success: true,
      creativeId: res[0].id,
      message: 'Creative artwork successfully linked to work order.',
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
