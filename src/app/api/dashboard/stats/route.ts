export const runtime = 'edge';

import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { workOrders, runOrders, mediaMaster, proofAndBilling, confidentialLedger } from '@/lib/db/schema';
import { getCurrentUser } from '@/lib/auth';
import { decryptText } from '@/lib/encryption';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const allWos = await db.select().from(workOrders);
    const allRos = await db.select().from(runOrders);
    const allPapers = await db.select().from(mediaMaster);
    const allBilling = await db.select().from(proofAndBilling);

    // Call stats
    const pendingCalls = allRos.filter(r => r.callConfirmationStatus === 'Pending').length;
    const confirmedCalls = allRos.filter(r => r.callConfirmationStatus === 'Confirmed').length;

    // Email dispatch stats
    const queuedEmails = allRos.filter(r => r.emailStatus === 'Draft').length;
    const sentEmails = allRos.filter(r => r.emailStatus === 'Sent').length;

    // Proof stats
    const pendingTearSheets = allBilling.filter(b => !b.tearSheetUrl).length;
    const objectionsCount = allBilling.filter(b => b.objectionStatus === 'Raised').length;

    // Financial calculations
    const totalGovtGross = allRos.reduce((acc, r) => acc + r.grossAmount, 0);
    const totalNewspaperNet = allRos.reduce((acc, r) => acc + r.netPayable, 0);
    const grossAgencyMargin = totalGovtGross - totalNewspaperNet;

    let totalConfidential = 0;
    if (user.role === 'super_admin') {
      const allConfidential = await db.select().from(confidentialLedger);
      for (const c of allConfidential) {
        totalConfidential += Number(await decryptText(c.amountEncrypted)) || 0;
      }
    }
    const realNetProfit = grossAgencyMargin - totalConfidential;

    // Role-specific stats payload
    return NextResponse.json({
      role: user.role,
      counts: {
        totalWorkOrders: allWos.length,
        totalRos: allRos.length,
        totalNewspapers: allPapers.length,
        pendingCalls,
        confirmedCalls,
        queuedEmails,
        sentEmails,
        pendingTearSheets,
        objectionsCount,
      },
      financials: user.role === 'super_admin' ? {
        totalGovtGross,
        totalNewspaperNet,
        grossAgencyMargin,
        totalConfidential,
        realNetProfit,
        profitMarginPct: totalGovtGross > 0 ? Math.round((realNetProfit / totalGovtGross) * 10000) / 100 : 0,
      } : user.role === 'accountant' ? {
        totalGovtGross,
        totalNewspaperNet,
        grossAgencyMargin,
      } : null,
      recentWorkOrders: allWos.slice(0, 5),
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
