'use client';

import React from 'react';
import Link from 'next/navigation';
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
  Sparkles,
} from 'lucide-react';

interface SidebarProps {
  userRole?: string;
  isOpen?: boolean;
  onClose?: () => void;
}

export default function Sidebar({ userRole = 'super_admin', isOpen = true, onClose }: SidebarProps) {
  const pathname = usePathname();

  // Navigation Links based on RBAC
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
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 transform bg-slate-900 text-slate-200 transition-transform duration-200 ease-in-out lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } flex flex-col justify-between`}
      >
        <div className="flex flex-col flex-1 overflow-y-auto px-4 py-5">
          <div className="mb-6 px-2 flex items-center justify-between">
            <div className="flex items-center gap-2 text-white font-bold tracking-tight text-lg">
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-blue-500 text-white text-xs">
                ERP
              </span>
              <span>अधिसूचना पोर्टल</span>
            </div>
          </div>

          <div className="mb-2 px-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            मुख्य मेन्यू (Navigation)
          </div>

          <nav className="space-y-1">
            {visibleItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));

              return (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={onClose}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-blue-600 text-white font-semibold shadow-xs'
                      : item.highlight
                      ? 'text-amber-300 hover:bg-slate-800/80 hover:text-amber-200'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-white' : item.highlight ? 'text-amber-400' : 'text-slate-400'}`} />
                  <span className="truncate">{item.label}</span>
                  {item.highlight && (
                    <span className="ml-auto inline-flex items-center rounded-full bg-amber-400/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-300">
                      गोपनीय
                    </span>
                  )}
                </a>
              );
            })}
          </nav>
        </div>

        {/* Bottom Banner */}
        <div className="p-4 border-t border-slate-800">
          <div className="rounded-lg bg-slate-800/60 p-3 text-xs text-slate-400 flex items-start gap-2.5">
            <Sparkles className="h-4 w-4 text-blue-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-slate-200">Single-Tenant SaaS</p>
              <p className="text-[11px] text-slate-400">Cloudflare D1/R2 एवं VPS Docker तैयार</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
