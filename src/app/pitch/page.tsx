'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Crown,
  FileCheck2,
  Layers,
  Lock,
  Mail,
  MapPin,
  Newspaper,
  Printer,
  Receipt,
  ShieldCheck,
  Sparkles,
  Users,
  Zap,
} from 'lucide-react';

interface SlideMeta {
  kicker: string;
  title: string;
  subtitle: string;
}

const SLIDES: SlideMeta[] = [
  {
    kicker: 'Cloud Platform for Advertising & Media Agencies',
    title: 'One Platform for Every Advertising Agency Need',
    subtitle:
      'Complete white-label automation built under your agency name, logo, and letterhead — uniting Auto-RO generation, cross-verification, automated dispatch, GPS attendance, 5% GST billing, and total MD control.',
  },
  {
    kicker: 'Problem & Solution',
    title: 'Eliminating the 4 Costliest Agency Bottlenecks',
    subtitle:
      'Replace scattered registers, Word/Excel typing errors, and unverified emails with an intelligent, error-proof digital workflow.',
  },
  {
    kicker: 'Zero-Touch Automation',
    title: 'Sanction PDF to 5% GST Billing in One Seamless Flow',
    subtitle:
      'Turn 30 minutes of manual Release Order drafting and billing reconciliation into a streamlined, traceable 30-second pipeline.',
  },
  {
    kicker: 'Governance & Accountability',
    title: '4-Tier Role-Based Access Control (RBAC)',
    subtitle:
      'Every team member works inside a role-tailored workspace while sensitive financials, payroll, and settings remain strictly locked.',
  },
  {
    kicker: 'Complete Agency Suite',
    title: '12 Integrated Modules Built for Media Operations',
    subtitle:
      'Everything required to run government (DIPR/CBC) and commercial print media campaigns smoothly from intake to final settlement.',
  },
  {
    kicker: 'Strategic Value',
    title: 'Why Leading Ad Agencies Choose This Software',
    subtitle:
      'Engineered for 24×7 availability, custom branding, flexible controls, and hardware-grade financial confidentiality.',
  },
  {
    kicker: 'Live Demo & Onboarding',
    title: 'Experience Your Agency Command Center Today',
    subtitle:
      'Explore all 4 staff perspectives live in one click, or launch under your own agency logo and rate cards in minutes.',
  },
];

