'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Home,
  Layers,
  Plus,
  PhoneCall,
  LayoutGrid,
} from 'lucide-react';
import { useTheme } from '@/components/ThemeProvider';
import { useLanguage } from '@/lib/i18n';

interface MobileBottomNavProps {
  userRole?: string;
  sidebarOpen?: boolean;
  onOpenMore?: () => void;
}

export default function MobileBottomNav({
  userRole = 'staff',
  sidebarOpen = false,
  onOpenMore,
}: MobileBottomNavProps) {
  const pathname = usePathname();
  const { branding } = useTheme();
  const { t } = useLanguage();
  const [settings, setSettings] = useState<any>(null);

  useEffect(() => {
    fetch('/api/settings')
      .then((r) => r.json())
      .then((d) => {
        if (d && d.settings) setSettings(d.settings);
      })
      .catch(() => {});
  }, []);

  // When the sidebar is open on mobile, hide the bottom bar so it never overlaps or clashes!
  if (sidebarOpen) {
    return null;
  }

  const isHomeActive = pathname === '/dashboard';
  const isOrdersActive = pathname === '/work-orders';
  const isNewOrderActive = pathname === '/work-orders/new';
  const isCallsActive = pathname === '/staff-tracker';

  const showOrders =
    (userRole === 'super_admin' || userRole === 'operations_manager' || userRole === 'staff') &&
    (!settings || settings.enableWorkOrders !== 0);

  const showCalls = !settings || settings.enableStaffTracker !== 0;

  return (
    <nav className="fixed bottom-3 inset-x-3 z-40 lg:hidden">
      <div className="ios-dock rounded-3xl px-2 py-1.5 flex items-center justify-between shadow-2xl border border-white/95 dark:border-white/10">
        {/* 1. Home */}
        <Link
          href="/dashboard"
          className={`flex flex-col items-center justify-center py-1.5 px-3 rounded-2xl transition-all cursor-pointer relative min-w-[54px] ${
            isHomeActive
              ? 'bg-indigo-50/90 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-400 font-extrabold border border-indigo-200/70 dark:border-indigo-800 shadow-xs'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Home className={`h-4 w-4 ${isHomeActive ? 'stroke-[2.5] text-indigo-600 dark:text-indigo-400' : 'stroke-[1.8]'}`} />
          <span className="text-[10px] mt-0.5 tracking-tight font-semibold">{t('dock_home')}</span>
          {isHomeActive && (
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 dark:bg-indigo-400 absolute -bottom-0.5" />
          )}
        </Link>

        {/* 2. Orders */}
        {showOrders && (
          <Link
            href="/work-orders"
            className={`flex flex-col items-center justify-center py-1.5 px-3 rounded-2xl transition-all cursor-pointer relative min-w-[54px] ${
              isOrdersActive
                ? 'bg-indigo-50/90 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-400 font-extrabold border border-indigo-200/70 dark:border-indigo-800 shadow-xs'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Layers className={`h-4 w-4 ${isOrdersActive ? 'stroke-[2.5] text-indigo-600 dark:text-indigo-400' : 'stroke-[1.8]'}`} />
            <span className="text-[10px] mt-0.5 tracking-tight font-semibold">{t('dock_orders')}</span>
            {isOrdersActive && (
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 dark:bg-indigo-400 absolute -bottom-0.5" />
            )}
          </Link>
        )}

        {/* 3. Center Elevated Floating FAB Button (+) */}
        {showOrders && (
          <Link
            href="/work-orders/new"
            className="flex flex-col items-center justify-center -translate-y-3.5 group cursor-pointer transition-transform active:scale-90"
            title="Intake New Govt Work Order"
          >
            <div
              className={`h-12 w-12 rounded-full flex items-center justify-center shadow-lg transition-all border-[3px] border-white dark:border-slate-800 ${
                isNewOrderActive
                  ? `bg-gradient-to-tr ${branding.paletteConfig.gradientClass} scale-105 shadow-md`
                  : `bg-gradient-to-tr ${branding.paletteConfig.gradientClass} opacity-95 hover:opacity-100 shadow-md`
              }`}
            >
              <Plus className="h-5 w-5 text-white stroke-[2.8]" />
            </div>
            <span className="text-[9px] font-bold text-slate-700 dark:text-slate-300 mt-0.5">{t('dock_new_wo')}</span>
          </Link>
        )}

        {/* 4. Calls (Staff Tracker) */}
        {showCalls && (
          <Link
            href="/staff-tracker"
            className={`flex flex-col items-center justify-center py-1.5 px-3 rounded-2xl transition-all cursor-pointer relative min-w-[54px] ${
              isCallsActive
                ? 'bg-indigo-50/90 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-400 font-extrabold border border-indigo-200/70 dark:border-indigo-800 shadow-xs'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <div className="relative">
              <PhoneCall className={`h-4 w-4 ${isCallsActive ? 'stroke-[2.5] text-indigo-600 dark:text-indigo-400' : 'stroke-[1.8]'}`} />
              <span className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-emerald-500 ring-1 ring-white dark:ring-slate-900" />
            </div>
            <span className="text-[10px] mt-0.5 tracking-tight font-semibold">{t('dock_calls')}</span>
            {isCallsActive && (
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 dark:bg-indigo-400 absolute -bottom-0.5" />
            )}
          </Link>
        )}

        {/* 5. More -> Seamlessly Opens the Sidebar! */}
        <button
          type="button"
          onClick={onOpenMore}
          className="flex flex-col items-center justify-center py-1.5 px-3 rounded-2xl transition-all cursor-pointer relative min-w-[54px] text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400"
        >
          <LayoutGrid className="h-4 w-4 stroke-[1.8]" />
          <span className="text-[10px] mt-0.5 tracking-tight font-semibold">{t('dock_more')}</span>
        </button>
      </div>
    </nav>
  );
}
