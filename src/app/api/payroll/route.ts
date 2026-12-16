export const runtime = 'edge';

import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { attendance, leaves, salaries, users } from '@/lib/db/schema';
import { eq, desc, like, and } from 'drizzle-orm';
import { getCurrentUser } from '@/lib/auth';
import { getISTDateAndTime, parseMonthRange } from '@/lib/timezone';
import { requireModuleEnabled } from '@/lib/module-guard';

export async function GET(req: Request) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const disabled = await requireModuleEnabled('enableHrPayroll', 'HR Payroll');
    if (disabled) return disabled;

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
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to load payroll';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser || (currentUser.role !== 'super_admin' && currentUser.role !== 'accountant')) {
      return NextResponse.json({ error: 'Unauthorized: Only MD and Accountant can process payroll.' }, { status: 403 });
    }
    const disabled = await requireModuleEnabled('enableHrPayroll', 'HR Payroll');
    if (disabled) return disabled;

    const body = await req.json();
    const month = typeof body.month === 'string' && body.month.trim() ? body.month.trim() : 'December 2026';
    const { prefix, daysInMonth } = parseMonthRange(month);

    const [activeUsers, monthAttendance, monthApprovedLeaves, existingSalariesForMonth] = await Promise.all([
      db.select().from(users).where(eq(users.isActive, 1)),
      db.select().from(attendance).where(like(attendance.date, `${prefix}%`)),
      db.select().from(leaves).where(and(eq(leaves.status, 'Approved'), like(leaves.startDate, `${prefix}%`))),
      db.select({ userId: salaries.userId }).from(salaries).where(eq(salaries.month, month)),
    ]);

    const existingUserIds = new Set(existingSalariesForMonth.map((s) => s.userId));
    let count = 0;

    for (const u of activeUsers) {
      const alreadyForMonth = existingUserIds.has(u.id);

      if (!alreadyForMonth) {
        const gross = Number(u.salary) || 35000.0;
        const basic = Math.round(gross * 0.5);
        const hra = Math.round(gross * 0.3);
        const conv = Math.round(gross * 0.1);
        const spec = gross - (basic + hra + conv);
        const pf = Math.round(basic * 0.12);
        const tds = gross > 50000 ? Math.round(gross * 0.05) : 0;

        // Calculate dynamic deductions from real attendance + approved unpaid excess leaves
        const userAtt = monthAttendance.filter((a) => a.userId === u.id);
        const rejectedDays = userAtt.filter((a) => a.status === 'Rejected' || a.status === 'Absent').length;
        const halfDays = userAtt.filter((a) => a.status === 'Half_Day').length * 0.5;
        const lateMarks = userAtt.filter((a) => a.status === 'Late').length;
        const lateHalfDays = Math.floor(lateMarks / 3) * 0.5; // Every 3rd late mark = 0.5 day penalty

        const totalApprovedLeaveDays = monthApprovedLeaves
          .filter((l) => l.userId === u.id)
          .reduce((acc, l) => acc + (Number(l.daysCount) || 0), 0);
        const monthlyPaidQuota = 2; // 2 paid leaves allowed per month
        const excessUnpaidLeaves = Math.max(0, totalApprovedLeaveDays - monthlyPaidQuota);

        const totalDeductibleDays = rejectedDays + halfDays + lateHalfDays + excessUnpaidLeaves;
        const perDaySalary = gross / Math.max(1, daysInMonth);
        const leavesDeduction = Math.round(totalDeductibleDays * perDaySalary);

        const net = Math.max(0, gross - (pf + tds + leavesDeduction));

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
          leavesDeduction,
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
      message: `Payroll for ${month} generated for ${count} team members (with attendance & leave adjustments).`,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to generate payroll';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser || (currentUser.role !== 'super_admin' && currentUser.role !== 'accountant')) {
      return NextResponse.json({ error: 'Unauthorized: Only MD and Accountant can disburse salaries.' }, { status: 403 });
    }
    const disabled = await requireModuleEnabled('enableHrPayroll', 'HR Payroll');
    if (disabled) return disabled;

    const body = await req.json();
    const salaryId = Number(body.id);
    if (!Number.isFinite(salaryId) || salaryId <= 0) {
      return NextResponse.json({ error: 'Valid salary record ID is required.' }, { status: 400 });
    }

    await db
      .update(salaries)
      .set({
        paymentStatus: 'Paid',
        paidDate: typeof body.paidDate === 'string' && body.paidDate ? body.paidDate : getISTDateAndTime().date,
        paymentMode: typeof body.paymentMode === 'string' && body.paymentMode ? body.paymentMode : 'Bank Transfer / RTGS',
        transactionRef:
          typeof body.transactionRef === 'string' && body.transactionRef.trim()
            ? body.transactionRef.trim()
            : `RTGS${Date.now().toString().slice(-6)}${salaryId}`,
      })
      .where(eq(salaries.id, salaryId));

    return NextResponse.json({ success: true, message: 'Salary marked as disbursed.' });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to disburse salary';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
