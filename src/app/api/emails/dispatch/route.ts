export const runtime = 'edge';

import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { runOrders, workOrders, mediaMaster, creatives, agencySettings } from '@/lib/db/schema';
import { eq, inArray } from 'drizzle-orm';
import { getCurrentUser } from '@/lib/auth';
import { sendEmail } from '@/lib/email';

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || (user.role !== 'super_admin' && user.role !== 'operations_manager' && user.role !== 'staff')) {
      return NextResponse.json(
        { error: 'Unauthorized: Only MD, Branch Managers and Media Managers can approve and dispatch RO emails.' },
        { status: 403 }
      );
    }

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

    const targetRos = await db
      .select({
        id: runOrders.id,
        roNumber: runOrders.roNumber,
        workOrderId: runOrders.workOrderId,
        position: runOrders.position,
        printType: runOrders.printType,
        newspaperName: mediaMaster.newspaperName,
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

    let sentCount = 0;
    let failedCount = 0;
    let lastError = '';
    let activeProvider = 'mock-simulator';
    const workOrderIds = new Set<number>();

    for (const ro of targetRos) {
      if (!ro.bookingEmail) continue;
      if (ro.workOrderId) workOrderIds.add(ro.workOrderId);

      // Find matching creative by newspaper language
      const woCreatives = await db
        .select()
        .from(creatives)
        .where(eq(creatives.workOrderId, ro.workOrderId || 0));
      const hasCreative = woCreatives.length > 0;
      const matchedCreative = hasCreative
        ? woCreatives.find((c) => (c.language || '').toLowerCase() === (ro.language || 'hindi').toLowerCase()) ||
          woCreatives[0]
        : null;

      const creativeHtmlRow =
        hasCreative && matchedCreative
          ? `<tr style="background: #f0fdf4;"><td style="padding: 10px; border: 1px solid #bbf7d0; font-weight: bold; color: #166534;">Creative Artwork:</td><td style="padding: 10px; border: 1px solid #bbf7d0; color: #15803d; font-weight: bold;">✓ ${matchedCreative.fileName} (${matchedCreative.language} Creative Attached)</td></tr>`
          : `<tr style="background: #fffbeb;"><td style="padding: 10px; border: 1px solid #fde68a; font-weight: bold; color: #b45309;">Creative Artwork:</td><td style="padding: 10px; border: 1px solid #fde68a; color: #b45309; font-weight: bold;">⚠️ Creative Artwork Awaited / Late Creative Mode — Will send creative artwork later (Kindly block & reserve approved space).</td></tr>`;

      const htmlBody = `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1e293b; max-width: 650px; margin: auto; border: 1px solid #e2e8f0; border-radius: 12px; padding: 24px; background: #ffffff;">
          <div style="border-bottom: 2px solid #2563eb; padding-bottom: 12px; margin-bottom: 16px;">
            <h2 style="color: #0f172a; margin: 0; font-size: 20px;">${agencyName}</h2>
            <p style="margin: 4px 0 0; color: #64748b; font-size: 13px;">${agencyTagline}</p>
          </div>

          <p>To,<br><strong>The Advertisement Manager / Booking Department</strong><br>${ro.newspaperName}</p>

          <p>Dear Sir / Madam,</p>
          <p>Please find below the official <strong>Release Order (RO)</strong> for government advertisement publication as per the sanction details:</p>

          <table style="width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 13px;">
            <tr style="background: #f8fafc;"><td style="padding: 10px; border: 1px solid #cbd5e1; font-weight: bold;">RO Number:</td><td style="padding: 10px; border: 1px solid #cbd5e1; color: #2563eb; font-weight: bold;">${ro.roNumber}</td></tr>
            <tr><td style="padding: 10px; border: 1px solid #cbd5e1; font-weight: bold;">Government Department:</td><td style="padding: 10px; border: 1px solid #cbd5e1;">${ro.departmentName}</td></tr>
            <tr style="background: #f8fafc;"><td style="padding: 10px; border: 1px solid #cbd5e1; font-weight: bold;">Campaign Subject:</td><td style="padding: 10px; border: 1px solid #cbd5e1;">${ro.subject}</td></tr>
            <tr><td style="padding: 10px; border: 1px solid #cbd5e1; font-weight: bold;">Mandatory Publication Date:</td><td style="padding: 10px; border: 1px solid #cbd5e1; color: #dc2626; font-weight: bold;">${ro.targetDate} (Strict)</td></tr>
            <tr style="background: #f8fafc;"><td style="padding: 10px; border: 1px solid #cbd5e1; font-weight: bold;">Size:</td><td style="padding: 10px; border: 1px solid #cbd5e1;">${ro.widthCm || 16} cm (W) × ${ro.heightCm || 25} cm (H) = <strong>${ro.totalSizeSqCm} sq cm</strong></td></tr>
            <tr><td style="padding: 10px; border: 1px solid #cbd5e1; font-weight: bold;">Position & Print:</td><td style="padding: 10px; border: 1px solid #cbd5e1;">${ro.position} | ${ro.printType}</td></tr>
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
            ${agencyName} | Phone: ${agencyPhone} | Email: ${agencyEmail}
          </p>
        </div>
      `;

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
