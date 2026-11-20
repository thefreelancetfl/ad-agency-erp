'use client';

import React from 'react';
import { LogOut, Newspaper, ShieldCheck, Sparkles, Menu } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface NavbarProps {
  user: {
    id: number;
    name: string;
    email: string;
    role: string;
  } | null;
  onToggleSidebar?: () => void;
}

export const roleLabels: Record<string, { label: string; badgeClass: string }> = {
  super_admin: { label: 'सुपर एडमिन (मालिक)', badgeClass: 'bg-purple-500/10 text-purple-700 border-purple-200/80 shadow-xs' },
  operations_manager: { label: 'मीडिया मैनेजर', badgeClass: 'bg-blue-500/10 text-blue-700 border-blue-200/80 shadow-xs' },
  staff: { label: 'फॉलो-अप Staff', badgeClass: 'bg-emerald-500/10 text-emerald-700 border-emerald-200/80 shadow-xs' },
  accountant: { label: 'अकाउंटेंट', badgeClass: 'bg-amber-500/10 text-amber-700 border-amber-200/80 shadow-xs' },
};

export default function Navbar({ user, onToggleSidebar }: NavbarProps) {
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/login');
      router.refresh();
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  const roleInfo = user?.role ? roleLabels[user.role] : { label: 'उपयोगकर्ता', badgeClass: 'bg-slate-100 text-slate-700' };

  return (
    <header className="sticky top-3 z-30 mx-3 md:mx-6 my-2 rounded-2xl apple-glass px-4 py-2.5 flex items-center justify-between border border-white/80 transition-all">
      <div className="flex items-center gap-3">
        {onToggleSidebar && (
          <button
            onClick={onToggleSidebar}
            className="lg:hidden rounded-xl p-1.5 text-slate-600 hover:bg-black/5 transition"
            aria-label="Toggle Menu"
          >
            <Menu className="h-5 w-5" />
          </button>
        )}

        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 text-white shadow-md shadow-blue-500/20">
            <Newspaper className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-extrabold tracking-tight text-slate-900 leading-tight">
                राष्ट्र मीडिया
              </span>
              <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-md bg-slate-900 text-white tracking-widest uppercase">
                ERP
              </span>
            </div>
            <p className="text-[11px] text-slate-500 font-medium hidden sm:block">
              Government Advertising Automation
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {user && (
          <>
            <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold border backdrop-blur-md ${roleInfo.badgeClass}`}>
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>{roleInfo.label}</span>
            </span>

            <div className="flex items-center gap-2 border-l border-slate-300/60 pl-3">
              <div className="hidden md:block text-right">
                <div className="text-xs font-bold text-slate-800 leading-none">{user.name}</div>
                <div className="text-[10px] text-slate-500 mt-0.5 leading-none">{user.email}</div>
              </div>

              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-tr from-slate-200 to-slate-100 text-slate-800 font-bold border border-white text-xs shadow-xs">
                {user.name.charAt(0)}
              </div>

              <button
                onClick={handleLogout}
                className="flex items-center gap-1 ml-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold text-red-600 hover:bg-red-500/10 transition"
                title="सुरक्षित लॉगआउट"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">लॉगआउट</span>
              </button>
            </div>
          </>
        )}
      </div>
    </header>
  );
}
