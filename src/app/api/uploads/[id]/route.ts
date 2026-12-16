export const runtime = 'edge';

import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { uploadedFiles } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { getCurrentUser } from '@/lib/auth';
import { getR2BucketBinding } from '@/lib/storage';

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const fileId = decodeURIComponent(id || '').trim();
    if (!fileId) {
      return NextResponse.json({ error: 'File not found' }, { status: 404 });
    }

    // Serve from R2 Bucket Binding if stored there
    if (fileId.startsWith('r2:')) {
      const r2 = getR2BucketBinding();
      if (!r2) {
        return NextResponse.json({ error: 'R2 storage binding unavailable' }, { status: 404 });
      }
      const key = fileId.slice(3);
      const obj = await r2.get(key);
      if (!obj) {
        return NextResponse.json({ error: 'File not found in R2' }, { status: 404 });
      }
      const buf = await obj.arrayBuffer();
      const mime = obj.httpMetadata?.contentType || 'application/octet-stream';
      const baseName = key.split('/').pop() || 'file';
      return new NextResponse(buf, {
        status: 200,
        headers: {
          'Content-Type': mime,
          'Content-Disposition': `inline; filename="${baseName.replace(/"/g, '')}"`,
          'Cache-Control': 'private, max-age=3600',
        },
      });
    }

    // Serve from D1 uploaded_files table
    const rows = await db.select().from(uploadedFiles).where(eq(uploadedFiles.id, fileId)).limit(1);
    if (rows.length === 0) {
      return NextResponse.json({ error: 'Uploaded file not found' }, { status: 404 });
    }

    const record = rows[0];
    const binaryStr = atob(record.base64Data);
    const bytes = new Uint8Array(binaryStr.length);
    for (let i = 0; i < binaryStr.length; i++) {
      bytes[i] = binaryStr.charCodeAt(i);
    }

    return new NextResponse(bytes, {
      status: 200,
      headers: {
        'Content-Type': record.mimeType || 'application/octet-stream',
        'Content-Disposition': `inline; filename="${record.fileName.replace(/"/g, '')}"`,
        'Cache-Control': 'private, max-age=3600',
      },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to load uploaded file';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
