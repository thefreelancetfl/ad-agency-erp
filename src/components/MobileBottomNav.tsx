'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  FileText,
  PhoneCall,
  Receipt,
  Menu,
  X,
  Building2,
  Send,
  Lock,
  Settings,
  LogOut,
  ChevronRight,
  ShieldCheck,
} from 'lucide-react';

interface MobileBottomNavProps {
  userRole?: string;
  onOpenMore?: () => void;
}

export default function MobileBottomNav({ userRole = 'super_admin' }: MobileBottomNavProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const tabs = [
    {
      label: 'Home',
      href: '/',
      icon: LayoutDashboard,
      roles: ['super_admin', 'operations_manager', 'staff', 'accountant'],
    },
    {
      label: 'Orders',
      href: '/work-orders',
      icon: FileText,
      roles: ['super_admin', 'operations_manager'],
    },
    {
      label: 'Calls',
      href: '/staff-tracker',
      icon: PhoneCall,
      roles: ['super_admin', 'operations_manager', 'staff', 'accountant'],
    },
    {
      label: 'Billing',
      href: '/billing',
      icon: Receipt,
      roles: ['super_admin', 'accountant'],
    },
  ];

  const secondaryLinks = [
    {
      label: 'Media Master',
      subtext: 'DAVP Rate Directory & CSV Import',
      href: '/media-master',
      icon: Building2,
      roles: ['super_admin', 'operations_manager'],
    },
    {
      label: 'Maker-Checker Gate',
      subtext: 'Pre-Dispatch RO Verification',
      href: '/maker-checker',
      icon: Send,
      roles: ['super_admin', 'operations_manager'],
    },
    {
      label: 'Encrypted Ledger (AES-256)',
      subtext: 'Liaison Expenses & True Profit',
      href: '/confidential',
      icon: Lock,
      roles: ['super_admin'],
      highlight: true,
    },
    {
      label: 'Agency Settings',
      subtext: 'Letterhead, Bank RTGS & Logo',
      href: '/settings',
      icon: Settings,
      roles: ['super_admin'],
    },
  ];

  const visibleTabs = tabs.filter((t) => t.roles.includes(userRole));
  const visibleSecondary = secondaryLinks.filter((t) => t.roles.includes(userRole));

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/login');
      router.refresh();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <>
      {/* Slide-Up Mobile "More" Drawer (ref_8, ref_4) */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative z-50 bg-white/95 backdrop-blur-2xl rounded-t-3xl border-t border-white/80 p-5 shadow-2xl space-y-4 max-h-[80vh] overflow-y-auto animate-in slide-in-from-bottom duration-250">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <span className="macos-dot macos-dot-red" />
                <span className="macos-dot macos-dot-yellow" />
                <span className="macos-dot macos-dot-green" />
                <span className="font-extrabold text-xs text-slate-900 ml-2">Agency Menu</span>
              </div>
              <button
                onClick={() => setDrawerOpen(false)}
                className="p-1 rounded-full bg-slate-100 text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-1.5">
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
                        ? 'bg-slate-900 text-white shadow-md'
                        : item.highlight
                        ? 'bg-amber-50/80 border border-amber-200 text-amber-950'
                        : 'bg-slate-50/70 hover:bg-slate-100 text-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`p-2 rounded-xl shrink-0 ${
                        isActive ? 'bg-white/20 text-white' : item.highlight ? 'bg-amber-100 text-amber-700' : 'bg-white text-slate-600 shadow-2xs'
                      }`}>
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <span className="font-bold text-xs block leading-tight truncate">{item.label}</span>
                        <span className={`text-[10px] block truncate leading-tight mt-0.5 ${isActive ? 'text-slate-300' : 'text-slate-400'}`}>
                          {item.subtext}
                        </span>
                      </div>
                    </div>
                    <ChevronRight className={`h-4 w-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  </Link>
                );
              })}
            </div>

            <div className="pt-2 border-t border-slate-100">
              <button
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-red-50 text-red-600 hover:bg-red-100 font-bold text-xs transition cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign Out of ERP</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Detached iOS Dock (ref_8 Style 11) */}
      <nav className="fixed bottom-3 inset-x-3 z-40 lg:hidden">
        <div className="ios-dock rounded-2xl p-1.5 flex items-center justify-around">
          {visibleTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = pathname === tab.href || (tab.href !== '/' && pathname.startsWith(tab.href));

            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={`flex flex-col items-center justify-center py-1.5 px-3 rounded-xl transition-all cursor-pointer ${
                  isActive
                    ? 'text-white font-extrabold bg-gradient-to-tr from-slate-900 to-indigo-950 shadow-md shadow-indigo-950/20'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <Icon className={`h-4 w-4 ${isActive ? 'stroke-[2.5]' : 'stroke-[1.8]'}`} />
                <span className="text-[10px] mt-0.5 tracking-tight">
                  {tab.label}
                </span>
              </Link>
            );
          })}

          <button
            onClick={() => setDrawerOpen(true)}
            className={`flex flex-col items-center justify-center py-1.5 px-3 rounded-xl transition-all cursor-pointer ${
              drawerOpen
                ? 'text-white font-extrabold bg-slate-900 shadow-md'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <Menu className="h-4 w-4 stroke-[1.8]" />
            <span className="text-[10px] mt-0.5 tracking-tight font-medium">
              More
            </span>
          </button>
        </div>
      </nav>
    </>
  );
}
