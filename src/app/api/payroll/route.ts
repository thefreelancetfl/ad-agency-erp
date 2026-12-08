export const runtime = 'edge';

import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { salaries, users } from '@/lib/db/schema';
import { eq, desc } from 'drizzle-orm';
import { getCurrentUser } from '@/lib/auth';

export async function GET(req: Request) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const month = searchParams.get('month') || 'November 2026';

    const list = await db
      .select({
        id: salaries.id,
        userId: salaries.userId,
        userName: users.name,
        userEmail: users.email,
        designation: users.designation,
        branch: users.branch,
        department: users.department,
        month: salaries.month,
        basicSalary: salaries.basicSalary,
        hra: salaries.hra,
        conveyance: salaries.conveyance,
        specialAllowance: salaries.specialAllowance,
        totalGross: salaries.totalGross,
        pfDeduction: salaries.pfDeduction,
        esiDeduction: salaries.esiDeduction,
        tdsDeduction: salaries.tdsDeduction,
        leavesDeduction: salaries.leavesDeduction,
        netPayable: salaries.netPayable,
        paymentStatus: salaries.paymentStatus,
        paidDate: salaries.paidDate,
        paymentMode: salaries.paymentMode,
        transactionRef: salaries.transactionRef,
        createdAt: salaries.createdAt,
      })
      .from(salaries)
      .leftJoin(users, eq(salaries.userId, users.id))
      .where(eq(salaries.month, month))
      .orderBy(desc(salaries.id));

    if (currentUser.role !== 'super_admin' && currentUser.role !== 'accountant') {
      const selfList = list.filter((s) => s.userId === currentUser.id);
      return NextResponse.json({ salaries: selfList, currentUser, isSelfOnly: true });
    }

    return NextResponse.json({ salaries: list, currentUser });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser || (currentUser.role !== 'super_admin' && currentUser.role !== 'accountant')) {
      return NextResponse.json({ error: 'Unauthorized: Only Super Admin/MD and Accountant can process payroll.' }, { status: 403 });
    }

    const body = await req.json();
    const month = body.month || 'December 2026';

    // Get all active users
    const activeUsers = await db.select().from(users).where(eq(users.isActive, 1));
    let count = 0;

    for (const u of activeUsers) {
      // Check if already generated for this month
      const existing = await db
        .select()
        .from(salaries)
        .where(eq(salaries.userId, u.id));
      
      const alreadyForMonth = existing.find((s) => s.month === month);
      if (!alreadyForMonth) {
        const gross = Number(u.salary) || 35000.0;
        const basic = Math.round(gross * 0.5);
        const hra = Math.round(gross * 0.3);
        const conv = Math.round(gross * 0.1);
        const spec = gross - (basic + hra + conv);
        const pf = Math.round(basic * 0.12);
        const tds = gross > 50000 ? Math.round(gross * 0.05) : 0;
        const net = gross - (pf + tds);

        await db.insert(salaries).values({
          userId: u.id,
          month,
          basicSalary: basic,
          hra,
          conveyance: conv,
          specialAllowance: spec,
          totalGross: gross,
          pfDeduction: pf,
          esiDeduction: 0,
          tdsDeduction: tds,
          leavesDeduction: 0,
          netPayable: net,
          paymentStatus: 'Pending',
          paymentMode: 'Bank Transfer / RTGS',
          createdAt: new Date().toISOString(),
        });
        count++;
      }
    }

    return NextResponse.json({
      success: true,
      message: `Payroll for ${month} generated for ${count} team members.`,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser || (currentUser.role !== 'super_admin' && currentUser.role !== 'accountant')) {
      return NextResponse.json({ error: 'Unauthorized: Only Super Admin/MD and Accountant can disburse salaries.' }, { status: 403 });
    }

    const body = await req.json();
    if (!body.id) {
      return NextResponse.json({ error: 'Salary record ID is required.' }, { status: 400 });
    }

    await db.update(salaries).set({
      paymentStatus: 'Paid',
      paidDate: body.paidDate || new Date().toISOString().split('T')[0],
      paymentMode: body.paymentMode || 'Bank Transfer / RTGS',
      transactionRef: body.transactionRef || `RTGS${Math.floor(100000000 + Math.random() * 900000000)}`,
    }).where(eq(salaries.id, Number(body.id)));

    return NextResponse.json({
      success: true,
      message: 'Salary marked as disbursed and paid.',
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
