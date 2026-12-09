export const runtime = 'edge';

import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { mediaMaster, rateCards } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { getCurrentUser } from '@/lib/auth';
import { getISTDateAndTime, getISTFutureDate } from '@/lib/timezone';

async function extractPdfTextWithDecompression(buffer: ArrayBuffer): Promise<string> {
  const rawBytes = new Uint8Array(buffer);
  const latin1 = new TextDecoder('latin1').decode(rawBytes);
  const chunks: string[] = [new TextDecoder('utf-8', { fatal: false }).decode(rawBytes)];

  // Attempt Edge-native FlateDecode decompression on compressed PDF content streams
  if (typeof DecompressionStream !== 'undefined') {
    const streamRegex = /stream\r?\n([\s\S]*?)\r?\nendstream/g;
    let match: RegExpExecArray | null;
    let processedStreams = 0;
    while ((match = streamRegex.exec(latin1)) !== null && processedStreams < 20) {
      processedStreams++;
      const bodyStr = match[1];
      const streamBytes = new Uint8Array(bodyStr.length);
      for (let i = 0; i < bodyStr.length; i++) {
        streamBytes[i] = bodyStr.charCodeAt(i) & 0xff;
      }
      try {
        const ds = new DecompressionStream('deflate');
        const writer = ds.writable.getWriter();
        writer.write(streamBytes);
        writer.close();
        const decompressed = await new Response(ds.readable).arrayBuffer();
        const decoded = new TextDecoder('utf-8', { fatal: false }).decode(decompressed);
        if (decoded) chunks.push(decoded);
      } catch {
        // Non-deflate or image/font stream — safely ignore and continue
      }
    }
  }

  return chunks.join('\n');
}

