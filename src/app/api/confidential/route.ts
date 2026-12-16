export const runtime = 'edge';

import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { confidentialLedger, workOrders, runOrders, agencySettings } from '@/lib/db/schema';
import { eq, desc } from 'drizzle-orm';
import { getCurrentUser } from '@/lib/auth';
import { getISTDateAndTime } from '@/lib/timezone';
import { encryptText, decryptText } from '@/lib/encryption';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'super_admin') {
      return NextResponse.json({ error: 'Unauthorized: Confidential module is restricted to Super Admin.' }, { status: 403 });
    }

    // Check if confidential expenses is enabled in agency settings
    const settings = await db.select().from(agencySettings).limit(1);
    const isEnabled = settings[0]?.enableConfidentialExpenses !== 0;
    if (!isEnabled) {
      return NextResponse.json({ error: 'Confidential Expenses module is currently disabled in Settings.' }, { status: 403 });
    }

    const list = await db.select({
      id: confidentialLedger.id,
      workOrderId: confidentialLedger.workOrderId,
      expenseTitle: confidentialLedger.expenseTitle,
      descriptionEncrypted: confidentialLedger.descriptionEncrypted,
      amountEncrypted: confidentialLedger.amountEncrypted,
      paymentMode: confidentialLedger.paymentMode,
      date: confidentialLedger.date,
      createdAt: confidentialLedger.createdAt,
      woNumber: workOrders.woNumber,
      departmentName: workOrders.departmentName,
      subject: workOrders.subject,
    })
      .from(confidentialLedger)
      .leftJoin(workOrders, eq(confidentialLedger.workOrderId, workOrders.id))
      .orderBy(desc(confidentialLedger.id));

    let totalConfidentialAmount = 0;

    const decryptedList = await Promise.all(
      list.map(async (item) => {
        const decAmount = Number(await decryptText(item.amountEncrypted)) || 0;
        totalConfidentialAmount += decAmount;

        return {
          id: item.id,
          workOrderId: item.workOrderId,
          woNumber: item.woNumber,
          departmentName: item.departmentName,
          subject: item.subject,
          expenseTitle: item.expenseTitle,
          description: await decryptText(item.descriptionEncrypted),
          amount: decAmount,
          paymentMode: item.paymentMode,
          date: item.date,
          createdAt: item.createdAt,
        };
      })
    );

    // Real financial totals
    const allRos = await db.select().from(runOrders);
    const totalGovtGross = allRos.reduce((acc, r) => acc + r.grossAmount, 0);
    const totalNewspaperNet = allRos.reduce((acc, r) => acc + r.netPayable, 0);
    const grossAgencyMargin = totalGovtGross - totalNewspaperNet;
    const realNetProfit = grossAgencyMargin - totalConfidentialAmount;

    return NextResponse.json({
      isEnabled,
      expenses: decryptedList,
      summary: {
        totalGovtGross,
        totalNewspaperNet,
        grossAgencyMargin,
        totalConfidentialAmount,
        realNetProfit,
        profitMarginPct: totalGovtGross > 0 ? Math.round((realNetProfit / totalGovtGross) * 10000) / 100 : 0,
      },
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'super_admin') {
      return NextResponse.json({ error: 'Unauthorized: Only Super Admin can record confidential expenses.' }, { status: 403 });
    }
    const settings = await db.select().from(agencySettings).limit(1);
    if (settings[0]?.enableConfidentialExpenses === 0) {
      return NextResponse.json({ error: 'Confidential Expenses module is currently disabled in Settings.' }, { status: 403 });
    }

    const { workOrderId, expenseTitle, description, amount, paymentMode, date } = await req.json();

    if (!workOrderId || !amount) {
      return NextResponse.json({ error: 'Work order and amount are required.' }, { status: 400 });
    }

    const encryptedDesc = await encryptText(description || '');
    const encryptedAmount = await encryptText(String(amount));

    const res = await db.insert(confidentialLedger).values({
      workOrderId: Number(workOrderId),
      expenseTitle: expenseTitle || 'Department Coordination & Liaison Expense',
      descriptionEncrypted: encryptedDesc,
      amountEncrypted: encryptedAmount,
      paymentMode: paymentMode || 'Cash',
      date: date || getISTDateAndTime().date,
      createdAt: new Date().toISOString(),
    }).returning({ id: confidentialLedger.id });

    return NextResponse.json({
      success: true,
      id: res[0].id,
      message: 'Confidential expense saved with hardware AES-256 encryption.',
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
