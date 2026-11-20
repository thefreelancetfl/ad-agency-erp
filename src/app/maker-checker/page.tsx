'use client';

import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import {
  Send,
  ShieldCheck,
  CheckCircle2,
  Mail,
  Eye,
  X,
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
      alert('Select at least one RO to dispatch.');
      return;
    }

    if (!confirm(`Authorize dispatch for ${selectedIds.length} newspapers?`)) {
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
      <div className="space-y-4">
        {/* Header */}
        <div className="apple-glass rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold text-blue-600 mb-0.5">
              <ShieldCheck className="h-3.5 w-3.5" />
              Pre-Dispatch Gate
            </div>
            <h1 className="text-lg font-bold text-slate-900 tracking-tight">Maker-Checker</h1>
            <p className="text-xs text-slate-500">Verify RO numbers, recipient emails & creative attachments</p>
          </div>

          <button
            onClick={handleApproveAndDispatch}
            disabled={dispatching || selectedIds.length === 0}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold shadow-xs disabled:opacity-50 transition"
          >
            <Send className="h-3.5 w-3.5" />
            {dispatching ? 'Sending...' : `Approve & Dispatch (${selectedIds.length})`}
          </button>
        </div>

        {successMsg && (
          <div className="rounded-xl bg-emerald-50 p-3 text-xs text-emerald-800 flex items-center gap-2 border border-emerald-200">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Verification Matrix */}
        <div className="apple-glass rounded-2xl overflow-hidden">
          <div className="p-3 border-b border-slate-100 flex items-center justify-between text-xs">
            <button
              onClick={handleSelectAll}
              className="font-bold text-blue-600 hover:text-blue-800"
            >
              {selectedIds.length === ros.length ? 'Deselect All' : 'Select All'}
            </button>
            <span className="text-slate-400 font-medium">({selectedIds.length} selected)</span>
          </div>

          {/* Desktop Table View */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/50 text-slate-400 uppercase text-[10px] font-bold">
                <tr>
                  <th className="px-4 py-2.5 w-8 text-center">Verify</th>
                  <th className="px-4 py-2.5">Newspaper</th>
                  <th className="px-4 py-2.5">Email</th>
                  <th className="px-4 py-2.5">RO #</th>
                  <th className="px-4 py-2.5">Creative</th>
                  <th className="px-4 py-2.5">Target Date</th>
                  <th className="px-4 py-2.5">Status</th>
                  <th className="px-4 py-2.5 text-right">Preview</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-slate-400">Loading...</td>
                  </tr>
                ) : ros.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-slate-400">No ROs found.</td>
                  </tr>
                ) : (
                  ros.map((ro) => {
                    const isChecked = selectedIds.includes(ro.id);
                    return (
                      <tr key={ro.id} className={isChecked ? 'bg-blue-50/20' : ''}>
                        <td className="px-4 py-2.5 text-center">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => handleToggleSelect(ro.id)}
                            className="rounded text-blue-600 cursor-pointer"
                          />
                        </td>
                        <td className="px-4 py-2.5 font-semibold text-slate-800">{ro.newspaperName}</td>
                        <td className="px-4 py-2.5 text-slate-600">{ro.bookingEmail}</td>
                        <td className="px-4 py-2.5 font-bold text-blue-600">{ro.roNumber}</td>
                        <td className="px-4 py-2.5">
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-50 text-purple-700">
                            {ro.language || 'Hindi'}
                          </span>
                        </td>
                        <td className="px-4 py-2.5 text-slate-800 font-medium">{ro.targetDate}</td>
                        <td className="px-4 py-2.5">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                            ro.emailStatus === 'Sent' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                          }`}>
                            {ro.emailStatus}
                          </span>
                        </td>
                        <td className="px-4 py-2.5 text-right">
                          <button
                            onClick={() => setPreviewRo(ro)}
                            className="text-xs font-medium text-slate-600 hover:text-slate-900"
                          >
                            Preview
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile Card View (Zero Horizontal Scroll!) */}
          <div className="md:hidden divide-y divide-slate-100">
            {loading ? (
              <div className="p-6 text-center text-slate-400 text-xs">Loading...</div>
            ) : ros.length === 0 ? (
              <div className="p-6 text-center text-slate-400 text-xs">No ROs found.</div>
            ) : (
              ros.map((ro) => {
                const isChecked = selectedIds.includes(ro.id);
                return (
                  <div
                    key={ro.id}
                    onClick={() => handleToggleSelect(ro.id)}
                    className={`p-3 space-y-1.5 text-xs transition cursor-pointer ${
                      isChecked ? 'bg-blue-50/30' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => {}}
                          className="rounded text-blue-600 pointer-events-none"
                        />
                        <span className="font-bold text-blue-600">{ro.roNumber}</span>
                      </div>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                        ro.emailStatus === 'Sent' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                      }`}>
                        {ro.emailStatus}
                      </span>
                    </div>

                    <div className="font-semibold text-slate-900">{ro.newspaperName}</div>
                    <div className="text-[11px] text-slate-500 truncate">{ro.bookingEmail}</div>

                    <div className="flex items-center justify-between text-[11px] pt-1 border-t border-slate-100" onClick={(e) => e.stopPropagation()}>
                      <span className="text-slate-500">{ro.targetDate} ({ro.language})</span>
                      <button
                        onClick={() => setPreviewRo(ro)}
                        className="text-blue-600 font-bold"
                      >
                        Preview →
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Email Preview Modal */}
        {previewRo && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
            <div className="bg-white rounded-2xl max-w-md w-full p-4 shadow-xl space-y-3">
              <div className="flex items-center justify-between border-b pb-2">
                <span className="font-bold text-xs text-slate-900">Email Preview</span>
                <button onClick={() => setPreviewRo(null)} className="text-slate-400 hover:text-slate-600">
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="text-xs space-y-1 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                <div><span className="text-slate-400">To:</span> {previewRo.bookingEmail}</div>
                <div><span className="text-slate-400">Subject:</span> [Release Order] {previewRo.roNumber} — {previewRo.departmentName}</div>
              </div>

              <div className="text-xs space-y-2 p-2.5 border rounded-xl bg-white max-h-48 overflow-y-auto">
                <p className="font-bold text-slate-900">Dear Advertisement Manager, {previewRo.newspaperName}</p>
                <p className="text-slate-600">Please release the official advertisement under RO #{previewRo.roNumber} on {previewRo.targetDate}.</p>
                <div className="p-2 bg-slate-50 rounded text-[11px] space-y-0.5">
                  <div>Subject: {previewRo.subject}</div>
                  <div>Dimensions: {previewRo.totalSizeSqCm} sq cm ({previewRo.position})</div>
                  <div>Creative: {previewRo.language} ad attached</div>
                </div>
              </div>

              <div className="flex justify-end pt-1">
                <button
                  onClick={() => setPreviewRo(null)}
                  className="px-3 py-1.5 bg-slate-100 text-slate-700 text-xs rounded-xl font-medium"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
