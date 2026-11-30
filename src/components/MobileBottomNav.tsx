'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Home,
  Layers,
  Plus,
  PhoneCall,
  LayoutGrid,
  Receipt,
  Building2,
  Send,
  Lock,
  Settings,
  LogOut,
  ChevronRight,
  X,
  FileDown,
  Users,
  Calendar,
  DollarSign,
  Camera,
} from 'lucide-react';
import { useTheme } from '@/components/ThemeProvider';
import { useLanguage } from '@/lib/i18n';

interface MobileBottomNavProps {
  userRole?: string;
  onOpenMore?: () => void;
}

export default function MobileBottomNav({ userRole = 'super_admin' }: MobileBottomNavProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { branding } = useTheme();
  const { t } = useLanguage();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [settings, setSettings] = useState<any>(null);

  useEffect(() => {
    fetch('/api/settings')
      .then((r) => r.json())
      .then((d) => {
        if (d && d.settings) setSettings(d.settings);
      })
      .catch(() => {});
  }, []);

  const secondaryLinks = [
    {
      label: 'Government Billing',
      subtext: 'Inward Diary, 5% GST & Proofs',
      href: '/billing',
      icon: Receipt,
      roles: ['super_admin', 'accountant'],
      moduleKey: 'enableBillingModule',
    },
    {
      label: 'Media Master',
      subtext: 'DAVP Rate Directory & CSV Import',
      href: '/media-master',
      icon: Building2,
      roles: ['super_admin', 'operations_manager'],
      moduleKey: 'enableMediaMaster',
    },
    {
      label: 'Maker-Checker Gate',
      subtext: 'Pre-Dispatch RO Verification',
      href: '/maker-checker',
      icon: Send,
      roles: ['super_admin', 'operations_manager'],
      moduleKey: 'enableMakerChecker',
    },
    {
      label: 'Team Directory & Roles',
      subtext: 'Super Admin, MD, Managers & Staff',
      href: '/users',
      icon: Users,
      roles: ['super_admin', 'operations_manager'],
      moduleKey: 'enableUserManagement',
    },
    {
      label: 'Biometric Attendance',
      subtext: 'GPS Geofence & Live Selfie Radar',
      href: '/attendance',
      icon: Camera,
      roles: ['super_admin', 'operations_manager', 'staff', 'accountant'],
      moduleKey: 'enableAttendance',
    },
    {
      label: 'Leave Applications',
      subtext: 'Employee Leave Quotas & Approvals',
      href: '/leaves',
      icon: Calendar,
      roles: ['super_admin', 'operations_manager', 'staff', 'accountant'],
      moduleKey: 'enableLeaves',
    },
    {
      label: 'Employee Payroll & Salaries',
      subtext: 'Monthly Register, Payslip PDF & RTGS',
      href: '/payroll',
      icon: DollarSign,
      roles: ['super_admin', 'accountant'],
      moduleKey: 'enableHrPayroll',
    },
    {
      label: 'Encrypted Ledger (AES-256)',
      subtext: 'Confidential Expenses & True Profit',
      href: '/confidential',
      icon: Lock,
      roles: ['super_admin'],
      highlight: true,
      moduleKey: 'enableConfidentialExpenses',
    },
    {
      label: 'Agency Settings',
      subtext: 'Letterhead, Bank RTGS & Modules',
      href: '/settings',
      icon: Settings,
      roles: ['super_admin'],
    },
  ];

  const visibleSecondary = secondaryLinks.filter((t) => {
    if (!t.roles.includes(userRole)) return false;
    if (t.moduleKey && settings && settings[t.moduleKey] === 0) return false;
    return true;
  });

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/login');
      router.refresh();
    } catch (err) {
      console.error(err);
    }
  };

  const isHomeActive = pathname === '/';
  const isOrdersActive = pathname === '/work-orders' || (pathname.startsWith('/work-orders') && pathname !== '/work-orders/new');
  const isCallsActive = pathname === '/staff-tracker';
  const isNewOrderActive = pathname === '/work-orders/new';

  const showOrders = !settings || settings.enableWorkOrders !== 0;
  const showCalls = !settings || settings.enableStaffTracker !== 0;

  return (
    <>
      {/* Slide-Up Mobile "More" Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-md transition-opacity"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative z-50 bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl rounded-t-[2.2rem] border-t border-white/90 dark:border-white/10 p-5 shadow-2xl space-y-4 max-h-[82vh] overflow-y-auto animate-in slide-in-from-bottom duration-250">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <span className="macos-dot macos-dot-red" />
                <span className="macos-dot macos-dot-yellow" />
                <span className="macos-dot macos-dot-green" />
                <span className="font-extrabold text-xs text-slate-900 dark:text-white ml-2">All Applications & Settings</span>
              </div>
              <button
                onClick={() => setDrawerOpen(false)}
                className="p-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-2">
              {visibleSecondary.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setDrawerOpen(false)}
                    className={`flex items-center justify-between p-3 rounded-2xl transition-all ${
                      isActive
                        ? 'bg-slate-900 dark:bg-indigo-600 text-white shadow-md'
                        : item.highlight
                        ? 'bg-amber-50/90 dark:bg-amber-950/40 border border-amber-200/90 dark:border-amber-800 text-amber-950 dark:text-amber-300'
                        : 'bg-slate-50/80 dark:bg-slate-800/70 hover:bg-slate-100/90 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-100 dark:border-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`p-2.5 rounded-xl shrink-0 ${
                        isActive 
                          ? 'bg-white/20 text-white' 
                          : item.highlight 
                          ? 'bg-amber-100 dark:bg-amber-900/60 text-amber-700 dark:text-amber-300 shadow-xs' 
                          : 'bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 shadow-2xs border border-slate-100 dark:border-slate-700'
                      }`}>
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <span className="font-bold text-xs block leading-tight truncate">{item.label}</span>
                        <span className={`text-[10px] block truncate leading-tight mt-0.5 ${isActive ? 'text-slate-300' : 'text-slate-400 dark:text-slate-500'}`}>
                          {item.subtext}
                        </span>
                      </div>
                    </div>
                    <ChevronRight className={`h-4 w-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  </Link>
                );
              })}
            </div>

            <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/40 font-bold text-xs transition cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign Out of ERP</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Detached iOS Dock */}
      <nav className="fixed bottom-3 inset-x-3 z-40 lg:hidden">
        <div className="ios-dock rounded-3xl px-2 py-1.5 flex items-center justify-between shadow-2xl border border-white/95 dark:border-white/10">
          {/* 1. Home */}
          <Link
            href="/"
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
              className={`flex flex-col items-center justify-center -translate-y-3.5 group cursor-pointer transition-transform active:scale-90`}
              title="Intake New Govt Work Order"
            >
              <div className={`h-12 w-12 rounded-full flex items-center justify-center shadow-lg transition-all border-[3px] border-white dark:border-slate-800 ${
                isNewOrderActive
                  ? `bg-gradient-to-tr ${branding.paletteConfig.gradientClass} scale-105 shadow-md`
                  : `bg-gradient-to-tr ${branding.paletteConfig.gradientClass} opacity-95 hover:opacity-100 shadow-md`
              }`}>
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

          {/* 5. More (All Applications) */}
          <button
            onClick={() => setDrawerOpen(true)}
            className={`flex flex-col items-center justify-center py-1.5 px-3 rounded-2xl transition-all cursor-pointer relative min-w-[54px] ${
              drawerOpen
                ? 'bg-slate-900 dark:bg-indigo-600 text-white font-extrabold shadow-md'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <LayoutGrid className={`h-4 w-4 ${drawerOpen ? 'stroke-[2.5] text-white' : 'stroke-[1.8]'}`} />
            <span className="text-[10px] mt-0.5 tracking-tight font-semibold">{t('dock_more')}</span>
          </button>
        </div>
      </nav>
    </>
  );
}
