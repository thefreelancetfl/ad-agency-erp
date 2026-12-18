'use client';

import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { useToast } from '@/components/ToastProvider';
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
  Check,
  Upload,
  Image as ImageIcon,
} from 'lucide-react';
import { SkeletonTable, SkeletonCards } from '@/components/Skeleton';
import { getISTDateAndTime } from '@/lib/timezone';

export default function StaffTrackerPage() {
  const { toast } = useToast();
  const [ros, setRos] = useState<any[]>([]);
  const [userRole, setUserRole] = useState('staff');
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // 2-Step Full Newspaper Voucher & Bill Modal State
  const [activeRo, setActiveRo] = useState<any | null>(null);
  const [isFullNewspaperReceived, setIsFullNewspaperReceived] = useState(true);
  const [voucherCopiesCount, setVoucherCopiesCount] = useState(2);
  const [voucherArchiveRef, setVoucherArchiveRef] = useState('Rack A-1 / Archive Box 04');
  const [tearSheetUrl, setTearSheetUrl] = useState('');
  const [paperBillNo, setPaperBillNo] = useState('');
  const [paperBillDate, setPaperBillDate] = useState(() => getISTDateAndTime().date);
  const [paperBillAmount, setPaperBillAmount] = useState('');
  const [uploadingTearSheet, setUploadingTearSheet] = useState(false);

  const fetchData = async () => {
    try {
      const [billRes, meRes] = await Promise.all([
        fetch('/api/staff-tracker').then((r) => r.json()),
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
      const res = await fetch('/api/staff-tracker', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: billingId,
          isPublished: newStatus,
          publishedDate: newStatus ? getISTDateAndTime().date : null,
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
      const res = await fetch('/api/staff-tracker', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: activeRo.id,
          isPublished: 1, // Automatically marks published
          isFullNewspaperReceived: isFullNewspaperReceived ? 1 : 0,
          voucherCopiesCount: Number(voucherCopiesCount) || 2,
          voucherArchiveRef,
          tearSheetUrl: tearSheetUrl || undefined,
          newspaperBillNumber: paperBillNo,
          newspaperBillDate: paperBillDate,
          ...(paperBillAmount && Number(paperBillAmount) > 0
            ? { newspaperBillAmount: Number(paperBillAmount) }
            : {}),
          paymentStatus: isFullNewspaperReceived ? 'Verified' : undefined,
        }),
      });

      if (res.ok) {
        toast.success('Full physical newspaper voucher & bill successfully recorded.');
        setActiveRo(null);
        fetchData();
      } else {
        const d = await res.json().catch(() => ({}));
        toast.error(d.error || 'Failed to save voucher');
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
      <div className="space-y-4 md:space-y-6">
        {/* Header with macOS Traffic Lights */}
        <div className="neo-glass-card p-4 md:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5 mb-1">
              <span className="macos-dot macos-dot-red" />
              <span className="macos-dot macos-dot-yellow" />
              <span className="macos-dot macos-dot-green" />
              <span className="text-xs font-bold text-emerald-600 ml-1.5 flex items-center gap-1">
                <Phone className="h-3 w-3" />
                <span>Field Operations</span>
              </span>
            </div>
            <h1 className="text-lg md:text-xl font-bold text-slate-900 tracking-tight">Staff Follow-up & Physical Vouchers</h1>
            <p className="text-xs text-slate-500">Phone dialing, print verification & hardcopy full newspaper receiving</p>
          </div>
          <span className="text-xs font-bold px-3 py-1.5 badge-3d-purple rounded-full shadow-xs self-start sm:self-auto">
            Fraud Prevention: Full Hardcopies
          </span>
        </div>

        {/* Search */}
        <div className="neo-glass-card p-2 flex items-center gap-2">
          <Search className="h-4 w-4 text-slate-400 ml-2 shrink-0" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by RO #, newspaper name, phone number or WO #..."
            className="w-full text-xs outline-none bg-transparent placeholder-slate-400 font-medium px-2 py-1"
          />
        </div>

        {/* Desktop Table View inside VisionOS Glass Card */}
        <div className="hidden md:block neo-glass-card overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/70 border-b border-slate-100 text-slate-400 uppercase text-[10px] font-bold">
              <tr>
                <th className="px-4 py-3">RO #</th>
                <th className="px-4 py-3">Newspaper & Call</th>
                <th className="px-4 py-3">Call Confirmation</th>
                <th className="px-4 py-3">Step 1: Published</th>
                <th className="px-4 py-3">Step 2: Hardcopy Voucher</th>
                {userRole !== 'staff' && <th className="px-4 py-3">Net (₹)</th>}
                <th className="px-4 py-3 text-right">Receive Hardcopy</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="p-4">
                    <SkeletonTable rows={4} cols={7} />
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-400">No records found.</td>
                </tr>
              ) : (
                filtered.map((ro) => (
                  <tr key={ro.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="px-4 py-3 font-bold text-blue-600">
                      {ro.roNumber}
                      <span className="text-[10px] text-slate-400 block font-normal">{ro.woNumber}</span>
                    </td>

                    <td className="px-4 py-3">
                      <div className="font-bold text-slate-900">{ro.newspaperName}</div>
                      <div className="flex items-center gap-2 mt-1">
                        <a
                          href={`tel:${ro.contactNumber}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl badge-3d-green font-bold text-[11px] transition-transform active:scale-95"
                          title="Click to dial directly"
                        >
                          <Phone className="h-3 w-3 fill-white" />
                          <span>Call: {ro.contactNumber || 'Dial'}</span>
                        </a>
                      </div>
                    </td>

                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleUpdateCallStatus(ro.roId, 'Confirmed')}
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                            ro.callConfirmationStatus === 'Confirmed'
                              ? 'badge-3d-green'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          Confirmed
                        </button>
                        <button
                          onClick={() => handleUpdateCallStatus(ro.roId, 'Pending')}
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                            ro.callConfirmationStatus === 'Pending'
                              ? 'badge-3d-amber'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          Pending
                        </button>
                      </div>
                    </td>

                    {/* Step 1: Published in Print Toggle */}
                    <td className="px-4 py-3">
                      <button
                        onClick={() => handleTogglePublished(ro.id, ro.isPublished)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-[11px] font-bold transition-all cursor-pointer ${
                          ro.isPublished
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-xs'
                            : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                        }`}
                      >
                        <CheckCircle className={`h-3.5 w-3.5 ${ro.isPublished ? 'text-emerald-600' : 'text-slate-400'}`} />
                        <span>{ro.isPublished ? 'Published in Print ✓' : 'Mark Published'}</span>
                      </button>
                    </td>

                    {/* Step 2: Full Newspaper Voucher */}
                    <td className="px-4 py-3">
                      {ro.isFullNewspaperReceived ? (
                        <div className="text-[11px] font-bold text-purple-800 bg-purple-50 px-2.5 py-1 rounded-xl border border-purple-200/80 inline-flex items-center gap-1.5 shadow-xs">
                          <Newspaper className="h-3 w-3 text-purple-600" />
                          <span>Full Hardcopy Received ({ro.voucherCopiesCount || 2} copies)</span>
                        </div>
                      ) : (
                        <span className="text-[11px] text-amber-600 font-semibold">Physical Paper Awaited</span>
                      )}
                    </td>

                    {userRole !== 'staff' && (
                      <td className="px-4 py-3 font-extrabold text-slate-900">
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
                          setTearSheetUrl(ro.tearSheetUrl || '');
                        }}
                        className="neo-btn-primary px-3.5 py-1.5 text-xs font-bold shadow-xs cursor-pointer"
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

        {/* Mobile View: Distinct VisionOS Glass Cards (Zero Horizontal Scroll!) */}
        <div className="md:hidden space-y-3">
          {loading ? (
            <SkeletonCards count={3} />
          ) : filtered.length === 0 ? (
            <div className="neo-glass-card p-6 text-center text-slate-400 text-xs">No records found.</div>
          ) : (
            filtered.map((ro) => (
              <div key={ro.id} className="neo-glass-card p-4 space-y-3 text-xs">
                {/* Header row */}
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-extrabold text-xs text-blue-600">{ro.roNumber}</span>
                    <span className="text-[10px] text-slate-400 block font-normal">{ro.woNumber}</span>
                  </div>
                  {userRole !== 'staff' && (
                    <span className="font-extrabold text-sm text-slate-900">₹{ro.netPayable?.toLocaleString('en-IN')}</span>
                  )}
                </div>

                {/* Newspaper info and Direct Call button */}
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-bold text-slate-900 text-sm truncate">{ro.newspaperName}</div>
                    <div className="text-[11px] text-slate-500 font-medium truncate">{ro.edition}</div>
                  </div>

                  {/* Calling button with Glowing Direct Link */}
                  <a
                    href={`tel:${ro.contactNumber}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl badge-3d-green font-bold text-xs shadow-md active:scale-95 transition-all shrink-0"
                  >
                    <Phone className="h-3.5 w-3.5 fill-white" />
                    <span>Call Now</span>
                  </a>
                </div>

                {/* 2-Step Progress Status Action Buttons */}
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
                  <button
                    onClick={() => handleTogglePublished(ro.id, ro.isPublished)}
                    className={`py-2 px-2.5 rounded-xl text-[10px] font-bold text-center border transition-all cursor-pointer ${
                      ro.isPublished
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200 shadow-xs'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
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
                      setTearSheetUrl(ro.tearSheetUrl || '');
                    }}
                    className={`py-2 px-2.5 rounded-xl text-[10px] font-bold text-center border transition-all cursor-pointer ${
                      ro.isFullNewspaperReceived
                        ? 'bg-purple-50 text-purple-800 border-purple-200 shadow-xs'
                        : 'neo-btn-primary text-white border-slate-900'
                    }`}
                  >
                    Step 2: {ro.isFullNewspaperReceived ? 'Full Paper In ✓' : 'Receive Paper'}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Step 2: Full Newspaper Voucher & Official Invoice Modal */}
        {activeRo && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
            <div className="neo-glass-card max-w-sm w-full p-5 space-y-3.5 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between border-b pb-2.5">
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="macos-dot macos-dot-red" />
                    <span className="macos-dot macos-dot-yellow" />
                    <span className="macos-dot macos-dot-green" />
                  </div>
                  <div>
                    <span className="font-bold text-xs text-slate-900 block">Full Physical Voucher</span>
                    <span className="text-[10px] text-slate-500 font-medium">Government Hardcopy Audit Trail</span>
                  </div>
                </div>
                <button onClick={() => setActiveRo(null)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="text-xs text-slate-700 bg-slate-50/80 p-3 rounded-xl border border-slate-100 space-y-1">
                <div><strong>RO:</strong> {activeRo.roNumber}</div>
                <div><strong>Newspaper:</strong> {activeRo.newspaperName} ({activeRo.edition})</div>
              </div>

              <form onSubmit={handleSaveVoucherAndBill} className="space-y-3 text-xs">
                {/* Physical Hardcopy Checkbox */}
                <div className="p-3 rounded-xl bg-purple-50/70 border border-purple-200/80 space-y-1">
                  <label className="flex items-start gap-2 cursor-pointer font-bold text-purple-900">
                    <input
                      type="checkbox"
                      checked={isFullNewspaperReceived}
                      onChange={(e) => setIsFullNewspaperReceived(e.target.checked)}
                      className="mt-0.5 rounded text-purple-600"
                    />
                    <span>Full Physical Newspaper (Hardcopy) Received</span>
                  </label>
                  <p className="text-[10px] text-purple-700 pl-5 font-medium">
                    Entire authentic newspaper issue received to submit to government department.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Copies Count</label>
                    <input
                      type="number"
                      value={voucherCopiesCount}
                      onChange={(e) => setVoucherCopiesCount(Number(e.target.value))}
                      className="neo-recessed-well w-full p-2 font-bold"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Archive Rack / Box</label>
                    <input
                      type="text"
                      value={voucherArchiveRef}
                      onChange={(e) => setVoucherArchiveRef(e.target.value)}
                      placeholder="Rack A-1 / Folder 14"
                      className="neo-recessed-well w-full p-2 text-xs"
                    />
                  </div>
                </div>

                {/* Optional Tearsheet Photo Proof Upload + URL */}
                <div className="space-y-1.5">
                  <label className="block font-semibold text-slate-700">Tearsheet Photo / PDF Proof (Upload or Link)</label>
                  <div className="flex gap-1.5 items-center">
                    <input
                      type="text"
                      value={tearSheetUrl}
                      onChange={(e) => setTearSheetUrl(e.target.value)}
                      placeholder="/api/uploads/... or https://.../ro_scan.jpg"
                      className="neo-recessed-well flex-1 p-2 text-xs"
                    />
                    <label className="px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold cursor-pointer shrink-0 inline-flex items-center gap-1">
                      <Upload className="h-3.5 w-3.5" />
                      <span>{uploadingTearSheet ? 'Uploading...' : 'Upload File'}</span>
                      <input
                        type="file"
                        accept="image/*,.pdf"
                        disabled={uploadingTearSheet}
                        onChange={async (e) => {
                          const f = e.target.files?.[0];
                          e.target.value = '';
                          if (!f) return;
                          setUploadingTearSheet(true);
                          try {
                            const fd = new FormData();
                            fd.append('file', f);
                            fd.append('subDir', 'tearsheets');
                            const upRes = await fetch('/api/upload', { method: 'POST', body: fd });
                            const upData = await upRes.json();
                            if (!upRes.ok || !upData?.url) throw new Error(upData.error || 'Upload failed');
                            setTearSheetUrl(upData.url);
                            toast.success('Tearsheet uploaded successfully!');
                          } catch (err: any) {
                            toast.error(err.message || 'Tearsheet upload failed');
                          } finally {
                            setUploadingTearSheet(false);
                          }
                        }}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                {/* Newspaper Bill Details */}
                <div className="pt-2 border-t border-slate-100 space-y-2">
                  <span className="font-bold text-slate-800 text-[11px] block">Newspaper Bill / Invoice Details</span>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block font-semibold text-slate-600 mb-0.5">Bill Number</label>
                      <input
                        type="text"
                        value={paperBillNo}
                        onChange={(e) => setPaperBillNo(e.target.value)}
                        placeholder="e.g. DB/2026/102"
                        className="neo-recessed-well w-full p-2"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-600 mb-0.5">Bill Date</label>
                      <input
                        type="date"
                        value={paperBillDate}
                        onChange={(e) => setPaperBillDate(e.target.value)}
                        className="neo-recessed-well w-full p-2"
                      />
                    </div>
                  </div>

                  {userRole !== 'staff' && (
                    <div>
                      <label className="block font-semibold text-slate-600 mb-0.5">Bill Amount (₹)</label>
                      <input
                        type="number"
                        value={paperBillAmount}
                        onChange={(e) => setPaperBillAmount(e.target.value)}
                        placeholder={`Expected: ₹${activeRo.netPayable}`}
                        className="neo-recessed-well w-full p-2 font-bold text-slate-900"
                      />
                    </div>
                  )}
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setActiveRo(null)}
                    className="px-3.5 py-2 border border-slate-200 rounded-xl text-slate-600 font-medium hover:bg-slate-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="neo-btn-primary px-4 py-2 text-xs font-bold shadow-xs cursor-pointer"
                  >
                    Save Verification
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
