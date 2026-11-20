'use client';

import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import {
  Settings,
  Building2,
  Lock,
  Mail,
  Cloud,
  Save,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Key,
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

      setMsg('सेटिंग्स सफलतापूर्वक अपडेट कर दी गई हैं!');
    } catch (err: any) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div>
            <h2 className="text-xl font-bold text-slate-900">एजेंसी प्रोफाइल व सिस्टम सेटिंग्स</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              लेटरहेड, बैंक विवरण, गोपनीय मॉड्यूल टॉगल, ईमेल इंजन एवं क्लाउड स्टोरेज क्रेडेंशियल्स
            </p>
          </div>

          <button
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs md:text-sm font-bold shadow-xs transition disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            {saving ? 'सहेजा जा रहा है...' : 'परिवर्तन सहेजें'}
          </button>
        </div>

        {msg && (
          <div className="rounded-xl bg-emerald-50 p-4 text-xs md:text-sm text-emerald-800 flex items-center gap-2 border border-emerald-200">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
            <span>{msg}</span>
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-6">
          {/* Agency Letterhead Details */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="border-b pb-3 flex items-center gap-2">
              <Building2 className="h-5 w-5 text-blue-600" />
              <h3 className="font-bold text-slate-900">1. एजेंसी लेटरहेड व कानूनी विवरण</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="md:col-span-2">
                <label className="block font-bold text-slate-700 mb-1">एजेंसी का पूरा नाम *</label>
                <input
                  type="text"
                  required
                  value={form.agencyName}
                  onChange={(e) => setForm({ ...form, agencyName: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 p-2 text-sm font-semibold"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block font-bold text-slate-700 mb-1">एजेंसी टैगलाइन / मान्यता विवरण</label>
                <input
                  type="text"
                  value={form.tagline}
                  onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 p-2 text-sm"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block font-bold text-slate-700 mb-1">कार्यालय का आधिकारिक पता *</label>
                <textarea
                  rows={2}
                  required
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 p-2 text-sm"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">संपर्क फोन नंबर *</label>
                <input
                  type="text"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 p-2 text-sm"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">आधिकारिक ईमेल आईडी *</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 p-2 text-sm"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">GSTIN नंबर *</label>
                <input
                  type="text"
                  value={form.gstNumber}
                  onChange={(e) => setForm({ ...form, gstNumber: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 p-2 text-sm font-bold text-blue-700"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">PAN कार्ड नंबर</label>
                <input
                  type="text"
                  value={form.panNumber}
                  onChange={(e) => setForm({ ...form, panNumber: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 p-2 text-sm font-bold"
                />
              </div>
            </div>
          </div>

          {/* Bank RTGS Details */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="border-b pb-3 flex items-center gap-2">
              <Building2 className="h-5 w-5 text-emerald-600" />
              <h3 className="font-bold text-slate-900">2. सरकारी देयक हेतु बैंक RTGS/NEFT विवरण</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">बैंक का नाम *</label>
                <input
                  type="text"
                  value={form.bankName}
                  onChange={(e) => setForm({ ...form, bankName: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 p-2 text-sm"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">खाता संख्या (A/C No) *</label>
                <input
                  type="text"
                  value={form.bankAccountNo}
                  onChange={(e) => setForm({ ...form, bankAccountNo: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 p-2 text-sm font-bold text-slate-900"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">IFSC कोड *</label>
                <input
                  type="text"
                  value={form.bankIfsc}
                  onChange={(e) => setForm({ ...form, bankIfsc: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 p-2 text-sm font-bold"
                />
              </div>
            </div>
          </div>

          {/* Confidential Expenses Module Toggle */}
          <div className="bg-white p-6 rounded-2xl border border-amber-200 shadow-xs space-y-4 bg-amber-50/20">
            <div className="border-b pb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Lock className="h-5 w-5 text-amber-600" />
                <h3 className="font-bold text-slate-900">3. गोपनीय खर्च (Liaison Module) नियंत्रण</h3>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.enableConfidentialExpenses === 1}
                  onChange={(e) =>
                    setForm({ ...form, enableConfidentialExpenses: e.target.checked ? 1 : 0 })
                  }
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-600"></div>
              </label>
            </div>

            <p className="text-xs text-slate-600">
              यदि यह ऑन रहता है, तो केवल सुपर एडमिन को साइडबार में 'गोपनीय खर्च व नेट प्रॉफिट' मॉड्यूल दिखाई देगा, जहाँ वे अधिकारियों के साथ समन्वय या गोपनीय खर्च दर्ज कर सकेंगे। इसे बंद करने पर यह पूरी प्रणाली में अदृश्य रहेगा।
            </p>
          </div>

          {/* Email Engine Setup */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="border-b pb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Mail className="h-5 w-5 text-blue-600" />
                <h3 className="font-bold text-slate-900">4. ईमेल इंजन एवं डिस्पैच कॉन्फ़िगरेशन</h3>
              </div>
              <span className="text-xs text-slate-400">Pluggable Email Engine</span>
            </div>

            <div className="flex gap-4 text-xs font-semibold">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="emailProvider"
                  value="mock"
                  checked={form.emailProvider === 'mock'}
                  onChange={() => setForm({ ...form, emailProvider: 'mock' })}
                />
                <span>डेवलपमेंट सिमुलेटर (Mock / No API Key needed)</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="emailProvider"
                  value="resend"
                  checked={form.emailProvider === 'resend'}
                  onChange={() => setForm({ ...form, emailProvider: 'resend' })}
                />
                <span>Resend API (Cloudflare / Serverless)</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="emailProvider"
                  value="smtp"
                  checked={form.emailProvider === 'smtp'}
                  onChange={() => setForm({ ...form, emailProvider: 'smtp' })}
                />
                <span>Custom SMTP (Google Workspace / Zoho)</span>
              </label>
            </div>

            {form.emailProvider === 'resend' && (
              <div className="p-3 bg-blue-50/50 rounded-xl border border-blue-200 space-y-2 text-xs">
                <label className="block font-bold text-slate-700">Resend API Key</label>
                <input
                  type="password"
                  value={form.resendApiKey}
                  onChange={(e) => setForm({ ...form, resendApiKey: e.target.value })}
                  placeholder="re_123456789..."
                  className="w-full rounded-lg border border-slate-300 p-2 text-sm bg-white"
                />
                <p className="text-[11px] text-slate-500">
                  Resend.com पर फ्री अकाउंट बनाकर API Keys सेक्शन से टोकन जनरेट करें।
                </p>
              </div>
            )}

            {form.emailProvider === 'smtp' && (
              <div className="grid grid-cols-2 gap-3 text-xs p-3 bg-slate-50 rounded-xl border">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">SMTP Host</label>
                  <input
                    type="text"
                    value={form.smtpHost}
                    onChange={(e) => setForm({ ...form, smtpHost: e.target.value })}
                    placeholder="smtp.gmail.com"
                    className="w-full rounded-lg border border-slate-300 p-2 bg-white"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">SMTP Port</label>
                  <input
                    type="number"
                    value={form.smtpPort}
                    onChange={(e) => setForm({ ...form, smtpPort: Number(e.target.value) })}
                    placeholder="587"
                    className="w-full rounded-lg border border-slate-300 p-2 bg-white"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">SMTP User / Email</label>
                  <input
                    type="text"
                    value={form.smtpUser}
                    onChange={(e) => setForm({ ...form, smtpUser: e.target.value })}
                    placeholder="ro@yourdomain.com"
                    className="w-full rounded-lg border border-slate-300 p-2 bg-white"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">SMTP App Password</label>
                  <input
                    type="password"
                    value={form.smtpPass}
                    onChange={(e) => setForm({ ...form, smtpPass: e.target.value })}
                    placeholder="••••••••••••"
                    className="w-full rounded-lg border border-slate-300 p-2 bg-white"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Cloudflare R2 Storage Setup */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="border-b pb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Cloud className="h-5 w-5 text-blue-600" />
                <h3 className="font-bold text-slate-900">5. Cloudflare R2 / S3 ऑब्जेक्ट स्टोरेज (फाइलें व कटिंग)</h3>
              </div>
              <span className="text-xs text-slate-400">Zero Egress Storage</span>
            </div>

            <p className="text-xs text-slate-500">
              यदि R2 खाली रहता है, तो सिस्टम सभी फाइलों (CDR, PDF, Tear Sheets) को स्वचालित रूप से लोकल सर्वर स्टोरेज में सुरक्षित रखेगा।
            </p>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Cloudflare Account ID</label>
                <input
                  type="text"
                  value={form.r2AccountId}
                  onChange={(e) => setForm({ ...form, r2AccountId: e.target.value })}
                  placeholder="उदा. a3b2c1..."
                  className="w-full rounded-lg border border-slate-300 p-2"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">R2 Bucket Name</label>
                <input
                  type="text"
                  value={form.r2BucketName}
                  onChange={(e) => setForm({ ...form, r2BucketName: e.target.value })}
                  placeholder="उदा. ad-agency-files"
                  className="w-full rounded-lg border border-slate-300 p-2"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">R2 Access Key ID</label>
                <input
                  type="text"
                  value={form.r2AccessKeyId}
                  onChange={(e) => setForm({ ...form, r2AccessKeyId: e.target.value })}
                  placeholder="Access Key"
                  className="w-full rounded-lg border border-slate-300 p-2"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">R2 Secret Access Key</label>
                <input
                  type="password"
                  value={form.r2SecretAccessKey}
                  onChange={(e) => setForm({ ...form, r2SecretAccessKey: e.target.value })}
                  placeholder="Secret Key"
                  className="w-full rounded-lg border border-slate-300 p-2"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-lg shadow-md shadow-blue-500/20 disabled:opacity-50"
            >
              {saving ? 'सहेजा जा रहा है...' : 'सभी सेटिंग्स सहेजें'}
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
