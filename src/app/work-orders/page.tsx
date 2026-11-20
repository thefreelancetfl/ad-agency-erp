'use client';

import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import Link from 'next/link';
import { PlusCircle, FileText, Search, ArrowRight, Eye, Calendar, Layers } from 'lucide-react';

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
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div>
            <h2 className="text-xl font-bold text-slate-900">सरकारी कार्य आदेश (Work Orders)</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              सूचना एवं जनसंपर्क विभाग एवं अन्य विभागों से प्राप्त मूल विज्ञापन आदेश
            </p>
          </div>

          <Link
            href="/work-orders/new"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs md:text-sm font-semibold shadow-xs transition"
          >
            <PlusCircle className="h-4 w-4" />
            नया वर्क ऑर्डर दर्ज करें
          </Link>
        </div>

        {/* Search Bar */}
        <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-xs flex items-center gap-2">
          <Search className="h-4 w-4 text-slate-400 ml-2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="वर्क ऑर्डर नंबर, विभाग या विषय से खोजें..."
            className="w-full text-xs md:text-sm outline-none bg-transparent placeholder-slate-400"
          />
        </div>

        {/* Work Orders List */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs md:text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase text-[11px] font-bold">
                <tr>
                  <th className="px-4 py-3">वर्क ऑर्डर संख्या</th>
                  <th className="px-4 py-3">सरकारी विभाग</th>
                  <th className="px-4 py-3">विज्ञापन विषय</th>
                  <th className="px-4 py-3">प्रकाशन तिथि</th>
                  <th className="px-4 py-3">आकार</th>
                  <th className="px-4 py-3">क्रिएटिव</th>
                  <th className="px-4 py-3">RO संख्या</th>
                  <th className="px-4 py-3">स्थिति</th>
                  <th className="px-4 py-3 text-right">कार्यवाही</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {loading ? (
                  <tr>
                    <td colSpan={9} className="px-4 py-8 text-center text-slate-500">
                      डेटा लोड हो रहा है...
                    </td>
                  </tr>
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="px-4 py-8 text-center text-slate-500">
                      कोई वर्क ऑर्डर नहीं मिला।
                    </td>
                  </tr>
                ) : (
                  filtered.map((wo) => (
                    <tr key={wo.id} className="hover:bg-slate-50/80 transition">
                      <td className="px-4 py-3.5 font-bold text-blue-600">
                        <Link href={`/work-orders/${wo.id}`}>{wo.woNumber}</Link>
                      </td>
                      <td className="px-4 py-3.5 font-medium text-slate-900">{wo.departmentName}</td>
                      <td className="px-4 py-3.5 text-slate-600 max-w-xs truncate">{wo.subject}</td>
                      <td className="px-4 py-3.5 font-semibold text-slate-800 whitespace-nowrap">
                        {wo.targetDate}
                      </td>
                      <td className="px-4 py-3.5 text-slate-600 whitespace-nowrap">
                        {wo.widthCm} × {wo.heightCm} सेमी ({wo.totalSizeSqCm} sq cm)
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-purple-50 text-purple-700 font-semibold text-xs border border-purple-200">
                          {wo.creativesCount || 0} फाइलें
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 font-semibold text-xs border border-blue-200">
                          {wo.rosCount || 0} ROs
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
                          {wo.status === 'ro_generated' ? 'RO तैयार' : wo.status === 'dispatched' ? 'ईमेल प्रेषित' : wo.status}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <Link
                          href={`/work-orders/${wo.id}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-blue-50 text-blue-600 hover:bg-blue-100 text-xs font-bold transition"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          RO बनाएं / देखें
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