export async function POST(req: Request) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (currentUser.role !== 'super_admin' && currentUser.role !== 'operations_manager' && currentUser.role !== 'staff') {
      return NextResponse.json({ error: 'Forbidden: Only MD, Branch Managers and Media Managers can parse sanction orders.' }, { status: 403 });
    }
    const contentType = req.headers.get('content-type') || '';
    let fileName = 'Govt_Sanction_Order.pdf';
    let fileText = '';

    if (contentType.includes('multipart/form-data')) {
      const formData = await req.formData();
      const file = formData.get('file') as File | null;
      if (file) {
        fileName = file.name;
        try {
          const buffer = await file.arrayBuffer();
          fileText = await extractPdfTextWithDecompression(buffer);
        } catch (err) {
          console.warn('Sanction PDF text decode fallback triggered:', err);
          fileText = '';
        }
      }
    } else {
      const json = await req.json().catch(() => ({}));
      fileName = json.fileName || 'Govt_Sanction_Order.pdf';
      fileText = json.text || '';
    }

    const lowerName = fileName.toLowerCase();
    const lowerText = fileText.toLowerCase();

    // 1. Detect State / Jurisdiction
    let stateCode = 'MP';
    if (lowerName.includes('up') || lowerText.includes('uttar pradesh') || lowerText.includes('lucknow')) stateCode = 'UP';
    else if (lowerName.includes('delhi') || lowerName.includes('dl') || lowerText.includes('delhi')) stateCode = 'DL';
    else if (lowerName.includes('rj') || lowerName.includes('rajasthan') || lowerText.includes('jaipur')) stateCode = 'RJ';
    else if (lowerName.includes('mh') || lowerName.includes('maharashtra') || lowerText.includes('mumbai')) stateCode = 'MH';
    else if (lowerName.includes('central') || lowerText.includes('davp') || lowerText.includes('cbc')) stateCode = 'CENTRAL';

    // 2. Detect Department
    let deptCode = 'DIPR';
    let deptName = `Directorate of Information & Public Relations (DIPR), ${stateCode} State`;
    if (lowerName.includes('health') || lowerText.includes('swasthya') || lowerText.includes('health')) {
      deptCode = 'HEALTH';
      deptName = `Department of Public Health & Family Welfare, ${stateCode} State`;
    } else if (lowerName.includes('pwd') || lowerText.includes('public works') || lowerText.includes('nirman')) {
      deptCode = 'PWD';
      deptName = `Public Works Department (PWD), ${stateCode} State`;
    } else if (lowerName.includes('edu') || lowerText.includes('shiksha') || lowerText.includes('education')) {
      deptCode = 'EDUCATION';
      deptName = `School & Higher Education Department, ${stateCode} State`;
    } else if (lowerName.includes('wcd') || lowerText.includes('mahila') || lowerText.includes('women')) {
      deptCode = 'WCD';
      deptName = `Women & Child Development Department, ${stateCode} State`;
    } else if (lowerName.includes('tourism') || lowerText.includes('paryatan')) {
      deptCode = 'TOURISM';
      deptName = `State Tourism Development Corporation, ${stateCode} State`;
    }

    // 3. Extract or Generate Sanction WO Number
    const istToday = getISTDateAndTime().date;
    const uniqueSuffix = crypto.randomUUID().slice(0, 6).toUpperCase();
    let woNumber = '';
    const woRegex = /([A-Z]{3,6}[\/-][A-Z0-9]{2,6}[\/-]202[4-9][\/-][0-9]{3,6})/i;
    const match = fileText.match(woRegex) || fileName.match(woRegex);
    if (match) {
      woNumber = match[1].toUpperCase();
    } else {
      woNumber = `${deptCode}/${stateCode}/${istToday.slice(0, 4)}/${uniqueSuffix}`;
    }

    // 4. Inward Diary Ref
    const diaryNum = `DIARY/${istToday.slice(0, 4)}/${uniqueSuffix}`;
    const today = istToday;

    // 5. Target Release Date (try extracting YYYY-MM-DD or DD/MM/YYYY from PDF, else +2 days IST)
    let releaseDate = getISTFutureDate(2);
    const isoDateMatch = fileText.match(/\b(202[5-9]-\d{2}-\d{2})\b/);
    const dmyDateMatch = fileText.match(/\b(\d{2})[\/-](\d{2})[\/-](202[5-9])\b/);
    if (isoDateMatch) {
      releaseDate = isoDateMatch[1];
    } else if (dmyDateMatch) {
      releaseDate = `${dmyDateMatch[3]}-${dmyDateMatch[2]}-${dmyDateMatch[1]}`;
    }

    // 6. Campaign Subject Extraction
    let subject = 'Public Welfare & Development Schemes Mega Campaign';
    const subjectLineMatch = fileText.match(/(?:Subject|Vishay|Campaign)\s*[:\-]\s*([^\r\n]{6,100})/i);
    if (subjectLineMatch) {
      subject = subjectLineMatch[1].trim();
    } else if (deptCode === 'HEALTH') {
      subject = 'National Health Mission & Pulse Polio Immunization Campaign';
    } else if (deptCode === 'PWD') {
      subject = 'State Highway & Infrastructure Projects Tender Notice';
    } else if (deptCode === 'EDUCATION') {
      subject = 'Chief Minister Excellence Scholarship Scheme 2026';
    } else if (deptCode === 'TOURISM') {
      subject = 'Incredible State Tourism & Heritage Festival Promotion';
    }

    // 7. Extract Ad Dimensions (e.g. "20 x 30 cm", "16cm * 25cm", or keywords)
    let widthCm = '16';
    let heightCm = '25';
    const dimMatch = fileText.match(/(\d+(?:\.\d+)?)\s*(?:cm)?\s*[x×*]\s*(\d+(?:\.\d+)?)\s*(?:cm|sq)/i);
    if (dimMatch) {
      widthCm = dimMatch[1];
      heightCm = dimMatch[2];
    } else if (lowerText.includes('half page') || lowerName.includes('half_page')) {
      widthCm = '33';
      heightCm = '25';
    } else if (lowerText.includes('full page') || lowerName.includes('full_page')) {
      widthCm = '33';
      heightCm = '52';
    } else if (lowerText.includes('quarter page') || lowerName.includes('quarter')) {
      widthCm = '16';
      heightCm = '13';
    }

    // 8. Query real newspapers from Media Master and match against PDF text
    const allPapers = await db.select().from(mediaMaster).where(eq(mediaMaster.isActive, 1));
    const allRates = await db.select().from(rateCards);

    let matchedPapers = allPapers.filter((p) => {
      const nLower = p.newspaperName.toLowerCase();
      return lowerText.includes(nLower) || lowerName.includes(nLower.replace(/\s+/g, '_'));
    });

    // If no specific newspaper names appeared in raw PDF stream (e.g. scanned/compressed PDF), default to active empanelled papers
    if (matchedPapers.length === 0) {
      matchedPapers = allPapers.slice(0, 5);
    }

    const suggestedNewspapers = matchedPapers.map((p, idx) => {
      const rate = allRates.find((r) => r.newspaperId === p.id);
      let position = 'Inside Page';
      if (lowerText.includes('front page') && idx === 0) position = 'Front Page';
      else if (idx === 0) position = 'Front Page';
      else if (idx === 1) position = 'Page 3';

      return {
        newspaperId: p.id,
        name: p.newspaperName,
        edition: p.edition,
        position,
        language: p.language || 'Hindi',
        bookingEmail: p.bookingEmail,
        baseRateSqCm: rate?.baseRateSqCm || 145,
      };
    });

    const totalSize = Math.round(Number(widthCm) * Number(heightCm) * 100) / 100;
    const estimatedGrossBudget = suggestedNewspapers.reduce(
      (sum, p) => sum + Math.round(totalSize * p.baseRateSqCm),
      0
    );

    return NextResponse.json({
      success: true,
      fileName,
      extractedData: {
        woNumber,
        stateCode,
        deptCode,
        departmentName: deptName,
        govtInwardDiaryNumber: diaryNum,
        govtInwardDiaryDate: today,
        targetDate: releaseDate,
        subject,
        widthCm,
        heightCm,
        totalSizeSqCm: totalSize,
        govtGrossBudget: String(estimatedGrossBudget || totalSize * 145 * 4),
        suggestedNewspapers,
        notes: `Auto-extracted from Government Sanction Order: ${fileName}. Empanelled newspapers matched with Media Master rates; 2 full original newspaper vouchers required per insertion.`,
      },
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to parse sanction PDF' }, { status: 500 });
  }
}
