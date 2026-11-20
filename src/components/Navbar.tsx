'use client';

import React from 'react';
import { LogOut, Newspaper, ShieldCheck, Menu } from 'lucide-react';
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

export const roleLabels: Record<string, { label: string; badge: string }> = {
  super_admin: { label: 'Admin', badge: 'bg-purple-50 text-purple-700 border-purple-200' },
  operations_manager: { label: 'Operations', badge: 'bg-blue-50 text-blue-700 border-blue-200' },
  staff: { label: 'Staff', badge: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  accountant: { label: 'Finance', badge: 'bg-amber-50 text-amber-700 border-amber-200' },
};

export default function Navbar({ user, onToggleSidebar }: NavbarProps) {
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/login');
      router.refresh();
    } catch (err) {
      console.error(err);
    }
  };

  const roleInfo = user?.role ? roleLabels[user.role] : { label: 'User', badge: 'bg-slate-100 text-slate-700' };

  return (
    <header className="sticky top-2 z-30 mx-2 md:mx-6 my-1 rounded-2xl apple-glass px-3 md:px-5 py-2.5 flex items-center justify-between border border-white/90">
      <div className="flex items-center gap-2.5 min-w-0">
        {onToggleSidebar && (
          <button
            onClick={onToggleSidebar}
            className="lg:hidden p-1.5 rounded-xl text-slate-600 hover:bg-slate-100 transition"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
        )}

        <div className="flex items-center gap-2 min-w-0">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white font-bold text-xs shadow-xs">
            <Newspaper className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <span className="text-sm font-bold tracking-tight text-slate-900 truncate block">
              Rashtra ERP
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {user && (
          <>
            <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${roleInfo.badge}`}>
              <ShieldCheck className="h-3 w-3" />
              <span>{roleInfo.label}</span>
            </span>

            <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
              <span className="hidden md:block text-xs font-medium text-slate-700 truncate max-w-[140px]">
                {user.name}
              </span>

              <button
                onClick={handleLogout}
                className="flex items-center gap-1 p-1.5 md:px-2.5 md:py-1 rounded-xl text-xs font-medium text-slate-600 hover:text-red-600 hover:bg-red-50 transition"
                title="Log out"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden md:inline">Exit</span>
              </button>
            </div>
          </>
        )}
      </div>
    </header>
  );
}
