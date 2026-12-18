'use client';

import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { SkeletonTable, SkeletonCards } from '@/components/Skeleton';
import Link from 'next/link';
import { PlusCircle, Search, FileDown, ArrowUpRight, Calendar, Layers } from 'lucide-react';

export default function WorkOrdersListPage() {
  const [workOrders, setWorkOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetch('/api/work-orders')
      .then((res) => res.json())
      .then((data) => setWorkOrders(data.workOrders || []))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const filtered = workOrders.filter(
    (wo) =>
      wo.woNumber.toLowerCase().includes(search.toLowerCase()) ||
      wo.departmentName.toLowerCase().includes(search.toLowerCase()) ||
      wo.subject.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <DashboardLayout>
      <div className="space-y-4 md:space-y-6">
        {/* Header with macOS Traffic Lights & VisionOS Glass */}
        <div className="neo-glass-card p-4 md:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5 mb-1">
              <span className="macos-dot macos-dot-red" />
              <span className="macos-dot macos-dot-yellow" />
              <span className="macos-dot macos-dot-green" />
              <span className="text-xs font-bold text-blue-600 ml-1.5 flex items-center gap-1">
                <FileDown className="h-3.5 w-3.5" />
                <span>Government Inward</span>
              </span>
            </div>
            <h1 className="text-lg md:text-xl font-bold text-slate-900 tracking-tight">Work Orders</h1>
            <p className="text-xs text-slate-500">Government releases & creative mappings</p>
          </div>

          <Link
            href="/work-orders/new"
            className="neo-btn-primary inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold shadow-md transition-all self-start sm:self-auto cursor-pointer"
          >
            <PlusCircle className="h-4 w-4" />
            <span>Intake New Work Order</span>
          </Link>
        </div>

        {/* Search */}
        <div className="neo-glass-card p-2 flex items-center gap-2">
          <Search className="h-4 w-4 text-slate-400 ml-2 shrink-0" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by WO number, department, or campaign subject..."
            className="w-full text-xs outline-none bg-transparent placeholder-slate-400 font-medium px-2 py-1"
          />
        </div>

        {/* Desktop Table Container with VisionOS Glass Card */}
        <div className="hidden md:block neo-glass-card overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/70 border-b border-slate-100 text-slate-400 uppercase text-[10px] font-bold">
              <tr>
                <th className="px-4 py-3">WO Number</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Subject</th>
                <th className="px-4 py-3">Release Date</th>
                <th className="px-4 py-3">Size</th>
                <th className="px-4 py-3">Artwork</th>
                <th className="px-4 py-3">Agency ROs</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={9} className="p-4">
                    <SkeletonTable rows={4} cols={9} />
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-8 text-center text-slate-400 text-xs">No orders found.</td>
                </tr>
              ) : (
                filtered.map((wo) => (
                  <tr key={wo.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="px-4 py-3 font-bold text-blue-600">
                      <Link href={`/work-orders/${wo.id}`} className="hover:underline">
                        {wo.woNumber}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-slate-800 font-semibold max-w-[200px] truncate">{wo.departmentName}</td>
                    <td className="px-4 py-3 text-slate-600 max-w-[220px] truncate">{wo.subject}</td>
                    <td className="px-4 py-3 text-slate-800 whitespace-nowrap font-medium">{wo.targetDate}</td>
                    <td className="px-4 py-3 text-slate-600 whitespace-nowrap font-medium">{wo.widthCm}×{wo.heightCm} cm</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        (wo.creativesCount || 0) > 0
                          ? 'bg-purple-50 text-purple-700 border-purple-200/80'
                          : 'bg-amber-50 text-amber-800 border-amber-200'
                      }`}>
                        {(wo.creativesCount || 0) > 0 ? `🟢 ${wo.creativesCount} Arts` : '🟡 Awaited'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200/60">
                        {wo.rosCount || 0} ROs
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                        {wo.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/work-orders/${wo.id}`}
                        className="text-xs font-bold text-blue-600 hover:text-blue-800"
                      >
                        Manage ROs →
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile View: Distinct VisionOS Glass Cards (Zero Horizontal Scroll!) */}
        <div className="md:hidden space-y-3">
          {loading ? (
            <SkeletonCards count={3} />
          ) : filtered.length === 0 ? (
            <div className="neo-glass-card p-6 text-center text-slate-400 text-xs">No orders found.</div>
          ) : (
            filtered.map((wo) => (
              <div key={wo.id} className="neo-glass-card p-4 space-y-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <Link href={`/work-orders/${wo.id}`} className="font-extrabold text-xs text-blue-600">
                    {wo.woNumber}
                  </Link>
                  <div className="flex items-center gap-1.5">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                      (wo.creativesCount || 0) > 0
                        ? 'bg-purple-50 text-purple-700 border-purple-200/80'
                        : 'bg-amber-50 text-amber-800 border-amber-200'
                    }`}>
                      {(wo.creativesCount || 0) > 0 ? `🟢 ${wo.creativesCount} Arts` : '🟡 Awaited'}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                      {wo.status}
                    </span>
                  </div>
                </div>

                <div className="text-xs font-bold text-slate-900 truncate">{wo.departmentName}</div>
                <div className="text-[11px] text-slate-500 line-clamp-1">{wo.subject}</div>

                <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-100 font-medium">
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3 w-3 text-slate-400" />
                    {wo.targetDate}
                  </span>
                  <span>{wo.widthCm}×{wo.heightCm} cm</span>
                  <Link
                    href={`/work-orders/${wo.id}`}
                    className="text-blue-600 font-bold hover:underline"
                  >
                    Manage ROs →
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
