'use client';

import React, { useState, useEffect } from 'react';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import MobileBottomNav from './MobileBottomNav';
import { useRouter } from 'next/navigation';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<{ id: number; name: string; email: string; role: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && data.authenticated && data.user) {
          setUser(data.user);
        } else {
          router.push('/login');
        }
      })
      .catch(() => router.push('/login'))
      .finally(() => setLoading(false));
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-800">
        <div className="flex flex-col items-center gap-2">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-900 border-t-transparent" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden w-full max-w-full relative">
      {/* Ambient Light Pastel Mesh Gradient Orbs (ref_1, ref_2, ref_3) - Dimmed in dark mode */}
      <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden transition-opacity duration-300 dark:opacity-25">
        {/* Top-left soft peach/rose glow */}
        <div className="absolute -top-[12%] -left-[8%] w-[55vw] max-w-[650px] h-[55vw] max-h-[650px] rounded-full bg-gradient-to-br from-pink-300/35 via-rose-200/25 to-transparent blur-[120px]" />
        {/* Top-right warm amber sunset glow */}
        <div className="absolute -top-[5%] -right-[8%] w-[50vw] max-w-[600px] h-[50vw] max-h-[600px] rounded-full bg-gradient-to-bl from-amber-200/35 via-orange-100/25 to-transparent blur-[110px]" />
        {/* Center-left soft lavender/indigo glow */}
        <div className="absolute top-[35%] left-[10%] w-[50vw] max-w-[600px] h-[50vw] max-h-[600px] rounded-full bg-gradient-to-tr from-indigo-200/30 via-purple-200/25 to-transparent blur-[130px]" />
        {/* Bottom-left sky/cyan fresh glow */}
        <div className="absolute -bottom-[8%] -left-[5%] w-[45vw] max-w-[550px] h-[45vw] max-h-[550px] rounded-full bg-gradient-to-tr from-sky-200/40 via-cyan-100/25 to-transparent blur-[120px]" />
        {/* Bottom-right violet/magenta twilight glow */}
        <div className="absolute -bottom-[10%] -right-[5%] w-[50vw] max-w-[600px] h-[50vw] max-h-[600px] rounded-full bg-gradient-to-tl from-purple-200/35 via-pink-200/25 to-transparent blur-[120px]" />
      </div>

      <Sidebar
        userRole={user?.role}
        currentUser={user}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex flex-1 flex-col overflow-y-auto overflow-x-hidden w-full min-w-0">
        <Navbar
          user={user}
          onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        />

        <main className="flex-1 p-2.5 sm:p-4 md:p-6 max-w-7xl w-full mx-auto pb-32 lg:pb-8 min-w-0">
          {children}
        </main>

        <MobileBottomNav
          userRole={user?.role}
          sidebarOpen={sidebarOpen}
          onOpenMore={() => setSidebarOpen(true)}
        />
      </div>
    </div>
  );
}
