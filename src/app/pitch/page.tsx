'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Calendar,
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Crown,
  Database,
  DollarSign,
  FileCheck2,
  FileText,
  Layers,
  Lock,
  Mail,
  MapPin,
  Newspaper,
  PhoneCall,
  Printer,
  Radar,
  Receipt,
  ScanFace,
  ShieldCheck,
  Sparkles,
  Upload,
  Users,
  Zap,
} from 'lucide-react';

interface SlideMeta {
  shortTitle: string;
  kicker: string;
  title: string;
  subtitle: string;
}

const SLIDES: SlideMeta[] = [
  {
    shortTitle: 'Overview',
    kicker: 'Cloud Platform for Advertising & Media Agencies',
    title: 'One Platform for Every Advertising Agency Need',
    subtitle:
      'Complete white-label automation built under your agency name, logo, and letterhead — uniting Auto-RO generation, cross-verification, automated dispatch, GPS selfie attendance, 5% GST billing, and total MD control.',
  },
  {
    shortTitle: 'Pain vs Fix',
    kicker: 'Operational Transformation',
    title: 'Eliminating the 4 Costliest Agency Bottlenecks',
    subtitle:
      'Replace scattered registers, Word/Excel typing errors, and unverified emails with an intelligent, error-proof digital workflow.',
  },
  {
    shortTitle: 'Auto RO',
    kicker: 'Module Spotlight • Sanction Intake & RO Engine',
    title: 'Sanction PDF to Auto-Generated Release Orders in Seconds',
    subtitle:
      'Upload any government or client sanction PDF — dimensions, insertion dates, and empanelled publications auto-populate so dozens of ROs generate in one click.',
  },
  {
    shortTitle: 'Cross-Verify',
    kicker: 'Module Spotlight • Maker-Checker & Dispatch Gate',
    title: '2-Eye Cross-Verification Before Any RO Reaches Press',
    subtitle:
      'Zero unapproved emails or wrong dates ever leave your office. Every RO passes a strict approval gate and dispatches with official letterhead branding.',
  },
  {
    shortTitle: 'Print Proof',
    kicker: 'Module Spotlight • Publication Follow-Up & Vouchers',
    title: 'Morning Print Confirmations & Hardcopy Voucher Tracking',
    subtitle:
      'Replace morning WhatsApp chaos with a built-in publication call dialer, insertion confirmation statuses, and archived physical voucher proof per RO.',
  },
  {
    shortTitle: '5% GST Billing',
    kicker: 'Module Spotlight • Invoicing & Inward Diary',
    title: 'Order-Linked 5% GST Billing & 15% INS Commission Math',
    subtitle:
      'Generate exact government tax bills linked directly to approved Release Orders — complete with INS agency discounts, inward diary numbers, and settlement tracking.',
  },
  {
    shortTitle: 'Media Master',
    kicker: 'Module Spotlight • Publication Directory & Rate Cards',
    title: 'Centralized Media Master & Bulk CSV Rate Card Import',
    subtitle:
      'Maintain every newspaper edition, booking email, phone desk, sq cm rate, and front-page or color premium rules in one searchable directory.',
  },
  {
    shortTitle: 'Selfie Attendance',
    kicker: 'Module Spotlight • Biometric & GPS Field Verification',
    title: 'GPS Geofenced + Live Selfie Attendance Tracking',
    subtitle:
      'Eliminate proxy check-ins completely — office and field executives verify attendance in 3 seconds using live GPS radius checks and camera selfie capture.',
  },
  {
    shortTitle: 'Leaves & Payroll',
    kicker: 'Module Spotlight • HR, Salary Slips & RTGS Register',
    title: 'Automated Leave Approvals, Payslips & RTGS Payroll',
    subtitle:
      'Track CL, SL, and EL leave balances seamlessly and generate official agency letterhead payslips with automated 12% PF, TDS deductions, and RTGS payout logs.',
  },
  {
    shortTitle: 'Total Control',
    kicker: 'Module Spotlight • 4-Tier Security & Zero Browser Storage',
    title: 'AES-256 MD Confidential Ledger & Zero Browser Data',
    subtitle:
      'Hardware-grade AES-256 encryption protects confidential MD records while strict role locks guard every API — with zero sensitive data ever saved inside browser storage.',
  },
  {
    shortTitle: 'White-Label',
    kicker: 'Module Spotlight • Custom Branding & 1-Click Switches',
    title: '100% Your Brand Name, Logo, Colors & Modular Controls',
    subtitle:
      'Launch under your own agency identity, turn any of the 12 modules ON or OFF anytime, and let teams switch seamlessly between English and Hindi.',
  },
  {
    shortTitle: 'Live Demo',
    kicker: 'Launch & Onboarding',
    title: 'Experience Your Agency Command Center Live Today',
    subtitle:
      'Test-drive all 4 staff perspectives in one click right now, or launch your custom white-label workspace within minutes.',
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
      <style>{`
        @keyframes scanLaser {
          0%, 100% { top: 10%; opacity: 0.9; }
          50% { top: 82%; opacity: 1; }
        }
        @keyframes radarPulse {
          0% { transform: scale(0.75); opacity: 0.75; }
          100% { transform: scale(1.65); opacity: 0; }
        }
        @keyframes floatSlow {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-5px); }
        }
        .animate-scan-laser { animation: scanLaser 2.6s ease-in-out infinite; }
        .animate-radar-pulse { animation: radarPulse 2.2s cubic-bezier(0, 0, 0.2, 1) infinite; }
        .animate-float-slow { animation: floatSlow 3.6s ease-in-out infinite; }
      `}</style>

      {/* Apple VisionOS Ambient Mesh Gradients (Website Palette) */}
      <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden print:hidden">
        <div className="absolute -top-[14%] -left-[10%] w-[65vw] h-[65vw] max-w-[740px] max-h-[740px] rounded-full bg-gradient-to-br from-indigo-600/35 via-purple-600/25 to-transparent blur-[140px]" />
        <div className="absolute top-[25%] -right-[14%] w-[60vw] h-[60vw] max-w-[680px] max-h-[680px] rounded-full bg-gradient-to-bl from-pink-600/30 via-rose-500/15 to-transparent blur-[140px]" />
        <div className="absolute -bottom-[12%] left-[22%] w-[55vw] h-[55vw] max-w-[640px] max-h-[640px] rounded-full bg-gradient-to-tr from-cyan-500/20 via-blue-600/20 to-transparent blur-[140px]" />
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
                Interactive Showcase • Slide {idx + 1} of {SLIDES.length}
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

      {/* Signed-Out Banner (When redirected from Logout) */}
      {loggedOutNotice && (
        <div className="max-w-6xl mx-auto w-full px-4 pt-4 print:hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-500/15 via-indigo-500/15 to-purple-500/15 border border-emerald-400/30 backdrop-blur-xl text-xs">
            <div className="flex items-center gap-2 text-emerald-200 font-semibold">
              <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
              <span>Signed out cleanly with zero browser data left behind. Explore the showcase or sign in anytime.</span>
            </div>
            <Link href="/login" className="text-white font-extrabold underline underline-offset-4 hover:text-indigo-300">
              Proceed to Staff Login →
            </Link>
          </div>
        </div>
      )}

      {/* Main Container */}
      <main className="flex-1 flex flex-col justify-center max-w-6xl w-full mx-auto px-4 sm:px-6 py-5 sm:py-7 gap-4">
        {/* Quick-Jump Module Navigation Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar print:hidden">
          {SLIDES.map((s, i) => (
            <button
              key={s.shortTitle}
              type="button"
              onClick={() => setIdx(i)}
              className={`shrink-0 px-3 py-1.5 rounded-full text-[11px] font-bold transition-all cursor-pointer border ${
                i === idx
                  ? 'bg-gradient-to-r from-indigo-500 via-purple-600 to-pink-600 text-white border-white/25 shadow-md shadow-purple-500/25'
                  : 'bg-white/[0.05] hover:bg-white/[0.1] text-slate-300 border-white/10'
              }`}
            >
              {String(i + 1).padStart(2, '0')} · {s.shortTitle}
            </button>
          ))}
        </div>

        {/* Apple-Style Frosted Bento Stage */}
        <div className="rounded-[2rem] p-6 sm:p-10 bg-white/[0.06] backdrop-blur-3xl border border-white/15 shadow-[0_30px_90px_rgba(0,0,0,0.55)] relative overflow-hidden">
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 opacity-90" />

          {/* Slide Title Block */}
          <div className="mb-7">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.14em] bg-gradient-to-r from-indigo-300 via-purple-200 to-pink-300 bg-clip-text text-transparent mb-2">
              <Sparkles className="h-3 w-3 text-purple-300" />
              <span>{current.kicker}</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white leading-tight">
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
            <p className="mt-2.5 text-sm sm:text-base text-slate-300 max-w-3xl leading-relaxed">
              {current.subtitle}
            </p>
          </div>

          {/* SLIDE 1: OVERVIEW */}
          {idx === 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                {
                  icon: Zap,
                  accent: 'from-indigo-500 to-purple-600',
                  title: 'Auto-Generate RO',
                  desc: 'Upload sanction PDFs to auto-extract dimensions (cm × cm), dates, and newspapers — create Release Orders in seconds.',
                },
                {
                  icon: ShieldCheck,
                  accent: 'from-purple-500 to-pink-600',
                  title: 'Cross-Verification Gate',
                  desc: 'Mandatory 2-Eye Maker-Checker approval blocks unverified ROs or wrong insertion dates before reaching press.',
                },
                {
                  icon: Mail,
                  accent: 'from-pink-500 to-rose-600',
                  title: 'Automated RO Dispatch',
                  desc: 'Approve once and send official Release Orders directly to booking desks with live delivery & CC tracking.',
                },
                {
                  icon: Camera,
                  accent: 'from-emerald-500 to-teal-600',
                  title: 'GPS + Selfie Attendance',
                  desc: 'Office geofence radius verification with live camera selfie check-ins, leave approvals, and statutory payslips.',
                },
                {
                  icon: Receipt,
                  accent: 'from-sky-500 to-indigo-600',
                  title: '5% GST Billing & Proof',
                  desc: 'Morning publication confirmations, hardcopy newspaper voucher archiving, 15% INS reconciliation, and invoicing.',
                },
                {
                  icon: Crown,
                  accent: 'from-amber-500 to-pink-600',
                  title: 'Total MD Control',
                  desc: 'Strict 4-tier staff permissions, 1-click toggles across 12 modules, and an AES-256 encrypted MD confidential ledger.',
                },
              ].map((item) => (
                <div
                  key={item.title}
                  onClick={() => {
                    if (item.title.includes('Auto-Generate')) setIdx(2);
                    else if (item.title.includes('Cross-Verification') || item.title.includes('Dispatch')) setIdx(3);
                    else if (item.title.includes('Attendance')) setIdx(7);
                    else if (item.title.includes('Billing')) setIdx(5);
                    else if (item.title.includes('MD Control')) setIdx(9);
                  }}
                  className="p-5 rounded-2xl bg-white/[0.05] hover:bg-white/[0.09] border border-white/10 transition-all shadow-lg cursor-pointer group"
                >
                  <div className={`h-10 w-10 rounded-xl bg-gradient-to-br ${item.accent} flex items-center justify-center text-white shadow-md mb-3 group-hover:scale-105 transition-transform`}>
                    <item.icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-extrabold text-sm sm:text-base text-white mb-1">{item.title}</h3>
                  <p className="text-xs sm:text-[13px] text-slate-300 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          )}

          {/* SLIDE 2: PAIN POINTS VS SOLUTION */}
          {idx === 1 && (
            <div className="overflow-x-auto rounded-2xl border border-white/10 bg-slate-900/55">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-white/10 bg-white/[0.04]">
                    <th className="p-4 font-extrabold text-slate-300 uppercase tracking-wider text-[11px]">
                      Traditional Manual Agency Workflow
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

          {/* SLIDE 3: DEDICATED AUTO-RO PAGE + ANIMATED PDF SCAN VISUAL */}
          {idx === 2 && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-6 space-y-3.5">
                {[
                  ['Instant PDF Auto-Extraction', 'Detects Sanction WO#, dimensions (Width × Height cm), target publication dates, and state/department details automatically.'],
                  ['1-Click Multi-Paper RO Creation', 'Matches active empanelled newspapers and applies DAVP / commercial sq cm rates, front-page & color premiums without manual math.'],
                  ['Late Creative Space Reservation', 'Issue urgent Release Orders immediately even while artwork is still under design — newspapers automatically receive a "Creative Awaited" notice.'],
                ].map(([title, desc]) => (
                  <div key={title} className="p-4 rounded-2xl bg-white/[0.05] border border-white/10">
                    <h3 className="font-extrabold text-sm text-white flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-indigo-400 shrink-0" />
                      <span>{title}</span>
                    </h3>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">{desc}</p>
                  </div>
                ))}
              </div>

              {/* Animated PDF Scanner -> RO Output Illustration */}
              <div className="lg:col-span-6 p-5 rounded-3xl bg-slate-900/75 border border-indigo-400/25 shadow-2xl space-y-4">
                <div className="flex items-center justify-between text-[11px] font-bold text-indigo-300">
                  <span className="flex items-center gap-1.5">
                    <FileText className="h-3.5 w-3.5" />
                    Sanction_Order_DIPR.pdf
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-200 animate-pulse">
                    Auto-Parsing Live
                  </span>
                </div>

                {/* Animated Laser Over Mock PDF */}
                <div className="relative p-4 rounded-2xl bg-slate-950/90 border border-white/10 overflow-hidden space-y-2 text-[11px] font-mono">
                  <div className="absolute inset-x-0 h-0.5 bg-gradient-to-r from-transparent via-pink-400 to-transparent shadow-[0_0_12px_#ec4899] animate-scan-laser" />
                  <div className="text-slate-400">DEPT: Public Relations Directorate</div>
                  <div className="text-white font-bold">WO NO: DIPR/MP/2026/4085</div>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <span className="px-2 py-0.5 rounded bg-indigo-500/25 text-indigo-200">Size: 20 × 25 = 500 sq cm</span>
                    <span className="px-2 py-0.5 rounded bg-purple-500/25 text-purple-200">Date: 2026-12-12</span>
                  </div>
                </div>

                <div className="flex justify-center">
                  <span className="text-xs font-extrabold text-pink-300 animate-bounce">↓ Instant RO Generation</span>
                </div>

                {/* Generated RO Cards */}
                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    ['RO-2026-0101', 'Dainik Bhaskar', 'Hindi • Front Page • Color'],
                    ['RO-2026-0102', 'Patrika', 'Hindi • Page 3 • Black & White'],
                  ].map(([ro, paper, meta]) => (
                    <div key={ro} className="p-3 rounded-xl bg-gradient-to-br from-indigo-500/20 to-purple-600/15 border border-white/15">
                      <div className="text-[11px] font-black text-emerald-300">{ro}</div>
                      <div className="text-xs font-bold text-white mt-0.5">{paper}</div>
                      <div className="text-[10px] text-slate-300 mt-0.5">{meta}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* SLIDE 4: DEDICATED CROSS-VERIFICATION & DISPATCH PAGE */}
          {idx === 3 && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-6 space-y-3.5">
                {[
                  ['Zero-Error 2-Eye Maker-Checker Gate', 'Media Manager prepares ROs; Senior Checker verifies size, edition, rate, and publication date before release is unlocked.'],
                  ['Official Agency Letterhead RO PDFs', 'Automatically generates crisp print-ready Release Orders featuring your agency logo, signature, terms, and rate breakdown.'],
                  ['One-Click Multi-Desk Dispatch', 'Send approved ROs to all newspaper booking emails simultaneously with live CC tracking and status timestamps.'],
                ].map(([title, desc]) => (
                  <div key={title} className="p-4 rounded-2xl bg-white/[0.05] border border-white/10">
                    <h3 className="font-extrabold text-sm text-white flex items-center gap-2">
                      <ShieldCheck className="h-4 w-4 text-purple-400 shrink-0" />
                      <span>{title}</span>
                    </h3>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">{desc}</p>
                  </div>
                ))}
              </div>

              {/* Animated Verification Pipeline Visual */}
              <div className="lg:col-span-6 p-5 rounded-3xl bg-slate-900/75 border border-purple-400/25 shadow-2xl space-y-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-purple-200 uppercase tracking-wider">Pre-Dispatch Gate Status</span>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-[10px] font-black text-emerald-300">
                    ✓ Gate Unlocked
                  </span>
                </div>

                {[
                  ['1. Maker Draft Created', 'Dimensions 500 sq cm & edition matched', 'Done', 'bg-indigo-500/20 text-indigo-200 border-indigo-400/30'],
                  ['2. Checker Cross-Verification', 'Date & rate verified against sanction PDF', 'Verified ✓', 'bg-purple-500/20 text-purple-200 border-purple-400/30'],
                  ['3. Official Booking Desk Dispatch', 'Letterhead RO dispatched + status logged', 'Dispatched ✉️', 'bg-emerald-500/20 text-emerald-200 border-emerald-400/30'],
                ].map(([step, detail, badge, cls]) => (
                  <div key={step} className="p-3.5 rounded-2xl bg-white/[0.04] border border-white/10 flex items-center justify-between gap-3">
                    <div>
                      <div className="text-xs font-extrabold text-white">{step}</div>
                      <div className="text-[11px] text-slate-300 mt-0.5">{detail}</div>
                    </div>
                    <span className={`shrink-0 px-2.5 py-1 rounded-full border text-[10px] font-black ${cls}`}>
                      {badge}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SLIDE 5: DEDICATED MORNING PRINT & VOUCHER TRACKER PAGE */}
          {idx === 4 && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-6 space-y-3.5">
                {[
                  ['Morning Publication Call Dialer', 'Direct 1-tap phone calling to newspaper booking desks from the follow-up queue so morning confirmations finish before 10 AM.'],
                  ['Real-Time Insertion Verification', 'Track whether each newspaper edition printed cleanly on the scheduled date or requires a make-good insertion.'],
                  ['Hardcopy Voucher Proof Archiving', 'Record courier dispatch details and store verified full-newspaper tear-sheet voucher proofs before invoicing the client.'],
                ].map(([title, desc]) => (
                  <div key={title} className="p-4 rounded-2xl bg-white/[0.05] border border-white/10">
                    <h3 className="font-extrabold text-sm text-white flex items-center gap-2">
                      <PhoneCall className="h-4 w-4 text-emerald-400 shrink-0" />
                      <span>{title}</span>
                    </h3>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">{desc}</p>
                  </div>
                ))}
              </div>

              {/* Animated Morning Follow-up Queue Mockup */}
              <div className="lg:col-span-6 p-5 rounded-3xl bg-slate-900/75 border border-emerald-400/25 shadow-2xl space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-extrabold text-emerald-300 flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 animate-ping" />
                    Live Morning Print Tracker
                  </span>
                  <span className="text-[10px] text-slate-400">Edition Date: Today</span>
                </div>
                {[
                  ['Dainik Bhaskar (Bhopal)', 'Printed Page 3 • Confirmed via Call', 'Voucher Uploaded ✓', 'text-emerald-300 bg-emerald-500/15 border-emerald-400/30'],
                  ['Patrika (Statewide)', 'Printed Page 5 • Hardcopy Dispatched', 'Voucher Pending', 'text-amber-300 bg-amber-500/15 border-amber-400/30'],
                  ['Free Press Journal', 'Desk Follow-up Call Dialing...', 'Call Live 📞', 'text-indigo-200 bg-indigo-500/20 border-indigo-400/30 animate-pulse'],
                ].map(([paper, sub, pill, cls]) => (
                  <div key={paper} className="p-3.5 rounded-2xl bg-white/[0.04] border border-white/10 flex items-center justify-between gap-2">
                    <div>
                      <div className="text-xs font-extrabold text-white">{paper}</div>
                      <div className="text-[11px] text-slate-300 mt-0.5">{sub}</div>
                    </div>
                    <span className={`shrink-0 px-2.5 py-1 rounded-full border text-[10px] font-bold ${cls}`}>
                      {pill}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SLIDE 6: DEDICATED 5% GST BILLING & INWARD DIARY PAGE */}
          {idx === 5 && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-6 space-y-3.5">
                {[
                  ['Auto-Linked Government Invoicing', 'Approved Release Orders flow automatically into Billing — zero re-typing of client names, WO numbers, or sq cm totals.'],
                  ['15% INS Discount & 5% GST Accuracy', 'Automatically computes gross media billing, agency commission deductions, statutory 5% GST tax, and net payable balance.'],
                  ['Inward Diary & Settlement Tracking', 'Log government department inward diary numbers and track pending vs collected payments cleanly for your Accountant.'],
                ].map(([title, desc]) => (
                  <div key={title} className="p-4 rounded-2xl bg-white/[0.05] border border-white/10">
                    <h3 className="font-extrabold text-sm text-white flex items-center gap-2">
                      <Receipt className="h-4 w-4 text-sky-400 shrink-0" />
                      <span>{title}</span>
                    </h3>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">{desc}</p>
                  </div>
                ))}
              </div>

              {/* Animated GST Waterfall Card */}
              <div className="lg:col-span-6 p-5 rounded-3xl bg-slate-900/75 border border-sky-400/25 shadow-2xl space-y-3 animate-float-slow">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-sky-300 uppercase tracking-wider">Invoice #INV-2026-084</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-black border border-emerald-400/30">
                    Inward Logged ✓
                  </span>
                </div>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between p-2.5 rounded-xl bg-white/[0.04]">
                    <span className="text-slate-300">Gross Advertisement Value (500 sq cm)</span>
                    <span className="font-black text-white">₹1,00,000</span>
                  </div>
                  <div className="flex justify-between p-2.5 rounded-xl bg-indigo-500/15 border border-indigo-400/20">
                    <span className="text-indigo-200">INS Agency Discount (15%)</span>
                    <span className="font-black text-indigo-200">₹15,000</span>
                  </div>
                  <div className="flex justify-between p-2.5 rounded-xl bg-purple-500/15 border border-purple-400/20">
                    <span className="text-purple-200">Government Tax (5% GST)</span>
                    <span className="font-black text-purple-200">+ ₹4,250</span>
                  </div>
                  <div className="flex justify-between p-3 rounded-xl bg-gradient-to-r from-indigo-500/30 via-purple-500/30 to-pink-500/30 border border-white/20">
                    <span className="font-extrabold text-white">Net Government Bill Ready</span>
                    <span className="font-black text-emerald-300 text-sm">₹89,250</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SLIDE 7: DEDICATED MEDIA MASTER & RATE CARDS PAGE */}
          {idx === 6 && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-6 space-y-3.5">
                {[
                  ['All Publications in One Directory', 'Store Hindi, English, and regional newspaper editions with booking emails, CC contacts, and phone numbers.'],
                  ['DAVP & Commercial Rate Cards', 'Maintain base per-sq-cm rates alongside percentage premiums for Front Page, Back Page, and Color editions.'],
                  ['1-Minute Bulk CSV Import', 'Onboard 500+ newspapers and editions instantly by uploading your existing Excel/CSV rate sheet.'],
                ].map(([title, desc]) => (
                  <div key={title} className="p-4 rounded-2xl bg-white/[0.05] border border-white/10">
                    <h3 className="font-extrabold text-sm text-white flex items-center gap-2">
                      <Building2 className="h-4 w-4 text-violet-400 shrink-0" />
                      <span>{title}</span>
                    </h3>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">{desc}</p>
                  </div>
                ))}
              </div>

              <div className="lg:col-span-6 p-5 rounded-3xl bg-slate-900/75 border border-violet-400/25 shadow-2xl space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-extrabold text-violet-200">Media Master &amp; Rate Cards</span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-violet-500/20 border border-violet-400/30 text-[10px] font-bold text-violet-200">
                    <Upload className="h-3 w-3" /> Bulk CSV Ready
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                  {[
                    ['Dainik Bhaskar', 'Hindi • MP Edition', '₹420 / sq cm', 'Front +100%'],
                    ['Patrika', 'Hindi • Central', '₹310 / sq cm', 'Color +40%'],
                    ['The Hitavada', 'English • Regional', '₹260 / sq cm', 'Back +50%'],
                    ['Nai Dunia', 'Hindi • Indore/Bhopal', '₹290 / sq cm', 'Color +40%'],
                  ].map(([name, lang, rate, prem]) => (
                    <div key={name} className="p-3 rounded-xl bg-white/[0.04] border border-white/10">
                      <div className="font-extrabold text-white">{name}</div>
                      <div className="text-[10px] text-slate-400">{lang}</div>
                      <div className="mt-2 flex items-center justify-between">
                        <span className="text-[11px] font-black text-emerald-300">{rate}</span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-200">{prem}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* SLIDE 8: DEDICATED GPS + LIVE SELFIE ATTENDANCE PAGE (ANIMATED) */}
          {idx === 7 && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-5 space-y-3.5">
                {[
                  ['GPS Perimeter Geofence Radar', 'Validates exact staff location against configurable office coordinates (e.g., within 200m radius) or captures field check-in GPS coordinates.'],
                  ['Live Camera Selfie Verification', 'Real-time front camera check-in prevents proxy attendance and timestamps every morning sign-in securely on the server.'],
                  ['Daily Attendance Register', 'Branch Managers and MD see live check-in status, timestamps, and office distance metrics across the whole agency.'],
                ].map(([title, desc]) => (
                  <div key={title} className="p-4 rounded-2xl bg-white/[0.05] border border-white/10">
                    <h3 className="font-extrabold text-sm text-white flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-emerald-400 shrink-0" />
                      <span>{title}</span>
                    </h3>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">{desc}</p>
                  </div>
                ))}
              </div>

              {/* Animated GPS Radar + Biometric Selfie Frame */}
              <div className="lg:col-span-7 p-5 rounded-3xl bg-slate-900/80 border border-emerald-400/25 shadow-2xl grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                {/* Left: Animated GPS Radar */}
                <div className="p-4 rounded-2xl bg-slate-950/90 border border-white/10 flex flex-col items-center justify-center text-center min-h-[220px]">
                  <div className="relative h-28 w-28 flex items-center justify-center mb-3">
                    <div className="absolute inset-0 rounded-full border-2 border-emerald-400/40 animate-radar-pulse" />
                    <div
                      className="absolute inset-3 rounded-full border border-cyan-400/40 animate-radar-pulse"
                      style={{ animationDelay: '0.8s' }}
                    />
                    <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center text-white shadow-lg shadow-emerald-500/30 z-10">
                      <Radar className="h-6 w-6" />
                    </div>
                  </div>
                  <div className="text-xs font-black text-emerald-300">GPS Geofence Matched ✓</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">Distance: 38m inside 200m radius</div>
                </div>

                {/* Right: Animated Live Selfie Biometric Scanner */}
                <div className="p-4 rounded-2xl bg-slate-950/90 border border-white/10 flex flex-col items-center justify-center text-center min-h-[220px]">
                  <div className="relative h-32 w-28 rounded-2xl bg-gradient-to-b from-indigo-500/15 via-purple-500/15 to-pink-500/15 border border-white/20 flex items-center justify-center overflow-hidden mb-3">
                    {/* Corner Viewfinder Brackets */}
                    <span className="absolute top-2 left-2 w-3 h-3 border-t-2 border-l-2 border-emerald-400 rounded-tl" />
                    <span className="absolute top-2 right-2 w-3 h-3 border-t-2 border-r-2 border-emerald-400 rounded-tr" />
                    <span className="absolute bottom-2 left-2 w-3 h-3 border-b-2 border-l-2 border-emerald-400 rounded-bl" />
                    <span className="absolute bottom-2 right-2 w-3 h-3 border-b-2 border-r-2 border-emerald-400 rounded-br" />
                    {/* Animated Face Scan Laser Line */}
                    <div className="absolute inset-x-2 h-0.5 bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-[0_0_12px_#34d399] animate-scan-laser" />
                    <ScanFace className="h-14 w-14 text-indigo-200 animate-pulse" />
                  </div>
                  <div className="text-xs font-black text-white flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span>Live Selfie Verified ✓</span>
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">09:42 AM • Check-In Recorded</div>
                </div>
              </div>
            </div>
          )}

          {/* SLIDE 9: DEDICATED LEAVES, PAYROLL & RTGS PAGE */}
          {idx === 8 && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-6 space-y-3.5">
                {[
                  ['Employee Leave Portal (CL / SL / EL)', 'Staff submit leave requests online while Branch Managers or MD approve/reject with remarks and live quota updates.'],
                  ['Salary Calculation + PF & TDS Compliance', 'Automatic salary generation with Basic, HRA, 12% Provident Fund, and TDS statutory deductions.'],
                  ['Official Payslip PDFs & RTGS Register', 'Each employee views only their own payslips (privacy protected), while Accounts downloads ready RTGS bank disbursement lists.'],
                ].map(([title, desc]) => (
                  <div key={title} className="p-4 rounded-2xl bg-white/[0.05] border border-white/10">
                    <h3 className="font-extrabold text-sm text-white flex items-center gap-2">
                      <DollarSign className="h-4 w-4 text-amber-400 shrink-0" />
                      <span>{title}</span>
                    </h3>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">{desc}</p>
                  </div>
                ))}
              </div>

              <div className="lg:col-span-6 p-5 rounded-3xl bg-slate-900/75 border border-amber-400/25 shadow-2xl space-y-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-extrabold text-amber-200 flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5" /> Leave &amp; Payroll Snapshot
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">
                    RTGS Disbursed ✓
                  </span>
                </div>

                {/* Quota Bars */}
                <div className="grid grid-cols-3 gap-2.5 text-center text-xs">
                  {[
                    ['CL Balance', '8 / 12', 'w-2/3 bg-indigo-500'],
                    ['SL Balance', '6 / 8', 'w-3/4 bg-emerald-500'],
                    ['EL Balance', '12 / 15', 'w-4/5 bg-pink-500'],
                  ].map(([lbl, val, bar]) => (
                    <div key={lbl} className="p-3 rounded-xl bg-white/[0.04] border border-white/10">
                      <div className="text-[10px] text-slate-400">{lbl}</div>
                      <div className="text-sm font-black text-white mt-0.5">{val}</div>
                      <div className="h-1.5 w-full rounded-full bg-white/10 mt-2 overflow-hidden">
                        <div className={`h-full rounded-full ${bar}`} />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="p-3.5 rounded-2xl bg-gradient-to-r from-indigo-500/20 to-purple-500/20 border border-white/15 flex items-center justify-between text-xs">
                  <div>
                    <div className="font-extrabold text-white">Official Agency Payslip Ready</div>
                    <div className="text-[11px] text-slate-300">Basic + HRA • PF 12% • TDS Deducted</div>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-white/15 font-black text-white text-[10px]">
                    PDF Payslip
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* SLIDE 10: DEDICATED TOTAL MD CONTROL, AES-256 & ZERO BROWSER DATA PAGE */}
          {idx === 9 && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-6 space-y-3.5">
                {[
                  ['4-Tier Strict Staff Access Control (RBAC)', 'MD, Branch Manager, Media Manager & Accountant see strictly what pertains to their job — unauthorized endpoints enforce HTTP 403 server blocks.'],
                  ['AES-256 Encrypted Confidential MD Ledger', 'Private liaison expenses & real net agency profit analytics are encrypted using Web Crypto AES-256-GCM — readable solely in MD sessions.'],
                  ['Zero Browser Storage Guarantee', 'Zero business records, work orders, settings, or user details are ever stored in localStorage, sessionStorage, or browser cache.'],
                ].map(([title, desc]) => (
                  <div key={title} className="p-4 rounded-2xl bg-white/[0.05] border border-white/10">
                    <h3 className="font-extrabold text-sm text-white flex items-center gap-2">
                      <Lock className="h-4 w-4 text-pink-400 shrink-0" />
                      <span>{title}</span>
                    </h3>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">{desc}</p>
                  </div>
                ))}
              </div>

              <div className="lg:col-span-6 p-5 rounded-3xl bg-slate-900/80 border border-pink-400/25 shadow-2xl space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-extrabold text-pink-300 flex items-center gap-1.5">
                    <Crown className="h-4 w-4" /> Security &amp; Zero-Cache Architecture
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-black">
                    AES-256-GCM Active
                  </span>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-950/90 border border-white/10 font-mono text-[11px] space-y-1.5">
                  <div className="text-slate-400">// Encrypted Cloud Record</div>
                  <div className="text-pink-300 truncate">enc: 9f8a4c2e19b7d031f2a6c... [Locked to MD]</div>
                  <div className="text-emerald-300 font-bold">→ Live MD View: Real Net Agency Profit Unlocked ✓</div>
                </div>

                <div className="p-3.5 rounded-2xl bg-gradient-to-r from-emerald-500/15 to-cyan-500/15 border border-emerald-400/30 flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <Database className="h-4 w-4 text-emerald-300 shrink-0" />
                    <div>
                      <div className="font-extrabold text-white">0 KB Business Data in Browser</div>
                      <div className="text-[10px] text-slate-300">No localStorage • No sessionStorage • Cloud-only storage</div>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-emerald-500/25 text-emerald-200 font-black text-[10px]">
                    100% Secure
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* SLIDE 11: DEDICATED WHITE-LABEL BRANDING & 12-MODULE SWITCHES */}
          {idx === 10 && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-5 space-y-3.5">
                {[
                  ['100% White-Label Agency Identity', 'Upload your agency logo, color palette, website title, GST/PAN details, and official letterhead headers & footers in seconds.'],
                  ['12 Modular 1-Click Switches', 'Turn individual modules ON or OFF anytime — start simple with RO & Billing, and switch on Payroll or Attendance whenever ready.'],
                  ['Bilingual Team Experience', 'Every staff member can switch cleanly between English and Hindi UI at any time without separate software installations.'],
                ].map(([title, desc]) => (
                  <div key={title} className="p-4 rounded-2xl bg-white/[0.05] border border-white/10">
                    <h3 className="font-extrabold text-sm text-white flex items-center gap-2">
                      <Layers className="h-4 w-4 text-indigo-300 shrink-0" />
                      <span>{title}</span>
                    </h3>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">{desc}</p>
                  </div>
                ))}
              </div>

              {/* 12 Module Toggle Grid Visual */}
              <div className="lg:col-span-7 p-5 rounded-3xl bg-slate-900/75 border border-indigo-400/25 shadow-2xl space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-extrabold text-indigo-200">MD 1-Click Module Matrix (12 Configurable)</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-500/25 text-indigo-200 font-bold">
                    Live Toggles
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px]">
                  {[
                    'Work Orders & PDF',
                    'Auto RO Engine',
                    'Maker-Checker',
                    'Print Follow-Up',
                    '5% GST Billing',
                    'AES-256 Ledger',
                    'Media Master CSV',
                    'Auto RO Email',
                    'Team & RBAC',
                    'GPS Attendance',
                    'Leave Portal',
                    'HR & Payroll',
                  ].map((mod) => (
                    <div key={mod} className="px-3 py-2 rounded-xl bg-white/[0.05] border border-white/10 flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-100 truncate">{mod}</span>
                      <span className="h-3.5 w-6 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 p-0.5 flex justify-end shrink-0">
                        <span className="h-2.5 w-2.5 rounded-full bg-white" />
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* SLIDE 12: LIVE INTERACTIVE DEMO & ONBOARDING */}
          {idx === 11 && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-5 rounded-2xl bg-white/[0.05] border border-white/10 space-y-2">
                  <h3 className="font-extrabold text-base text-white">⚡ Minutes to Go Live</h3>
                  <ul className="text-xs sm:text-sm text-slate-300 space-y-1.5 list-disc pl-5">
                    <li>Upload your agency logo, brand theme, and official letterhead assets.</li>
                    <li>Bulk-import your newspaper contacts and rate cards via CSV.</li>
                    <li>Configure your agency&apos;s official dispatch email inside Admin Settings.</li>
                  </ul>
                </div>
                <div className="p-5 rounded-2xl bg-white/[0.05] border border-white/10 space-y-2">
                  <h3 className="font-extrabold text-base text-white">📱 Ready for Leaders &amp; Field Teams</h3>
                  <ul className="text-xs sm:text-sm text-slate-300 space-y-1.5 list-disc pl-5">
                    <li>Executive dashboards, charts, and AES-256 profit insights for MD.</li>
                    <li>Fast mobile interface for GPS selfie attendance and RO approvals.</li>
                    <li>Instant 1-click demo login across all 4 roles for client walkthroughs.</li>
                  </ul>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-gradient-to-r from-indigo-600/30 via-purple-600/25 to-pink-600/25 border border-white/20 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="text-base font-black text-white">Ready to Explore Live or Sign In?</div>
                  <div className="text-xs text-slate-200 mt-0.5">
                    Test-drive MD, Branch Manager, Media Manager &amp; Accountant portals right now.
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-xs cursor-pointer"
                  >
                    🖨️ Export PDF Deck
                  </button>
                  <Link
                    href="/login"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-indigo-500 via-purple-600 to-pink-600 text-white font-extrabold text-xs sm:text-sm shadow-xl shadow-purple-500/30 active:scale-95 transition"
                  >
                    <span>Proceed to Staff Login</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          )}

          {/* Bottom Controls */}
          <div className="mt-8 pt-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-4 print:hidden">
            <div className="flex items-center gap-1.5 flex-wrap">
              {SLIDES.map((s, i) => (
                <button
                  key={s.shortTitle}
                  type="button"
                  onClick={() => setIdx(i)}
                  aria-label={`Slide ${i + 1}: ${s.shortTitle}`}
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
