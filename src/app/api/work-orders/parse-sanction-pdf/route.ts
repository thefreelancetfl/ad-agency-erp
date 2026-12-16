export const runtime = 'edge';

import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { mediaMaster, rateCards } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { getCurrentUser } from '@/lib/auth';
import { getISTDateAndTime, getISTFutureDate } from '@/lib/timezone';
import { requireModuleEnabled } from '@/lib/module-guard';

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

function normalizeDateString(raw: string): string | null {
  const s = String(raw || '').trim();
  if (!s) return null;
  const iso = s.match(/\b(202[4-9]-\d{2}-\d{2})\b/);
  if (iso) return iso[1];
  const dmy = s.match(/\b(\d{1,2})[\/.-](\d{1,2})[\/.-](202[4-9])\b/);
  if (dmy) {
    return `${dmy[3]}-${dmy[2].padStart(2, '0')}-${dmy[1].padStart(2, '0')}`;
  }
  return null;
}

interface ExcelStructuredHints {
  flatText: string;
  woNumber?: string;
  stateHint?: string;
  deptHint?: string;
  subject?: string;
  releaseDate?: string;
  widthCm?: string;
  heightCm?: string;
  budget?: string;
  diaryNumber?: string;
  newspaperHints: string[];
  positionHint?: string;
  printTypeHint?: 'Color' | 'B&W';
}

