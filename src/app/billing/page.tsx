'use client';

import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import {
  Receipt,
  FileCheck,
  Download,
  AlertTriangle,
  CheckCircle,
  Building2,
  Calendar,
  Layers,
  Search,
  MessageSquare,
  ShieldCheck,
} from 'lucide-react';
import { generateGovtBillPdf } from '@/lib/govtBillGenerator';

export default function BillingPage() {
  const [billingRecords, setBillingRecords] = useState<any[]>([]);
  const [agencySettings, setAgencySettings] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Objection Modal
  const [activeObjectionRecord, setActiveObjectionRecord] = useState<any | null>(null);
  const [objectionRemarks, setObjectionRemarks] = useState('');
  const [objectionStatus, setObjectionStatus] = useState('Raised');

  const fetchData = async () => {
    try {
      const [billRes, setRes] = await Promise.all([
        fetch('/api/billing').then((r) => r.json()),
        fetch('/api/settings').then((r) => r.json()),
      ]);
      setBillingRecords(billRes.billingRecords || []);
      setAgencySettings(setRes?.settings || null);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Generate Consolidated Govt Bill PDF
  const handleGenerateGovtBill = (workOrderId: number) => {
    const records = billingRecords.filter((b) => b.workOrderId === workOrderId);
    if (records.length === 0) return;

    const first = records[0];

    const items = records.map((r) => ({
      newspaperName: r.newspaperName || 'दैनिक समाचार पत्र',
      edition: r.edition || 'Main',
      language: r.language || 'Hindi',
      sizeSqCm: r.totalSizeSqCm || 240,
      effectiveRate: r.grossAmount ? r.grossAmount / (r.totalSizeSqCm || 240) : 150,
      amount: r.grossAmount || 0,
      roNumber: r.roNumber || 'RO-2026-0001',
    }));

    const billDoc = generateGovtBillPdf({
      agencyName: agencySettings?.agencyName || 'राष्ट्र मीडिया एडवरटाइजिंग एजेंसी',
      agencyAddress: agencySettings?.address || 'प्रेस काम्प्लेक्स, भोपाल (म.प्र.)',
      agencyPhone: agencySettings?.phone || '+91 755 2468000',
      agencyEmail: agencySettings?.email || 'contact@rashtramedia.in',
      agencyGst: agencySettings?.gstNumber || '23AAACR1234F1Z9',
      agencyPan: agencySettings?.panNumber || 'AAACR1234F',
      bankName: agencySettings?.bankName || 'State Bank of India',
      bankAccountNo: agencySettings?.bankAccountNo || '309812456789',
      bankIfsc: agencySettings?.bankIfsc || 'SBIN0003842',
      billNumber: `GB-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
      billDate: new Date().toLocaleDateString('en-IN'),
      woNumber: first.woNumber || 'DIPR/2026/8942',
      departmentName: first.departmentName || 'सूचना एवं जनसंपर्क विभाग',
      subject: first.subject || 'विज्ञापन अभियान',
      targetDate: first.targetDate || '2026-11-25',
      items,
    });

    billDoc.save(`Government_Consolidated_Bill_${first.woNumber.replace(/[^a-zA-Z0-9]/g, '_')}.pdf`);
  };

  const handleSaveObjection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeObjectionRecord) return;

    try {
      const res = await fetch('/api/billing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: activeObjectionRecord.id,
          objectionStatus,
          objectionRemarks,
        }),
      });

      if (res.ok) {
        alert('आपत्ति (Objection) लॉग अपडेट हुआ!');
        setActiveObjectionRecord(null);
        setObjectionRemarks('');
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filtered = billingRecords.filter(
    (b) =>
      b.roNumber?.toLowerCase().includes(search.toLowerCase()) ||
      b.newspaperName?.toLowerCase().includes(search.toLowerCase()) ||
      b.woNumber?.toLowerCase().includes(search.toLowerCase())
  );

  // Group by Work Order for consolidated bills
  const groupedByWo: Record<number, any[]> = {};
  billingRecords.forEach((b) => {
    if (!groupedByWo[b.workOrderId]) groupedByWo[b.workOrderId] = [];
    groupedByWo[b.workOrderId].push(b);
  });

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              सरकारी देयक (Billing) एवं समाचार पत्र लेजर मिलान
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              1-क्लिक सरकारी बिल जेनरेशन (5% GST), अखबारों के बिलों का मिलान और ऑब्जेक्शन सुधार
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold px-3 py-1 bg-blue-50 text-blue-800 rounded-full border border-blue-200">
              Accountant & Super Admin Portal
            </span>
          </div>
        </div>

        {/* Consolidated Bills by Work Order Banner */}
        <div className="bg-slate-900 text-white rounded-2xl p-5 shadow-lg space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold flex items-center gap-2">
                <Receipt className="h-5 w-5 text-blue-400" />
                सरकारी विभाग हेतु कंसोलिडेटेड बिल (Consolidated Tax Invoices)
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                मूल वर्क ऑर्डर के तहत सभी अखबारों के ROs और कटिंग को जोड़कर एक संपूर्ण बिल तैयार करें
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
            {Object.entries(groupedByWo).map(([woIdStr, items]) => {
              const woId = Number(woIdStr);
              const first = items[0];
              const totalGross = items.reduce((acc, it) => acc + (it.grossAmount || 0), 0);
              const cuttingsUploaded = items.filter((it) => it.tearSheetUrl).length;

              return (
                <div
                  key={woId}
                  className="bg-slate-800/80 p-4 rounded-xl border border-slate-700 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="text-xs font-bold text-blue-400">{first.woNumber}</div>
                    <div className="text-sm font-semibold text-slate-100">{first.departmentName}</div>
                    <div className="text-xs text-slate-400 mt-1">{first.subject}</div>

                    <div className="flex items-center gap-4 mt-3 text-xs">
                      <div>
                        <span className="text-slate-400">कुल ROs:</span>{' '}
                        <strong className="text-slate-200">{items.length}</strong>
                      </div>
                      <div>
                        <span className="text-slate-400">कटिंग उपलब्ध:</span>{' '}
                        <strong className="text-emerald-400">{cuttingsUploaded} / {items.length}</strong>
                      </div>
                      <div>
                        <span className="text-slate-400">ग्रॉस राशि:</span>{' '}
                        <strong className="text-white">₹{totalGross.toLocaleString('en-IN')}</strong>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => handleGenerateGovtBill(woId)}
                    className="w-full flex items-center justify-center gap-2 py-2 px-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition shadow-xs"
                  >
                    <Download className="h-4 w-4" />
                    सरकारी टैक्स इनवॉइस (PDF) डाउनलोड करें
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Detailed Billing & Objection Table */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/50">
            <h3 className="font-bold text-sm text-slate-800">
              समाचार पत्रवार बिल मिलान व कटिंग सत्यापन सूची
            </h3>
            <div className="relative w-64">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="खोजें..."
                className="w-full text-xs rounded-lg border border-slate-300 p-1.5 pl-3"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs md:text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase text-[11px] font-bold">
                <tr>
                  <th className="px-4 py-3">RO संख्या</th>
                  <th className="px-4 py-3">अखबार का नाम</th>
                  <th className="px-4 py-3">DAVP ग्रॉस (Govt)</th>
                  <th className="px-4 py-3">एजेंसी डिस्काउंट (15%)</th>
                  <th className="px-4 py-3">अखबार को देय राशि</th>
                  <th className="px-4 py-3">कटिंग स्थिति</th>
                  <th className="px-4 py-3">विभाग की आपत्ति (Objection)</th>
                  <th className="px-4 py-3 text-right">कार्यवाही</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {loading ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-slate-500">लोड हो रहा है...</td>
                  </tr>
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-slate-500">कोई बिलिंग रिकॉर्ड नहीं मिला।</td>
                  </tr>
                ) : (
                  filtered.map((b) => (
                    <tr key={b.id} className="hover:bg-slate-50/80 transition">
                      <td className="px-4 py-3.5 font-bold text-blue-600">{b.roNumber}</td>
                      <td className="px-4 py-3.5">
                        <div className="font-bold text-slate-900">{b.newspaperName}</div>
                        <div className="text-[11px] text-slate-500">{b.edition}</div>
                      </td>
                      <td className="px-4 py-3.5 font-bold text-slate-900">
                        ₹{b.grossAmount?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-emerald-700">
                        ₹{b.discountAmount?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="px-4 py-3.5 font-bold text-slate-900">
                        ₹{b.netPayable?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="px-4 py-3.5">
                        {b.tearSheetUrl ? (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                            <CheckCircle className="h-3 w-3" /> कटिंग सत्यापित
                          </span>
                        ) : (
                          <span className="text-xs font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                            लंबित
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        {b.objectionStatus === 'Raised' ? (
                          <div className="flex items-center gap-1 text-xs font-bold text-red-600 bg-red-50 p-1.5 rounded border border-red-200">
                            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                            <span className="truncate max-w-xs">{b.objectionRemarks || 'आपत्ति दर्ज'}</span>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">कोई आपत्ति नहीं</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => {
                            setActiveObjectionRecord(b);
                            setObjectionStatus(b.objectionStatus || 'Raised');
                            setObjectionRemarks(b.objectionRemarks || '');
                          }}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition"
                        >
                          <MessageSquare className="h-3 w-3" />
                          आपत्ति दर्ज / सुधार
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Objection Management Modal */}
        {activeObjectionRecord && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
              <div className="flex items-center justify-between border-b pb-3">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-amber-600" />
                  <h3 className="font-bold text-slate-900">सरकारी विभाग की आपत्ति दर्ज / सुधार</h3>
                </div>
                <button onClick={() => setActiveObjectionRecord(null)} className="text-slate-400 hover:text-slate-600">
                  ✕
                </button>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl text-xs space-y-1">
                <div><strong>RO संख्या:</strong> {activeObjectionRecord.roNumber}</div>
                <div><strong>अखबार:</strong> {activeObjectionRecord.newspaperName}</div>
              </div>

              <form onSubmit={handleSaveObjection} className="space-y-3 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">आपत्ति की स्थिति (Status)</label>
                  <select
                    value={objectionStatus}
                    onChange={(e) => setObjectionStatus(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 p-2 text-sm bg-white font-medium"
                  >
                    <option value="Raised">आपत्ति दर्ज (Objection Raised)</option>
                    <option value="Resolved">आपत्ति का निराकरण हुआ (Resolved)</option>
                    <option value="None">कोई आपत्ति नहीं (Cleared)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    विभाग की आपत्ति का विवरण (जैसे कटिंग धुंधली है, गलत एडिशन आदि) *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={objectionRemarks}
                    onChange={(e) => setObjectionRemarks(e.target.value)}
                    placeholder="उदा. विभाग द्वारा सूचना: कटिंग में डेट स्पष्ट नहीं है, पुनः स्कैन प्रति मांगी गई।"
                    className="w-full rounded-lg border border-slate-300 p-2 text-sm"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-3">
                  <button
                    type="button"
                    onClick={() => setActiveObjectionRecord(null)}
                    className="px-4 py-2 border rounded-lg"
                  >
                    रद्द करें
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700"
                  >
                    आपत्ति लॉग सहेजें
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