export default function PitchDeckPage() {
  const [idx, setIdx] = useState(0);
  const [brandName, setBrandName] = useState('Ad Agency Software');
  const [logoUrl, setLogoUrl] = useState('');
  const [loggedOutNotice, setLoggedOutNotice] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('loggedOut') === '1') {
        setLoggedOutNotice(true);
      }
    }
    fetch('/api/settings')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.settings) {
          const rawName = d.settings.brandName || d.settings.agencyName || 'Ad Agency Software';
          setBrandName(rawName.replace(/\bERP\b/gi, 'Software').trim() || 'Ad Agency Software');
          if (d.settings.logoUrl) setLogoUrl(d.settings.logoUrl);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') setIdx((p) => (p + 1) % SLIDES.length);
      if (e.key === 'ArrowLeft') setIdx((p) => (p - 1 + SLIDES.length) % SLIDES.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const current = SLIDES[idx];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col relative overflow-x-hidden selection:bg-purple-500 selection:text-white print:bg-white print:text-slate-900">
      {/* Apple VisionOS Ambient Mesh Gradients (Matches Website Palette) */}
      <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden print:hidden">
        <div className="absolute -top-[14%] -left-[10%] w-[65vw] h-[65vw] max-w-[720px] max-h-[720px] rounded-full bg-gradient-to-br from-indigo-600/35 via-purple-600/25 to-transparent blur-[140px]" />
        <div className="absolute top-[26%] -right-[14%] w-[60vw] h-[60vw] max-w-[660px] max-h-[660px] rounded-full bg-gradient-to-bl from-pink-600/30 via-rose-500/15 to-transparent blur-[140px]" />
        <div className="absolute -bottom-[12%] left-[24%] w-[55vw] h-[55vw] max-w-[620px] max-h-[620px] rounded-full bg-gradient-to-tr from-cyan-500/20 via-blue-600/20 to-transparent blur-[140px]" />
      </div>

      {/* Apple Frosted Top Navigation */}
      <header className="sticky top-0 z-40 backdrop-blur-2xl bg-slate-950/75 border-b border-white/10 print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/"
              className="h-9 w-9 rounded-2xl bg-gradient-to-tr from-indigo-500 via-purple-600 to-pink-600 p-0.5 shadow-lg shadow-purple-500/25 flex items-center justify-center shrink-0 overflow-hidden"
            >
              {logoUrl ? (
                <img src={logoUrl} alt={brandName} className="h-7 w-7 object-contain rounded-xl bg-white/90 p-0.5" />
              ) : (
                <Newspaper className="h-4 w-4 text-white" />
              )}
            </Link>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-black text-xs sm:text-sm tracking-tight text-white truncate">
                  {brandName}
                </span>
                <span className="hidden md:inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-gradient-to-r from-indigo-500/25 via-purple-500/25 to-pink-500/25 text-indigo-200 border border-white/15">
                  <Sparkles className="h-2.5 w-2.5 text-pink-300" />
                  Ad Agency Software
                </span>
              </div>
              <span className="hidden sm:block text-[10px] text-slate-400">
                Interactive Client Pitch Deck • Slide {idx + 1} of {SLIDES.length}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => window.print()}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-bold text-slate-100 transition cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5 text-indigo-300" />
              <span>Export PDF</span>
            </button>
            <Link
              href="/"
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-300 transition"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Agency Website</span>
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-500 via-purple-600 to-pink-600 hover:opacity-95 text-white font-extrabold text-xs shadow-lg shadow-purple-500/30 active:scale-95 transition"
            >
              <span>Staff Login</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Signed-Out Banner (Shown when redirected from Logout) */}
      {loggedOutNotice && (
        <div className="max-w-6xl mx-auto w-full px-4 pt-4 print:hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-500/15 via-indigo-500/15 to-purple-500/15 border border-emerald-400/30 backdrop-blur-xl text-xs">
            <div className="flex items-center gap-2 text-emerald-200 font-semibold">
              <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
              <span>You have signed out securely. Present the live platform showcase below or sign back in anytime.</span>
            </div>
            <Link
              href="/login"
              className="text-white font-extrabold underline underline-offset-4 hover:text-indigo-300"
            >
              Proceed to Staff Login →
            </Link>
          </div>
        </div>
      )}

      {/* Main Apple-Style Bento Slide Stage */}
      <main className="flex-1 flex flex-col justify-center max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <div className="rounded-[2rem] p-6 sm:p-10 bg-white/[0.06] backdrop-blur-3xl border border-white/15 shadow-[0_30px_90px_rgba(0,0,0,0.55)] relative overflow-hidden">
          {/* Top Subtle Gradient Hairline */}
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 opacity-85" />

          {/* Slide Header */}
          <div className="mb-7">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.14em] bg-gradient-to-r from-indigo-300 via-purple-200 to-pink-300 bg-clip-text text-transparent mb-2">
              <Sparkles className="h-3 w-3 text-purple-300" />
              <span>{current.kicker}</span>
            </div>
            <h1 className="text-2xl sm:text-4xl lg:text-[2.65rem] font-black tracking-tight text-white leading-tight">
              {idx === 0 ? (
                <>
                  One Platform for{' '}
                  <span className="bg-gradient-to-r from-indigo-400 via-purple-300 to-pink-400 bg-clip-text text-transparent">
                    Every Advertising Agency Need
                  </span>
                </>
              ) : (
                current.title
              )}
            </h1>
            <p className="mt-3 text-sm sm:text-base text-slate-300 max-w-3xl leading-relaxed">
              {current.subtitle}
            </p>
          </div>

          {/* Slide 1: Hero Capabilities Grid */}
          {idx === 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                {
                  icon: Zap,
                  accent: 'from-indigo-500 to-purple-600',
                  title: 'Auto-Generate RO',
                  desc: 'Upload sanction PDFs to auto-extract dimensions (cm × cm), insertion dates, and newspapers — create Release Orders in seconds.',
                },
                {
                  icon: ShieldCheck,
                  accent: 'from-purple-500 to-pink-600',
                  title: 'Cross-Verification Gate',
                  desc: 'Mandatory 2-Eye Maker-Checker approval blocks unverified ROs or wrong insertion dates from ever reaching the press.',
                },
                {
                  icon: Mail,
                  accent: 'from-pink-500 to-rose-600',
                  title: 'Automated RO Dispatch',
                  desc: 'Send approved Release Orders straight to newspaper booking desks in a single click with live delivery & CC tracking.',
                },
                {
                  icon: MapPin,
                  accent: 'from-emerald-500 to-teal-600',
                  title: 'GPS + Selfie Attendance',
                  desc: 'Office geofence location checks with live camera selfie verification, employee leave workflows, and salary slips.',
                },
                {
                  icon: Receipt,
                  accent: 'from-sky-500 to-indigo-600',
                  title: '5% GST Billing & Print Proof',
                  desc: 'Morning publication confirmations, hardcopy newspaper voucher archiving, 15% INS reconciliation, and government invoicing.',
                },
                {
                  icon: Crown,
                  accent: 'from-amber-500 to-pink-600',
                  title: 'Total MD Control',
                  desc: 'Granular 4-tier staff permissions, 1-click toggles across 12 modules, and an AES-256 encrypted MD confidential ledger.',
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="p-5 rounded-2xl bg-white/[0.05] hover:bg-white/[0.09] border border-white/10 transition-all shadow-lg"
                >
                  <div className={`h-10 w-10 rounded-xl bg-gradient-to-br ${item.accent} flex items-center justify-center text-white shadow-md mb-3`}>
                    <item.icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-extrabold text-sm sm:text-base text-white mb-1.5">{item.title}</h3>
                  <p className="text-xs sm:text-[13px] text-slate-300 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          )}

          {/* Slide 2: Pain Points vs Solution */}
          {idx === 1 && (
            <div className="overflow-x-auto rounded-2xl border border-white/10 bg-slate-900/50">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-white/10 bg-white/[0.04]">
                    <th className="p-4 font-extrabold text-slate-300 uppercase tracking-wider text-[11px]">
                      Traditional Manual Workflow
                    </th>
                    <th className="p-4 font-extrabold text-indigo-300 uppercase tracking-wider text-[11px]">
                      Automated Ad Agency Software
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {[
                    [
                      'Typing separate Word/Excel ROs per publication — a single date or dimension typo causes heavy financial claims.',
                      'Sanction PDF upload auto-populates Work Order #, size (cm × cm), insertion date, and empanelled media instantly.',
                    ],
                    [
                      'Unchecked Release Orders or wrong artworks accidentally emailed directly to newspaper booking desks.',
                      'Mandatory Maker-Checker (2-Eye) Cross-Verification Gate blocks unapproved dispatches completely.',
                    ],
                    [
                      'Morning publication confirmations and physical voucher copies lost across manual registers.',
                      'Built-in Staff Call Dialer, Print Status Tracker, and Physical Hardcopy Voucher Archive per RO.',
                    ],
                    [
                      'Hours spent reconciling 5% GST government bills, 15% INS commissions & private expenses.',
                      'Order-linked 5% GST invoicing + inward diary tracking, paired with an AES-256 encrypted MD-only ledger.',
                    ],
                  ].map(([bad, good], i) => (
                    <tr key={i}>
                      <td className="p-4 text-rose-300 font-medium align-top">✕ {bad}</td>
                      <td className="p-4 text-emerald-300 font-semibold align-top">✓ {good}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Slide 3: Zero-Touch Workflow */}
          {idx === 2 && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
                {[
                  ['01', 'Upload Sanction PDF'],
                  ['02', 'Auto-Extract Size & Media'],
                  ['03', '1-Click Auto ROs'],
                  ['04', 'Maker-Checker Verify'],
                  ['05', 'Press Dispatch & Billing'],
                ].map(([num, label]) => (
                  <div
                    key={num}
                    className="p-4 rounded-2xl bg-gradient-to-br from-indigo-500/20 via-purple-500/15 to-pink-500/10 border border-white/15 text-center"
                  >
                    <span className="text-[10px] font-black uppercase tracking-widest text-pink-300 block mb-1">
                      Step {num}
                    </span>
                    <span className="text-xs sm:text-sm font-extrabold text-white">{label}</span>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-5 rounded-2xl bg-white/[0.05] border border-white/10">
                  <h3 className="font-extrabold text-base text-white flex items-center gap-2 mb-2">
                    <Zap className="h-4 w-4 text-amber-400" />
                    <span>Late Creative Support</span>
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    Need to reserve urgent newspaper space before final artwork arrives? Generate and dispatch official Release Orders immediately — the system automatically flags booking desks with &quot;Creative Artwork Awaited&quot;.
                  </p>
                </div>
                <div className="p-5 rounded-2xl bg-white/[0.05] border border-white/10">
                  <h3 className="font-extrabold text-base text-white flex items-center gap-2 mb-2">
                    <FileCheck2 className="h-4 w-4 text-indigo-400" />
                    <span>Official Letterhead RO PDFs</span>
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    Every Release Order carries your agency&apos;s verified letterhead, edition rates, page-position premiums, and statutory terms — ready for press booking desks in seconds.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Slide 4: 4-Tier Role Architecture */}
          {idx === 3 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                {
                  emoji: '👑',
                  role: 'MD (Managing Director)',
                  accent: 'from-purple-500/25 to-indigo-500/10 border-purple-400/30',
                  desc: 'Complete executive analytics, 12-module switches, team permissions, white-label branding, and AES-256 encrypted confidential ledger.',
                },
                {
                  emoji: '🏢',
                  role: 'Branch Manager',
                  accent: 'from-blue-500/25 to-cyan-500/10 border-blue-400/30',
                  desc: 'Regional Work Orders intake, Maker-Checker pre-dispatch verification, Media Master rate cards, and branch operations oversight.',
                },
                {
                  emoji: '📰',
                  role: 'Media Manager',
                  accent: 'from-emerald-500/25 to-teal-500/10 border-emerald-400/30',
                  desc: 'Sanction PDF upload, creating and checking Release Orders, direct booking desk call follow-ups, and hardcopy voucher tracking.',
                },
                {
                  emoji: '💰',
                  role: 'Accountant',
                  accent: 'from-amber-500/25 to-orange-500/10 border-amber-400/30',
                  desc: '5% GST government invoicing, 15% INS commission reconciliation, inward diary logging, and employee salary & RTGS payroll.',
                },
              ].map((card) => (
                <div key={card.role} className={`p-5 rounded-2xl bg-gradient-to-br ${card.accent} border`}>
                  <div className="text-2xl mb-2">{card.emoji}</div>
                  <h3 className="font-extrabold text-sm sm:text-base text-white mb-2">{card.role}</h3>
                  <p className="text-xs sm:text-[13px] text-slate-200 leading-relaxed">{card.desc}</p>
                </div>
              ))}
            </div>
          )}

          {/* Slide 5: 12 Integrated Modules */}
          {idx === 4 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {[
                ['Work Orders & Creatives', 'Sanction intake, sq cm sizing, and multi-edition artwork attachments.'],
                ['Auto Release Order Engine', 'Automated RO generation with position, front-page & color premiums.'],
                ['Maker-Checker Gate', 'Mandatory 2-Eye cross-verification before any press release goes out.'],
                ['Automated RO Dispatch', 'Single-click official RO dispatch directly to newspaper booking desks.'],
                ['Print Proof & Vouchers', 'Click-to-call morning print tracker and hardcopy voucher archive.'],
                ['5% GST Billing & INS', 'Government tax invoices, inward diary, and 15% commission tracking.'],
                ['Media Master & CSV', 'Statewide newspaper directory, edition contacts & bulk CSV import.'],
                ['AES-256 MD Ledger', 'Encrypted liaison expenses & net profit insights exclusively for MD.'],
                ['GPS Attendance & Payroll', 'Geofenced selfie check-in, leave approvals & official payslips.'],
              ].map(([title, desc]) => (
                <div key={title} className="p-4 rounded-2xl bg-white/[0.05] border border-white/10">
                  <h3 className="font-extrabold text-sm text-white mb-1">{title}</h3>
                  <p className="text-xs text-slate-300 leading-relaxed">{desc}</p>
                </div>
              ))}
            </div>
          )}

          {/* Slide 6: Strategic Value */}
          {idx === 5 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                {
                  icon: Layers,
                  title: '24×7 Always-On Cloud Platform',
                  desc: 'Zero local servers and zero downtime — access live operations from desktop or mobile anytime so late-evening publication deadlines never stop.',
                },
                {
                  icon: Sparkles,
                  title: '1-Click Modular Control',
                  desc: 'Enable only the modules your agency needs today and activate Attendance, Leave, Payroll, or Confidential modules anytime with one switch.',
                },
                {
                  icon: Lock,
                  title: 'Bank-Grade Encryption & Audit Logs',
                  desc: 'Hardware Web Crypto AES-256-GCM encryption secures private MD records, backed by role-locked routes and rate-limited authentication.',
                },
                {
                  icon: Users,
                  title: '100% White-Label + Bilingual UI',
                  desc: 'Customized with your agency name, color theme, and official letterhead PDFs — with seamless English & Hindi toggling for every team role.',
                },
              ].map((card) => (
                <div key={card.title} className="p-5 rounded-2xl bg-white/[0.05] border border-white/10">
                  <div className="flex items-center gap-2.5 mb-2">
                    <card.icon className="h-5 w-5 text-indigo-300" />
                    <h3 className="font-extrabold text-base text-white">{card.title}</h3>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{card.desc}</p>
                </div>
              ))}
            </div>
          )}

          {/* Slide 7: Live Demo & Fast Onboarding */}
          {idx === 6 && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-5 rounded-2xl bg-white/[0.05] border border-white/10 space-y-2">
                  <h3 className="font-extrabold text-base text-white">⚡ Minutes to Go Live</h3>
                  <ul className="text-xs sm:text-sm text-slate-300 space-y-1.5 list-disc pl-5">
                    <li>Upload your agency logo, brand palette, and official letterhead assets.</li>
                    <li>Bulk-import your newspaper contacts and DAVP/commercial rate cards via CSV.</li>
                    <li>Connect your agency&apos;s official business email inside Admin Settings.</li>
                  </ul>
                </div>
                <div className="p-5 rounded-2xl bg-white/[0.05] border border-white/10 space-y-2">
                  <h3 className="font-extrabold text-base text-white">📱 Ready for Leaders &amp; Field Staff</h3>
                  <ul className="text-xs sm:text-sm text-slate-300 space-y-1.5 list-disc pl-5">
                    <li>Executive financial analytics and net-profit charts for management.</li>
                    <li>Fast mobile interface for GPS selfie attendance &amp; instant RO approvals.</li>
                    <li>Instant 1-click demo login across all 4 roles for client walkthroughs.</li>
                  </ul>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-gradient-to-r from-indigo-600/30 via-purple-600/25 to-pink-600/25 border border-white/20 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="text-base font-black text-white">Ready to Explore or Sign In?</div>
                  <div className="text-xs text-slate-200 mt-0.5">
                    Test-drive MD, Branch Manager, Media Manager &amp; Accountant views live right now.
                  </div>
                </div>
                <Link
                  href="/login"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-indigo-500 via-purple-600 to-pink-600 text-white font-extrabold text-xs sm:text-sm shadow-xl shadow-purple-500/30 active:scale-95 transition"
                >
                  <span>Proceed to Staff Login</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          )}

          {/* Bottom Slide Controls inside Frosted Card */}
          <div className="mt-8 pt-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-4 print:hidden">
            <div className="flex items-center gap-1.5">
              {SLIDES.map((s, i) => (
                <button
                  key={s.title}
                  type="button"
                  onClick={() => setIdx(i)}
                  aria-label={`Slide ${i + 1}`}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    i === idx
                      ? 'w-7 bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400'
                      : 'w-2 bg-white/25 hover:bg-white/45'
                  }`}
                />
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIdx((p) => (p - 1 + SLIDES.length) % SLIDES.length)}
                className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-bold text-white transition cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>Previous</span>
              </button>
              <button
                type="button"
                onClick={() => setIdx((p) => (p + 1) % SLIDES.length)}
                className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-500 via-purple-600 to-pink-600 hover:opacity-95 text-xs font-extrabold text-white shadow-lg shadow-purple-500/25 transition cursor-pointer"
              >
                <span>{idx === SLIDES.length - 1 ? 'Restart Deck' : 'Next Slide'}</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
