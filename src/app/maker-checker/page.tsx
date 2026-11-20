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
  Building,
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
      <div className="space-y-4 md:space-y-6">
        {/* Header */}
        <div className="apple-glass rounded-2xl p-4 md:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold text-blue-600 mb-0.5">
              <ShieldCheck className="h-4 w-4" />
              <span>Pre-Dispatch Approval Matrix</span>
            </div>
            <h1 className="text-lg md:text-xl font-bold text-slate-900 tracking-tight">Maker-Checker Gate</h1>
            <p className="text-xs text-slate-500">Verify RO numbers, recipient emails & creative attachments</p>
          </div>

          <button
            onClick={handleApproveAndDispatch}
            disabled={dispatching || selectedIds.length === 0}
            className="apple-button-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold shadow-md disabled:opacity-50 transition cursor-pointer self-start sm:self-auto"
          >
            <Send className="h-4 w-4" />
            <span>{dispatching ? 'Sending Emails...' : `Approve & Dispatch (${selectedIds.length})`}</span>
          </button>
        </div>

        {successMsg && (
          <div className="rounded-2xl bg-emerald-50/90 p-3.5 text-xs text-emerald-800 flex items-center gap-2 border border-emerald-200 shadow-sm">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span className="font-medium">{successMsg}</span>
          </div>
        )}

        {/* Verification Matrix Card Container */}
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <button
              onClick={handleSelectAll}
              className="font-bold text-xs text-blue-600 hover:text-blue-800 cursor-pointer"
            >
              {selectedIds.length === ros.length ? 'Deselect All' : 'Select All Newspapers'}
            </button>
            <span className="text-xs text-slate-400 font-medium">({selectedIds.length} of {ros.length} selected)</span>
          </div>

          {/* Desktop Table View */}
          <div className="hidden md:block apple-depth-card overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/70 border-b border-slate-100 text-slate-400 uppercase text-[10px] font-bold">
                <tr>
                  <th className="px-4 py-3 w-10 text-center">Verify</th>
                  <th className="px-4 py-3">Newspaper</th>
                  <th className="px-4 py-3">Email Address</th>
                  <th className="px-4 py-3">RO #</th>
                  <th className="px-4 py-3">Creative</th>
                  <th className="px-4 py-3">Target Date</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Preview</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-slate-400">Loading RO records...</td>
                  </tr>
                ) : ros.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-slate-400">No ROs found.</td>
                  </tr>
                ) : (
                  ros.map((ro) => {
                    const isChecked = selectedIds.includes(ro.id);
                    return (
                      <tr key={ro.id} className={isChecked ? 'bg-blue-50/30' : 'hover:bg-slate-50/50'}>
                        <td className="px-4 py-3 text-center">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => handleToggleSelect(ro.id)}
                            className="rounded text-blue-600 cursor-pointer h-4 w-4"
                          />
                        </td>
                        <td className="px-4 py-3 font-bold text-slate-900">{ro.newspaperName}</td>
                        <td className="px-4 py-3 text-slate-600 font-mono text-[11px]">{ro.bookingEmail}</td>
                        <td className="px-4 py-3 font-bold text-blue-600">{ro.roNumber}</td>
                        <td className="px-4 py-3">
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-200/60">
                            {ro.language || 'Hindi'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-slate-800 font-semibold">{ro.targetDate}</td>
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
                            onClick={() => setPreviewRo(ro)}
                            className="text-xs font-bold text-blue-600 hover:text-blue-800 cursor-pointer"
                          >
                            Preview Email →
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile Individual Depth Cards (Zero Horizontal Scroll!) */}
          <div className="md:hidden space-y-3">
            {loading ? (
              <div className="apple-depth-card p-6 text-center text-slate-400 text-xs">Loading RO records...</div>
            ) : ros.length === 0 ? (
              <div className="apple-depth-card p-6 text-center text-slate-400 text-xs">No ROs found.</div>
            ) : (
              ros.map((ro) => {
                const isChecked = selectedIds.includes(ro.id);
                return (
                  <div
                    key={ro.id}
                    onClick={() => handleToggleSelect(ro.id)}
                    className={`apple-depth-card p-4 space-y-2 text-xs transition-all cursor-pointer ${
                      isChecked ? 'ring-2 ring-blue-600 bg-blue-50/20' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => {}}
                          className="rounded text-blue-600 pointer-events-none h-4 w-4"
                        />
                        <span className="font-extrabold text-blue-600 text-xs">{ro.roNumber}</span>
                      </div>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        ro.emailStatus === 'Sent' 
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                          : 'bg-amber-50 text-amber-700 border-amber-200'
                      }`}>
                        {ro.emailStatus}
                      </span>
                    </div>

                    <div className="font-bold text-slate-900 text-sm">{ro.newspaperName}</div>
                    <div className="text-[11px] text-slate-500 font-mono truncate">{ro.bookingEmail}</div>

                    <div className="flex items-center justify-between text-[11px] pt-2 border-t border-slate-100 font-medium" onClick={(e) => e.stopPropagation()}>
                      <span className="text-slate-600">{ro.targetDate} ({ro.language})</span>
                      <button
                        onClick={() => setPreviewRo(ro)}
                        className="text-blue-600 font-bold hover:underline cursor-pointer"
                      >
                        Preview Email →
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
            <div className="apple-floating-card max-w-md w-full p-5 space-y-3.5">
              <div className="flex items-center justify-between border-b pb-2.5">
                <span className="font-bold text-xs text-slate-900">Email Dispatch Preview</span>
                <button onClick={() => setPreviewRo(null)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="text-xs space-y-1.5 bg-slate-50/80 p-3 rounded-xl border border-slate-100">
                <div><span className="text-slate-400 font-semibold">To:</span> <span className="font-mono">{previewRo.bookingEmail}</span></div>
                <div><span className="text-slate-400 font-semibold">Subject:</span> <span className="font-semibold text-slate-900">[Release Order] {previewRo.roNumber} — {previewRo.departmentName}</span></div>
              </div>

              <div className="text-xs space-y-2.5 p-3.5 border border-slate-200 rounded-xl bg-white max-h-52 overflow-y-auto">
                <p className="font-bold text-slate-900">Dear Advertisement Manager, {previewRo.newspaperName}</p>
                <p className="text-slate-600">Please release the official advertisement under RO #{previewRo.roNumber} on {previewRo.targetDate}.</p>
                <div className="p-2.5 bg-slate-50 rounded-lg text-[11px] space-y-1 border border-slate-100">
                  <div><strong>Subject:</strong> {previewRo.subject}</div>
                  <div><strong>Dimensions:</strong> {previewRo.totalSizeSqCm} sq cm ({previewRo.position})</div>
                  <div><strong>Creative:</strong> {previewRo.language} ad attached</div>
                </div>
                <p className="text-[11px] text-slate-500 italic">
                  Note: Hardcopy vouchers (full newspaper) required for bill settlement.
                </p>
              </div>

              <div className="flex justify-end pt-1">
                <button
                  onClick={() => setPreviewRo(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs rounded-xl font-bold transition cursor-pointer"
                >
                  Close Preview
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
