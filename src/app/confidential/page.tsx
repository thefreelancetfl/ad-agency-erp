'use client';

import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import {
  Lock,
  ShieldAlert,
  PlusCircle,
  Receipt,
  TrendingUp,
  KeyRound,
  Layers,
  Calendar,
  AlertCircle,
  CheckCircle,
} from 'lucide-react';

export default function ConfidentialPage() {
  const [data, setData] = useState<any>(null);
  const [workOrders, setWorkOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Form State
  const [form, setForm] = useState({
    workOrderId: '',
    expenseTitle: 'अधिकारी / विभाग समन्वय एवं गोपनीय खर्च',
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
      alert('कृपया वर्क ऑर्डर और राशि दर्ज करें');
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

      alert(resData.message);
      setForm({
        workOrderId: workOrders[0]?.id ? String(workOrders[0].id) : '',
        expenseTitle: 'अधिकारी / विभाग समन्वय एवं गोपनीय खर्च',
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
        <div className="bg-red-50 border border-red-200 rounded-2xl p-8 text-center max-w-lg mx-auto my-12">
          <ShieldAlert className="h-12 w-12 text-red-600 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-red-900">अनधिकृत एक्सेस (Access Denied)</h3>
          <p className="text-sm text-red-700 mt-1">{error}</p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-amber-200 shadow-xs bg-amber-50/20">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300">
              <Lock className="h-3.5 w-3.5 text-amber-700" />
              सुपर एडमिन गोपनीय वित्तीय लेजर (AES-256)
            </div>
            <h2 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">
              गोपनीय खर्च एवं वास्तविक नेट प्रॉफिट बैलेंस शीट
            </h2>
            <p className="text-xs md:text-sm text-slate-600">
              यह मॉड्यूल मैनेजर, स्टाफ और अकाउंटेंट से पूरी तरह छिपा हुआ है। वित्तीय डेटाबेस कॉलम हार्डवेयर AES-256 से सुरक्षित हैं।
            </p>
          </div>

          <div className="p-3 bg-amber-100/60 rounded-xl border border-amber-200 text-right">
            <div className="text-[11px] font-bold text-amber-900 uppercase">एन्क्रिप्शन स्थिति</div>
            <div className="text-xs font-extrabold text-amber-800 flex items-center gap-1 mt-0.5">
              <KeyRound className="h-3.5 w-3.5" /> AES-256-GCM सक्रिय
            </div>
          </div>
        </div>

        {/* Real Net Profit Balance Sheet Grid */}
        {data?.summary && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
              <div className="text-xs font-bold text-slate-500 uppercase">1. कुल सरकारी बिलिंग</div>
              <div className="text-2xl font-black text-slate-900 mt-1">
                ₹{data.summary.totalGovtGross.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </div>
              <div className="text-[11px] text-slate-500 mt-1">विभाग से प्राप्त होने वाली राशि</div>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
              <div className="text-xs font-bold text-slate-500 uppercase">2. (-) अखबारों का भुगतान</div>
              <div className="text-2xl font-black text-slate-800 mt-1">
                ₹{data.summary.totalNewspaperNet.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </div>
              <div className="text-[11px] text-slate-500 mt-1">15% डिस्काउंट उपरांत नेट देय</div>
            </div>

            <div className="bg-white p-5 rounded-xl border border-amber-200 bg-amber-50/40 shadow-xs">
              <div className="text-xs font-bold text-amber-900 uppercase">3. (-) गोपनीय समन्वय खर्च</div>
              <div className="text-2xl font-black text-amber-800 mt-1">
                ₹{data.summary.totalConfidentialAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </div>
              <div className="text-[11px] text-amber-700 mt-1">अधिकारियों को दिया गया भुगतान</div>
            </div>

            <div className="bg-white p-5 rounded-xl border border-emerald-300 bg-emerald-50/40 shadow-xs">
              <div className="text-xs font-bold text-emerald-900 uppercase">= वास्तविक नेट प्रॉफिट</div>
              <div className="text-2xl font-black text-emerald-700 mt-1">
                ₹{data.summary.realNetProfit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </div>
              <div className="text-[11px] font-bold text-emerald-700 mt-1">
                शुद्ध मुनाफा मार्जिन: {data.summary.profitMarginPct}%
              </div>
            </div>
          </div>
        )}

        {/* Add Confidential Expense Form */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
          <div className="border-b pb-3 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <PlusCircle className="h-5 w-5 text-amber-600" />
                नया गोपनीय खर्च दर्ज करें (Add Confidential Entry)
              </h3>
              <p className="text-xs text-slate-500">
                दर्ज किया गया विवरण और राशि डेटाबेस में तुरंत AES-256 में एन्क्रिप्ट हो जाएगी।
              </p>
            </div>
          </div>

          <form onSubmit={handleAddExpense} className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">संबंधित वर्क ऑर्डर *</label>
              <select
                required
                value={form.workOrderId}
                onChange={(e) => setForm({ ...form, workOrderId: e.target.value })}
                className="w-full rounded-lg border border-slate-300 p-2.5 text-xs bg-white font-semibold text-blue-700"
              >
                <option value="">वर्क ऑर्डर चुनें...</option>
                {workOrders.map((wo) => (
                  <option key={wo.id} value={wo.id}>
                    {wo.woNumber} - {wo.departmentName.slice(0, 30)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">खर्च शीर्षक (Title) *</label>
              <input
                type="text"
                required
                value={form.expenseTitle}
                onChange={(e) => setForm({ ...form, expenseTitle: e.target.value })}
                className="w-full rounded-lg border border-slate-300 p-2 text-xs"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">भुगतान राशि (₹ Amount) *</label>
              <input
                type="number"
                required
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                placeholder="राशि दर्ज करें"
                className="w-full rounded-lg border border-slate-300 p-2 text-xs font-bold text-slate-900"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">भुगतान का माध्यम (Mode)</label>
              <select
                value={form.paymentMode}
                onChange={(e) => setForm({ ...form, paymentMode: e.target.value })}
                className="w-full rounded-lg border border-slate-300 p-2 text-xs bg-white"
              >
                <option value="Cash">नकद (Cash)</option>
                <option value="Self Cheque">सेल्फ चेक (Self Cheque)</option>
                <option value="Online">ऑनलाइन ट्रांसफर (Online)</option>
                <option value="Other">अन्य (Other)</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">तारीख (Date)</label>
              <input
                type="date"
                required
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="w-full rounded-lg border border-slate-300 p-2 text-xs"
              />
            </div>

            <div className="flex items-end">
              <button
                type="submit"
                disabled={saving}
                className="w-full py-2.5 px-4 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-lg transition shadow-xs disabled:opacity-50"
              >
                {saving ? 'एन्क्रिप्ट हो रहा है...' : 'सुरक्षित रूप से दर्ज करें'}
              </button>
            </div>

            <div className="md:col-span-3">
              <label className="block font-bold text-slate-700 mb-1">
                गोपनीय विवरण / व्यक्ति का नाम (Encrypted Description)
              </label>
              <input
                type="text"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="उदा. संयुक्त संचालक / नोडल अधिकारी समन्वय भुगतान"
                className="w-full rounded-lg border border-slate-300 p-2 text-xs"
              />
            </div>
          </form>
        </div>

        {/* Encrypted Ledger Table */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-4 border-b border-slate-200 bg-slate-50/50">
            <h3 className="font-bold text-sm text-slate-800">
              दर्ज गोपनीय खर्चों का इतिहास (Decrypted for Super Admin)
            </h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs md:text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase text-[11px] font-bold">
                <tr>
                  <th className="px-4 py-3">तारीख</th>
                  <th className="px-4 py-3">वर्क ऑर्डर संख्या</th>
                  <th className="px-4 py-3">शीर्षक व विवरण</th>
                  <th className="px-4 py-3">माध्यम</th>
                  <th className="px-4 py-3 text-right">खर्च राशि (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-slate-500">लोड हो रहा है...</td>
                  </tr>
                ) : data?.expenses?.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                      अभी तक कोई गोपनीय खर्च दर्ज नहीं हुआ है।
                    </td>
                  </tr>
                ) : (
                  data?.expenses?.map((exp: any) => (
                    <tr key={exp.id} className="hover:bg-slate-50/80 transition">
                      <td className="px-4 py-3.5 font-semibold text-slate-800 whitespace-nowrap">
                        {exp.date}
                      </td>
                      <td className="px-4 py-3.5 font-bold text-blue-600">
                        {exp.woNumber}
                        <div className="text-[10px] text-slate-400">{exp.departmentName}</div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-bold text-slate-900">{exp.expenseTitle}</div>
                        <div className="text-[11px] text-slate-600">{exp.description || '—'}</div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="px-2 py-0.5 rounded text-xs font-semibold bg-slate-100 text-slate-700">
                          {exp.paymentMode}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right font-black text-amber-700 text-sm">
                        ₹{exp.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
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
