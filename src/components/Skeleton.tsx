import React from 'react';

export function SkeletonTable({ rows = 5, cols = 5 }: { rows?: number; cols?: number }) {
  return (
    <div className="space-y-3 p-4 animate-pulse">
      {Array.from({ length: rows }).map((_, rIdx) => (
        <div key={rIdx} className="grid gap-3" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
          {Array.from({ length: cols }).map((_, cIdx) => (
            <div
              key={cIdx}
              className="h-4 rounded-lg bg-slate-200/80 dark:bg-slate-700/70"
            />
          ))}
        </div>
      ))}
    </div>
  );
}

export function SkeletonCards({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 animate-pulse">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="neo-glass-card p-4 space-y-2.5">
          <div className="h-3 w-24 rounded bg-slate-200/80 dark:bg-slate-700/70" />
          <div className="h-6 w-32 rounded-lg bg-slate-200/90 dark:bg-slate-700/80" />
          <div className="h-2.5 w-20 rounded bg-slate-200/70 dark:bg-slate-700/60" />
        </div>
      ))}
    </div>
  );
}

export function SkeletonShell() {
  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 animate-pulse">
      <div className="hidden lg:block w-64 border-r border-slate-200/70 dark:border-slate-800 p-4 space-y-4">
        <div className="h-10 rounded-2xl bg-slate-200/80 dark:bg-slate-800" />
        <div className="space-y-2 pt-2">
          {Array.from({ length: 7 }).map((_, i) => (
            <div key={i} className="h-9 rounded-xl bg-slate-200/70 dark:bg-slate-800/80" />
          ))}
        </div>
      </div>
      <div className="flex-1 p-4 md:p-6 space-y-5">
        <div className="h-14 rounded-2xl bg-slate-200/80 dark:bg-slate-800" />
        <SkeletonCards count={4} />
        <div className="neo-glass-card h-64 bg-white/70 dark:bg-slate-900/70" />
      </div>
    </div>
  );
}
