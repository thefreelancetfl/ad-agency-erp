'use client';

import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import Link from 'next/link';
import {
  FileText,
  Send,
  PhoneCall,
  TrendingUp,
  Receipt,
  PlusCircle,
  Upload,
  ArrowUpRight,
  ShieldAlert,
  Lock,
  Layers,
  BarChart3,
  PieChart as PieIcon,
  Sparkles,
  CheckCircle2,
  Calendar,
  Building2,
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

  const monthlyData: any[] = data?.charts?.monthlyData || [];
  const newspaperShareData: any[] = data?.charts?.newspaperShareData || [];

  return (
    <DashboardLayout>
      <div className="space-y-4 md:space-y-6">
        {/* Top Executive Action Header (ref_1, ref_2) */}
        <div className="neo-glass-card p-4 md:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="badge-3d-blue px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider">
                INS Standard
              </span>
              <span className="text-[11px] font-bold text-slate-500">DAVP Government Advertising Software</span>
            </div>
            <h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">
              Executive Dashboard
            </h1>
            <p className="text-xs text-slate-500 font-medium">Live operational pulse, billing reconciliation & net profit</p>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
            {(data?.role === 'super_admin' || data?.role === 'operations_manager') && (
              <>
                <Link
                  href="/work-orders/new"
                  className="neo-btn-primary inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold shadow-md cursor-pointer"
                >
                  <PlusCircle className="h-4 w-4" />
                  <span>Intake New Order</span>
                </Link>
                <Link
                  href="/media-master"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold border border-slate-200/80 shadow-2xs transition cursor-pointer"
                >
                  <Upload className="h-4 w-4" />
                  <span>Import Rates</span>
                </Link>
              </>
            )}

            {data?.role === 'staff' && (
              <Link
                href="/staff-tracker"
                className="badge-3d-green inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold shadow-md cursor-pointer"
              >
                <PhoneCall className="h-4 w-4" />
                <span>Call Tracker & Vouchers</span>
              </Link>
            )}

            {data?.role === 'accountant' && (
              <Link
                href="/billing"
                className="badge-3d-blue inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold shadow-md cursor-pointer"
              >
                <Receipt className="h-4 w-4" />
                <span>Government Invoicing</span>
              </Link>
            )}
          </div>
        </div>

        {/* Super Admin / Management Financial KPI Cards (ref_4, ref_9, ref_10) */}
        {data?.role === 'super_admin' && data?.financials && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
            {/* 1. Approved Govt Gross */}
            <div className="neo-glass-card p-4 md:p-5 relative overflow-hidden">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
                  Gross Sanction
                </span>
                <div className="h-7 w-7 rounded-xl badge-3d-blue flex items-center justify-center font-bold text-xs">
                  ₹
                </div>
              </div>
              <div className="text-xl md:text-2xl font-black text-slate-900 mt-2 tracking-tight">
                ₹{data.financials.totalGovtGross.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
              </div>
              <div className="text-[10px] text-slate-400 mt-1 font-semibold">Approved DAVP Gross</div>
            </div>

            {/* 2. Paper Payout */}
            <div className="neo-glass-card p-4 md:p-5 relative overflow-hidden">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
                  Paper Payout
                </span>
                <div className="h-7 w-7 rounded-xl badge-3d-coral flex items-center justify-center font-bold text-xs">
                  ↓
                </div>
              </div>
              <div className="text-xl md:text-2xl font-black text-slate-800 mt-2 tracking-tight">
                ₹{data.financials.totalNewspaperNet.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
              </div>
              <div className="text-[10px] text-slate-400 mt-1 font-semibold">Net payable to papers</div>
            </div>

            {/* 3. Liaison Expenses (AES-256) */}
            <div className="neo-glass-card p-4 md:p-5 relative overflow-hidden border-amber-200/80 bg-gradient-to-br from-amber-50/40 via-white to-amber-100/20">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-extrabold text-amber-800 uppercase tracking-wider flex items-center gap-1">
                  <Lock className="h-2.5 w-2.5" />
                  Liaison (AES)
                </span>
                <div className="h-7 w-7 rounded-xl badge-3d-amber flex items-center justify-center font-bold text-xs">
                  🔒
                </div>
              </div>
              <div className="text-xl md:text-2xl font-black text-amber-950 mt-2 tracking-tight">
                ₹{data.financials.totalConfidential.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
              </div>
              <div className="text-[10px] text-amber-700 mt-1 font-semibold">Hardware Encrypted</div>
            </div>

            {/* 4. Real Net Profit */}
            <div className="neo-glass-card p-4 md:p-5 relative overflow-hidden border-emerald-300/80 bg-gradient-to-br from-emerald-50/50 via-white to-teal-50/30">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-extrabold text-emerald-800 uppercase tracking-wider">
                  Real Net Profit
                </span>
                <div className="h-7 w-7 rounded-xl badge-3d-green flex items-center justify-center font-bold text-xs">
                  ✓
                </div>
              </div>
              <div className="text-xl md:text-2xl font-black text-emerald-700 mt-2 tracking-tight">
                ₹{data.financials.realNetProfit.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
              </div>
              <div className="text-[10px] font-extrabold text-emerald-700 mt-1 flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>Margin: {data.financials.profitMarginPct}%</span>
              </div>
            </div>
          </div>
        )}

        {/* 4 Tactile Operational Metric Widgets with 3D Badges (ref_4, ref_6) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 md:gap-4">
          <div className="neo-glass-card p-4 flex items-center justify-between">
            <div>
              <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Govt Orders</span>
              <div className="text-xl md:text-2xl font-black text-slate-900 mt-1">
                {loading ? '—' : data?.counts?.totalWorkOrders || 0}
              </div>
              <span className="text-[10px] text-blue-600 font-bold">Inward Intake</span>
            </div>
            <div className="h-10 w-10 rounded-2xl badge-3d-blue flex items-center justify-center text-sm font-black shadow-md">
              WO
            </div>
          </div>

          <div className="neo-glass-card p-4 flex items-center justify-between">
            <div>
              <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Agency ROs</span>
              <div className="text-xl md:text-2xl font-black text-slate-900 mt-1">
                {loading ? '—' : data?.counts?.totalRos || 0}
              </div>
              <span className="text-[10px] text-purple-600 font-bold">Issued to Media</span>
            </div>
            <div className="h-10 w-10 rounded-2xl badge-3d-purple flex items-center justify-center text-sm font-black shadow-md">
              RO
            </div>
          </div>

          <div className="neo-glass-card p-4 flex items-center justify-between">
            <div>
              <span className="text-[10px] font-extrabold text-amber-700 uppercase tracking-wider">Pending Calls</span>
              <div className="text-xl md:text-2xl font-black text-amber-700 mt-1">
                {loading ? '—' : data?.counts?.pendingCalls || 0}
              </div>
              <span className="text-[10px] text-amber-600 font-bold">Dialer Awaited</span>
            </div>
            <div className="h-10 w-10 rounded-2xl badge-3d-amber flex items-center justify-center text-sm font-black shadow-md">
              📞
            </div>
          </div>

          <div className="neo-glass-card p-4 flex items-center justify-between">
            <div>
              <span className="text-[10px] font-extrabold text-emerald-700 uppercase tracking-wider">Full Vouchers</span>
              <div className="text-xl md:text-2xl font-black text-emerald-800 mt-1">
                {loading ? '—' : data?.counts?.pendingTearSheets || 0}
              </div>
              <span className="text-[10px] text-emerald-600 font-bold">Hardcopies Awaited</span>
            </div>
            <div className="h-10 w-10 rounded-2xl badge-3d-green flex items-center justify-center text-sm font-black shadow-md">
              🗞
            </div>
          </div>
        </div>

        {/* Charts Section: Bar Chart & Donut Chart (ref_3, ref_9, ref_10) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 md:gap-5">
          {/* Revenue & Profit Bar Chart */}
          <div className="lg:col-span-2 neo-glass-card p-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="h-6 w-6 rounded-lg badge-3d-blue flex items-center justify-center text-white">
                  <BarChart3 className="h-3.5 w-3.5" />
                </div>
                <span className="text-xs font-extrabold text-slate-900 tracking-tight">
                  Monthly Revenue & Agency Profit
                </span>
              </div>
              <span className="badge-3d-blue text-[9px] font-black px-2 py-0.5 rounded-full">
                FY 2026-27
              </span>
            </div>

            <div className="h-56 w-full pt-4">
              {data?.role === 'staff' ? (
                <div className="h-full flex flex-col items-center justify-center text-center text-xs text-slate-400">
                  <Lock className="h-6 w-6 text-slate-300 mb-2" />
                  <p className="font-semibold text-slate-500">Financial revenue analytics are restricted to Management & Finance.</p>
                </div>
              ) : monthlyData.length === 0 ? (
                <div className="h-full flex items-center justify-center text-xs text-slate-400 font-medium">
                  No monthly Release Order revenue recorded yet.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                    <XAxis dataKey="month" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 9, fill: '#64748b' }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${Math.round(v / 1000)}k`} />
                    <Tooltip
                      contentStyle={{ borderRadius: '16px', fontSize: '11px', border: '1px solid rgba(255,255,255,0.9)', boxShadow: '0 10px 25px rgba(0,0,0,0.08)', background: 'rgba(255,255,255,0.95)' }}
                      formatter={(v: any) => [`₹${Number(v).toLocaleString('en-IN')}`, '']}
                    />
                    <Bar dataKey="govtBilling" name="Govt Billing" fill="#0f172a" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="paperPayout" name="Paper Payout" fill="#94a3b8" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="profit" name="Agency Net Profit" fill="#10b981" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Media Share Donut Chart (ref_6, ref_9) */}
          <div className="neo-glass-card p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="h-6 w-6 rounded-lg badge-3d-purple flex items-center justify-center text-white">
                  <PieIcon className="h-3.5 w-3.5" />
                </div>
                <span className="text-xs font-extrabold text-slate-900 tracking-tight">
                  Media Budget Share
                </span>
              </div>
              <span className="text-[10px] font-bold text-slate-400">Top Papers</span>
            </div>

            <div className="h-44 w-full relative flex items-center justify-center">
              {newspaperShareData.length === 0 ? (
                <div className="text-center text-xs text-slate-400 font-medium px-4">
                  No newspaper distribution data recorded yet.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={newspaperShareData} innerRadius={42} outerRadius={68} paddingAngle={4} dataKey="value">
                      {newspaperShareData.map((e, i) => (
                        <Cell key={`c-${i}`} fill={e.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ borderRadius: '12px', fontSize: '10px', border: 'none', boxShadow: '0 4px 14px rgba(0,0,0,0.08)' }}
                      formatter={(v: any) => [`${v}%`, '']}
                    />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>

            <div className="grid grid-cols-2 gap-1.5 text-[10px] pt-2 border-t border-slate-100">
              {newspaperShareData.slice(0, 4).map((item, idx) => (
                <div key={idx} className="flex items-center gap-1.5 truncate">
                  <span className="h-2.5 w-2.5 rounded-full shrink-0 shadow-2xs" style={{ backgroundColor: item.color }} />
                  <span className="truncate text-slate-700 font-semibold">{item.name}</span>
                  <span className="font-extrabold ml-auto">{item.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Work Orders Section: Desktop Table + Mobile Cards (Zero Horizontal Overflow!) */}
        <div className="neo-glass-card overflow-hidden">
          <div className="p-4 md:p-5 border-b border-slate-100 flex items-center justify-between">
            <div>
              <span className="text-sm font-extrabold text-slate-900 block">Recent Government Work Orders</span>
              <span className="text-[11px] text-slate-400 font-medium">Inward sanctions received for media release</span>
            </div>
            <Link
              href="/work-orders"
              className="text-xs font-extrabold text-blue-600 hover:text-blue-800 flex items-center gap-1"
            >
              <span>View All</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* Desktop Table View */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/70 border-b border-slate-100 text-slate-400 uppercase text-[10px] font-extrabold">
                <tr>
                  <th className="px-5 py-3">WO Number</th>
                  <th className="px-5 py-3">Department</th>
                  <th className="px-5 py-3">Release Date</th>
                  <th className="px-5 py-3">Dimensions</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data?.recentWorkOrders?.map((wo: any) => (
                  <tr key={wo.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="px-5 py-3.5 font-bold text-blue-600">
                      <Link href={`/work-orders/${wo.id}`} className="hover:underline">
                        {wo.woNumber}
                      </Link>
                    </td>
                    <td className="px-5 py-3.5 text-slate-900 font-bold max-w-[220px] truncate">{wo.departmentName}</td>
                    <td className="px-5 py-3.5 text-slate-700 font-semibold">{wo.targetDate}</td>
                    <td className="px-5 py-3.5 text-slate-600 font-medium">{wo.widthCm}×{wo.heightCm} cm ({wo.totalSizeSqCm} sq cm)</td>
                    <td className="px-5 py-3.5">
                      <span className="badge-3d-blue px-2.5 py-0.5 rounded-full text-[10px] font-extrabold shadow-2xs">
                        {wo.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Link
                        href={`/work-orders/${wo.id}`}
                        className="text-blue-600 font-extrabold text-xs hover:text-blue-800"
                      >
                        Manage ROs →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Individual Depth Cards (Zero Horizontal Scroll!) */}
          <div className="md:hidden space-y-2.5 p-3">
            {data?.recentWorkOrders?.map((wo: any) => (
              <div key={wo.id} className="p-3.5 rounded-2xl bg-slate-50/80 border border-slate-200/70 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <Link href={`/work-orders/${wo.id}`} className="font-extrabold text-xs text-blue-600">
                    {wo.woNumber}
                  </Link>
                  <span className="badge-3d-blue px-2.5 py-0.5 rounded-full text-[9px] font-black shadow-2xs">
                    {wo.status}
                  </span>
                </div>
                <div className="text-xs font-bold text-slate-900 truncate">{wo.departmentName}</div>
                <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1.5 border-t border-slate-200/60 font-medium">
                  <span>{wo.targetDate}</span>
                  <span>{wo.widthCm}×{wo.heightCm} cm</span>
                  <Link href={`/work-orders/${wo.id}`} className="text-blue-600 font-bold">
                    Open →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
