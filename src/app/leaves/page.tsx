'use client';

import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { useToast } from '@/components/ToastProvider';
import { SkeletonTable, SkeletonCards } from '@/components/Skeleton';
import {
  Calendar as CalendarIcon,
  PlusCircle,
  CheckCircle2,
  XCircle,
  Clock,
  AlertCircle,
  User,
  Check,
  X,
  FileText,
  Filter,
} from 'lucide-react';
import { getISTDateAndTime } from '@/lib/timezone';

const LEAVE_TYPES = [
  'Casual Leave (CL)',
  'Sick Leave (SL)',
  'Earned / Paid Leave (EL)',
  'Emergency Duty Leave',
];

export default function LeavesPage() {
  const { toast } = useToast();
  const [leavesList, setLeavesList] = useState<any[]>([]);
  const [currentUser, setCurrentUser] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL');

  const [form, setForm] = useState({
    leaveType: 'Casual Leave (CL)',
    startDate: getISTDateAndTime().date,
    endDate: getISTDateAndTime().date,
    reason: '',
  });

  const fetchLeaves = async () => {
    try {
      const res = await fetch('/api/leaves');
      const data = await res.json();
      setLeavesList(data.leaves || []);
      if (data.currentUser) setCurrentUser(data.currentUser);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaves();
  }, []);

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.reason.trim()) {
      toast.warning('Please state the reason for leave.');
      return;
    }

    setSubmitting(true);
    setSuccessMsg('');

    try {
      const res = await fetch('/api/leaves', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to submit leave');

      setSuccessMsg('Leave application submitted successfully! Your manager has been notified.');
      toast.success('Leave application submitted!');
      setIsModalOpen(false);
      setForm({
        leaveType: 'Casual Leave (CL)',
        startDate: getISTDateAndTime().date,
        endDate: getISTDateAndTime().date,
        reason: '',
      });
      await fetchLeaves();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleAction = async (leaveId: number, status: 'Approved' | 'Rejected') => {
    const remarks = prompt(`Enter remarks for ${status.toLowerCase()} this leave:`, status === 'Approved' ? 'Approved by Authority' : 'Cannot be approved due to urgent agency release deadline.');
    if (remarks === null) return;

    try {
      const res = await fetch('/api/leaves', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: leaveId,
          status,
          adminRemarks: remarks,
        }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || 'Action failed');
      setSuccessMsg(`Leave request marked as ${status}.`);
      toast.success(`Leave request marked as ${status}.`);
      await fetchLeaves();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const isManagerOrAdmin = currentUser?.role === 'super_admin' || currentUser?.role === 'operations_manager';

  const pendingLeaves = leavesList.filter((l) => l.status === 'Pending');
  const filteredLeaves = leavesList.filter((l) => filterStatus === 'ALL' || l.status === filterStatus);

  return (
    <DashboardLayout>
      <div className="space-y-4 md:space-y-6">
        {/* Header with macOS Traffic Lights & VisionOS Glass */}
        <div className="neo-glass-card p-4 md:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5 mb-1">
              <span className="macos-dot macos-dot-red" />
              <span className="macos-dot macos-dot-yellow" />
              <span className="macos-dot macos-dot-green" />
              <span className="text-xs font-bold text-indigo-600 ml-1.5 flex items-center gap-1">
                <CalendarIcon className="h-3.5 w-3.5" />
                <span>HR & Workforce Management</span>
              </span>
            </div>
            <h1 className="text-lg md:text-xl font-bold text-slate-900 tracking-tight">
              Employee Leave Portal & Approvals
            </h1>
            <p className="text-xs text-slate-500">
              Apply for leave, manage quotas, and multi-tier manager authorizations
            </p>
          </div>

          <button
            onClick={() => setIsModalOpen(true)}
            className="neo-btn-primary inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold shadow-md transition-all self-start sm:self-auto cursor-pointer"
          >
            <PlusCircle className="h-4 w-4" />
            <span>Apply for Leave</span>
          </button>
        </div>

        {successMsg && (
          <div className="rounded-2xl bg-emerald-50/90 p-3.5 text-xs text-emerald-800 flex items-center gap-2 border border-emerald-200 shadow-sm">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span className="font-medium">{successMsg}</span>
          </div>
        )}

        {/* Dynamic Leave Balance Overview Cards computed from D1 Approved Leaves */}
        {(() => {
          const myApproved = leavesList.filter(
            (l) => l.status === 'Approved' && (!currentUser?.id || l.userId === currentUser.id)
          );
          const clUsed = myApproved
            .filter((l) => /casual|cl/i.test(l.leaveType || ''))
            .reduce((s, l) => s + (Number(l.daysCount) || 0), 0);
          const slUsed = myApproved
            .filter((l) => /sick|sl/i.test(l.leaveType || ''))
            .reduce((s, l) => s + (Number(l.daysCount) || 0), 0);
          const elUsed = myApproved
            .filter((l) => /earned|paid|el/i.test(l.leaveType || ''))
            .reduce((s, l) => s + (Number(l.daysCount) || 0), 0);

          const clRem = Math.max(0, 12 - clUsed);
          const slRem = Math.max(0, 12 - slUsed);
          const elRem = Math.max(0, 18 - elUsed);

          return (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="neo-glass-card p-3.5 space-y-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Casual Leave (CL)</span>
                <div className="text-xl font-black text-blue-700">{clRem} / 12</div>
                <span className="text-[10px] text-emerald-600 block font-semibold">{clUsed} Used • {clRem} Available</span>
              </div>

              <div className="neo-glass-card p-3.5 space-y-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Sick Leave (SL)</span>
                <div className="text-xl font-black text-purple-700">{slRem} / 12</div>
                <span className="text-[10px] text-emerald-600 block font-semibold">{slUsed} Used • {slRem} Available</span>
              </div>

              <div className="neo-glass-card p-3.5 space-y-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Earned Leaves (EL)</span>
                <div className="text-xl font-black text-emerald-700">{elRem} / 18</div>
                <span className="text-[10px] text-emerald-600 block font-semibold">{elUsed} Used • {elRem} Available</span>
              </div>

              <div className="neo-glass-card p-3.5 space-y-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Pending Requests</span>
                <div className="text-xl font-black text-amber-700">{pendingLeaves.length}</div>
                <span className="text-[10px] text-amber-600 block font-semibold">Awaiting Approval</span>
              </div>
            </div>
          );
        })()}

        {/* Manager/Admin Pending Approvals Gate */}
        {isManagerOrAdmin && pendingLeaves.length > 0 && (
          <div className="neo-glass-card p-4 md:p-5 space-y-3 border-l-4 border-l-amber-500">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-amber-600" />
                <h2 className="text-sm font-bold text-slate-900 tracking-tight">
                  Pending Leave Authorizations ({pendingLeaves.length})
                </h2>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                Action Required
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {pendingLeaves.map((l) => (
                <div
                  key={l.id}
                  className="p-3.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xs space-y-2.5 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-extrabold text-slate-900 block">{l.userName}</span>
                      <span className="text-[10px] text-slate-400">{l.designation} • {l.branch}</span>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-200">
                      {l.leaveType}
                    </span>
                  </div>

                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 text-slate-700 dark:text-slate-300 text-[11px] font-medium leading-relaxed">
                    <span className="font-bold text-slate-900 dark:text-white block mb-0.5">
                      Dates: {l.startDate} to {l.endDate} ({l.daysCount} Days)
                    </span>
                    &ldquo;{l.reason}&rdquo;
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-1">
                    <button
                      onClick={() => handleAction(l.id, 'Rejected')}
                      className="px-3 py-1.5 rounded-xl border border-red-200 text-red-700 hover:bg-red-50 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <X className="h-3 w-3" />
                      <span>Reject</span>
                    </button>
                    <button
                      onClick={() => handleAction(l.id, 'Approved')}
                      className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1 shadow-xs cursor-pointer"
                    >
                      <Check className="h-3 w-3" />
                      <span>Approve Leave</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* All Leaves History Table & Filter */}
        <div className="neo-glass-card p-4 md:p-5 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div>
              <h2 className="text-sm font-bold text-slate-900 tracking-tight">Leave Log & History</h2>
              <p className="text-[11px] text-slate-400">Records of applied, approved, and availed leaves</p>
            </div>

            <div className="flex items-center gap-2">
              <Filter className="h-3.5 w-3.5 text-slate-400" />
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="neo-recessed-well text-xs p-1.5 font-semibold text-slate-700"
              >
                <option value="ALL">All Status</option>
                <option value="Pending">Pending</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
          </div>

          {/* Desktop Table View */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/70 border-b border-slate-100 text-slate-400 uppercase text-[10px] font-bold">
                <tr>
                  <th className="px-4 py-3">Employee</th>
                  <th className="px-4 py-3">Leave Type</th>
                  <th className="px-4 py-3">Duration & Dates</th>
                  <th className="px-4 py-3">Reason</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Remarks / Authority</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="p-4">
                      <SkeletonTable rows={4} cols={6} />
                    </td>
                  </tr>
                ) : filteredLeaves.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-slate-400 text-xs">No leave applications found.</td>
                  </tr>
                ) : (
                  filteredLeaves.map((l) => (
                    <tr key={l.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="px-4 py-3">
                        <div className="font-bold text-slate-900">{l.userName}</div>
                        <div className="text-[10px] text-slate-400">{l.designation}</div>
                      </td>
                      <td className="px-4 py-3 font-semibold text-slate-700">{l.leaveType}</td>
                      <td className="px-4 py-3 font-semibold text-slate-800">
                        {l.startDate} to {l.endDate}
                        <span className="text-[10px] text-blue-600 block font-bold">{l.daysCount} Days</span>
                      </td>
                      <td className="px-4 py-3 text-slate-600 max-w-[200px] truncate">{l.reason}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                          l.status === 'Approved'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : l.status === 'Rejected'
                            ? 'bg-red-50 text-red-700 border-red-200'
                            : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}>
                          {l.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-500 text-[11px]">
                        {l.adminRemarks || '—'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile View */}
          <div className="md:hidden space-y-2.5">
            {loading ? (
              <SkeletonCards count={2} />
            ) : filteredLeaves.map((l) => (
              <div key={l.id} className="neo-glass-card p-3.5 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900">{l.userName}</span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                    l.status === 'Approved'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : l.status === 'Rejected'
                      ? 'bg-red-50 text-red-700 border-red-200'
                      : 'bg-amber-50 text-amber-700 border-amber-200'
                  }`}>
                    {l.status}
                  </span>
                </div>
                <div className="text-[11px] text-slate-500">
                  {l.leaveType} • {l.startDate} to {l.endDate} ({l.daysCount} days)
                </div>
                <div className="text-slate-700 italic text-[11px] bg-slate-50 p-2 rounded-xl">
                  &ldquo;{l.reason}&rdquo;
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Apply Leave Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="neo-glass-card bg-white dark:bg-slate-900 max-w-md w-full p-5 sm:p-6 space-y-4 shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
                  <CalendarIcon className="h-4 w-4" />
                </div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">Apply for Leave</h3>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleApply} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Leave Type *</label>
                <select
                  value={form.leaveType}
                  onChange={(e) => setForm({ ...form, leaveType: e.target.value })}
                  className="neo-recessed-well w-full p-2.5 text-xs font-semibold text-slate-800"
                >
                  {LEAVE_TYPES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">From Date *</label>
                  <input
                    type="date"
                    required
                    value={form.startDate}
                    onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                    className="neo-recessed-well w-full p-2.5 text-xs font-semibold text-slate-800"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">To Date *</label>
                  <input
                    type="date"
                    required
                    value={form.endDate}
                    onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                    className="neo-recessed-well w-full p-2.5 text-xs font-semibold text-slate-800"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Reason for Leave *</label>
                <textarea
                  rows={3}
                  required
                  value={form.reason}
                  onChange={(e) => setForm({ ...form, reason: e.target.value })}
                  placeholder="State the official reason or emergency..."
                  className="neo-recessed-well w-full p-2.5 text-xs font-medium text-slate-800"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="neo-btn-primary px-5 py-2 text-white font-bold rounded-xl cursor-pointer disabled:opacity-50"
                >
                  {submitting ? 'Submitting...' : 'Submit Application'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
