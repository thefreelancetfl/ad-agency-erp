'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  FileText,
  PhoneCall,
  Receipt,
  Menu,
  ShieldAlert,
} from 'lucide-react';

interface MobileBottomNavProps {
  userRole?: string;
  onOpenMore: () => void;
}

export default function MobileBottomNav({ userRole = 'super_admin', onOpenMore }: MobileBottomNavProps) {
  const pathname = usePathname();

  const tabs = [
    {
      label: 'डैशबोर्ड',
      href: '/',
      icon: LayoutDashboard,
      roles: ['super_admin', 'operations_manager', 'staff', 'accountant'],
    },
    {
      label: 'वर्क ऑर्डर',
      href: '/work-orders',
      icon: FileText,
      roles: ['super_admin', 'operations_manager'],
    },
    {
      label: 'कॉल व कटिंग',
      href: '/staff-tracker',
      icon: PhoneCall,
      roles: ['super_admin', 'operations_manager', 'staff', 'accountant'],
    },
    {
      label: 'बिलिंग',
      href: '/billing',
      icon: Receipt,
      roles: ['super_admin', 'accountant'],
    },
  ];

  const visibleTabs = tabs.filter((t) => t.roles.includes(userRole));

  return (
    <nav className="fixed bottom-3 inset-x-3 z-50 lg:hidden">
      <div className="apple-glass rounded-2xl shadow-xl shadow-slate-900/10 px-2 py-2 flex items-center justify-around border border-white/80">
        {visibleTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = pathname === tab.href || (tab.href !== '/' && pathname.startsWith(tab.href));

          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all ${
                isActive
                  ? 'text-blue-600 font-bold bg-blue-50/80'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <Icon className={`h-5 w-5 ${isActive ? 'stroke-[2.5]' : 'stroke-[1.8]'}`} />
              <span className="text-[10px] mt-0.5 tracking-tight font-medium">
                {tab.label}
              </span>
            </Link>
          );
        })}

        {/* 'More / मेन्यू' Drawer Trigger Button */}
        <button
          onClick={onOpenMore}
          className="flex flex-col items-center justify-center py-1 px-3 rounded-xl text-slate-500 hover:text-slate-900 transition-all cursor-pointer"
        >
          <div className="relative">
            <Menu className="h-5 w-5 stroke-[1.8]" />
            {userRole === 'super_admin' && (
              <span className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
            )}
          </div>
          <span className="text-[10px] mt-0.5 tracking-tight font-medium">
            अन्य मेन्यू
          </span>
        </button>
      </div>
    </nav>
  );
}
