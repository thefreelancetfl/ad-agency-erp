'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Newspaper,
  ShieldCheck,
  Building2,
  FileCheck2,
  Send,
  Users,
  Award,
  PhoneCall,
  MapPin,
  Mail,
  ChevronRight,
  Sparkles,
  ArrowRight,
  Layers,
  CheckCircle2,
  Globe2,
  BarChart3,
  Lock,
} from 'lucide-react';
import { useLanguage } from '@/lib/i18n';
import { useTheme } from '@/components/ThemeProvider';

export default function AgencyPublicFrontpage() {
  const { lang, toggleLanguage } = useLanguage();
  const { branding } = useTheme();
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [settings, setSettings] = useState<any>(null);

  useEffect(() => {
    // Check if user is already logged in
    fetch('/api/auth/me')
      .then((res) => (res.ok ? res.json() : null))
      .then((d) => {
        if (d && d.user) setCurrentUser(d.user);
      })
      .catch(() => {});

    // Fetch custom agency branding/settings
    fetch('/api/settings')
      .then((res) => (res.ok ? res.json() : null))
      .then((d) => {
        if (d && d.settings) setSettings(d.settings);
      })
      .catch(() => {});
  }, []);

  const rawBrand = branding?.brandName && branding.brandName !== 'National Media ERP' ? branding.brandName : 'Ad Agency Software';
  const agencyName = settings?.agencyLegalName || settings?.agencyName || rawBrand;
  const tagline = settings?.officialTagline || branding?.tagline || 'Government Directorate & CBC/DAVP Empanelled Advertising Agency';
  const phone = settings?.contactPhone || '+91 755 2468000 / +91 98260 12345';
  const email = settings?.officialEmail || 'contact@nationalmedia.in';
  const address = settings?.registeredAddress || 'Plot 42, Zone-1, Press Complex, MP Nagar, Bhopal - 462011';
  const gstin = settings?.gstinNumber || '23AAACR1234F1Z9';

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 selection:bg-purple-500 selection:text-white relative overflow-x-hidden">
      {/* Luxury Ambient Mesh Glows */}
      <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
        <div className="absolute -top-[15%] -left-[10%] w-[65vw] h-[65vw] max-w-[700px] max-h-[700px] rounded-full bg-gradient-to-br from-indigo-600/30 via-purple-600/20 to-transparent blur-[140px]" />
        <div className="absolute top-[30%] -right-[15%] w-[60vw] h-[60vw] max-w-[650px] max-h-[650px] rounded-full bg-gradient-to-bl from-pink-600/25 via-rose-500/15 to-transparent blur-[140px]" />
        <div className="absolute -bottom-[10%] left-[25%] w-[55vw] h-[55vw] max-w-[600px] max-h-[600px] rounded-full bg-gradient-to-tr from-cyan-600/25 via-blue-600/20 to-transparent blur-[140px]" />
      </div>

      {/* 1. TOP HEADER / NAVIGATION */}
      <header className="sticky top-0 z-50 backdrop-blur-2xl bg-slate-950/70 border-b border-white/10 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          {/* Logo & Brand */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="h-10 w-10 rounded-2xl bg-gradient-to-tr from-indigo-500 to-purple-600 p-0.5 shadow-lg shadow-indigo-500/30 flex items-center justify-center text-white font-black overflow-hidden group-hover:scale-105 transition-transform">
              <Newspaper className="h-5 w-5 text-white" />
            </div>
            <div>
              <div className="font-black text-sm sm:text-base tracking-tight text-white flex items-center gap-2">
                <span>{agencyName}</span>
                <span className="hidden md:inline-flex text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  INS Accredited
                </span>
              </div>
              <div className="text-[11px] text-slate-400 truncate max-w-[240px] sm:max-w-md hidden sm:block">
                {tagline}
              </div>
            </div>
          </Link>

          {/* Right Header Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/pitch"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-indigo-200 font-bold text-xs border border-white/15 transition"
            >
              <span>{lang === 'hi' ? 'प्रजेंटेशन डेक' : 'Pitch Deck'}</span>
            </Link>

            {/* Clean Language Selector (No Google icon, No brackets) */}
            <button
              onClick={toggleLanguage}
              className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-black text-xs transition active:scale-95 cursor-pointer border border-white/15 shadow-xs"
              title="Toggle Language"
            >
              <span>{lang === 'en' ? 'हिन्दी' : 'English'}</span>
            </button>

            {/* Direct Login or Dashboard Link */}
            {currentUser ? (
              <Link
                href="/dashboard"
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-extrabold text-xs shadow-lg shadow-emerald-500/25 flex items-center gap-1.5 active:scale-95 transition"
              >
                <span>{lang === 'hi' ? 'एजेंसी डैशबोर्ड' : 'Agency Dashboard'}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            ) : (
              <Link
                href="/login"
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-500 via-purple-600 to-pink-600 hover:opacity-95 text-white font-extrabold text-xs shadow-lg shadow-purple-500/25 flex items-center gap-1.5 active:scale-95 transition"
              >
                <span>{lang === 'hi' ? 'स्टाफ लॉगिन' : 'Staff Login'}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* 2. HERO SECTION */}
      <section className="relative pt-16 pb-20 md:pt-24 md:pb-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-center">
        {/* Accreditation Pill */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/20 shadow-md backdrop-blur-md mb-6">
          <Sparkles className="h-3.5 w-3.5 text-amber-400" />
          <span className="text-[11px] sm:text-xs font-bold text-slate-200">
            {lang === 'hi'
              ? '★ म.प्र. शासन जनसंपर्क (DIPR) एवं भारत सरकार CBC/DAVP द्वारा मान्यता प्राप्त'
              : '★ Empanelled with State DIPR & Central Bureau of Communication (CBC / DAVP)'}
          </span>
        </div>

        {/* Main Title */}
        <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white max-w-5xl mx-auto leading-tight sm:leading-tight">
          {lang === 'hi' ? (
            <>
              सरकारी विज्ञप्ति, निविदा एवं <br className="hidden sm:inline" />
              <span className="bg-gradient-to-r from-indigo-400 via-purple-300 to-pink-400 bg-clip-text text-transparent">
                मल्टी-मीडिया विज्ञापन समाधान
              </span>
            </>
          ) : (
            <>
              Premier Government & <br className="hidden sm:inline" />
              <span className="bg-gradient-to-r from-indigo-400 via-purple-300 to-pink-400 bg-clip-text text-transparent">
                Commercial Media Operations
              </span>
            </>
          )}
        </h1>

        {/* Subtitle */}
        <p className="mt-5 text-sm sm:text-lg text-slate-300 max-w-3xl mx-auto font-normal leading-relaxed">
          {lang === 'hi'
            ? 'भारत भर के प्रमुख समाचार पत्रों, टीवी, रेडियो एवं आउटडोर में सरकारी निविदा, जन-कल्याणकारी अभियान एवं वाणिज्यिक विज्ञापनों का तीव्र, पारदर्शी और सटीक प्रकाशन।'
            : 'Specialized in Directorate of Information & Public Relations (DIPR) campaigns, statutory tender notices, multi-edition print releases, and turnkey media operations across 500+ empanelled newspapers.'}
        </p>

        {/* Action Buttons */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5">
          <Link
            href="/login"
            className="w-full sm:w-auto px-7 py-3.5 rounded-2xl bg-gradient-to-r from-indigo-500 via-purple-600 to-pink-600 hover:shadow-purple-500/30 text-white font-extrabold text-sm shadow-xl flex items-center justify-center gap-2 active:scale-95 transition"
          >
            <span>{lang === 'hi' ? 'एजेंसी पोर्टल खोलें' : 'Open Agency Portal'}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/pitch"
            className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-white/10 hover:bg-white/15 text-white font-bold text-sm border border-white/20 backdrop-blur-md transition flex items-center justify-center gap-2"
          >
            <span>{lang === 'hi' ? 'प्रजेंटेशन डेक देखें' : 'View Pitch Deck'}</span>
            <ChevronRight className="h-4 w-4 text-slate-400" />
          </Link>
        </div>

        {/* Trust Badges Bar */}
        <div className="mt-14 pt-8 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-4xl mx-auto">
          <div className="p-3 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xs">
            <div className="text-2xl sm:text-3xl font-black text-indigo-400">25+</div>
            <div className="text-[11px] font-semibold text-slate-400 mt-0.5">
              {lang === 'hi' ? 'वर्षों का विश्वास' : 'Years of Trust'}
            </div>
          </div>
          <div className="p-3 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xs">
            <div className="text-2xl sm:text-3xl font-black text-purple-400">500+</div>
            <div className="text-[11px] font-semibold text-slate-400 mt-0.5">
              {lang === 'hi' ? 'दैनिक समाचार पत्र' : 'Empanelled Papers'}
            </div>
          </div>
          <div className="p-3 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xs">
            <div className="text-2xl sm:text-3xl font-black text-pink-400">10,000+</div>
            <div className="text-[11px] font-semibold text-slate-400 mt-0.5">
              {lang === 'hi' ? 'आरओ रिलीज ऑर्डर्स' : 'ROs Dispatched'}
            </div>
          </div>
          <div className="p-3 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xs">
            <div className="text-2xl sm:text-3xl font-black text-emerald-400">100%</div>
            <div className="text-[11px] font-semibold text-slate-400 mt-0.5">
              {lang === 'hi' ? 'सरकारी ऑडिट कंप्लायंस' : 'Audit Compliance'}
            </div>
          </div>
        </div>
      </section>

      {/* 3. AGENCY OPERATIONAL HIERARCHY / STRUCTURE */}
      <section className="py-16 md:py-24 bg-slate-900/60 border-y border-white/10 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-14">
            <div className="text-xs font-black text-indigo-400 uppercase tracking-widest mb-2">
              {lang === 'hi' ? 'संगठनात्मक संरचना' : 'Operational Architecture'}
            </div>
            <h2 className="text-2xl sm:text-4xl font-black text-white">
              {lang === 'hi' ? 'एजेंसी कार्यप्रणाली एवं पदानुक्रम' : 'Agency Structure & Role Governance'}
            </h2>
            <p className="mt-3 text-xs sm:text-sm text-slate-300">
              {lang === 'hi'
                ? 'सरकारी कार्य-आदेशों से लेकर समाचार पत्र प्रकाशन व बिलिंग तक त्रिस्तरीय पारदर्शी व्यवस्था।'
                : 'A disciplined multi-tier operational matrix designed for high-stakes Directorate and CBC releases.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* 1. MD */}
            <div className="p-5 rounded-3xl bg-gradient-to-b from-purple-900/40 via-purple-950/20 to-slate-900/40 border border-purple-500/30 backdrop-blur-xl relative overflow-hidden group hover:border-purple-500/60 transition-all">
              <div className="h-10 w-10 rounded-2xl bg-purple-500/20 border border-purple-500/40 text-purple-300 flex items-center justify-center font-black mb-4">
                👑
              </div>
              <div className="text-xs font-bold text-purple-400 uppercase tracking-wider">Apex Leadership</div>
              <h3 className="text-lg font-black text-white mt-1">
                {lang === 'hi' ? 'एमडी (MD)' : 'MD (Managing Director)'}
              </h3>
              <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                {lang === 'hi'
                  ? 'संस्था का सर्वोच्च प्रबंधन, शासकीय विभागों से संपर्क, वित्तीय नियंत्रण एवं गोपनीय लेजर।'
                  : 'Highest governance, Directorate liaisons, strategic expansion, and encrypted financial oversight.'}
              </p>
            </div>

            {/* 2. Branch Manager */}
            <div className="p-5 rounded-3xl bg-gradient-to-b from-blue-900/40 via-blue-950/20 to-slate-900/40 border border-blue-500/30 backdrop-blur-xl relative overflow-hidden group hover:border-blue-500/60 transition-all">
              <div className="h-10 w-10 rounded-2xl bg-blue-500/20 border border-blue-500/40 text-blue-300 flex items-center justify-center font-black mb-4">
                🏢
              </div>
              <div className="text-xs font-bold text-blue-400 uppercase tracking-wider">Regional Control</div>
              <h3 className="text-lg font-black text-white mt-1">
                {lang === 'hi' ? 'ब्रांच मैनेजर' : 'Branch Manager'}
              </h3>
              <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                {lang === 'hi'
                  ? 'स्थान-वार क्षेत्रीय शाखाओं का संचालन, सरकारी वर्क आर्डर इनटेक व स्थानीय अखबार समन्वय।'
                  : 'Location-specific branch management, regional sanction intake, and newspaper publisher coordination.'}
              </p>
            </div>

            {/* 3. Media Manager */}
            <div className="p-5 rounded-3xl bg-gradient-to-b from-emerald-900/40 via-emerald-950/20 to-slate-900/40 border border-emerald-500/30 backdrop-blur-xl relative overflow-hidden group hover:border-emerald-500/60 transition-all">
              <div className="h-10 w-10 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 flex items-center justify-center font-black mb-4">
                📰
              </div>
              <div className="text-xs font-bold text-emerald-400 uppercase tracking-wider">Operations Core</div>
              <h3 className="text-lg font-black text-white mt-1">
                {lang === 'hi' ? 'मीडिया मैनेजर' : 'Media Manager'}
              </h3>
              <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                {lang === 'hi'
                  ? 'डीअवपी दरों की गणना, रिलीज आर्डर (RO) निर्माण, चेकिंग, अखबार वाउचर व प्रूफ सत्यापन।'
                  : 'DAVP rate card application, Release Order (RO) creation, pre-dispatch verification, and tear-sheets.'}
              </p>
            </div>

            {/* 4. Accountant */}
            <div className="p-5 rounded-3xl bg-gradient-to-b from-amber-900/40 via-amber-950/20 to-slate-900/40 border border-amber-500/30 backdrop-blur-xl relative overflow-hidden group hover:border-amber-500/60 transition-all">
              <div className="h-10 w-10 rounded-2xl bg-amber-500/20 border border-amber-500/40 text-amber-300 flex items-center justify-center font-black mb-4">
                📊
              </div>
              <div className="text-xs font-bold text-amber-400 uppercase tracking-wider">Finance & GST</div>
              <h3 className="text-lg font-black text-white mt-1">
                {lang === 'hi' ? 'अकाउंटेंट' : 'Accountant'}
              </h3>
              <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                {lang === 'hi'
                  ? '5% जीएसटी इनवॉइसिंग, सरकारी सबमिशन डोजियर, समाचार पत्र भुगतान एवं ऑडिट निपटारा।'
                  : '5% GST invoice generation, government submission dossiers, publisher disbursements, and audit trails.'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. SERVICES & CAPABILITIES */}
      <section id="services" className="py-16 md:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="text-xs font-black text-pink-400 uppercase tracking-widest mb-2">
            {lang === 'hi' ? 'हमारी सेवाएं' : 'Core Services'}
          </div>
          <h2 className="text-2xl sm:text-4xl font-black text-white">
            {lang === 'hi' ? 'पूर्ण मीडिया प्लानिंग एवं प्रचार सेवाएं' : 'Turnkey Government & Corporate Solutions'}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-md space-y-3">
            <div className="h-12 w-12 rounded-2xl bg-indigo-500/20 border border-indigo-500/30 text-indigo-400 flex items-center justify-center font-black">
              <Newspaper className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-black text-white">
              {lang === 'hi' ? 'प्रिंट मीडिया एवं निविदा सूचना' : 'Print Media & Tender Notices'}
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              {lang === 'hi'
                ? 'दैनिक भास्कर, पत्रिका, टाइम्स ऑफ इंडिया, नवभारत सहित 500+ अखबारों में 1-कॉलम से फुल-पेज निविदा व अभियान।'
                : 'DAVP rate compliant statutory tenders, notifications, and commercial spreads in all leading national broadsheets.'}
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-md space-y-3">
            <div className="h-12 w-12 rounded-2xl bg-purple-500/20 border border-purple-500/30 text-purple-400 flex items-center justify-center font-black">
              <Building2 className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-black text-white">
              {lang === 'hi' ? 'आउटडोर एवं होर्डिंग्स (OOH)' : 'Outdoor Advertising (OOH)'}
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              {lang === 'hi'
                ? 'प्रमुख शहरों में प्राइम लोकेशन यूनिपोल, बस शेल्टर, रेलवे स्टेशन एवं मेट्रो पिलर ब्रांडिंग।'
                : 'Prime highway gantries, municipal transit shelters, metro corridors, and high-visibility digital LED billboards.'}
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-md space-y-3">
            <div className="h-12 w-12 rounded-2xl bg-pink-500/20 border border-pink-500/30 text-pink-400 flex items-center justify-center font-black">
              <Globe2 className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-black text-white">
              {lang === 'hi' ? 'डिजिटल पीआर एवं सोशल मीडिया' : 'Digital PR & Electronic Broadcast'}
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              {lang === 'hi'
                ? 'दूरदर्शन, एफएम रेडियो जिंगल्स, यूट्यूब एवं सोशल मीडिया पर राज्य सरकार के कल्याणकारी अभियानों का प्रसारण।'
                : 'Strategic electronic spots on TV, AIR/FM channels, alongside targeted digital campaigns for massive citizen reach.'}
            </p>
          </div>
        </div>
      </section>

      {/* 5. FOOTER & CONTACT */}
      <footer className="border-t border-white/10 bg-slate-950/80 pt-12 pb-10 text-xs text-slate-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-white/10">
            {/* Col 1 */}
            <div className="space-y-3 md:col-span-2">
              <div className="flex items-center gap-2">
                <div className="h-7 w-7 rounded-xl bg-indigo-500 text-white flex items-center justify-center font-bold">
                  <Newspaper className="h-4 w-4" />
                </div>
                <span className="font-black text-white text-sm">{agencyName}</span>
              </div>
              <p className="text-slate-400 max-w-md text-xs leading-relaxed">
                {tagline}
              </p>
              <div className="text-[11px] text-slate-500 font-mono">
                GSTIN: {gstin} · Directorate & INS Empanelled
              </div>
            </div>

            {/* Col 2 */}
            <div className="space-y-2">
              <div className="font-bold text-white text-xs uppercase tracking-wider">
                {lang === 'hi' ? 'संपर्क सूत्र' : 'Contact Details'}
              </div>
              <div className="flex items-start gap-2 text-slate-300">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-indigo-400 mt-0.5" />
                <span>{address}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-300">
                <PhoneCall className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                <span>{phone}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-300">
                <Mail className="h-3.5 w-3.5 shrink-0 text-pink-400" />
                <span>{email}</span>
              </div>
            </div>

            {/* Col 3 */}
            <div className="space-y-2">
              <div className="font-bold text-white text-xs uppercase tracking-wider">
                {lang === 'hi' ? 'एजेंसी पोर्टल' : 'Agency Workspace'}
              </div>
              <p className="text-slate-400 text-xs">
                {lang === 'hi'
                  ? 'अधिकृत कर्मचारियों एवं प्रबंधकों के लिए एड एजेंसी सॉफ्टवेयर।'
                  : 'Authorized personnel portal for sanction intake, RO matrix & billing.'}
              </p>
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs transition"
              >
                <span>{lang === 'hi' ? 'कर्मचारी लॉगिन' : 'Staff Login'}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-slate-500 text-[11px]">
            <div>© {new Date().getFullYear()} {agencyName}. All rights reserved.</div>
            <div>Single-Tenant VPS Architecture · AES-256 Protected</div>
          </div>
        </div>
      </footer>
    </div>
  );
}
