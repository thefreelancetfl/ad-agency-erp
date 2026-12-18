'use client';

import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { useToast } from '@/components/ToastProvider';
import { SkeletonTable, SkeletonCards } from '@/components/Skeleton';
import {
  DollarSign,
  Download,
  CheckCircle2,
  Calendar,
  Building,
  Check,
  CreditCard,
  FileText,
  Clock,
  Sparkles,
  ArrowUpRight,
} from 'lucide-react';
import { generatePayslipPdf } from '@/lib/pdfGenerator';
import { getISTDateAndTime } from '@/lib/timezone';

const MONTH_NAMES_FULL = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function getCurrentISTMonthLabel(): string {
  const istDate = getISTDateAndTime().date; // YYYY-MM-DD
  const [y, m] = istDate.split('-').map(Number);
  return `${MONTH_NAMES_FULL[(m || 1) - 1] || 'December'} ${y || 2026}`;
}

function buildRollingMonths(): string[] {
  const istDate = getISTDateAndTime().date;
  const [y, m] = istDate.split('-').map(Number);
  const baseYear = y || 2026;
  const baseMonth = (m || 12) - 1;
  const result: string[] = [];
  for (let offset = -5; offset <= 2; offset++) {
    const d = new Date(baseYear, baseMonth + offset, 1);
    result.push(`${MONTH_NAMES_FULL[d.getMonth()]} ${d.getFullYear()}`);
  }
  return result.reverse();
}

const MONTHS = buildRollingMonths();
const DEFAULT_IST_MONTH = getCurrentISTMonthLabel();

