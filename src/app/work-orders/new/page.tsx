'use client';

import React, { useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Trash2, AlertCircle, FileDown, Plus, LayoutGrid, Sparkles, UploadCloud, FileText } from 'lucide-react';
import Link from 'next/link';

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
  const router = useRouter();

  const [stateCode, setStateCode] = useState('MP');
  const [deptCode, setDeptCode] = useState('DIPR');
  const [departmentName, setDepartmentName] = useState('Directorate of Information & Public Relations (DIPR), MP State');
  const [woNumber, setWoNumber] = useState('DIPR/MP/2026/9104');
  const [targetDate, setTargetDate] = useState('2026-11-28');

  // Government Official Sanction PDF & Diary Tracking
  const [originalPdfUrl, setOriginalPdfUrl] = useState('/uploads/sanctions/dipr_sanction_order_9104.pdf');
  const [originalPdfName, setOriginalPdfName] = useState('Govt_Sanction_DIPR_MP_9104.pdf');
  const [govtInwardDiaryNumber, setGovtInwardDiaryNumber] = useState('DIARY/2026/8841');
  const [govtInwardDiaryDate, setGovtInwardDiaryDate] = useState('2026-11-28');

  const [form, setForm] = useState({
    subject: 'Public Welfare & Development Campaign',
    widthCm: '16',
    heightCm: '25',
    govtGrossBudget: '250000',
    notes: 'Publication strictly on scheduled date with full hardcopy newspaper vouchers.',
  });

  const [creatives, setCreatives] = useState<any[]>([
    { language: 'Hindi', fileType: 'PDF', fileName: 'campaign_hindi.pdf', fileUrl: '/uploads/creatives/hindi.pdf' },
    { language: 'English', fileType: 'PDF', fileName: 'campaign_english.pdf', fileUrl: '/uploads/creatives/english.pdf' }
  ]);

  const [isCreativePending, setIsCreativePending] = useState(false);
  const [newLang, setNewLang] = useState('Urdu');
  const [newType, setNewType] = useState('PDF');
  const [newFileName, setNewFileName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleDeptSelect = (code: string) => {
    setDeptCode(code);
    const found = DEPARTMENTS.find((d) => d.code === code);
    if (found && code !== 'OTHER') {
      setDepartmentName(`${found.name}, ${stateCode} State`);
      setWoNumber(`${code}/${stateCode}/2026/${Math.floor(1000 + Math.random() * 9000)}`);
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
        fileUrl: `/uploads/creatives/${newFileName.trim()}`,
      },
    ]);
    setNewFileName('');
  };

  const handleRemoveCreative = (index: number) => {
    setCreatives(creatives.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!woNumber.trim()) {
      alert('Please enter the Government Work Order Number.');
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
      <div className="max-w-3xl mx-auto space-y-4">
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

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-2xl bg-red-50/90 p-3.5 text-xs text-red-700 flex items-center gap-2 border border-red-200 shadow-sm">
              <AlertCircle className="h-4 w-4 shrink-0 text-red-500" />
              <span className="font-medium">{error}</span>
            </div>
          )}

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

          {/* Official Government Sanction Order PDF Upload Card */}
          <div className="neo-glass-card p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-rose-600" />
                <div>
                  <h3 className="text-sm font-bold text-slate-900 tracking-tight">Official Government Sanction Order (PDF / Scan)</h3>
                  <p className="text-[11px] text-slate-400">Upload department letter, sanction release order or scan copy</p>
                </div>
              </div>
              <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
                Govt Document
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Govt Inward Diary Number</label>
                <input
                  type="text"
                  value={govtInwardDiaryNumber}
                  onChange={(e) => setGovtInwardDiaryNumber(e.target.value)}
                  placeholder="e.g. DIPR/DIARY/2026/8841"
                  className="neo-recessed-well w-full p-2.5 text-xs font-semibold text-slate-800"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Inward Receipt Date</label>
                <input
                  type="date"
                  value={govtInwardDiaryDate}
                  onChange={(e) => setGovtInwardDiaryDate(e.target.value)}
                  className="neo-recessed-well w-full p-2.5 text-xs font-semibold text-slate-800"
                />
              </div>
            </div>

            {/* PDF Uploader Area */}
            <div className="p-4 rounded-2xl border-2 border-dashed border-rose-200 bg-rose-50/40 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center font-bold text-xs shrink-0 shadow-xs">
                  PDF
                </div>
                <div>
                  <div className="font-bold text-xs text-slate-900 flex items-center gap-1.5">
                    <span>{originalPdfName}</span>
                    <span className="text-[10px] text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded font-bold">✓ Attached</span>
                  </div>
                  <span className="text-[10px] text-slate-500">Official Government Sanction Order Scan</span>
                </div>
              </div>

              <label className="neo-btn-primary px-3.5 py-2 text-white rounded-xl text-xs font-bold shrink-0 cursor-pointer inline-flex items-center gap-1.5 shadow-xs">
                <UploadCloud className="h-3.5 w-3.5" />
                <span>Upload / Change PDF</span>
                <input
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setOriginalPdfName(file.name);
                      setOriginalPdfUrl(`/uploads/sanctions/${file.name}`);
                    }
                  }}
                  className="hidden"
                />
              </label>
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
                    } else if (creatives.length === 0) {
                      setCreatives([
                        { language: 'Hindi', fileType: 'PDF', fileName: 'campaign_hindi.pdf', fileUrl: '/uploads/creatives/hindi.pdf' }
                      ]);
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

                {/* Add New Creative */}
                <div className="p-3 rounded-xl bg-slate-50/80 border border-slate-200/70 grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs">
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
                    <input
                      type="text"
                      value={newFileName}
                      onChange={(e) => setNewFileName(e.target.value)}
                      placeholder="e.g. campaign_urdu.pdf"
                      className="neo-recessed-well flex-1 p-2 text-xs font-medium"
                    />
                    <button
                      type="button"
                      onClick={handleAddCreative}
                      className="neo-btn-primary px-3 py-2 text-white rounded-xl text-xs font-bold shrink-0 cursor-pointer inline-flex items-center gap-1"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Add</span>
                    </button>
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
