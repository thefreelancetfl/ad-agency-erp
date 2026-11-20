'use client';

import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import {
  PhoneCall,
  CheckCircle,
  Clock,
  Search,
  X,
  Newspaper,
  Archive,
  Phone,
  FileCheck,
} from 'lucide-react';

export default function StaffTrackerPage() {
  const [ros, setRos] = useState<any[]>([]);
  const [userRole, setUserRole] = useState('staff');
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // 2-Step Full Newspaper Voucher & Bill Modal State
  const [activeRo, setActiveRo] = useState<any | null>(null);
  const [isFullNewspaperReceived, setIsFullNewspaperReceived] = useState(true);
  const [voucherCopiesCount, setVoucherCopiesCount] = useState(2);
  const [voucherArchiveRef, setVoucherArchiveRef] = useState('Rack A-1 / Archive Box 04');
  const [paperBillNo, setPaperBillNo] = useState('');
  const [paperBillDate, setPaperBillDate] = useState(new Date().toISOString().split('T')[0]);
  const [paperBillAmount, setPaperBillAmount] = useState('');

  const fetchData = async () => {
    try {
      const [billRes, meRes] = await Promise.all([
        fetch('/api/billing').then((r) => r.json()),
        fetch('/api/auth/me').then((r) => r.json()),
      ]);
      setRos(billRes.billingRecords || []);
      if (meRes?.user?.role) setUserRole(meRes.user.role);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Update Call Confirmation Status
  const handleUpdateCallStatus = async (roId: number, status: string) => {
    try {
      const res = await fetch(`/api/ros/${roId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ callConfirmationStatus: status }),
      });
      if (res.ok) {
        setRos((prev) =>
          prev.map((r) => (r.roId === roId ? { ...r, callConfirmationStatus: status } : r))
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Step 1: Mark as Published in Print
  const handleTogglePublished = async (billingId: number, currentPublished: number) => {
    const newStatus = currentPublished ? 0 : 1;
    try {
      const res = await fetch('/api/billing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: billingId,
          isPublished: newStatus,
          publishedDate: newStatus ? new Date().toISOString().split('T')[0] : null,
        }),
      });
      if (res.ok) {
        setRos((prev) =>
          prev.map((r) => (r.id === billingId ? { ...r, isPublished: newStatus } : r))
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Step 2: Record Full Physical Newspaper & Official Invoice Received
  const handleSaveVoucherAndBill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRo) return;

    try {
      const res = await fetch('/api/billing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: activeRo.id,
          isPublished: 1, // Automatically marks published
          isFullNewspaperReceived: isFullNewspaperReceived ? 1 : 0,
          voucherCopiesCount: Number(voucherCopiesCount) || 2,
          voucherArchiveRef,
          newspaperBillNumber: paperBillNo,
          newspaperBillDate: paperBillDate,
          newspaperBillAmount: Number(paperBillAmount) || activeRo.netPayable || 0,
          paymentStatus: 'Verified',
        }),
      });

      if (res.ok) {
        alert('Full physical newspaper voucher & bill successfully recorded.');
        setActiveRo(null);
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filtered = ros.filter(
    (r) =>
      r.roNumber?.toLowerCase().includes(search.toLowerCase()) ||
      r.newspaperName?.toLowerCase().includes(search.toLowerCase()) ||
      r.woNumber?.toLowerCase().includes(search.toLowerCase()) ||
      (r.contactNumber && r.contactNumber.includes(search))
  );

  return (
    <DashboardLayout>
      <div className="space-y-4">
        {/* Header */}
        <div className="apple-glass rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-lg font-bold text-slate-900 tracking-tight">Staff Follow-up & Physical Vouchers</h1>
            <p className="text-xs text-slate-500">Phone dialing, print verification & hardcopy full newspaper receiving</p>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 bg-blue-50 text-blue-700 rounded-full border border-blue-200 self-start sm:self-auto">
            Fraud-Prevention: Complete Newspapers Only
          </span>
        </div>

        {/* Search */}
        <div className="apple-glass rounded-xl p-2.5 flex items-center gap-2">
          <Search className="h-4 w-4 text-slate-400 ml-1.5 shrink-0" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by RO #, newspaper, phone or WO #..."
            className="w-full text-xs outline-none bg-transparent placeholder-slate-400"
          />
        </div>

        {/* Records Container: Desktop Table + Mobile Cards */}
        <div className="apple-glass rounded-2xl overflow-hidden">
          {/* Desktop Table View */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/50 text-slate-400 uppercase text-[10px] font-bold">
                <tr>
                  <th className="px-4 py-2.5">RO #</th>
                  <th className="px-4 py-2.5">Newspaper & Call</th>
                  <th className="px-4 py-2.5">Call Confirmation</th>
                  <th className="px-4 py-2.5">Step 1: Published</th>
                  <th className="px-4 py-2.5">Step 2: Full Newspaper Voucher</th>
                  {userRole !== 'staff' && <th className="px-4 py-2.5">Net (₹)</th>}
                  <th className="px-4 py-2.5 text-right">Receive Hardcopy</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-slate-400">Loading...</td>
                  </tr>
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-slate-400">No records found.</td>
                  </tr>
                ) : (
                  filtered.map((ro) => (
                    <tr key={ro.id} className="hover:bg-slate-50/50">
                      <td className="px-4 py-3 font-bold text-blue-600">
                        {ro.roNumber}
                        <span className="text-[10px] text-slate-400 block">{ro.woNumber}</span>
                      </td>

                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-900">{ro.newspaperName}</div>
                        <div className="flex items-center gap-2 mt-1">
                          <a
                            href={`tel:${ro.contactNumber}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-[11px] shadow-xs transition"
                            title="Click to direct call from phone"
                          >
                            <Phone className="h-3 w-3 fill-white" />
                            <span>Call: {ro.contactNumber || 'Dial'}</span>
                          </a>
                        </div>
                      </td>

                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleUpdateCallStatus(ro.roId, 'Confirmed')}
                            className={`px-2 py-0.5 rounded-lg text-[10px] font-semibold ${
                              ro.callConfirmationStatus === 'Confirmed'
                                ? 'bg-emerald-600 text-white'
                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                            }`}
                          >
                            Confirmed
                          </button>
                          <button
                            onClick={() => handleUpdateCallStatus(ro.roId, 'Pending')}
                            className={`px-2 py-0.5 rounded-lg text-[10px] font-semibold ${
                              ro.callConfirmationStatus === 'Pending'
                                ? 'bg-amber-500 text-white'
                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                            }`}
                          >
                            Pending
                          </button>
                        </div>
                      </td>

                      {/* Step 1: Published Toggle */}
                      <td className="px-4 py-3">
                        <button
                          onClick={() => handleTogglePublished(ro.id, ro.isPublished)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition ${
                            ro.isPublished
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                          }`}
                        >
                          <CheckCircle className={`h-3.5 w-3.5 ${ro.isPublished ? 'text-emerald-600' : 'text-slate-400'}`} />
                          {ro.isPublished ? 'Published in Print ✓' : 'Mark Published'}
                        </button>
                      </td>

                      {/* Step 2: Full Newspaper Voucher */}
                      <td className="px-4 py-3">
                        {ro.isFullNewspaperReceived ? (
                          <div className="text-[11px] font-bold text-purple-800 bg-purple-50 px-2.5 py-1 rounded-lg border border-purple-200 inline-flex items-center gap-1">
                            <Newspaper className="h-3 w-3 text-purple-600" />
                            <span>Full Hardcopy Received ({ro.voucherCopiesCount || 2} copies)</span>
                          </div>
                        ) : (
                          <span className="text-[11px] text-amber-600 font-medium">Physical Paper Awaited</span>
                        )}
                      </td>

                      {userRole !== 'staff' && (
                        <td className="px-4 py-3 font-bold text-slate-900">
                          ₹{ro.netPayable?.toLocaleString('en-IN')}
                        </td>
                      )}

                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => {
                            setActiveRo(ro);
                            setPaperBillNo(ro.newspaperBillNumber || '');
                            setPaperBillAmount(userRole !== 'staff' ? String(ro.newspaperBillAmount || ro.netPayable || '') : '');
                            setVoucherArchiveRef(ro.voucherArchiveRef || 'Rack A-1 / Box 04');
                          }}
                          className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold shadow-xs"
                        >
                          Receive Paper & Bill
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
              filtered.map((ro) => (
                <div key={ro.id} className="p-3.5 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-bold text-blue-600">{ro.roNumber}</span>
                      <span className="text-[10px] text-slate-400 block">{ro.woNumber}</span>
                    </div>
                    {userRole !== 'staff' && (
                      <span className="font-bold text-slate-900">₹{ro.netPayable?.toLocaleString('en-IN')}</span>
                    )}
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-slate-900 text-sm">{ro.newspaperName}</div>
                      <div className="text-[11px] text-slate-500">{ro.edition}</div>
                    </div>

                    {/* Direct Call Button on Mobile */}
                    <a
                      href={`tel:${ro.contactNumber}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-bold text-xs shadow-xs"
                    >
                      <Phone className="h-3.5 w-3.5 fill-white" />
                      <span>Call Now</span>
                    </a>
                  </div>

                  {/* 2-Step Progress Status */}
                  <div className="grid grid-cols-2 gap-1.5 pt-1.5 border-t border-slate-100">
                    <button
                      onClick={() => handleTogglePublished(ro.id, ro.isPublished)}
                      className={`py-1.5 px-2 rounded-xl text-[10px] font-bold text-center border ${
                        ro.isPublished
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : 'bg-slate-50 text-slate-500 border-slate-200'
                      }`}
                    >
                      Step 1: {ro.isPublished ? 'Published ✓' : 'Mark Published'}
                    </button>

                    <button
                      onClick={() => {
                        setActiveRo(ro);
                        setPaperBillNo(ro.newspaperBillNumber || '');
                        setPaperBillAmount(userRole !== 'staff' ? String(ro.newspaperBillAmount || ro.netPayable || '') : '');
                        setVoucherArchiveRef(ro.voucherArchiveRef || 'Rack A-1 / Box 04');
                      }}
                      className={`py-1.5 px-2 rounded-xl text-[10px] font-bold text-center border ${
                        ro.isFullNewspaperReceived
                          ? 'bg-purple-50 text-purple-800 border-purple-200'
                          : 'bg-slate-900 text-white border-slate-900 shadow-xs'
                      }`}
                    >
                      Step 2: {ro.isFullNewspaperReceived ? 'Full Paper In ✓' : 'Receive Paper'}
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Step 2: Full Newspaper Voucher & Official Invoice Modal */}
        {activeRo && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-3">
            <div className="bg-white rounded-2xl max-w-sm w-full p-4 shadow-2xl space-y-3 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between border-b pb-2">
                <div>
                  <span className="font-bold text-xs text-slate-900 block">Full Physical Newspaper Voucher</span>
                  <span className="text-[10px] text-slate-500">Government Fraud-Prevention Hardcopy</span>
                </div>
                <button onClick={() => setActiveRo(null)} className="text-slate-400 hover:text-slate-600">
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="text-[11px] text-slate-700 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                <div><strong>RO:</strong> {activeRo.roNumber}</div>
                <div><strong>Newspaper:</strong> {activeRo.newspaperName} ({activeRo.edition})</div>
              </div>

              <form onSubmit={handleSaveVoucherAndBill} className="space-y-2.5 text-xs">
                {/* Physical Verification Checkbox */}
                <div className="p-2.5 rounded-xl bg-purple-50/60 border border-purple-200 space-y-1">
                  <label className="flex items-start gap-2 cursor-pointer font-bold text-purple-900">
                    <input
                      type="checkbox"
                      checked={isFullNewspaperReceived}
                      onChange={(e) => setIsFullNewspaperReceived(e.target.checked)}
                      className="mt-0.5 rounded text-purple-600"
                    />
                    <span>Full Physical Newspaper (Hardcopy) Received</span>
                  </label>
                  <p className="text-[10px] text-purple-700 pl-5">
                    Entire original newspaper received to submit to government department.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-semibold text-slate-600 mb-0.5">Copies Count</label>
                    <input
                      type="number"
                      value={voucherCopiesCount}
                      onChange={(e) => setVoucherCopiesCount(Number(e.target.value))}
                      className="w-full rounded-xl border border-slate-200 p-2 font-semibold"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-600 mb-0.5">Physical Rack / Box</label>
                    <input
                      type="text"
                      value={voucherArchiveRef}
                      onChange={(e) => setVoucherArchiveRef(e.target.value)}
                      placeholder="Rack A-1"
                      className="w-full rounded-xl border border-slate-200 p-2"
                    />
                  </div>
                </div>

                {/* Newspaper Invoice Details */}
                <div>
                  <label className="block font-semibold text-slate-600 mb-0.5">Newspaper Bill / Invoice # *</label>
                  <input
                    type="text"
                    required
                    value={paperBillNo}
                    onChange={(e) => setPaperBillNo(e.target.value)}
                    placeholder="e.g. DB/2026/8941"
                    className="w-full rounded-xl border border-slate-200 p-2"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-semibold text-slate-600 mb-0.5">Bill Date</label>
                    <input
                      type="date"
                      value={paperBillDate}
                      onChange={(e) => setPaperBillDate(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 p-2"
                    />
                  </div>

                  {userRole !== 'staff' && (
                    <div>
                      <label className="block font-semibold text-slate-600 mb-0.5">Bill Amount (₹)</label>
                      <input
                        type="number"
                        value={paperBillAmount}
                        onChange={(e) => setPaperBillAmount(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 p-2 font-bold"
                      />
                    </div>
                  )}
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setActiveRo(null)}
                    className="px-3 py-1.5 border rounded-xl text-slate-600"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 bg-slate-900 text-white rounded-xl font-semibold shadow-xs"
                  >
                    Confirm & Save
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
