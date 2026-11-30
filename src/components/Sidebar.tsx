'use client';

import React, { useEffect, useState } from 'react';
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
  Users,
  Calendar,
  DollarSign,
  Camera,
} from 'lucide-react';
import { useTheme } from '@/components/ThemeProvider';
import { useLanguage } from '@/lib/i18n';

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
  moduleKey?: string;
  labelKey?: string;
  subtextKey?: string;
}

interface NavGroup {
  group: string;
  groupKey?: string;
  items: NavItem[];
}

export default function Sidebar({ userRole = 'super_admin', isOpen = false, onClose }: SidebarProps) {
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

  const navGroups: NavGroup[] = [
    {
      group: 'Overview',
      groupKey: 'nav_overview',
      items: [
        {
          label: 'Dashboard',
          labelKey: 'nav_dashboard',
          href: '/',
          icon: LayoutDashboard,
          roles: ['super_admin', 'operations_manager', 'staff', 'accountant'],
        },
      ],
    },
    {
      group: 'Govt Intake (Inward)',
      groupKey: 'nav_govt_intake',
      items: [
        {
          label: 'Work Orders',
          labelKey: 'nav_work_orders',
          subtext: 'Sanction Intake',
          subtextKey: 'nav_work_orders_sub',
          href: '/work-orders',
          icon: FileDown,
          roles: ['super_admin', 'operations_manager'],
          badge: 'Dept',
          badgeColor: 'bg-blue-100 text-blue-700',
          moduleKey: 'enableWorkOrders',
        },
      ],
    },
    {
      group: 'Agency Operations (Outward)',
      groupKey: 'nav_agency_ops',
      items: [
        {
          label: 'Media Master',
          labelKey: 'nav_media_master',
          subtext: 'DAVP Rate Cards',
          subtextKey: 'nav_media_master_sub',
          href: '/media-master',
          icon: Building2,
          roles: ['super_admin', 'operations_manager'],
          moduleKey: 'enableMediaMaster',
        },
        {
          label: 'Maker-Checker',
          labelKey: 'nav_maker_checker',
          subtext: 'RO Dispatch Matrix',
          subtextKey: 'nav_maker_checker_sub',
          href: '/maker-checker',
          icon: Send,
          roles: ['super_admin', 'operations_manager'],
          badge: 'Gate',
          badgeColor: 'bg-purple-100 text-purple-700',
          moduleKey: 'enableMakerChecker',
        },
        {
          label: 'Staff Follow-up',
          labelKey: 'nav_staff_tracker',
          subtext: 'Calls & Full Vouchers',
          subtextKey: 'nav_staff_tracker_sub',
          href: '/staff-tracker',
          icon: PhoneCall,
          roles: ['super_admin', 'operations_manager', 'staff', 'accountant'],
          badge: 'Dial',
          badgeColor: 'badge-3d-green',
          moduleKey: 'enableStaffTracker',
        },
      ],
    },
    {
      group: 'HR, Attendance & Team',
      groupKey: 'nav_hr_group',
      items: [
        {
          label: 'Team & Roles',
          labelKey: 'nav_users',
          subtext: 'Staff & MD Access',
          subtextKey: 'nav_users_sub',
          href: '/users',
          icon: Users,
          roles: ['super_admin', 'operations_manager'],
          badge: 'RBAC',
          badgeColor: 'badge-3d-purple',
          moduleKey: 'enableUserManagement',
        },
        {
          label: 'Biometric Attendance',
          labelKey: 'nav_attendance',
          subtext: 'Geofence & Selfie',
          subtextKey: 'nav_attendance_sub',
          href: '/attendance',
          icon: Camera,
          roles: ['super_admin', 'operations_manager', 'staff', 'accountant'],
          badge: 'GPS',
          badgeColor: 'badge-3d-green',
          moduleKey: 'enableAttendance',
        },
        {
          label: 'Leave Applications',
          labelKey: 'nav_leaves',
          subtext: 'Quotas & Approvals',
          subtextKey: 'nav_leaves_sub',
          href: '/leaves',
          icon: Calendar,
          roles: ['super_admin', 'operations_manager', 'staff', 'accountant'],
          moduleKey: 'enableLeaves',
        },
        {
          label: 'Payroll & Salaries',
          labelKey: 'nav_payroll',
          subtext: 'Monthly Register & Slips',
          subtextKey: 'nav_payroll_sub',
          href: '/payroll',
          icon: DollarSign,
          roles: ['super_admin', 'accountant'],
          moduleKey: 'enableHrPayroll',
        },
      ],
    },
    {
      group: 'Finance & Privacy',
      groupKey: 'nav_finance',
      items: [
        {
          label: 'Govt Invoicing',
          labelKey: 'nav_invoicing',
          subtext: 'Order Tax Bill & 5% GST',
          subtextKey: 'nav_invoicing_sub',
          href: '/billing',
          icon: Receipt,
          roles: ['super_admin', 'accountant'],
          moduleKey: 'enableBillingModule',
        },
        {
          label: 'Encrypted Ledger',
          labelKey: 'nav_ledger',
          subtext: 'AES-256 Net Profit',
          subtextKey: 'nav_ledger_sub',
          href: '/confidential',
          icon: Lock,
          roles: ['super_admin'],
          badge: 'AES',
          badgeColor: 'badge-3d-amber',
          moduleKey: 'enableConfidentialExpenses',
        },
        {
          label: 'Settings',
          labelKey: 'nav_settings',
          subtext: 'Letterhead & Modules',
          subtextKey: 'nav_settings_sub',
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

      {/* macOS Frosted Acrylic Glass Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col justify-between sidebar-acrylic bg-white dark:bg-slate-900 border-r border-slate-200/90 dark:border-white/10 shadow-2xl transition-transform duration-300 ease-in-out lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col flex-1 overflow-hidden">
          {/* Header with macOS Traffic Lights */}
          <div className="flex items-center justify-between px-5 pt-4 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5 mr-2">
                <span className="macos-dot macos-dot-red" />
                <span className="macos-dot macos-dot-yellow" />
                <span className="macos-dot macos-dot-green" />
              </div>
              <div className="flex items-center gap-2 min-w-0">
                <div className={`h-7 w-7 rounded-xl bg-gradient-to-tr ${branding.paletteConfig.gradientClass} text-white flex items-center justify-center shadow-xs overflow-hidden shrink-0`}>
                  {branding.logoUrl ? (
                    <img src={branding.logoUrl} alt={branding.brandName} className="h-4 w-4 object-contain" />
                  ) : (
                    <Newspaper className="h-3.5 w-3.5" />
                  )}
                </div>
                <div className="min-w-0">
                  <h1 className="text-xs font-black tracking-tight text-slate-900 dark:text-white uppercase leading-none truncate max-w-[130px]">
                    {branding.brandName}
                  </h1>
                  <span className="text-[10px] text-slate-400 font-medium">Enterprise ERP</span>
                </div>
              </div>
            </div>

            {onClose && (
              <button
                onClick={onClose}
                className="lg:hidden p-1 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Navigation Links */}
          <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-4">
            {navGroups.map((group) => {
              const allowedItems = group.items.filter((item) => {
                if (!item.roles.includes(userRole)) return false;
                if (item.moduleKey && settings && settings[item.moduleKey] === 0) return false;
                return true;
              });

              if (allowedItems.length === 0) return null;

              return (
                <div key={group.group} className="space-y-1">
                  <div className="px-3 pb-1">
                    <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      {group.groupKey ? t(group.groupKey) : group.group}
                    </span>
                  </div>

                  <div className="space-y-0.5">
                    {allowedItems.map((item) => {
                      const Icon = item.icon;
                      const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));

                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={onClose}
                          className={`group flex items-center justify-between rounded-xl px-3 py-2 text-xs font-bold transition-all cursor-pointer ${
                            isActive
                              ? `bg-gradient-to-r ${branding.paletteConfig.activeNavClass} text-white shadow-md`
                              : 'text-slate-800 dark:text-slate-200 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <Icon
                              className={`h-4 w-4 shrink-0 transition-transform group-hover:scale-110 ${
                                isActive ? 'text-white' : 'text-slate-600 dark:text-slate-400 group-hover:text-indigo-600'
                              }`}
                            />
                            <div className="min-w-0">
                              <span className="truncate block leading-tight font-bold">
                                {item.labelKey ? t(item.labelKey) : item.label}
                              </span>
                              {item.subtext && (
                                <span className={`text-[9.5px] block font-medium leading-tight mt-0.5 ${
                                  isActive ? 'text-indigo-200' : 'text-slate-500 dark:text-slate-400'
                                }`}>
                                  {item.subtextKey ? t(item.subtextKey) : item.subtext}
                                </span>
                              )}
                            </div>
                          </div>

                          {item.badge ? (
                            <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wider shadow-xs ${
                              item.badgeColor || 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                            }`}>
                              {item.badge}
                            </span>
                          ) : (
                            <ChevronRight className={`h-3 w-3 shrink-0 transition-opacity ${
                              isActive ? 'text-white opacity-80' : 'text-slate-300 dark:text-slate-600 opacity-0 group-hover:opacity-100'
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
        <div className="p-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
          <div className="p-2.5 rounded-2xl bg-gradient-to-r from-slate-50 to-blue-50/50 dark:from-slate-800/60 dark:to-indigo-950/40 border border-slate-200/70 dark:border-slate-700/70 flex items-center justify-between shadow-xs">
            <div className="flex items-center gap-2 min-w-0">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 shadow-sm shadow-emerald-500/50 shrink-0 animate-pulse" />
              <div className="min-w-0">
                <span className="text-[11px] font-extrabold text-slate-800 dark:text-slate-200 block truncate">
                  {t('port_active')}
                </span>
                <span className="text-[9px] text-slate-400 dark:text-slate-500 block truncate font-medium">
                  {t('single_tenant')}
                </span>
              </div>
            </div>
            <span className="text-[10px] font-black text-indigo-600 dark:text-indigo-400 bg-white dark:bg-slate-800 px-2 py-0.5 rounded-lg border border-indigo-100 dark:border-slate-700 shadow-2xs">
              v1.2
            </span>
          </div>

          {/* Cloudflare Live Link Badge */}
          <div className="px-2.5 py-1.5 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200/60 dark:border-indigo-800/60 flex items-center justify-between text-[10px]">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-ping" />
              <span className="font-bold text-indigo-700 dark:text-indigo-300 truncate">
                {t('live_badge')}
              </span>
            </div>
            <span className="text-[9px] font-extrabold text-indigo-600 dark:text-indigo-400 uppercase">
              Online
            </span>
          </div>
        </div>
      </aside>
    </>
  );
}
