'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Newspaper,
  Lock,
  Mail,
  ArrowRight,
  AlertCircle,
  CheckCircle,
  ShieldCheck,
  Languages,
  Globe,
  Sparkles,
  KeyRound,
  UserCheck,
} from 'lucide-react';
import { useLanguage } from '@/lib/i18n';

export default function LoginPage() {
  const router = useRouter();
  const { lang, toggleLanguage, t } = useLanguage();
  const [email, setEmail] = useState('admin@rashtramedia.in');
  const [password, setPassword] = useState('Admin@123');
  const [honeypot, setHoneypot] = useState('');
  const [formLoadTime] = useState(Date.now());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [attemptsRemaining, setAttemptsRemaining] = useState<number | null>(null);
  const [brand, setBrand] = useState({
    brandName: 'National Media ERP',
    tagline: 'Media Operations & Release Orders',
    logoUrl: '',
  });

  useEffect(() => {
    fetch('/api/settings')
      .then((r) => r.json())
      .then((d) => {
        if (d?.settings) {
          setBrand({
            brandName: d.settings.brandName || d.settings.agencyName || 'National Media ERP',
            tagline: d.settings.tagline || 'Media Operations & Release Orders',
            logoUrl: d.settings.logoUrl || '',
          });
        }
      })
      .catch(() => {});
  }, []);

  const handleLogin = async (e?: React.FormEvent, customEmail?: string, customPass?: string) => {
    if (e) e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    const targetEmail = customEmail || email;
    const targetPass = customPass || password;

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: targetEmail,
          password: targetPass,
          hp_company_website: honeypot, // Hidden Honeypot bot trap
          formLoadTime,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        if (typeof data.attemptsRemaining === 'number') {
          setAttemptsRemaining(data.attemptsRemaining);
        }
        throw new Error(data.error || 'Authentication failed');
      }

      setSuccess(lang === 'hi' ? 'सफलतापूर्वक प्रवेश। रीडायरेक्ट किया जा रहा है...' : 'Signed in successfully. Redirecting to workspace...');
      setTimeout(() => {
        router.push('/');
        router.refresh();
      }, 350);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const quickLoginAs = (userEmail: string, userPass: string) => {
    setEmail(userEmail);
    setPassword(userPass);
    handleLogin(undefined, userEmail, userPass);
  };

  const demoAccounts = [
    {
      role: lang === 'hi' ? 'सुपर एडमिन' : 'Super Admin',
      sub: lang === 'hi' ? 'संपूर्ण नियंत्रण व गोपनीय लेजर' : 'Full Control & Encrypted Ledger',
      email: 'admin@rashtramedia.in',
      pass: 'Admin@123',
      color: 'from-purple-600 to-indigo-600',
      badgeBg: 'bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300',
    },
    {
      role: lang === 'hi' ? 'ऑपरेशंस मैनेजर' : 'Operations Manager',
      sub: lang === 'hi' ? 'स्वीकृति इनटेक व आरओ प्रेषण' : 'Sanction Intake & RO Gate',
      email: 'manager@rashtramedia.in',
      pass: 'Manager@123',
      color: 'from-blue-600 to-indigo-600',
      badgeBg: 'bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300',
    },
    {
      role: lang === 'hi' ? 'स्टाफ एग्जीक्यूटिव' : 'Staff Executive',
      sub: lang === 'hi' ? 'कॉल ट्रैकर व भौतिक अखबार वाउचर' : 'Call Tracker & Full Newspaper Copies',
      email: 'staff@rashtramedia.in',
      pass: 'Staff@123',
      color: 'from-emerald-600 to-teal-600',
      badgeBg: 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300',
    },
    {
      role: lang === 'hi' ? 'एकाउंट्स लीड' : 'Accounts Lead',
      sub: lang === 'hi' ? '5% जीएसटी इनवॉइसिंग व डायरी' : '5% GST Invoicing & Inward Diary',
      email: 'accounts@rashtramedia.in',
      pass: 'Accounts@123',
      color: 'from-amber-600 to-orange-600',
      badgeBg: 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col justify-center py-6 px-4 sm:px-6 relative overflow-x-hidden bg-slate-950 text-slate-100">
      {/* Glossy Apple VisionOS Mesh Gradient Background */}
      <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
        <div className="absolute -top-[10%] -left-[10%] w-[60vw] h-[60vw] max-w-[650px] max-h-[650px] rounded-full bg-gradient-to-br from-indigo-600/30 via-purple-600/20 to-transparent blur-[140px]" />
        <div className="absolute top-[30%] -right-[10%] w-[55vw] h-[55vw] max-w-[600px] max-h-[600px] rounded-full bg-gradient-to-bl from-pink-600/25 via-rose-500/15 to-transparent blur-[130px]" />
        <div className="absolute -bottom-[10%] left-[20%] w-[50vw] h-[50vw] max-w-[550px] max-h-[550px] rounded-full bg-gradient-to-tr from-cyan-600/25 via-blue-600/20 to-transparent blur-[130px]" />
      </div>

      {/* Top Floating Controls Bar */}
      <div className="fixed top-3 inset-x-3 max-w-xl mx-auto flex items-center justify-between z-30 px-3 py-1.5 rounded-2xl bg-white/10 dark:bg-slate-900/40 backdrop-blur-xl border border-white/15 shadow-lg">
        {/* Live Cloudflare Status Indicator */}
        <div className="flex items-center gap-1.5 text-[11px] text-slate-200">
          <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-sm shadow-emerald-400/80 animate-ping" />
          <span className="font-bold text-white flex items-center gap-1">
            <Globe className="h-3 w-3 text-cyan-400" />
            <span>Cloudflare Live</span>
          </span>
        </div>

        {/* Language Switcher */}
        <button
          onClick={toggleLanguage}
          className="px-2.5 py-1 rounded-xl bg-white/15 hover:bg-white/25 text-white font-black text-xs flex items-center gap-1.5 transition active:scale-95 cursor-pointer border border-white/20 shadow-xs"
          title="Toggle Language"
        >
          <Languages className="h-3.5 w-3.5 text-indigo-300" />
          <span>{lang === 'en' ? 'हिन्दी (Hindi)' : 'English'}</span>
        </button>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center relative z-10 pt-12 sm:pt-6">
        <div className="inline-flex h-14 w-14 items-center justify-center rounded-3xl bg-gradient-to-tr from-indigo-600 to-purple-600 text-white shadow-2xl mb-3 overflow-hidden border border-white/30">
          {brand.logoUrl ? (
            <img src={brand.logoUrl} alt={brand.brandName} className="h-10 w-10 object-contain" />
          ) : (
            <Newspaper className="h-7 w-7 text-white" />
          )}
        </div>
        <h1 className="text-2xl font-black tracking-tight text-white drop-shadow-sm">
          {brand.brandName}
        </h1>
        <p className="text-xs text-slate-300 mt-1 max-w-xs mx-auto">
          {lang === 'hi' ? 'सरकारी विज्ञापन एजेंसी ऑटोमेशन एवं आरओ प्रबंधन पोर्टल' : brand.tagline}
        </p>
      </div>

      <div className="mt-5 sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="rounded-[2.2rem] p-6 sm:p-7 shadow-2xl border border-white/20 bg-white/95 dark:bg-slate-900/90 backdrop-blur-3xl text-slate-900 dark:text-white">
          <form className="space-y-3.5" onSubmit={handleLogin}>
            {/* Hidden Bot Honeypot Input */}
            <input
              type="text"
              name="hp_company_website"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
              tabIndex={-1}
              autoComplete="off"
              style={{
                position: 'absolute',
                opacity: 0,
                pointerEvents: 'none',
                height: 0,
                width: 0,
                zIndex: -1,
              }}
              aria-hidden="true"
            />

            {error && (
              <div className="rounded-2xl bg-red-50 dark:bg-red-950/50 p-3 text-xs font-bold text-red-700 dark:text-red-300 flex items-start gap-2 border border-red-200 dark:border-red-800 shadow-xs">
                <AlertCircle className="h-4 w-4 shrink-0 text-red-600 mt-0.5" />
                <div className="flex-1 leading-snug">
                  <div>{error}</div>
                  {attemptsRemaining !== null && attemptsRemaining > 0 && (
                    <div className="mt-1 text-[11px] font-extrabold text-red-800 dark:text-red-200">
                      Security Alert: {attemptsRemaining} attempt(s) remaining before 15-minute lock.
                    </div>
                  )}
                </div>
              </div>
            )}

            {success && (
              <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 p-2.5 text-xs font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5 border border-emerald-200 dark:border-emerald-800">
                <CheckCircle className="h-4 w-4 shrink-0" />
                <span>{success}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                {t('login_email_label')}
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full rounded-xl border border-slate-200 dark:border-slate-700 pl-10 pr-3 py-2 text-xs text-slate-900 dark:text-white bg-slate-50 dark:bg-slate-800/80 focus:outline-none focus:ring-2 focus:ring-indigo-600 shadow-inner"
                  placeholder="admin@agency.com"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                {t('login_password_label')}
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full rounded-xl border border-slate-200 dark:border-slate-700 pl-10 pr-3 py-2 text-xs text-slate-900 dark:text-white bg-slate-50 dark:bg-slate-800/80 focus:outline-none focus:ring-2 focus:ring-indigo-600 shadow-inner"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-700 to-purple-700 hover:opacity-95 text-white font-extrabold text-xs shadow-lg shadow-indigo-600/30 transition disabled:opacity-50 cursor-pointer active:scale-98"
            >
              {loading ? t('action_saving') : t('action_sign_in')}
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </form>

          {/* Security Shield Indicator */}
          <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-center gap-1.5 text-slate-500 dark:text-slate-400 text-[10px]">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            <span>{t('login_security_badge')}</span>
          </div>

          {/* ONE-CLICK DEMO LOGINS MATRIX WITH CLEAR VISIBLE CREDENTIALS */}
          <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-black uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                <UserCheck className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                <span>{t('login_demo_heading')}</span>
              </span>
              <span className="text-[9px] font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950 px-2 py-0.5 rounded-full border border-indigo-200 dark:border-indigo-800">
                1-Click Direct
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              {demoAccounts.map((acc, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => quickLoginAs(acc.email, acc.pass)}
                  className="p-2.5 text-left rounded-2xl bg-slate-50 hover:bg-slate-100 dark:bg-slate-800/80 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-indigo-500 transition cursor-pointer shadow-xs group"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-extrabold text-[11px] text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                      {acc.role}
                    </span>
                    <span className="text-[9px] font-bold text-slate-400 group-hover:text-indigo-600">
                      Login →
                    </span>
                  </div>

                  <span className="text-[9px] text-slate-500 dark:text-slate-400 block leading-tight truncate mb-1">
                    {acc.sub}
                  </span>

                  <div className="pt-1 border-t border-slate-100 dark:border-slate-700/60 font-mono text-[9px] text-slate-600 dark:text-slate-300 space-y-0.5">
                    <div className="truncate">👤 {acc.email}</div>
                    <div className="text-slate-400">🔑 {acc.pass}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
