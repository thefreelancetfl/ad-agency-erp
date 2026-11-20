'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Newspaper, Lock, Mail, ShieldCheck, ArrowRight, AlertCircle, CheckCircle, Sparkles } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('admin@rashtramedia.in');
  const [password, setPassword] = useState('Admin@123');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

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
        body: JSON.stringify({ email: targetEmail, password: targetPass }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'लॉगइन विफल रहा');
      }

      setSuccess('लॉगइन सफल! डैशबोर्ड पर भेजा जा रहा है...');
      setTimeout(() => {
        router.push('/');
        router.refresh();
      }, 500);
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

  return (
    <div className="min-h-screen flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden bg-[#0f172a]">
      {/* Background ambient lighting */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 h-96 w-96 rounded-full bg-blue-600/20 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 h-80 w-80 rounded-full bg-purple-600/15 blur-[100px] pointer-events-none" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center relative z-10">
        <div className="inline-flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-tr from-blue-600 to-indigo-500 text-white shadow-2xl shadow-blue-500/30 mb-4 border border-white/20">
          <Newspaper className="h-8 w-8" />
        </div>
        <h2 className="text-3xl font-black tracking-tight text-white">
          राष्ट्र मीडिया ERP
        </h2>
        <p className="mt-1.5 text-xs text-slate-400">
          सरकारी विज्ञापन एजेंसी ऑटोमेशन और RO प्रबंधन पोर्टल (Single-Tenant)
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="apple-glass rounded-3xl py-8 px-6 sm:px-8 shadow-2xl border border-white/20 bg-white/80">
          <form className="space-y-4" onSubmit={handleLogin}>
            {error && (
              <div className="rounded-2xl bg-red-500/10 p-3 text-xs font-semibold text-red-700 flex items-center gap-2 border border-red-200">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="rounded-2xl bg-emerald-500/10 p-3 text-xs font-semibold text-emerald-700 flex items-center gap-2 border border-emerald-200">
                <CheckCircle className="h-4 w-4 shrink-0" />
                <span>{success}</span>
              </div>
            )}

            <div>
              <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                ईमेल आईडी (Official Email)
              </label>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                  <Mail className="h-4 w-4" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@rashtramedia.in"
                  className="block w-full rounded-2xl border border-slate-200 pl-10 pr-3 py-2.5 text-xs md:text-sm text-slate-900 bg-white/70 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                पासवर्ड (Password)
              </label>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="block w-full rounded-2xl border border-slate-200 pl-10 pr-3 py-2.5 text-xs md:text-sm text-slate-900 bg-white/70 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-xs md:text-sm shadow-lg shadow-blue-500/25 disabled:opacity-50 transition cursor-pointer apple-card-hover"
            >
              {loading ? 'लॉगइन हो रहा है...' : 'सुरक्षित लॉगइन करें'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {/* Quick Demo Role Switcher (Apple Cupertino Style) */}
          <div className="mt-6 border-t border-slate-200/60 pt-5">
            <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-slate-500 mb-3">
              <ShieldCheck className="h-4 w-4 text-blue-600" />
              1-क्लिक टेस्ट लॉगइन (चारों रोल्स का डेमो):
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => quickLoginAs('admin@rashtramedia.in', 'Admin@123')}
                className="p-2.5 text-left rounded-2xl bg-purple-50/80 hover:bg-purple-100 border border-purple-200/80 text-purple-900 transition apple-card-hover"
              >
                <div className="font-bold">1. सुपर एडमिन</div>
                <div className="text-[10px] text-purple-700">पूर्ण एक्सेस व गोपनीय मॉड्यूल</div>
              </button>

              <button
                type="button"
                onClick={() => quickLoginAs('manager@rashtramedia.in', 'Manager@123')}
                className="p-2.5 text-left rounded-2xl bg-blue-50/80 hover:bg-blue-100 border border-blue-200/80 text-blue-900 transition apple-card-hover"
              >
                <div className="font-bold">2. मीडिया मैनेजर</div>
                <div className="text-[10px] text-blue-700">RO व मेकर-चेकर डिस्पैच</div>
              </button>

              <button
                type="button"
                onClick={() => quickLoginAs('staff@rashtramedia.in', 'Staff@123')}
                className="p-2.5 text-left rounded-2xl bg-emerald-50/80 hover:bg-emerald-100 border border-emerald-200/80 text-emerald-900 transition apple-card-hover"
              >
                <div className="font-bold">3. फॉलो-अप Staff</div>
                <div className="text-[10px] text-emerald-700">कॉलिंग व कटिंग ट्रैकर</div>
              </button>

              <button
                type="button"
                onClick={() => quickLoginAs('accounts@rashtramedia.in', 'Accounts@123')}
                className="p-2.5 text-left rounded-2xl bg-amber-50/80 hover:bg-amber-100 border border-amber-200/80 text-amber-900 transition apple-card-hover"
              >
                <div className="font-bold">4. अकाउंटेंट</div>
                <div className="text-[10px] text-amber-700">सरकारी बिल व GST लेजर</div>
              </button>
            </div>
          </div>
        </div>

        <div className="text-center mt-5 text-[11px] text-slate-400">
          Port: 7001 • Single-Tenant Architecture • Cloudflare D1 / R2 Ready
        </div>
      </div>
    </div>
  );
}
