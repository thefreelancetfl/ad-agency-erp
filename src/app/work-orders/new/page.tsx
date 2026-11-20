'use client';

import React, { useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { useRouter } from 'next/navigation';
import {
  FileText,
  Upload,
  Plus,
  Trash2,
  ArrowLeft,
  CheckCircle,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import Link from 'next/link';

export default function NewWorkOrderPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    woNumber: 'DIPR/MP/2026/' + Math.floor(1000 + Math.random() * 9000),
    departmentName: 'सूचना एवं जनसंपर्क विभाग (DIPR), म.प्र. शासन',
    subject: 'लाडली बहना योजना - मासिक आर्थिक संबल सहायता अभियान',
    targetDate: '2026-11-28',
    widthCm: '16',
    heightCm: '25',
    govtGrossBudget: '250000',
    notes: 'मध्य प्रदेश राज्य के सभी प्रमुख दैनिक समाचार पत्रों के राज्य एवं डाक संस्करणों में प्राथमिकता से प्रकाशित किया जाना है।',
  });

  const [creatives, setCreatives] = useState([
    { language: 'Hindi', fileType: 'PDF', fileName: 'ladli_bahna_hindi_print.pdf', fileUrl: '/uploads/creatives/ladli_bahna_hindi.pdf' },
    { language: 'English', fileType: 'PDF', fileName: 'ladli_bahna_english.pdf', fileUrl: '/uploads/creatives/ladli_bahna_english.pdf' }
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
      alert('कृपया क्रिएटिव फाइल का नाम दर्ज करें');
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
      if (!res.ok) throw new Error(data.error || 'वर्क ऑर्डर दर्ज करने में त्रुटि');

      router.push(`/work-orders/${data.workOrderId}`);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <Link
            href="/work-orders"
            className="inline-flex items-center gap-1.5 text-xs md:text-sm font-semibold text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4" />
            वर्क ऑर्डर सूची पर वापस जाएं
          </Link>

          <span className="text-xs bg-blue-50 text-blue-700 px-3 py-1 rounded-full font-medium border border-blue-200">
            चरण 2: वर्क ऑर्डर एवं क्रिएटिव मैपिंग
          </span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="rounded-xl bg-red-50 p-4 text-sm text-red-700 flex items-center gap-2 border border-red-200">
              <AlertCircle className="h-5 w-5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Core Work Order Details */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-5">
            <div className="border-b border-slate-200 pb-3">
              <h3 className="text-lg font-bold text-slate-900">मूल सरकारी वर्क ऑर्डर विवरण</h3>
              <p className="text-xs text-slate-500">विभाग द्वारा जारी लेटर/ईमेल की जानकारी भरें</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                  वर्क ऑर्डर संख्या (WO Number) *
                </label>
                <input
                  type="text"
                  required
                  value={form.woNumber}
                  onChange={(e) => setForm({ ...form, woNumber: e.target.value })}
                  className="w-full text-sm rounded-lg border border-slate-300 p-2.5 font-semibold text-blue-700 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                  प्रकाशन की तारीख (Release Date) *
                </label>
                <input
                  type="date"
                  required
                  value={form.targetDate}
                  onChange={(e) => setForm({ ...form, targetDate: e.target.value })}
                  className="w-full text-sm rounded-lg border border-slate-300 p-2.5 font-semibold text-slate-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                  सरकारी विभाग का नाम (Department / Directorate) *
                </label>
                <input
                  type="text"
                  required
                  value={form.departmentName}
                  onChange={(e) => setForm({ ...form, departmentName: e.target.value })}
                  className="w-full text-sm rounded-lg border border-slate-300 p-2.5 text-slate-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                  विज्ञापन का विषय (Subject / Campaign Title) *
                </label>
                <input
                  type="text"
                  required
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  className="w-full text-sm rounded-lg border border-slate-300 p-2.5 text-slate-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                  विज्ञापन चौड़ाई (Width in cm) *
                </label>
                <input
                  type="number"
                  step="0.5"
                  required
                  value={form.widthCm}
                  onChange={(e) => setForm({ ...form, widthCm: e.target.value })}
                  className="w-full text-sm rounded-lg border border-slate-300 p-2.5 text-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                  विज्ञापन ऊंचाई (Height in cm) *
                </label>
                <input
                  type="number"
                  step="0.5"
                  required
                  value={form.heightCm}
                  onChange={(e) => setForm({ ...form, heightCm: e.target.value })}
                  className="w-full text-sm rounded-lg border border-slate-300 p-2.5 text-slate-900"
                />
              </div>

              <div className="md:col-span-2 bg-blue-50/60 p-3 rounded-xl border border-blue-100 flex items-center justify-between text-xs md:text-sm">
                <span className="font-semibold text-blue-900">
                  कुल विज्ञापन क्षेत्रफल (Total Area):
                </span>
                <span className="font-extrabold text-blue-700 text-base">
                  {totalArea} वर्ग सेंटीमीटर (Sq. cm)
                </span>
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                  विशेष निर्देश (Notes / Remarks)
                </label>
                <textarea
                  rows={2}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  className="w-full text-sm rounded-lg border border-slate-300 p-2.5 text-slate-900"
                />
              </div>
            </div>
          </div>

          {/* Creatives Linking by Language */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="border-b border-slate-200 pb-3">
              <h3 className="text-lg font-bold text-slate-900">क्रिएटिव फाइलें (भाषा अनुसार मैपिंग)</h3>
              <p className="text-xs text-slate-500">
                प्रत्येक भाषा (हिंदी, अंग्रेजी, उर्दू आदि) के लिए सही क्रिएटिव जोड़ें, ताकि संबंधित अखबारों को सही फाइल स्वतः जा सके।
              </p>
            </div>

            {/* List of Attached Creatives */}
            <div className="space-y-2">
              {creatives.map((c, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs md:text-sm"
                >
                  <div className="flex items-center gap-3">
                    <span className="px-2.5 py-1 rounded-md font-bold text-xs bg-blue-100 text-blue-800 border border-blue-200">
                      {c.language}
                    </span>
                    <span className="font-medium text-slate-800">{c.fileName}</span>
                    <span className="text-slate-400 text-xs">({c.fileType})</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleRemoveCreative(idx)}
                    className="text-red-500 hover:text-red-700 p-1 rounded-md"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>

            {/* Add New Creative Inline */}
            <div className="p-4 rounded-xl bg-slate-50 border border-dashed border-slate-300 space-y-3">
              <div className="text-xs font-bold uppercase tracking-wide text-slate-700">
                + नया क्रिएटिव जोड़ें
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                <div>
                  <select
                    value={newLang}
                    onChange={(e) => setNewLang(e.target.value)}
                    className="w-full text-xs rounded-lg border border-slate-300 p-2 bg-white font-medium"
                  >
                    <option value="Hindi">हिंदी (Hindi)</option>
                    <option value="English">अंग्रेजी (English)</option>
                    <option value="Urdu">उर्दू (Urdu)</option>
                    <option value="Punjabi">पंजाबी (Punjabi)</option>
                    <option value="Other">अन्य (Other)</option>
                  </select>
                </div>
                <div>
                  <select
                    value={newType}
                    onChange={(e) => setNewType(e.target.value)}
                    className="w-full text-xs rounded-lg border border-slate-300 p-2 bg-white font-medium"
                  >
                    <option value="PDF">PDF</option>
                    <option value="CDR">CDR (CorelDraw)</option>
                    <option value="JPG">JPG / Image</option>
                  </select>
                </div>
                <div className="sm:col-span-2 flex gap-2">
                  <input
                    type="text"
                    value={newFileName}
                    onChange={(e) => setNewFileName(e.target.value)}
                    placeholder="फ़ाइल का नाम दर्ज करें (उदा. ad_urdu_final.pdf)"
                    className="w-full text-xs rounded-lg border border-slate-300 p-2 bg-white"
                  />
                  <button
                    type="button"
                    onClick={handleAddCreative}
                    className="px-3 py-2 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-lg shrink-0"
                  >
                    जोड़ें
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <Link
              href="/work-orders"
              className="px-5 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-700 font-semibold text-sm hover:bg-slate-50"
            >
              रद्द करें
            </Link>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-500/20 disabled:opacity-50"
            >
              {loading ? 'सहेजा जा रहा है...' : 'वर्क ऑर्डर सहेजें और RO तैयार करें →'}
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
