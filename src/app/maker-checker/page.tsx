'use client';

import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import {
  Send,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Eye,
  Mail,
  FileCheck,
  Building2,
  Calendar,
  X,
  Sparkles,
} from 'lucide-react';

export default function MakerCheckerPage() {
  const [ros, setRos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [dispatching, setDispatching] = useState(false);
  const [previewRo, setPreviewRo] = useState<any | null>(null);
  const [successMsg, setSuccessMsg] = useState('');

  const fetchRos = async () => {
    try {
      const res = await fetch('/api/ros');
      const data = await res.json();
      const list = data.runOrders || [];
      setRos(list);

      // Pre-select all un-sent / draft ROs
      const unsent = list.filter((r: any) => r.emailStatus !== 'Sent').map((r: any) => r.id);
      setSelectedIds(unsent);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRos();
  }, []);

  const handleToggleSelect = (id: number) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((item) => item !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const handleSelectAll = () => {
    if (selectedIds.length === ros.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(ros.map((r) => r.id));
    }
  };

  const handleApproveAndDispatch = async () => {
    if (selectedIds.length === 0) {
      alert('कृपया कम से कम एक रिलीज़ ऑर्डर (RO) का चयन करें।');
      return;
    }

    if (!confirm(`क्या आप चयनित ${selectedIds.length} समाचार पत्रों को व्यक्तिगत RO और क्रिएटिव ईमेल भेजने के लिए अधिकृत करते हैं?`)) {
      return;
    }

    setDispatching(true);
    setSuccessMsg('');

    try {
      const res = await fetch('/api/emails/dispatch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ roIds: selectedIds }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setSuccessMsg(data.message);
      await fetchRos();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setDispatching(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-800 border border-blue-200">
              <ShieldCheck className="h-3.5 w-3.5" />
              Maker-Checker Security Gate
            </div>
            <h2 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">
              प्री-डिस्पैच सत्यापन एवं ईमेल प्रेषण (Maker-Checker)
            </h2>
            <p className="text-xs md:text-sm text-slate-500">
              अखबार, ईमेल आईडी, RO नंबर और सही भाषा क्रिएटिव का मिलान करके सुरक्षित एकमुश्त डिस्पैच
            </p>
          </div>

          <button
            onClick={handleApproveAndDispatch}
            disabled={dispatching || selectedIds.length === 0}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs md:text-sm shadow-md shadow-blue-500/25 disabled:opacity-50 transition cursor-pointer"
          >
            <Send className="h-4 w-4" />
            {dispatching ? 'ईमेल भेजे जा रहे हैं...' : `अनुमोदन करें एवं ${selectedIds.length} ईमेल भेजें`}
          </button>
        </div>

        {successMsg && (
          <div className="rounded-xl bg-emerald-50 p-4 text-xs md:text-sm text-emerald-800 flex items-center gap-2 border border-emerald-200">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Verification Matrix Table */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-4 border-b border-slate-200 bg-slate-50/50 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={handleSelectAll}
                className="text-xs font-bold text-blue-600 hover:text-blue-800"
              >
                {selectedIds.length === ros.length ? 'सभी अचयनित करें' : 'सभी चुनें'}
              </button>
              <span className="text-xs text-slate-500 font-medium">
                ({selectedIds.length} चयनित)
              </span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs md:text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase text-[11px] font-bold">
                <tr>
                  <th className="px-4 py-3 w-10 text-center">सत्यापन</th>
                  <th className="px-4 py-3">अखबार का नाम</th>
                  <th className="px-4 py-3">बुकिंग ईमेल आईडी</th>
                  <th className="px-4 py-3">संलग्न RO नंबर</th>
                  <th className="px-4 py-3">क्रिएटिव भाषा व थंबनेल</th>
                  <th className="px-4 py-3">प्रकाशन तिथि</th>
                  <th className="px-4 py-3">स्थिति</th>
                  <th className="px-4 py-3 text-right">ईमेल प्रिव्यू</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {loading ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-slate-500">
                      लोड हो रहा है...
                    </td>
                  </tr>
                ) : ros.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-slate-500">
                      कोई रिलीज़ ऑर्डर नहीं मिला। पहले वर्क ऑर्डर से RO जेनरेट करें।
                    </td>
                  </tr>
                ) : (
                  ros.map((ro) => {
                    const isChecked = selectedIds.includes(ro.id);

                    return (
                      <tr
                        key={ro.id}
                        className={`hover:bg-slate-50/80 transition ${
                          isChecked ? 'bg-blue-50/30' : ''
                        }`}
                      >
                        <td className="px-4 py-3.5 text-center">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => handleToggleSelect(ro.id)}
                            className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                          />
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="font-bold text-slate-900">{ro.newspaperName}</div>
                          <div className="text-[11px] text-slate-500">{ro.edition}</div>
                        </td>
                        <td className="px-4 py-3.5 font-medium text-slate-800">
                          <div className="flex items-center gap-1.5">
                            <Mail className="h-3.5 w-3.5 text-slate-400" />
                            {ro.bookingEmail}
                          </div>
                        </td>
                        <td className="px-4 py-3.5 font-bold text-blue-600">
                          {ro.roNumber}
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-purple-50 border border-purple-200 text-purple-800 text-xs font-bold">
                            <span className="h-2 w-2 rounded-full bg-purple-600" />
                            {ro.language || 'Hindi'} विज्ञापन
                          </div>
                        </td>
                        <td className="px-4 py-3.5 font-semibold text-slate-900 whitespace-nowrap">
                          {ro.targetDate}
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                              ro.emailStatus === 'Sent'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {ro.emailStatus === 'Sent' ? 'प्रेषित (Sent)' : 'प्रतीक्षारत (Queued)'}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => setPreviewRo(ro)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            प्रिव्यू
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Email Body Preview Modal */}
        {previewRo && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
            <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between border-b pb-3">
                <div className="flex items-center gap-2">
                  <Mail className="h-5 w-5 text-blue-600" />
                  <h3 className="font-bold text-slate-900">
                    ईमेल डिस्पैच प्रिव्यू ({previewRo.newspaperName})
                  </h3>
                </div>
                <button onClick={() => setPreviewRo(null)} className="text-slate-400 hover:text-slate-600">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1 text-xs">
                <div><span className="font-bold text-slate-700">प्रति (To):</span> {previewRo.bookingEmail}</div>
                <div><span className="font-bold text-slate-700">विषय (Subject):</span> [रिलीज़ ऑर्डर] {previewRo.roNumber} - {previewRo.departmentName} (प्रकाशन तिथि: {previewRo.targetDate})</div>
                <div><span className="font-bold text-slate-700">अटैचमेंट्स:</span> {previewRo.roNumber}.pdf, {previewRo.language}_creative.pdf</div>
              </div>

              <div className="p-4 border rounded-xl bg-white text-xs leading-relaxed text-slate-800 space-y-3">
                <div className="font-bold text-sm text-blue-900 border-b pb-2">
                  राष्ट्र मीडिया एडवरटाइजिंग एजेंसी, भोपाल
                </div>
                <p>सेवा में,<br />विज्ञापन प्रबंधक,<br /><strong>{previewRo.newspaperName}</strong> ({previewRo.edition})</p>
                <p>महोदय, कृपया हमारे आधिकारिक <strong>रिलीज़ ऑर्डर संख्या: {previewRo.roNumber}</strong> के अनुसार संलग्न विज्ञापन को निर्धारित प्रकाशन तिथि <strong>{previewRo.targetDate}</strong> को प्रकाशित करने का कष्ट करें।</p>
                
                <div className="p-3 bg-slate-50 rounded border space-y-1">
                  <div><strong>विज्ञापन विषय:</strong> {previewRo.subject}</div>
                  <div><strong>सरकारी विभाग:</strong> {previewRo.departmentName}</div>
                  <div><strong>साइज:</strong> {previewRo.totalSizeSqCm} वर्ग सेमी ({previewRo.position} | {previewRo.printType})</div>
                  <div><strong>विज्ञापन भाषा:</strong> {previewRo.language}</div>
                </div>

                <p className="text-[11px] text-slate-500">
                  प्रकाशन के तुरंत बाद 2 प्रतियां वाउचर समाचार पत्र (Tear Sheets) एवं बिल हमारे कार्यालय प्रेषित करें।
                </p>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  onClick={() => setPreviewRo(null)}
                  className="px-4 py-2 border rounded-lg text-xs font-semibold"
                >
                  बंद करें
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
