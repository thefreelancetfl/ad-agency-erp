'use client';

import React from 'react';
import { LogOut, Newspaper, ShieldCheck, Menu, Search } from 'lucide-react';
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
  super_admin: { label: 'Super Admin', badgeClass: 'badge-3d-purple' },
  operations_manager: { label: 'Operations', badgeClass: 'badge-3d-blue' },
  staff: { label: 'Staff Executive', badgeClass: 'badge-3d-green' },
  accountant: { label: 'Accounts Lead', badgeClass: 'badge-3d-amber' },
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

  const roleInfo = user?.role ? roleLabels[user.role] : { label: 'User', badgeClass: 'bg-slate-200 text-slate-800' };

  return (
    <header className="sticky top-2 z-30 mx-2 md:mx-6 my-1.5 rounded-2xl neo-glass-card px-3 md:px-5 py-2.5 flex items-center justify-between border border-white/95">
      <div className="flex items-center gap-3 min-w-0">
        {onToggleSidebar && (
          <button
            onClick={onToggleSidebar}
            className="lg:hidden p-1.5 rounded-xl text-slate-600 hover:bg-slate-100 transition cursor-pointer"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
        )}

        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-tr from-slate-900 to-indigo-950 text-white font-bold text-xs shadow-xs">
            <Newspaper className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <span className="text-sm font-extrabold tracking-tight text-slate-900 truncate block">
              National Media ERP
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        {user && (
          <>
            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${roleInfo.badgeClass}`}>
              <ShieldCheck className="h-3 w-3" />
              <span>{roleInfo.label}</span>
            </span>

            <div className="flex items-center gap-2.5 pl-2.5 border-l border-slate-200/80">
              <div className="hidden md:flex items-center gap-2">
                <div className="h-7 w-7 rounded-full bg-gradient-to-tr from-indigo-600 to-pink-500 text-white flex items-center justify-center text-[11px] font-bold shadow-xs">
                  {user.name.charAt(0)}
                </div>
                <span className="text-xs font-bold text-slate-800 truncate max-w-[130px]">
                  {user.name}
                </span>
              </div>

              <button
                onClick={handleLogout}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold text-slate-600 hover:text-red-600 hover:bg-red-50/80 transition cursor-pointer"
                title="Log out"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Exit</span>
              </button>
            </div>
          </>
        )}
      </div>
    </header>
  );
}
