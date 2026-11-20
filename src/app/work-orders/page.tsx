'use client';

import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import Link from 'next/link';
import { PlusCircle, Search, Eye, ArrowUpRight } from 'lucide-react';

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
      <div className="space-y-4">
        {/* Header */}
        <div className="apple-glass rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-lg font-bold text-slate-900 tracking-tight">Work Orders</h1>
            <p className="text-xs text-slate-500">Government releases & creative mappings</p>
          </div>

          <Link
            href="/work-orders/new"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold shadow-xs transition"
          >
            <PlusCircle className="h-3.5 w-3.5" />
            <span>New Order</span>
          </Link>
        </div>

        {/* Search */}
        <div className="apple-glass rounded-xl p-2.5 flex items-center gap-2">
          <Search className="h-4 w-4 text-slate-400 ml-1.5 shrink-0" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by WO number or department..."
            className="w-full text-xs outline-none bg-transparent placeholder-slate-400"
          />
        </div>

        {/* Orders Container: Desktop Table + Mobile Cards */}
        <div className="apple-glass rounded-2xl overflow-hidden">
          {/* Desktop Table View */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/50 border-b border-slate-100 text-slate-400 uppercase text-[10px] font-bold">
                <tr>
                  <th className="px-4 py-3">WO Number</th>
                  <th className="px-4 py-3">Department</th>
                  <th className="px-4 py-3">Subject</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Size</th>
                  <th className="px-4 py-3">ROs</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-slate-400 text-xs">Loading...</td>
                  </tr>
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-slate-400 text-xs">No orders found.</td>
                  </tr>
                ) : (
                  filtered.map((wo) => (
                    <tr key={wo.id} className="hover:bg-slate-50/50 transition">
                      <td className="px-4 py-3 font-semibold text-blue-600">
                        <Link href={`/work-orders/${wo.id}`}>{wo.woNumber}</Link>
                      </td>
                      <td className="px-4 py-3 text-slate-800 font-medium max-w-[180px] truncate">{wo.departmentName}</td>
                      <td className="px-4 py-3 text-slate-600 max-w-[200px] truncate">{wo.subject}</td>
                      <td className="px-4 py-3 text-slate-800 whitespace-nowrap font-medium">{wo.targetDate}</td>
                      <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{wo.widthCm}×{wo.heightCm} cm</td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-50 text-blue-700">
                          {wo.rosCount || 0} ROs
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700">
                          {wo.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Link
                          href={`/work-orders/${wo.id}`}
                          className="text-xs font-semibold text-blue-600 hover:text-blue-800"
                        >
                          Manage →
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile Card List (Zero Horizontal Scroll!) */}
          <div className="md:hidden divide-y divide-slate-100">
            {loading ? (
              <div className="p-6 text-center text-slate-400 text-xs">Loading...</div>
            ) : filtered.length === 0 ? (
              <div className="p-6 text-center text-slate-400 text-xs">No orders found.</div>
            ) : (
              filtered.map((wo) => (
                <div key={wo.id} className="p-3.5 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <Link href={`/work-orders/${wo.id}`} className="font-bold text-xs text-blue-600">
                      {wo.woNumber}
                    </Link>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700">
                      {wo.status}
                    </span>
                  </div>
                  <div className="text-xs font-medium text-slate-800 truncate">{wo.departmentName}</div>
                  <div className="text-[11px] text-slate-500 truncate">{wo.subject}</div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-50">
                    <span>{wo.targetDate}</span>
                    <span>{wo.widthCm}×{wo.heightCm} cm</span>
                    <Link href={`/work-orders/${wo.id}`} className="text-blue-600 font-bold text-xs">
                      View →
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
