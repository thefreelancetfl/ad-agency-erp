export const runtime = 'edge';

import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { runOrders, workOrders, mediaMaster, creatives } from '@/lib/db/schema';
import { eq, inArray } from 'drizzle-orm';
import { getCurrentUser } from '@/lib/auth';
import { sendEmail } from '@/lib/email';

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || (user.role !== 'super_admin' && user.role !== 'operations_manager' && user.role !== 'staff')) {
      return NextResponse.json({ error: 'Unauthorized: Only MD, Branch Managers and Media Managers can approve and dispatch RO emails.' }, { status: 403 });
    }

    const { roIds } = await req.json();

    if (!Array.isArray(roIds) || roIds.length === 0) {
      return NextResponse.json({ error: 'Select at least one RO to dispatch.' }, { status: 400 });
    }

    const targetRos = await db.select({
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
    const workOrderIds = new Set<number>();

    for (const ro of targetRos) {
      if (!ro.bookingEmail) continue;
      if (ro.workOrderId) workOrderIds.add(ro.workOrderId);

      // Find matching creative by newspaper language
      const woCreatives = await db.select().from(creatives).where(eq(creatives.workOrderId, ro.workOrderId || 0));
      const hasCreative = woCreatives.length > 0;
      const matchedCreative = hasCreative
        ? woCreatives.find((c) => (c.language || '').toLowerCase() === (ro.language || 'hindi').toLowerCase()) || woCreatives[0]
        : null;

      const creativeHtmlRow = hasCreative && matchedCreative
        ? `<tr style="background: #f0fdf4;"><td style="padding: 10px; border: 1px solid #bbf7d0; font-weight: bold; color: #166534;">Creative Artwork:</td><td style="padding: 10px; border: 1px solid #bbf7d0; color: #15803d; font-weight: bold;">✓ ${matchedCreative.fileName} (${matchedCreative.language} Creative Attached)</td></tr>`
        : `<tr style="background: #fffbeb;"><td style="padding: 10px; border: 1px solid #fde68a; font-weight: bold; color: #b45309;">Creative Artwork:</td><td style="padding: 10px; border: 1px solid #fde68a; color: #b45309; font-weight: bold;">⚠️ Creative Artwork Awaited / Late Creative Mode — Will send creative artwork separately by 6:00 PM (Kindly block & reserve approved space).</td></tr>`;

      const htmlBody = `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1e293b; max-width: 650px; margin: auto; border: 1px solid #e2e8f0; border-radius: 12px; padding: 24px; background: #ffffff;">
          <div style="border-bottom: 2px solid #2563eb; padding-bottom: 12px; margin-bottom: 16px;">
            <h2 style="color: #0f172a; margin: 0; font-size: 20px;">National Media Advertising Agency</h2>
            <p style="margin: 4px 0 0; color: #64748b; font-size: 13px;">INS Accredited & Government Directorate Empanelled Agency</p>
          </div>

          <p>To,<br><strong>The Advertisement Manager / Booking Department</strong><br>${ro.newspaperName}</p>

          <p>Dear Sir / Madam,</p>
          <p>Please find attached the official <strong>Release Order (RO)</strong> for government advertisement publication as per the sanction details below:</p>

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
            National Media Advertising Agency | Phone: +91 755 2468000
          </p>
        </div>
      `;

      await sendEmail({
        to: ro.bookingEmail,
        cc: ro.ccEmails || undefined,
        subject: `[Release Order] ${ro.roNumber} - ${ro.departmentName} (Publication Date: ${ro.targetDate})`,
        html: htmlBody,
      });

      await db.update(runOrders).set({
        emailStatus: 'Sent',
        emailSentAt: new Date().toISOString(),
      }).where(eq(runOrders.id, ro.id));

      sentCount++;
    }

    // Update parent work orders status to 'dispatched'
    for (const woId of workOrderIds) {
      await db.update(workOrders).set({ status: 'dispatched' }).where(eq(workOrders.id, woId));
    }

    return NextResponse.json({
      success: true,
      sentCount,
      message: `Successfully dispatched emails with RO and creatives to ${sentCount} newspapers.`,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
