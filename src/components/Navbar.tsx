'use client';

import React from 'react';
import { LogOut, Newspaper, ShieldCheck, Menu, Search, Sun, Moon, Languages } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useTheme } from '@/components/ThemeProvider';
import { useLanguage } from '@/lib/i18n';

interface NavbarProps {
  user: {
    id: number;
    name: string;
    email: string;
    role: string;
  } | null;
  onToggleSidebar?: () => void;
}

export const roleLabels: Record<string, { label: string; labelHi: string; badgeClass: string; icon: string }> = {
  super_admin: { label: 'Managing Director (MD)', labelHi: 'प्रबंध निदेशक (MD)', badgeClass: 'badge-3d-purple', icon: '👑' },
  operations_manager: { label: 'Branch Operations Manager', labelHi: 'शाखा प्रबंधक (Ops)', badgeClass: 'badge-3d-blue', icon: '🏢' },
  staff: { label: 'Media & Field Executive', labelHi: 'मीडिया एग्जीक्यूटिव', badgeClass: 'badge-3d-green', icon: '👤' },
  accountant: { label: 'Chief Accountant & Finance', labelHi: 'लेखा एवं वित्त प्रमुख', badgeClass: 'badge-3d-amber', icon: '📊' },
};

export default function Navbar({ user, onToggleSidebar }: NavbarProps) {
  const router = useRouter();
  const { theme, toggleTheme, branding } = useTheme();
  const { lang, toggleLanguage, t } = useLanguage();

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/login');
      router.refresh();
    } catch (err) {
      console.error(err);
    }
  };

  const roleInfo = user?.role ? (roleLabels[user.role] || { label: user.role, labelHi: user.role, badgeClass: 'bg-slate-200 text-slate-800', icon: '👤' }) : { label: 'User', labelHi: 'यूजर', badgeClass: 'bg-slate-200 text-slate-800', icon: '👤' };

  return (
    <header className="sticky top-0 z-30 w-full mx-0 my-0 lg:top-2 lg:mx-6 lg:w-auto lg:my-2 lg:rounded-2xl app-header px-4 md:px-5 py-2.5 flex items-center justify-between border-b lg:border border-slate-200/90 dark:border-slate-800 shadow-xs transition-colors">
      <div className="flex items-center gap-2.5 min-w-0">
        {onToggleSidebar && (
          <button
            onClick={onToggleSidebar}
            className="lg:hidden p-1.5 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
        )}

        <div className="flex items-center gap-2.5 min-w-0">
          <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-tr ${branding.paletteConfig.gradientClass} text-white font-bold text-xs shadow-xs overflow-hidden`}>
            {branding.logoUrl ? (
              <img src={branding.logoUrl} alt={branding.brandName} className="h-5 w-5 object-contain" />
            ) : (
              <Newspaper className="h-4 w-4" />
            )}
          </div>
          <div className="min-w-0">
            <span className="text-sm font-extrabold tracking-tight text-slate-900 dark:text-white truncate block">
              {branding.brandName}
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
        {/* Language Switcher (EN / HI) */}
        <button
          onClick={toggleLanguage}
          className="px-2 py-1 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all cursor-pointer flex items-center gap-1 border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 shadow-2xs active:scale-95"
          title={lang === 'en' ? 'हिन्दी में बदलें (Switch to Hindi)' : 'Switch to English'}
          aria-label="Toggle language"
        >
          <Languages className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
          <span className="text-[10.5px] font-black">{lang === 'en' ? 'हिन्दी' : 'EN'}</span>
        </button>

        {/* Dark / Light Mode Switcher */}
        <button
          onClick={toggleTheme}
          className="p-1.5 rounded-xl text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all cursor-pointer flex items-center justify-center border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 shadow-2xs active:scale-95"
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? (
            <Sun className="h-4 w-4 text-amber-400 stroke-[2.2]" />
          ) : (
            <Moon className="h-4 w-4 text-indigo-600 stroke-[2.2]" />
          )}
        </button>

        {user && (
          <>
            <span className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full text-[10.5px] font-extrabold tracking-wide ${roleInfo.badgeClass}`}>
              <span className="text-xs">{roleInfo.icon}</span>
              <span className="truncate max-w-[130px] sm:max-w-none">{lang === 'hi' ? roleInfo.labelHi : roleInfo.label}</span>
            </span>

            <div className="flex items-center gap-2 pl-2 border-l border-slate-200/80 dark:border-slate-700">
              <div className="hidden md:flex items-center gap-2">
                <div className="h-7 w-7 rounded-full bg-gradient-to-tr from-indigo-600 to-pink-500 text-white flex items-center justify-center text-[11px] font-bold shadow-xs">
                  {user.name.charAt(0)}
                </div>
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate max-w-[130px]">
                  {user.name}
                </span>
              </div>

              <button
                onClick={handleLogout}
                className="flex items-center gap-1.5 px-2 py-1.5 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-red-600 hover:bg-red-50/80 dark:hover:bg-red-950/40 transition cursor-pointer"
                title="Log out"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{t('action_exit')}</span>
              </button>
            </div>
          </>
        )}
      </div>
    </header>
  );
}
