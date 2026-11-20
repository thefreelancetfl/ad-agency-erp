'use client';

import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import {
  PhoneCall,
  CheckCircle,
  Clock,
  Upload,
  Search,
  X,
} from 'lucide-react';

export default function StaffTrackerPage() {
  const [ros, setRos] = useState<any[]>([]);
  const [userRole, setUserRole] = useState('staff');
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const [activeRo, setActiveRo] = useState<any | null>(null);
  const [tearSheetUrl, setTearSheetUrl] = useState('');
  const [paperBillNo, setPaperBillNo] = useState('');
  const [paperBillAmount, setPaperBillAmount] = useState('');

  const fetchData = async () => {
    try {
      const [rosRes, meRes] = await Promise.all([
        fetch('/api/ros').then((r) => r.json()),
        fetch('/api/auth/me').then((r) => r.json()),
      ]);
      setRos(rosRes.runOrders || []);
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

  const handleUpdateCallStatus = async (roId: number, status: string) => {
    try {
      const res = await fetch(`/api/ros/${roId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ callConfirmationStatus: status }),
      });
      if (res.ok) {
        setRos((prev) =>
          prev.map((r) => (r.id === roId ? { ...r, callConfirmationStatus: status } : r))
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveTearSheet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRo) return;

    try {
      const res = await fetch('/api/billing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roId: activeRo.id,
          tearSheetUrl: tearSheetUrl || '/uploads/cuttings/sample.jpg',
          newspaperBillNumber: paperBillNo,
          newspaperBillAmount: Number(paperBillAmount) || 0,
          paymentStatus: 'Verified',
        }),
      });

      if (res.ok) {
        alert('Tear sheet & bill saved.');
        setActiveRo(null);
        setTearSheetUrl('');
        setPaperBillNo('');
        setPaperBillAmount('');
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filtered = ros.filter(
    (r) =>
      r.roNumber.toLowerCase().includes(search.toLowerCase()) ||
      r.newspaperName.toLowerCase().includes(search.toLowerCase()) ||
      (r.contactNumber && r.contactNumber.includes(search))
  );

  return (
    <DashboardLayout>
      <div className="space-y-4">
        {/* Header */}
        <div className="apple-glass rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-lg font-bold text-slate-900 tracking-tight">Staff Call Tracker</h1>
            <p className="text-xs text-slate-500">Phone confirmations & tear sheet cutting verification</p>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 bg-emerald-50 text-emerald-700 rounded-full border border-emerald-200 self-start sm:self-auto">
            100% Verification Goal
          </span>
        </div>

        {/* Search */}
        <div className="apple-glass rounded-xl p-2.5 flex items-center gap-2">
          <Search className="h-4 w-4 text-slate-400 ml-1.5 shrink-0" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search RO, newspaper or phone..."
            className="w-full text-xs outline-none bg-transparent placeholder-slate-400"
          />
        </div>

        {/* List Container: Desktop Table + Mobile Cards */}
        <div className="apple-glass rounded-2xl overflow-hidden">
          {/* Desktop Table View */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/50 text-slate-400 uppercase text-[10px] font-bold">
                <tr>
                  <th className="px-4 py-2.5">RO #</th>
                  <th className="px-4 py-2.5">Newspaper & Contact</th>
                  <th className="px-4 py-2.5">Release Date</th>
                  <th className="px-4 py-2.5">Size</th>
                  <th className="px-4 py-2.5">Call Status</th>
                  {userRole !== 'staff' && <th className="px-4 py-2.5">Net (₹)</th>}
                  <th className="px-4 py-2.5 text-right">Tear Sheet</th>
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
                      <td className="px-4 py-3 font-bold text-blue-600">{ro.roNumber}</td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-900">{ro.newspaperName}</div>
                        <a href={`tel:${ro.contactNumber}`} className="text-[11px] text-emerald-700 font-medium hover:underline flex items-center gap-1 mt-0.5">
                          <PhoneCall className="h-2.5 w-2.5" />
                          {ro.contactNumber || '—'}
                        </a>
                      </td>
                      <td className="px-4 py-3 text-slate-800 font-medium">{ro.targetDate}</td>
                      <td className="px-4 py-3 text-slate-600">{ro.totalSizeSqCm} sq cm</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleUpdateCallStatus(ro.id, 'Confirmed')}
                            className={`px-2 py-0.5 rounded-lg text-[11px] font-semibold flex items-center gap-1 ${
                              ro.callConfirmationStatus === 'Confirmed'
                                ? 'bg-emerald-600 text-white'
                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                            }`}
                          >
                            <CheckCircle className="h-3 w-3" /> Confirmed
                          </button>
                          <button
                            onClick={() => handleUpdateCallStatus(ro.id, 'Pending')}
                            className={`px-2 py-0.5 rounded-lg text-[11px] font-semibold flex items-center gap-1 ${
                              ro.callConfirmationStatus === 'Pending'
                                ? 'bg-amber-500 text-white'
                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                            }`}
                          >
                            <Clock className="h-3 w-3" /> Pending
                          </button>
                        </div>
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
                            setPaperBillAmount(userRole !== 'staff' ? String(ro.netPayable || '') : '');
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold"
                        >
                          <Upload className="h-3 w-3" /> Upload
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
                    <span className="font-bold text-blue-600">{ro.roNumber}</span>
                    <span className="text-slate-500 text-[11px]">{ro.targetDate}</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-slate-900">{ro.newspaperName}</div>
                      <a href={`tel:${ro.contactNumber}`} className="text-emerald-700 font-semibold text-[11px] flex items-center gap-1 mt-0.5">
                        <PhoneCall className="h-3 w-3" />
                        {ro.contactNumber || 'No phone'}
                      </a>
                    </div>

                    <button
                      onClick={() => {
                        setActiveRo(ro);
                        setPaperBillAmount(userRole !== 'staff' ? String(ro.netPayable || '') : '');
                      }}
                      className="px-2.5 py-1 rounded-xl bg-slate-900 text-white text-[11px] font-semibold"
                    >
                      Upload Cutting
                    </button>
                  </div>

                  <div className="flex items-center justify-between pt-1 border-t border-slate-100">
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleUpdateCallStatus(ro.id, 'Confirmed')}
                        className={`px-2 py-0.5 rounded-lg text-[10px] font-semibold ${
                          ro.callConfirmationStatus === 'Confirmed'
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        Confirmed
                      </button>
                      <button
                        onClick={() => handleUpdateCallStatus(ro.id, 'Pending')}
                        className={`px-2 py-0.5 rounded-lg text-[10px] font-semibold ${
                          ro.callConfirmationStatus === 'Pending'
                            ? 'bg-amber-500 text-white'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        Pending
                      </button>
                    </div>

                    {userRole !== 'staff' && (
                      <span className="font-bold text-slate-900">
                        ₹{ro.netPayable?.toLocaleString('en-IN')}
                      </span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Upload Modal */}
        {activeRo && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
            <div className="bg-white rounded-2xl max-w-sm w-full p-4 shadow-xl space-y-3">
              <div className="flex items-center justify-between border-b pb-2">
                <span className="font-bold text-xs text-slate-900">Upload Tear Sheet</span>
                <button onClick={() => setActiveRo(null)} className="text-slate-400 hover:text-slate-600">
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="text-[11px] text-slate-600 bg-slate-50 p-2 rounded-xl">
                <div><strong>RO:</strong> {activeRo.roNumber}</div>
                <div><strong>Paper:</strong> {activeRo.newspaperName}</div>
              </div>

              <form onSubmit={handleSaveTearSheet} className="space-y-2.5 text-xs">
                <div>
                  <label className="block font-medium text-slate-600 mb-0.5">Tear Sheet Image URL *</label>
                  <input
                    type="text"
                    required
                    value={tearSheetUrl}
                    onChange={(e) => setTearSheetUrl(e.target.value)}
                    placeholder="/uploads/cuttings/tear_sheet.jpg"
                    className="w-full rounded-xl border border-slate-200 p-2"
                  />
                </div>

                <div>
                  <label className="block font-medium text-slate-600 mb-0.5">Newspaper Bill Number</label>
                  <input
                    type="text"
                    value={paperBillNo}
                    onChange={(e) => setPaperBillNo(e.target.value)}
                    placeholder="e.g. DB/2026/9482"
                    className="w-full rounded-xl border border-slate-200 p-2"
                  />
                </div>

                {userRole !== 'staff' && (
                  <div>
                    <label className="block font-medium text-slate-600 mb-0.5">Bill Amount (₹)</label>
                    <input
                      type="number"
                      value={paperBillAmount}
                      onChange={(e) => setPaperBillAmount(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 p-2 font-bold"
                    />
                  </div>
                )}

                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setActiveRo(null)}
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
