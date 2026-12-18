'use client';

import React, { useEffect, useState, use } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { useToast } from '@/components/ToastProvider';
import { SkeletonCards, SkeletonTable } from '@/components/Skeleton';
import Link from 'next/link';
import {
  ArrowLeft,
  Download,
  Send,
  CheckCircle2,
  Sparkles,
  FileDown,
  Layers,
  Calendar,
  Building,
  Check,
  UploadCloud,
  AlertTriangle,
  FileText,
  Plus,
  Eye,
} from 'lucide-react';
import { calculateRoFigures } from '@/lib/calculations';
import { generateRoPdf } from '@/lib/pdfGenerator';

export default function WorkOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { toast } = useToast();
  const resolvedParams = use(params);
  const woId = resolvedParams.id;

  const [workOrder, setWorkOrder] = useState<any>(null);
  const [creatives, setCreatives] = useState<any[]>([]);
  const [runOrders, setRunOrders] = useState<any[]>([]);
  const [allNewspapers, setAllNewspapers] = useState<any[]>([]);
  const [agencySettings, setAgencySettings] = useState<any>(null);
  const [userRole, setUserRole] = useState<string>('');
  const [loading, setLoading] = useState(true);

  const isStaff = userRole === 'staff';

  const [selections, setSelections] = useState<Record<number, {
    selected: boolean;
    position: 'Any / Inside Page' | 'Front Page' | 'Back Page' | 'Page 3';
    printType: 'Color' | 'B&W';
    customRate?: number;
  }>>({});

  const [generating, setGenerating] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  // Late Creative / Artwork Inward state
  const [uploadLang, setUploadLang] = useState('Hindi');
  const [uploadType, setUploadType] = useState('PDF');
  const [uploadFileName, setUploadFileName] = useState('');
  const [uploadFileDataUrl, setUploadFileDataUrl] = useState('');
  const [uploadFileSize, setUploadFileSize] = useState(0);
  const [uploadingCreative, setUploadingCreative] = useState(false);
  const [creativeMsg, setCreativeMsg] = useState('');

  const handleCreativeFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadFileName(file.name);
    setUploadFileSize(file.size);
    setUploadingCreative(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('subDir', 'creatives');
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok || !data?.url) throw new Error(data.error || 'Upload failed');
      setUploadFileDataUrl(data.url);
      toast.success('Creative artwork uploaded.');
    } catch (err: any) {
      toast.error(err.message || 'Failed to upload file');
      setUploadFileName('');
      setUploadFileDataUrl('');
    } finally {
      setUploadingCreative(false);
    }
  };

  const handleUploadLateCreative = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFileDataUrl || !uploadFileName.trim()) {
      toast.warning('Please choose a real creative file to upload.');
      return;
    }
    setUploadingCreative(true);
    setCreativeMsg('');
    try {
      const res = await fetch(`/api/work-orders/${woId}/creatives`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language: uploadLang,
          fileType: uploadType,
          fileName: uploadFileName.trim(),
          fileUrl: uploadFileDataUrl,
          fileSize: uploadFileSize,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to link creative');
      setCreativeMsg('Late creative artwork successfully uploaded & linked to this Work Order!');
      toast.success('Creative artwork linked cleanly!');
      setUploadFileName('');
      setUploadFileDataUrl('');
      setUploadFileSize(0);
      await fetchData();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setUploadingCreative(false);
    }
  };

  const fetchData = async () => {
    try {
      const [woRes, mediaRes, setRes, meRes] = await Promise.all([
        fetch(`/api/work-orders/${woId}`).then((r) => r.json()),
        fetch('/api/media').then((r) => r.json()),
        fetch('/api/settings').then((r) => r.json()),
        fetch('/api/auth/me').then((r) => r.json()).catch(() => ({ user: null })),
      ]);

      if (woRes.workOrder) {
        setWorkOrder(woRes.workOrder);
        setCreatives(woRes.creatives || []);
        setRunOrders(woRes.runOrders || []);
      }
      if (meRes?.user?.role) setUserRole(meRes.user.role);

      const papers = mediaRes.newspapers || [];
      setAllNewspapers(papers);
      setAgencySettings(setRes?.settings || null);

      const initSel: any = {};
      papers.forEach((p: any) => {
        initSel[p.id] = {
          selected: false,
          position: 'Any / Inside Page',
          printType: 'Color',
          customRate: p.rateCard?.baseRateSqCm || 120,
        };
      });
      setSelections(initSel);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [woId]);

  const handleToggleSelect = (paperId: number) => {
    setSelections((prev) => ({
      ...prev,
      [paperId]: {
        ...prev[paperId],
        selected: !prev[paperId]?.selected,
      },
    }));
  };

  const handleConfigChange = (paperId: number, field: string, val: any) => {
    setSelections((prev) => ({
      ...prev,
      [paperId]: {
        ...prev[paperId],
        [field]: val,
      },
    }));
  };

  const handleGenerateRos = async () => {
    const selectedItems = Object.entries(selections)
      .filter(([_, conf]) => conf.selected)
      .map(([paperId, conf]) => ({
        newspaperId: Number(paperId),
        position: conf.position,
        printType: conf.printType,
        customRate: conf.customRate,
      }));

    if (selectedItems.length === 0) {
      toast.warning('Select at least one newspaper.');
      return;
    }

    setGenerating(true);
    setSuccessMsg('');

    try {
      const res = await fetch('/api/ros', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          workOrderId: Number(woId),
          items: selectedItems,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to generate ROs');

      setSuccessMsg(data.message);
      toast.success(data.message || 'Release Orders generated!');
      await fetchData();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setGenerating(false);
    }
  };

  const handleDownloadPdf = (ro: any) => {
    const doc = generateRoPdf({
      agencyName: agencySettings?.agencyName || 'National Media Advertising Agency',
      agencyAddress: agencySettings?.address || 'Plot 42, Press Complex, MP Nagar, Bhopal',
      agencyPhone: agencySettings?.phone || '+91 755 2468000',
      agencyEmail: agencySettings?.email || 'contact@nationalmedia.in',
      agencyGst: agencySettings?.gstNumber || '23AAACR1234F1Z9',
      logoUrl: agencySettings?.logoUrl || undefined,
      letterheadHeaderUrl: agencySettings?.letterheadHeaderUrl || undefined,
      letterheadFooterUrl: agencySettings?.letterheadFooterUrl || undefined,
      letterheadWatermarkUrl: agencySettings?.letterheadWatermarkUrl || undefined,
      roNumber: ro.roNumber,
      date: new Date().toLocaleDateString('en-GB'),
      newspaperName: ro.newspaperName || 'Dainik Bhaskar',
      edition: ro.edition || 'Main Edition',
      language: ro.language || 'Hindi',
      departmentName: workOrder.departmentName,
      subject: workOrder.subject,
      targetDate: workOrder.targetDate,
      widthCm: workOrder.widthCm,
      heightCm: workOrder.heightCm,
      totalSizeSqCm: workOrder.totalSizeSqCm,
      position: ro.position,
      printType: ro.printType,
      baseRate: ro.baseRate,
      effectiveRate: ro.effectiveRate,
      grossAmount: ro.grossAmount,
      agencyDiscountPct: ro.agencyDiscountPct,
      discountAmount: ro.discountAmount,
      netPayable: ro.netPayable,
      hideFinancials: isStaff,
    });

    doc.save(`${ro.roNumber}_${ro.newspaperName}.pdf`);
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="space-y-4">
          <SkeletonCards count={4} />
          <SkeletonTable rows={5} cols={6} />
        </div>
      </DashboardLayout>
    );
  }

  if (!workOrder) {
    return (
      <DashboardLayout>
        <div className="py-12 text-center text-red-500 text-xs">Order not found.</div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-4 md:space-y-6 pb-52">
        {/* Header with macOS Traffic Lights & VisionOS Glass */}
        <div className="neo-glass-card p-4 md:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <div className="flex items-center gap-1.5">
                <span className="macos-dot macos-dot-red" />
                <span className="macos-dot macos-dot-yellow" />
                <span className="macos-dot macos-dot-green" />
              </div>
              <Link
                href="/work-orders"
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-slate-900 transition-colors ml-1"
              >
                <ArrowLeft className="h-3 w-3" />
                <span>Back to Orders</span>
              </Link>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full badge-3d-blue">
                Govt Inward
              </span>
              <h1 className="text-base md:text-lg font-black text-slate-900 tracking-tight">{workOrder.woNumber}</h1>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/80">
                {workOrder.status}
              </span>
            </div>
            <p className="text-xs text-slate-500 truncate max-w-md mt-0.5">{workOrder.departmentName}</p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            {runOrders.length > 0 && (
              <Link
                href="/maker-checker"
                className="neo-btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold shadow-md cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
                <span>RO Dispatch Screen ({runOrders.length})</span>
              </Link>
            )}
          </div>
        </div>

        {successMsg && (
          <div className="rounded-2xl bg-emerald-50/90 p-3.5 text-xs text-emerald-800 flex items-center gap-2 border border-emerald-200 shadow-sm">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span className="font-medium">{successMsg}</span>
          </div>
        )}

        {/* Official Government Sanction Document Card */}
        <div className="neo-glass-card p-4 md:p-5 flex flex-col sm:flex-row items-center justify-between gap-4 border-l-4 border-l-rose-500">
          <div className="flex items-center gap-3.5 w-full sm:w-auto">
            <div className="h-12 w-12 rounded-2xl bg-rose-50 text-rose-600 border border-rose-200/80 flex flex-col items-center justify-center font-black text-xs shrink-0 shadow-xs">
              <FileText className="h-5 w-5" />
              <span className="text-[9px] uppercase font-black">PDF</span>
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-black text-slate-900 tracking-tight">
                  Official Government Sanction Order (Original Inward Scan)
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
                  Govt Document
                </span>
              </div>
              <p className="text-[11px] text-slate-500 font-medium truncate mt-0.5">
                Ref / Diary No: <span className="font-bold text-slate-800">{workOrder.govtInwardDiaryNumber || 'DIARY/DIPR/2026/8841'}</span> • Sanction Date: {workOrder.govtInwardDiaryDate || workOrder.targetDate}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            {workOrder.originalPdfUrl &&
            (workOrder.originalPdfUrl.startsWith('/api/uploads/') ||
              workOrder.originalPdfUrl.startsWith('https://') ||
              workOrder.originalPdfUrl.startsWith('data:')) ? (
              <a
                href={workOrder.originalPdfUrl}
                target="_blank"
                rel="noreferrer"
                className="neo-btn-primary px-3.5 py-2 text-xs font-bold inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                <Eye className="h-3.5 w-3.5" />
                <span>View Govt PDF</span>
              </a>
            ) : (
              <span className="px-3 py-2 rounded-xl bg-slate-100 text-slate-500 text-xs font-semibold">
                No Sanction File Uploaded Yet
              </span>
            )}
            <label className="px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-xs transition">
              <UploadCloud className="h-3.5 w-3.5" />
              <span>Upload / Replace</span>
              <input
                type="file"
                accept=".pdf,.png,.jpg,.jpeg"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  e.target.value = '';
                  if (!file) return;
                  try {
                    const fd = new FormData();
                    fd.append('file', file);
                    fd.append('subDir', 'sanctions');
                    const upRes = await fetch('/api/upload', { method: 'POST', body: fd });
                    const upData = await upRes.json();
                    if (!upRes.ok || !upData?.url) throw new Error(upData.error || 'Sanction file upload failed');
                    await fetch(`/api/work-orders/${woId}`, {
                      method: 'PUT',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        originalPdfUrl: upData.url,
                      }),
                    });
                    setSuccessMsg('Government Sanction file uploaded & linked cleanly.');
                    toast.success('Government Sanction file uploaded & linked cleanly.');
                    fetchData();
                  } catch (err: any) {
                    toast.error(err.message || 'Upload failed');
                  }
                }}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {/* Specs Pill Grid with Tactile Neumorphic Wells & 3D Badges */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="neo-glass-card p-3.5">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Subject</span>
            <div className="text-xs font-bold text-slate-900 truncate mt-1">{workOrder.subject}</div>
          </div>
          <div className="neo-glass-card p-3.5">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Target Date</span>
            <div className="text-xs font-extrabold text-red-600 mt-1">{workOrder.targetDate}</div>
          </div>
          <div className="neo-glass-card p-3.5">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Dimensions</span>
            <div className="text-xs font-extrabold text-slate-900 mt-1">{workOrder.widthCm}×{workOrder.heightCm} cm ({workOrder.totalSizeSqCm} sq cm)</div>
          </div>
          <div className="neo-glass-card p-3.5">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Artwork Status</span>
            <div className={`text-xs font-black mt-1 ${creatives.length > 0 ? 'text-emerald-600' : 'text-amber-600'}`}>
              {creatives.length > 0 ? `🟢 ${creatives.length} Files Ready` : '🟡 Awaited (Late Mode)'}
            </div>
          </div>
        </div>

        {/* Creative Artworks & Late Asset Inward Card */}
        <div className="neo-glass-card p-4 md:p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-100 gap-2">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-slate-900 tracking-tight">
                  Creative Artworks & Late Asset Inward
                </span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                  creatives.length > 0
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-amber-50 text-amber-700 border-amber-200'
                }`}>
                  {creatives.length > 0 ? `${creatives.length} Artworks Attached` : 'Artwork Pending / Awaited'}
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Manage ad graphics, multilingual translations & late creative uploads for publication
              </p>
            </div>
          </div>

          {creativeMsg && (
            <div className="rounded-xl bg-emerald-50 p-3 text-xs text-emerald-800 flex items-center gap-2 border border-emerald-200">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>{creativeMsg}</span>
            </div>
          )}

          {/* If no creatives yet (Late Creative Scenario) */}
          {creatives.length === 0 ? (
            <div className="rounded-2xl p-4 bg-amber-50/80 border border-amber-200/80 space-y-2">
              <div className="flex items-center gap-2 text-amber-900 font-bold text-xs">
                <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
                <span>Late Creative Notice: Artwork Awaited from Department</span>
              </div>
              <p className="text-[11px] text-amber-800 leading-relaxed">
                The government sanction/work order is recorded so you can pre-book newspaper space and calculate rates. Newspaper deadlines require space to be booked early. As soon as the creative team or department delivers the artwork, upload it below to link with all issued ROs.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {creatives.map((c: any) => (
                <div
                  key={c.id}
                  className="p-3 rounded-2xl bg-slate-50/80 border border-slate-200/80 flex items-center justify-between text-xs hover:border-slate-300 transition-colors"
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <div className="h-8 w-8 rounded-xl bg-purple-100 text-purple-700 font-extrabold text-[10px] flex items-center justify-center shrink-0">
                      {c.language.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="truncate">
                      <div className="font-bold text-slate-900 truncate">{c.fileName}</div>
                      <div className="text-[10px] text-slate-400">{c.language} • {c.fileType}</div>
                    </div>
                  </div>
                  <a
                    href={c.fileUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="p-1.5 rounded-lg bg-white border border-slate-200 text-blue-600 hover:text-blue-800 shadow-2xs shrink-0"
                    title="Download/View Creative"
                  >
                    <Download className="h-3.5 w-3.5" />
                  </a>
                </div>
              ))}
            </div>
          )}

          {/* Late Creative Upload Form */}
          <form onSubmit={handleUploadLateCreative} className="pt-2 border-t border-slate-100 space-y-2">
            <span className="text-[11px] font-bold text-slate-700 block">
              + Inward Late Artwork / Add Another Language Version
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs">
              <select
                value={uploadLang}
                onChange={(e) => setUploadLang(e.target.value)}
                className="neo-recessed-well p-2 text-xs font-semibold text-slate-800"
              >
                <option value="Hindi">Hindi</option>
                <option value="English">English</option>
                <option value="Urdu">Urdu</option>
                <option value="Gujarati">Gujarati</option>
                <option value="Marathi">Marathi</option>
                <option value="Bengali">Bengali</option>
                <option value="Punjabi">Punjabi</option>
              </select>

              <select
                value={uploadType}
                onChange={(e) => setUploadType(e.target.value)}
                className="neo-recessed-well p-2 text-xs font-semibold text-slate-800"
              >
                <option value="PDF">High-Res PDF</option>
                <option value="CDR">CorelDraw CDR</option>
                <option value="EPS">Vector EPS</option>
                <option value="JPG">300 DPI JPG</option>
                <option value="TIFF">CMYK TIFF</option>
              </select>

              <div className="sm:col-span-2 flex gap-1.5 items-center">
                <label className="neo-recessed-well flex-1 p-2 text-xs font-medium text-slate-700 truncate cursor-pointer">
                  <span>{uploadFileName ? `Selected: ${uploadFileName}` : 'Choose Artwork File (PDF/JPG/PNG/CDR)'}</span>
                  <input
                    type="file"
                    accept=".pdf,.png,.jpg,.jpeg,.cdr,.ai,.eps"
                    onChange={handleCreativeFileSelect}
                    className="hidden"
                  />
                </label>
                <button
                  type="submit"
                  disabled={uploadingCreative || !uploadFileDataUrl}
                  className="neo-btn-primary px-3.5 py-2 text-white rounded-xl text-xs font-bold shrink-0 cursor-pointer inline-flex items-center gap-1.5 shadow-xs disabled:opacity-50"
                >
                  <UploadCloud className="h-3.5 w-3.5" />
                  <span>{uploadingCreative ? 'Uploading...' : 'Upload Artwork'}</span>
                </button>
              </div>
            </div>
          </form>
        </div>

        {/* Issued ROs Section */}
        {runOrders.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900 tracking-tight">
                Agency Release Orders (RO) Issued to Newspapers ({runOrders.length})
              </h2>
              <span className="text-xs text-slate-500 font-medium">Official DAVP Empanelled Letterhead</span>
            </div>

            {/* Desktop Table View */}
            <div className="hidden md:block neo-glass-card overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50/70 border-b border-slate-100 text-slate-400 uppercase text-[10px] font-bold">
                  <tr>
                    <th className="px-4 py-3">RO #</th>
                    <th className="px-4 py-3">Newspaper</th>
                    <th className="px-4 py-3">Gross (₹)</th>
                    <th className="px-4 py-3">Agency Net (₹)</th>
                    <th className="px-4 py-3">Email Status</th>
                    <th className="px-4 py-3 text-right">Official PDF</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {runOrders.map((ro) => (
                    <tr key={ro.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="px-4 py-3 font-bold text-blue-600">{ro.roNumber}</td>
                      <td className="px-4 py-3 font-semibold text-slate-800">{ro.newspaperName}</td>
                      <td className="px-4 py-3 font-semibold">{isStaff || ro.grossAmount == null ? 'Restricted' : `₹${ro.grossAmount?.toLocaleString('en-IN')}`}</td>
                      <td className="px-4 py-3 font-extrabold text-slate-900">{isStaff || ro.netPayable == null ? 'Restricted' : `₹${ro.netPayable?.toLocaleString('en-IN')}`}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                          ro.emailStatus === 'Sent' 
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                            : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}>
                          {ro.emailStatus}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => handleDownloadPdf(ro)}
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs transition-colors cursor-pointer"
                        >
                          <Download className="h-3.5 w-3.5" /> 
                          <span>Download PDF</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile View: Distinct VisionOS Glass Cards */}
            <div className="md:hidden space-y-2.5">
              {runOrders.map((ro) => (
                <div key={ro.id} className="neo-glass-card p-3.5 flex items-center justify-between text-xs">
                  <div>
                    <div className="font-extrabold text-xs text-blue-600">{ro.roNumber}</div>
                    <div className="text-slate-900 font-bold mt-0.5">{ro.newspaperName}</div>
                    <div className="text-[11px] text-slate-500 font-medium">{isStaff || ro.netPayable == null ? 'Rates Masked' : `Net: ₹${ro.netPayable?.toLocaleString('en-IN')}`}</div>
                  </div>
                  <button
                    onClick={() => handleDownloadPdf(ro)}
                    className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 transition-colors cursor-pointer"
                    title="Download RO PDF"
                  >
                    <Download className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Newspaper Selector & Rate Calculator with VisionOS Glass */}
        <div className="neo-glass-card p-4 md:p-5 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-100 gap-2">
            <div>
              <h2 className="text-sm font-bold text-slate-900 tracking-tight">Select Newspapers to Issue ROs</h2>
              <p className="text-[11px] text-slate-400">Configure DAVP base rates, premiums & 15% agency commission</p>
            </div>
            <button
              onClick={handleGenerateRos}
              disabled={generating}
              className="neo-btn-primary px-4 py-2 text-xs font-bold shadow-md disabled:opacity-50 cursor-pointer self-start sm:self-auto"
            >
              {generating ? 'Processing...' : 'Issue Agency ROs to Papers'}
            </button>
          </div>

          {/* Desktop Table View */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/70 border-b border-slate-100 text-slate-400 uppercase text-[10px] font-bold">
                <tr>
                  <th className="px-3 py-2.5 w-10 text-center">Select</th>
                  <th className="px-3 py-2.5">Newspaper</th>
                  <th className="px-3 py-2.5">Position</th>
                  <th className="px-3 py-2.5">Print</th>
                  <th className="px-3 py-2.5">Rate (₹)</th>
                  <th className="px-3 py-2.5">Gross (₹)</th>
                  <th className="px-3 py-2.5">Net (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {allNewspapers.map((paper) => {
                  const conf = selections[paper.id] || {
                    selected: false,
                    position: 'Any / Inside Page',
                    printType: 'Color',
                    customRate: paper.rateCard?.baseRateSqCm || 120,
                  };

                  const figures = calculateRoFigures({
                    baseRateSqCm: Number(conf.customRate) || 120,
                    widthCm: workOrder.widthCm,
                    heightCm: workOrder.heightCm,
                    position: conf.position,
                    printType: conf.printType,
                    colorPremiumPct: paper.rateCard?.colorPremiumPct,
                    frontPagePremiumPct: paper.rateCard?.frontPagePremiumPct,
                    backPagePremiumPct: paper.rateCard?.backPagePremiumPct,
                    page3PremiumPct: paper.rateCard?.page3PremiumPct,
                    agencyDiscountPct: paper.defaultAgencyDiscountPct ?? 15,
                  });

                  return (
                    <tr key={paper.id} className={conf.selected ? 'bg-blue-50/40' : 'hover:bg-slate-50/40'}>
                      <td className="px-3 py-2.5 text-center">
                        <input
                          type="checkbox"
                          checked={conf.selected}
                          onChange={() => handleToggleSelect(paper.id)}
                          className="rounded text-blue-600 cursor-pointer h-4 w-4"
                        />
                      </td>
                      <td className="px-3 py-2.5 font-bold text-slate-900">
                        {paper.newspaperName}
                        <span className="text-[10px] text-slate-400 block font-normal">{paper.edition}</span>
                      </td>
                      <td className="px-3 py-2.5">
                        <select
                          value={conf.position}
                          onChange={(e) => handleConfigChange(paper.id, 'position', e.target.value)}
                          className="neo-recessed-well text-[11px] p-1.5 font-medium"
                        >
                          <option value="Any / Inside Page">Inside Page</option>
                          <option value="Front Page">Front (+50%)</option>
                          <option value="Back Page">Back (+25%)</option>
                          <option value="Page 3">Page 3 (+25%)</option>
                        </select>
                      </td>
                      <td className="px-3 py-2.5">
                        <select
                          value={conf.printType}
                          onChange={(e) => handleConfigChange(paper.id, 'printType', e.target.value)}
                          className="neo-recessed-well text-[11px] p-1.5 font-medium"
                        >
                          <option value="Color">Color (+25%)</option>
                          <option value="B&W">B&W</option>
                        </select>
                      </td>
                      <td className="px-3 py-2.5 text-slate-700 font-semibold">{isStaff ? 'Restricted' : `₹${figures.effectiveRate}`}</td>
                      <td className="px-3 py-2.5 font-semibold text-slate-800">{isStaff ? 'Restricted' : `₹${figures.grossAmount.toLocaleString('en-IN')}`}</td>
                      <td className="px-3 py-2.5 font-extrabold text-blue-700">{isStaff ? 'Restricted' : `₹${figures.netPayable.toLocaleString('en-IN')}`}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Individual Depth Cards */}
          <div className="md:hidden space-y-2.5">
            {allNewspapers.map((paper) => {
              const conf = selections[paper.id] || {
                selected: false,
                position: 'Any / Inside Page',
                printType: 'Color',
                customRate: paper.rateCard?.baseRateSqCm || 120,
              };

              const figures = calculateRoFigures({
                baseRateSqCm: Number(conf.customRate) || 120,
                widthCm: workOrder.widthCm,
                heightCm: workOrder.heightCm,
                position: conf.position,
                printType: conf.printType,
                colorPremiumPct: paper.rateCard?.colorPremiumPct,
                frontPagePremiumPct: paper.rateCard?.frontPagePremiumPct,
                backPagePremiumPct: paper.rateCard?.backPagePremiumPct,
                page3PremiumPct: paper.rateCard?.page3PremiumPct,
                agencyDiscountPct: paper.defaultAgencyDiscountPct ?? 15,
              });

              return (
                <div
                  key={paper.id}
                  onClick={() => handleToggleSelect(paper.id)}
                  className={`neo-glass-card p-3.5 space-y-2 text-xs transition-all cursor-pointer ${
                    conf.selected ? 'ring-2 ring-blue-600 bg-blue-50/30' : ''
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={conf.selected}
                        onChange={() => {}}
                        className="rounded text-blue-600 pointer-events-none h-4 w-4"
                      />
                      <span className="font-bold text-slate-900">{paper.newspaperName}</span>
                    </div>
                    <span className="font-extrabold text-blue-700">{isStaff ? 'Rates Masked' : `₹${figures.netPayable.toLocaleString('en-IN')}`}</span>
                  </div>

                  <div className="text-[11px] text-slate-500">{paper.edition} ({paper.language})</div>

                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100" onClick={(e) => e.stopPropagation()}>
                    <select
                      value={conf.position}
                      onChange={(e) => handleConfigChange(paper.id, 'position', e.target.value)}
                      className="neo-recessed-well text-[11px] p-1.5 font-medium"
                    >
                      <option value="Any / Inside Page">Inside Page</option>
                      <option value="Front Page">Front (+50%)</option>
                      <option value="Back Page">Back (+25%)</option>
                      <option value="Page 3">Page 3 (+25%)</option>
                    </select>

                    <select
                      value={conf.printType}
                      onChange={(e) => handleConfigChange(paper.id, 'printType', e.target.value)}
                      className="neo-recessed-well text-[11px] p-1.5 font-medium"
                    >
                      <option value="Color">Color (+25%)</option>
                      <option value="B&W">B&W</option>
                    </select>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