export default function PayrollPage() {
  const { toast } = useToast();
  const [salariesList, setSalariesList] = useState<any[]>([]);
  const [currentUser, setCurrentUser] = useState<any | null>(null);
  const [agencySettings, setAgencySettings] = useState<any | null>(null);
  const [selectedMonth, setSelectedMonth] = useState(DEFAULT_IST_MONTH);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const fetchPayroll = async () => {
    setLoading(true);
    try {
      const [payRes, setRes] = await Promise.all([
        fetch(`/api/payroll?month=${encodeURIComponent(selectedMonth)}`).then((r) => r.json()),
        fetch('/api/settings').then((r) => r.json()),
      ]);

      setSalariesList(payRes.salaries || []);
      if (payRes.currentUser) setCurrentUser(payRes.currentUser);
      if (setRes.settings) setAgencySettings(setRes.settings);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayroll();
  }, [selectedMonth]);

  const handleGeneratePayroll = async () => {
    setGenerating(true);
    setSuccessMsg('');
    try {
      const res = await fetch('/api/payroll', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ month: selectedMonth }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || 'Failed to generate payroll');
      setSuccessMsg(d.message);
      toast.success(d.message || 'Payroll generated!');
      await fetchPayroll();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setGenerating(false);
    }
  };

  const handleMarkPaid = async (s: any) => {
    const ref = prompt('Enter RTGS / NEFT / UTR Transaction Reference:', `RTGS${Date.now().toString().slice(-6)}${s.id}`);
    if (!ref) return;

    try {
      const res = await fetch('/api/payroll', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: s.id,
          transactionRef: ref,
        }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || 'Failed to update salary status');
      setSuccessMsg(`Salary marked as paid for ${s.userName}.`);
      toast.success(`Salary marked as paid for ${s.userName}.`);
      await fetchPayroll();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const handleDownloadPayslip = (s: any) => {
    const doc = generatePayslipPdf({
      agencyName: agencySettings?.agencyName || 'National Media Advertising Agency',
      agencyAddress: agencySettings?.address || 'Plot 42, Press Complex, MP Nagar, Bhopal',
      agencyPhone: agencySettings?.phone || '+91 755 2468000',
      agencyGst: agencySettings?.gstNumber || '23AAAAA0000A1Z5',
      employeeName: s.userName || 'Employee',
      employeeEmail: s.userEmail || '',
      designation: s.designation || 'Executive',
      branch: s.branch || 'Head Office (Bhopal)',
      department: s.department || 'Operations',
      month: s.month || selectedMonth,
      basicSalary: s.basicSalary || 0,
      hra: s.hra || 0,
      conveyance: s.conveyance || 0,
      specialAllowance: s.specialAllowance || 0,
      totalGross: s.totalGross || 0,
      pfDeduction: s.pfDeduction || 0,
      esiDeduction: s.esiDeduction || 0,
      tdsDeduction: s.tdsDeduction || 0,
      leavesDeduction: s.leavesDeduction || 0,
      netPayable: s.netPayable || 0,
      paymentMode: s.paymentMode || 'Bank Transfer / RTGS',
      transactionRef: s.transactionRef || undefined,
      paidDate: s.paidDate || undefined,
    });

    doc.save(`Payslip_${s.userName.replace(/\s+/g, '_')}_${selectedMonth.replace(/\s+/g, '_')}.pdf`);
  };

  const isFinanceOrAdmin = currentUser?.role === 'super_admin' || currentUser?.role === 'accountant';

  const totalGross = salariesList.reduce((acc, s) => acc + (s.totalGross || 0), 0);
  const totalNet = salariesList.reduce((acc, s) => acc + (s.netPayable || 0), 0);
  const totalDeductions = totalGross - totalNet;
  const paidCount = salariesList.filter((s) => s.paymentStatus === 'Paid').length;

  return (
    <DashboardLayout>
      <div className="space-y-4 md:space-y-6">
        {/* Header with macOS Traffic Lights & VisionOS Glass */}
        <div className="neo-glass-card p-4 md:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5 mb-1">
              <span className="macos-dot macos-dot-red" />
              <span className="macos-dot macos-dot-yellow" />
              <span className="macos-dot macos-dot-green" />
              <span className="text-xs font-bold text-emerald-600 ml-1.5 flex items-center gap-1">
                <DollarSign className="h-3.5 w-3.5" />
                <span>Finance & Payroll Engine</span>
              </span>
            </div>
            <h1 className="text-lg md:text-xl font-bold text-slate-900 tracking-tight">
              Employee Salary & Monthly Payroll
            </h1>
            <p className="text-xs text-slate-500">
              Salary structure, statutory deductions (PF/TDS), RTGS disbursement & official payslips
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="neo-recessed-well text-xs font-bold p-2 text-slate-800"
            >
              {MONTHS.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>

            {isFinanceOrAdmin && (
              <button
                onClick={handleGeneratePayroll}
                disabled={generating}
                className="neo-btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold shadow-md disabled:opacity-50 cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>{generating ? 'Processing...' : `Generate ${selectedMonth}`}</span>
              </button>
            )}
          </div>
        </div>

        {successMsg && (
          <div className="rounded-2xl bg-emerald-50/90 p-3.5 text-xs text-emerald-800 flex items-center gap-2 border border-emerald-200 shadow-sm">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span className="font-medium">{successMsg}</span>
          </div>
        )}

        {/* Financial Summary Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="neo-glass-card p-3.5 space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Gross Payroll</span>
            <div className="text-lg sm:text-xl font-black text-slate-900">₹{totalGross.toLocaleString('en-IN')}</div>
            <span className="text-[10px] text-slate-400 block font-medium">{salariesList.length} Team Members</span>
          </div>

          <div className="neo-glass-card p-3.5 space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Statutory Deductions</span>
            <div className="text-lg sm:text-xl font-black text-amber-700">₹{totalDeductions.toLocaleString('en-IN')}</div>
            <span className="text-[10px] text-amber-600 block font-semibold">PF 12% + TDS</span>
          </div>

          <div className="neo-glass-card p-3.5 space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Net Payable In-Hand</span>
            <div className="text-lg sm:text-xl font-black text-emerald-700">₹{totalNet.toLocaleString('en-IN')}</div>
            <span className="text-[10px] text-emerald-600 block font-semibold">Disbursed via Bank</span>
          </div>

          <div className="neo-glass-card p-3.5 space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Disbursement Status</span>
            <div className="text-lg sm:text-xl font-black text-blue-700">{paidCount} / {salariesList.length} Paid</div>
            <span className="text-[10px] text-blue-600 block font-semibold">
              {salariesList.length - paidCount > 0 ? `${salariesList.length - paidCount} Pending` : '100% Cleared'}
            </span>
          </div>
        </div>

        {/* Detailed Payroll Table */}
        <div className="neo-glass-card p-4 md:p-5 space-y-3">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h2 className="text-sm font-bold text-slate-900 tracking-tight">
                Monthly Salary Register — {selectedMonth}
              </h2>
              <p className="text-[11px] text-slate-400">Official agency payroll ledger & bank transfer authorizations</p>
            </div>
          </div>

          {/* Desktop Table View */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/70 border-b border-slate-100 text-slate-400 uppercase text-[10px] font-bold">
                <tr>
                  <th className="px-3 py-2.5">Employee</th>
                  <th className="px-3 py-2.5">Basic (₹)</th>
                  <th className="px-3 py-2.5">HRA & Allow (₹)</th>
                  <th className="px-3 py-2.5">Gross (₹)</th>
                  <th className="px-3 py-2.5">Deductions (₹)</th>
                  <th className="px-3 py-2.5">Net Payable (₹)</th>
                  <th className="px-3 py-2.5">Status</th>
                  <th className="px-3 py-2.5 text-right">Payslip</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={8} className="p-4">
                      <SkeletonTable rows={4} cols={8} />
                    </td>
                  </tr>
                ) : salariesList.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-slate-400 text-xs">
                      No payroll generated yet for {selectedMonth}. Click &ldquo;Generate {selectedMonth}&rdquo; above to compute salaries.
                    </td>
                  </tr>
                ) : (
                  salariesList.map((s) => {
                    const totalDed = (s.pfDeduction || 0) + (s.tdsDeduction || 0) + (s.leavesDeduction || 0);
                    return (
                      <tr key={s.id} className="hover:bg-slate-50/60 transition-colors">
                        <td className="px-3 py-2.5">
                          <div className="font-bold text-slate-900">{s.userName}</div>
                          <div className="text-[10px] text-slate-400">{s.designation} • {s.branch}</div>
                        </td>
                        <td className="px-3 py-2.5 font-medium text-slate-700">₹{s.basicSalary?.toLocaleString('en-IN')}</td>
                        <td className="px-3 py-2.5 font-medium text-slate-700">₹{(s.hra + s.conveyance + s.specialAllowance)?.toLocaleString('en-IN')}</td>
                        <td className="px-3 py-2.5 font-bold text-slate-900">₹{s.totalGross?.toLocaleString('en-IN')}</td>
                        <td className="px-3 py-2.5 font-semibold text-amber-700">
                          -₹{totalDed.toLocaleString('en-IN')}
                          <span className="text-[9.5px] text-slate-400 block font-normal">PF: ₹{s.pfDeduction} | TDS: ₹{s.tdsDeduction}</span>
                        </td>
                        <td className="px-3 py-2.5 font-black text-emerald-700 text-xs">
                          ₹{s.netPayable?.toLocaleString('en-IN')}
                        </td>
                        <td className="px-3 py-2.5">
                          {s.paymentStatus === 'Paid' ? (
                            <div>
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                ● Paid
                              </span>
                              {s.transactionRef && (
                                <span className="text-[9.5px] text-slate-400 font-mono block mt-0.5">{s.transactionRef}</span>
                              )}
                            </div>
                          ) : (
                            <button
                              onClick={() => handleMarkPaid(s)}
                              className="px-2.5 py-1 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-[10px] border border-blue-200 transition cursor-pointer"
                            >
                              Mark Paid (RTGS) →
                            </button>
                          )}
                        </td>
                        <td className="px-3 py-2.5 text-right">
                          <button
                            onClick={() => handleDownloadPayslip(s)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-[11px] font-bold transition cursor-pointer"
                            title="Download PDF Payslip"
                          >
                            <Download className="h-3 w-3" />
                            <span>PDF</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile View */}
          <div className="md:hidden space-y-2.5">
            {loading ? (
              <SkeletonCards count={2} />
            ) : salariesList.map((s) => (
              <div key={s.id} className="neo-glass-card p-3.5 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-extrabold text-slate-900 block">{s.userName}</span>
                    <span className="text-[10px] text-slate-400">{s.designation}</span>
                  </div>
                  <span className="text-sm font-black text-emerald-700">₹{s.netPayable?.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex items-center justify-between text-[11px] pt-2 border-t border-slate-100 gap-2 flex-wrap">
                  <span className="text-slate-500">Gross: ₹{s.totalGross?.toLocaleString('en-IN')}</span>
                  <div className="flex items-center gap-2">
                    {s.paymentStatus !== 'Paid' && (currentUser?.role === 'super_admin' || currentUser?.role === 'accountant') && (
                      <button
                        type="button"
                        onClick={() => handleMarkPaid(s)}
                        className="px-2.5 py-1 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-[10px] border border-blue-200 cursor-pointer"
                      >
                        Mark Paid (RTGS)
                      </button>
                    )}
                    {s.paymentStatus === 'Paid' && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        Paid
                      </span>
                    )}
                    <button
                      onClick={() => handleDownloadPayslip(s)}
                      className="text-blue-600 font-bold inline-flex items-center gap-1 hover:underline cursor-pointer"
                    >
                      <Download className="h-3 w-3" />
                      <span>Payslip PDF</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
