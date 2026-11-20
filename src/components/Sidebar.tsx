'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  FileText,
  Building2,
  Send,
  PhoneCall,
  Receipt,
  Lock,
  Settings,
  X,
  Sparkles,
} from 'lucide-react';

interface SidebarProps {
  userRole?: string;
  isOpen?: boolean;
  onClose?: () => void;
}

export default function Sidebar({ userRole = 'super_admin', isOpen = false, onClose }: SidebarProps) {
  const pathname = usePathname();

  const navItems = [
    {
      label: 'डैशबोर्ड (Overview)',
      href: '/',
      icon: LayoutDashboard,
      roles: ['super_admin', 'operations_manager', 'staff', 'accountant'],
    },
    {
      label: 'सरकारी वर्क ऑर्डर',
      href: '/work-orders',
      icon: FileText,
      roles: ['super_admin', 'operations_manager'],
    },
    {
      label: 'अखबार मास्टर डायरेक्टरी',
      href: '/media-master',
      icon: Building2,
      roles: ['super_admin', 'operations_manager'],
    },
    {
      label: 'मेकर-चेकर (ईमेल डिस्पैच)',
      href: '/maker-checker',
      icon: Send,
      roles: ['super_admin', 'operations_manager'],
    },
    {
      label: 'स्टाफ ट्रैकर (कॉल व कटिंग)',
      href: '/staff-tracker',
      icon: PhoneCall,
      roles: ['super_admin', 'operations_manager', 'staff', 'accountant'],
    },
    {
      label: 'सरकारी बिलिंग व लेजर',
      href: '/billing',
      icon: Receipt,
      roles: ['super_admin', 'accountant'],
    },
    {
      label: 'गोपनीय खर्च व नेट प्रॉफिट',
      href: '/confidential',
      icon: Lock,
      roles: ['super_admin'],
      highlight: true,
    },
    {
      label: 'एजेंसी व ईमेल सेटिंग्स',
      href: '/settings',
      icon: Settings,
      roles: ['super_admin'],
    },
  ];

  const visibleItems = navItems.filter((it) => it.roles.includes(userRole));

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-900/30 backdrop-blur-md lg:hidden transition-opacity"
        />
      )}

      {/* Sidebar Panel */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 transform apple-glass transition-transform duration-300 ease-out lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } flex flex-col justify-between m-0 lg:my-3 lg:ml-4 lg:rounded-3xl border border-white/80 shadow-xl shadow-slate-900/5`}
      >
        <div className="flex flex-col flex-1 overflow-y-auto px-4 py-5">
          <div className="mb-6 px-2 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-900 text-white text-xs font-bold shadow-xs">
                
              </div>
              <div>
                <div className="text-sm font-extrabold text-slate-900 leading-tight">
                  अधिसूचना पोर्टल
                </div>
                <div className="text-[10px] text-slate-500 font-medium leading-none">
                  Single-Tenant SaaS
                </div>
              </div>
            </div>

            {onClose && (
              <button
                onClick={onClose}
                className="lg:hidden p-1.5 rounded-xl text-slate-500 hover:bg-black/5"
              >
                <X className="h-5 w-5" />
              </button>
            )}
          </div>

          <div className="mb-2 px-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
            Navigation Menu
          </div>

          <nav className="space-y-1">
            {visibleItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onClose}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs md:text-sm font-semibold transition-all ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-500/25'
                      : item.highlight
                      ? 'bg-amber-500/10 text-amber-900 hover:bg-amber-500/20 border border-amber-300/40'
                      : 'text-slate-600 hover:bg-slate-200/60 hover:text-slate-900'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isActive ? 'text-white stroke-[2.5]' : item.highlight ? 'text-amber-600' : 'text-slate-500'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                  {item.highlight && (
                    <span className="ml-auto inline-flex items-center rounded-full bg-amber-600 text-white px-2 py-0.5 text-[9px] font-extrabold tracking-wider uppercase">
                      Secret
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Card */}
        <div className="p-4 border-t border-slate-200/60">
          <div className="rounded-2xl bg-gradient-to-br from-blue-50/80 to-indigo-50/80 border border-blue-200/50 p-3 text-xs flex items-start gap-2.5 shadow-xs">
            <Sparkles className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-slate-900">Cupertino Glass UI</p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Next.js 16 • React 19 • PWA
              </p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
