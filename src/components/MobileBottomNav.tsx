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
} from 'lucide-react';

interface MobileBottomNavProps {
  userRole?: string;
  onOpenMore: () => void;
}

export default function MobileBottomNav({ userRole = 'super_admin', onOpenMore }: MobileBottomNavProps) {
  const pathname = usePathname();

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

  const visibleTabs = tabs.filter((t) => t.roles.includes(userRole));

  return (
    <nav className="fixed bottom-2 inset-x-2 z-40 lg:hidden">
      <div className="apple-glass rounded-2xl shadow-lg px-1.5 py-1.5 flex items-center justify-around border border-white/90">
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
              <Icon className={`h-4 w-4 ${isActive ? 'stroke-[2.5]' : 'stroke-[1.8]'}`} />
              <span className="text-[10px] mt-0.5 tracking-tight font-medium">
                {tab.label}
              </span>
            </Link>
          );
        })}

        <button
          onClick={onOpenMore}
          className="flex flex-col items-center justify-center py-1 px-3 rounded-xl text-slate-500 hover:text-slate-900 transition-all cursor-pointer"
        >
          <Menu className="h-4 w-4 stroke-[1.8]" />
          <span className="text-[10px] mt-0.5 tracking-tight font-medium">
            More
          </span>
        </button>
      </div>
    </nav>
  );
}
