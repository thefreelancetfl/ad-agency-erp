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
  ChevronRight,
  ShieldCheck,
  Sparkles,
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
  badge?: string;
  badgeColor?: string;
}

interface NavGroup {
  group: string;
  items: NavItem[];
}

export default function Sidebar({ userRole = 'super_admin', isOpen = false, onClose }: SidebarProps) {
  const pathname = usePathname();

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
          label: 'Work Orders',
          subtext: 'Sanction Intake',
          href: '/work-orders',
          icon: FileDown,
          roles: ['super_admin', 'operations_manager'],
          badge: 'Dept',
          badgeColor: 'bg-blue-100 text-blue-700',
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
          subtext: 'RO Dispatch Matrix',
          href: '/maker-checker',
          icon: Send,
          roles: ['super_admin', 'operations_manager'],
          badge: 'Gate',
          badgeColor: 'bg-purple-100 text-purple-700',
        },
        {
          label: 'Staff Follow-up',
          subtext: 'Calls & Full Vouchers',
          href: '/staff-tracker',
          icon: PhoneCall,
          roles: ['super_admin', 'operations_manager', 'staff', 'accountant'],
          badge: 'Dial',
          badgeColor: 'badge-3d-green',
        },
      ],
    },
    {
      group: 'Finance & Privacy',
      items: [
        {
          label: 'Govt Invoicing',
          subtext: 'Order Tax Bill & 5% GST',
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
          badge: 'AES',
          badgeColor: 'badge-3d-amber',
        },
        {
          label: 'Settings',
          subtext: 'Letterhead & RTGS',
          href: '/settings',
          icon: Settings,
          roles: ['super_admin'],
        },
      ],
    },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-900/35 backdrop-blur-sm lg:hidden transition-opacity"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 transform transition-transform duration-300 ease-out lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } flex flex-col justify-between m-0 lg:my-3 lg:ml-3 lg:rounded-3xl border border-white/90 shadow-2xl shadow-slate-900/5 bg-white/85 backdrop-blur-2xl`}
      >
        <div className="flex flex-col flex-1 overflow-y-auto px-4 py-4">
          {/* macOS Window Controls & Agency Branding (ref_5, ref_11) */}
          <div className="mb-5 px-1.5 flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <span className="macos-dot macos-dot-red" />
              <span className="macos-dot macos-dot-yellow" />
              <span className="macos-dot macos-dot-green" />
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-black text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full uppercase tracking-wider">
                INS Empanelled
              </span>
              {onClose && (
                <button
                  onClick={onClose}
                  className="lg:hidden p-1 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          {/* Agency Brand Profile */}
          <div className="mb-5 px-1 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-tr from-slate-900 via-indigo-950 to-blue-900 text-white shadow-md shadow-indigo-950/20">
              <Newspaper className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-extrabold tracking-tight text-slate-900 truncate">
                National Media
              </div>
              <span className="text-[10px] font-semibold text-slate-400 block tracking-tight truncate">
                Govt Advertising ERP
              </span>
            </div>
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

                  <div className="space-y-1">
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
                              ? 'bg-gradient-to-r from-slate-900 to-indigo-950 text-white shadow-md shadow-slate-900/20'
                              : 'text-slate-600 hover:bg-white hover:text-slate-900 hover:shadow-sm'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <Icon
                              className={`h-4 w-4 shrink-0 transition-transform group-hover:scale-110 ${
                                isActive ? 'text-white stroke-[2.2]' : 'text-slate-400'
                              }`}
                            />
                            <div className="min-w-0">
                              <span className="truncate block leading-tight">{item.label}</span>
                              {item.subtext && (
                                <span className={`text-[9px] block font-normal leading-tight ${
                                  isActive ? 'text-indigo-200' : 'text-slate-400'
                                }`}>
                                  {item.subtext}
                                </span>
                              )}
                            </div>
                          </div>

                          {item.badge ? (
                            <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wider shadow-xs ${
                              item.badgeColor || 'bg-slate-100 text-slate-700'
                            }`}>
                              {item.badge}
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

        {/* Bottom Hardware Status Card */}
        <div className="p-3 border-t border-slate-100">
          <div className="p-3 rounded-2xl bg-gradient-to-r from-slate-50 to-blue-50/50 border border-slate-200/70 flex items-center justify-between shadow-xs">
            <div className="flex items-center gap-2 min-w-0">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 shadow-sm shadow-emerald-500/50 shrink-0 animate-pulse" />
              <div className="min-w-0">
                <span className="text-[11px] font-extrabold text-slate-800 block truncate">
                  Port 7001 Active
                </span>
                <span className="text-[9px] text-slate-400 block truncate font-medium">
                  Single-Tenant SaaS
                </span>
              </div>
            </div>
            <span className="text-[10px] font-black text-indigo-600 bg-white px-2 py-0.5 rounded-lg border border-indigo-100 shadow-2xs">
              v1.2
            </span>
          </div>
        </div>
      </aside>
    </>
  );
}
