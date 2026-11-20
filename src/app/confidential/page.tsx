'use client';

import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import {
  Lock,
  PlusCircle,
  ShieldAlert,
} from 'lucide-react';

export default function ConfidentialPage() {
  const [data, setData] = useState<any>(null);
  const [workOrders, setWorkOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    workOrderId: '',
    expenseTitle: 'Coordination & Liaison',
    description: '',
    amount: '',
    paymentMode: 'Cash',
    date: new Date().toISOString().split('T')[0],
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
      alert('Fill all fields');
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

      alert('Encrypted and recorded.');
      setForm({
        workOrderId: workOrders[0]?.id ? String(workOrders[0].id) : '',
        expenseTitle: 'Coordination & Liaison',
        description: '',
        amount: '',
        paymentMode: 'Cash',
        date: new Date().toISOString().split('T')[0],
      });
      fetchData();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (error) {
    return (
      <DashboardLayout>
        <div className="apple-glass rounded-2xl p-6 text-center max-w-sm mx-auto my-12">
          <ShieldAlert className="h-8 w-8 text-red-600 mx-auto mb-2" />
          <h2 className="text-sm font-bold text-slate-900">Restricted Access</h2>
          <p className="text-xs text-slate-500 mt-1">{error}</p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-4">
        {/* Header */}
        <div className="apple-glass rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold text-amber-700 mb-0.5">
              <Lock className="h-3 w-3" />
              AES-256 Encrypted Store
            </div>
            <h1 className="text-lg font-bold text-slate-900 tracking-tight">Secure Ledger & Net Profit</h1>
            <p className="text-xs text-slate-500">Super Admin only. Hardware encrypted liaison expenses.</p>
          </div>
        </div>

        {/* Real Net Profit Balance Sheet */}
        {data?.summary && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
            <div className="apple-glass rounded-2xl p-3">
              <span className="text-[10px] font-bold text-slate-400 uppercase">1. Gross Billing</span>
              <div className="text-base font-bold text-slate-900 mt-0.5">
                ₹{data.summary.totalGovtGross.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
              </div>
            </div>

            <div className="apple-glass rounded-2xl p-3">
              <span className="text-[10px] font-bold text-slate-400 uppercase">2. (-) Paper Payout</span>
              <div className="text-base font-bold text-slate-800 mt-0.5">
                ₹{data.summary.totalNewspaperNet.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
              </div>
            </div>

            <div className="apple-glass rounded-2xl p-3 border-amber-200/60 bg-amber-50/20">
              <span className="text-[10px] font-bold text-amber-800 uppercase">3. (-) Liaison Exp.</span>
              <div className="text-base font-bold text-amber-900 mt-0.5">
                ₹{data.summary.totalConfidentialAmount.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
              </div>
            </div>

            <div className="apple-glass rounded-2xl p-3 border-emerald-300/60 bg-emerald-50/20">
              <span className="text-[10px] font-bold text-emerald-800 uppercase">= Real Net Profit</span>
              <div className="text-base font-bold text-emerald-700 mt-0.5">
                ₹{data.summary.realNetProfit.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
              </div>
              <div className="text-[9px] font-semibold text-emerald-600 mt-0.5">
                Margin: {data.summary.profitMarginPct}%
              </div>
            </div>
          </div>
        )}

        {/* Add Expense Form */}
        <div className="apple-glass rounded-2xl p-4 space-y-3">
          <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5 border-b border-slate-100 pb-2">
            <PlusCircle className="h-3.5 w-3.5 text-amber-600" />
            Record Encrypted Expense
          </span>

          <form onSubmit={handleAddExpense} className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
            <div>
              <label className="block font-semibold text-slate-600 mb-1">Work Order *</label>
              <select
                required
                value={form.workOrderId}
                onChange={(e) => setForm({ ...form, workOrderId: e.target.value })}
                className="w-full rounded-xl border border-slate-200 p-2 text-xs bg-white"
              >
                <option value="">Select...</option>
                {workOrders.map((wo) => (
                  <option key={wo.id} value={wo.id}>
                    {wo.woNumber}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-600 mb-1">Title *</label>
              <input
                type="text"
                required
                value={form.expenseTitle}
                onChange={(e) => setForm({ ...form, expenseTitle: e.target.value })}
                className="w-full rounded-xl border border-slate-200 p-2 text-xs"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-600 mb-1">Amount (₹) *</label>
              <input
                type="number"
                required
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                placeholder="Amount"
                className="w-full rounded-xl border border-slate-200 p-2 text-xs font-bold"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-600 mb-1">Mode</label>
              <select
                value={form.paymentMode}
                onChange={(e) => setForm({ ...form, paymentMode: e.target.value })}
                className="w-full rounded-xl border border-slate-200 p-2 text-xs bg-white"
              >
                <option value="Cash">Cash</option>
                <option value="Cheque">Self Cheque</option>
                <option value="Online">Online</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-600 mb-1">Date</label>
              <input
                type="date"
                required
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="w-full rounded-xl border border-slate-200 p-2 text-xs"
              />
            </div>

            <div className="flex items-end">
              <button
                type="submit"
                disabled={saving}
                className="w-full py-2 bg-slate-900 text-white font-semibold rounded-xl text-xs"
              >
                {saving ? 'Encrypting...' : 'Save Encrypted'}
              </button>
            </div>
          </form>
        </div>

        {/* Ledger Entries: Desktop Table + Mobile Cards */}
        <div className="apple-glass rounded-2xl overflow-hidden">
          <div className="p-3 border-b border-slate-100">
            <span className="text-xs font-bold text-slate-800">Decrypted Records (Admin View)</span>
          </div>

          {/* Desktop Table View */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/50 text-slate-400 uppercase text-[10px] font-bold">
                <tr>
                  <th className="px-4 py-2.5">Date</th>
                  <th className="px-4 py-2.5">WO Number</th>
                  <th className="px-4 py-2.5">Title</th>
                  <th className="px-4 py-2.5">Mode</th>
                  <th className="px-4 py-2.5 text-right">Amount (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-slate-400">Loading...</td>
                  </tr>
                ) : data?.expenses?.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-slate-400">No expenses recorded.</td>
                  </tr>
                ) : (
                  data?.expenses?.map((exp: any) => (
                    <tr key={exp.id} className="hover:bg-slate-50/50">
                      <td className="px-4 py-2.5 font-medium text-slate-700">{exp.date}</td>
                      <td className="px-4 py-2.5 font-bold text-blue-600">{exp.woNumber}</td>
                      <td className="px-4 py-2.5 font-semibold text-slate-800">{exp.expenseTitle}</td>
                      <td className="px-4 py-2.5 text-slate-600">{exp.paymentMode}</td>
                      <td className="px-4 py-2.5 text-right font-bold text-amber-700">
                        ₹{exp.amount?.toLocaleString('en-IN')}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile Card View (Zero Horizontal Scroll!) */}
          <div className="md:hidden divide-y divide-slate-100">
            {loading ? (
              <div className="p-6 text-center text-slate-400 text-xs">Loading...</div>
            ) : data?.expenses?.length === 0 ? (
              <div className="p-6 text-center text-slate-400 text-xs">No expenses recorded.</div>
            ) : (
              data?.expenses?.map((exp: any) => (
                <div key={exp.id} className="p-3 space-y-1 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-blue-600">{exp.woNumber}</span>
                    <span className="font-bold text-amber-700">₹{exp.amount?.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="font-medium text-slate-800">{exp.expenseTitle}</div>
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span>{exp.date}</span>
                    <span>{exp.paymentMode}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
