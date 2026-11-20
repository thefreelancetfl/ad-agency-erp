'use client';

import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import {
  PhoneCall,
  CheckCircle,
  Clock,
  PhoneOff,
  Upload,
  Receipt,
  Search,
  ExternalLink,
  MessageSquare,
  FileCheck,
} from 'lucide-react';

export default function StaffTrackerPage() {
  const [ros, setRos] = useState<any[]>([]);
  const [userRole, setUserRole] = useState('staff');
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  // Upload Cutting Modal State
  const [activeRoForTearSheet, setActiveRoForTearSheet] = useState<any | null>(null);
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
    setUpdatingId(roId);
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
    } finally {
      setUpdatingId(null);
    }
  };

  const handleSaveTearSheet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRoForTearSheet) return;

    try {
      const res = await fetch('/api/billing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roId: activeRoForTearSheet.id,
          tearSheetUrl: tearSheetUrl || '/uploads/cuttings/sample_tear_sheet.jpg',
          newspaperBillNumber: paperBillNo,
          newspaperBillAmount: Number(paperBillAmount) || 0,
          paymentStatus: 'Verified',
        }),
      });

      if (res.ok) {
        alert('अखबार की कटिंग (Tear Sheet) एवं बिल सफलतापूर्वक दर्ज हुआ!');
        setActiveRoForTearSheet(null);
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
      r.edition.toLowerCase().includes(search.toLowerCase()) ||
      (r.contactNumber && r.contactNumber.includes(search))
  );

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              स्टाफ कॉलिंग ट्रैकर एवं अखबारी कटिंग (Tear Sheet)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              अखबारों को फोन करके प्रकाशन कन्फर्म करें और छपने के बाद कटिंग व बिल अपलोड करें
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold px-3 py-1 bg-emerald-50 text-emerald-800 rounded-full border border-emerald-200">
              कन्फर्मेशन लक्ष्य: 100%
            </span>
          </div>
        </div>

        {/* Search */}
        <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-xs flex items-center gap-2">
          <Search className="h-4 w-4 text-slate-400 ml-2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="RO नंबर, अखबार का नाम या फोन नंबर से खोजें..."
            className="w-full text-xs md:text-sm outline-none bg-transparent placeholder-slate-400"
          />
        </div>

        {/* Staff Table */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs md:text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase text-[11px] font-bold">
                <tr>
                  <th className="px-4 py-3">RO संख्या</th>
                  <th className="px-4 py-3">अखबार व संपर्क</th>
                  <th className="px-4 py-3">प्रकाशन तिथि</th>
                  <th className="px-4 py-3">विज्ञापन आकार</th>
                  <th className="px-4 py-3">कॉल कन्फर्मेशन स्थिति</th>
                  {userRole !== 'staff' && (
                    <th className="px-4 py-3">अखबार राशि (Net)</th>
                  )}
                  <th className="px-4 py-3 text-right">कटिंग (Tear Sheet)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-slate-500">लोड हो रहा है...</td>
                  </tr>
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-slate-500">कोई रिकॉर्ड नहीं मिला।</td>
                  </tr>
                ) : (
                  filtered.map((ro) => (
                    <tr key={ro.id} className="hover:bg-slate-50/80 transition">
                      <td className="px-4 py-3.5 font-bold text-blue-600">
                        {ro.roNumber}
                        <div className="text-[10px] text-slate-400">WO: {ro.woNumber}</div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-bold text-slate-900">{ro.newspaperName}</div>
                        <div className="text-[11px] text-slate-500">{ro.edition} ({ro.language})</div>
                        <div className="flex items-center gap-1.5 mt-1 font-semibold text-emerald-700">
                          <PhoneCall className="h-3 w-3" />
                          <a href={`tel:${ro.contactNumber}`} className="hover:underline">
                            {ro.contactNumber || 'फोन नंबर उपलब्ध नहीं'}
                          </a>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-slate-800 whitespace-nowrap">
                        {ro.targetDate}
                      </td>
                      <td className="px-4 py-3.5 text-slate-600">
                        {ro.totalSizeSqCm} sq cm ({ro.position})
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleUpdateCallStatus(ro.id, 'Confirmed')}
                            className={`px-2.5 py-1 rounded-md text-xs font-bold transition flex items-center gap-1 ${
                              ro.callConfirmationStatus === 'Confirmed'
                                ? 'bg-emerald-600 text-white shadow-xs'
                                : 'bg-slate-100 hover:bg-emerald-50 text-slate-700 border border-slate-200'
                            }`}
                          >
                            <CheckCircle className="h-3.5 w-3.5" />
                            कन्फर्म
                          </button>

                          <button
                            type="button"
                            onClick={() => handleUpdateCallStatus(ro.id, 'Pending')}
                            className={`px-2.5 py-1 rounded-md text-xs font-bold transition flex items-center gap-1 ${
                              ro.callConfirmationStatus === 'Pending'
                                ? 'bg-amber-500 text-white shadow-xs'
                                : 'bg-slate-100 hover:bg-amber-50 text-slate-700 border border-slate-200'
                            }`}
                          >
                            <Clock className="h-3.5 w-3.5" />
                            लंबित
                          </button>
                        </div>
                      </td>

                      {/* Financial Restricted Column */}
                      {userRole !== 'staff' && (
                        <td className="px-4 py-3.5 font-bold text-slate-900">
                          ₹{ro.netPayable?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </td>
                      )}

                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => {
                            setActiveRoForTearSheet(ro);
                            setPaperBillNo('');
                            setPaperBillAmount(userRole !== 'staff' ? String(ro.netPayable || '') : '');
                          }}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs border border-blue-200 transition"
                        >
                          <Upload className="h-3.5 w-3.5" />
                          कटिंग व बिल अपलोड
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Upload Tear Sheet Modal */}
        {activeRoForTearSheet && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
              <div className="flex items-center justify-between border-b pb-3">
                <div className="flex items-center gap-2">
                  <FileCheck className="h-5 w-5 text-blue-600" />
                  <h3 className="font-bold text-slate-900">अखबार की कटिंग (Tear Sheet) अपलोड</h3>
                </div>
                <button onClick={() => setActiveRoForTearSheet(null)} className="text-slate-400 hover:text-slate-600">
                  ✕
                </button>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl text-xs space-y-1">
                <div><strong>RO नंबर:</strong> {activeRoForTearSheet.roNumber}</div>
                <div><strong>अखबार:</strong> {activeRoForTearSheet.newspaperName} ({activeRoForTearSheet.edition})</div>
                <div><strong>प्रकाशन तिथि:</strong> {activeRoForTearSheet.targetDate}</div>
              </div>

              <form onSubmit={handleSaveTearSheet} className="space-y-3 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    अखबार की स्कैन/फोटो (Tear Sheet URL) *
                  </label>
                  <input
                    type="text"
                    required
                    value={tearSheetUrl}
                    onChange={(e) => setTearSheetUrl(e.target.value)}
                    placeholder="/uploads/cuttings/dainik_bhaskar_p4.jpg"
                    className="w-full rounded-lg border border-slate-300 p-2.5 text-sm"
                  />
                  <p className="text-[10px] text-slate-400 mt-1">
                    (लोकल फ़ोल्डर या क्लाउड R2/S3 से अपलोड की गई लिंक)
                  </p>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    अखबार का इनवॉइस / बिल नंबर
                  </label>
                  <input
                    type="text"
                    value={paperBillNo}
                    onChange={(e) => setPaperBillNo(e.target.value)}
                    placeholder="उदा. DB/BPL/2026/9482"
                    className="w-full rounded-lg border border-slate-300 p-2 text-sm"
                  />
                </div>

                {userRole !== 'staff' && (
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      अखबार का बिल अमाउंट (₹)
                    </label>
                    <input
                      type="number"
                      value={paperBillAmount}
                      onChange={(e) => setPaperBillAmount(e.target.value)}
                      placeholder="बिल राशि"
                      className="w-full rounded-lg border border-slate-300 p-2 text-sm font-bold text-slate-900"
                    />
                  </div>
                )}

                <div className="flex justify-end gap-2 pt-3">
                  <button
                    type="button"
                    onClick={() => setActiveRoForTearSheet(null)}
                    className="px-4 py-2 border rounded-lg"
                  >
                    रद्द करें
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700"
                  >
                    सत्यापित करें एवं सहेजें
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
