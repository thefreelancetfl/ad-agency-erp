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

  const monthlyData = [
    { month: 'Jul', govtBilling: 420000, paperPayout: 357000, profit: 63000 },
    { month: 'Aug', govtBilling: 510000, paperPayout: 433500, profit: 76500 },
    { month: 'Sep', govtBilling: 680000, paperPayout: 578000, profit: 102000 },
    { month: 'Oct', govtBilling: 790000, paperPayout: 671500, profit: 118500 },
    { month: 'Nov', govtBilling: 890000, paperPayout: 756500, profit: 133500 },
  ];

  const newspaperShareData = [
    { name: 'Dainik Bhaskar', value: 38, color: '#2563eb' },
    { name: 'Patrika', value: 26, color: '#7c3aed' },
    { name: 'Times of India', value: 18, color: '#06b6d4' },
    { name: 'Nai Dunia', value: 12, color: '#10b981' },
    { name: 'Others', value: 6, color: '#f59e0b' },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-4 md:space-y-6">
        {/* Top Minimal Action Bar */}
        <div className="apple-glass rounded-2xl p-4 md:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-lg md:text-xl font-bold text-slate-900 tracking-tight">
              Dashboard
            </h1>
            <p className="text-xs text-slate-500">Live operational & financial overview</p>
          </div>

          <div className="flex items-center gap-2">
            {(data?.role === 'super_admin' || data?.role === 'operations_manager') && (
              <>
                <Link
                  href="/work-orders/new"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold shadow-xs transition"
                >
                  <PlusCircle className="h-3.5 w-3.5" />
                  <span>New Order</span>
                </Link>
                <Link
                  href="/media-master"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold border border-slate-200 transition"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>Import</span>
                </Link>
              </>
            )}

            {data?.role === 'staff' && (
              <Link
                href="/staff-tracker"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold shadow-xs"
              >
                <PhoneCall className="h-3.5 w-3.5" />
                <span>Call Tracker</span>
              </Link>
            )}

            {data?.role === 'accountant' && (
              <Link
                href="/billing"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold shadow-xs"
              >
                <Receipt className="h-3.5 w-3.5" />
                <span>Invoicing</span>
              </Link>
            )}
          </div>
        </div>

        {/* Super Admin Financial KPI Cards */}
        {data?.role === 'super_admin' && data?.financials && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 md:gap-4">
            <div className="apple-depth-card rounded-2xl p-4">
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Gross Billing
              </div>
              <div className="text-xl md:text-2xl font-black text-slate-900 mt-0.5 tracking-tight">
                ₹{data.financials.totalGovtGross.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
              </div>
              <div className="text-[10px] text-slate-500 mt-1 font-medium">Approved DAVP Gross</div>
            </div>

            <div className="apple-depth-card rounded-2xl p-4">
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Paper Payout
              </div>
              <div className="text-xl md:text-2xl font-black text-slate-800 mt-0.5 tracking-tight">
                ₹{data.financials.totalNewspaperNet.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
              </div>
              <div className="text-[10px] text-slate-500 mt-1 font-medium">Net payable to papers</div>
            </div>

            <div className="apple-depth-card rounded-2xl p-4 border-amber-200/80 bg-gradient-to-br from-amber-50/50 to-amber-100/20">
              <div className="text-[10px] font-bold text-amber-800 uppercase tracking-wider flex items-center gap-1">
                <Lock className="h-2.5 w-2.5 text-amber-600" />
                Liaison (AES)
              </div>
              <div className="text-xl md:text-2xl font-black text-amber-900 mt-0.5 tracking-tight">
                ₹{data.financials.totalConfidential.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
              </div>
              <div className="text-[10px] text-amber-700 mt-1 font-medium">Hardware encrypted</div>
            </div>

            <div className="apple-depth-card rounded-2xl p-4 border-emerald-300/80 bg-gradient-to-br from-emerald-50/50 to-teal-50/30">
              <div className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider">
                Net Profit
              </div>
              <div className="text-xl md:text-2xl font-black text-emerald-700 mt-0.5 tracking-tight">
                ₹{data.financials.realNetProfit.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
              </div>
              <div className="text-[10px] font-bold text-emerald-700 mt-1 flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Margin: {data.financials.profitMarginPct}%
              </div>
            </div>
          </div>
        )}

        {/* Operational Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 md:gap-4">
          <div className="apple-depth-card rounded-2xl p-3.5 md:p-4">
            <span className="text-[10px] font-bold text-slate-400 uppercase">Govt Orders</span>
            <div className="text-lg md:text-xl font-black text-slate-900 mt-0.5">
              {loading ? '—' : data?.counts?.totalWorkOrders || 0}
            </div>
            <span className="text-[10px] text-blue-600 font-medium">Inward Intake</span>
          </div>

          <div className="apple-depth-card rounded-2xl p-3.5 md:p-4">
            <span className="text-[10px] font-bold text-slate-400 uppercase">Agency ROs</span>
            <div className="text-lg md:text-xl font-black text-slate-900 mt-0.5">
              {loading ? '—' : data?.counts?.totalRos || 0}
            </div>
            <span className="text-[10px] text-slate-500 font-medium">Issued to Papers</span>
          </div>

          <div className="apple-depth-card rounded-2xl p-3.5 md:p-4">
            <span className="text-[10px] font-bold text-amber-600 uppercase">Pending Calls</span>
            <div className="text-lg md:text-xl font-black text-amber-600 mt-0.5">
              {loading ? '—' : data?.counts?.pendingCalls || 0}
            </div>
            <span className="text-[10px] text-amber-600 font-medium">Dialer Awaited</span>
          </div>

          <div className="apple-depth-card rounded-2xl p-3.5 md:p-4">
            <span className="text-[10px] font-bold text-purple-600 uppercase">Hardcopy Vouchers</span>
            <div className="text-lg md:text-xl font-black text-purple-700 mt-0.5">
              {loading ? '—' : data?.counts?.pendingTearSheets || 0}
            </div>
            <span className="text-[10px] text-purple-600 font-medium">Full Newspapers Awaited</span>
          </div>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 md:gap-5">
          {/* Bar Chart */}
          <div className="lg:col-span-2 apple-glass rounded-2xl p-4 md:p-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <BarChart3 className="h-3.5 w-3.5 text-blue-600" />
                Monthly Revenue & Profit
              </span>
              <span className="text-[10px] font-semibold text-slate-400">FY 2026</span>
            </div>

            <div className="h-52 w-full pt-3">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                  <XAxis dataKey="month" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 9, fill: '#64748b' }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v / 1000}k`} />
                  <Tooltip
                    contentStyle={{ borderRadius: '12px', fontSize: '11px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}
                    formatter={(v: any) => [`₹${Number(v).toLocaleString('en-IN')}`, '']}
                  />
                  <Bar dataKey="govtBilling" name="Billing" fill="#0f172a" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="paperPayout" name="Payout" fill="#94a3b8" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="profit" name="Profit" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Donut Chart */}
          <div className="apple-glass rounded-2xl p-4 md:p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <PieIcon className="h-3.5 w-3.5 text-purple-600" />
                Media Share
              </span>
            </div>

            <div className="h-44 w-full relative flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={newspaperShareData} innerRadius={42} outerRadius={65} paddingAngle={3} dataKey="value">
                    {newspaperShareData.map((e, i) => (
                      <Cell key={`c-${i}`} fill={e.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '10px' }} formatter={(v: any) => [`${v}%`, '']} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-2 gap-1 text-[10px] pt-1">
              {newspaperShareData.slice(0, 4).map((item, idx) => (
                <div key={idx} className="flex items-center gap-1 truncate">
                  <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                  <span className="truncate text-slate-600">{item.name}</span>
                  <span className="font-bold ml-auto">{item.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Work Orders: Desktop Table + Mobile Cards (Zero Horizontal Overflow!) */}
        <div className="apple-glass rounded-2xl overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-800">Recent Orders</span>
            <Link href="/work-orders" className="text-[11px] font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-0.5">
              View all <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>

          {/* Desktop Table View */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/50 text-slate-400 uppercase text-[10px] font-bold">
                <tr>
                  <th className="px-4 py-2.5">WO Number</th>
                  <th className="px-4 py-2.5">Department</th>
                  <th className="px-4 py-2.5">Release Date</th>
                  <th className="px-4 py-2.5">Size</th>
                  <th className="px-4 py-2.5">Status</th>
                  <th className="px-4 py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data?.recentWorkOrders?.map((wo: any) => (
                  <tr key={wo.id} className="hover:bg-slate-50/50 transition">
                    <td className="px-4 py-3 font-semibold text-blue-600">
                      <Link href={`/work-orders/${wo.id}`}>{wo.woNumber}</Link>
                    </td>
                    <td className="px-4 py-3 text-slate-800 font-medium max-w-[200px] truncate">{wo.departmentName}</td>
                    <td className="px-4 py-3 text-slate-700">{wo.targetDate}</td>
                    <td className="px-4 py-3 text-slate-600">{wo.widthCm}×{wo.heightCm} cm</td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-50 text-blue-700">
                        {wo.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link href={`/work-orders/${wo.id}`} className="text-blue-600 font-medium hover:underline">
                        Open
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Card View (Zero Horizontal Scroll!) */}
          <div className="md:hidden divide-y divide-slate-100">
            {data?.recentWorkOrders?.map((wo: any) => (
              <div key={wo.id} className="p-3.5 space-y-1.5">
                <div className="flex items-center justify-between">
                  <Link href={`/work-orders/${wo.id}`} className="font-bold text-xs text-blue-600">
                    {wo.woNumber}
                  </Link>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-50 text-blue-700">
                    {wo.status}
                  </span>
                </div>
                <div className="text-xs text-slate-800 font-medium truncate">{wo.departmentName}</div>
                <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
                  <span>{wo.targetDate}</span>
                  <span>{wo.widthCm}×{wo.heightCm} cm ({wo.totalSizeSqCm} sq cm)</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
