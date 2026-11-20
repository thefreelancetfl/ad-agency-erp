'use client';

import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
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
} from 'lucide-react';
import Link from 'next/link';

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

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Top Banner & Quick Actions */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div>
            <h2 className="text-xl md:text-2xl font-extrabold text-slate-900 tracking-tight">
              एजेंसी ऑपरेशंस डैशबोर्ड
            </h2>
            <p className="text-xs md:text-sm text-slate-500 mt-1">
              सरकारी कार्य आदेश, DAVP दरें, रिलीज़ ऑर्डर एवं अखबारीय सत्यापन प्रबंधन
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(data?.role === 'super_admin' || data?.role === 'operations_manager') && (
              <>
                <Link
                  href="/work-orders/new"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs md:text-sm font-semibold shadow-xs transition"
                >
                  <PlusCircle className="h-4 w-4" />
                  नया वर्क ऑर्डर दर्ज करें
                </Link>
                <Link
                  href="/media-master"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs md:text-sm font-semibold border border-slate-200 transition"
                >
                  <Upload className="h-4 w-4" />
                  DAVP रेट इम्पोर्ट
                </Link>
              </>
            )}

            {data?.role === 'staff' && (
              <Link
                href="/staff-tracker"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs md:text-sm font-semibold shadow-xs transition"
              >
                <PhoneCall className="h-4 w-4" />
                कॉलिंग ट्रैकर खोलें
              </Link>
            )}

            {data?.role === 'accountant' && (
              <Link
                href="/billing"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs md:text-sm font-semibold shadow-xs transition"
              >
                <Receipt className="h-4 w-4" />
                सरकारी देयक तैयार करें
              </Link>
            )}
          </div>
        </div>

        {/* Financial Metrics Cards (Super Admin Exclusive) */}
        {data?.role === 'super_admin' && data?.financials && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between text-slate-500 mb-2">
                <span className="text-xs font-bold uppercase tracking-wider">कुल सरकारी बिलिंग</span>
                <span className="p-2 rounded-lg bg-blue-50 text-blue-600">
                  <Receipt className="h-4 w-4" />
                </span>
              </div>
              <div className="text-2xl font-black text-slate-900">
                ₹{data.financials.totalGovtGross.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </div>
              <div className="text-[11px] text-slate-500 mt-1">DAVP ग्रॉस राशि (सभी ROs)</div>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between text-slate-500 mb-2">
                <span className="text-xs font-bold uppercase tracking-wider">अखबारों का भुगतान</span>
                <span className="p-2 rounded-lg bg-slate-100 text-slate-600">
                  <Layers className="h-4 w-4" />
                </span>
              </div>
              <div className="text-2xl font-black text-slate-800">
                ₹{data.financials.totalNewspaperNet.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </div>
              <div className="text-[11px] text-slate-500 mt-1">15% डिस्काउंट उपरांत देय</div>
            </div>

            <div className="bg-white p-5 rounded-xl border border-amber-200 bg-amber-50/20 shadow-xs">
              <div className="flex items-center justify-between text-amber-800 mb-2">
                <span className="text-xs font-bold uppercase tracking-wider flex items-center gap-1">
                  <Lock className="h-3.5 w-3.5 text-amber-600" />
                  गोपनीय / समन्वय खर्च
                </span>
                <span className="p-2 rounded-lg bg-amber-100 text-amber-800">
                  <ShieldAlert className="h-4 w-4" />
                </span>
              </div>
              <div className="text-2xl font-black text-amber-900">
                ₹{data.financials.totalConfidential.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </div>
              <div className="text-[11px] text-amber-700 mt-1">AES-256 एन्क्रिप्टेड लेजर</div>
            </div>

            <div className="bg-white p-5 rounded-xl border border-emerald-200 bg-emerald-50/20 shadow-xs">
              <div className="flex items-center justify-between text-emerald-800 mb-2">
                <span className="text-xs font-bold uppercase tracking-wider">वास्तविक नेट प्रॉफिट</span>
                <span className="p-2 rounded-lg bg-emerald-100 text-emerald-800">
                  <TrendingUp className="h-4 w-4" />
                </span>
              </div>
              <div className="text-2xl font-black text-emerald-700">
                ₹{data.financials.realNetProfit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </div>
              <div className="text-[11px] text-emerald-600 font-semibold mt-1">
                शुद्ध मुनाफा मार्जिन: {data.financials.profitMarginPct}%
              </div>
            </div>
          </div>
        )}

        {/* Operational Flow Cards (For All Roles) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide">कुल वर्क ऑर्डर</div>
            <div className="text-2xl font-bold text-slate-900 mt-1">
              {loading ? '...' : data?.counts?.totalWorkOrders || 0}
            </div>
            <div className="text-[11px] text-blue-600 font-medium mt-1 flex items-center gap-0.5">
              <FileText className="h-3 w-3" /> सक्रिय कार्य आदेश
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide">कुल रिलीज़ ऑर्डर (RO)</div>
            <div className="text-2xl font-bold text-slate-900 mt-1">
              {loading ? '...' : data?.counts?.totalRos || 0}
            </div>
            <div className="text-[11px] text-slate-500 mt-1">अखबारवार आवंटन</div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide">पेंडिंग फोन कन्फर्मेशन</div>
            <div className="text-2xl font-bold text-amber-600 mt-1">
              {loading ? '...' : data?.counts?.pendingCalls || 0}
            </div>
            <div className="text-[11px] text-amber-700 font-medium mt-1 flex items-center gap-0.5">
              <PhoneCall className="h-3 w-3" /> स्टाफ फॉलो-अप शेष
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide">कटिंग (Tear Sheet) लंबित</div>
            <div className="text-2xl font-bold text-red-600 mt-1">
              {loading ? '...' : data?.counts?.pendingTearSheets || 0}
            </div>
            <div className="text-[11px] text-red-600 font-medium mt-1">सत्यापन हेतु प्रतियां शेष</div>
          </div>
        </div>

        {/* Maker-Checker Alert Banner if emails queued */}
        {(data?.role === 'super_admin' || data?.role === 'operations_manager') && data?.counts?.queuedEmails > 0 && (
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0">
                <Send className="h-5 w-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-blue-900">
                  {data.counts.queuedEmails} रिलीज़ ऑर्डर 'मेकर-चेकर' सत्यापन एवं प्रेषण हेतु तैयार हैं
                </h4>
                <p className="text-xs text-blue-700 mt-0.5">
                  अखबारों को ईमेल भेजने से पहले RO नंबर, सही भाषा क्रिएटिव और ईमेल आईडी की जांच करें।
                </p>
              </div>
            </div>
            <Link
              href="/maker-checker"
              className="inline-flex items-center gap-1 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shrink-0 transition"
            >
              सत्यापित करें और भेजें
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        )}

        {/* Recent Work Orders Grid */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-4 md:p-5 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">हालिया सरकारी वर्क ऑर्डर</h3>
              <p className="text-xs text-slate-500 mt-0.5">नवीनतम पंजीकृत विज्ञापन अभियान</p>
            </div>
            <Link
              href="/work-orders"
              className="text-xs font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1"
            >
              सभी देखें
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs md:text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase text-[11px] font-bold">
                <tr>
                  <th className="px-4 py-3">वर्क ऑर्डर संख्या</th>
                  <th className="px-4 py-3">सरकारी विभाग</th>
                  <th className="px-4 py-3">विज्ञापन विषय</th>
                  <th className="px-4 py-3">प्रकाशन तिथि</th>
                  <th className="px-4 py-3">साइज (सेमी)</th>
                  <th className="px-4 py-3">स्थिति</th>
                  <th className="px-4 py-3 text-right">कार्यवाही</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {data?.recentWorkOrders?.map((wo: any) => (
                  <tr key={wo.id} className="hover:bg-slate-50/80 transition">
                    <td className="px-4 py-3.5 font-bold text-blue-600">
                      <Link href={`/work-orders/${wo.id}`}>{wo.woNumber}</Link>
                    </td>
                    <td className="px-4 py-3.5 text-slate-800 font-medium">{wo.departmentName}</td>
                    <td className="px-4 py-3.5 text-slate-600 max-w-xs truncate">{wo.subject}</td>
                    <td className="px-4 py-3.5 text-slate-800 font-semibold">{wo.targetDate}</td>
                    <td className="px-4 py-3.5 text-slate-600">{wo.widthCm} × {wo.heightCm} ({wo.totalSizeSqCm} sq cm)</td>
                    <td className="px-4 py-3.5">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-800">
                        {wo.status === 'ro_generated' ? 'RO तैयार' : wo.status === 'dispatched' ? 'ईमेल प्रेषित' : wo.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right">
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
