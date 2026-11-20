'use client';

import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import {
  Receipt,
  Download,
  AlertTriangle,
  CheckCircle,
  Search,
  MessageSquare,
  X,
} from 'lucide-react';
import { generateGovtBillPdf } from '@/lib/govtBillGenerator';

export default function BillingPage() {
  const [billingRecords, setBillingRecords] = useState<any[]>([]);
  const [agencySettings, setAgencySettings] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const [activeObjectionRecord, setActiveObjectionRecord] = useState<any | null>(null);
  const [objectionRemarks, setObjectionRemarks] = useState('');
  const [objectionStatus, setObjectionStatus] = useState('Raised');

  const fetchData = async () => {
    try {
      const [billRes, setRes] = await Promise.all([
        fetch('/api/billing').then((r) => r.json()),
        fetch('/api/settings').then((r) => r.json()),
      ]);
      setBillingRecords(billRes.billingRecords || []);
      setAgencySettings(setRes?.settings || null);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleGenerateGovtBill = (workOrderId: number) => {
    const records = billingRecords.filter((b) => b.workOrderId === workOrderId);
    if (records.length === 0) return;

    const first = records[0];
    const items = records.map((r) => ({
      newspaperName: r.newspaperName || 'Newspaper',
      edition: r.edition || 'Main',
      language: r.language || 'Hindi',
      sizeSqCm: r.totalSizeSqCm || 240,
      effectiveRate: r.grossAmount ? r.grossAmount / (r.totalSizeSqCm || 240) : 150,
      amount: r.grossAmount || 0,
      roNumber: r.roNumber || 'RO-2026-0001',
    }));

    const billDoc = generateGovtBillPdf({
      agencyName: agencySettings?.agencyName || 'Rashtra Media Agency',
      agencyAddress: agencySettings?.address || 'Press Complex, Bhopal (MP)',
      agencyPhone: agencySettings?.phone || '+91 755 2468000',
      agencyEmail: agencySettings?.email || 'contact@rashtramedia.in',
      agencyGst: agencySettings?.gstNumber || '23AAACR1234F1Z9',
      agencyPan: agencySettings?.panNumber || 'AAACR1234F',
      bankName: agencySettings?.bankName || 'State Bank of India',
      bankAccountNo: agencySettings?.bankAccountNo || '309812456789',
      bankIfsc: agencySettings?.bankIfsc || 'SBIN0003842',
      billNumber: `INV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
      billDate: new Date().toLocaleDateString('en-GB'),
      woNumber: first.woNumber || 'DIPR/2026/8942',
      departmentName: first.departmentName || 'Directorate of Information',
      subject: first.subject || 'Advertising Release',
      targetDate: first.targetDate || '2026-11-25',
      items,
    });

    billDoc.save(`Invoice_${first.woNumber.replace(/[^a-zA-Z0-9]/g, '_')}.pdf`);
  };

  const handleSaveObjection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeObjectionRecord) return;

    try {
      const res = await fetch('/api/billing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: activeObjectionRecord.id,
          objectionStatus,
          objectionRemarks,
        }),
      });

      if (res.ok) {
        alert('Objection updated.');
        setActiveObjectionRecord(null);
        setObjectionRemarks('');
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filtered = billingRecords.filter(
    (b) =>
      b.roNumber?.toLowerCase().includes(search.toLowerCase()) ||
      b.newspaperName?.toLowerCase().includes(search.toLowerCase()) ||
      b.woNumber?.toLowerCase().includes(search.toLowerCase())
  );

  const groupedByWo: Record<number, any[]> = {};
  billingRecords.forEach((b) => {
    if (!groupedByWo[b.workOrderId]) groupedByWo[b.workOrderId] = [];
    groupedByWo[b.workOrderId].push(b);
  });

  return (
    <DashboardLayout>
      <div className="space-y-4">
        {/* Header */}
        <div className="apple-glass rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-lg font-bold text-slate-900 tracking-tight">Billing & Reconciliation</h1>
            <p className="text-xs text-slate-500">Government invoices (5% GST), proof matching & objections</p>
          </div>
        </div>

        {/* Quick Invoice Cards per Work Order */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {Object.entries(groupedByWo).map(([woIdStr, items]) => {
            const woId = Number(woIdStr);
            const first = items[0];
            const totalGross = items.reduce((acc, it) => acc + (it.grossAmount || 0), 0);
            const verifiedProofs = items.filter((it) => it.tearSheetUrl).length;

            return (
              <div key={woId} className="apple-glass rounded-2xl p-3.5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-blue-600">{first.woNumber}</span>
                  <span className="text-[10px] font-semibold text-slate-500">{items.length} ROs</span>
                </div>
                <div className="text-xs font-semibold text-slate-900 truncate">{first.departmentName}</div>

                <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-100">
                  <span className="text-slate-500">Gross: ₹{totalGross.toLocaleString('en-IN')}</span>
                  <span className="text-emerald-700 font-semibold">{verifiedProofs}/{items.length} Proofs</span>
                </div>

                <button
                  onClick={() => handleGenerateGovtBill(woId)}
                  className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 shadow-xs transition"
                >
                  <Download className="h-3.5 w-3.5" />
                  Generate Invoice PDF
                </button>
              </div>
            );
          })}
        </div>

        {/* Detailed Table & Mobile Cards */}
        <div className="apple-glass rounded-2xl overflow-hidden">
          <div className="p-3 border-b border-slate-100 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-800">Newspaper Bill Matching</span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search..."
              className="text-xs rounded-xl border border-slate-200 px-2.5 py-1 w-40 outline-none"
            />
          </div>

          {/* Desktop Table View */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/50 text-slate-400 uppercase text-[10px] font-bold">
                <tr>
                  <th className="px-4 py-2.5">RO #</th>
                  <th className="px-4 py-2.5">Newspaper</th>
                  <th className="px-4 py-2.5">Gross (₹)</th>
                  <th className="px-4 py-2.5">Commission (15%)</th>
                  <th className="px-4 py-2.5">Paper Net (₹)</th>
                  <th className="px-4 py-2.5">Tear Sheet</th>
                  <th className="px-4 py-2.5">Objection</th>
                  <th className="px-4 py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-slate-400">Loading...</td>
                  </tr>
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-slate-400">No records found.</td>
                  </tr>
                ) : (
                  filtered.map((b) => (
                    <tr key={b.id} className="hover:bg-slate-50/50">
                      <td className="px-4 py-2.5 font-bold text-blue-600">{b.roNumber}</td>
                      <td className="px-4 py-2.5 font-semibold text-slate-800">{b.newspaperName}</td>
                      <td className="px-4 py-2.5">₹{b.grossAmount?.toLocaleString('en-IN')}</td>
                      <td className="px-4 py-2.5 text-emerald-700 font-semibold">₹{b.discountAmount?.toLocaleString('en-IN')}</td>
                      <td className="px-4 py-2.5 font-bold text-slate-900">₹{b.netPayable?.toLocaleString('en-IN')}</td>
                      <td className="px-4 py-2.5">
                        {b.tearSheetUrl ? (
                          <span className="text-emerald-700 text-[11px] font-bold flex items-center gap-1">
                            <CheckCircle className="h-3 w-3" /> Verified
                          </span>
                        ) : (
                          <span className="text-amber-600 text-[11px]">Pending</span>
                        )}
                      </td>
                      <td className="px-4 py-2.5">
                        {b.objectionStatus === 'Raised' ? (
                          <span className="text-red-600 text-[11px] font-bold">Objection</span>
                        ) : (
                          <span className="text-slate-400 text-[11px]">Clear</span>
                        )}
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        <button
                          onClick={() => {
                            setActiveObjectionRecord(b);
                            setObjectionStatus(b.objectionStatus || 'Raised');
                            setObjectionRemarks(b.objectionRemarks || '');
                          }}
                          className="text-xs font-medium text-slate-600 hover:text-slate-900"
                        >
                          Objection
                        </button>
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
            ) : filtered.length === 0 ? (
              <div className="p-6 text-center text-slate-400 text-xs">No records found.</div>
            ) : (
              filtered.map((b) => (
                <div key={b.id} className="p-3.5 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-blue-600">{b.roNumber}</span>
                    <span className="font-bold text-slate-900">Net: ₹{b.netPayable?.toLocaleString('en-IN')}</span>
                  </div>

                  <div className="font-semibold text-slate-900">{b.newspaperName}</div>

                  <div className="flex items-center justify-between text-[11px] pt-1 border-t border-slate-100">
                    <div className="flex items-center gap-2">
                      {b.tearSheetUrl ? (
                        <span className="text-emerald-700 font-bold flex items-center gap-1">
                          <CheckCircle className="h-3 w-3" /> Proof OK
                        </span>
                      ) : (
                        <span className="text-amber-600">Proof Pending</span>
                      )}
                      {b.objectionStatus === 'Raised' && (
                        <span className="text-red-600 font-bold">Objection</span>
                      )}
                    </div>

                    <button
                      onClick={() => {
                        setActiveObjectionRecord(b);
                        setObjectionStatus(b.objectionStatus || 'Raised');
                        setObjectionRemarks(b.objectionRemarks || '');
                      }}
                      className="text-blue-600 font-bold"
                    >
                      Log Issue →
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Objection Modal */}
        {activeObjectionRecord && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
            <div className="bg-white rounded-2xl max-w-sm w-full p-4 shadow-xl space-y-3">
              <div className="flex items-center justify-between border-b pb-2">
                <span className="font-bold text-xs text-slate-900">Department Objection</span>
                <button onClick={() => setActiveObjectionRecord(null)} className="text-slate-400 hover:text-slate-600">
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleSaveObjection} className="space-y-2.5 text-xs">
                <div>
                  <label className="block font-medium text-slate-600 mb-0.5">Status</label>
                  <select
                    value={objectionStatus}
                    onChange={(e) => setObjectionStatus(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 p-2 bg-white"
                  >
                    <option value="Raised">Objection Raised</option>
                    <option value="Resolved">Resolved</option>
                    <option value="None">Cleared</option>
                  </select>
                </div>

                <div>
                  <label className="block font-medium text-slate-600 mb-0.5">Remarks *</label>
                  <textarea
                    rows={2}
                    required
                    value={objectionRemarks}
                    onChange={(e) => setObjectionRemarks(e.target.value)}
                    placeholder="e.g. Blurry date in voucher, re-scan requested"
                    className="w-full rounded-xl border border-slate-200 p-2"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setActiveObjectionRecord(null)}
                    className="px-3 py-1.5 border rounded-xl text-slate-600"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 bg-slate-900 text-white rounded-xl font-semibold"
                  >
                    Save
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
