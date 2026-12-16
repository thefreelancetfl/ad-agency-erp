export const runtime = 'edge';

import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { runOrders, workOrders, mediaMaster, creatives, agencySettings, uploadedFiles } from '@/lib/db/schema';
import { eq, inArray } from 'drizzle-orm';
import { getCurrentUser } from '@/lib/auth';
import { sendEmail } from '@/lib/email';
import { requireModuleEnabled } from '@/lib/module-guard';
import { getR2BucketBinding, uint8ToBase64 } from '@/lib/storage';
import { generateRoPdf } from '@/lib/pdfGenerator';
import { getISTDateAndTime } from '@/lib/timezone';

function escapeHtml(val: unknown): string {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (user.role !== 'super_admin' && user.role !== 'operations_manager') {
      return NextResponse.json(
        { error: 'Forbidden: Only Checker roles (MD or Branch Manager) can approve and dispatch RO emails.' },
        { status: 403 }
      );
    }
    const disabledMc = await requireModuleEnabled('enableMakerChecker', 'Maker-Checker Gate');
    if (disabledMc) return disabledMc;
    const disabledEmail = await requireModuleEnabled('enableEmailDispatch', 'Email Dispatch Engine');
    if (disabledEmail) return disabledEmail;

    const { roIds } = await req.json();

    if (!Array.isArray(roIds) || roIds.length === 0) {
      return NextResponse.json({ error: 'Select at least one RO to dispatch.' }, { status: 400 });
    }

    // Read Agency Settings for White-Label Branding & Email Provider Credentials
    const settingsList = await db.select().from(agencySettings).limit(1);
    const settings = settingsList[0] || null;
    const agencyName = settings?.agencyName || 'National Media Advertising Agency';
    const agencyTagline = settings?.tagline || 'INS Accredited & Government Directorate Empanelled Agency';
    const agencyPhone = settings?.phone || '+91 755 2468000';
    const agencyEmail = settings?.email || 'contact@nationalmedia.in';
    const agencyAddress = settings?.address || 'Plot 42, Zone-1, Press Complex, MP Nagar, Bhopal';
    const agencyGst = settings?.gstNumber || '23AAACR1234F1Z9';

    const targetRos = await db
      .select({
        id: runOrders.id,
        roNumber: runOrders.roNumber,
        workOrderId: runOrders.workOrderId,
        position: runOrders.position,
        printType: runOrders.printType,
        baseRate: runOrders.baseRate,
        effectiveRate: runOrders.effectiveRate,
        grossAmount: runOrders.grossAmount,
        agencyDiscountPct: runOrders.agencyDiscountPct,
        discountAmount: runOrders.discountAmount,
        netPayable: runOrders.netPayable,
        createdAt: runOrders.createdAt,
        newspaperName: mediaMaster.newspaperName,
        edition: mediaMaster.edition,
        bookingEmail: mediaMaster.bookingEmail,
        ccEmails: mediaMaster.ccEmails,
        language: mediaMaster.language,
        departmentName: workOrders.departmentName,
        subject: workOrders.subject,
        targetDate: workOrders.targetDate,
        totalSizeSqCm: workOrders.totalSizeSqCm,
        widthCm: workOrders.widthCm,
        heightCm: workOrders.heightCm,
      })
      .from(runOrders)
      .leftJoin(mediaMaster, eq(runOrders.newspaperId, mediaMaster.id))
      .leftJoin(workOrders, eq(runOrders.workOrderId, workOrders.id))
      .where(inArray(runOrders.id, roIds));

    // Pre-fetch all creatives for involved workOrders in a single batch query (avoid N+1)
    const involvedWoIds = Array.from(new Set(targetRos.map((r) => r.workOrderId).filter((v): v is number => Boolean(v))));
    const allCreativesForWos =
      involvedWoIds.length > 0
        ? await db.select().from(creatives).where(inArray(creatives.workOrderId, involvedWoIds))
        : [];
    const creativesByWo = new Map<number, typeof allCreativesForWos>();
    const uploadedFileIds: string[] = [];
    for (const c of allCreativesForWos) {
      const existing = creativesByWo.get(c.workOrderId) || [];
      existing.push(c);
      creativesByWo.set(c.workOrderId, existing);
      if (c.fileUrl && c.fileUrl.startsWith('/api/uploads/')) {
        uploadedFileIds.push(decodeURIComponent(c.fileUrl.replace('/api/uploads/', '')));
      }
    }

    const uploadedFileMap = new Map<string, { base64Data: string; mimeType: string }>();
    if (uploadedFileIds.length > 0) {
      const uFiles = await db.select().from(uploadedFiles).where(inArray(uploadedFiles.id, uploadedFileIds));
      for (const f of uFiles) {
        uploadedFileMap.set(f.id, { base64Data: f.base64Data, mimeType: f.mimeType });
      }
    }

    let sentCount = 0;
    let failedCount = 0;
    let lastError = '';
    let activeProvider = 'mock-simulator';
    const workOrderIds = new Set<number>();

    for (const ro of targetRos) {
      if (!ro.bookingEmail) continue;
      if (ro.workOrderId) workOrderIds.add(ro.workOrderId);

      // Find matching creative by newspaper language
      const woCreatives = creativesByWo.get(ro.workOrderId || 0) || [];
      const hasCreative = woCreatives.length > 0;
      const matchedCreative = hasCreative
        ? woCreatives.find((c) => (c.language || '').toLowerCase() === (ro.language || 'hindi').toLowerCase()) ||
          woCreatives[0]
        : null;

      const creativeHtmlRow =
        hasCreative && matchedCreative
          ? `<tr style="background: #f0fdf4;"><td style="padding: 10px; border: 1px solid #bbf7d0; font-weight: bold; color: #166534;">Creative Artwork:</td><td style="padding: 10px; border: 1px solid #bbf7d0; color: #15803d; font-weight: bold;">✓ ${escapeHtml(matchedCreative.fileName)} (${escapeHtml(matchedCreative.language)} Creative)</td></tr>`
          : `<tr style="background: #fffbeb;"><td style="padding: 10px; border: 1px solid #fde68a; font-weight: bold; color: #b45309;">Creative Artwork:</td><td style="padding: 10px; border: 1px solid #fde68a; color: #b45309; font-weight: bold;">⚠️ Creative Artwork Awaited / Late Creative Mode — Will send creative artwork later (Kindly block & reserve approved space).</td></tr>`;

      const htmlBody = `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1e293b; max-width: 650px; margin: auto; border: 1px solid #e2e8f0; border-radius: 12px; padding: 24px; background: #ffffff;">
          <div style="border-bottom: 2px solid #2563eb; padding-bottom: 12px; margin-bottom: 16px;">
            <h2 style="color: #0f172a; margin: 0; font-size: 20px;">${escapeHtml(agencyName)}</h2>
            <p style="margin: 4px 0 0; color: #64748b; font-size: 13px;">${escapeHtml(agencyTagline)}</p>
          </div>

          <p>To,<br><strong>The Advertisement Manager / Booking Department</strong><br>${escapeHtml(ro.newspaperName)}</p>

          <p>Dear Sir / Madam,</p>
          <p>Please find below the official <strong>Release Order (RO)</strong> for government advertisement publication as per the sanction details:</p>

          <table style="width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 13px;">
            <tr style="background: #f8fafc;"><td style="padding: 10px; border: 1px solid #cbd5e1; font-weight: bold;">RO Number:</td><td style="padding: 10px; border: 1px solid #cbd5e1; color: #2563eb; font-weight: bold;">${escapeHtml(ro.roNumber)}</td></tr>
            <tr><td style="padding: 10px; border: 1px solid #cbd5e1; font-weight: bold;">Government Department:</td><td style="padding: 10px; border: 1px solid #cbd5e1;">${escapeHtml(ro.departmentName)}</td></tr>
            <tr style="background: #f8fafc;"><td style="padding: 10px; border: 1px solid #cbd5e1; font-weight: bold;">Campaign Subject:</td><td style="padding: 10px; border: 1px solid #cbd5e1;">${escapeHtml(ro.subject)}</td></tr>
            <tr><td style="padding: 10px; border: 1px solid #cbd5e1; font-weight: bold;">Mandatory Publication Date:</td><td style="padding: 10px; border: 1px solid #cbd5e1; color: #dc2626; font-weight: bold;">${escapeHtml(ro.targetDate)} (Strict)</td></tr>
            <tr style="background: #f8fafc;"><td style="padding: 10px; border: 1px solid #cbd5e1; font-weight: bold;">Size:</td><td style="padding: 10px; border: 1px solid #cbd5e1;">${escapeHtml(ro.widthCm || 16)} cm (W) × ${escapeHtml(ro.heightCm || 25)} cm (H) = <strong>${escapeHtml(ro.totalSizeSqCm)} sq cm</strong></td></tr>
            <tr><td style="padding: 10px; border: 1px solid #cbd5e1; font-weight: bold;">Position & Print:</td><td style="padding: 10px; border: 1px solid #cbd5e1;">${escapeHtml(ro.position)} | ${escapeHtml(ro.printType)}</td></tr>
            ${creativeHtmlRow}
          </table>

          <div style="background: #eff6ff; border-left: 4px solid #2563eb; padding: 12px; margin: 16px 0; font-size: 12px; border-radius: 4px;">
            <strong>Mandatory Guidelines:</strong><br>
            1. The advertisement must appear on the scheduled date without alteration.<br>
            2. After publication, please submit 2 complete original physical newspaper hardcopies (vouchers) along with your tax bill to our office for prompt billing reconciliation.
          </div>

          <p style="margin-top: 24px; font-size: 13px; color: #475569;">
            Regards,<br>
            <strong>Dispatch & Media Operations Team</strong><br>
            ${escapeHtml(agencyName)} | Phone: ${escapeHtml(agencyPhone)} | Email: ${escapeHtml(agencyEmail)}
          </p>
        </div>
      `;

      const attachments: Array<{ filename: string; content?: string; path?: string; mimeType?: string }> = [];

      // 1. Auto-generate Official Release Order PDF and attach to email
      try {
        const roPdf = generateRoPdf({
          agencyName,
          agencyAddress,
          agencyPhone,
          agencyEmail,
          agencyGst,
          logoUrl: settings?.logoUrl || undefined,
          letterheadHeaderUrl: settings?.letterheadHeaderUrl || undefined,
          letterheadFooterUrl: settings?.letterheadFooterUrl || undefined,
          letterheadWatermarkUrl: settings?.letterheadWatermarkUrl || undefined,
          roNumber: ro.roNumber,
          date: getISTDateAndTime().date,
          newspaperName: ro.newspaperName || 'Newspaper',
          edition: ro.edition || 'Main Edition',
          language: ro.language || 'Hindi',
          departmentName: ro.departmentName || 'Government Department',
          subject: ro.subject || 'Government Release Order',
          targetDate: ro.targetDate || getISTDateAndTime().date,
          widthCm: ro.widthCm || 16,
          heightCm: ro.heightCm || 25,
          totalSizeSqCm: ro.totalSizeSqCm || 400,
          position: ro.position || 'Any / Inside Page',
          printType: ro.printType || 'Color',
          baseRate: ro.baseRate,
          effectiveRate: ro.effectiveRate,
          grossAmount: ro.grossAmount,
          agencyDiscountPct: ro.agencyDiscountPct,
          discountAmount: ro.discountAmount,
          netPayable: ro.netPayable,
        });
        const roArrayBuf = roPdf.output('arraybuffer');
        attachments.push({
          filename: `RO_${ro.roNumber.replace(/[^a-zA-Z0-9_-]/g, '_')}.pdf`,
          mimeType: 'application/pdf',
          content: uint8ToBase64(new Uint8Array(roArrayBuf)),
        });
      } catch (pdfErr) {
        console.warn('RO PDF attachment generation skipped:', pdfErr);
      }

      // 2. Attach matched Creative Artwork (Data URI, R2 Binding, D1 uploaded_files, or HTTPS R2 URL)
      if (matchedCreative?.fileUrl) {
        if (matchedCreative.fileUrl.startsWith('data:')) {
          const dataMatch = matchedCreative.fileUrl.match(/^data:([^;]+);base64,(.+)$/);
          if (dataMatch) {
            attachments.push({
              filename: matchedCreative.fileName,
              mimeType: dataMatch[1],
              content: dataMatch[2],
            });
          }
        } else if (matchedCreative.fileUrl.startsWith('/api/uploads/')) {
          const fid = decodeURIComponent(matchedCreative.fileUrl.replace('/api/uploads/', ''));
          if (fid.startsWith('r2:')) {
            const r2 = getR2BucketBinding();
            if (r2) {
              const obj = await r2.get(fid.slice(3)).catch(() => null);
              if (obj) {
                const buf = await obj.arrayBuffer();
                attachments.push({
                  filename: matchedCreative.fileName,
                  mimeType: obj.httpMetadata?.contentType || 'application/octet-stream',
                  content: uint8ToBase64(new Uint8Array(buf)),
                });
              }
            }
          } else {
            const stored = uploadedFileMap.get(fid);
            if (stored) {
              attachments.push({
                filename: matchedCreative.fileName,
                mimeType: stored.mimeType,
                content: stored.base64Data,
              });
            }
          }
        } else if (matchedCreative.fileUrl.startsWith('https://')) {
          attachments.push({
            filename: matchedCreative.fileName,
            path: matchedCreative.fileUrl,
          });
        }
      }

      const mailResult = await sendEmail({
        to: ro.bookingEmail,
        cc: ro.ccEmails || undefined,
        subject: `[Release Order] ${ro.roNumber} - ${ro.departmentName} (Publication Date: ${ro.targetDate})`,
        html: htmlBody,
        provider: settings?.emailProvider || undefined,
        apiKey: settings?.resendApiKey || undefined,
        webhookUrl: settings?.smtpHost || undefined,
        webhookSecret: settings?.smtpPass || undefined,
        fromEmail: settings?.smtpFromEmail || settings?.email || undefined,
        fromName: agencyName,
        ...(attachments.length > 0 ? { attachments } : {}),
      });

      activeProvider = mailResult.provider;

      if (!mailResult.success) {
        failedCount++;
        lastError = mailResult.error || 'Email delivery failed';
        continue;
      }

      await db
        .update(runOrders)
        .set({
          emailStatus: 'Sent',
          emailDeliveryStatus:
            mailResult.provider === 'google_script'
              ? 'Delivered_Gmail'
              : mailResult.provider === 'zoho'
                ? 'Delivered_Zoho'
                : mailResult.provider === 'resend'
                  ? 'Delivered_API'
                  : 'Simulated_OK',
          emailSentAt: new Date().toISOString(),
        })
        .where(eq(runOrders.id, ro.id));

      sentCount++;
    }

    if (sentCount > 0) {
      for (const woId of workOrderIds) {
        await db.update(workOrders).set({ status: 'dispatched' }).where(eq(workOrders.id, woId));
      }
    }

    if (sentCount === 0 && failedCount > 0) {
      return NextResponse.json({ error: `Email Dispatch Failed (${activeProvider}): ${lastError}` }, { status: 400 });
    }

    const modeNote =
      activeProvider === 'google_script'
        ? 'via Normal Email / Google Pool'
        : activeProvider === 'zoho'
          ? 'via Zoho Domain Email Pool'
          : '(Simulation Mode — configure Normal Email or Zoho Mail in Admin Settings for live delivery)';

    return NextResponse.json({
      success: true,
      sentCount,
      failedCount,
      provider: activeProvider,
      message: `Successfully approved & dispatched ${sentCount} Release Order emails ${modeNote}.`,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
