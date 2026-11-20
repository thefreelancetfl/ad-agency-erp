'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Newspaper, Lock, Mail, ShieldCheck, ArrowRight, AlertCircle, CheckCircle } from 'lucide-react';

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
    <div className="min-h-screen bg-slate-900 flex flex-col justify-center py-12 sm:px-6 lg:px-8 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-900 via-slate-900 to-slate-950">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-xl shadow-blue-500/20 mb-4">
          <Newspaper className="h-9 w-9" />
        </div>
        <h2 className="text-3xl font-extrabold tracking-tight text-white">
          राष्ट्र मीडिया ERP
        </h2>
        <p className="mt-2 text-sm text-slate-400">
          सरकारी विज्ञापन एजेंसी ऑटोमेशन और RO प्रबंधन पोर्टल
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4 sm:px-0">
        <div className="bg-white py-8 px-6 shadow-2xl rounded-2xl sm:px-10 border border-slate-100">
          <form className="space-y-5" onSubmit={handleLogin}>
            {error && (
              <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700 flex items-center gap-2 border border-red-200">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700 flex items-center gap-2 border border-emerald-200">
                <CheckCircle className="h-4 w-4 shrink-0" />
                <span>{success}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                ईमेल आईडी (Official Email)
              </label>
              <div className="relative rounded-lg shadow-xs">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                  <Mail className="h-4 w-4" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@rashtramedia.in"
                  className="block w-full rounded-lg border border-slate-300 pl-10 pr-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                पासवर्ड (Password)
              </label>
              <div className="relative rounded-lg shadow-xs">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="block w-full rounded-lg border border-slate-300 pl-10 pr-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm transition shadow-md shadow-blue-500/25 disabled:opacity-50 cursor-pointer"
            >
              {loading ? 'लॉगइन हो रहा है...' : 'सुरक्षित लॉगइन करें'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {/* Quick Demo Role Switcher */}
          <div className="mt-8 border-t border-slate-200 pt-6">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
              <ShieldCheck className="h-3.5 w-3.5 text-blue-600" />
              1-क्लिक टेस्ट लॉगइन (चारों रोल्स का डेमो):
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => quickLoginAs('admin@rashtramedia.in', 'Admin@123')}
                className="p-2 text-left rounded-lg bg-purple-50 hover:bg-purple-100 border border-purple-200 text-purple-900 transition"
              >
                <div className="font-bold">1. सुपर एडमिन</div>
                <div className="text-[10px] text-purple-700">पूर्ण एक्सेस व गोपनीय मॉड्यूल</div>
              </button>

              <button
                type="button"
                onClick={() => quickLoginAs('manager@rashtramedia.in', 'Manager@123')}
                className="p-2 text-left rounded-lg bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-900 transition"
              >
                <div className="font-bold">2. मीडिया मैनेजर</div>
                <div className="text-[10px] text-blue-700">RO व मेकर-चेकर डिस्पैच</div>
              </button>

              <button
                type="button"
                onClick={() => quickLoginAs('staff@rashtramedia.in', 'Staff@123')}
                className="p-2 text-left rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-900 transition"
              >
                <div className="font-bold">3. फॉलो-अप Staff</div>
                <div className="text-[10px] text-emerald-700">कॉलिंग व कटिंग ट्रैकर</div>
              </button>

              <button
                type="button"
                onClick={() => quickLoginAs('accounts@rashtramedia.in', 'Accounts@123')}
                className="p-2 text-left rounded-lg bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 transition"
              >
                <div className="font-bold">4. अकाउंटेंट</div>
                <div className="text-[10px] text-amber-700">सरकारी बिल व GST लेजर</div>
              </button>
            </div>
          </div>
        </div>

        <div className="text-center mt-6 text-xs text-slate-500">
          Single-Tenant Architecture • Cloudflare D1 / PostgreSQL • R2 Storage
        </div>
      </div>
    </div>
  );
}
