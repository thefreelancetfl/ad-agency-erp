'use client';

import React, { useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { useToast } from '@/components/ToastProvider';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Trash2, AlertCircle, FileDown, Plus, LayoutGrid, Sparkles, UploadCloud, FileText, FileSpreadsheet, ClipboardList } from 'lucide-react';
import Link from 'next/link';
import { getISTDateAndTime } from '@/lib/timezone';

const STATES = [
  { code: 'MP', name: 'Madhya Pradesh' },
  { code: 'UP', name: 'Uttar Pradesh' },
  { code: 'DL', name: 'Delhi NCR' },
  { code: 'RJ', name: 'Rajasthan' },
  { code: 'MH', name: 'Maharashtra' },
  { code: 'GJ', name: 'Gujarat' },
  { code: 'HR', name: 'Haryana' },
  { code: 'CG', name: 'Chhattisgarh' },
  { code: 'CENTRAL', name: 'Central Govt' },
];

const DEPARTMENTS = [
  { code: 'DIPR', name: 'Directorate of Information & Public Relations (DIPR)' },
  { code: 'HEALTH', name: 'Department of Public Health & Family Welfare' },
  { code: 'EDUCATION', name: 'School & Higher Education Department' },
  { code: 'WCD', name: 'Women & Child Development Department' },
  { code: 'PWD', name: 'Public Works Department (PWD)' },
  { code: 'AGRI', name: 'Department of Agriculture' },
  { code: 'TOURISM', name: 'State Tourism Development Corporation' },
  { code: 'OTHER', name: 'Other Department' },
];

