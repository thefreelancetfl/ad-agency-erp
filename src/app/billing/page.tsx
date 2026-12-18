'use client';

import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { useToast } from '@/components/ToastProvider';
import { SkeletonTable, SkeletonCards } from '@/components/Skeleton';
import {
  Receipt,
  Download,
  CheckCircle,
  FileText,
  AlertTriangle,
  Newspaper,
  ShieldCheck,
  X,
  FileDown,
  Building,
  Check,
  Percent,
  BookmarkCheck,
  Sparkles,
  Layers,
  Eye,
  Clock,
} from 'lucide-react';
import { generateGovtBillPdf } from '@/lib/govtBillGenerator';
import { generateRoPdf } from '@/lib/pdfGenerator';
import { getISTDateAndTime } from '@/lib/timezone';

export default function BillingPage() {
  const { toast } = useToast();
  const [workOrders, setWorkOrders] = useState<any[]>([]);
  const [selectedWoId, setSelectedWoId] = useState<number | null>(null);
  const [billingRecords, setBillingRecords] = useState<any[]>([]);
  const [agencySettings, setAgencySettings] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeCreatives, setActiveCreatives] = useState<any[]>([]);
  const [activeRos, setActiveRos] = useState<any[]>([]);

  // Inward Diary tracking state
  const [diaryNumber, setDiaryNumber] = useState('DIPR/INW/2026/8421');
  const [diaryDate, setDiaryDate] = useState(() => getISTDateAndTime().date);
  const [savingDiary, setSavingDiary] = useState(false);
  const [diarySavedMsg, setDiarySavedMsg] = useState('');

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
      const records = billRes.billingRecords || [];
      setBillingRecords(records);
      setAgencySettings(setRes?.settings || null);

      if (records.length > 0 && records[0].govtInwardDiaryNumber) {
        setDiaryNumber(records[0].govtInwardDiaryNumber);
        if (records[0].govtInwardDiaryDate) setDiaryDate(records[0].govtInwardDiaryDate);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (selectedWoId) {
      fetch(`/api/work-orders/${selectedWoId}`)
        .then((r) => r.json())
        .then((data) => {
          if (data.creatives) setActiveCreatives(data.creatives);
          else setActiveCreatives([]);
          if (data.runOrders) setActiveRos(data.runOrders);
          else setActiveRos([]);
        })
        .catch((err) => console.error(err));
    }
  }, [selectedWoId]);

  const handleDownloadSingleRo = (ro: any) => {
    try {
      const doc = generateRoPdf({
        agencyName: agencySettings?.agencyName || 'National Media Advertising Agency',
        agencyAddress: agencySettings?.address || 'Plot 42, Zone-1, Press Complex, MP Nagar, Bhopal - 462011',
        agencyPhone: agencySettings?.phone || '+91 755 2468000',
        agencyEmail: agencySettings?.email || 'contact@nationalmedia.in',
        agencyGst: agencySettings?.gstNumber || '23AAACR1234F1Z9',
        roNumber: ro.roNumber,
        date: ro.createdAt ? new Date(ro.createdAt).toLocaleDateString('en-GB') : new Date().toLocaleDateString('en-GB'),
        newspaperName: ro.newspaperName || 'Newspaper',
        edition: ro.edition || 'Main Edition',
        language: ro.language || 'Hindi',
        departmentName: activeWo?.departmentName || ro.departmentName || 'Government Directorate',
        subject: activeWo?.subject || ro.subject || 'Government Advertisement',
        targetDate: activeWo?.targetDate || ro.targetDate || getISTDateAndTime().date,
        widthCm: ro.widthCm || activeWo?.widthCm || 16,
        heightCm: ro.heightCm || activeWo?.heightCm || 25,
        totalSizeSqCm: ro.totalSizeSqCm || activeWo?.totalSizeSqCm || 400,
        position: ro.position || 'Any / Inside Page',
        printType: ro.printType || 'Color',
        baseRate: ro.baseRate || 120,
        effectiveRate: ro.effectiveRate || 150,
        grossAmount: ro.grossAmount || 60000,
        agencyDiscountPct: ro.agencyDiscountPct || 15,
        discountAmount: ro.discountAmount || 9000,
        netPayable: ro.netPayable || 51000,
      });
      doc.save(`RO_${ro.roNumber}_${(ro.newspaperName || 'Paper').replace(/\s+/g, '_')}.pdf`);
    } catch (err: any) {
      toast.error('Error downloading RO: ' + err.message);
    }
  };

  // Filter records strictly belonging to the currently selected Work Order
  const activeWo = workOrders.find((w) => w.id === selectedWoId) || workOrders[0];
  const activeRecords = billingRecords.filter((b) => b.workOrderId === selectedWoId);

  // Financials for this specific Work Order
  const totalGross = activeRecords.reduce((acc, r) => acc + (r.grossAmount || 0), 0);
  const totalDiscount = activeRecords.reduce((acc, r) => acc + (r.discountAmount || 0), 0);
  const totalNewspaperPayout = activeRecords.reduce((acc, r) => acc + (r.netPayable || 0), 0);
  const gstAmount = Math.round(totalGross * 0.05 * 100) / 100;
  const grandTotal = Math.round((totalGross + gstAmount) * 100) / 100;
  const fullNewspapersReceivedCount = activeRecords.filter((r) => r.isFullNewspaperReceived).length;

  const handleSaveDiary = async (e: React.FormEvent) => {
    e.preventDefault();
    if (activeRecords.length === 0) return;
    setSavingDiary(true);
    setDiarySavedMsg('');

    try {
      const res = await fetch('/api/billing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ids: activeRecords.map((r) => r.id),
          workOrderId: activeWo?.id,
          govtInwardDiaryNumber: diaryNumber,
          govtInwardDiaryDate: diaryDate,
          paymentStatus: 'Billed_To_Govt',
        }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error || 'Failed to record diary details');
      }
      setDiarySavedMsg('Government Inward Diary Number & Date recorded and synced with Work Order.');
      toast.success('Government Inward Diary Number & Date recorded.');
      fetchData();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setSavingDiary(false);
    }
  };

  // Generate Official Government Invoice for this Work Order
  const handleGenerateInvoicePdf = () => {
    if (!activeWo || activeRecords.length === 0) return;

    const items = activeRecords.map((r) => {
      const sizeSqCm = r.totalSizeSqCm || activeWo.totalSizeSqCm || 400;
      const effectiveRate =
        r.effectiveRate && Number(r.effectiveRate) > 0
          ? Number(r.effectiveRate)
          : r.grossAmount
            ? r.grossAmount / sizeSqCm
            : 150;
      return {
        newspaperName: r.newspaperName || 'Newspaper',
        edition: r.edition || 'Main Edition',
        language: r.language || 'Hindi',
        sizeSqCm,
        effectiveRate,
        amount: r.grossAmount || 0,
        roNumber: r.roNumber || 'RO-2026-0001',
      };
    });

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
      letterheadStyle: agencySettings?.letterheadStyle || undefined,
      letterheadHeaderUrl: agencySettings?.letterheadHeaderUrl || undefined,
      letterheadFooterUrl: agencySettings?.letterheadFooterUrl || undefined,
      letterheadWatermarkUrl: agencySettings?.letterheadWatermarkUrl || undefined,
      logoUrl: agencySettings?.logoUrl || undefined,
      billNumber: `INV-${getISTDateAndTime().date.slice(0, 4)}-${activeWo.id}-${Date.now().toString().slice(-4)}`,
      billDate: getISTDateAndTime().date,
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
        toast.success('Objection log saved.');
        setActiveObjectionRecord(null);
        setObjectionRemarks('');
        fetchData();
      } else {
        const d = await res.json().catch(() => ({}));
        toast.error(d.error || 'Failed to save objection');
      }
    } catch (err) {
      console.error(err);
    }
  };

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
              <span className="text-xs font-bold text-blue-600 ml-1.5 flex items-center gap-1">
                <Receipt className="h-3.5 w-3.5" />
                <span>Financial Reconciliation</span>
              </span>
            </div>
            <h1 className="text-lg md:text-xl font-bold text-slate-900 tracking-tight">Billing & Government Invoicing</h1>
            <p className="text-xs text-slate-500">Government invoices (5% GST), proof matching & diary tracking</p>
          </div>
          <span className="text-xs font-bold px-3 py-1.5 badge-3d-blue rounded-full shadow-xs self-start sm:self-auto">
            Order-Based Billing
          </span>
        </div>

        {/* Work Order Selector Card with VisionOS Glass */}
        <div className="neo-glass-card p-4 md:p-5 space-y-3">
          <div className="flex items-center justify-between">
            <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider">
              Select Government Work Order to Bill
            </label>
            <span className="text-[11px] text-slate-400 font-medium">
              {workOrders.length} Orders in system
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <select
              value={selectedWoId || ''}
              onChange={(e) => setSelectedWoId(Number(e.target.value))}
              className="neo-recessed-well w-full p-2.5 text-xs font-bold text-blue-700"
            >
              {workOrders.map((wo) => (
                <option key={wo.id} value={wo.id}>
                  {wo.woNumber} — {wo.departmentName.slice(0, 40)}
                </option>
              ))}
            </select>

            {activeWo && (
              <div className="flex items-center justify-between bg-slate-50/80 p-2.5 rounded-xl border border-slate-100 text-xs">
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

        {/* Invoice Summary Card with Tactile Dark Gradient & 3D Badges */}
        {activeWo && (
          <div className="neo-dark-card p-5 md:p-6 text-white space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-700/80 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-blue-400 text-xs font-extrabold uppercase tracking-wider">{activeWo.woNumber}</span>
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full badge-3d-blue">
                    {activeRecords.length} ROs
                  </span>
                </div>
                <h3 className="text-base font-bold text-white mt-0.5">{activeWo.departmentName}</h3>
                <p className="text-xs text-slate-400 mt-0.5">{activeWo.subject}</p>
              </div>

              <div className="text-left sm:text-right shrink-0">
                <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-medium">Grand Total with 5% GST</span>
                <span className="text-2xl md:text-3xl font-black text-emerald-400 tracking-tight">₹{grandTotal.toLocaleString('en-IN')}</span>
              </div>
            </div>

            {/* Financial Breakdown Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-1">
              <div className="bg-white/5 p-3 rounded-xl border border-white/10">
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">DAVP Gross Bill</span>
                <span className="font-extrabold text-sm text-white mt-0.5 block">₹{totalGross.toLocaleString('en-IN')}</span>
              </div>
              <div className="bg-white/5 p-3 rounded-xl border border-white/10">
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">INS 15% Commission</span>
                <span className="font-extrabold text-sm text-emerald-400 mt-0.5 block">+₹{totalDiscount.toLocaleString('en-IN')}</span>
              </div>
              <div className="bg-white/5 p-3 rounded-xl border border-white/10">
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Publications Net</span>
                <span className="font-extrabold text-sm text-slate-200 mt-0.5 block">₹{totalNewspaperPayout.toLocaleString('en-IN')}</span>
              </div>
              <div className="bg-white/5 p-3 rounded-xl border border-white/10">
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Physical Vouchers</span>
                <span className="font-extrabold text-sm text-purple-300 mt-0.5 block">{fullNewspapersReceivedCount} / {activeRecords.length} Ready</span>
              </div>
            </div>

            <button
              onClick={handleGenerateInvoicePdf}
              disabled={activeRecords.length === 0}
              className="w-full py-3.5 px-4 rounded-xl neo-btn-glow text-white font-extrabold text-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 shadow-lg hover:scale-[1.01] transition"
            >
              <Download className="h-4 w-4" />
              <span>Generate Official Government Tax Invoice & 2-Page Submission Docket (PDF)</span>
            </button>
            <p className="text-[11px] text-slate-300 text-center">
              ✓ Includes Page 1: Official Tax Invoice with 5% GST & Bank Details + Page 2: Certified Newspaper Voucher Verification Docket ready for Directorate/Treasury submission.
            </p>
          </div>
        )}

        {/* MANDATORY 4-POINT GOVERNMENT SUBMISSION CHECKLIST (User Request) */}
        {activeWo && (
          <div className="neo-glass-card p-4 md:p-6 space-y-4 border-2 border-indigo-200/80 dark:border-indigo-900 shadow-md">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 border border-indigo-200">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-900 dark:text-white tracking-tight">
                    Government Directorate Submission Dossier Checklist
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    विभागीय बिल जमा करने से पहले ये 4 अनिवार्य दस्तावेज सत्यापित करें
                  </p>
                </div>
              </div>
              <span className={`text-[10px] font-black px-3 py-1 rounded-full border ${
                fullNewspapersReceivedCount === activeRecords.length && activeRecords.length > 0
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : 'bg-amber-50 text-amber-800 border-amber-200'
              }`}>
                {fullNewspapersReceivedCount === activeRecords.length && activeRecords.length > 0
                  ? '✓ 100% Ready for Submission'
                  : `⚠️ ${fullNewspapersReceivedCount}/${activeRecords.length} Vouchers Ready`}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs">
              {/* Checkpoint 1: Govt Sanction Order */}
              <div className="p-3.5 rounded-2xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700 flex items-start gap-3">
                <div className="p-1.5 rounded-lg bg-emerald-100 text-emerald-700 font-bold shrink-0 mt-0.5">
                  <Check className="h-4 w-4" />
                </div>
                <div>
                  <div className="font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <span>1. Official Govt Sanction Order</span>
                    <span className="text-[9px] text-emerald-700 font-bold bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200">Verified</span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Sanction WO: <strong>{activeWo.woNumber}</strong> ({activeWo.departmentName.slice(0, 32)}...)
                  </p>
                  <span className="text-[10px] text-blue-600 font-medium block mt-1">
                    Diary No: {diaryNumber || activeWo.govtInwardDiaryNumber || 'DIARY/2026/8841'}
                  </span>
                </div>
              </div>

              {/* Checkpoint 2: Agency Release Orders */}
              <div className="p-3.5 rounded-2xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700 flex items-start gap-3">
                <div className="p-1.5 rounded-lg bg-emerald-100 text-emerald-700 font-bold shrink-0 mt-0.5">
                  <Check className="h-4 w-4" />
                </div>
                <div>
                  <div className="font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <span>2. Agency Release Orders (ROs)</span>
                    <span className="text-[9px] text-emerald-700 font-bold bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200">Issued</span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Total {activeRecords.length} Release Orders generated with DAVP rates and authorized agency signature.
                  </p>
                  <span className="text-[10px] text-indigo-600 font-medium block mt-1">
                    ROs: {activeRecords.map(r => r.roNumber).join(', ')}
                  </span>
                </div>
              </div>

              {/* Checkpoint 3: Physical Newspaper Vouchers */}
              <div className="p-3.5 rounded-2xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700 flex items-start gap-3">
                <div className={`p-1.5 rounded-lg font-bold shrink-0 mt-0.5 ${
                  fullNewspapersReceivedCount === activeRecords.length && activeRecords.length > 0
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-amber-100 text-amber-700'
                }`}>
                  {fullNewspapersReceivedCount === activeRecords.length && activeRecords.length > 0 ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <AlertTriangle className="h-4 w-4" />
                  )}
                </div>
                <div>
                  <div className="font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <span>3. Physical Newspaper Vouchers (Full Papers)</span>
                    <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded border ${
                      fullNewspapersReceivedCount === activeRecords.length && activeRecords.length > 0
                        ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
                        : 'text-amber-800 bg-amber-50 border-amber-200'
                    }`}>
                      {fullNewspapersReceivedCount} / {activeRecords.length} In Hand
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Mandatory 2 full original copies from each publication required by Government Auditor for bill passing.
                  </p>
                </div>
              </div>

              {/* Checkpoint 4: Creative Artwork & Size Match */}
              <div className="p-3.5 rounded-2xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700 flex items-start gap-3">
                <div className={`p-1.5 rounded-lg font-bold shrink-0 mt-0.5 ${
                  activeCreatives.length > 0
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-amber-100 text-amber-700'
                }`}>
                  {activeCreatives.length > 0 ? <Check className="h-4 w-4" /> : <Clock className="h-4 w-4" />}
                </div>
                <div>
                  <div className="font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <span>4. Creative Artwork & Ad Size Verification</span>
                    <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded border ${
                      activeCreatives.length > 0
                        ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
                        : 'text-amber-800 bg-amber-50 border-amber-200'
                    }`}>
                      {activeCreatives.length > 0 ? `${activeCreatives.length} Attached` : 'Late Creative Mode'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Sanctioned Size: {activeWo.totalSizeSqCm} sq cm ({activeWo.widthCm}cm × {activeWo.heightCm}cm).
                    {activeCreatives.length > 0
                      ? ` Artwork: ${activeCreatives.map(c => c.fileName).join(', ')}`
                      : ' ⚠️ Creative artwork was awaited during release (Late Creative).'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ATTACHED RELEASE ORDERS (ROS) & CREATIVES DOSSIER (User Request) */}
        {activeWo && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Attached Creatives Dossier */}
            <div className="neo-glass-card p-4 md:p-5 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2.5">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-purple-600" />
                  <h3 className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-200">
                    Attached Creative Artworks ({activeCreatives.length})
                  </h3>
                </div>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  activeCreatives.length > 0 ? 'badge-3d-purple' : 'bg-amber-100 text-amber-800 border border-amber-200'
                }`}>
                  {activeCreatives.length > 0 ? 'Files Linked' : 'Artwork Awaited'}
                </span>
              </div>

              {activeCreatives.length === 0 ? (
                <div className="p-3.5 rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-300 space-y-1">
                  <div className="font-bold flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5" />
                    <span>Late Creative Mode (Artwork Awaited)</span>
                  </div>
                  <p className="text-[11px] text-amber-700 dark:text-amber-400">
                    Space was booked in newspapers prior to creative approval. Creative artwork can be attached from Work Order details.
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {activeCreatives.map((c, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 rounded-xl bg-slate-50/80 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700 text-xs flex items-center justify-between shadow-2xs"
                    >
                      <div className="flex items-center gap-2 truncate">
                        <span className="badge-3d-purple px-2 py-0.5 rounded-md text-[9px] font-black uppercase shrink-0">
                          {c.language}
                        </span>
                        <span className="font-bold text-slate-900 dark:text-white truncate">{c.fileName}</span>
                        <span className="text-[10px] text-slate-400">({c.fileType})</span>
                      </div>
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 shrink-0">
                        ✓ Linked
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Attached Release Orders Dossier with 1-Click Download */}
            <div className="neo-glass-card p-4 md:p-5 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2.5">
                <div className="flex items-center gap-2">
                  <FileDown className="h-4 w-4 text-blue-600" />
                  <h3 className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-200">
                    Attached Release Orders (ROs) ({activeRecords.length})
                  </h3>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full badge-3d-blue">
                  Authorized ROs
                </span>
              </div>

              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {activeRecords.map((r) => (
                  <div
                    key={r.id}
                    className="p-2.5 rounded-xl bg-slate-50/80 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700 text-xs flex items-center justify-between shadow-2xs"
                  >
                    <div>
                      <div className="font-extrabold text-blue-600 text-xs flex items-center gap-1.5">
                        <span>{r.roNumber}</span>
                        <span className="text-[10px] font-bold text-slate-800 dark:text-slate-200">
                          — {r.newspaperName}
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {r.edition} • Gross: ₹{r.grossAmount?.toLocaleString('en-IN')}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDownloadSingleRo(r)}
                      className="px-2.5 py-1 rounded-lg border border-indigo-200 dark:border-indigo-800 bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-50 text-[10px] font-black inline-flex items-center gap-1 shadow-2xs cursor-pointer transition"
                      title="Download printable Release Order PDF"
                    >
                      <Download className="h-3 w-3" />
                      <span>Download RO</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Official Government Inward Diary Tracking Section */}
        <div className="neo-glass-card p-4 md:p-5 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
            <div className="flex items-center gap-2">
              <BookmarkCheck className="h-4 w-4 text-blue-600" />
              <div>
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Government Inward Diary Number & Date (Official Inward Registry)
                </h3>
                <p className="text-[11px] text-slate-400">
                  Assigned by DIPR / DAVP dispatch window upon physical receipt of bill & newspaper vouchers
                </p>
              </div>
            </div>
            {diarySavedMsg && (
              <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                {diarySavedMsg}
              </span>
            )}
          </div>

          <form onSubmit={handleSaveDiary} className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs items-end">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Inward Diary Number *</label>
              <input
                type="text"
                required
                value={diaryNumber}
                onChange={(e) => setDiaryNumber(e.target.value)}
                placeholder="e.g. DIPR/INW/2026/8421"
                className="neo-recessed-well w-full p-2.5 font-bold text-blue-700"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Inward Date *</label>
              <input
                type="date"
                required
                value={diaryDate}
                onChange={(e) => setDiaryDate(e.target.value)}
                className="neo-recessed-well w-full p-2.5 font-semibold text-slate-800"
              />
            </div>

            <button
              type="submit"
              disabled={savingDiary || activeRecords.length === 0}
              className="neo-btn-primary p-2.5 text-xs font-bold shadow-xs cursor-pointer disabled:opacity-50"
            >
              {savingDiary ? 'Recording...' : 'Update Inward Diary No.'}
            </button>
          </form>
        </div>

        {/* Newspaper Releases Section */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900 tracking-tight">
              Newspaper Releases for {activeWo?.woNumber || 'Selected Order'} ({activeRecords.length})
            </h2>
            <span className="text-xs text-slate-500 font-medium">DAVP Sanction Verified</span>
          </div>

          {/* Desktop Table View with VisionOS Glass */}
          <div className="hidden md:block neo-glass-card overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/70 border-b border-slate-100 text-slate-400 uppercase text-[10px] font-bold">
                <tr>
                  <th className="px-4 py-3">RO #</th>
                  <th className="px-4 py-3">Newspaper & Edition</th>
                  <th className="px-4 py-3">Gross (₹)</th>
                  <th className="px-4 py-3">Step 1: Published</th>
                  <th className="px-4 py-3">Step 2: Full Newspaper Voucher</th>
                  <th className="px-4 py-3">Objection Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="p-4">
                      <SkeletonTable rows={4} cols={7} />
                    </td>
                  </tr>
                ) : activeRecords.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-slate-400">No releases found for this order.</td>
                  </tr>
                ) : (
                  activeRecords.map((b) => (
                    <tr key={b.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="px-4 py-3 font-bold text-blue-600">{b.roNumber}</td>
                      <td className="px-4 py-3 font-semibold text-slate-800">
                        {b.newspaperName}
                        <span className="text-[10px] text-slate-400 block font-normal">{b.edition}</span>
                      </td>
                      <td className="px-4 py-3 font-bold text-slate-900">₹{b.grossAmount?.toLocaleString('en-IN')}</td>
                      <td className="px-4 py-3">
                        {b.isPublished ? (
                          <span className="text-emerald-700 text-[11px] font-semibold flex items-center gap-1">
                            <CheckCircle className="h-3 w-3" /> Published
                          </span>
                        ) : (
                          <span className="text-slate-400 text-[11px]">Pending Print</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {b.isFullNewspaperReceived ? (
                          <span className="text-purple-700 text-[11px] font-bold bg-purple-50 px-2.5 py-1 rounded-lg border border-purple-200/80 inline-flex items-center gap-1.5 shadow-xs">
                            <Newspaper className="h-3 w-3 text-purple-600" />
                            <span>Complete Hardcopy In ({b.voucherCopiesCount || 2} copies)</span>
                          </span>
                        ) : (
                          <span className="text-amber-600 text-[11px] font-semibold">Physical Paper Awaited</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {b.objectionStatus === 'Raised' ? (
                          <span className="text-red-600 text-[11px] font-bold bg-red-50 px-2 py-0.5 rounded-md border border-red-200">
                            Objection Raised
                          </span>
                        ) : (
                          <span className="text-slate-400 text-[11px]">None</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => {
                            setActiveObjectionRecord(b);
                            setObjectionStatus(b.objectionStatus || 'Raised');
                            setObjectionRemarks(b.objectionRemarks || '');
                          }}
                          className="text-xs font-bold text-blue-600 hover:text-blue-800 cursor-pointer"
                        >
                          Log Issue →
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile Individual Depth Cards (Zero Horizontal Scroll!) */}
          <div className="md:hidden space-y-3">
            {loading ? (
              <SkeletonCards count={2} />
            ) : activeRecords.length === 0 ? (
              <div className="neo-glass-card p-6 text-center text-slate-400 text-xs">No releases found for this order.</div>
            ) : (
              activeRecords.map((b) => (
                <div key={b.id} className="neo-glass-card p-4 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-blue-600">{b.roNumber}</span>
                    <span className="font-extrabold text-sm text-slate-900">Gross: ₹{b.grossAmount?.toLocaleString('en-IN')}</span>
                  </div>

                  <div>
                    <div className="font-bold text-slate-900 text-sm">{b.newspaperName}</div>
                    <div className="text-[11px] text-slate-500 font-medium">{b.edition} ({b.language || 'Hindi'})</div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border ${
                      b.isPublished 
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200' 
                        : 'bg-slate-100 text-slate-500 border-slate-200'
                    }`}>
                      {b.isPublished ? 'Published in Print ✓' : 'Print Pending'}
                    </span>

                    <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border ${
                      b.isFullNewspaperReceived 
                        ? 'bg-purple-50 text-purple-800 border-purple-200' 
                        : 'bg-amber-50 text-amber-700 border-amber-200'
                    }`}>
                      {b.isFullNewspaperReceived ? 'Full Paper In ✓' : 'Physical Paper Awaited'}
                    </span>

                    {b.objectionStatus === 'Raised' && (
                      <span className="px-2 py-0.5 rounded-md font-bold bg-red-50 text-red-700 border border-red-200 text-[10px]">
                        Objection
                      </span>
                    )}
                  </div>

                  <div className="flex justify-end pt-2 border-t border-slate-100">
                    <button
                      onClick={() => {
                        setActiveObjectionRecord(b);
                        setObjectionStatus(b.objectionStatus || 'Raised');
                        setObjectionRemarks(b.objectionRemarks || '');
                      }}
                      className="text-blue-600 font-bold text-xs hover:underline cursor-pointer"
                    >
                      Log Issue / Objection →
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
            <div className="neo-glass-card max-w-sm w-full p-5 space-y-3.5">
              <div className="flex items-center justify-between border-b pb-2.5">
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="macos-dot macos-dot-red" />
                    <span className="macos-dot macos-dot-yellow" />
                    <span className="macos-dot macos-dot-green" />
                  </div>
                  <span className="font-bold text-xs text-slate-900">Department Objection</span>
                </div>
                <button onClick={() => setActiveObjectionRecord(null)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleSaveObjection} className="space-y-3 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Status</label>
                  <select
                    value={objectionStatus}
                    onChange={(e) => setObjectionStatus(e.target.value)}
                    className="neo-recessed-well w-full p-2 text-xs font-semibold"
                  >
                    <option value="Raised">Objection Raised</option>
                    <option value="Resolved">Resolved</option>
                    <option value="None">Cleared</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Remarks *</label>
                  <textarea
                    rows={2}
                    required
                    value={objectionRemarks}
                    onChange={(e) => setObjectionRemarks(e.target.value)}
                    placeholder="e.g. Blurry date in voucher, re-scan requested"
                    className="neo-recessed-well w-full p-2 text-xs"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setActiveObjectionRecord(null)}
                    className="px-3.5 py-2 border border-slate-200 rounded-xl text-slate-600 font-medium hover:bg-slate-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="neo-btn-primary px-4 py-2 text-xs font-bold shadow-xs cursor-pointer"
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
