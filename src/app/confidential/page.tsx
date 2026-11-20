'use client';

import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import {
  Lock,
  PlusCircle,
  ShieldAlert,
  ShieldCheck,
  Eye,
  Key,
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
        <div className="apple-glass rounded-3xl p-8 text-center max-w-sm mx-auto my-16 shadow-2xl">
          <ShieldAlert className="h-10 w-10 text-red-500 mx-auto mb-3" />
          <h2 className="text-sm font-bold text-slate-900">Restricted Access</h2>
          <p className="text-xs text-slate-500 mt-1">{error}</p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-4 md:space-y-6">
        {/* Header */}
        <div className="apple-glass rounded-2xl p-4 md:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold text-amber-600 mb-0.5">
              <Lock className="h-3.5 w-3.5" />
              <span>AES-256-GCM Hardware Encrypted</span>
            </div>
            <h1 className="text-lg md:text-xl font-bold text-slate-900 tracking-tight">Confidential Ledger & Profit</h1>
            <p className="text-xs text-slate-500">Government department liaison expenses & true agency net profit</p>
          </div>
          <span className="text-xs font-bold px-3 py-1 bg-amber-50 text-amber-800 rounded-full border border-amber-200 shadow-xs self-start sm:self-auto">
            Super Admin Only
          </span>
        </div>

        {/* Real Net Profit KPI Cards with Apple Depth */}
        {data && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="apple-depth-card p-4">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Gross Billing</span>
              <div className="text-lg md:text-xl font-black text-slate-900 mt-1 tracking-tight">
                ₹{data.totalGovtBilling?.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
              </div>
              <span className="text-[10px] text-slate-400 mt-1 block">Govt Sanctioned</span>
            </div>

            <div className="apple-depth-card p-4">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Paper Payout</span>
              <div className="text-lg md:text-xl font-black text-slate-800 mt-1 tracking-tight">
                ₹{data.totalNewspaperPayout?.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
              </div>
              <span className="text-[10px] text-slate-400 mt-1 block">Net to Media</span>
            </div>

            <div className="apple-depth-card p-4 bg-gradient-to-br from-amber-50/40 to-amber-100/20 border-amber-200">
              <span className="text-[10px] font-bold text-amber-800 uppercase tracking-wider flex items-center gap-1">
                <Lock className="h-2.5 w-2.5" />
                Liaison Expenses
              </span>
              <div className="text-lg md:text-xl font-black text-amber-900 mt-1 tracking-tight">
                ₹{data.totalConfidentialExpenses?.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
              </div>
              <span className="text-[10px] text-amber-700 mt-1 block">Hardware Encrypted</span>
            </div>

            <div className="apple-depth-card p-4 bg-gradient-to-br from-emerald-50/50 to-teal-50/30 border-emerald-300">
              <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider">Real Net Profit</span>
              <div className="text-lg md:text-xl font-black text-emerald-700 mt-1 tracking-tight">
                ₹{data.realNetProfit?.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
              </div>
              <span className="text-[10px] font-bold text-emerald-700 mt-1 block">
                Net Margin: {data.profitMarginPct}%
              </span>
            </div>
          </div>
        )}

        {/* Record New Confidential Expense Card */}
        <div className="apple-depth-card p-5 space-y-3.5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
            <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Record Encrypted Liaison Expense
            </h2>
            <Key className="h-4 w-4 text-amber-600" />
          </div>

          <form onSubmit={handleAddExpense} className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Work Order *</label>
              <select
                value={form.workOrderId}
                onChange={(e) => setForm({ ...form, workOrderId: e.target.value })}
                className="apple-input w-full p-2 bg-white text-xs font-semibold text-blue-700"
              >
                {workOrders.map((wo) => (
                  <option key={wo.id} value={wo.id}>
                    {wo.woNumber} — {wo.departmentName.slice(0, 30)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Expense Title *</label>
              <input
                type="text"
                required
                value={form.expenseTitle}
                onChange={(e) => setForm({ ...form, expenseTitle: e.target.value })}
                className="apple-input w-full p-2 text-xs font-medium"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Amount (₹) *</label>
              <input
                type="number"
                required
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                placeholder="e.g. 25000"
                className="apple-input w-full p-2 font-bold text-slate-900 text-xs"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-semibold text-slate-700 mb-1">Description (Encrypted in DB) *</label>
              <input
                type="text"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Confidential liaison / coordination remarks..."
                className="apple-input w-full p-2 text-xs"
              />
            </div>

            <div className="flex items-end">
              <button
                type="submit"
                disabled={saving}
                className="apple-button-primary w-full py-2.5 rounded-xl text-xs font-bold shadow-md cursor-pointer disabled:opacity-50"
              >
                {saving ? 'Encrypting...' : 'Save & Encrypt'}
              </button>
            </div>
          </form>
        </div>

        {/* Encrypted Ledger Table */}
        <div className="apple-depth-card overflow-hidden">
          <div className="p-3.5 border-b border-slate-100 flex items-center justify-between text-xs">
            <span className="font-bold text-slate-800">
              Decrypted Ledger Records ({data?.expenses?.length || 0})
            </span>
            <span className="text-[10px] text-slate-400 font-medium">AES-256 Hardware Decryption</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/70 border-b border-slate-100 text-slate-400 uppercase text-[10px] font-bold">
                <tr>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Work Order</th>
                  <th className="px-4 py-3">Title</th>
                  <th className="px-4 py-3">Description</th>
                  <th className="px-4 py-3 text-right">Amount (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-slate-400">Loading ledger...</td>
                  </tr>
                ) : data?.expenses?.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-slate-400">No confidential expenses recorded.</td>
                  </tr>
                ) : (
                  data?.expenses?.map((ex: any) => (
                    <tr key={ex.id} className="hover:bg-slate-50/50">
                      <td className="px-4 py-3 text-slate-600 font-medium">{ex.date}</td>
                      <td className="px-4 py-3 font-bold text-blue-600">{ex.woNumber}</td>
                      <td className="px-4 py-3 font-semibold text-slate-900">{ex.expenseTitle}</td>
                      <td className="px-4 py-3 text-slate-600 max-w-xs truncate">{ex.description}</td>
                      <td className="px-4 py-3 font-extrabold text-amber-700 text-right">
                        ₹{Number(ex.amount).toLocaleString('en-IN')}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
