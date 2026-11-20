import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { runOrders, workOrders, mediaMaster, creatives } from '@/lib/db/schema';
import { eq, inArray } from 'drizzle-orm';
import { getCurrentUser } from '@/lib/auth';
import { sendEmail } from '@/lib/email';

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || (user.role !== 'super_admin' && user.role !== 'operations_manager')) {
      return NextResponse.json({ error: 'अनधिकृत: केवल मैनेजर या एडमिन ही ईमेल अप्रूव करके भेज सकते हैं' }, { status: 403 });
    }

    const { roIds } = await req.json();

    if (!Array.isArray(roIds) || roIds.length === 0) {
      return NextResponse.json({ error: 'कम से कम एक RO चुनना आवश्यक है' }, { status: 400 });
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
      const matchedCreative = woCreatives.find(c => c.language.toLowerCase() === (ro.language || 'hindi').toLowerCase()) || woCreatives[0];

      const htmlBody = `
        <div style="font-family: sans-serif; line-height: 1.6; color: #333; max-width: 650px; margin: auto; border: 1px solid #e2e8f0; border-radius: 8px; padding: 24px;">
          <div style="border-bottom: 2px solid #2563eb; padding-bottom: 12px; margin-bottom: 16px;">
            <h2 style="color: #1e3a8a; margin: 0;">राष्ट्र मीडिया एडवरटाइजिंग एजेंसी</h2>
            <p style="margin: 4px 0 0; color: #64748b; font-size: 13px;">INS Accredited & Government Directorate Empanelled Agency</p>
          </div>

          <p>सेवा में,<br><strong>विज्ञापन प्रबंधक / Booking Department</strong><br>${ro.newspaperName}</p>

          <p>प्रिय महोदय / महोदया,</p>
          <p>कृपया निम्नलिखित विवरण के अनुसार सरकारी विज्ञापन प्रकाशित करने हेतु अधिकृत <strong>रिलीज़ ऑर्डर (RO)</strong> स्वीकार करें:</p>

          <table style="width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 14px;">
            <tr style="background: #f8fafc;"><td style="padding: 8px; border: 1px solid #cbd5e1; font-weight: bold;">रिलीज़ ऑर्डर संख्या:</td><td style="padding: 8px; border: 1px solid #cbd5e1; color: #2563eb; font-weight: bold;">${ro.roNumber}</td></tr>
            <tr><td style="padding: 8px; border: 1px solid #cbd5e1; font-weight: bold;">सरकारी विभाग:</td><td style="padding: 8px; border: 1px solid #cbd5e1;">${ro.departmentName}</td></tr>
            <tr style="background: #f8fafc;"><td style="padding: 8px; border: 1px solid #cbd5e1; font-weight: bold;">विज्ञापन विषय:</td><td style="padding: 8px; border: 1px solid #cbd5e1;">${ro.subject}</td></tr>
            <tr><td style="padding: 8px; border: 1px solid #cbd5e1; font-weight: bold;">प्रकाशन तिथि (Date):</td><td style="padding: 8px; border: 1px solid #cbd5e1; color: #dc2626; font-weight: bold;">${ro.targetDate} (अनिवार्य)</td></tr>
            <tr style="background: #f8fafc;"><td style="padding: 8px; border: 1px solid #cbd5e1; font-weight: bold;">विज्ञापन का आकार:</td><td style="padding: 8px; border: 1px solid #cbd5e1;">${ro.widthCm} सेमी (चौड़ाई) × ${ro.heightCm} सेमी (ऊंचाई) = <strong>${ro.totalSizeSqCm} वर्ग सेमी</strong></td></tr>
            <tr><td style="padding: 8px; border: 1px solid #cbd5e1; font-weight: bold;">स्थान व रंग:</td><td style="padding: 8px; border: 1px solid #cbd5e1;">${ro.position} | ${ro.printType}</td></tr>
            <tr style="background: #f8fafc;"><td style="padding: 8px; border: 1px solid #cbd5e1; font-weight: bold;">क्रिएटिव फ़ाइल:</td><td style="padding: 8px; border: 1px solid #cbd5e1;">${matchedCreative ? `${matchedCreative.fileName} (${matchedCreative.language})` : 'हिंदी क्रिएटिव संलग्न'}</td></tr>
          </table>

          <div style="background: #eff6ff; border-left: 4px solid #2563eb; padding: 12px; margin: 16px 0; font-size: 13px;">
            <strong>महत्वपूर्ण निर्देश:</strong><br>
            1. विज्ञापन निर्धारित तिथि को ही प्रकाशित करें। किसी भी परिवर्तन से पहले लिखित स्वीकृति लें।<br>
            2. प्रकाशन के तुरंत बाद अखबार की 2 मूल प्रतियां (Tear Sheets) और बिल हमारे कार्यालय में प्रेषित करें।
          </div>

          <p style="margin-top: 24px; font-size: 13px; color: #475569;">
            सादर धन्यवाद,<br>
            <strong>डिस्पैच एवं मीडिया ऑपरेशंस टीम</strong><br>
            राष्ट्र मीडिया एजेंसी, भोपाल | फोन: +91 755 2468000
          </p>
        </div>
      `;

      await sendEmail({
        to: ro.bookingEmail,
        cc: ro.ccEmails || undefined,
        subject: `[रिलीज़ ऑर्डर] ${ro.roNumber} - ${ro.departmentName} (प्रकाशन तिथि: ${ro.targetDate})`,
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
      message: `${sentCount} अखबारों को उनके व्यक्तिगत RO और क्रिएटिव के साथ ईमेल सफलतापूर्वक भेजे गए`,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
