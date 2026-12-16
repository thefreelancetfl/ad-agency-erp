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

    // Live Monthly Financial Aggregation from actual Run Orders + Work Orders
    const woDateMap = new Map<number, string>();
    for (const wo of allWos) {
      woDateMap.set(wo.id, wo.targetDate || wo.createdAt || '');
    }

    const monthBucketMap = new Map<string, { month: string; govtBilling: number; paperPayout: number; profit: number }>();
    const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    for (const ro of allRos) {
      const dateStr = woDateMap.get(ro.workOrderId) || ro.createdAt || '';
      const ymMatch = dateStr.match(/^(\d{4})-(\d{2})/);
      const key = ymMatch ? `${ymMatch[1]}-${ymMatch[2]}` : 'Other';
      const label = ymMatch ? `${MONTH_NAMES[Number(ymMatch[2]) - 1] || ymMatch[2]} '${ymMatch[1].slice(2)}` : 'Other';
      const cur = monthBucketMap.get(key) || { month: label, govtBilling: 0, paperPayout: 0, profit: 0 };
      cur.govtBilling += ro.grossAmount || 0;
      cur.paperPayout += ro.netPayable || 0;
      cur.profit += (ro.grossAmount || 0) - (ro.netPayable || 0);
      monthBucketMap.set(key, cur);
    }
    const monthlyData =
      user.role === 'staff'
        ? []
        : Array.from(monthBucketMap.entries())
            .sort((a, b) => a[0].localeCompare(b[0]))
            .slice(-6)
            .map(([, val]) => ({
              month: val.month,
              govtBilling: Math.round(val.govtBilling),
              paperPayout: Math.round(val.paperPayout),
              profit: Math.round(val.profit),
            }));

    // Live Media Share Aggregation across Run Orders
    const paperNameMap = new Map<number, string>();
    for (const p of allPapers) {
      paperNameMap.set(p.id, p.newspaperName);
    }
    const shareCounts = new Map<string, number>();
    let shareTotal = 0;
    for (const ro of allRos) {
      const name = paperNameMap.get(ro.newspaperId) || 'Newspaper';
      const weight = user.role === 'staff' ? 1 : ro.grossAmount || 1;
      shareCounts.set(name, (shareCounts.get(name) || 0) + weight);
      shareTotal += weight;
    }
    const PALETTE = ['#3b82f6', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b'];
    const sortedShares = Array.from(shareCounts.entries()).sort((a, b) => b[1] - a[1]);
    const topFour = sortedShares.slice(0, 4);
    const othersWeight = sortedShares.slice(4).reduce((s, x) => s + x[1], 0);
    const rawPie = othersWeight > 0 ? [...topFour, ['Others', othersWeight] as [string, number]] : topFour;
    const newspaperShareData =
      shareTotal > 0
        ? rawPie.map(([name, w], idx) => ({
            name,
            value: Math.max(1, Math.round((w / shareTotal) * 100)),
            color: PALETTE[idx % PALETTE.length],
          }))
        : [];

    const isStaff = user.role === 'staff';
    const sortedRecentWos = [...allWos]
      .sort((a, b) => b.id - a.id)
      .slice(0, 5)
      .map((wo) => ({
        ...wo,
        govtGrossBudget: isStaff ? null : wo.govtGrossBudget,
      }));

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
      charts: {
        monthlyData,
        newspaperShareData,
      },
      recentWorkOrders: sortedRecentWos,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
