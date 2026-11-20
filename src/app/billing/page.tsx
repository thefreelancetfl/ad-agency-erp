'use client';

import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import {
  Receipt,
  Download,
  CheckCircle,
  FileText,
  AlertTriangle,
  Newspaper,
  ShieldCheck,
  X,
} from 'lucide-react';
import { generateGovtBillPdf } from '@/lib/govtBillGenerator';

export default function BillingPage() {
  const [workOrders, setWorkOrders] = useState<any[]>([]);
  const [selectedWoId, setSelectedWoId] = useState<number | null>(null);
  const [billingRecords, setBillingRecords] = useState<any[]>([]);
  const [agencySettings, setAgencySettings] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Objection Modal
  const [activeObjectionRecord, setActiveObjectionRecord] = useState<any | null>(null);
  const [objectionRemarks, setObjectionRemarks] = useState('');
  const [objectionStatus, setObjectionStatus] = useState('Raised');

  const fetchData = async () => {
    try {
      const [woRes, billRes, setRes] = await Promise.all([
        fetch('/api/work-orders').then((r) => r.json()),
        fetch('/api/billing').then((r) => r.json()),
        fetch('/api/settings').then((r) => r.json()),
      ]);
      const wos = woRes.workOrders || [];
      setWorkOrders(wos);
      if (wos.length > 0 && selectedWoId === null) {
        setSelectedWoId(wos[0].id);
      }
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

  // Filter records strictly belonging to the currently selected Work Order
  const activeWo = workOrders.find((w) => w.id === selectedWoId) || workOrders[0];
  const activeRecords = billingRecords.filter((b) => b.workOrderId === selectedWoId);

  // Financials for this specific Work Order
  const totalGross = activeRecords.reduce((acc, r) => acc + (r.grossAmount || 0), 0);
  const gstAmount = Math.round(totalGross * 0.05 * 100) / 100;
  const grandTotal = Math.round((totalGross + gstAmount) * 100) / 100;
  const fullNewspapersReceivedCount = activeRecords.filter((r) => r.isFullNewspaperReceived).length;

  // Generate Official Government Invoice for this Work Order
  const handleGenerateInvoicePdf = () => {
    if (!activeWo || activeRecords.length === 0) return;

    const items = activeRecords.map((r) => ({
      newspaperName: r.newspaperName || 'Newspaper',
      edition: r.edition || 'Main Edition',
      language: r.language || 'Hindi',
      sizeSqCm: r.totalSizeSqCm || activeWo.totalSizeSqCm || 400,
      effectiveRate: r.grossAmount ? r.grossAmount / (r.totalSizeSqCm || activeWo.totalSizeSqCm || 400) : 150,
      amount: r.grossAmount || 0,
      roNumber: r.roNumber || 'RO-2026-0001',
    }));

    const billDoc = generateGovtBillPdf({
      agencyName: agencySettings?.agencyName || 'National Media Advertising Agency',
      agencyAddress: agencySettings?.address || 'Plot 42, Zone-1, Press Complex, MP Nagar, Bhopal - 462011',
      agencyPhone: agencySettings?.phone || '+91 755 2468000',
      agencyEmail: agencySettings?.email || 'contact@nationalmedia.in',
      agencyGst: agencySettings?.gstNumber || '23AAACR1234F1Z9',
      agencyPan: agencySettings?.panNumber || 'AAACR1234F',
      bankName: agencySettings?.bankName || 'State Bank of India',
      bankAccountNo: agencySettings?.bankAccountNo || '309812456789',
      bankIfsc: agencySettings?.bankIfsc || 'SBIN0003842',
      billNumber: `INV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
      billDate: new Date().toLocaleDateString('en-GB'),
      woNumber: activeWo.woNumber,
      departmentName: activeWo.departmentName,
      subject: activeWo.subject,
      targetDate: activeWo.targetDate,
      items,
    });

    billDoc.save(`Government_Tax_Invoice_${activeWo.woNumber.replace(/[^a-zA-Z0-9]/g, '_')}.pdf`);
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
        alert('Objection log saved.');
        setActiveObjectionRecord(null);
        setObjectionRemarks('');
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-4">
        {/* Header */}
        <div className="apple-glass rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-lg font-bold text-slate-900 tracking-tight">Government Work Order Invoicing</h1>
            <p className="text-xs text-slate-500">Official tax invoices (5% GST) tied directly to government work orders</p>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 bg-purple-50 text-purple-700 rounded-full border border-purple-200 self-start sm:self-auto">
            Order-Based Billing
          </span>
        </div>

        {/* Work Order Selector Card */}
        <div className="apple-glass rounded-2xl p-4 space-y-3">
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
            Select Government Work Order to Bill
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <select
              value={selectedWoId || ''}
              onChange={(e) => setSelectedWoId(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-200 p-2.5 text-xs font-bold text-blue-700 bg-white"
            >
              {workOrders.map((wo) => (
                <option key={wo.id} value={wo.id}>
                  {wo.woNumber} — {wo.departmentName.slice(0, 35)}
                </option>
              ))}
            </select>

            {activeWo && (
              <div className="flex items-center justify-between bg-slate-50 p-2.5 rounded-xl text-xs">
                <div>
                  <span className="text-slate-400 block text-[10px]">Release Date</span>
                  <span className="font-bold text-slate-900">{activeWo.targetDate}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Total Area</span>
                  <span className="font-bold text-slate-900">{activeWo.totalSizeSqCm} sq cm</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Hardcopy Vouchers</span>
                  <span className="font-bold text-purple-700">{fullNewspapersReceivedCount} / {activeRecords.length} In</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Invoice Summary for Selected Work Order */}
        {activeWo && (
          <div className="apple-glass rounded-2xl p-4 bg-gradient-to-br from-slate-900 to-slate-800 text-white space-y-3 shadow-lg">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-700 pb-3">
              <div>
                <span className="text-blue-400 text-xs font-bold block">{activeWo.woNumber}</span>
                <h3 className="text-sm font-bold text-white">{activeWo.departmentName}</h3>
                <p className="text-[11px] text-slate-400 mt-0.5">{activeWo.subject}</p>
              </div>

              <div className="text-left sm:text-right shrink-0">
                <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Grand Total with 5% GST</span>
                <span className="text-xl font-black text-emerald-400">₹{grandTotal.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-xs pt-1">
              <div>
                <span className="text-slate-400 block text-[10px]">Subtotal (DAVP Gross)</span>
                <span className="font-bold">₹{totalGross.toLocaleString('en-IN')}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">GST @ 5%</span>
                <span className="font-bold text-slate-300">₹{gstAmount.toLocaleString('en-IN')}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">Physical Vouchers</span>
                <span className="font-bold text-emerald-400">{fullNewspapersReceivedCount} Newspapers Ready</span>
              </div>
            </div>

            <button
              onClick={handleGenerateInvoicePdf}
              disabled={activeRecords.length === 0}
              className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md transition disabled:opacity-50 cursor-pointer"
            >
              <Download className="h-4 w-4" />
              Download Official Government Invoice PDF for {activeWo.woNumber}
            </button>
          </div>
        )}

        {/* Newspaper Verification Matrix for this Work Order */}
        <div className="apple-glass rounded-2xl overflow-hidden">
          <div className="p-3 border-b border-slate-100 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-800">
              Newspaper Releases for {activeWo?.woNumber || 'Selected Order'} ({activeRecords.length})
            </span>
          </div>

          {/* Desktop Table View */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/50 text-slate-400 uppercase text-[10px] font-bold">
                <tr>
                  <th className="px-4 py-2.5">RO #</th>
                  <th className="px-4 py-2.5">Newspaper & Edition</th>
                  <th className="px-4 py-2.5">Gross (₹)</th>
                  <th className="px-4 py-2.5">Step 1: Published</th>
                  <th className="px-4 py-2.5">Step 2: Full Newspaper Voucher</th>
                  <th className="px-4 py-2.5">Objection Status</th>
                  <th className="px-4 py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-slate-400">Loading...</td>
                  </tr>
                ) : activeRecords.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-slate-400">No releases found for this order.</td>
                  </tr>
                ) : (
                  activeRecords.map((b) => (
                    <tr key={b.id} className="hover:bg-slate-50/50">
                      <td className="px-4 py-2.5 font-bold text-blue-600">{b.roNumber}</td>
                      <td className="px-4 py-2.5 font-semibold text-slate-800">
                        {b.newspaperName}
                        <span className="text-[10px] text-slate-400 block">{b.edition}</span>
                      </td>
                      <td className="px-4 py-2.5 font-bold text-slate-900">₹{b.grossAmount?.toLocaleString('en-IN')}</td>
                      <td className="px-4 py-2.5">
                        {b.isPublished ? (
                          <span className="text-emerald-700 text-[11px] font-semibold flex items-center gap-1">
                            <CheckCircle className="h-3 w-3" /> Published
                          </span>
                        ) : (
                          <span className="text-slate-400 text-[11px]">Pending Print</span>
                        )}
                      </td>
                      <td className="px-4 py-2.5">
                        {b.isFullNewspaperReceived ? (
                          <span className="text-purple-700 text-[11px] font-bold bg-purple-50 px-2 py-0.5 rounded-lg border border-purple-200 inline-flex items-center gap-1">
                            <Newspaper className="h-3 w-3" /> Complete Newspaper Received ({b.voucherCopiesCount || 2} copies)
                          </span>
                        ) : (
                          <span className="text-amber-600 text-[11px] font-medium">Physical Paper Awaited</span>
                        )}
                      </td>
                      <td className="px-4 py-2.5">
                        {b.objectionStatus === 'Raised' ? (
                          <span className="text-red-600 text-[11px] font-bold">Objection Raised</span>
                        ) : (
                          <span className="text-slate-400 text-[11px]">None</span>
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
                          Log Issue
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
            ) : activeRecords.length === 0 ? (
              <div className="p-6 text-center text-slate-400 text-xs">No releases found for this order.</div>
            ) : (
              activeRecords.map((b) => (
                <div key={b.id} className="p-3.5 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-blue-600">{b.roNumber}</span>
                    <span className="font-bold text-slate-900">Gross: ₹{b.grossAmount?.toLocaleString('en-IN')}</span>
                  </div>

                  <div className="font-semibold text-slate-900 text-sm">{b.newspaperName} ({b.edition})</div>

                  <div className="flex flex-wrap items-center gap-2 text-[10px]">
                    <span className={`px-2 py-0.5 rounded-md font-semibold ${
                      b.isPublished ? 'bg-emerald-50 text-emerald-800' : 'bg-slate-100 text-slate-500'
                    }`}>
                      {b.isPublished ? 'Published ✓' : 'Print Pending'}
                    </span>

                    <span className={`px-2 py-0.5 rounded-md font-bold ${
                      b.isFullNewspaperReceived ? 'bg-purple-50 text-purple-800' : 'bg-amber-50 text-amber-700'
                    }`}>
                      {b.isFullNewspaperReceived ? 'Full Paper In ✓' : 'Paper Awaited'}
                    </span>

                    {b.objectionStatus === 'Raised' && (
                      <span className="px-2 py-0.5 rounded-md font-bold bg-red-50 text-red-700">
                        Objection
                      </span>
                    )}
                  </div>

                  <div className="flex justify-end pt-1 border-t border-slate-100">
                    <button
                      onClick={() => {
                        setActiveObjectionRecord(b);
                        setObjectionStatus(b.objectionStatus || 'Raised');
                        setObjectionRemarks(b.objectionRemarks || '');
                      }}
                      className="text-blue-600 font-bold text-xs"
                    >
                      Log / Clear Objection →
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