export default function NewWorkOrderPage() {
  const { toast } = useToast();
  const router = useRouter();

  const [stateCode, setStateCode] = useState('MP');
  const [deptCode, setDeptCode] = useState('DIPR');
  const [departmentName, setDepartmentName] = useState('Directorate of Information & Public Relations (DIPR), MP State');
  const [woNumber, setWoNumber] = useState('DIPR/MP/2026/9104');
  const [targetDate, setTargetDate] = useState('2026-11-28');

  // Government Official Sanction PDF & Diary Tracking
  const [originalPdfUrl, setOriginalPdfUrl] = useState('');
  const [originalPdfName, setOriginalPdfName] = useState('No PDF selected yet');
  const [govtInwardDiaryNumber, setGovtInwardDiaryNumber] = useState(() => `DIARY/2026/${Date.now().toString().slice(-5)}`);
  const [govtInwardDiaryDate, setGovtInwardDiaryDate] = useState(() => getISTDateAndTime().date);

  const [form, setForm] = useState({
    subject: 'Public Welfare & Development Campaign',
    widthCm: '16',
    heightCm: '25',
    govtGrossBudget: '250000',
    notes: 'Publication strictly on scheduled date with full hardcopy newspaper vouchers.',
  });

  const [creatives, setCreatives] = useState<any[]>([]);

  const [isCreativePending, setIsCreativePending] = useState(false);
  const [newLang, setNewLang] = useState('Hindi');
  const [newType, setNewType] = useState('PDF');
  const [newFileName, setNewFileName] = useState('');
  const [newFileUrl, setNewFileUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // AI & OCR Sanction Extraction State & Zero-Touch Auto-Pipeline
  const [autoPipeline, setAutoPipeline] = useState(true);
  const [parsingPdf, setParsingPdf] = useState(false);
  const [extractSuccess, setExtractSuccess] = useState('');
  const [suggestedPapers, setSuggestedPapers] = useState<any[]>([]);
  const [showTextPaste, setShowTextPaste] = useState(false);
  const [pastedText, setPastedText] = useState('');

  const runZeroTouchPipeline = async (ext: any, pdfName: string, pdfUrl: string) => {
    const resWo = await fetch('/api/work-orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        woNumber: ext.woNumber,
        stateCode: ext.stateCode,
        deptCode: ext.deptCode,
        departmentName: ext.departmentName,
        subject: ext.subject,
        targetDate: ext.targetDate,
        widthCm: Number(ext.widthCm) || 16,
        heightCm: Number(ext.heightCm) || 25,
        totalSizeSqCm: Number(ext.totalSizeSqCm) || 400,
        govtGrossBudget: ext.govtGrossBudget,
        originalPdfUrl: pdfUrl || pdfName,
        govtInwardDiaryNumber: ext.govtInwardDiaryNumber,
        govtInwardDiaryDate: ext.govtInwardDiaryDate,
        notes: ext.notes,
        creatives: isCreativePending ? [] : creatives,
      }),
    });

    const woData = await resWo.json();
    if (!resWo.ok) throw new Error(woData.error || 'Failed to auto-create work order');

    const papersWithIds = (ext.suggestedNewspapers || []).filter((p: any) => p.newspaperId);
    if (papersWithIds.length > 0) {
      const resRo = await fetch('/api/ros', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          workOrderId: woData.workOrderId,
          items: papersWithIds.map((p: any) => ({
            newspaperId: p.newspaperId,
            position: p.position || 'Inside Page',
            printType: p.printType || 'Color',
          })),
        }),
      });
      const roData = await resRo.json();
      if (!resRo.ok) throw new Error(roData.error || 'Failed to auto-generate Release Orders');

      router.push(`/maker-checker?auto=1&wo=${encodeURIComponent(ext.woNumber)}&ros=${papersWithIds.length}`);
      return;
    }

    router.push(`/work-orders/${woData.workOrderId}`);
  };

  const applyExtractedSanction = async (data: any, sourceLabel: string, persistedUrl?: string) => {
    const ext = data.extractedData;
    const pdfName = data.fileName || 'Govt_Sanction_Order.pdf';
    const pdfUrl = persistedUrl || '';
    setOriginalPdfName(pdfName);
    setOriginalPdfUrl(pdfUrl);
    setWoNumber(ext.woNumber);
    setStateCode(ext.stateCode);
    setDeptCode(ext.deptCode);
    setDepartmentName(ext.departmentName);
    setGovtInwardDiaryNumber(ext.govtInwardDiaryNumber);
    setGovtInwardDiaryDate(ext.govtInwardDiaryDate);
    setTargetDate(ext.targetDate);
    setForm((prev) => ({
      ...prev,
      subject: ext.subject,
      widthCm: ext.widthCm,
      heightCm: ext.heightCm,
      govtGrossBudget: ext.govtGrossBudget,
      notes: ext.notes,
    }));

    if (ext.suggestedNewspapers && ext.suggestedNewspapers.length > 0) {
      setSuggestedPapers(ext.suggestedNewspapers);
    }

    if (autoPipeline && ext.suggestedNewspapers?.some((p: any) => p.newspaperId)) {
      setExtractSuccess(`✓ ${sourceLabel} parsed! Auto-creating Work Order #${ext.woNumber} & Release Orders for Approval...`);
      await runZeroTouchPipeline(ext, pdfName, pdfUrl);
      return;
    }

    const warningNote = data.warning ? ` (${data.warning})` : '';
    setExtractSuccess(`✓ ${sourceLabel} analyzed! Form auto-filled: WO #${ext.woNumber} (${ext.totalSizeSqCm} sq cm)${warningNote}`);
  };

  const parseExcelFileToRows = async (file: File): Promise<{ rows: unknown[][]; flatText: string }> => {
    const XLSX = await import('xlsx');
    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer, { type: 'array', raw: false });
    const allRows: unknown[][] = [];
    const lines: string[] = [];

    for (const sheetName of workbook.SheetNames) {
      const sheet = workbook.Sheets[sheetName];
      if (!sheet) continue;
      const rows = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1, defval: '' });
      for (const row of rows) {
        if (!Array.isArray(row)) continue;
        const cleaned = row.map((cell) => String(cell ?? '').trim());
        if (cleaned.some((c) => c.length > 0)) {
          allRows.push(cleaned);
          lines.push(cleaned.filter(Boolean).join(' : '));
        }
      }
    }

    if (allRows.length === 0) {
      throw new Error('Excel sheet is empty — please upload a file containing Work Order details.');
    }

    return { rows: allRows, flatText: lines.join('\n') };
  };

  const handleProcessSanctionPdf = async (file?: File, demoFileName?: string, manualRawText?: string) => {
    setParsingPdf(true);
    setExtractSuccess('');
    setError('');

    try {
      let res: Response;
      let sourceLabel = 'Sanction PDF';

      if (manualRawText && manualRawText.trim()) {
        sourceLabel = 'Camera / AI Text';
        res = await fetch('/api/work-orders/parse-sanction-pdf', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fileName: 'Camera_AI_Extracted_Order.txt',
            sourceType: 'text',
            text: manualRawText.trim(),
          }),
        });
      } else if (file && /\.(xlsx|xls|csv)$/i.test(file.name)) {
        sourceLabel = `Excel (${file.name})`;
        const { rows, flatText } = await parseExcelFileToRows(file);
        res = await fetch('/api/work-orders/parse-sanction-pdf', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fileName: file.name,
            sourceType: 'excel',
            excelRows: rows,
            text: flatText,
          }),
        });
      } else if (file) {
        sourceLabel = file.name.match(/\.(png|jpg|jpeg)$/i) ? `Image (${file.name})` : `Sanction PDF (${file.name})`;
        const formData = new FormData();
        formData.append('file', file);
        res = await fetch('/api/work-orders/parse-sanction-pdf', {
          method: 'POST',
          body: formData,
        });
      } else {
        res = await fetch('/api/work-orders/parse-sanction-pdf', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ fileName: demoFileName || 'DIPR_MP_Sanction_Order_9104.pdf' }),
        });
      }

      const data = await res.json();
      if (!res.ok) {
        if (data.requiresOcr) setShowTextPaste(true);
        throw new Error(data.error || 'Failed to parse sanction order');
      }

      let persistedUrl = '';
      if (file) {
        const upForm = new FormData();
        upForm.append('file', file);
        upForm.append('subDir', 'sanctions');
        const upRes = await fetch('/api/upload', { method: 'POST', body: upForm });
        const upData = await upRes.json().catch(() => ({}));
        if (upRes.ok && upData?.url) {
          persistedUrl = upData.url;
        }
      }

      await applyExtractedSanction(data, sourceLabel, persistedUrl);
    } catch (err: any) {
      setError(err.message || 'Error parsing sanction order');
    } finally {
      setParsingPdf(false);
    }
  };

  const handleDeptSelect = (code: string) => {
    setDeptCode(code);
    const found = DEPARTMENTS.find((d) => d.code === code);
    if (found && code !== 'OTHER') {
      setDepartmentName(`${found.name}, ${stateCode} State`);
      setWoNumber(`${code}/${stateCode}/2026/${Date.now().toString().slice(-5)}`);
    }
  };

  const width = Number(form.widthCm) || 0;
  const height = Number(form.heightCm) || 0;
  const totalArea = Math.round(width * height * 100) / 100;
  // Standard broadsheet: 33cm width (8 columns ~ 4cm per col), 52cm height (1716 sq cm)
  const broadsheetCols = Math.min(8, Math.max(1, Math.round(width / 4)));
  const pageCoveragePct = Math.min(100, Math.round((totalArea / 1716) * 100));

  const handleAddCreative = () => {
    if (!newFileName.trim()) return;
    setCreatives([
      ...creatives,
      {
        language: newLang,
        fileType: newType,
        fileName: newFileName.trim(),
        fileUrl: newFileUrl || newFileName.trim(),
      },
    ]);
    setNewFileName('');
    setNewFileUrl('');
  };

  const handleCreativeFilePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const ext = file.name.split('.').pop()?.toUpperCase() || 'PDF';
    const typeGuess = ['PDF', 'CDR', 'JPG'].includes(ext) ? ext : 'PDF';

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('subDir', 'creatives');
      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      const data = await res.json();
      if (!res.ok || !data?.url) {
        throw new Error(data.error || 'Failed to upload creative file');
      }
      setCreatives((prev) => [
        ...prev,
        {
          language: newLang,
          fileType: typeGuess,
          fileName: file.name,
          fileSize: file.size,
          fileUrl: data.url,
        },
      ]);
    } catch (err: any) {
      setError(err.message || 'Failed to upload creative artwork');
    }
  };

  const handleRemoveCreative = (index: number) => {
    setCreatives(creatives.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!woNumber.trim()) {
      toast.warning('Please enter the Government Work Order Number.');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/work-orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          woNumber: woNumber.trim(),
          stateCode,
          deptCode,
          departmentName,
          subject: form.subject,
          targetDate,
          widthCm: width,
          heightCm: height,
          totalSizeSqCm: totalArea,
          govtGrossBudget: form.govtGrossBudget,
          originalPdfUrl,
          govtInwardDiaryNumber,
          govtInwardDiaryDate,
          notes: form.notes,
          creatives,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to intake work order');

      router.push(`/work-orders/${data.workOrderId}`);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto space-y-4 pb-60">
        {/* Navigation Breadcrumb & Stepper */}
        <div className="flex items-center justify-between">
          <Link
            href="/work-orders"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Orders</span>
          </Link>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold text-slate-500 bg-white/80 px-2.5 py-1 rounded-full border border-slate-200/80 shadow-xs">
              Step 1 of 2
            </span>
            <span className="text-[10px] font-bold badge-3d-blue px-3 py-1 rounded-full">
              Govt Sanction Intake
            </span>
          </div>
        </div>

        {/* 2-Step RO Issuance Explainer Banner */}
        <div className="neo-glass-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-gradient-to-r from-blue-50/80 via-indigo-50/80 to-purple-50/80 border border-blue-200/70 shadow-xs">
          <div className="flex items-start gap-3">
            <div className="h-8 w-8 rounded-xl bg-blue-600 text-white font-black text-xs flex items-center justify-center shrink-0 shadow-xs mt-0.5">
              RO
            </div>
            <div>
              <span className="font-extrabold text-xs text-slate-900 block tracking-tight">
                New RO Workflow: 1. Upload Govt PDF ➔ 2. Select Newspapers & Rates
              </span>
              <span className="text-[11px] text-slate-600 block mt-0.5">
                गवर्नमेंट से आया हुआ स्वीकृति पत्र (PDF) यहां अपलोड करें। फिर &ldquo;Save & Issue ROs&rdquo; दबाते ही अखबारों के आधिकारिक रिलीज ऑर्डर (RO) लेटरहेड पर तैयार हो जाएंगे।
              </span>
            </div>
          </div>
          <span className="text-[10px] font-black text-indigo-700 bg-white/90 px-3 py-1 rounded-full border border-indigo-200 shadow-2xs self-start sm:self-auto shrink-0">
            DAVP Auto-Rates
          </span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-2xl bg-red-50/90 p-3.5 text-xs text-red-700 flex items-center gap-2 border border-red-200 shadow-sm">
              <AlertCircle className="h-4 w-4 shrink-0 text-red-500" />
              <span className="font-medium">{error}</span>
            </div>
          )}

          {/* 1. Official Government Sanction Order PDF Upload Card (Placed at the very TOP!) */}
          <div className="neo-glass-card p-5 sm:p-6 space-y-4 border-2 border-indigo-200/80 dark:border-indigo-900 shadow-md">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-rose-50 text-rose-600 border border-rose-200/80">
                  <FileText className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-900 dark:text-white tracking-tight">
                    1. Upload Official Government Sanction Order (PDF / Scan)
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    गवर्नमेंट से प्राप्त मूल वर्क ऑर्डर / स्वीकृति पत्र (PDF) यहां अपलोड करें
                  </p>
                </div>
              </div>
              <span className="text-[10px] font-black px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200 shrink-0">
                Mandatory Govt Document
              </span>
            </div>

            {/* Inward Diary Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-bold text-slate-800 mb-1">
                  Govt Inward Diary / Dispatch Ref Number *
                </label>
                <input
                  type="text"
                  required
                  value={govtInwardDiaryNumber}
                  onChange={(e) => setGovtInwardDiaryNumber(e.target.value)}
                  placeholder="e.g. DIPR/DIARY/2026/8841"
                  className="neo-recessed-well w-full p-2.5 text-xs font-bold text-blue-700"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-800 mb-1">
                  Sanction Order Date *
                </label>
                <input
                  type="date"
                  required
                  value={govtInwardDiaryDate}
                  onChange={(e) => setGovtInwardDiaryDate(e.target.value)}
                  className="neo-recessed-well w-full p-2.5 text-xs font-semibold text-slate-800"
                />
              </div>
            </div>

            {/* Zero-Touch Auto-Pipeline Toggle */}
            <div className="p-3 rounded-2xl bg-gradient-to-r from-indigo-50/90 to-purple-50/90 dark:from-indigo-950/40 dark:to-purple-950/40 border border-indigo-200 dark:border-indigo-800 flex items-center justify-between gap-3">
              <label className="flex items-start gap-2.5 cursor-pointer flex-1">
                <input
                  type="checkbox"
                  checked={autoPipeline}
                  onChange={(e) => setAutoPipeline(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded text-indigo-600 focus:ring-indigo-500"
                />
                <div className="text-xs">
                  <span className="font-black text-indigo-950 dark:text-indigo-200 block">
                    ⚡ Zero-Touch Auto-Pipeline (PDF / Excel / Text Upload ➔ Auto Create WO + All ROs ➔ Approval Gate)
                  </span>
                  <span className="text-[11px] text-indigo-700 dark:text-indigo-300 block">
                    ऑन रखने पर PDF, Excel (.xlsx/.csv) या कॉपी टेक्स्ट अपलोड होते ही वर्क ऑर्डर और सभी अखबारों के RO अपने आप बन जाएंगे — बस 1-क्लिक Approval देकर मेल भेजें!
                  </span>
                </div>
              </label>
            </div>

            {/* Prominent High-Visibility PDF / Excel / Text Dropzone & Upload Buttons with Auto-Extract */}
            <div className="p-4 sm:p-5 rounded-2xl border-2 border-dashed border-indigo-300 dark:border-indigo-800 bg-indigo-50/50 dark:bg-indigo-950/20 space-y-3">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  <div className="h-12 w-12 rounded-2xl bg-rose-100 dark:bg-rose-950/50 text-rose-700 dark:text-rose-400 flex flex-col items-center justify-center font-black text-xs shrink-0 shadow-xs">
                    <FileText className="h-5 w-5" />
                    <span className="text-[9px] uppercase font-bold">PDF/XLS</span>
                  </div>
                  <div>
                    <div className="font-extrabold text-xs text-slate-900 dark:text-white flex items-center gap-1.5 flex-wrap">
                      <span>{originalPdfName}</span>
                      {originalPdfUrl && (
                        <span className="text-[10px] text-emerald-700 bg-emerald-100 dark:bg-emerald-950/60 dark:text-emerald-300 px-2 py-0.5 rounded-full font-bold">
                          ✓ Sanction Order Loaded
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-slate-500 block mt-0.5">
                      Upload Govt Sanction PDF / Image, structured <strong>Excel (.xlsx, .xls, .csv)</strong>, or paste AI / phone-camera extracted Hindi/English text
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <label className="neo-btn-primary px-4 py-2.5 text-white rounded-xl text-xs font-black shrink-0 cursor-pointer inline-flex items-center gap-2 shadow-md hover:scale-[1.02] transition">
                    <UploadCloud className="h-4 w-4" />
                    <span>{parsingPdf ? 'Scanning...' : 'Upload PDF / Image'}</span>
                    <input
                      type="file"
                      accept=".pdf,.png,.jpg,.jpeg,.xlsx,.xls,.csv"
                      disabled={parsingPdf}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          handleProcessSanctionPdf(file);
                        }
                        e.target.value = '';
                      }}
                      className="hidden"
                    />
                  </label>

                  <label className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black shrink-0 cursor-pointer inline-flex items-center gap-2 shadow-md hover:scale-[1.02] transition">
                    <FileSpreadsheet className="h-4 w-4" />
                    <span>Upload Excel (.xlsx / .csv)</span>
                    <input
                      type="file"
                      accept=".xlsx,.xls,.csv"
                      disabled={parsingPdf}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          handleProcessSanctionPdf(file);
                        }
                        e.target.value = '';
                      }}
                      className="hidden"
                    />
                  </label>

                  <button
                    type="button"
                    onClick={() => setShowTextPaste((v) => !v)}
                    disabled={parsingPdf}
                    className={`px-3 py-2.5 rounded-xl border text-xs font-extrabold shadow-xs transition inline-flex items-center gap-1.5 cursor-pointer ${
                      showTextPaste
                        ? 'border-indigo-600 bg-indigo-600 text-white'
                        : 'border-indigo-200 dark:border-indigo-800 bg-white/90 dark:bg-slate-800 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-50'
                    }`}
                    title="Paste text copied from mobile camera OCR or AI"
                  >
                    <ClipboardList className="h-3.5 w-3.5" />
                    <span>Paste Camera / AI Text</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleProcessSanctionPdf(undefined, 'DIPR_MP_Sanction_Order_9104.pdf')}
                    disabled={parsingPdf}
                    className="px-3 py-2.5 rounded-xl border border-indigo-200 dark:border-indigo-800 bg-white/90 dark:bg-slate-800 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-50 text-xs font-extrabold shadow-xs transition inline-flex items-center gap-1.5 cursor-pointer"
                    title="Simulate scanning a real DIPR Government Sanction letter"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                    <span>Sample DIPR Auto-Fill</span>
                  </button>
                </div>
              </div>

              {showTextPaste && (
                <div className="pt-3 border-t border-indigo-200/70 dark:border-indigo-800/70 space-y-2">
                  <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300">
                    मोबाइल कैमरा (Google Lens / iPhone Live Text) या AI से कॉपी किया गया टेक्स्ट यहाँ पेस्ट करें (Hindi / English):
                  </label>
                  <textarea
                    rows={4}
                    value={pastedText}
                    onChange={(e) => setPastedText(e.target.value)}
                    placeholder={`उदाहरण:\nWO Number: DIPR/UP/2026/4412\nDepartment: Health Department\nSubject: Pulse Polio Campaign 2026\nDate: 2026-12-20\nSize: 20 x 25 cm\nNewspapers: Dainik Bhaskar, Hindustan`}
                    className="w-full p-2.5 rounded-xl border border-indigo-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setShowTextPaste(false);
                        setPastedText('');
                      }}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={parsingPdf || !pastedText.trim()}
                      onClick={() => handleProcessSanctionPdf(undefined, undefined, pastedText)}
                      className="px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold shadow-xs cursor-pointer inline-flex items-center gap-1.5"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>Extract Text & Auto-Fill</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Scanning / Extraction Progress Indicator */}
            {parsingPdf && (
              <div className="p-3.5 rounded-xl bg-indigo-50/90 dark:bg-indigo-950/60 border border-indigo-200 text-xs flex items-center gap-3 animate-pulse">
                <div className="h-4 w-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin shrink-0" />
                <div>
                  <span className="font-extrabold text-indigo-900 dark:text-indigo-200 block">
                    AI & OCR Sanction Engine is Scanning Document...
                  </span>
                  <span className="text-[11px] text-indigo-700 dark:text-indigo-300">
                    Extracting Bill/WO Ref, Department, Campaign Subject, Release Date, Ad Dimensions (sq cm) & Approved Newspapers...
                  </span>
                </div>
              </div>
            )}

            {/* Extracted Success Badge & Approved Newspapers Summary */}
            {extractSuccess && !parsingPdf && (
              <div className="p-3.5 rounded-xl bg-emerald-50/90 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-xs space-y-2">
                <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-300 font-bold">
                  <Sparkles className="h-4 w-4 text-emerald-600" />
                  <span>{extractSuccess}</span>
                </div>

                {suggestedPapers.length > 0 && (
                  <div className="pt-1 border-t border-emerald-200/60 dark:border-emerald-800/60">
                    <span className="text-[10px] uppercase font-bold text-emerald-900 dark:text-emerald-400 block mb-1">
                      Approved Newspapers & Placement Extracted from Sanction Order:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {suggestedPapers.map((p, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-0.5 rounded-md bg-white/90 dark:bg-slate-900 text-slate-800 dark:text-slate-200 border border-emerald-300 dark:border-emerald-700 text-[10px] font-semibold flex items-center gap-1 shadow-2xs"
                        >
                          <span className="font-bold text-blue-600">{p.name}</span>
                          <span className="text-slate-400">({p.position})</span>
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Main Sanction Details Card with VisionOS Glass & macOS Traffic Lights */}
          <div className="neo-glass-card p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1.5 mr-2">
                  <span className="macos-dot macos-dot-red" />
                  <span className="macos-dot macos-dot-yellow" />
                  <span className="macos-dot macos-dot-green" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-slate-900 tracking-tight">Government Work Order Intake</h2>
                  <p className="text-[11px] text-slate-400">Official DIPR / DAVP sanction parameters</p>
                </div>
              </div>
              <div className="h-8 w-8 rounded-xl badge-3d-blue flex items-center justify-center">
                <FileDown className="h-4 w-4" />
              </div>
            </div>

            {/* State and Department */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">State / Jurisdiction *</label>
                <select
                  value={stateCode}
                  onChange={(e) => {
                    setStateCode(e.target.value);
                    setDepartmentName(`${deptCode}, ${e.target.value} State`);
                  }}
                  className="neo-recessed-well w-full p-2.5 text-xs font-semibold text-slate-800"
                >
                  {STATES.map((s) => (
                    <option key={s.code} value={s.code}>
                      {s.code} — {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Government Department *</label>
                <select
                  value={deptCode}
                  onChange={(e) => handleDeptSelect(e.target.value)}
                  className="neo-recessed-well w-full p-2.5 text-xs font-semibold text-slate-800"
                >
                  {DEPARTMENTS.map((d) => (
                    <option key={d.code} value={d.code}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Official WO Ref & Target Date */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-bold text-slate-900 mb-1">
                  Sanction WO Number *
                </label>
                <input
                  type="text"
                  required
                  value={woNumber}
                  onChange={(e) => setWoNumber(e.target.value)}
                  placeholder="e.g. DIPR/2026/5014"
                  className="neo-recessed-well w-full p-2.5 text-xs font-bold text-blue-700 tracking-tight"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Target Date of Release *</label>
                <input
                  type="date"
                  required
                  value={targetDate}
                  onChange={(e) => setTargetDate(e.target.value)}
                  className="neo-recessed-well w-full p-2.5 text-xs font-semibold text-slate-800"
                />
              </div>
            </div>

            {/* Department full name display */}
            <div>
              <label className="block font-semibold text-slate-700 mb-1 text-xs">Department Name *</label>
              <input
                type="text"
                required
                value={departmentName}
                onChange={(e) => setDepartmentName(e.target.value)}
                className="neo-recessed-well w-full p-2.5 text-xs font-medium text-slate-800"
              />
            </div>

            {/* Subject */}
            <div>
              <label className="block font-semibold text-slate-700 mb-1 text-xs">Campaign Subject *</label>
              <input
                type="text"
                required
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                className="neo-recessed-well w-full p-2.5 text-xs font-medium text-slate-800"
                placeholder="e.g. Public Welfare Campaign 2026"
              />
            </div>

            {/* Dimensions and Live Broadsheet Simulation */}
            <div className="space-y-3 pt-1">
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Width (cm) *</label>
                  <input
                    type="number"
                    step="0.5"
                    required
                    value={form.widthCm}
                    onChange={(e) => setForm({ ...form, widthCm: e.target.value })}
                    className="neo-recessed-well w-full p-2.5 text-xs font-bold text-slate-900"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Height (cm) *</label>
                  <input
                    type="number"
                    step="0.5"
                    required
                    value={form.heightCm}
                    onChange={(e) => setForm({ ...form, heightCm: e.target.value })}
                    className="neo-recessed-well w-full p-2.5 text-xs font-bold text-slate-900"
                  />
                </div>
              </div>

              {/* Interactive Newspaper Column & Area Simulator */}
              <div className="p-3.5 rounded-2xl bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20 border border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-10 rounded-lg bg-white border border-slate-300 shadow-inner flex flex-col p-1 relative overflow-hidden shrink-0">
                    <div className="absolute top-0 inset-x-0 h-1.5 bg-slate-200/80 border-b border-slate-300" />
                    {/* Simulated ad block */}
                    <div
                      className="bg-blue-600/85 rounded-xs mt-auto border border-blue-700 shadow-xs"
                      style={{
                        width: `${Math.min(100, Math.max(20, (width / 33) * 100))}%`,
                        height: `${Math.min(100, Math.max(20, (height / 52) * 100))}%`,
                      }}
                    />
                  </div>
                  <div>
                    <div className="font-bold text-slate-900 text-xs">
                      {broadsheetCols} Column Ad ({width} cm × {height} cm)
                    </div>
                    <div className="text-[10px] text-slate-500">
                      Standard 8-col broadsheet layout • {pageCoveragePct}% of full page
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-[10px] text-slate-400 block font-semibold uppercase">Computed Area</span>
                  <span className="text-base font-black text-blue-700">{totalArea} sq cm</span>
                </div>
              </div>
            </div>
          </div>

          {/* Creatives Card with VisionOS Glass */}
          <div className="neo-glass-card p-5 sm:p-6 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900 tracking-tight">Creative Artworks</h3>
                <p className="text-[11px] text-slate-400">Attached files mapped to publication languages</p>
              </div>
              <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${isCreativePending || creatives.length === 0 ? 'bg-amber-100 text-amber-800 border border-amber-200' : 'badge-3d-purple'}`}>
                {isCreativePending || creatives.length === 0 ? '🟡 Artwork Awaited' : `🟢 ${creatives.length} Files Linked`}
              </span>
            </div>

            {/* Late Creative / Artwork Awaited Toggle Box */}
            <div className={`p-3.5 rounded-2xl border transition-all ${
              isCreativePending 
                ? 'bg-amber-50/90 border-amber-200 text-amber-900' 
                : 'bg-slate-50/70 border-slate-200/80 text-slate-700'
            }`}>
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isCreativePending}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setIsCreativePending(checked);
                    if (checked) {
                      setCreatives([]);
                    }
                  }}
                  className="mt-0.5 rounded text-amber-600 focus:ring-amber-500 h-4 w-4"
                />
                <div>
                  <span className="text-xs font-bold text-slate-900 block">
                    Creative / Artwork Awaited (Late Creative Mode)
                  </span>
                  <span className="text-[11px] text-slate-500">
                    Check this if Government Sanction/WO has arrived first to block newspaper space, but creative artwork is still being designed or awaiting final approval. You can attach artwork anytime later.
                  </span>
                </div>
              </label>
            </div>

            {!isCreativePending && (
              <>
                <div className="space-y-2">
                  {creatives.map((c, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50/80 border border-slate-100 text-xs hover:border-slate-300 transition-colors shadow-2xs"
                    >
                      <div className="flex items-center gap-2 truncate">
                        <span className="px-2 py-0.5 rounded-md font-bold text-[10px] bg-purple-100 text-purple-800 shrink-0">
                          {c.language}
                        </span>
                        <span className="font-semibold text-slate-800 truncate">{c.fileName}</span>
                        <span className="text-[10px] text-slate-400">({c.fileType})</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveCreative(idx)}
                        className="text-slate-400 hover:text-red-500 p-1 rounded-lg transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Add / Upload Real Creative */}
                <div className="p-3 rounded-xl bg-slate-50/80 border border-slate-200/70 space-y-2 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                    <select
                      value={newLang}
                      onChange={(e) => setNewLang(e.target.value)}
                      className="neo-recessed-well p-2 text-xs font-semibold"
                    >
                      <option value="Hindi">Hindi</option>
                      <option value="English">English</option>
                      <option value="Urdu">Urdu</option>
                      <option value="Regional">Regional</option>
                    </select>

                    <select
                      value={newType}
                      onChange={(e) => setNewType(e.target.value)}
                      className="neo-recessed-well p-2 text-xs font-semibold"
                    >
                      <option value="PDF">PDF</option>
                      <option value="CDR">CDR</option>
                      <option value="JPG">JPG</option>
                    </select>

                    <div className="sm:col-span-2 flex gap-1.5">
                      <label className="neo-btn-primary px-3 py-2 text-white rounded-xl text-xs font-bold shrink-0 cursor-pointer inline-flex items-center gap-1.5">
                        <UploadCloud className="h-3.5 w-3.5" />
                        <span>Upload Creative File</span>
                        <input
                          type="file"
                          accept=".pdf,.jpg,.jpeg,.png,.cdr"
                          onChange={handleCreativeFilePick}
                          className="hidden"
                        />
                      </label>
                      <input
                        type="text"
                        value={newFileName}
                        onChange={(e) => setNewFileName(e.target.value)}
                        placeholder="Or filename e.g. ad_hindi.pdf"
                        className="neo-recessed-well flex-1 p-2 text-xs font-medium"
                      />
                      <button
                        type="button"
                        onClick={handleAddCreative}
                        className="px-3 py-2 rounded-xl border border-indigo-200 bg-white text-indigo-700 text-xs font-bold shrink-0 cursor-pointer inline-flex items-center gap-1"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Add</span>
                      </button>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end gap-2.5 pt-2">
            <Link
              href="/work-orders"
              className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-xs transition"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={loading}
              className="neo-btn-primary px-6 py-2.5 rounded-xl text-xs font-bold shadow-md disabled:opacity-50 cursor-pointer"
            >
              {loading ? 'Saving...' : 'Save & Issue ROs to Papers →'}
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
