'use client';

import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { useToast } from '@/components/ToastProvider';
import { SkeletonTable, SkeletonCards } from '@/components/Skeleton';
import {
  Building2,
  Upload,
  PlusCircle,
  Search,
  Download,
  X,
  FileSpreadsheet,
  Pencil,
  Trash2,
} from 'lucide-react';
import Papa from 'papaparse';

export default function MediaMasterPage() {
  const { toast, confirmAction } = useToast();
  const [newspapers, setNewspapers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [userRole, setUserRole] = useState<string>('');
  const isStaff = userRole === 'staff';
  const canDelete = userRole === 'super_admin' || userRole === 'operations_manager';

  const [form, setForm] = useState({
    newspaperName: '',
    davpCode: '',
    stateCode: 'MP',
    edition: '',
    district: '',
    language: 'Hindi',
    bookingEmail: '',
    contactNumber: '',
    contactPerson: '',
    baseRateSqCm: 120,
    colorPremiumPct: 25,
    frontPagePremiumPct: 50,
    defaultAgencyDiscountPct: 15,
  });

  const [importData, setImportData] = useState<any[]>([]);
  const [importStatus, setImportStatus] = useState('');

  const fetchNewspapers = async () => {
    try {
      const [res, meRes] = await Promise.all([
        fetch('/api/media'),
        fetch('/api/auth/me').then((r) => r.json()).catch(() => ({ user: null })),
      ]);
      const data = await res.json();
      setNewspapers(data.newspapers || []);
      if (meRes?.user?.role) setUserRole(meRes.user.role);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNewspapers();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setForm({
      newspaperName: '',
      davpCode: '',
      stateCode: 'MP',
      edition: '',
      district: '',
      language: 'Hindi',
      bookingEmail: '',
      contactNumber: '',
      contactPerson: '',
      baseRateSqCm: 120,
      colorPremiumPct: 25,
      frontPagePremiumPct: 50,
      defaultAgencyDiscountPct: 15,
    });
  };

  const handleOpenEdit = (paper: any) => {
    setEditingId(paper.id);
    setForm({
      newspaperName: paper.newspaperName || '',
      davpCode: paper.davpCode || '',
      stateCode: paper.stateCode || 'MP',
      edition: paper.edition || '',
      district: paper.district || '',
      language: paper.language || 'Hindi',
      bookingEmail: paper.bookingEmail || '',
      contactNumber: paper.contactNumber || '',
      contactPerson: paper.contactPerson || '',
      baseRateSqCm: paper.rateCard?.baseRateSqCm ?? 120,
      colorPremiumPct: paper.rateCard?.colorPremiumPct ?? 25,
      frontPagePremiumPct: paper.rateCard?.frontPagePremiumPct ?? 50,
      defaultAgencyDiscountPct: paper.defaultAgencyDiscountPct ?? 15,
    });
    setIsAddOpen(true);
  };

  const handleArchivePaper = async (paper: any) => {
    const ok = await confirmAction({
      title: 'Archive Publication',
      message: `Archive "${paper.newspaperName}" (${paper.edition}) from active media list?`,
      confirmText: 'Archive',
      tone: 'danger',
    });
    if (!ok) return;
    try {
      const res = await fetch(`/api/media?id=${paper.id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Archive failed');
      toast.success(`"${paper.newspaperName}" archived.`);
      fetchNewspapers();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const handleCreatePaper = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/media', {
        method: editingId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingId ? { ...form, id: editingId } : form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      toast.success(editingId ? 'Publication updated.' : 'Publication added.');
      setIsAddOpen(false);
      resetForm();
      fetchNewspapers();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        setImportData(results.data);
      },
    });
  };

  const handleExecuteImport = async () => {
    if (importData.length === 0) return;
    setImportStatus('Importing...');

    try {
      const res = await fetch('/api/media/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: importData }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      toast.success(`Imported ${data.importedCount ?? 0} new newspapers and updated ${data.updatedCount ?? 0} existing records.`);
      setIsImportOpen(false);
      setImportData([]);
      setImportStatus('');
      fetchNewspapers();
    } catch (err: any) {
      setImportStatus(`Failed: ${err.message}`);
    }
  };

  const filtered = newspapers.filter(
    (n) =>
      n.isActive !== 0 &&
      (n.newspaperName?.toLowerCase().includes(search.toLowerCase()) ||
        n.davpCode?.toLowerCase().includes(search.toLowerCase()) ||
        n.edition?.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <DashboardLayout>
      <div className="space-y-4 md:space-y-6">
        {/* Header with macOS Traffic Lights */}
        <div className="neo-glass-card p-4 md:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5 mb-1">
              <span className="macos-dot macos-dot-red" />
              <span className="macos-dot macos-dot-yellow" />
              <span className="macos-dot macos-dot-green" />
              <span className="text-xs font-bold text-blue-600 ml-1.5 flex items-center gap-1">
                <Building2 className="h-3.5 w-3.5" />
                <span>Media Directory</span>
              </span>
            </div>
            <h1 className="text-lg md:text-xl font-bold text-slate-900 tracking-tight">Media Master & Rate Cards</h1>
            <p className="text-xs text-slate-500">Publications, DAVP rates & contact directory</p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <button
              onClick={() => setIsImportOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold shadow-xs transition cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>Import CSV</span>
            </button>
            <button
              onClick={() => {
                resetForm();
                setIsAddOpen(true);
              }}
              className="neo-btn-primary inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold shadow-md transition cursor-pointer"
            >
              <PlusCircle className="h-3.5 w-3.5" />
              <span>Add Newspaper</span>
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="neo-glass-card p-2 flex items-center gap-2">
          <Search className="h-4 w-4 text-slate-400 ml-2 shrink-0" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by publication name, DAVP code or edition..."
            className="w-full text-xs outline-none bg-transparent placeholder-slate-400 font-medium px-2 py-1"
          />
        </div>

        {/* Desktop Table View */}
        <div className="hidden md:block neo-glass-card overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/70 border-b border-slate-100 text-slate-400 uppercase text-[10px] font-bold">
              <tr>
                <th className="px-4 py-3">DAVP Code</th>
                <th className="px-4 py-3">Newspaper</th>
                <th className="px-4 py-3">Edition</th>
                <th className="px-4 py-3">Language</th>
                <th className="px-4 py-3">Booking Email</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Base Rate (₹)</th>
                <th className="px-4 py-3">Discount</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={9} className="p-4">
                    <SkeletonTable rows={5} cols={9} />
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-8 text-center text-slate-400">No newspapers found.</td>
                </tr>
              ) : (
                filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-4 py-3 font-mono font-bold text-blue-600">{p.davpCode}</td>
                    <td className="px-4 py-3 font-bold text-slate-900">{p.newspaperName}</td>
                    <td className="px-4 py-3 text-slate-700 font-medium">{p.edition}</td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
                        {p.language}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-600 font-mono text-[11px]">{p.bookingEmail}</td>
                    <td className="px-4 py-3 text-slate-700 font-medium">{p.contactNumber || '—'}</td>
                    <td className="px-4 py-3 font-bold text-slate-900">
                      {isStaff || p.rateCard == null ? (
                        <span className="text-[10px] text-slate-400 font-semibold">Restricted</span>
                      ) : (
                        <>
                          ₹{p.rateCard?.baseRateSqCm || 120} <span className="text-[10px] font-normal text-slate-400">/sq cm</span>
                        </>
                      )}
                    </td>
                    <td className="px-4 py-3 font-bold text-emerald-700">
                      {isStaff || p.defaultAgencyDiscountPct == null ? 'Masked' : `${p.defaultAgencyDiscountPct}%`}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(p)}
                          className="p-1.5 rounded-lg border border-slate-200 hover:bg-blue-50 text-blue-600 cursor-pointer"
                          title="Edit Publication"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => handleArchivePaper(p)}
                            className="p-1.5 rounded-lg border border-slate-200 hover:bg-rose-50 text-rose-600 cursor-pointer"
                            title="Archive Publication"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile View: Individual VisionOS Glass Cards */}
        <div className="md:hidden space-y-3">
          {loading ? (
            <SkeletonCards count={3} />
          ) : filtered.length === 0 ? (
            <div className="neo-glass-card p-6 text-center text-slate-400 text-xs">No newspapers found.</div>
          ) : (
            filtered.map((p) => (
              <div key={p.id} className="neo-glass-card p-4 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-blue-600 text-xs">{p.davpCode}</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">
                    {p.language}
                  </span>
                </div>

                <div className="font-bold text-slate-900 text-sm">{p.newspaperName}</div>
                <div className="text-[11px] text-slate-500 font-medium">{p.edition}</div>

                <div className="flex items-center justify-between text-[11px] pt-2 border-t border-slate-100">
                  <span className="text-slate-600 font-bold">
                    {isStaff || p.rateCard == null ? 'Rates Restricted' : `₹${p.rateCard?.baseRateSqCm || 120}/sq cm`}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-emerald-700 font-bold">
                      {isStaff || p.defaultAgencyDiscountPct == null ? 'Masked' : `${p.defaultAgencyDiscountPct}%`}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(p)}
                      className="p-1.5 rounded-lg border border-slate-200 bg-white text-blue-600 cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => handleArchivePaper(p)}
                        className="p-1.5 rounded-lg border border-slate-200 bg-white text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Add Modal */}
        {isAddOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
            <div className="neo-glass-card max-w-md w-full p-5 space-y-3.5 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between border-b pb-2.5">
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="macos-dot macos-dot-red" />
                    <span className="macos-dot macos-dot-yellow" />
                    <span className="macos-dot macos-dot-green" />
                  </div>
                  <span className="font-bold text-xs text-slate-900">{editingId ? 'Edit Newspaper & Rates' : 'Add New Newspaper'}</span>
                </div>
                <button onClick={() => setIsAddOpen(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleCreatePaper} className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Newspaper Name *</label>
                    <input
                      type="text"
                      required
                      value={form.newspaperName}
                      onChange={(e) => setForm({ ...form, newspaperName: e.target.value })}
                      className="neo-recessed-well w-full p-2 font-medium"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">DAVP Code *</label>
                    <input
                      type="text"
                      required
                      value={form.davpCode}
                      onChange={(e) => setForm({ ...form, davpCode: e.target.value })}
                      placeholder="e.g. MP007"
                      className="neo-recessed-well w-full p-2 font-mono font-bold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Edition *</label>
                    <input
                      type="text"
                      required
                      value={form.edition}
                      onChange={(e) => setForm({ ...form, edition: e.target.value })}
                      placeholder="e.g. Bhopal"
                      className="neo-recessed-well w-full p-2"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Language</label>
                    <select
                      value={form.language}
                      onChange={(e) => setForm({ ...form, language: e.target.value })}
                      className="neo-recessed-well w-full p-2 font-medium"
                    >
                      <option value="Hindi">Hindi</option>
                      <option value="English">English</option>
                      <option value="Urdu">Urdu</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Official Booking Email *</label>
                  <input
                    type="email"
                    required
                    value={form.bookingEmail}
                    onChange={(e) => setForm({ ...form, bookingEmail: e.target.value })}
                    className="neo-recessed-well w-full p-2 font-mono"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Contact Phone</label>
                    <input
                      type="text"
                      value={form.contactNumber}
                      onChange={(e) => setForm({ ...form, contactNumber: e.target.value })}
                      className="neo-recessed-well w-full p-2"
                    />
                  </div>

                  {!isStaff && (
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Base Rate (₹/sq cm) *</label>
                      <input
                        type="number"
                        required
                        value={form.baseRateSqCm}
                        onChange={(e) => setForm({ ...form, baseRateSqCm: Number(e.target.value) })}
                        className="neo-recessed-well w-full p-2 font-bold"
                      />
                    </div>
                  )}
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setIsAddOpen(false)}
                    className="px-3.5 py-2 border border-slate-200 rounded-xl text-slate-600 font-medium hover:bg-slate-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="neo-btn-primary px-4 py-2 text-xs font-bold shadow-xs cursor-pointer"
                  >
                    {editingId ? 'Update Publication' : 'Save Newspaper'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* CSV Import Modal */}
        {isImportOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
            <div className="neo-glass-card max-w-md w-full p-5 space-y-3.5">
              <div className="flex items-center justify-between border-b pb-2.5">
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="macos-dot macos-dot-red" />
                    <span className="macos-dot macos-dot-yellow" />
                    <span className="macos-dot macos-dot-green" />
                  </div>
                  <span className="font-bold text-xs text-slate-900">Bulk Import via CSV</span>
                </div>
                <button onClick={() => setIsImportOpen(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <p className="text-slate-500 text-[11px]">
                  Upload a standard DAVP rate sheet CSV with columns: newspaperName, davpCode, edition, language, bookingEmail, contactNumber, baseRateSqCm.
                </p>

                <input
                  type="file"
                  accept=".csv"
                  onChange={handleFileUpload}
                  className="neo-recessed-well w-full p-2 text-xs"
                />

                {importData.length > 0 && (
                  <div className="p-3 bg-blue-50 text-blue-700 rounded-xl font-medium text-xs">
                    Ready to import {importData.length} newspapers.
                  </div>
                )}

                {importStatus && (
                  <div className="text-xs font-bold text-slate-700">{importStatus}</div>
                )}

                <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setIsImportOpen(false)}
                    className="px-3.5 py-2 border border-slate-200 rounded-xl text-slate-600 font-medium hover:bg-slate-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleExecuteImport}
                    disabled={importData.length === 0}
                    className="neo-btn-primary px-4 py-2 text-xs font-bold shadow-xs cursor-pointer disabled:opacity-50"
                  >
                    Import Records
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