function extractFromExcelRows(rows: unknown[]): ExcelStructuredHints {
  const hints: ExcelStructuredHints = { flatText: '', newspaperHints: [] };
  if (!Array.isArray(rows) || rows.length === 0) return hints;

  const textLines: string[] = [];

  const applyPair = (rawKey: string, rawVal: string) => {
    const key = rawKey.trim().toLowerCase();
    if (!rawVal) return;

    const val = rawVal.trim();
    if (!val) return;

    if (!hints.woNumber && /(wo|work\s*order|sanction|order\s*no|ref|वर्क\s*ऑर्डर|पत्रांक|क्रमांक)/i.test(key)) {
      if (val.length >= 3 && val.length <= 60) hints.woNumber = val;
    } else if (!hints.stateHint && /(state|jurisdiction|राज्य)/i.test(key)) {
      hints.stateHint = val;
    } else if (!hints.deptHint && /(dept|department|ministry|client|विभाग)/i.test(key)) {
      hints.deptHint = val;
    } else if (!hints.subject && /(subject|campaign|title|topic|matter|विषय)/i.test(key)) {
      hints.subject = val;
    } else if (!hints.releaseDate && /(date|release|publish|target|प्रकाशन|दिनांक|तारीख)/i.test(key)) {
      const parsed = normalizeDateString(val);
      if (parsed) hints.releaseDate = parsed;
    } else if (/^(w|width|breadth|चौड़ाई)/i.test(key)) {
      const n = val.match(/\d+(?:\.\d+)?/);
      if (n) hints.widthCm = n[0];
    } else if (/^(h|height|length|ऊंचाई|लम्बाई)/i.test(key)) {
      const n = val.match(/\d+(?:\.\d+)?/);
      if (n) hints.heightCm = n[0];
    } else if (/(size|dim|dimension|area|measurement|माप|साइज)/i.test(key)) {
      const dm = val.match(/(\d+(?:\.\d+)?)\s*(?:cm|सेमी)?\s*[x×*]\s*(\d+(?:\.\d+)?)/i);
      if (dm) {
        hints.widthCm = dm[1];
        hints.heightCm = dm[2];
      }
    } else if (!hints.budget && /(budget|amount|gross|cost|value|बजट|राशि)/i.test(key)) {
      const cleaned = val.replace(/[₹,\s]/g, '').match(/\d+(?:\.\d+)?/);
      if (cleaned && Number(cleaned[0]) > 0) hints.budget = String(Math.round(Number(cleaned[0])));
    } else if (!hints.diaryNumber && /(diary|inward|डायरी)/i.test(key)) {
      hints.diaryNumber = val;
    } else if (/(newspaper|paper|media|publication|edition|अखबार|समाचार)/i.test(key)) {
      hints.newspaperHints.push(val);
    } else if (!hints.positionHint && /(position|page|placement|पृष्ठ)/i.test(key)) {
      hints.positionHint = val;
    } else if (!hints.printTypeHint && /(color|colour|print|b\/w|bw|प्रिंट)/i.test(key)) {
      if (/(b\/w|b&w|bw|black|white|ब्लैक)/i.test(val)) hints.printTypeHint = 'B&W';
      else if (/(color|colour|कलर)/i.test(val)) hints.printTypeHint = 'Color';
    }
  };

  // Detect table with header row vs key-value rows
  const firstRow = rows[0];
  if (Array.isArray(firstRow) && firstRow.length >= 3 && rows.length >= 2) {
    const headers = firstRow.map((c) => String(c ?? '').trim());
    const looksLikeHeaders = headers.some((h) =>
      /(wo|order|dept|department|subject|newspaper|paper|size|width|height|date|budget|amount|विभाग|अखबार|दिनांक|साइज|विषय)/i.test(h)
    );
    if (looksLikeHeaders) {
      for (let r = 1; r < rows.length; r++) {
        const row = rows[r];
        if (!Array.isArray(row)) continue;
        const lineParts: string[] = [];
        headers.forEach((h, idx) => {
          const v = String(row[idx] ?? '').trim();
          if (v) {
            if (h) applyPair(h, v);
            lineParts.push(h ? `${h}: ${v}` : v);
          }
        });
        if (lineParts.length > 0) textLines.push(lineParts.join(' | '));
      }
    }
  }

  for (const row of rows) {
    if (Array.isArray(row)) {
      const cells = row.map((c) => String(c ?? '').trim()).filter(Boolean);
      if (cells.length >= 2) {
        applyPair(cells[0], cells.slice(1).join(' '));
      }
      if (cells.length > 0) textLines.push(cells.join(' : '));
    } else if (row && typeof row === 'object') {
      const entries = Object.entries(row as Record<string, unknown>);
      const parts: string[] = [];
      for (const [k, v] of entries) {
        const valStr = String(v ?? '').trim();
        if (valStr) {
          applyPair(k, valStr);
          parts.push(`${k}: ${valStr}`);
        }
      }
      if (parts.length > 0) textLines.push(parts.join(' | '));
    }
  }

  hints.flatText = textLines.join('\n');
  return hints;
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
    const disabled = await requireModuleEnabled('enableWorkOrders', 'Work Orders');
    if (disabled) return disabled;

    const contentType = req.headers.get('content-type') || '';
    let fileName = 'Govt_Sanction_Order.pdf';
    let fileText = '';
    let sourceType: 'pdf' | 'excel' | 'text' = 'pdf';
    let excelHints: ExcelStructuredHints = { flatText: '', newspaperHints: [] };

    if (contentType.includes('multipart/form-data')) {
      const formData = await req.formData();
      const file = formData.get('file') as File | null;
      if (file) {
        fileName = file.name;
        const lowerUploadName = fileName.toLowerCase();
        if (/\.(png|jpe?g|webp|gif|bmp|tiff?)$/i.test(lowerUploadName)) {
          return NextResponse.json(
            {
              error:
                'Scanned image files (.png/.jpg) have no embedded text. Please extract text with your mobile camera (Google Lens / Live Text) or AI and click "Paste Camera / AI Text", or upload a searchable PDF / Excel file.',
              requiresOcr: true,
            },
            { status: 422 }
          );
        }
        try {
          if (lowerUploadName.endsWith('.csv') || lowerUploadName.endsWith('.txt')) {
            fileText = await file.text();
            sourceType = lowerUploadName.endsWith('.csv') ? 'excel' : 'text';
          } else {
            const buffer = await file.arrayBuffer();
            fileText = await extractPdfTextWithDecompression(buffer);
          }
        } catch (err) {
          console.warn('Sanction PDF text decode fallback triggered:', err);
          fileText = '';
        }
      }
    } else {
      const json = await req.json().catch(() => ({}));
      fileName = json.fileName || 'Govt_Sanction_Order.pdf';
      fileText = json.text || '';
      if (json.sourceType === 'excel' || json.sourceType === 'text') {
        sourceType = json.sourceType;
      } else if (/\.(xlsx|xls|csv)$/i.test(fileName) || Array.isArray(json.excelRows)) {
        sourceType = 'excel';
      }
      if (Array.isArray(json.excelRows) && json.excelRows.length > 0) {
        excelHints = extractFromExcelRows(json.excelRows);
        fileText = [fileText, excelHints.flatText].filter(Boolean).join('\n');
      }
    }

    const lowerName = fileName.toLowerCase();
    const lowerText = fileText.toLowerCase();
    const stateCheckText = `${lowerName} ${lowerText} ${(excelHints.stateHint || '').toLowerCase()}`;
    const deptCheckText = `${lowerName} ${lowerText} ${(excelHints.deptHint || '').toLowerCase()}`;

    // 1. Detect State / Jurisdiction (English + Hindi)
    let stateCode = 'MP';
    if (
      stateCheckText.includes('uttar pradesh') ||
      stateCheckText.includes('lucknow') ||
      stateCheckText.includes('उत्तर प्रदेश') ||
      stateCheckText.includes('लखनऊ') ||
      /\bup\b/i.test(stateCheckText)
    ) {
      stateCode = 'UP';
    } else if (
      stateCheckText.includes('delhi') ||
      stateCheckText.includes('दिल्ली') ||
      /\bdl\b/i.test(stateCheckText)
    ) {
      stateCode = 'DL';
    } else if (
      stateCheckText.includes('rajasthan') ||
      stateCheckText.includes('jaipur') ||
      stateCheckText.includes('राजस्थान') ||
      stateCheckText.includes('जयपुर') ||
      /\brj\b/i.test(stateCheckText)
    ) {
      stateCode = 'RJ';
    } else if (
      stateCheckText.includes('maharashtra') ||
      stateCheckText.includes('mumbai') ||
      stateCheckText.includes('महाराष्ट्र') ||
      stateCheckText.includes('मुंबई') ||
      /\bmh\b/i.test(stateCheckText)
    ) {
      stateCode = 'MH';
    } else if (
      stateCheckText.includes('central') ||
      stateCheckText.includes('davp') ||
      stateCheckText.includes('cbc') ||
      stateCheckText.includes('केंद्र')
    ) {
      stateCode = 'CENTRAL';
    }

    // 2. Detect Department (English + Hindi)
    let deptCode = 'DIPR';
    let deptName = excelHints.deptHint || `Directorate of Information & Public Relations (DIPR), ${stateCode} State`;
    if (deptCheckText.includes('health') || deptCheckText.includes('swasthya') || deptCheckText.includes('स्वास्थ्य')) {
      deptCode = 'HEALTH';
      if (!excelHints.deptHint) deptName = `Department of Public Health & Family Welfare, ${stateCode} State`;
    } else if (deptCheckText.includes('public works') || deptCheckText.includes('pwd') || deptCheckText.includes('nirman') || deptCheckText.includes('लोक निर्माण')) {
      deptCode = 'PWD';
      if (!excelHints.deptHint) deptName = `Public Works Department (PWD), ${stateCode} State`;
    } else if (deptCheckText.includes('education') || deptCheckText.includes('shiksha') || deptCheckText.includes('शिक्षा')) {
      deptCode = 'EDUCATION';
      if (!excelHints.deptHint) deptName = `School & Higher Education Department, ${stateCode} State`;
    } else if (deptCheckText.includes('women') || deptCheckText.includes('mahila') || deptCheckText.includes('wcd') || deptCheckText.includes('महिला')) {
      deptCode = 'WCD';
      if (!excelHints.deptHint) deptName = `Women & Child Development Department, ${stateCode} State`;
    } else if (deptCheckText.includes('tourism') || deptCheckText.includes('paryatan') || deptCheckText.includes('पर्यटन')) {
      deptCode = 'TOURISM';
      if (!excelHints.deptHint) deptName = `State Tourism Development Corporation, ${stateCode} State`;
    } else if (deptCheckText.includes('agri') || deptCheckText.includes('krishi') || deptCheckText.includes('कृषि')) {
      deptCode = 'AGRI';
      if (!excelHints.deptHint) deptName = `Department of Agriculture, ${stateCode} State`;
    }

    // 3. Extract or Generate Sanction WO Number
    const istToday = getISTDateAndTime().date;
    const uniqueSuffix = crypto.randomUUID().slice(0, 6).toUpperCase();
    let woNumber = excelHints.woNumber || '';
    const woRegex = /([A-Z]{2,8}[\/-][A-Z0-9]{2,8}[\/-]202[4-9][\/-][0-9A-Z]{2,8})/i;
    const match = fileText.match(woRegex) || fileName.match(woRegex);
    if (!woNumber) {
      if (match) {
        woNumber = match[1].toUpperCase();
      } else {
        woNumber = `${deptCode}/${stateCode}/${istToday.slice(0, 4)}/${uniqueSuffix}`;
      }
    }

    // 4. Inward Diary Ref
    const diaryNum = excelHints.diaryNumber || `DIARY/${istToday.slice(0, 4)}/${uniqueSuffix}`;
    const today = istToday;

    // 5. Target Release Date (try Excel hint, YYYY-MM-DD, or DD/MM/YYYY from text, else +2 days IST)
    let releaseDate = excelHints.releaseDate || getISTFutureDate(2);
    if (!excelHints.releaseDate) {
      const normalizedFromText = normalizeDateString(fileText);
      if (normalizedFromText) releaseDate = normalizedFromText;
    }

    // 6. Campaign Subject Extraction
    let subject = excelHints.subject || 'Public Welfare & Development Schemes Mega Campaign';
    if (!excelHints.subject) {
      const subjectLineMatch = fileText.match(/(?:Subject|Vishay|Campaign|विषय)\s*[:\-]\s*([^\r\n]{4,120})/i);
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
      } else if (deptCode === 'AGRI') {
        subject = 'Kisan Kalyan & Crop Insurance Awareness Campaign';
      }
    }

    // 7. Extract Ad Dimensions (e.g. "20 x 30 cm", "16cm * 25cm", or keywords)
    let widthCm = excelHints.widthCm || '16';
    let heightCm = excelHints.heightCm || '25';
    if (!excelHints.widthCm || !excelHints.heightCm) {
      const dimMatch = fileText.match(/(\d+(?:\.\d+)?)\s*(?:cm|सेमी)?\s*[x×*]\s*(\d+(?:\.\d+)?)\s*(?:cm|sq|सेमी)?/i);
      if (dimMatch) {
        widthCm = excelHints.widthCm || dimMatch[1];
        heightCm = excelHints.heightCm || dimMatch[2];
      } else if (lowerText.includes('half page') || lowerName.includes('half_page') || lowerText.includes('हाफ पेज')) {
        widthCm = '33';
        heightCm = '25';
      } else if (lowerText.includes('full page') || lowerName.includes('full_page') || lowerText.includes('फुल पेज')) {
        widthCm = '33';
        heightCm = '52';
      } else if (lowerText.includes('quarter page') || lowerName.includes('quarter') || lowerText.includes('क्वार्टर पेज')) {
        widthCm = '16';
        heightCm = '13';
      }
    }

    // 8. Query real newspapers from Media Master and match against Excel/Text/PDF
    const allPapers = await db.select().from(mediaMaster).where(eq(mediaMaster.isActive, 1));
    const allRates = await db.select().from(rateCards);
    const paperSearchCorpus = `${lowerName}\n${lowerText}\n${excelHints.newspaperHints.join(' ').toLowerCase()}`;

    let matchedPapers = allPapers.filter((p) => {
      const nLower = p.newspaperName.toLowerCase();
      return paperSearchCorpus.includes(nLower) || lowerName.includes(nLower.replace(/\s+/g, '_'));
    });

    // Only include default demo newspapers when using the explicit Sample DIPR button; never invent newspapers on real scans
    const isExplicitDemo = lowerName === 'dipr_mp_sanction_order_9104.pdf';
    if (matchedPapers.length === 0 && isExplicitDemo) {
      matchedPapers = allPapers.slice(0, 5);
    }

    const suggestedNewspapers = matchedPapers.map((p, idx) => {
      const rate = allRates.find((r) => r.newspaperId === p.id);
      let position = excelHints.positionHint || 'Any / Inside Page';
      if (!excelHints.positionHint) {
        if (lowerText.includes('front page') && idx === 0) position = 'Front Page';
        else if (idx === 0) position = 'Front Page';
        else if (idx === 1) position = 'Page 3';
      }

      return {
        newspaperId: p.id,
        name: p.newspaperName,
        edition: p.edition,
        position,
        printType: excelHints.printTypeHint || 'Color',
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
    const finalGrossBudget = excelHints.budget || String(estimatedGrossBudget || totalSize * 145 * 4);

    return NextResponse.json({
      success: true,
      fileName,
      sourceType,
      warning:
        suggestedNewspapers.length === 0
          ? 'No newspaper names were automatically matched in this document. Please select approved newspapers manually on the Work Order screen.'
          : undefined,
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
        govtGrossBudget: finalGrossBudget,
        suggestedNewspapers,
        notes: `Auto-extracted from ${sourceType === 'excel' ? 'Excel Sheet' : sourceType === 'text' ? 'Copied / OCR Text' : 'Government Sanction Order'}: ${fileName}. Empanelled newspapers matched with Media Master rates; 2 full original newspaper vouchers required per insertion.`,
      },
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to parse sanction PDF' }, { status: 500 });
  }
}
