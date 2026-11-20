'use client';

import React from 'react';
import { LogOut, User, ShieldCheck, Newspaper, Menu } from 'lucide-react';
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

export const roleLabels: Record<string, { label: string; color: string }> = {
  super_admin: { label: 'सुपर एडमिन (मालिक)', color: 'bg-purple-100 text-purple-800 border-purple-200' },
  operations_manager: { label: 'मीडिया मैनेजर (ऑपरेशंस)', color: 'bg-blue-100 text-blue-800 border-blue-200' },
  staff: { label: 'फॉलो-अप एग्जीक्यूटिव (Staff)', color: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  accountant: { label: 'अकाउंटेंट (Accountant)', color: 'bg-amber-100 text-amber-800 border-amber-200' },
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

  const roleInfo = user?.role ? roleLabels[user.role] : { label: 'उपयोगकर्ता', color: 'bg-slate-100 text-slate-700' };

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-200 bg-white px-4 md:px-6 shadow-xs">
      <div className="flex items-center gap-3">
        {onToggleSidebar && (
          <button
            onClick={onToggleSidebar}
            className="lg:hidden rounded-lg p-2 text-slate-600 hover:bg-slate-100 focus:outline-none"
            aria-label="Toggle Navigation"
          >
            <Menu className="h-5 w-5" />
          </button>
        )}
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white font-bold shadow-xs">
            <Newspaper className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-base font-bold tracking-tight text-slate-900 leading-none">
              राष्ट्र मीडिया ERP
            </h1>
            <span className="text-[11px] font-medium text-slate-500">Government Ad Automation</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3 md:gap-4">
        {user && (
          <>
            <span className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${roleInfo.color}`}>
              <ShieldCheck className="h-3.5 w-3.5" />
              {roleInfo.label}
            </span>

            <div className="flex items-center gap-2 border-l border-slate-200 pl-3 md:pl-4">
              <div className="hidden md:block text-right">
                <div className="text-xs font-bold text-slate-800 leading-tight">{user.name}</div>
                <div className="text-[11px] text-slate-500 leading-tight">{user.email}</div>
              </div>

              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-700 font-bold border border-slate-300 text-xs">
                {user.name.charAt(0)}
              </div>

              <button
                onClick={handleLogout}
                className="flex items-center gap-1 ml-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-red-600 hover:bg-red-50 transition border border-transparent hover:border-red-200"
                title="सुरक्षित लॉगआउट करें"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">लॉगआउट</span>
              </button>
            </div>
          </>
        )}
      </div>
    </header>
  );
}
