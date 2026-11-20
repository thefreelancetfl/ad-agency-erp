'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  FileDown,
  Building2,
  Send,
  PhoneCall,
  Receipt,
  Lock,
  Settings,
  X,
  Newspaper,
  ShieldCheck,
  ChevronRight,
} from 'lucide-react';

interface SidebarProps {
  userRole?: string;
  isOpen?: boolean;
  onClose?: () => void;
}

interface NavItem {
  label: string;
  subtext?: string;
  href: string;
  icon: any;
  roles: string[];
  highlight?: boolean;
}

interface NavGroup {
  group: string;
  items: NavItem[];
}

export default function Sidebar({ userRole = 'super_admin', isOpen = false, onClose }: SidebarProps) {
  const pathname = usePathname();

  // Distinct grouping: Inward from Govt vs Outward to Newspapers vs Finance
  const navGroups: NavGroup[] = [
    {
      group: 'Overview',
      items: [
        {
          label: 'Dashboard',
          href: '/',
          icon: LayoutDashboard,
          roles: ['super_admin', 'operations_manager', 'staff', 'accountant'],
        },
      ],
    },
    {
      group: 'Govt Intake (Inward)',
      items: [
        {
          label: 'Govt Work Orders',
          subtext: 'Received from Dept',
          href: '/work-orders',
          icon: FileDown,
          roles: ['super_admin', 'operations_manager'],
        },
      ],
    },
    {
      group: 'Agency Operations (Outward)',
      items: [
        {
          label: 'Media Master',
          subtext: 'DAVP Rate Cards',
          href: '/media-master',
          icon: Building2,
          roles: ['super_admin', 'operations_manager'],
        },
        {
          label: 'Maker-Checker',
          subtext: 'RO Email Dispatch',
          href: '/maker-checker',
          icon: Send,
          roles: ['super_admin', 'operations_manager'],
        },
        {
          label: 'Staff Follow-up',
          subtext: 'Calls & Full Vouchers',
          href: '/staff-tracker',
          icon: PhoneCall,
          roles: ['super_admin', 'operations_manager', 'staff', 'accountant'],
        },
      ],
    },
    {
      group: 'Accounts & Vault',
      items: [
        {
          label: 'Govt Invoicing',
          subtext: 'Work-Order Tax Bill',
          href: '/billing',
          icon: Receipt,
          roles: ['super_admin', 'accountant'],
        },
        {
          label: 'Encrypted Ledger',
          subtext: 'AES-256 Net Profit',
          href: '/confidential',
          icon: Lock,
          roles: ['super_admin'],
          highlight: true,
        },
        {
          label: 'Settings',
          subtext: 'Agency & Profile',
          href: '/settings',
          icon: Settings,
          roles: ['super_admin'],
        },
      ],
    },
  ];

  return (
    <>
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-900/30 backdrop-blur-xs lg:hidden transition-opacity"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 transform transition-transform duration-300 ease-out lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } flex flex-col justify-between m-0 lg:my-3 lg:ml-3 lg:rounded-3xl border border-white/80 shadow-2xl shadow-slate-900/5 bg-white/80 backdrop-blur-2xl`}
      >
        <div className="flex flex-col flex-1 overflow-y-auto px-4 py-5">
          {/* Agency Brand Header */}
          <div className="mb-6 px-1 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-tr from-slate-900 to-slate-800 text-white shadow-md shadow-slate-900/20">
                <Newspaper className="h-4 w-4" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-black tracking-tight text-slate-900">
                    National Media
                  </span>
                </div>
                <span className="text-[10px] font-semibold text-slate-400 block tracking-tight">
                  INS & DAVP Empanelled
                </span>
              </div>
            </div>

            {onClose && (
              <button
                onClick={onClose}
                className="lg:hidden p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
              >
                <X className="h-5 w-5" />
              </button>
            )}
          </div>

          {/* Navigation Groups */}
          <nav className="space-y-4">
            {navGroups.map((grp) => {
              const visible = grp.items.filter((it) => it.roles.includes(userRole));
              if (visible.length === 0) return null;

              return (
                <div key={grp.group} className="space-y-1">
                  <div className="px-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    {grp.group}
                  </div>

                  <div className="space-y-0.5">
                    {visible.map((item) => {
                      const Icon = item.icon;
                      const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));

                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={onClose}
                          className={`group flex items-center justify-between px-3 py-2 rounded-2xl text-xs font-semibold transition-all ${
                            isActive
                              ? 'bg-slate-900 text-white shadow-sm shadow-slate-900/20'
                              : item.highlight
                              ? 'bg-amber-500/10 text-amber-900 hover:bg-amber-500/20 border border-amber-300/40'
                              : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <Icon
                              className={`h-4 w-4 shrink-0 transition-transform group-hover:scale-105 ${
                                isActive ? 'text-white stroke-[2.2]' : item.highlight ? 'text-amber-600' : 'text-slate-400'
                              }`}
                            />
                            <div className="min-w-0">
                              <span className="truncate block leading-tight">{item.label}</span>
                              {item.subtext && (
                                <span className={`text-[9px] block font-normal leading-tight ${
                                  isActive ? 'text-slate-300' : 'text-slate-400'
                                }`}>
                                  {item.subtext}
                                </span>
                              )}
                            </div>
                          </div>

                          {item.highlight ? (
                            <span className="inline-flex items-center rounded-full bg-amber-600 text-white px-1.5 py-0.2 text-[8px] font-black uppercase tracking-wider">
                              AES
                            </span>
                          ) : (
                            <ChevronRight className={`h-3 w-3 shrink-0 transition-opacity ${
                              isActive ? 'text-white opacity-80' : 'text-slate-300 opacity-0 group-hover:opacity-100'
                            }`} />
                          )}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </nav>
        </div>

        {/* Bottom Status Card */}
        <div className="p-3 border-t border-slate-100">
          <div className="p-2.5 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2 min-w-0">
              <span className="h-2 w-2 rounded-full bg-emerald-500 shrink-0" />
              <div className="min-w-0">
                <span className="text-[11px] font-bold text-slate-800 block truncate">
                  Port 7001 Active
                </span>
                <span className="text-[9px] text-slate-400 block truncate">
                  Single-Tenant SaaS
                </span>
              </div>
            </div>
            <span className="text-[10px] font-bold text-blue-600 uppercase">v1.2</span>
          </div>
        </div>
      </aside>
    </>
  );
}
