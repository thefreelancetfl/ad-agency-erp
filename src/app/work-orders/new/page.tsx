'use client';

import React, { useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Trash2, AlertCircle, FileDown, Layers, HelpCircle } from 'lucide-react';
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
  
  // Official Government Work Order Ref Number (Issued by the Department to the Agency)
  const [woNumber, setWoNumber] = useState('DIPR/MP/2026/9104');
  const [targetDate, setTargetDate] = useState('2026-11-28');

  const [form, setForm] = useState({
    subject: 'Statewide Employment & Public Welfare Campaign',
    widthCm: '16',
    heightCm: '25',
    govtGrossBudget: '250000',
    notes: 'Approved publication strictly on specified date with full hardcopy voucher submission.',
  });

  const [creatives, setCreatives] = useState([
    { language: 'Hindi', fileType: 'PDF', fileName: 'campaign_hindi.pdf', fileUrl: '/uploads/creatives/hindi.pdf' },
    { language: 'English', fileType: 'PDF', fileName: 'campaign_english.pdf', fileUrl: '/uploads/creatives/english.pdf' }
  ]);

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

  const handleAddCreative = () => {
    if (!newFileName) return;
    setCreatives([
      ...creatives,
      {
        language: newLang,
        fileType: newType,
        fileName: newFileName,
        fileUrl: `/uploads/creatives/${newFileName}`,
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
      <div className="max-w-2xl mx-auto space-y-3.5">
        <div className="flex items-center justify-between">
          <Link
            href="/work-orders"
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-slate-900"
          >
            <ArrowLeft className="h-3 w-3" />
            Orders
          </Link>
          <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-200">
            Govt Intake (Inward)
          </span>
        </div>

        {/* Clear Domain Notice: WO vs RO */}
        <div className="p-3 rounded-2xl bg-slate-900 text-white space-y-1 shadow-md">
          <div className="flex items-center gap-2">
            <FileDown className="h-4 w-4 text-blue-400" />
            <h2 className="text-xs font-bold text-white">Govt Work Order Intake</h2>
          </div>
          <p className="text-[11px] text-slate-300">
            Work Orders are issued <strong>BY the Government Department TO the Agency</strong>. On the next screen, the Agency generates individual <strong>Release Orders (RO)</strong> for each newspaper.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {error && (
            <div className="rounded-xl bg-red-50 p-2.5 text-xs text-red-600 flex items-center gap-1.5 border border-red-200">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Form Fields */}
          <div className="apple-glass rounded-2xl p-4 space-y-3">
            <h3 className="text-xs font-bold text-slate-900 border-b border-slate-100 pb-1.5">
              Government Sanction Details
            </h3>

            {/* State and Department Selection */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <div>
                <label className="block font-semibold text-slate-600 mb-0.5">Issuing State / Jurisdiction *</label>
                <select
                  value={stateCode}
                  onChange={(e) => {
                    setStateCode(e.target.value);
                    setDepartmentName(`${deptCode}, ${e.target.value} State`);
                  }}
                  className="w-full rounded-xl border border-slate-200 p-2 text-xs font-semibold bg-white"
                >
                  {STATES.map((s) => (
                    <option key={s.code} value={s.code}>
                      {s.code} — {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-600 mb-0.5">Government Department *</label>
                <select
                  value={deptCode}
                  onChange={(e) => handleDeptSelect(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-2 text-xs font-semibold bg-white"
                >
                  {DEPARTMENTS.map((d) => (
                    <option key={d.code} value={d.code}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Official Government Work Order Ref Number */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <div>
                <label className="block font-bold text-slate-800 mb-0.5">
                  Govt Work Order / Letter Number *
                </label>
                <input
                  type="text"
                  required
                  value={woNumber}
                  onChange={(e) => setWoNumber(e.target.value)}
                  placeholder="e.g. DIPR/MP/2026/8942"
                  className="w-full rounded-xl border border-slate-300 p-2 text-xs font-bold text-blue-700 bg-white"
                />
                <span className="text-[10px] text-slate-400 block mt-0.5">
                  Official reference number on department letter
                </span>
              </div>

              <div>
                <label className="block font-semibold text-slate-600 mb-0.5">Mandatory Publication Date *</label>
                <input
                  type="date"
                  required
                  value={targetDate}
                  onChange={(e) => setTargetDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-2 text-xs font-semibold bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-600 mb-0.5 text-xs">Campaign / Advertisement Subject *</label>
              <input
                type="text"
                required
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                className="w-full rounded-xl border border-slate-200 p-2 text-xs bg-white"
              />
            </div>

            {/* Dimensions */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <label className="block font-semibold text-slate-600 mb-0.5">Width (cm) *</label>
                <input
                  type="number"
                  step="0.5"
                  required
                  value={form.widthCm}
                  onChange={(e) => setForm({ ...form, widthCm: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 p-2 text-xs bg-white font-semibold"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-600 mb-0.5">Height (cm) *</label>
                <input
                  type="number"
                  step="0.5"
                  required
                  value={form.heightCm}
                  onChange={(e) => setForm({ ...form, heightCm: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 p-2 text-xs bg-white font-semibold"
                />
              </div>
            </div>

            <div className="bg-slate-50 p-2 rounded-xl text-xs flex items-center justify-between">
              <span className="text-slate-500">Sanctioned Area:</span>
              <span className="font-bold text-slate-900">{totalArea} sq cm</span>
            </div>
          </div>

          {/* Creatives */}
          <div className="apple-glass rounded-2xl p-4 space-y-2">
            <h3 className="text-xs font-bold text-slate-900 border-b border-slate-100 pb-1.5">
              Sanctioned Creative Artworks
            </h3>

            <div className="space-y-1">
              {creatives.map((c, idx) => (
                <div key={idx} className="flex items-center justify-between p-2 rounded-xl bg-slate-50 text-xs">
                  <div className="flex items-center gap-2 truncate">
                    <span className="px-1.5 py-0.5 rounded font-bold text-[10px] bg-purple-100 text-purple-800">
                      {c.language}
                    </span>
                    <span className="font-medium text-slate-800 truncate">{c.fileName}</span>
                  </div>
                  <button type="button" onClick={() => handleRemoveCreative(idx)} className="text-red-500 p-1">
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>

            <div className="p-2 rounded-xl bg-slate-50 grid grid-cols-1 sm:grid-cols-4 gap-1.5 text-xs">
              <select
                value={newLang}
                onChange={(e) => setNewLang(e.target.value)}
                className="rounded-lg border border-slate-200 p-1.5 bg-white text-xs"
              >
                <option value="Hindi">Hindi</option>
                <option value="English">English</option>
                <option value="Urdu">Urdu</option>
              </select>

              <select
                value={newType}
                onChange={(e) => setNewType(e.target.value)}
                className="rounded-lg border border-slate-200 p-1.5 bg-white text-xs"
              >
                <option value="PDF">PDF</option>
                <option value="CDR">CDR</option>
                <option value="JPG">JPG</option>
              </select>

              <div className="sm:col-span-2 flex gap-1">
                <input
                  type="text"
                  value={newFileName}
                  onChange={(e) => setNewFileName(e.target.value)}
                  placeholder="e.g. campaign_urdu.pdf"
                  className="w-full rounded-lg border border-slate-200 p-1.5 bg-white text-xs"
                />
                <button
                  type="button"
                  onClick={handleAddCreative}
                  className="px-2.5 py-1 bg-slate-900 text-white rounded-lg text-xs font-semibold shrink-0"
                >
                  Add
                </button>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <Link
              href="/work-orders"
              className="px-3.5 py-2 rounded-xl border border-slate-200 text-slate-600 text-xs font-medium bg-white"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold shadow-xs disabled:opacity-50"
            >
              {loading ? 'Intaking...' : 'Save Order & Issue ROs to Papers →'}
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
