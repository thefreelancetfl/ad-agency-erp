export interface ColorPalette {
  id: string;
  name: string;
  description: string;
  accentColor: string;
  previewColors: [string, string, string];
  gradientClass: string;
  activeNavClass: string;
  badgeClass: string;
  glowClass: string;
}

export const COLOR_PALETTES: ColorPalette[] = [
  {
    id: 'indigo_violet',
    name: 'Royal Indigo & Violet',
    description: 'Majestic corporate gradient with vibrant violet and indigo tones',
    accentColor: '#6366f1',
    previewColors: ['#4f46e5', '#7c3aed', '#ec4899'],
    gradientClass: 'from-indigo-600 via-purple-600 to-pink-600',
    activeNavClass: 'from-indigo-600 to-purple-600 shadow-indigo-600/30',
    badgeClass: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300',
    glowClass: 'shadow-indigo-500/35',
  },
  {
    id: 'sapphire_ocean',
    name: 'Ocean Sapphire & Cobalt',
    description: 'Prestigious banking & government authority deep blue style',
    accentColor: '#2563eb',
    previewColors: ['#1d4ed8', '#2563eb', '#06b6d4'],
    gradientClass: 'from-blue-700 via-indigo-600 to-cyan-500',
    activeNavClass: 'from-blue-600 to-cyan-600 shadow-blue-600/30',
    badgeClass: 'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300',
    glowClass: 'shadow-blue-500/35',
  },
  {
    id: 'emerald_mint',
    name: 'Emerald & Forest Mint',
    description: 'Fresh organic high-trust emerald green with mint highlights',
    accentColor: '#10b981',
    previewColors: ['#047857', '#059669', '#10b981'],
    gradientClass: 'from-emerald-700 via-teal-600 to-emerald-500',
    activeNavClass: 'from-emerald-600 to-teal-600 shadow-emerald-600/30',
    badgeClass: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300',
    glowClass: 'shadow-emerald-500/35',
  },
  {
    id: 'sunset_coral',
    name: 'Sunset Amber & Coral',
    description: 'Warm creative agency aesthetic with sunset amber & fiery rose',
    accentColor: '#f59e0b',
    previewColors: ['#d97706', '#ea580c', '#e11d48'],
    gradientClass: 'from-amber-600 via-orange-600 to-rose-600',
    activeNavClass: 'from-amber-600 to-rose-600 shadow-orange-600/30',
    badgeClass: 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300',
    glowClass: 'shadow-orange-500/35',
  },
  {
    id: 'crimson_ruby',
    name: 'Crimson Ruby Prestige',
    description: 'Bold executive scarlet and ruby for powerful media institutions',
    accentColor: '#e11d48',
    previewColors: ['#9f1239', '#be123c', '#fb7185'],
    gradientClass: 'from-rose-700 via-red-600 to-pink-500',
    activeNavClass: 'from-rose-600 to-red-600 shadow-rose-600/30',
    badgeClass: 'bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300',
    glowClass: 'shadow-rose-500/35',
  },
  {
    id: 'titanium_slate',
    name: 'Executive Titanium & Slate',
    description: 'Apple luxury monochrome with brushed steel and obsidian depth',
    accentColor: '#475569',
    previewColors: ['#0f172a', '#334155', '#64748b'],
    gradientClass: 'from-slate-900 via-slate-800 to-zinc-700',
    activeNavClass: 'from-slate-800 to-slate-950 shadow-slate-900/30',
    badgeClass: 'bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-200',
    glowClass: 'shadow-slate-500/25',
  },
];

export function getPalette(id?: string): ColorPalette {
  return COLOR_PALETTES.find((p) => p.id === id) || COLOR_PALETTES[0];
}
