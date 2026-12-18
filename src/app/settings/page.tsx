'use client';

import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import {
  Save,
  CheckCircle2,
  Building,
  CreditCard,
  Lock,
  Mail,
  Sliders,
  FileDown,
  Layers,
  Send,
  PhoneCall,
  Receipt,
  Building2,
  Sparkles,
  Sun,
  Moon,
  Shield,
  Palette,
  Upload,
  FileText,
  Image as ImageIcon,
  Check,
  ShieldAlert,
  ShieldCheck,
  Eye,
  RefreshCw,
  Users,
  Calendar,
  DollarSign,
  Camera,
  Plus,
  Trash2,
  Copy,
} from 'lucide-react';
import { useTheme } from '@/components/ThemeProvider';
import { useToast } from '@/components/ToastProvider';
import { COLOR_PALETTES, ColorPalette } from '@/lib/palettes';

function ToggleSwitch({
  checked,
  onChange,
  disabled,
}: {
  checked: boolean;
  onChange: (val: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
        checked ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-700'
      } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
      <span
        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
          checked ? 'translate-x-5' : 'translate-x-0'
        }`}
      />
    </button>
  );
}

export default function SettingsPage() {
  const { theme, toggleTheme, branding, refreshBranding } = useTheme();
  const { toast } = useToast();

  const [form, setForm] = useState({
    agencyName: '',
    brandName: 'Ad Agency Software',
    tagline: '',
    address: '',
    phone: '',
    email: '',
    gstNumber: '',
    panNumber: '',
    bankName: '',
    bankAccountNo: '',
    bankIfsc: '',
    logoUrl: '',
    faviconUrl: '',
    colorPalette: 'indigo_violet',
    letterheadTemplate: 'modern',
    letterheadStyle: 'modern_digital',
    letterheadHeaderUrl: '',
    letterheadFooterUrl: '',
    letterheadWatermarkUrl: '',
    defaultCommissionPct: 15.0,

    // Granular Super Admin Feature Toggles
    enableWorkOrders: 1,
    enableRoGeneration: 1,
    enableMakerChecker: 1,
    enableStaffTracker: 1,
    enableBillingModule: 1,
    enableConfidentialExpenses: 1,
    enableMediaMaster: 1,
    enableEmailDispatch: 1,
    enableUserManagement: 1,
    enableHrPayroll: 1,
    enableLeaves: 1,
    enableAttendance: 1,

    // Geofencing Configuration
    officeLatitude: 23.2332,
    officeLongitude: 77.4343,
    geofenceRadiusMeters: 200,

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

  const [currentUser, setCurrentUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [securityLogs, setSecurityLogs] = useState<any[]>([]);
  const [googleAccounts, setGoogleAccounts] = useState<{ email: string; url: string }[]>([{ email: '', url: '' }]);
  const [zohoAccounts, setZohoAccounts] = useState<{ email: string; region: 'in' | 'com'; accountId: string; token: string }[]>([
    { email: '', region: 'in', accountId: '', token: '' },
  ]);
  const [copiedScript, setCopiedScript] = useState(false);

  const APPS_SCRIPT_TEMPLATE = `function doPost(e) {
  var body = JSON.parse(e.postData.contents || '{}');
  if (body.secret !== 'SET_YOUR_OWN_SECRET_KEY') {
    return ContentService.createTextOutput(JSON.stringify({ success: false, error: 'Unauthorized' })).setMimeType(ContentService.MimeType.JSON);
  }
  var blobs = [];
  if (Array.isArray(body.attachments)) {
    for (var i = 0; i < body.attachments.length; i++) {
      var att = body.attachments[i];
      try {
        if (att.content) {
          var bytes = Utilities.base64Decode(att.content);
          blobs.push(Utilities.newBlob(bytes, att.mimeType || 'application/pdf', att.filename || 'attachment.pdf'));
        } else if (att.path && att.path.indexOf('https://') === 0) {
          blobs.push(UrlFetchApp.fetch(att.path).getBlob().setName(att.filename || 'attachment.pdf'));
        }
      } catch (err) {}
    }
  }
  var mailOpts = {
    to: body.to,
    cc: body.cc || '',
    subject: body.subject,
    htmlBody: body.html,
    name: body.fromName || 'Ad Agency Software'
  };
  if (blobs.length > 0) mailOpts.attachments = blobs;
  MailApp.sendEmail(mailOpts);
  return ContentService.createTextOutput(JSON.stringify({ success: true })).setMimeType(ContentService.MimeType.JSON);
}`;

  const updateGoogleAccounts = (next: { email: string; url: string }[]) => {
    setGoogleAccounts(next);
    setForm((prev) => ({ ...prev, smtpHost: JSON.stringify(next) }));
  };

  const updateZohoAccounts = (next: { email: string; region: 'in' | 'com'; accountId: string; token: string }[]) => {
    setZohoAccounts(next);
    setForm((prev) => ({ ...prev, smtpHost: JSON.stringify(next) }));
  };

  const fetchSettings = async () => {
    try {
      const [setRes, secRes, meRes] = await Promise.all([
        fetch('/api/settings').then((r) => r.json()),
        fetch('/api/security/logs').then((r) => r.json()).catch(() => ({ logs: [] })),
        fetch('/api/auth/me').then((r) => r.json()).catch(() => ({ user: null })),
      ]);

      if (meRes?.user) setCurrentUser(meRes.user);

      if (setRes.settings) {
        const s = setRes.settings;
        setForm((prev) => ({
          ...prev,
          ...s,
          brandName: s.brandName && s.brandName !== 'National Media ERP' ? s.brandName : s.agencyName || 'Ad Agency Software',
          colorPalette: s.colorPalette || 'indigo_violet',
          letterheadStyle: s.letterheadStyle || 'modern_digital',
        }));

        const rawHost = (s.smtpHost || '').trim();
        if (s.emailProvider === 'zoho' && rawHost.startsWith('[')) {
          try {
            const parsed = JSON.parse(rawHost);
            if (Array.isArray(parsed) && parsed.length > 0) {
              setZohoAccounts(
                parsed.map((item: any) => ({
                  email: item.email || '',
                  region: item.region === 'com' ? 'com' : 'in',
                  accountId: item.accountId || '',
                  token: item.token || '',
                }))
              );
            }
            } catch (err) {
              console.warn('Failed to parse Zoho email configuration JSON:', err);
            }
          } else if (rawHost) {
            if (rawHost.startsWith('[')) {
              try {
                const parsed = JSON.parse(rawHost);
                if (Array.isArray(parsed) && parsed.length > 0) {
                  setGoogleAccounts(parsed.map((item: any) => ({ email: item.email || '', url: item.url || '' })));
                }
              } catch (err) {
                console.warn('Failed to parse Google Relay JSON:', err);
              }
          } else {
            const urls = rawHost
              .split(/[\n,]+/)
              .map((u: string) => u.trim())
              .filter(Boolean);
            if (urls.length > 0) {
              setGoogleAccounts(urls.map((url: string, idx: number) => ({ email: idx === 0 ? s.smtpFromEmail || '' : '', url })));
            }
          }
        }
      }

      if (secRes.logs) {
        setSecurityLogs(secRes.logs);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleFileUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    field: 'logoUrl' | 'faviconUrl' | 'letterheadHeaderUrl' | 'letterheadFooterUrl' | 'letterheadWatermarkUrl'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Convert file to base64 data URL so it stores cleanly in SQLite
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      setForm((prev) => ({ ...prev, [field]: base64String }));
    };
    reader.readAsDataURL(file);
  };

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

      await refreshBranding();
      setMsg('All agency settings, brand assets & security configurations updated.');
      toast.success('Agency settings saved!');
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const featureList = [
    {
      key: 'enableWorkOrders' as const,
      label: 'Work Orders & Multilingual Creatives Intake',
      desc: 'Government department sanction intake, size/dimensions (sq cm), and artwork attachments (CDR/PDF).',
      icon: FileDown,
      color: 'text-blue-600 dark:text-blue-400',
    },
    {
      key: 'enableRoGeneration' as const,
      label: 'Newspaper RO Issuance & Rate Calculation',
      desc: 'Issue official Agency Release Orders to empanelled newspapers with position & color premiums.',
      icon: Layers,
      color: 'text-indigo-600 dark:text-indigo-400',
    },
    {
      key: 'enableMakerChecker' as const,
      label: 'Maker-Checker 2-Eye Pre-Dispatch Gate',
      desc: 'Mandatory pre-dispatch quality verification preventing unapproved release orders from being sent to press.',
      icon: Send,
      color: 'text-purple-600 dark:text-purple-400',
    },
    {
      key: 'enableStaffTracker' as const,
      label: 'Staff Follow-up & Physical Newspaper Vouchers',
      desc: 'Direct publication phone dialing, morning print confirmation, and full hardcopy physical archiving.',
      icon: PhoneCall,
      color: 'text-emerald-600 dark:text-emerald-400',
    },
    {
      key: 'enableBillingModule' as const,
      label: 'Government Invoicing & 5% GST Billing',
      desc: 'Order-based government tax bills, official Inward Diary tracking, and INS 15% discount reconciliation.',
      icon: Receipt,
      color: 'text-sky-600 dark:text-sky-400',
    },
    {
      key: 'enableConfidentialExpenses' as const,
      label: 'AES-256 Encrypted Confidential Liaison Ledger',
      desc: 'Secret liaison and government officer entertainment expenses ledger accessible solely to the MD.',
      icon: Lock,
      color: 'text-amber-600 dark:text-amber-400',
      badge: 'MD Only',
    },
    {
      key: 'enableMediaMaster' as const,
      label: 'Media Master & Rate Cards Directory',
      desc: 'Statewide publication database, DAVP rate cards, edition contacts, and bulk CSV import engine.',
      icon: Building2,
      color: 'text-violet-600 dark:text-violet-400',
    },
    {
      key: 'enableEmailDispatch' as const,
      label: 'Direct Automated Email Dispatch Engine',
      desc: 'Multi-Account Zoho Domain Email & Normal Google/Gmail Relay Pool with automatic failover to deliver ROs directly to newspaper booking desks.',
      icon: Mail,
      color: 'text-rose-600 dark:text-rose-400',
    },
    {
      key: 'enableUserManagement' as const,
      label: 'User Base & Multi-Tier Team Roles (RBAC)',
      desc: 'Directory for MD, Branch Managers, Media Managers, and Accountants with fine-grained access control.',
      icon: Users,
      color: 'text-indigo-600 dark:text-indigo-400',
    },
    {
      key: 'enableAttendance' as const,
      label: 'Geofenced Biometric & Selfie Attendance',
      desc: 'GPS perimeter radar (200m radius), live camera selfie stream with facial liveliness, and daily attendance logs.',
      icon: Camera,
      color: 'text-emerald-600 dark:text-emerald-400',
    },
    {
      key: 'enableLeaves' as const,
      label: 'Employee Leave Portal & Multi-Tier Approvals',
      desc: 'Leave applications (CL, SL, EL), quota balances, and manager authorization workflow with remarks.',
      icon: Calendar,
      color: 'text-purple-600 dark:text-purple-400',
    },
    {
      key: 'enableHrPayroll' as const,
      label: 'Payroll, Salary Slips & RTGS Register',
      desc: 'Salary structure calculation, statutory deductions (PF 12%, TDS), official letterhead payslip PDFs, and RTGS tracking.',
      icon: DollarSign,
      color: 'text-blue-600 dark:text-blue-400',
    },
  ];

  return (
    <DashboardLayout>
      {currentUser && currentUser.role !== 'super_admin' ? (
        <div className="max-w-xl mx-auto my-12 neo-glass-card p-6 md:p-8 text-center space-y-4 border border-rose-200 dark:border-rose-900 shadow-xl">
          <div className="h-16 w-16 mx-auto rounded-3xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 flex items-center justify-center shadow-inner">
            <Lock className="h-8 w-8" />
          </div>
          <div>
            <h2 className="text-lg font-black text-slate-900 dark:text-white">
              Access Restricted — MD (Managing Director) Only
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto">
              Only the MD (Managing Director) has authorization to configure Agency Letterheads, White-label themes, Feature Toggles, and Security settings.
            </p>
          </div>
          <div className="pt-2">
            <a
              href="/dashboard"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold text-xs shadow-md hover:scale-105 transition"
            >
              Return to Operations Dashboard →
            </a>
          </div>
        </div>
      ) : (
      <div className="max-w-4xl mx-auto space-y-5 pb-20">
        {/* Header with macOS Traffic Lights */}
        <div className="neo-glass-card p-4 md:p-5 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-1.5 mb-2">
              <span className="macos-dot macos-dot-red" />
              <span className="macos-dot macos-dot-yellow" />
              <span className="macos-dot macos-dot-green" />
            </div>
            <h1 className="text-xl font-black tracking-tight text-slate-900 dark:text-white">
              Agency Master Settings
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              White-label branding, letterhead stationery, color palettes & brute-force security
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-700 text-white font-bold text-xs shadow-md transition cursor-pointer disabled:opacity-50"
            >
              <Save className="h-4 w-4" />
              <span>{saving ? 'Saving...' : 'Save All Settings'}</span>
            </button>
          </div>
        </div>

        {msg && (
          <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 p-3.5 text-xs font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-2 border border-emerald-200 dark:border-emerald-800 shadow-xs animate-in fade-in">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>{msg}</span>
          </div>
        )}

        {/* 1. WHITE-LABEL IDENTITY & BRANDING (Multi-Client VPS Template) */}
        <div className="neo-glass-card p-4 md:p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-purple-600 dark:text-purple-400" />
              <h2 className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-200">
                White-Label Identity & Brand Configuration
              </h2>
            </div>
            <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 dark:bg-indigo-950 px-2 py-0.5 rounded-full border border-indigo-200 dark:border-indigo-800">
              VPS Template Mode
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Portal / Website Brand Title *
              </label>
              <input
                type="text"
                required
                value={form.brandName}
                onChange={(e) => setForm({ ...form, brandName: e.target.value })}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs text-slate-900 dark:text-white bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                placeholder="e.g. Ad Agency Software / Apex Media Solutions"
              />
              <span className="text-[10px] text-slate-400 mt-1 block">
                Shown in Navbar, Sidebar, browser tab title, and login page.
              </span>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Agency Tagline
              </label>
              <input
                type="text"
                value={form.tagline}
                onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs text-slate-900 dark:text-white bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                placeholder="e.g. CBC / DAVP Empanelled Government Advertising Agency"
              />
            </div>
          </div>

          {/* Logo & Favicon Upload */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            {/* Logo */}
            <div className="p-3.5 rounded-2xl bg-slate-50/80 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 space-y-2">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
                Agency Logo (PNG / SVG / JPG)
              </span>
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center overflow-hidden shrink-0 shadow-2xs">
                  {form.logoUrl ? (
                    <img src={form.logoUrl} alt="Logo" className="h-9 w-9 object-contain" />
                  ) : (
                    <ImageIcon className="h-5 w-5 text-slate-400" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-100 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer shadow-2xs">
                    <Upload className="h-3.5 w-3.5" />
                    <span>Upload Logo</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileUpload(e, 'logoUrl')}
                      className="hidden"
                    />
                  </label>
                  {form.logoUrl && (
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, logoUrl: '' })}
                      className="ml-2 text-[10px] text-red-600 font-bold hover:underline cursor-pointer"
                    >
                      Remove
                    </button>
                  )}
                  <span className="text-[10px] text-slate-400 block mt-1 truncate">
                    Replaces the default icon across entire platform
                  </span>
                </div>
              </div>
            </div>

            {/* Favicon */}
            <div className="p-3.5 rounded-2xl bg-slate-50/80 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 space-y-2">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
                Browser Favicon (.ico / .png)
              </span>
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center overflow-hidden shrink-0 shadow-2xs">
                  {form.faviconUrl ? (
                    <img src={form.faviconUrl} alt="Favicon" className="h-6 w-6 object-contain" />
                  ) : (
                    <div className="h-6 w-6 rounded-md bg-indigo-600 text-white text-[9px] font-black flex items-center justify-center">
                      AD
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-100 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer shadow-2xs">
                    <Upload className="h-3.5 w-3.5" />
                    <span>Upload Favicon</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileUpload(e, 'faviconUrl')}
                      className="hidden"
                    />
                  </label>
                  {form.faviconUrl && (
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, faviconUrl: '' })}
                      className="ml-2 text-[10px] text-red-600 font-bold hover:underline cursor-pointer"
                    >
                      Remove
                    </button>
                  )}
                  <span className="text-[10px] text-slate-400 block mt-1 truncate">
                    Browser tab miniature icon
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 2. ONE-CLICK COLOR PALETTE PRESETS */}
        <div className="neo-glass-card p-4 md:p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Palette className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
              <h2 className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-200">
                Preset Color Palettes (One-Click Visual Themes)
              </h2>
            </div>
            <span className="text-[10px] text-slate-400">
              Select a palette preset to instantly transform the entire app theme
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {COLOR_PALETTES.map((palette) => {
              const isSelected = form.colorPalette === palette.id;
              return (
                <div
                  key={palette.id}
                  onClick={() => setForm({ ...form, colorPalette: palette.id })}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer relative ${
                    isSelected
                      ? 'bg-white dark:bg-slate-800 border-indigo-600 shadow-md ring-2 ring-indigo-600/20'
                      : 'bg-slate-50/70 dark:bg-slate-800/50 hover:bg-white dark:hover:bg-slate-800 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-bold text-xs text-slate-900 dark:text-white">
                      {palette.name}
                    </span>
                    {isSelected && (
                      <span className="h-4 w-4 rounded-full bg-indigo-600 text-white flex items-center justify-center shadow-xs">
                        <Check className="h-2.5 w-2.5 stroke-[3]" />
                      </span>
                    )}
                  </div>

                  {/* Gradient Strip */}
                  <div className={`h-3 rounded-full bg-gradient-to-r ${palette.gradientClass} shadow-2xs mb-2`} />

                  <div className="flex items-center gap-1.5 mb-1.5">
                    {palette.previewColors.map((c, i) => (
                      <span
                        key={i}
                        className="h-3 w-3 rounded-full shadow-2xs border border-white dark:border-slate-900"
                        style={{ backgroundColor: c }}
                      />
                    ))}
                    <span className="text-[10px] text-slate-400 ml-1">Accent: {palette.accentColor}</span>
                  </div>

                  <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight">
                    {palette.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* 3. AGENCY LETTERHEAD & STATIONERY DESIGN */}
        <div className="neo-glass-card p-4 md:p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              <h2 className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-200">
                Agency Letterhead & Custom Stationery Design
              </h2>
            </div>
            <span className="text-[10px] font-bold text-blue-600 bg-blue-50 dark:bg-blue-950 px-2 py-0.5 rounded-full border border-blue-200 dark:border-blue-800">
              Printed on Orders & Invoices
            </span>
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400">
            Every agency has a distinct letterhead design. Choose your format and upload your custom graphical banner or pre-printed stationery.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {[
              {
                id: 'modern_digital',
                title: 'Modern Digital Vector',
                desc: 'Uses Agency name, address, GSTIN, PAN, and rule dynamically.',
              },
              {
                id: 'custom_graphic_header',
                title: 'Custom Header Banner',
                desc: 'Upload your official 210mm top graphic letterhead image.',
              },
              {
                id: 'full_stationery_paper',
                title: 'Full Stationery Paper',
                desc: 'Full A4 pre-printed graphical paper with watermark.',
              },
            ].map((st) => {
              const active = form.letterheadStyle === st.id;
              return (
                <div
                  key={st.id}
                  onClick={() => setForm({ ...form, letterheadStyle: st.id })}
                  className={`p-3 rounded-2xl border transition-all cursor-pointer ${
                    active
                      ? 'bg-blue-50/80 dark:bg-blue-950/40 border-blue-500 shadow-sm'
                      : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-xs text-slate-900 dark:text-white">
                      {st.title}
                    </span>
                    {active && <Check className="h-3.5 w-3.5 text-blue-600 stroke-[3]" />}
                  </div>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 block leading-tight">
                    {st.desc}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Letterhead Upload Actions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
                Top Header Graphic Banner
              </span>
              <div className="flex items-center gap-3">
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-100 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer shadow-2xs">
                  <Upload className="h-3.5 w-3.5" />
                  <span>Upload Header Banner</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileUpload(e, 'letterheadHeaderUrl')}
                    className="hidden"
                  />
                </label>
                {form.letterheadHeaderUrl && (
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, letterheadHeaderUrl: '' })}
                    className="text-[10px] text-red-600 font-bold hover:underline cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>
              <span className="text-[10px] text-slate-400 block">
                Recommended: 2100 × 320 px (JPG/PNG). Printed at the top of all PDF bills.
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
                Bottom Footer Graphic Banner
              </span>
              <div className="flex items-center gap-3">
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-100 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer shadow-2xs">
                  <Upload className="h-3.5 w-3.5" />
                  <span>Upload Footer Banner</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileUpload(e, 'letterheadFooterUrl')}
                    className="hidden"
                  />
                </label>
                {form.letterheadFooterUrl && (
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, letterheadFooterUrl: '' })}
                    className="text-[10px] text-red-600 font-bold hover:underline cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>
              <span className="text-[10px] text-slate-400 block">
                Recommended: 2100 × 170 px (JPG/PNG). Printed at the bottom of all PDF bills.
              </span>
            </div>
          </div>

          {/* Interactive Live Letterhead Preview */}
          <div className="mt-4 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-inner space-y-3">
            <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
              <div className="flex items-center gap-1.5">
                <Eye className="h-3.5 w-3.5 text-indigo-600" />
                <span>Live A4 Letterhead Preview (Government Invoice / Release Order)</span>
              </div>
              <span className="text-[10px] font-normal text-slate-400">Scale: 1:3 Miniature</span>
            </div>

            <div className="border border-slate-200 dark:border-slate-700 rounded-xl p-4 bg-white text-slate-900 shadow-sm min-h-[160px] relative overflow-hidden">
              {/* Header preview */}
              {form.letterheadHeaderUrl ? (
                <div className="h-10 w-full mb-3 rounded-lg overflow-hidden border border-slate-200 bg-slate-50 flex items-center justify-center">
                  <img src={form.letterheadHeaderUrl} alt="Header" className="w-full h-full object-cover" />
                </div>
              ) : (
                <div className="border-b border-slate-300 pb-2 mb-2 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {form.logoUrl ? (
                      <img src={form.logoUrl} alt="Logo" className="h-7 w-7 object-contain" />
                    ) : (
                      <div className="h-7 w-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center text-[10px] font-bold">
                        AD
                      </div>
                    )}
                    <div>
                      <div className="font-extrabold text-xs text-blue-900 uppercase">
                        {form.agencyName || 'National Media Advertising Agency'}
                      </div>
                      <div className="text-[8px] text-slate-500">
                        {form.address || 'Plot 42, Press Complex, Bhopal'} | GSTIN: {form.gstNumber || '23AAAAA0000A1Z5'}
                      </div>
                    </div>
                  </div>
                  <div className="text-[8px] font-bold text-slate-400 uppercase text-right">
                    Govt. Empanelled
                  </div>
                </div>
              )}

              {/* Sample Content Body */}
              <div className="space-y-1.5 text-[8.5px] text-slate-600 py-1">
                <div className="flex justify-between font-bold text-slate-800">
                  <span>BILL NO: GOV/2026/0412</span>
                  <span>SANCTION NO: DIPR/2026/5014</span>
                </div>
                <div className="text-slate-500">
                  Department: Directorate of Information & Public Relations (DIPR)
                </div>
                <div className="border-t border-slate-100 pt-1 flex justify-between text-slate-700">
                  <span>1. Dainik Bhaskar (Bhopal Edition) - Full Color Display</span>
                  <span className="font-bold">Rs. 47,175.00</span>
                </div>
              </div>

              {/* Footer preview */}
              {form.letterheadFooterUrl && (
                <div className="h-6 w-full mt-2 rounded overflow-hidden border border-slate-200">
                  <img src={form.letterheadFooterUrl} alt="Footer" className="w-full h-full object-cover" />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 4. LOGIN SECURITY, BOT HONEYPOT & BRUTE-FORCE SHIELD */}
        <div className="neo-glass-card p-4 md:p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              <h2 className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-200">
                Login Security, Bot Honeypot & Brute-Force Shield
              </h2>
            </div>
            <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-emerald-700 bg-emerald-50 dark:bg-emerald-950 px-2.5 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Armed & Active
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="p-3 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-800/80 space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-xs text-emerald-900 dark:text-emerald-300">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Hidden Captcha (Honeypot)</span>
              </div>
              <p className="text-[10px] text-emerald-700 dark:text-emerald-400 leading-tight">
                Invisible bot-trap field that catches automated spam crawlers and headless browser exploits without annoying human users.
              </p>
            </div>

            <div className="p-3 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200/80 dark:border-indigo-800/80 space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-xs text-indigo-900 dark:text-indigo-300">
                <Lock className="h-3.5 w-3.5" />
                <span>5-Attempt Rate Limiter</span>
              </div>
              <p className="text-[10px] text-indigo-700 dark:text-indigo-400 leading-tight">
                Blocks brute-force credential stuffing. Temporarily locks IP/Email for 15 minutes after 5 consecutive incorrect attempts.
              </p>
            </div>

            <div className="p-3 rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200/80 dark:border-purple-800/80 space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-xs text-purple-900 dark:text-purple-300">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Microsecond Timing Gate</span>
              </div>
              <p className="text-[10px] text-purple-700 dark:text-purple-400 leading-tight">
                Rejects lightning-fast automated bot payloads (&lt;350ms) to thwart automated password guessing engines.
              </p>
            </div>
          </div>

          {/* Recent Security Logs Table */}
          <div className="pt-2">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
                Recent Security Audit Events (Last 10 Attempts)
              </span>
              <button
                type="button"
                onClick={fetchSettings}
                className="text-[10px] text-indigo-600 dark:text-indigo-400 font-bold flex items-center gap-1 hover:underline cursor-pointer"
              >
                <RefreshCw className="h-3 w-3" />
                <span>Refresh Logs</span>
              </button>
            </div>

            <div className="border border-slate-200 dark:border-slate-700 rounded-2xl overflow-x-auto bg-white dark:bg-slate-800">
              <table className="w-full text-[11px] text-left">
                <thead className="bg-slate-50 dark:bg-slate-900/50 text-slate-500 font-bold border-b border-slate-100 dark:border-slate-700">
                  <tr>
                    <th className="px-3 py-2">Timestamp</th>
                    <th className="px-3 py-2">Target Email</th>
                    <th className="px-3 py-2">IP Address</th>
                    <th className="px-3 py-2">Security Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700/60">
                  {securityLogs.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-3 py-4 text-center text-slate-400 text-xs">
                        No security alerts recorded yet. Portal is operating securely.
                      </td>
                    </tr>
                  ) : (
                    securityLogs.slice(0, 5).map((log) => {
                      const isSuccess = log.status === 'SUCCESS';
                      const isLocked = log.status === 'LOCKED_OUT';
                      const isBot = log.status === 'HONEYPOT_BOT_BLOCKED';

                      return (
                        <tr key={log.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/30">
                          <td className="px-3 py-2 text-slate-500 dark:text-slate-400">
                            {new Date(log.attemptTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                          </td>
                          <td className="px-3 py-2 font-medium text-slate-900 dark:text-white truncate max-w-[130px]">
                            {log.email || 'anonymous'}
                          </td>
                          <td className="px-3 py-2 text-slate-600 dark:text-slate-300 font-mono text-[10px]">
                            {log.ipAddress}
                          </td>
                          <td className="px-3 py-2">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase ${
                              isSuccess
                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                                : isLocked
                                ? 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300'
                                : isBot
                                ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                                : 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300'
                            }`}>
                              {log.status.replace(/_/g, ' ')}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* 5. GRANULAR FEATURE & MODULE CONTROL MATRIX */}
        <div className="neo-glass-card p-4 md:p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Sliders className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
              <h2 className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-200">
                Feature & Module Control Matrix (MD)
              </h2>
            </div>
            <span className="text-[10px] font-bold text-slate-400">{featureList.length} Configurable Modules</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {featureList.map((f) => {
              const Icon = f.icon;
              const isEnabled = (form as any)[f.key] === 1;

              return (
                <div
                  key={f.key}
                  className={`p-3.5 rounded-2xl border transition-all flex items-start justify-between gap-3 ${
                    isEnabled
                      ? 'bg-white dark:bg-slate-800/90 border-slate-200/90 dark:border-slate-700 shadow-2xs'
                      : 'bg-slate-100/60 dark:bg-slate-900/50 border-dashed border-slate-300 dark:border-slate-800 opacity-60'
                  }`}
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <div className={`p-2 rounded-xl bg-slate-50 dark:bg-slate-800 shrink-0 shadow-2xs border border-slate-100 dark:border-slate-700 ${f.color}`}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-bold text-xs text-slate-900 dark:text-white leading-tight">
                          {f.label}
                        </span>
                        {f.badge && (
                          <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.2 rounded bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                            {f.badge}
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                        {f.desc}
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0 pt-0.5">
                    <ToggleSwitch
                      checked={isEnabled}
                      onChange={(val) => setForm({ ...form, [f.key]: val ? 1 : 0 })}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 6. ATTENDANCE GEOFENCE & GPS PERIMETER SETTINGS */}
        <div className="neo-glass-card p-4 md:p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Camera className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              <h2 className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-200">
                Attendance Geofencing & Office GPS Perimeter
              </h2>
            </div>
            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 dark:bg-emerald-950 px-2.5 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
              Biometric Radar
            </span>
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400">
            Configure your agency headquarters or branch office GPS coordinates. Employees punching within this radius will be marked as &ldquo;Office Geofence Verified&rdquo;.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Office Latitude (°N)
              </label>
              <input
                type="number"
                step="0.0001"
                value={form.officeLatitude}
                onChange={(e) => setForm({ ...form, officeLatitude: Number(e.target.value) })}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-mono font-bold text-slate-900 dark:text-white bg-white dark:bg-slate-800"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Office Longitude (°E)
              </label>
              <input
                type="number"
                step="0.0001"
                value={form.officeLongitude}
                onChange={(e) => setForm({ ...form, officeLongitude: Number(e.target.value) })}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-mono font-bold text-slate-900 dark:text-white bg-white dark:bg-slate-800"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Allowed Geofence Radius (Meters)
              </label>
              <input
                type="number"
                value={form.geofenceRadiusMeters}
                onChange={(e) => setForm({ ...form, geofenceRadiusMeters: Number(e.target.value) })}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-mono font-bold text-blue-700 bg-white dark:bg-slate-800"
              />
            </div>
          </div>
        </div>

        {/* 7. AGENCY PROFILE & LETTERHEAD DETAILS */}
        <div className="neo-glass-card p-4 md:p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <Building className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            <h2 className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-200">
              Agency Legal Profile & Registration
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Agency Legal Name *
              </label>
              <input
                type="text"
                required
                value={form.agencyName}
                onChange={(e) => setForm({ ...form, agencyName: e.target.value })}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs text-slate-900 dark:text-white bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Official Email
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs text-slate-900 dark:text-white bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-600"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Registered Office Address *
              </label>
              <textarea
                rows={2}
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs text-slate-900 dark:text-white bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                GSTIN Number *
              </label>
              <input
                type="text"
                value={form.gstNumber}
                onChange={(e) => setForm({ ...form, gstNumber: e.target.value })}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs text-slate-900 dark:text-white bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                PAN Number *
              </label>
              <input
                type="text"
                value={form.panNumber}
                onChange={(e) => setForm({ ...form, panNumber: e.target.value })}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs text-slate-900 dark:text-white bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-600"
              />
            </div>
          </div>
        </div>

        {/* 7. BANK DETAILS (PRINTED ON INVOICES & RTGS) */}
        <div className="neo-glass-card p-4 md:p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <CreditCard className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            <h2 className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-200">
              Bank Details (Printed on Invoices & RTGS)
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Bank Name
              </label>
              <input
                type="text"
                value={form.bankName}
                onChange={(e) => setForm({ ...form, bankName: e.target.value })}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs text-slate-900 dark:text-white bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Account Number
              </label>
              <input
                type="text"
                value={form.bankAccountNo}
                onChange={(e) => setForm({ ...form, bankAccountNo: e.target.value })}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs text-slate-900 dark:text-white bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                IFSC Code
              </label>
              <input
                type="text"
                value={form.bankIfsc}
                onChange={(e) => setForm({ ...form, bankIfsc: e.target.value })}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs text-slate-900 dark:text-white bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-600"
              />
            </div>
          </div>
        </div>

        {/* 9. AUTOMATED EMAIL DISPATCH & SMTP CONFIGURATION */}
        <div className="neo-glass-card p-4 md:p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
              <div>
                <h2 className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-200">
                  Automated Email Dispatch & Newspaper Booking SMTP
                </h2>
                <p className="text-[11px] text-slate-500">
                  Configure automatic RO dispatch to newspaper booking departments
                </p>
              </div>
            </div>
            <span className="text-[10px] font-black px-2.5 py-1 rounded-full badge-3d-purple">
              Maker-Checker Delivery Gate
            </span>
          </div>

          <div className="space-y-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Dispatch Engine Mode
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => setForm({ ...form, emailProvider: 'google_script', smtpHost: JSON.stringify(googleAccounts) })}
                  className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                    form.emailProvider === 'google_script'
                      ? 'border-emerald-600 bg-emerald-50/70 dark:bg-emerald-950/40 ring-2 ring-emerald-600'
                      : 'border-slate-200 dark:border-slate-700 hover:border-slate-300'
                  }`}
                >
                  <div className="font-extrabold text-xs text-slate-900 dark:text-white flex items-center gap-1.5">
                    <span>📧 Normal Email / Google Pool</span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Gmail (100/day) या Google Workspace Domain (1,500/day) — एक या कई ईमेल (+ Add) जोड़ें।
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setForm({ ...form, emailProvider: 'zoho', smtpHost: JSON.stringify(zohoAccounts) })}
                  className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                    form.emailProvider === 'zoho'
                      ? 'border-amber-600 bg-amber-50/70 dark:bg-amber-950/40 ring-2 ring-amber-600'
                      : 'border-slate-200 dark:border-slate-700 hover:border-slate-300'
                  }`}
                >
                  <div className="font-extrabold text-xs text-slate-900 dark:text-white flex items-center gap-1.5">
                    <span>🏢 Zoho Domain Email Pool</span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Zoho Mail / ZeptoMail (@company.com) — कई Zoho ईमेल खाते जोड़कर ऑटो-रोटेट करें।
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setForm({ ...form, emailProvider: 'mock' })}
                  className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                    form.emailProvider === 'mock'
                      ? 'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/40 ring-2 ring-indigo-600'
                      : 'border-slate-200 dark:border-slate-700 hover:border-slate-300'
                  }`}
                >
                  <div className="font-extrabold text-xs text-slate-900 dark:text-white flex items-center gap-1.5">
                    <span>⚡ Simulation / Test Mode</span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Zero external emails sent. Ideal for training and internal demos.
                  </p>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-1">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Official Dispatch Sender Name
                </label>
                <input
                  type="text"
                  value={form.brandName || form.agencyName || 'National Media Operations'}
                  onChange={(e) => setForm({ ...form, brandName: e.target.value })}
                  placeholder="e.g. National Media Dispatch Team"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs text-slate-900 dark:text-white bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Primary Reply-To / Fallback Email *
                </label>
                <input
                  type="email"
                  value={form.smtpFromEmail || form.email || ''}
                  onChange={(e) => setForm({ ...form, smtpFromEmail: e.target.value })}
                  placeholder="e.g. ro@youragency.com"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-mono text-slate-900 dark:text-white bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                />
              </div>
            </div>

            {form.emailProvider === 'google_script' && (
              <div className="p-4 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-black uppercase text-emerald-700 dark:text-emerald-400 tracking-wider block">
                      Normal Email / Google Workspace Pool ({googleAccounts.filter((a) => a.url.trim()).length} Active)
                    </span>
                    <span className="text-[10px] text-emerald-800 dark:text-emerald-300">
                      Free Gmail: 100/day • Google Workspace Domain: 1,500/day • Add multiple accounts below for automatic rotation
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(APPS_SCRIPT_TEMPLATE);
                        setCopiedScript(true);
                        setTimeout(() => setCopiedScript(false), 2500);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-emerald-300 dark:border-emerald-700 text-[11px] font-bold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100/60 cursor-pointer"
                    >
                      <Copy className="h-3 w-3" />
                      <span>{copiedScript ? 'Script Copied!' : 'Copy Google Relay Script'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => updateGoogleAccounts([...googleAccounts, { email: '', url: '' }])}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-[11px] font-bold hover:bg-emerald-700 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Add Email</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-2.5">
                  {googleAccounts.map((acc, idx) => (
                    <div key={idx} className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center bg-white/80 dark:bg-slate-900/60 p-2.5 rounded-xl border border-emerald-200/70 dark:border-emerald-800/70 text-xs">
                      <div className="md:col-span-4">
                        <label className="block text-[10px] font-bold text-slate-500 mb-0.5">Email #{idx + 1} (Optional Label)</label>
                        <input
                          type="email"
                          value={acc.email}
                          onChange={(e) => {
                            const next = [...googleAccounts];
                            next[idx] = { ...next[idx], email: e.target.value };
                            updateGoogleAccounts(next);
                          }}
                          placeholder="e.g. ro@agency.com or desk@gmail.com"
                          className="w-full rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-mono bg-white dark:bg-slate-800"
                        />
                      </div>
                      <div className="md:col-span-7">
                        <label className="block text-[10px] font-bold text-slate-500 mb-0.5">Google Apps Script Web App URL</label>
                        <input
                          type="url"
                          value={acc.url}
                          onChange={(e) => {
                            const next = [...googleAccounts];
                            next[idx] = { ...next[idx], url: e.target.value };
                            updateGoogleAccounts(next);
                          }}
                          placeholder="https://script.google.com/macros/s/.../exec"
                          className="w-full rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-mono bg-white dark:bg-slate-800"
                        />
                      </div>
                      <div className="md:col-span-1 flex justify-end pt-3 md:pt-4">
                        {googleAccounts.length > 1 && (
                          <button
                            type="button"
                            onClick={() => updateGoogleAccounts(googleAccounts.filter((_, i) => i !== idx))}
                            className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/50 cursor-pointer"
                            title="Remove email"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="max-w-xs text-xs">
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Shared Relay Secret Key
                  </label>
                  <input
                    type="password"
                    value={form.smtpPass}
                    onChange={(e) => setForm({ ...form, smtpPass: e.target.value })}
                    placeholder="Enter your strong relay secret key"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-mono bg-white dark:bg-slate-800"
                  />
                </div>
              </div>
            )}

            {form.emailProvider === 'zoho' && (
              <div className="p-4 rounded-2xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-black uppercase text-amber-800 dark:text-amber-400 tracking-wider block">
                      Zoho Domain Email Pool ({zohoAccounts.filter((a) => a.email.trim() && a.token.trim()).length} Active)
                    </span>
                    <span className="text-[10px] text-amber-900/80 dark:text-amber-300">
                      Supports Zoho ZeptoMail (Send Mail Token, leave Account ID blank) & Zoho Mail REST API (Account ID + OAuth Token). Add multiple Zoho senders for auto-rotation.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => updateZohoAccounts([...zohoAccounts, { email: '', region: 'in', accountId: '', token: '' }])}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-600 text-white text-[11px] font-bold hover:bg-amber-700 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Zoho Email</span>
                  </button>
                </div>

                <div className="space-y-2.5">
                  {zohoAccounts.map((acc, idx) => (
                    <div key={idx} className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center bg-white/85 dark:bg-slate-900/60 p-2.5 rounded-xl border border-amber-200/70 dark:border-amber-800/70 text-xs">
                      <div className="md:col-span-3">
                        <label className="block text-[10px] font-bold text-slate-500 mb-0.5">Zoho Email #{idx + 1}</label>
                        <input
                          type="email"
                          value={acc.email}
                          onChange={(e) => {
                            const next = [...zohoAccounts];
                            next[idx] = { ...next[idx], email: e.target.value };
                            updateZohoAccounts(next);
                          }}
                          placeholder="ro@youragency.in"
                          className="w-full rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-mono bg-white dark:bg-slate-800"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-[10px] font-bold text-slate-500 mb-0.5">Region</label>
                        <select
                          value={acc.region}
                          onChange={(e) => {
                            const next = [...zohoAccounts];
                            next[idx] = { ...next[idx], region: e.target.value === 'com' ? 'com' : 'in' };
                            updateZohoAccounts(next);
                          }}
                          className="w-full rounded-lg border border-slate-200 dark:border-slate-700 px-2 py-1.5 text-xs bg-white dark:bg-slate-800"
                        >
                          <option value="in">India (.in)</option>
                          <option value="com">Global (.com)</option>
                        </select>
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-[10px] font-bold text-slate-500 mb-0.5">Account ID (Opt.)</label>
                        <input
                          type="text"
                          value={acc.accountId}
                          onChange={(e) => {
                            const next = [...zohoAccounts];
                            next[idx] = { ...next[idx], accountId: e.target.value };
                            updateZohoAccounts(next);
                          }}
                          placeholder="Blank = ZeptoMail"
                          className="w-full rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-mono bg-white dark:bg-slate-800"
                        />
                      </div>
                      <div className="md:col-span-4">
                        <label className="block text-[10px] font-bold text-slate-500 mb-0.5">Zoho API / Send Mail Token</label>
                        <input
                          type="password"
                          value={acc.token}
                          onChange={(e) => {
                            const next = [...zohoAccounts];
                            next[idx] = { ...next[idx], token: e.target.value };
                            updateZohoAccounts(next);
                          }}
                          placeholder="Zoho-enczapikey / OAuth token"
                          className="w-full rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-mono bg-white dark:bg-slate-800"
                        />
                      </div>
                      <div className="md:col-span-1 flex justify-end pt-3 md:pt-4">
                        {zohoAccounts.length > 1 && (
                          <button
                            type="button"
                            onClick={() => updateZohoAccounts(zohoAccounts.filter((_, i) => i !== idx))}
                            className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/50 cursor-pointer"
                            title="Remove Zoho email"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 6. CLOUDFLARE R2 MULTI-MB OBJECT STORAGE (OPTIONAL) */}
        <div className="neo-glass-card p-4 md:p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Upload className="h-4 w-4 text-sky-600 dark:text-sky-400" />
              <div>
                <h2 className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-200">
                  Cloudflare R2 Multi-MB Storage (Optional)
                </h2>
                <p className="text-[10px] text-slate-400 mt-0.5">
                  Without R2, files up to 700 KB save directly in D1. Add R2 S3 keys below for large multi-MB PDFs & high-res artworks.
                </p>
              </div>
            </div>
            <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800">
              {form.r2AccountId && form.r2BucketName ? 'R2 Configured' : 'D1 Storage Active (<=700 KB)'}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">R2 Account ID</label>
              <input
                type="text"
                value={form.r2AccountId}
                onChange={(e) => setForm({ ...form, r2AccountId: e.target.value })}
                placeholder="32-char Cloudflare Account ID"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-mono bg-white dark:bg-slate-800"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">R2 Bucket Name</label>
              <input
                type="text"
                value={form.r2BucketName}
                onChange={(e) => setForm({ ...form, r2BucketName: e.target.value })}
                placeholder="e.g. ad-agency-media"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-mono bg-white dark:bg-slate-800"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">R2 Public Custom Domain (Opt.)</label>
              <input
                type="url"
                value={form.r2PublicDomain}
                onChange={(e) => setForm({ ...form, r2PublicDomain: e.target.value })}
                placeholder="https://media.youragency.in"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-mono bg-white dark:bg-slate-800"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">R2 Access Key ID</label>
              <input
                type="text"
                value={form.r2AccessKeyId}
                onChange={(e) => setForm({ ...form, r2AccessKeyId: e.target.value })}
                placeholder="32-char R2 S3 Access Key ID"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-mono bg-white dark:bg-slate-800"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">R2 Secret Access Key</label>
              <input
                type="password"
                value={form.r2SecretAccessKey}
                onChange={(e) => setForm({ ...form, r2SecretAccessKey: e.target.value })}
                placeholder="64-char R2 Secret Access Key (encrypted/masked on read)"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-mono bg-white dark:bg-slate-800"
              />
            </div>
          </div>
        </div>

        {/* Bottom Save Bar */}
        <div className="flex justify-end pt-2">
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-black text-xs shadow-lg shadow-indigo-600/30 transition cursor-pointer disabled:opacity-50 active:scale-98"
          >
            <Save className="h-4 w-4" />
            <span>{saving ? 'Saving Changes...' : 'Save All Settings & Brand Assets'}</span>
          </button>
        </div>
      </div>
      )}
    </DashboardLayout>
  );
}
