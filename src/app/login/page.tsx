'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Newspaper, Lock, Mail, ArrowRight, AlertCircle, CheckCircle } from 'lucide-react';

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
        throw new Error(data.error || 'Authentication failed');
      }

      setSuccess('Signed in successfully');
      setTimeout(() => {
        router.push('/');
        router.refresh();
      }, 400);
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
    <div className="min-h-screen flex flex-col justify-center py-8 px-4 sm:px-6 relative overflow-x-hidden bg-slate-900">
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 h-80 w-80 rounded-full bg-blue-600/15 blur-[100px] pointer-events-none" />

      <div className="sm:mx-auto sm:w-full sm:max-w-sm text-center relative z-10">
        <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-slate-900 shadow-xl mb-3">
          <Newspaper className="h-6 w-6" />
        </div>
        <h2 className="text-xl font-bold tracking-tight text-white">
          AdAgency ERP
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">Media Operations & Release Orders</p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-sm relative z-10">
        <div className="apple-glass rounded-3xl p-6 sm:p-7 shadow-2xl border border-white/20 bg-white/90">
          <form className="space-y-3.5" onSubmit={handleLogin}>
            {error && (
              <div className="rounded-xl bg-red-50 p-2.5 text-xs font-medium text-red-600 flex items-center gap-1.5 border border-red-200">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="rounded-xl bg-emerald-50 p-2.5 text-xs font-medium text-emerald-700 flex items-center gap-1.5 border border-emerald-200">
                <CheckCircle className="h-3.5 w-3.5 shrink-0" />
                <span>{success}</span>
              </div>
            )}

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full rounded-xl border border-slate-200 pl-9 pr-3 py-2 text-xs text-slate-900 bg-white focus:outline-none focus:ring-1 focus:ring-slate-900"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full rounded-xl border border-slate-200 pl-9 pr-3 py-2 text-xs text-slate-900 bg-white focus:outline-none focus:ring-1 focus:ring-slate-900"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs shadow-sm transition disabled:opacity-50 cursor-pointer"
            >
              {loading ? 'Authenticating...' : 'Sign In'}
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </form>

          {/* Quick 1-Click Role Switcher */}
          <div className="mt-5 border-t border-slate-200 pt-4">
            <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
              Demo Quick Login
            </span>
            <div className="grid grid-cols-2 gap-1.5 text-xs">
              <button
                type="button"
                onClick={() => quickLoginAs('admin@rashtramedia.in', 'Admin@123')}
                className="p-2 text-left rounded-xl bg-purple-50 hover:bg-purple-100 border border-purple-200 text-purple-900 transition"
              >
                <div className="font-bold text-[11px]">Super Admin</div>
                <div className="text-[9px] text-purple-600">Full Access</div>
              </button>

              <button
                type="button"
                onClick={() => quickLoginAs('manager@rashtramedia.in', 'Manager@123')}
                className="p-2 text-left rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-900 transition"
              >
                <div className="font-bold text-[11px]">Manager</div>
                <div className="text-[9px] text-blue-600">RO Dispatch</div>
              </button>

              <button
                type="button"
                onClick={() => quickLoginAs('staff@rashtramedia.in', 'Staff@123')}
                className="p-2 text-left rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-900 transition"
              >
                <div className="font-bold text-[11px]">Staff</div>
                <div className="text-[9px] text-emerald-600">Call Tracker</div>
              </button>

              <button
                type="button"
                onClick={() => quickLoginAs('accounts@rashtramedia.in', 'Accounts@123')}
                className="p-2 text-left rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 transition"
              >
                <div className="font-bold text-[11px]">Accountant</div>
                <div className="text-[9px] text-amber-600">Invoicing</div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
