'use client';

import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import {
  Building2,
  Upload,
  PlusCircle,
  Search,
  Download,
  X,
  FileSpreadsheet,
} from 'lucide-react';
import Papa from 'papaparse';

export default function MediaMasterPage() {
  const [newspapers, setNewspapers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);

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
      const res = await fetch('/api/media');
      const data = await res.json();
      setNewspapers(data.newspapers || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNewspapers();
  }, []);

  const handleCreatePaper = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/media', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setIsAddOpen(false);
      fetchNewspapers();
    } catch (err: any) {
      alert(err.message);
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

      setImportStatus(data.message);
      setTimeout(() => {
        setIsImportOpen(false);
        setImportData([]);
        setImportStatus('');
        fetchNewspapers();
      }, 1000);
    } catch (err: any) {
      setImportStatus('Error: ' + err.message);
    }
  };

  const downloadSampleCsv = () => {
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      'newspaperName,davpCode,edition,district,language,bookingEmail,contactNumber,contactPerson,baseRateSqCm,defaultAgencyDiscountPct\n' +
      'Dainik Bhaskar,MP001,Bhopal City,Bhopal,Hindi,advt.bhopal@dbcorp.in,+91 755 3988888,Dinesh Rathore,185,15\n' +
      'Patrika,MP002,Indore Malwa,Indore,Hindi,booking.mp@patrika.com,+91 731 4001234,Manish Jain,140,15\n';

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'davp_rate_cards_sample.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filtered = newspapers.filter(
    (n) =>
      n.newspaperName.toLowerCase().includes(search.toLowerCase()) ||
      n.davpCode.toLowerCase().includes(search.toLowerCase()) ||
      n.edition.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <DashboardLayout>
      <div className="space-y-4">
        {/* Header */}
        <div className="apple-glass rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-lg font-bold text-slate-900 tracking-tight">Media Master</h1>
            <p className="text-xs text-slate-500">Newspaper directory & DAVP rate cards</p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsImportOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold border border-slate-200"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>Import CSV</span>
            </button>
            <button
              onClick={() => setIsAddOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold"
            >
              <PlusCircle className="h-3.5 w-3.5" />
              <span>Add Paper</span>
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="apple-glass rounded-xl p-2.5 flex items-center gap-2">
          <Search className="h-4 w-4 text-slate-400 ml-1.5 shrink-0" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search newspapers, DAVP code or edition..."
            className="w-full text-xs outline-none bg-transparent placeholder-slate-400"
          />
        </div>

        {/* Media List: Desktop Table + Mobile Cards */}
        <div className="apple-glass rounded-2xl overflow-hidden">
          {/* Desktop Table View */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/50 text-slate-400 uppercase text-[10px] font-bold">
                <tr>
                  <th className="px-4 py-2.5">Code</th>
                  <th className="px-4 py-2.5">Newspaper</th>
                  <th className="px-4 py-2.5">Edition</th>
                  <th className="px-4 py-2.5">Language</th>
                  <th className="px-4 py-2.5">Booking Email</th>
                  <th className="px-4 py-2.5">DAVP Rate</th>
                  <th className="px-4 py-2.5">Discount %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-slate-400 text-xs">Loading...</td>
                  </tr>
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-slate-400 text-xs">No media records found.</td>
                  </tr>
                ) : (
                  filtered.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/50">
                      <td className="px-4 py-3 font-semibold text-blue-600">{p.davpCode}</td>
                      <td className="px-4 py-3 font-bold text-slate-900">{p.newspaperName}</td>
                      <td className="px-4 py-3 text-slate-700">{p.edition}</td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-purple-50 text-purple-700">
                          {p.language}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{p.bookingEmail}</td>
                      <td className="px-4 py-3 font-semibold text-slate-900">₹{p.rateCard?.baseRateSqCm || 100}/cm</td>
                      <td className="px-4 py-3 font-semibold text-emerald-700">{p.defaultAgencyDiscountPct || 15}%</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile Card List (Zero Horizontal Scroll!) */}
          <div className="md:hidden divide-y divide-slate-100">
            {loading ? (
              <div className="p-6 text-center text-slate-400 text-xs">Loading...</div>
            ) : filtered.length === 0 ? (
              <div className="p-6 text-center text-slate-400 text-xs">No media records found.</div>
            ) : (
              filtered.map((p) => (
                <div key={p.id} className="p-3.5 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-slate-900">{p.newspaperName}</span>
                    <span className="font-bold text-xs text-blue-600">₹{p.rateCard?.baseRateSqCm || 100}/cm</span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span>{p.edition} ({p.language})</span>
                    <span className="text-emerald-700 font-semibold">{p.defaultAgencyDiscountPct || 15}% Discount</span>
                  </div>
                  <div className="text-[11px] text-slate-400 truncate">{p.bookingEmail}</div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Import Modal */}
        {isImportOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
            <div className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-xl space-y-3">
              <div className="flex items-center justify-between border-b pb-2">
                <span className="font-bold text-xs text-slate-900">Import CSV</span>
                <button onClick={() => setIsImportOpen(false)} className="text-slate-400 hover:text-slate-600">
                  <X className="h-4 w-4" />
                </button>
              </div>

              <button
                onClick={downloadSampleCsv}
                className="text-xs text-blue-600 font-medium hover:underline block"
              >
                Download sample template
              </button>

              <input
                type="file"
                accept=".csv"
                onChange={handleFileUpload}
                className="text-xs w-full file:mr-2 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:bg-slate-100 file:text-xs"
              />

              {importData.length > 0 && (
                <button
                  onClick={handleExecuteImport}
                  className="w-full py-2 bg-slate-900 text-white rounded-xl text-xs font-semibold"
                >
                  Import {importData.length} records
                </button>
              )}

              {importStatus && <div className="text-xs font-medium text-emerald-600 text-center">{importStatus}</div>}
            </div>
          </div>
        )}

        {/* Add Modal */}
        {isAddOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
            <div className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-xl space-y-3 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between border-b pb-2">
                <span className="font-bold text-xs text-slate-900">Add Newspaper</span>
                <button onClick={() => setIsAddOpen(false)} className="text-slate-400 hover:text-slate-600">
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleCreatePaper} className="space-y-2.5 text-xs">
                <div>
                  <label className="block font-medium text-slate-600 mb-0.5">Name *</label>
                  <input
                    type="text"
                    required
                    value={form.newspaperName}
                    onChange={(e) => setForm({ ...form, newspaperName: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 p-2"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-medium text-slate-600 mb-0.5">DAVP Code *</label>
                    <input
                      type="text"
                      required
                      value={form.davpCode}
                      onChange={(e) => setForm({ ...form, davpCode: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 p-2"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-slate-600 mb-0.5">Language</label>
                    <select
                      value={form.language}
                      onChange={(e) => setForm({ ...form, language: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 p-2 bg-white"
                    >
                      <option value="Hindi">Hindi</option>
                      <option value="English">English</option>
                      <option value="Urdu">Urdu</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block font-medium text-slate-600 mb-0.5">Edition *</label>
                  <input
                    type="text"
                    required
                    value={form.edition}
                    onChange={(e) => setForm({ ...form, edition: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 p-2"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-600 mb-0.5">Booking Email *</label>
                  <input
                    type="email"
                    required
                    value={form.bookingEmail}
                    onChange={(e) => setForm({ ...form, bookingEmail: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 p-2"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-medium text-slate-600 mb-0.5">Base Rate (₹) *</label>
                    <input
                      type="number"
                      required
                      value={form.baseRateSqCm}
                      onChange={(e) => setForm({ ...form, baseRateSqCm: Number(e.target.value) })}
                      className="w-full rounded-xl border border-slate-200 p-2 font-bold"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-slate-600 mb-0.5">Agency Comm %</label>
                    <input
                      type="number"
                      value={form.defaultAgencyDiscountPct}
                      onChange={(e) => setForm({ ...form, defaultAgencyDiscountPct: Number(e.target.value) })}
                      className="w-full rounded-xl border border-slate-200 p-2"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsAddOpen(false)}
                    className="px-3 py-1.5 border rounded-xl text-slate-600"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 bg-slate-900 text-white rounded-xl font-semibold"
                  >
                    Save
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
