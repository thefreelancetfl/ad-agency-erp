'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { ColorPalette, getPalette } from '@/lib/palettes';

type Theme = 'light' | 'dark';

export interface BrandingInfo {
  brandName: string;
  tagline: string;
  logoUrl: string;
  faviconUrl: string;
  colorPalette: string;
  paletteConfig: ColorPalette;
}

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
  branding: BrandingInfo;
  settings: Record<string, any> | null;
  refreshBranding: () => Promise<void>;
}

const defaultBranding: BrandingInfo = {
  brandName: 'Ad Agency Software',
  tagline: 'Media Operations & Release Orders',
  logoUrl: '',
  faviconUrl: '',
  colorPalette: 'indigo_violet',
  paletteConfig: getPalette('indigo_violet'),
};

const ThemeContext = createContext<ThemeContextType>({
  theme: 'light',
  toggleTheme: () => {},
  branding: defaultBranding,
  settings: null,
  refreshBranding: async () => {},
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>('light');
  const [branding, setBranding] = useState<BrandingInfo>(defaultBranding);
  const [settings, setSettings] = useState<Record<string, any> | null>(null);

  const fetchBranding = async () => {
    try {
      const res = await fetch('/api/settings');
      if (!res.ok) return;
      const data = await res.json();
      if (data?.settings) {
        const s = data.settings;
        setSettings(s);
        const rawBrand = s.brandName || s.agencyName || 'Ad Agency Software';
        const brandName = rawBrand === 'National Media ERP' ? 'Ad Agency Software' : rawBrand;
        const paletteId = s.colorPalette || 'indigo_violet';
        const faviconUrl = s.faviconUrl || '';
        const logoUrl = s.logoUrl || '';
        const tagline = s.tagline || 'Media Operations & Release Orders';

        const updated: BrandingInfo = {
          brandName,
          tagline,
          logoUrl,
          faviconUrl,
          colorPalette: paletteId,
          paletteConfig: getPalette(paletteId),
        };

        setBranding(updated);

        // Apply HTML attribute & Page Title
        if (typeof document !== 'undefined') {
          document.documentElement.setAttribute('data-palette', paletteId);
          document.title = `${brandName} — Media Operations & Release Orders`;

          if (faviconUrl) {
            let link = document.querySelector("link[rel*='icon']") as HTMLLinkElement;
            if (!link) {
              link = document.createElement('link');
              link.rel = 'icon';
              document.head.appendChild(link);
            }
            link.href = faviconUrl;
          }
        }
      }
    } catch (err) {
      // Non-blocking fallback
    }
  };

  useEffect(() => {
    document.documentElement.classList.remove('dark');
    fetchBranding();
  }, []);

  const toggleTheme = () => {
    setTheme((prev) => {
      const next: Theme = prev === 'light' ? 'dark' : 'light';
      if (next === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      return next;
    });
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, branding, settings, refreshBranding: fetchBranding }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
