'use client';

import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import Link from 'next/link';
import {
  FileText,
  Send,
  PhoneCall,
  CheckCircle2,
  TrendingUp,
  Receipt,
  PlusCircle,
  Upload,
  ArrowUpRight,
  ShieldAlert,
  Lock,
  Layers,
  Sparkles,
  PieChart as PieIcon,
  BarChart3,
  Calendar,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';

export default function DashboardHome() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/dashboard/stats')
      .then((res) => res.json())
      .then((res) => setData(res))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  // Sample monthly comparative analytics for the Bar Chart
  const monthlyData = [
    { month: 'जुलाई', govtBilling: 420000, paperPayout: 357000, profit: 63000 },
    { month: 'अगस्त', govtBilling: 510000, paperPayout: 433500, profit: 76500 },
    { month: 'सितंबर', govtBilling: 680000, paperPayout: 578000, profit: 102000 },
    { month: 'अक्टूबर', govtBilling: 790000, paperPayout: 671500, profit: 118500 },
    { month: 'नवंबर (चालू)', govtBilling: 890000, paperPayout: 756500, profit: 133500 },
  ];

  // Distribution by Newspaper for Donut Chart
  const newspaperShareData = [
    { name: 'दैनिक भास्कर', value: 38, color: '#3b82f6' },
    { name: 'पत्रिका', value: 26, color: '#8b5cf6' },
    { name: 'The Times of India', value: 18, color: '#06b6d4' },
    { name: 'नईदुनिया', value: 12, color: '#10b981' },
    { name: 'अन्य / सहारा', value: 6, color: '#f59e0b' },
  ];

  // Language Breakdown Data
  const languageData = [
    { name: 'हिंदी (Hindi)', value: 68, color: '#2563eb' },
    { name: 'अंग्रेजी (English)', value: 22, color: '#7c3aed' },
    { name: 'उर्दू (Urdu)', value: 10, color: '#059669' },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Apple-style Frosted Hero Banner */}
        <div className="apple-glass rounded-3xl p-6 md:p-8 relative overflow-hidden border border-white/80 shadow-lg shadow-blue-500/5">
          <div className="absolute top-0 right-0 -mt-10 -mr-10 h-64 w-64 rounded-full bg-gradient-to-br from-blue-400/20 to-purple-400/10 blur-3xl pointer-events-none" />

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 relative z-10">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200/60 mb-2">
                <Sparkles className="h-3.5 w-3.5 text-blue-600" />
                <span>सरकारी विज्ञापन ऑटोमेशन केंद्र</span>
              </div>
              <h2 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
                एजेंसी ऑपरेशंस व रेवेन्यू डैशबोर्ड
              </h2>
              <p className="text-xs md:text-sm text-slate-500 mt-1 max-w-xl">
                कार्य आदेश (WO), DAVP दर परिकलन, रिलीज़ ऑर्डर (RO) जेनरेशन, मेकर-चेकर डिस्पैच व वित्तीय लेजर
              </p>
            </div>

            {/* Quick Action Buttons */}
            <div className="flex flex-wrap items-center gap-2.5">
              {(data?.role === 'super_admin' || data?.role === 'operations_manager') && (
                <>
                  <Link
                    href="/work-orders/new"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs md:text-sm font-bold shadow-md shadow-blue-500/20 apple-card-hover transition"
                  >
                    <PlusCircle className="h-4 w-4" />
                    नया वर्क ऑर्डर
                  </Link>
                  <Link
                    href="/media-master"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white/80 hover:bg-white text-slate-800 text-xs md:text-sm font-bold border border-slate-200/80 shadow-xs apple-card-hover transition"
                  >
                    <Upload className="h-4 w-4 text-slate-600" />
                    DAVP रेट इम्पोर्ट
                  </Link>
                </>
              )}

              {data?.role === 'staff' && (
                <Link
                  href="/staff-tracker"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs md:text-sm font-bold shadow-md shadow-emerald-500/20 apple-card-hover transition"
                >
                  <PhoneCall className="h-4 w-4" />
                  कॉलिंग ट्रैकर खोलें
                </Link>
              )}

              {data?.role === 'accountant' && (
                <Link
                  href="/billing"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-xs md:text-sm font-bold shadow-md shadow-blue-500/20 apple-card-hover transition"
                >
                  <Receipt className="h-4 w-4" />
                  सरकारी देयक तैयार करें
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Super Admin Financial Apple Metric Cards */}
        {data?.role === 'super_admin' && data?.financials && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* 1. Total Govt Billing */}
            <div className="apple-glass rounded-3xl p-5 border border-white/80 apple-card-hover">
              <div className="flex items-center justify-between text-slate-500 mb-3">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                  कुल सरकारी बिलिंग
                </span>
                <div className="h-9 w-9 rounded-2xl bg-blue-500/10 text-blue-600 flex items-center justify-center">
                  <Receipt className="h-4 w-4" />
                </div>
              </div>
              <div className="text-2xl font-black text-slate-900 tracking-tight">
                ₹{data.financials.totalGovtGross.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </div>
              <div className="text-[11px] font-medium text-slate-500 mt-1 flex items-center gap-1">
                <span>स्वीकृत DAVP ग्रॉस राशि</span>
              </div>
            </div>

            {/* 2. Newspaper Net Payout */}
            <div className="apple-glass rounded-3xl p-5 border border-white/80 apple-card-hover">
              <div className="flex items-center justify-between text-slate-500 mb-3">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                  अखबारों का भुगतान
                </span>
                <div className="h-9 w-9 rounded-2xl bg-indigo-500/10 text-indigo-600 flex items-center justify-center">
                  <Layers className="h-4 w-4" />
                </div>
              </div>
              <div className="text-2xl font-black text-slate-800 tracking-tight">
                ₹{data.financials.totalNewspaperNet.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </div>
              <div className="text-[11px] font-medium text-slate-500 mt-1">
                15% एजेंसी डिस्काउंट उपरांत देय
              </div>
            </div>

            {/* 3. Confidential Liaison Expenses */}
            <div className="apple-glass rounded-3xl p-5 border border-amber-200/60 bg-gradient-to-br from-amber-50/40 to-amber-100/20 apple-card-hover">
              <div className="flex items-center justify-between text-amber-900 mb-3">
                <span className="text-[11px] font-extrabold uppercase tracking-wider flex items-center gap-1">
                  <Lock className="h-3 w-3 text-amber-600" />
                  गोपनीय समन्वय खर्च
                </span>
                <div className="h-9 w-9 rounded-2xl bg-amber-500/10 text-amber-700 flex items-center justify-center">
                  <ShieldAlert className="h-4 w-4" />
                </div>
              </div>
              <div className="text-2xl font-black text-amber-900 tracking-tight">
                ₹{data.financials.totalConfidential.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </div>
              <div className="text-[11px] font-bold text-amber-700 mt-1">
                AES-256 सुरक्षित लेजर
              </div>
            </div>

            {/* 4. Real Net Profit */}
            <div className="apple-glass rounded-3xl p-5 border border-emerald-300/60 bg-gradient-to-br from-emerald-50/40 to-teal-50/20 apple-card-hover">
              <div className="flex items-center justify-between text-emerald-900 mb-3">
                <span className="text-[11px] font-extrabold uppercase tracking-wider">
                  वास्तविक शुद्ध लाभ (Net Profit)
                </span>
                <div className="h-9 w-9 rounded-2xl bg-emerald-500/10 text-emerald-700 flex items-center justify-center">
                  <TrendingUp className="h-4 w-4" />
                </div>
              </div>
              <div className="text-2xl font-black text-emerald-700 tracking-tight">
                ₹{data.financials.realNetProfit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </div>
              <div className="text-[11px] font-bold text-emerald-700 mt-1 flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                शुद्ध मुनाफा मार्जिन: {data.financials.profitMarginPct}%
              </div>
            </div>
          </div>
        )}

        {/* Operational Flow Pills */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          <div className="apple-glass rounded-2xl p-4 border border-white/80 apple-card-hover">
            <div className="text-[11px] font-bold text-slate-500 uppercase">कुल वर्क ऑर्डर</div>
            <div className="text-xl font-black text-slate-900 mt-1">
              {loading ? '...' : data?.counts?.totalWorkOrders || 0}
            </div>
            <div className="text-[10px] text-blue-600 font-bold mt-1">सक्रिय सरकारी आदेश</div>
          </div>

          <div className="apple-glass rounded-2xl p-4 border border-white/80 apple-card-hover">
            <div className="text-[11px] font-bold text-slate-500 uppercase">कुल रिलीज़ ऑर्डर (RO)</div>
            <div className="text-xl font-black text-slate-900 mt-1">
              {loading ? '...' : data?.counts?.totalRos || 0}
            </div>
            <div className="text-[10px] text-slate-500 font-medium mt-1">अखबारवार आवंटन</div>
          </div>

          <div className="apple-glass rounded-2xl p-4 border border-white/80 apple-card-hover">
            <div className="text-[11px] font-bold text-slate-500 uppercase">पेंडिंग फोन कॉल</div>
            <div className="text-xl font-black text-amber-600 mt-1">
              {loading ? '...' : data?.counts?.pendingCalls || 0}
            </div>
            <div className="text-[10px] text-amber-700 font-bold mt-1">स्टाफ फॉलो-अप शेष</div>
          </div>

          <div className="apple-glass rounded-2xl p-4 border border-white/80 apple-card-hover">
            <div className="text-[11px] font-bold text-slate-500 uppercase">कटिंग सत्यापन शेष</div>
            <div className="text-xl font-black text-red-600 mt-1">
              {loading ? '...' : data?.counts?.pendingTearSheets || 0}
            </div>
            <div className="text-[10px] text-red-600 font-bold mt-1">Tear Sheets लंबित</div>
          </div>
        </div>

        {/* Interactive Charts Section (Apple Style) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 1. Bar Chart: Monthly Financial Performance */}
          <div className="lg:col-span-2 apple-glass rounded-3xl p-5 md:p-6 border border-white/80 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200/60 pb-3">
              <div>
                <h3 className="text-sm md:text-base font-extrabold text-slate-900 flex items-center gap-2">
                  <BarChart3 className="h-4 w-4 text-blue-600" />
                  मासिक सरकारी बिलिंग, भुगतान व एजेंसी मुनाफा
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  सरकारी बिलिंग (Gross), अखबार भुगतान (Net) और एजेंसी कमीशन का तुलनात्मक बार चार्ट
                </p>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                FY 2026-27
              </span>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} tickFormatter={(val) => `₹${val / 1000}k`} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(255, 255, 255, 0.95)',
                      backdropFilter: 'blur(10px)',
                      borderRadius: '16px',
                      border: '1px solid rgba(226, 232, 240, 0.8)',
                      boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)',
                      fontSize: '12px',
                    }}
                    formatter={(val: any) => [`₹${Number(val).toLocaleString('en-IN')}`, '']}
                  />
                  <Bar dataKey="govtBilling" name="कुल बिलिंग" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="paperPayout" name="अखबार भुगतान" fill="#818cf8" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="profit" name="एजेंसी मुनाफा" fill="#10b981" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-6 pt-2 text-xs font-semibold">
              <div className="flex items-center gap-1.5 text-slate-700">
                <span className="h-3 w-3 rounded-md bg-blue-500" />
                <span>कुल सरकारी बिलिंग</span>
              </div>
              <div className="flex items-center gap-1.5 text-slate-700">
                <span className="h-3 w-3 rounded-md bg-indigo-400" />
                <span>अखबारों का भुगतान</span>
              </div>
              <div className="flex items-center gap-1.5 text-slate-700">
                <span className="h-3 w-3 rounded-md bg-emerald-500" />
                <span>शुद्ध एजेंसी कमीशन</span>
              </div>
            </div>
          </div>

          {/* 2. Donut Chart: Newspaper Volume Allocation */}
          <div className="apple-glass rounded-3xl p-5 md:p-6 border border-white/80 shadow-xs flex flex-col justify-between space-y-4">
            <div className="border-b border-slate-200/60 pb-3">
              <h3 className="text-sm md:text-base font-extrabold text-slate-900 flex items-center gap-2">
                <PieIcon className="h-4 w-4 text-purple-600" />
                अखबारवार आवंटन (Donut Chart)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                प्रमुख समाचार पत्रों में बजट प्रतिशत का हिस्सा
              </p>
            </div>

            <div className="h-52 w-full relative flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={newspaperShareData}
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {newspaperShareData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(255, 255, 255, 0.95)',
                      borderRadius: '12px',
                      fontSize: '11px',
                    }}
                    formatter={(val: any) => [`${val}% बजट`, '']}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute text-center pointer-events-none">
                <div className="text-xs font-bold text-slate-400">प्रमुख</div>
                <div className="text-base font-black text-slate-800">5 अखबार</div>
              </div>
            </div>

            <div className="space-y-1.5 pt-2">
              {newspaperShareData.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="font-medium text-slate-700">{item.name}</span>
                  </div>
                  <span className="font-bold text-slate-900">{item.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Maker-Checker Alert Banner if emails queued */}
        {(data?.role === 'super_admin' || data?.role === 'operations_manager') && data?.counts?.queuedEmails > 0 && (
          <div className="apple-glass rounded-3xl p-5 border border-blue-200/80 bg-gradient-to-r from-blue-50/70 to-indigo-50/70 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="h-11 w-11 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-md shadow-blue-500/20 shrink-0">
                <Send className="h-5 w-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-blue-950">
                  {data.counts.queuedEmails} रिलीज़ ऑर्डर 'मेकर-चेकर' सत्यापन एवं प्रेषण हेतु तैयार हैं
                </h4>
                <p className="text-xs text-blue-800/80 mt-0.5">
                  अखबारों को ईमेल भेजने से पहले RO नंबर, सही भाषा क्रिएटिव और ईमेल आईडी की जांच करें।
                </p>
              </div>
            </div>
            <Link
              href="/maker-checker"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md shadow-blue-500/20 shrink-0 apple-card-hover transition"
            >
              सत्यापित करें और भेजें
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        )}

        {/* Recent Work Orders Section (Apple Glass Table) */}
        <div className="apple-glass rounded-3xl border border-white/80 shadow-xs overflow-hidden">
          <div className="p-5 border-b border-slate-200/60 flex items-center justify-between">
            <div>
              <h3 className="text-base font-extrabold text-slate-900">हालिया सरकारी वर्क ऑर्डर</h3>
              <p className="text-xs text-slate-500 mt-0.5">नवीनतम पंजीकृत विज्ञापन अभियान</p>
            </div>
            <Link
              href="/work-orders"
              className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1"
            >
              सभी देखें
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs md:text-sm">
              <thead className="bg-slate-100/50 border-b border-slate-200/60 text-slate-600 uppercase text-[10px] font-extrabold tracking-wider">
                <tr>
                  <th className="px-5 py-3.5">वर्क ऑर्डर संख्या</th>
                  <th className="px-5 py-3.5">सरकारी विभाग</th>
                  <th className="px-5 py-3.5">विज्ञापन विषय</th>
                  <th className="px-5 py-3.5">प्रकाशन तिथि</th>
                  <th className="px-5 py-3.5">साइज</th>
                  <th className="px-5 py-3.5">स्थिति</th>
                  <th className="px-5 py-3.5 text-right">कार्यवाही</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/50">
                {data?.recentWorkOrders?.map((wo: any) => (
                  <tr key={wo.id} className="hover:bg-white/60 transition">
                    <td className="px-5 py-4 font-bold text-blue-600">
                      <Link href={`/work-orders/${wo.id}`}>{wo.woNumber}</Link>
                    </td>
                    <td className="px-5 py-4 text-slate-800 font-semibold">{wo.departmentName}</td>
                    <td className="px-5 py-4 text-slate-600 max-w-xs truncate">{wo.subject}</td>
                    <td className="px-5 py-4 text-slate-800 font-bold whitespace-nowrap">{wo.targetDate}</td>
                    <td className="px-5 py-4 text-slate-600">{wo.widthCm} × {wo.heightCm} सेमी</td>
                    <td className="px-5 py-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-100/80 text-blue-800 border border-blue-200/60">
                        {wo.status === 'ro_generated' ? 'RO तैयार' : wo.status === 'dispatched' ? 'ईमेल प्रेषित' : wo.status}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Link
                        href={`/work-orders/${wo.id}`}
                        className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-800"
                      >
                        विवरण खोलें
                        <ArrowUpRight className="h-3 w-3" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
