'use client';

import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { useToast } from '@/components/ToastProvider';
import { SkeletonTable, SkeletonCards } from '@/components/Skeleton';
import {
  Send,
  ShieldCheck,
  CheckCircle2,
  Mail,
  Eye,
  X,
  Building,
  AlertTriangle,
  Download,
  FileDown,
  Sparkles,
  FileText,
} from 'lucide-react';
import { generateRoPdf } from '@/lib/pdfGenerator';
import { getISTDateAndTime } from '@/lib/timezone';

export default function MakerCheckerPage() {
  const { toast } = useToast();
  const [ros, setRos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [dispatching, setDispatching] = useState(false);
  const [downloadingRos, setDownloadingRos] = useState(false);
  const [previewRo, setPreviewRo] = useState<any | null>(null);
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [agencySettings, setAgencySettings] = useState<any>(null);
  const [userRole, setUserRole] = useState<string>('');

  const isChecker = userRole === 'super_admin' || userRole === 'operations_manager';

  const fetchRos = async () => {
    try {
      const [roRes, setRes, meRes] = await Promise.all([
        fetch('/api/ros').then((r) => r.json()),
        fetch('/api/settings').then((r) => r.json()).catch(() => ({ settings: null })),
        fetch('/api/auth/me').then((r) => r.json()).catch(() => ({ user: null })),
      ]);
      const list = roRes.runOrders || [];
      setRos(list);
      setAgencySettings(setRes?.settings || null);
      if (meRes?.user?.role) setUserRole(meRes.user.role);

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
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('auto') === '1') {
        const wo = params.get('wo') || 'Sanction Order';
        const count = params.get('ros') || 'all';
        setSuccessMsg(
          `✓ Auto-Pipeline Complete! Work Order ${wo} and ${count} Release Orders generated automatically. Review below and click "Authorize & Dispatch" to send all emails!`
        );
      }
    }
  }, []);

  const handleDownloadSelectedRos = async () => {
    const selectedRos = ros.filter((r) => selectedIds.includes(r.id));
    if (selectedRos.length === 0) {
      toast.warning('Please select at least one RO to download.');
      return;
    }

    setDownloadingRos(true);
    setSuccessMsg('');

    try {
      const agencyName = agencySettings?.agencyName || 'National Media Advertising Agency';
      const agencyAddress = agencySettings?.address || 'Plot 42, Zone-1, Press Complex, MP Nagar, Bhopal - 462011';
      const agencyPhone = agencySettings?.phone || '+91 755 2468000';
      const agencyEmail = agencySettings?.email || 'contact@nationalmedia.in';
      const agencyGst = agencySettings?.gstNumber || '23AAACR1234F1Z9';

      for (const ro of selectedRos) {
        const doc = generateRoPdf({
          agencyName,
          agencyAddress,
          agencyPhone,
          agencyEmail,
          agencyGst,
          logoUrl: agencySettings?.logoUrl || undefined,
          letterheadHeaderUrl: agencySettings?.letterheadHeaderUrl || undefined,
          letterheadFooterUrl: agencySettings?.letterheadFooterUrl || undefined,
          letterheadWatermarkUrl: agencySettings?.letterheadWatermarkUrl || undefined,
          roNumber: ro.roNumber,
          date: ro.createdAt ? new Date(ro.createdAt).toLocaleDateString('en-GB') : new Date().toLocaleDateString('en-GB'),
          newspaperName: ro.newspaperName || 'Newspaper',
          edition: ro.edition || 'Main Edition',
          language: ro.language || 'Hindi',
          departmentName: ro.departmentName || 'Directorate of Information & Public Relations',
          subject: ro.subject || 'Government Publication',
          targetDate: ro.targetDate || getISTDateAndTime().date,
          widthCm: ro.widthCm || 16,
          heightCm: ro.heightCm || 25,
          totalSizeSqCm: ro.totalSizeSqCm || 400,
          position: ro.position || 'Any / Inside Page',
          printType: ro.printType || 'Color',
          baseRate: ro.baseRate ?? null,
          effectiveRate: ro.effectiveRate ?? null,
          grossAmount: ro.grossAmount ?? null,
          agencyDiscountPct: ro.agencyDiscountPct ?? null,
          discountAmount: ro.discountAmount ?? null,
          netPayable: ro.netPayable ?? null,
          hideFinancials: !isChecker,
        });

        doc.save(`RO_${ro.roNumber}_${(ro.newspaperName || 'Paper').replace(/\s+/g, '_')}.pdf`);
        // Small interval to let browser trigger downloads cleanly
        await new Promise((resolve) => setTimeout(resolve, 300));
      }

      setSuccessMsg(`✓ Successfully generated and downloaded ${selectedRos.length} Release Order PDFs!`);
      toast.success(`Downloaded ${selectedRos.length} Release Order PDFs!`);
    } catch (err: any) {
      toast.error('Error downloading ROs: ' + err.message);
    } finally {
      setDownloadingRos(false);
    }
  };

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

  const handleConfirmDispatch = async () => {
    if (selectedIds.length === 0) return;

    setDispatching(true);
    setSuccessMsg('');
    setConfirmModalOpen(false);

    try {
      const res = await fetch('/api/emails/dispatch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ roIds: selectedIds }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setSuccessMsg(data.message);
      toast.success(data.message || 'Release orders dispatched!');
      await fetchRos();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setDispatching(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-4 md:space-y-6">
        {/* Header */}
        <div className="neo-glass-card p-4 md:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="badge-3d-purple px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider flex items-center gap-1">
                <ShieldCheck className="h-3 w-3" />
                Dual Authorization Gate
              </span>
              <span className="text-[11px] font-bold text-slate-500">Maker-Checker Policy</span>
            </div>
            <h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">
              Pre-Dispatch Maker-Checker
            </h1>
            <p className="text-xs text-slate-500 font-medium">
              Verify scheduled release date, media rates & creative artwork attachments before sending
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap self-start sm:self-auto">
            <button
              onClick={handleDownloadSelectedRos}
              disabled={downloadingRos || selectedIds.length === 0}
              className="px-4 py-2.5 rounded-xl border-2 border-indigo-200 dark:border-indigo-800 bg-white/90 dark:bg-slate-800 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-50 text-xs font-black shadow-xs transition inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
              title="Download selected Release Orders as official printable PDFs"
            >
              <Download className="h-4 w-4 text-indigo-600" />
              <span>{downloadingRos ? 'Generating PDFs...' : `Download All Approved ROs (${selectedIds.length})`}</span>
            </button>

            {isChecker ? (
              <button
                onClick={() => setConfirmModalOpen(true)}
                disabled={dispatching || selectedIds.length === 0}
                className="neo-btn-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-extrabold shadow-md disabled:opacity-50 transition cursor-pointer"
              >
                <Send className="h-4 w-4" />
                <span>{dispatching ? 'Sending Emails...' : `Authorize & Dispatch (${selectedIds.length})`}</span>
              </button>
            ) : (
              <span className="px-3.5 py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-extrabold inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-amber-600" />
                <span>Maker Review Mode • Awaiting Checker Approval</span>
              </span>
            )}
          </div>
        </div>

        {successMsg && (
          <div className="rounded-2xl bg-emerald-50/90 p-4 text-xs text-emerald-800 flex items-center gap-2.5 border border-emerald-200 shadow-sm animate-in fade-in duration-200">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
            <span className="font-bold">{successMsg}</span>
          </div>
        )}

        {/* Verification Matrix Container (ref_9) */}
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <button
              onClick={handleSelectAll}
              className="font-extrabold text-xs text-blue-600 hover:text-blue-800 cursor-pointer"
            >
              {selectedIds.length === ros.length ? 'Deselect All' : 'Select All Newspapers'}
            </button>
            <span className="text-xs text-slate-400 font-bold">({selectedIds.length} of {ros.length} selected for dispatch)</span>
          </div>

          {/* Desktop Table View */}
          <div className="hidden md:block neo-glass-card overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/70 border-b border-slate-100 text-slate-400 uppercase text-[10px] font-black">
                <tr>
                  <th className="px-4 py-3 w-10 text-center">Verify</th>
                  <th className="px-4 py-3">Newspaper</th>
                  <th className="px-4 py-3">Booking Email</th>
                  <th className="px-4 py-3">RO #</th>
                  <th className="px-4 py-3">Language</th>
                  <th className="px-4 py-3">Target Date</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Preview</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={8} className="p-4">
                      <SkeletonTable rows={4} cols={8} />
                    </td>
                  </tr>
                ) : ros.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-slate-400 font-medium">No release orders waiting for dispatch.</td>
                  </tr>
                ) : (
                  ros.map((ro) => {
                    const isChecked = selectedIds.includes(ro.id);
                    return (
                      <tr key={ro.id} className={isChecked ? 'bg-blue-50/30' : 'hover:bg-slate-50/50 transition-colors'}>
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
                        <td className="px-4 py-3 font-extrabold text-blue-600">{ro.roNumber}</td>
                        <td className="px-4 py-3">
                          <span className="badge-3d-purple px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase">
                            {ro.language || 'Hindi'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-slate-800 font-bold">{ro.targetDate}</td>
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

          {/* Mobile Individual Depth Cards (ref_4, ref_8) */}
          <div className="md:hidden space-y-3">
            {loading ? (
              <SkeletonCards count={2} />
            ) : ros.length === 0 ? (
              <div className="neo-glass-card p-6 text-center text-slate-400 text-xs font-medium">No release orders waiting for dispatch.</div>
            ) : (
              ros.map((ro) => {
                const isChecked = selectedIds.includes(ro.id);
                return (
                  <div
                    key={ro.id}
                    onClick={() => handleToggleSelect(ro.id)}
                    className={`neo-glass-card p-4 space-y-2.5 text-xs transition-all cursor-pointer ${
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

        {/* Custom Apple-Style Dispatch Confirmation Modal (Fix for Audit Finding #5) */}
        {confirmModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
            <div className="neo-glass-card max-w-sm w-full p-5 space-y-4 shadow-2xl bg-white dark:bg-slate-900 border border-white dark:border-slate-700/80 dark:text-slate-100">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <Send className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm text-slate-900">Authorize Email Dispatch</h3>
                  <p className="text-[11px] text-slate-400 font-medium">Maker-Checker Final Clearance</p>
                </div>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">
                You are about to transmit official Release Orders and linked creative artwork PDFs to <strong>{selectedIds.length} newspapers</strong>.
              </p>

              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100 text-xs space-y-1">
                <div className="text-slate-500 text-[10px] uppercase font-bold">Selected Media Houses:</div>
                <div className="font-bold text-slate-800 truncate">
                  {ros.filter(r => selectedIds.includes(r.id)).map(r => r.newspaperName).slice(0, 3).join(', ')}
                  {selectedIds.length > 3 ? ` + ${selectedIds.length - 3} more` : ''}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setConfirmModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-bold text-xs hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDispatch}
                  className="neo-btn-primary px-5 py-2 rounded-xl text-xs font-extrabold shadow-md cursor-pointer"
                >
                  Confirm & Dispatch Now
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Email Preview Modal */}
        {previewRo && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
            <div className="neo-glass-card max-w-md w-full p-5 space-y-3.5 shadow-2xl bg-white dark:bg-slate-900 border border-white dark:border-slate-700/80 dark:text-slate-100">
              <div className="flex items-center justify-between border-b pb-2.5">
                <div className="flex items-center gap-2">
                  <span className="macos-dot macos-dot-red" />
                  <span className="macos-dot macos-dot-yellow" />
                  <span className="macos-dot macos-dot-green" />
                  <span className="font-extrabold text-xs text-slate-900 ml-1">Email Dispatch Preview</span>
                </div>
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
                <div className="p-2.5 bg-slate-50 dark:bg-slate-800 rounded-lg text-[11px] space-y-1.5 border border-slate-100 dark:border-slate-700">
                  <div><strong>Subject:</strong> {previewRo.subject}</div>
                  <div><strong>Dimensions:</strong> {previewRo.totalSizeSqCm} sq cm ({previewRo.position})</div>
                  <div>
                    <strong>Creative: </strong>
                    {previewRo.matchedCreative ? (
                      <span className="text-emerald-700 dark:text-emerald-400 font-bold">
                        ✓ {previewRo.matchedCreative.fileName} ({previewRo.matchedCreative.language} attached)
                      </span>
                    ) : (
                      <span className="text-amber-700 dark:text-amber-400 font-bold bg-amber-50 dark:bg-amber-950/50 px-2 py-0.5 rounded border border-amber-200 dark:border-amber-800 inline-block">
                        ⚠️ Will send creative later (Late Creative Mode — reserve space)
                      </span>
                    )}
                  </div>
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
