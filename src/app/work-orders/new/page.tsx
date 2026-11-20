'use client';

import React, { useState, useEffect } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Trash2, AlertCircle, Sparkles, Lock, Unlock } from 'lucide-react';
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
  { code: 'CENTRAL', name: 'Central / Union' },
];

const DEPARTMENTS = [
  { code: 'DIPR', name: 'Directorate of Information & Public Relations (DIPR)' },
  { code: 'HEALTH', name: 'Department of Public Health & Family Welfare' },
  { code: 'EDU', name: 'Department of School & Higher Education' },
  { code: 'WCD', name: 'Women & Child Development Department' },
  { code: 'PWD', name: 'Public Works Department (PWD)' },
  { code: 'AGRI', name: 'Department of Agriculture & Farmer Welfare' },
  { code: 'TOURISM', name: 'State Tourism Development Corporation' },
  { code: 'OTHER', name: 'Other State Department' },
];

export default function NewWorkOrderPage() {
  const router = useRouter();

  const [stateCode, setStateCode] = useState('MP');
  const [deptCode, setDeptCode] = useState('DIPR');
  const [departmentName, setDepartmentName] = useState('Directorate of Information & Public Relations (DIPR)');
  const [targetDate, setTargetDate] = useState('2026-11-28');
  const [isAutoWoNumber, setIsAutoWoNumber] = useState(true);
  const [woNumber, setWoNumber] = useState('');

  const [form, setForm] = useState({
    subject: 'Statewide Employment & Public Welfare Campaign',
    widthCm: '16',
    heightCm: '25',
    govtGrossBudget: '250000',
    notes: 'Mandatory publication across all approved state editions.',
  });

  const [creatives, setCreatives] = useState([
    { language: 'Hindi', fileType: 'PDF', fileName: 'creative_hindi.pdf', fileUrl: '/uploads/creatives/hindi.pdf' },
    { language: 'English', fileType: 'PDF', fileName: 'creative_english.pdf', fileUrl: '/uploads/creatives/english.pdf' }
  ]);

  const [newLang, setNewLang] = useState('Urdu');
  const [newType, setNewType] = useState('PDF');
  const [newFileName, setNewFileName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Dynamically auto-generate WO Number based on Date, Department & State: WO/{STATE}/{DEPT}/{YYYYMMDD}/{SERIAL}
  useEffect(() => {
    if (isAutoWoNumber) {
      const dateClean = targetDate ? targetDate.replace(/-/g, '') : '20261128';
      const serial = String(Math.floor(1 + Math.random() * 9)).padStart(2, '0');
      const generated = `WO/${stateCode}/${deptCode}/${dateClean}/${serial}`;
      setWoNumber(generated);
    }
  }, [stateCode, deptCode, targetDate, isAutoWoNumber]);

  const handleDeptSelect = (code: string) => {
    setDeptCode(code);
    const found = DEPARTMENTS.find((d) => d.code === code);
    if (found && code !== 'OTHER') {
      setDepartmentName(found.name);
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
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/work-orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          woNumber,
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
      if (!res.ok) throw new Error(data.error || 'Failed to save order');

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
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            Auto-Numbering Active
          </span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {error && (
            <div className="rounded-xl bg-red-50 p-2.5 text-xs text-red-600 flex items-center gap-1.5 border border-red-200">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Core Configuration */}
          <div className="apple-glass rounded-2xl p-4 space-y-3">
            <h2 className="text-xs font-bold text-slate-900 border-b border-slate-100 pb-1.5">
              Work Order Setup
            </h2>

            {/* State, Dept, Date Selectors that feed the auto generator */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
              <div>
                <label className="block font-semibold text-slate-600 mb-0.5">State *</label>
                <select
                  value={stateCode}
                  onChange={(e) => setStateCode(e.target.value)}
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
                <label className="block font-semibold text-slate-600 mb-0.5">Department *</label>
                <select
                  value={deptCode}
                  onChange={(e) => handleDeptSelect(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-2 text-xs font-semibold bg-white"
                >
                  {DEPARTMENTS.map((d) => (
                    <option key={d.code} value={d.code}>
                      {d.code}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-600 mb-0.5">Release Date *</label>
                <input
                  type="date"
                  required
                  value={targetDate}
                  onChange={(e) => setTargetDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-2 text-xs font-semibold bg-white"
                />
              </div>
            </div>

            {/* Auto Generated Work Order Number Field */}
            <div className="pt-1">
              <div className="flex items-center justify-between mb-0.5">
                <label className="text-[11px] font-bold text-blue-700 flex items-center gap-1">
                  <Sparkles className="h-3 w-3" />
                  Auto-Generated Work Order Number (Date/Dept/State)
                </label>
                <button
                  type="button"
                  onClick={() => setIsAutoWoNumber(!isAutoWoNumber)}
                  className="text-[10px] font-semibold text-slate-500 hover:text-slate-800 flex items-center gap-1"
                >
                  {isAutoWoNumber ? <Lock className="h-3 w-3" /> : <Unlock className="h-3 w-3" />}
                  {isAutoWoNumber ? 'Locked (Auto)' : 'Manual Edit'}
                </button>
              </div>

              <input
                type="text"
                required
                readOnly={isAutoWoNumber}
                value={woNumber}
                onChange={(e) => setWoNumber(e.target.value)}
                className={`w-full rounded-xl border p-2 text-xs font-bold tracking-wide ${
                  isAutoWoNumber
                    ? 'bg-blue-50/70 border-blue-200 text-blue-800'
                    : 'bg-white border-slate-200 text-slate-900'
                }`}
              />
            </div>

            {/* Department full name */}
            <div>
              <label className="block font-semibold text-slate-600 mb-0.5 text-xs">Official Department Name *</label>
              <input
                type="text"
                required
                value={departmentName}
                onChange={(e) => setDepartmentName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 p-2 text-xs bg-white"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-600 mb-0.5 text-xs">Advertisement Subject *</label>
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
              <span className="text-slate-500">Calculated Area:</span>
              <span className="font-bold text-slate-900">{totalArea} sq cm</span>
            </div>
          </div>

          {/* Creatives */}
          <div className="apple-glass rounded-2xl p-4 space-y-2">
            <h2 className="text-xs font-bold text-slate-900 border-b border-slate-100 pb-1.5">
              Creatives by Language
            </h2>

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
                  placeholder="e.g. welfare_urdu.pdf"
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
              {loading ? 'Creating...' : 'Create Order & Configure ROs →'}
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
