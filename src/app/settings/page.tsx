'use client';

import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import {
  Save,
  CheckCircle2,
} from 'lucide-react';

export default function SettingsPage() {
  const [form, setForm] = useState({
    agencyName: '',
    tagline: '',
    address: '',
    phone: '',
    email: '',
    gstNumber: '',
    panNumber: '',
    bankName: '',
    bankAccountNo: '',
    bankIfsc: '',
    letterheadTemplate: 'modern',
    defaultCommissionPct: 15.0,
    enableConfidentialExpenses: 1,
    emailProvider: 'mock',
    smtpHost: '',
    smtpPort: 587,
    smtpUser: '',
    smtpPass: '',
    smtpFromEmail: '',
    resendApiKey: '',
    r2AccountId: '',
    r2AccessKeyId: '',
    r2SecretAccessKey: '',
    r2BucketName: '',
    r2PublicDomain: '',
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    fetch('/api/settings')
      .then((res) => res.json())
      .then((data) => {
        if (data.settings) {
          setForm((prev) => ({ ...prev, ...data.settings }));
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg('');

    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setMsg('Settings updated successfully.');
    } catch (err: any) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto space-y-4">
        {/* Header */}
        <div className="apple-glass rounded-2xl p-4 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-slate-900 tracking-tight">Agency Settings</h1>
            <p className="text-xs text-slate-500">Letterhead, banking & module toggles</p>
          </div>

          <button
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold shadow-xs disabled:opacity-50"
          >
            <Save className="h-3.5 w-3.5" />
            {saving ? 'Saving...' : 'Save'}
          </button>
        </div>

        {msg && (
          <div className="rounded-xl bg-emerald-50 p-3 text-xs text-emerald-800 flex items-center gap-2 border border-emerald-200">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>{msg}</span>
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-4">
          {/* Letterhead */}
          <div className="apple-glass rounded-2xl p-4 space-y-3">
            <h2 className="text-xs font-bold text-slate-900 border-b border-slate-100 pb-2">
              Letterhead & Agency Profile
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <div className="sm:col-span-2">
                <label className="block font-medium text-slate-600 mb-1">Agency Name *</label>
                <input
                  type="text"
                  required
                  value={form.agencyName}
                  onChange={(e) => setForm({ ...form, agencyName: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 p-2 font-semibold"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block font-medium text-slate-600 mb-1">Tagline</label>
                <input
                  type="text"
                  value={form.tagline}
                  onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 p-2"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block font-medium text-slate-600 mb-1">Address *</label>
                <textarea
                  rows={2}
                  required
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 p-2"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-600 mb-1">Phone</label>
                <input
                  type="text"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 p-2"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-600 mb-1">Email</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 p-2"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-600 mb-1">GSTIN</label>
                <input
                  type="text"
                  value={form.gstNumber}
                  onChange={(e) => setForm({ ...form, gstNumber: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 p-2 font-semibold text-blue-600"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-600 mb-1">PAN</label>
                <input
                  type="text"
                  value={form.panNumber}
                  onChange={(e) => setForm({ ...form, panNumber: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 p-2"
                />
              </div>
            </div>
          </div>

          {/* Banking */}
          <div className="apple-glass rounded-2xl p-4 space-y-3">
            <h2 className="text-xs font-bold text-slate-900 border-b border-slate-100 pb-2">
              Bank Account for Invoices
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
              <div>
                <label className="block font-medium text-slate-600 mb-1">Bank Name</label>
                <input
                  type="text"
                  value={form.bankName}
                  onChange={(e) => setForm({ ...form, bankName: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 p-2"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-600 mb-1">A/C Number</label>
                <input
                  type="text"
                  value={form.bankAccountNo}
                  onChange={(e) => setForm({ ...form, bankAccountNo: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 p-2 font-semibold"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-600 mb-1">IFSC Code</label>
                <input
                  type="text"
                  value={form.bankIfsc}
                  onChange={(e) => setForm({ ...form, bankIfsc: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 p-2 font-semibold"
                />
              </div>
            </div>
          </div>

          {/* Toggle */}
          <div className="apple-glass rounded-2xl p-4 flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-slate-900 block">Liaison Expenses Module</span>
              <span className="text-[11px] text-slate-500">Enable confidential financial ledger for Super Admin</span>
            </div>

            <input
              type="checkbox"
              checked={form.enableConfidentialExpenses === 1}
              onChange={(e) =>
                setForm({ ...form, enableConfidentialExpenses: e.target.checked ? 1 : 0 })
              }
              className="h-4 w-4 rounded text-blue-600 cursor-pointer"
            />
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
