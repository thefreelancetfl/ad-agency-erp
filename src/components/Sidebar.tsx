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
      label: 'Dashboard',
      href: '/',
      icon: LayoutDashboard,
      roles: ['super_admin', 'operations_manager', 'staff', 'accountant'],
    },
    {
      label: 'Work Orders',
      href: '/work-orders',
      icon: FileText,
      roles: ['super_admin', 'operations_manager'],
    },
    {
      label: 'Media Master',
      href: '/media-master',
      icon: Building2,
      roles: ['super_admin', 'operations_manager'],
    },
    {
      label: 'Maker-Checker',
      href: '/maker-checker',
      icon: Send,
      roles: ['super_admin', 'operations_manager'],
    },
    {
      label: 'Staff Follow-up',
      href: '/staff-tracker',
      icon: PhoneCall,
      roles: ['super_admin', 'operations_manager', 'staff', 'accountant'],
    },
    {
      label: 'Billing & Proof',
      href: '/billing',
      icon: Receipt,
      roles: ['super_admin', 'accountant'],
    },
    {
      label: 'Secure Ledger',
      href: '/confidential',
      icon: Lock,
      roles: ['super_admin'],
      highlight: true,
    },
    {
      label: 'Settings',
      href: '/settings',
      icon: Settings,
      roles: ['super_admin'],
    },
  ];

  const visibleItems = navItems.filter((it) => it.roles.includes(userRole));

  return (
    <>
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-900/30 backdrop-blur-xs lg:hidden transition-opacity"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 transform apple-glass transition-transform duration-200 ease-out lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } flex flex-col justify-between m-0 lg:my-2 lg:ml-4 lg:rounded-3xl border border-white/90 shadow-lg shadow-slate-900/5`}
      >
        <div className="flex flex-col flex-1 overflow-y-auto px-3.5 py-4">
          <div className="mb-4 px-2 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-xl bg-slate-900 text-white text-xs font-bold">
                
              </div>
              <span className="text-sm font-bold text-slate-900">
                Workspace
              </span>
            </div>

            {onClose && (
              <button
                onClick={onClose}
                className="lg:hidden p-1 rounded-lg text-slate-500 hover:bg-black/5"
              >
                <X className="h-5 w-5" />
              </button>
            )}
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
                  className={`flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-slate-900 text-white font-semibold shadow-xs'
                      : item.highlight
                      ? 'bg-amber-500/10 text-amber-900 hover:bg-amber-500/20'
                      : 'text-slate-600 hover:bg-slate-200/50 hover:text-slate-900'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isActive ? 'text-white' : item.highlight ? 'text-amber-600' : 'text-slate-500'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                  {item.highlight && (
                    <span className="ml-auto inline-flex items-center rounded-full bg-amber-600 text-white px-1.5 py-0.2 text-[9px] font-bold">
                      AES
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>
      </aside>
    </>
  );
}
