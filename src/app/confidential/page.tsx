'use client';

import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { useToast } from '@/components/ToastProvider';
import { SkeletonTable, SkeletonCards } from '@/components/Skeleton';
import {
  Lock,
  PlusCircle,
  ShieldAlert,
  ShieldCheck,
  Eye,
  Key,
  TrendingUp,
  Receipt,
  Building,
  Check,
} from 'lucide-react';
import { getISTDateAndTime } from '@/lib/timezone';

export default function ConfidentialPage() {
  const { toast } = useToast();
  const [data, setData] = useState<any>(null);
  const [workOrders, setWorkOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    workOrderId: '',
    expenseTitle: 'Govt Department Coordination & Liaison',
    description: '',
    amount: '',
    paymentMode: 'Cash',
    date: getISTDateAndTime().date,
  });

  const [saving, setSaving] = useState(false);

  const fetchData = async () => {
    try {
      const [confRes, woRes] = await Promise.all([
        fetch('/api/confidential').then((r) => r.json()),
        fetch('/api/work-orders').then((r) => r.json()),
      ]);

      if (confRes.error) {
        setError(confRes.error);
      } else {
        setData(confRes);
        setWorkOrders(woRes.workOrders || []);
        if (woRes.workOrders?.length > 0 && !form.workOrderId) {
          setForm((prev) => ({ ...prev, workOrderId: String(woRes.workOrders[0].id) }));
        }
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.workOrderId || !form.amount) {
      toast.warning('Please select a work order and enter the amount.');
      return;
    }

    setSaving(true);
    try {
      const res = await fetch('/api/confidential', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const resData = await res.json();
      if (!res.ok) throw new Error(resData.error);

      toast.success('Encrypted and recorded securely with AES-256.');
      setForm({
        workOrderId: workOrders[0]?.id ? String(workOrders[0].id) : '',
        expenseTitle: 'Govt Department Coordination & Liaison',
        description: '',
        amount: '',
        paymentMode: 'Cash',
        date: getISTDateAndTime().date,
      });
      fetchData();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (error) {
    return (
      <DashboardLayout>
        <div className="neo-glass-card p-8 text-center max-w-sm mx-auto my-16 shadow-2xl">
          <ShieldAlert className="h-10 w-10 text-red-500 mx-auto mb-3" />
          <h2 className="text-sm font-bold text-slate-900">Restricted Access</h2>
          <p className="text-xs text-slate-500 mt-1">{error}</p>
        </div>
      </DashboardLayout>
    );
  }

  // Safe fallback to summary or root properties
  const grossBilling = data?.summary?.totalGovtGross ?? data?.totalGovtBilling ?? 0;
  const paperPayout = data?.summary?.totalNewspaperNet ?? data?.totalNewspaperPayout ?? 0;
  const liaisonExpenses = data?.summary?.totalConfidentialAmount ?? data?.totalConfidentialExpenses ?? 0;
  const realProfit = data?.summary?.realNetProfit ?? data?.realNetProfit ?? 0;
  const marginPct = data?.summary?.profitMarginPct ?? data?.profitMarginPct ?? (grossBilling > 0 ? Math.round((realProfit / grossBilling) * 10000) / 100 : 0);

  return (
    <DashboardLayout>
      <div className="space-y-4 md:space-y-6">
        {/* Header (ref_1, ref_2) */}
        <div className="neo-glass-card p-4 md:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-extrabold text-amber-700 mb-1">
              <span className="badge-3d-amber px-2 py-0.5 rounded-full text-[9px] uppercase tracking-wider flex items-center gap-1">
                <Lock className="h-2.5 w-2.5" />
                Hardware AES-256
              </span>
              <span>Proprietary Single-Tenant Encryption</span>
            </div>
            <h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">
              Confidential Ledger & Net Profit
            </h1>
            <p className="text-xs text-slate-500 font-medium">
              Government department liaison expenses & real agency net profit analytics
            </p>
          </div>
          <span className="badge-3d-purple text-xs font-bold px-3.5 py-1.5 rounded-full self-start sm:self-auto shadow-md">
            MD Restricted
          </span>
        </div>

        {/* 4 Tactile KPI Metric Cards with 3D Badges (ref_4, ref_9, ref_10) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
          {/* 1. Gross Billing */}
          <div className="neo-glass-card p-4 md:p-5 relative overflow-hidden">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Gross Billing</span>
              <div className="h-7 w-7 rounded-xl badge-3d-blue flex items-center justify-center font-bold text-xs">
                ₹
              </div>
            </div>
            <div className="text-xl md:text-2xl font-black text-slate-900 mt-2 tracking-tight">
              ₹{grossBilling.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
            </div>
            <span className="text-[10px] text-slate-400 mt-1 block font-medium">Govt Sanctioned</span>
          </div>

          {/* 2. Paper Payout */}
          <div className="neo-glass-card p-4 md:p-5 relative overflow-hidden">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Paper Payout</span>
              <div className="h-7 w-7 rounded-xl badge-3d-coral flex items-center justify-center font-bold text-xs">
                ↓
              </div>
            </div>
            <div className="text-xl md:text-2xl font-black text-slate-800 mt-2 tracking-tight">
              ₹{paperPayout.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
            </div>
            <span className="text-[10px] text-slate-400 mt-1 block font-medium">Net to Media</span>
          </div>

          {/* 3. Liaison Expenses */}
          <div className="neo-glass-card p-4 md:p-5 relative overflow-hidden border-amber-200/90 bg-gradient-to-br from-amber-50/40 via-white to-amber-100/20">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-extrabold text-amber-800 uppercase tracking-wider flex items-center gap-1">
                <Lock className="h-3 w-3" />
                Liaison Expenses
              </span>
              <div className="h-7 w-7 rounded-xl badge-3d-amber flex items-center justify-center font-bold text-xs">
                AES
              </div>
            </div>
            <div className="text-xl md:text-2xl font-black text-amber-950 mt-2 tracking-tight">
              ₹{liaisonExpenses.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
            </div>
            <span className="text-[10px] text-amber-700 mt-1 block font-semibold">Hardware Encrypted</span>
          </div>

          {/* 4. Real Net Profit */}
          <div className="neo-glass-card p-4 md:p-5 relative overflow-hidden border-emerald-300/90 bg-gradient-to-br from-emerald-50/50 via-white to-teal-50/40">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-extrabold text-emerald-800 uppercase tracking-wider">Real Net Profit</span>
              <div className="h-7 w-7 rounded-xl badge-3d-green flex items-center justify-center font-bold text-xs">
                ✓
              </div>
            </div>
            <div className="text-xl md:text-2xl font-black text-emerald-700 mt-2 tracking-tight">
              ₹{realProfit.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
            </div>
            <span className="text-[10px] font-extrabold text-emerald-700 mt-1 block">
              Net Margin: {marginPct}%
            </span>
          </div>
        </div>

        {/* Record New Confidential Expense Card (ref_6 recessed well styling) */}
        <div className="neo-glass-card p-5 md:p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-sm font-extrabold text-slate-900 tracking-tight">
                Record Encrypted Liaison Expense
              </h2>
              <p className="text-[11px] text-slate-400 font-medium">
                Encrypted with AES-256-GCM before writing to database. Invisible to staff & accountants.
              </p>
            </div>
            <div className="h-8 w-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Key className="h-4 w-4" />
            </div>
          </div>

          <form onSubmit={handleAddExpense} className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Government Work Order *</label>
              <select
                value={form.workOrderId}
                onChange={(e) => setForm({ ...form, workOrderId: e.target.value })}
                className="neo-recessed-well w-full p-2.5 bg-white text-xs font-bold text-blue-700"
              >
                {workOrders.map((wo) => (
                  <option key={wo.id} value={wo.id}>
                    {wo.woNumber} — {wo.departmentName.slice(0, 32)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Expense Title *</label>
              <input
                type="text"
                required
                value={form.expenseTitle}
                onChange={(e) => setForm({ ...form, expenseTitle: e.target.value })}
                className="neo-recessed-well w-full p-2.5 text-xs font-semibold"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Confidential Amount (₹) *</label>
              <input
                type="number"
                required
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                placeholder="e.g. 25000"
                className="neo-recessed-well w-full p-2.5 font-black text-slate-900 text-xs"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-bold text-slate-700 mb-1">Description (Encrypted in DB) *</label>
              <input
                type="text"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Confidential liaison / expedited file clearance remarks..."
                className="neo-recessed-well w-full p-2.5 text-xs font-medium"
              />
            </div>

            <div className="flex items-end">
              <button
                type="submit"
                disabled={saving}
                className="neo-btn-primary w-full py-2.5 rounded-xl text-xs font-extrabold shadow-md cursor-pointer disabled:opacity-50"
              >
                {saving ? 'Encrypting with AES-256...' : 'Save & Hardware Encrypt'}
              </button>
            </div>
          </form>
        </div>

        {/* Encrypted Ledger Table Container (ref_9 crystal glass style) */}
        <div className="neo-glass-card overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between text-xs">
            <div>
              <span className="font-extrabold text-slate-900 block text-sm">
                Decrypted Ledger Audit ({data?.expenses?.length || 0})
              </span>
              <span className="text-[10px] text-slate-400 font-medium">
                Real-time on-the-fly decryption exclusively for MD session
              </span>
            </div>
            <span className="badge-3d-green text-[10px] font-bold px-2.5 py-1 rounded-full shadow-xs">
              AES Decrypted
            </span>
          </div>

          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/70 border-b border-slate-100 text-slate-400 uppercase text-[10px] font-extrabold">
                <tr>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Work Order</th>
                  <th className="px-4 py-3">Title</th>
                  <th className="px-4 py-3">Decrypted Remarks</th>
                  <th className="px-4 py-3 text-right">Encrypted Amount (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="p-4">
                      <SkeletonTable rows={4} cols={5} />
                    </td>
                  </tr>
                ) : data?.expenses?.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-slate-400">No confidential expenses recorded yet.</td>
                  </tr>
                ) : (
                  data?.expenses?.map((ex: any) => (
                    <tr key={ex.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="px-4 py-3 text-slate-600 font-medium">{ex.date}</td>
                      <td className="px-4 py-3 font-extrabold text-blue-600">{ex.woNumber}</td>
                      <td className="px-4 py-3 font-bold text-slate-900">{ex.expenseTitle}</td>
                      <td className="px-4 py-3 text-slate-600 max-w-xs truncate font-medium">{ex.description}</td>
                      <td className="px-4 py-3 font-black text-amber-700 text-right text-sm">
                        ₹{Number(ex.amount).toLocaleString('en-IN')}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile Ledger Cards */}
          <div className="md:hidden p-3 space-y-2.5">
            {loading ? (
              <SkeletonCards count={2} />
            ) : data?.expenses?.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-400">No confidential expenses recorded yet.</div>
            ) : (
              data?.expenses?.map((ex: any) => (
                <div key={ex.id} className="p-3.5 rounded-2xl bg-slate-50/80 border border-slate-200/80 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-blue-600">{ex.woNumber}</span>
                    <span className="font-black text-amber-700 text-sm">₹{Number(ex.amount).toLocaleString('en-IN')}</span>
                  </div>
                  <div className="font-bold text-slate-900">{ex.expenseTitle}</div>
                  {ex.description && <div className="text-[11px] text-slate-600">{ex.description}</div>}
                  <div className="text-[10px] text-slate-400 font-medium">{ex.date} • {ex.paymentMode}</div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
