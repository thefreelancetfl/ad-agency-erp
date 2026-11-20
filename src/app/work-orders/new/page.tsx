'use client';

import React, { useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Trash2, AlertCircle } from 'lucide-react';
import Link from 'next/link';

export default function NewWorkOrderPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    woNumber: 'DIPR/2026/' + Math.floor(1000 + Math.random() * 9000),
    departmentName: 'Directorate of Information & Public Relations',
    subject: 'Public Welfare Campaign 2026',
    targetDate: '2026-11-28',
    widthCm: '16',
    heightCm: '25',
    govtGrossBudget: '250000',
    notes: 'Publish in state editions with priority positioning.',
  });

  const [creatives, setCreatives] = useState([
    { language: 'Hindi', fileType: 'PDF', fileName: 'creative_hindi_print.pdf', fileUrl: '/uploads/creatives/hindi.pdf' },
    { language: 'English', fileType: 'PDF', fileName: 'creative_english_print.pdf', fileUrl: '/uploads/creatives/english.pdf' }
  ]);

  const [newLang, setNewLang] = useState('Urdu');
  const [newType, setNewType] = useState('PDF');
  const [newFileName, setNewFileName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const width = Number(form.widthCm) || 0;
  const height = Number(form.heightCm) || 0;
  const totalArea = Math.round(width * height * 100) / 100;

  const handleAddCreative = () => {
    if (!newFileName) {
      alert('Enter a file name');
      return;
    }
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
          ...form,
          widthCm: width,
          heightCm: height,
          totalSizeSqCm: totalArea,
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
      <div className="max-w-3xl mx-auto space-y-4">
        <div className="flex items-center justify-between">
          <Link
            href="/work-orders"
            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Orders
          </Link>
          <span className="text-xs font-bold text-slate-400">Step 1 of 2</span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-xl bg-red-50 p-3 text-xs text-red-600 flex items-center gap-1.5 border border-red-200">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Form Fields */}
          <div className="apple-glass rounded-2xl p-4 md:p-5 space-y-3.5">
            <h2 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">
              Order Details
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-600 mb-1">WO Number *</label>
                <input
                  type="text"
                  required
                  value={form.woNumber}
                  onChange={(e) => setForm({ ...form, woNumber: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 p-2 text-xs font-medium bg-white focus:outline-none focus:ring-1 focus:ring-slate-900"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-600 mb-1">Target Date *</label>
                <input
                  type="date"
                  required
                  value={form.targetDate}
                  onChange={(e) => setForm({ ...form, targetDate: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 p-2 text-xs font-medium bg-white focus:outline-none focus:ring-1 focus:ring-slate-900"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-600 mb-1">Department *</label>
                <input
                  type="text"
                  required
                  value={form.departmentName}
                  onChange={(e) => setForm({ ...form, departmentName: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 p-2 text-xs font-medium bg-white focus:outline-none focus:ring-1 focus:ring-slate-900"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-600 mb-1">Subject *</label>
                <input
                  type="text"
                  required
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 p-2 text-xs font-medium bg-white focus:outline-none focus:ring-1 focus:ring-slate-900"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-600 mb-1">Width (cm) *</label>
                <input
                  type="number"
                  step="0.5"
                  required
                  value={form.widthCm}
                  onChange={(e) => setForm({ ...form, widthCm: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 p-2 text-xs font-medium bg-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-600 mb-1">Height (cm) *</label>
                <input
                  type="number"
                  step="0.5"
                  required
                  value={form.heightCm}
                  onChange={(e) => setForm({ ...form, heightCm: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 p-2 text-xs font-medium bg-white"
                />
              </div>

              <div className="sm:col-span-2 bg-slate-50 p-2.5 rounded-xl border border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-500 font-medium">Computed Area:</span>
                <span className="font-bold text-slate-900">{totalArea} sq cm</span>
              </div>
            </div>
          </div>

          {/* Creatives Linking */}
          <div className="apple-glass rounded-2xl p-4 md:p-5 space-y-3">
            <h2 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">
              Creative Files
            </h2>

            <div className="space-y-1.5">
              {creatives.map((c, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-2 rounded-xl bg-slate-50 border border-slate-100 text-xs"
                >
                  <div className="flex items-center gap-2 truncate">
                    <span className="px-2 py-0.5 rounded-md font-bold text-[10px] bg-purple-100 text-purple-800">
                      {c.language}
                    </span>
                    <span className="font-medium text-slate-800 truncate">{c.fileName}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveCreative(idx)}
                    className="text-red-500 hover:text-red-700 p-1"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>

            {/* Quick add */}
            <div className="p-2.5 rounded-xl bg-slate-50 border border-dashed border-slate-200 grid grid-cols-1 sm:grid-cols-4 gap-2">
              <select
                value={newLang}
                onChange={(e) => setNewLang(e.target.value)}
                className="text-xs rounded-lg border border-slate-200 p-1.5 bg-white"
              >
                <option value="Hindi">Hindi</option>
                <option value="English">English</option>
                <option value="Urdu">Urdu</option>
                <option value="Other">Other</option>
              </select>

              <select
                value={newType}
                onChange={(e) => setNewType(e.target.value)}
                className="text-xs rounded-lg border border-slate-200 p-1.5 bg-white"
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
                  placeholder="Filename (e.g. ad_urdu.pdf)"
                  className="w-full text-xs rounded-lg border border-slate-200 p-1.5 bg-white"
                />
                <button
                  type="button"
                  onClick={handleAddCreative}
                  className="px-3 py-1.5 bg-slate-900 text-white text-xs font-semibold rounded-lg shrink-0"
                >
                  Add
                </button>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Link
              href="/work-orders"
              className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 font-medium text-xs bg-white"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs shadow-xs disabled:opacity-50"
            >
              {loading ? 'Saving...' : 'Save & Configure ROs →'}
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
