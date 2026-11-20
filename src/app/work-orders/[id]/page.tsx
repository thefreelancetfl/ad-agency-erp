'use client';

import React, { useEffect, useState, use } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import Link from 'next/link';
import {
  ArrowLeft,
  FileText,
  Building2,
  Calculator,
  Download,
  Send,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Layers,
  Printer,
} from 'lucide-react';
import { calculateRoFigures } from '@/lib/calculations';
import { generateRoPdf } from '@/lib/pdfGenerator';

export default function WorkOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const woId = resolvedParams.id;

  const [workOrder, setWorkOrder] = useState<any>(null);
  const [creatives, setCreatives] = useState<any[]>([]);
  const [runOrders, setRunOrders] = useState<any[]>([]);
  const [allNewspapers, setAllNewspapers] = useState<any[]>([]);
  const [agencySettings, setAgencySettings] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Selected newspapers configuration state for RO generation
  const [selections, setSelections] = useState<Record<number, {
    selected: boolean;
    position: 'Any / Inside Page' | 'Front Page' | 'Back Page' | 'Page 3';
    printType: 'Color' | 'B&W';
    customRate?: number;
  }>>({});

  const [generating, setGenerating] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const fetchData = async () => {
    try {
      const [woRes, mediaRes, setRes] = await Promise.all([
        fetch(`/api/work-orders/${woId}`).then((r) => r.json()),
        fetch('/api/media').then((r) => r.json()),
        fetch('/api/settings').then((r) => r.json()),
      ]);

      if (woRes.workOrder) {
        setWorkOrder(woRes.workOrder);
        setCreatives(woRes.creatives || []);
        setRunOrders(woRes.runOrders || []);
      }

      const papers = mediaRes.newspapers || [];
      setAllNewspapers(papers);
      setAgencySettings(setRes?.settings || null);

      // Pre-initialize selections for unassigned newspapers
      const initSel: any = {};
      papers.forEach((p: any) => {
        initSel[p.id] = {
          selected: false,
          position: 'Any / Inside Page',
          printType: 'Color',
          customRate: p.rateCard?.baseRateSqCm || 120,
        };
      });
      setSelections(initSel);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [woId]);

  const handleToggleSelect = (paperId: number) => {
    setSelections((prev) => ({
      ...prev,
      [paperId]: {
        ...prev[paperId],
        selected: !prev[paperId]?.selected,
      },
    }));
  };

  const handleConfigChange = (paperId: number, field: string, val: any) => {
    setSelections((prev) => ({
      ...prev,
      [paperId]: {
        ...prev[paperId],
        [field]: val,
      },
    }));
  };

  // Generate All Selected ROs
  const handleGenerateRos = async () => {
    const selectedItems = Object.entries(selections)
      .filter(([_, conf]) => conf.selected)
      .map(([paperId, conf]) => ({
        newspaperId: Number(paperId),
        position: conf.position,
        printType: conf.printType,
        customRate: conf.customRate,
      }));

    if (selectedItems.length === 0) {
      alert('कृपया कम से कम एक समाचार पत्र का चयन करें।');
      return;
    }

    setGenerating(true);
    setSuccessMsg('');

    try {
      const res = await fetch('/api/ros', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          workOrderId: Number(woId),
          items: selectedItems,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'RO जेनरेशन में त्रुटि');

      setSuccessMsg(data.message);
      await fetchData();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setGenerating(false);
    }
  };

  // Download PDF for an individual RO
  const handleDownloadPdf = (ro: any) => {
    const doc = generateRoPdf({
      agencyName: agencySettings?.agencyName || 'राष्ट्र मीडिया एडवरटाइजिंग एजेंसी',
      agencyAddress: agencySettings?.address || 'प्रेस काम्प्लेक्स, भोपाल (म.प्र.)',
      agencyPhone: agencySettings?.phone || '+91 755 2468000',
      agencyEmail: agencySettings?.email || 'contact@rashtramedia.in',
      agencyGst: agencySettings?.gstNumber || '23AAAAA0000A1Z5',
      roNumber: ro.roNumber,
      date: new Date().toLocaleDateString('en-IN'),
      newspaperName: ro.newspaperName || 'दैनिक भास्कर',
      edition: ro.edition || 'Main Edition',
      language: ro.language || 'Hindi',
      departmentName: workOrder.departmentName,
      subject: workOrder.subject,
      targetDate: workOrder.targetDate,
      widthCm: workOrder.widthCm,
      heightCm: workOrder.heightCm,
      totalSizeSqCm: workOrder.totalSizeSqCm,
      position: ro.position,
      printType: ro.printType,
      baseRate: ro.baseRate,
      effectiveRate: ro.effectiveRate,
      grossAmount: ro.grossAmount,
      agencyDiscountPct: ro.agencyDiscountPct,
      discountAmount: ro.discountAmount,
      netPayable: ro.netPayable,
    });

    doc.save(`${ro.roNumber}_${ro.newspaperName}.pdf`);
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="py-12 text-center text-slate-500">विवरण लोड हो रहा है...</div>
      </DashboardLayout>
    );
  }

  if (!workOrder) {
    return (
      <DashboardLayout>
        <div className="py-12 text-center text-red-500">वर्क ऑर्डर नहीं मिला।</div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Navigation & Status Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="space-y-1">
            <Link
              href="/work-orders"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              सभी वर्क ऑर्डर
            </Link>
            <h2 className="text-xl md:text-2xl font-extrabold text-slate-900">
              {workOrder.woNumber}
            </h2>
            <p className="text-xs md:text-sm text-slate-500 font-medium">
              {workOrder.departmentName}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800 border border-blue-200">
              {workOrder.status === 'ro_generated' ? 'RO तैयार' : workOrder.status === 'dispatched' ? 'ईमेल प्रेषित' : workOrder.status}
            </span>

            {runOrders.length > 0 && (
              <Link
                href="/maker-checker"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs transition"
              >
                <Send className="h-4 w-4" />
                मेकर-चेकर डिस्पैच स्क्रीन
              </Link>
            )}
          </div>
        </div>

        {successMsg && (
          <div className="rounded-xl bg-emerald-50 p-4 text-xs md:text-sm text-emerald-800 flex items-center gap-2 border border-emerald-200">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Work Order Key Specifications */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
            <div className="text-xs font-semibold text-slate-500 uppercase">विज्ञापन विषय</div>
            <div className="text-sm font-bold text-slate-900 mt-1">{workOrder.subject}</div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
            <div className="text-xs font-semibold text-slate-500 uppercase">प्रकाशन तिथि</div>
            <div className="text-base font-extrabold text-red-600 mt-1">{workOrder.targetDate}</div>
            <div className="text-[11px] text-slate-400">अनिवार्य तारीख</div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
            <div className="text-xs font-semibold text-slate-500 uppercase">विज्ञापन आकार (Size)</div>
            <div className="text-base font-extrabold text-blue-700 mt-1">
              {workOrder.widthCm} × {workOrder.heightCm} सेमी
            </div>
            <div className="text-[11px] text-slate-500">{workOrder.totalSizeSqCm} वर्ग सेमी</div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
            <div className="text-xs font-semibold text-slate-500 uppercase">मैप किए गए क्रिएटिव</div>
            <div className="flex flex-wrap gap-1 mt-1.5">
              {creatives.map((c, i) => (
                <span
                  key={i}
                  className="px-2 py-0.5 rounded text-[11px] font-bold bg-purple-100 text-purple-800 border border-purple-200"
                >
                  {c.language} ({c.fileType})
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Existing Run Orders Table */}
        {runOrders.length > 0 && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-4 md:p-5 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  वर्तमान जारी रिलीज़ ऑर्डर (Generated ROs - {runOrders.length})
                </h3>
                <p className="text-xs text-slate-500">
                  इन समाचार पत्रों के लिए अधिकृत आदेश बन चुके हैं
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs md:text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase text-[11px] font-bold">
                  <tr>
                    <th className="px-4 py-3">RO संख्या</th>
                    <th className="px-4 py-3">अखबार व संस्करण</th>
                    <th className="px-4 py-3">पोजिशन / कलर</th>
                    <th className="px-4 py-3">ग्रॉस राशि</th>
                    <th className="px-4 py-3">कमीशन (15%)</th>
                    <th className="px-4 py-3">अखबार को देय (Net)</th>
                    <th className="px-4 py-3">ईमेल स्थिति</th>
                    <th className="px-4 py-3 text-right">PDF आदेश</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {runOrders.map((ro) => (
                    <tr key={ro.id} className="hover:bg-slate-50/80 transition">
                      <td className="px-4 py-3 font-bold text-blue-600">{ro.roNumber}</td>
                      <td className="px-4 py-3">
                        <div className="font-bold text-slate-900">{ro.newspaperName}</div>
                        <div className="text-[11px] text-slate-500">{ro.edition} ({ro.language})</div>
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        {ro.position} | {ro.printType}
                      </td>
                      <td className="px-4 py-3 font-bold text-slate-900">
                        ₹{ro.grossAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="px-4 py-3 text-emerald-700 font-semibold">
                        ₹{ro.discountAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="px-4 py-3 font-bold text-slate-900">
                        ₹{ro.netPayable.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-semibold ${
                          ro.emailStatus === 'Sent'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}>
                          {ro.emailStatus === 'Sent' ? 'भेजा गया' : 'ड्राफ्ट (Unsent)'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => handleDownloadPdf(ro)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold transition border border-blue-200"
                        >
                          <Download className="h-3.5 w-3.5" />
                          RO PDF
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Newspaper Selection & Auto Rate Calculator Section */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-4 md:p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/50">
            <div>
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Calculator className="h-5 w-5 text-blue-600" />
                अखबार चयन एवं स्वचालित रेट कैलकुलेटर (Generate ROs)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                DAVP दरों, कलर/फ्रंट पेज प्रीमियम और 15% एजेंसी कमीशन का सटीक स्वतः परिकलन
              </p>
            </div>

            <button
              onClick={handleGenerateRos}
              disabled={generating}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs md:text-sm shadow-md shadow-blue-500/20 disabled:opacity-50 transition"
            >
              <Sparkles className="h-4 w-4" />
              {generating ? 'RO तैयार हो रहे हैं...' : 'चयनित अखबारों के RO जेनरेट करें'}
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs md:text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase text-[11px] font-bold">
                <tr>
                  <th className="px-4 py-3 w-12 text-center">चयन</th>
                  <th className="px-4 py-3">अखबार का नाम</th>
                  <th className="px-4 py-3">संस्करण / भाषा</th>
                  <th className="px-4 py-3">स्थान (Position)</th>
                  <th className="px-4 py-3">प्रिंट प्रकार</th>
                  <th className="px-4 py-3">DAVP बेस रेट</th>
                  <th className="px-4 py-3">प्रभावी रेट</th>
                  <th className="px-4 py-3">अनुमानित ग्रॉस</th>
                  <th className="px-4 py-3">अखबार को देय (Net)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {allNewspapers.map((paper) => {
                  const conf = selections[paper.id] || {
                    selected: false,
                    position: 'Any / Inside Page',
                    printType: 'Color',
                    customRate: paper.rateCard?.baseRateSqCm || 120,
                  };

                  const figures = calculateRoFigures({
                    baseRateSqCm: Number(conf.customRate) || paper.rateCard?.baseRateSqCm || 120,
                    widthCm: workOrder.widthCm,
                    heightCm: workOrder.heightCm,
                    position: conf.position,
                    printType: conf.printType,
                    colorPremiumPct: paper.rateCard?.colorPremiumPct,
                    frontPagePremiumPct: paper.rateCard?.frontPagePremiumPct,
                    agencyDiscountPct: paper.defaultAgencyDiscountPct,
                  });

                  return (
                    <tr
                      key={paper.id}
                      className={`hover:bg-slate-50/80 transition ${
                        conf.selected ? 'bg-blue-50/40' : ''
                      }`}
                    >
                      <td className="px-4 py-3 text-center">
                        <input
                          type="checkbox"
                          checked={conf.selected}
                          onChange={() => handleToggleSelect(paper.id)}
                          className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                        />
                      </td>
                      <td className="px-4 py-3 font-bold text-slate-900">
                        {paper.newspaperName}
                        <div className="text-[10px] text-slate-400">DAVP: {paper.davpCode}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="text-slate-800 font-medium">{paper.edition}</div>
                        <span className="text-[11px] font-semibold text-purple-700 bg-purple-50 px-1.5 py-0.5 rounded">
                          {paper.language}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={conf.position}
                          onChange={(e) => handleConfigChange(paper.id, 'position', e.target.value)}
                          className="text-xs rounded border border-slate-300 p-1.5 bg-white font-medium"
                        >
                          <option value="Any / Inside Page">Any / Inside Page</option>
                          <option value="Front Page">Front Page (+50%)</option>
                          <option value="Back Page">Back Page (+25%)</option>
                          <option value="Page 3">Page 3 (+25%)</option>
                        </select>
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={conf.printType}
                          onChange={(e) => handleConfigChange(paper.id, 'printType', e.target.value)}
                          className="text-xs rounded border border-slate-300 p-1.5 bg-white font-medium"
                        >
                          <option value="Color">Color (+25%)</option>
                          <option value="B&W">Black & White</option>
                        </select>
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        ₹{paper.rateCard?.baseRateSqCm || 120}/sq cm
                      </td>
                      <td className="px-4 py-3 font-semibold text-blue-700">
                        ₹{figures.effectiveRate.toFixed(2)}
                      </td>
                      <td className="px-4 py-3 font-bold text-slate-900">
                        ₹{figures.grossAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="px-4 py-3 font-bold text-emerald-700">
                        ₹{figures.netPayable.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
