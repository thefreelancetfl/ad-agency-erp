export const runtime = 'edge';

import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { saveUploadedFile } from '@/lib/storage';

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const subDir = String(formData.get('subDir') || 'general');

    if (!file) {
      return NextResponse.json({ error: 'No file attached.' }, { status: 400 });
    }
    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json({ error: 'Maximum file size is 10 MB.' }, { status: 400 });
    }

    const result = await saveUploadedFile(file, subDir, user.id);
    return NextResponse.json({
      success: true,
      ...result,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'File upload failed';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
