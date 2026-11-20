'use client';

import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import {
  Building2,
  Upload,
  PlusCircle,
  Search,
  Download,
  CheckCircle2,
  AlertCircle,
  FileSpreadsheet,
  X,
} from 'lucide-react';
import Papa from 'papaparse';

export default function MediaMasterPage() {
  const [newspapers, setNewspapers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Modals
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);

  // New Paper Form
  const [form, setForm] = useState({
    newspaperName: '',
    davpCode: '',
    stateCode: 'MP',
    edition: '',
    district: '',
    language: 'Hindi',
    bookingEmail: '',
    contactNumber: '',
    contactPerson: '',
    baseRateSqCm: 120,
    colorPremiumPct: 25,
    frontPagePremiumPct: 50,
    defaultAgencyDiscountPct: 15,
  });

  // Import State
  const [importData, setImportData] = useState<any[]>([]);
  const [importStatus, setImportStatus] = useState('');

  const fetchNewspapers = async () => {
    try {
      const res = await fetch('/api/media');
      const data = await res.json();
      setNewspapers(data.newspapers || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNewspapers();
  }, []);

  const handleCreatePaper = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/media', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setIsAddOpen(false);
      fetchNewspapers();
      setForm({
        newspaperName: '',
        davpCode: '',
        stateCode: 'MP',
        edition: '',
        district: '',
        language: 'Hindi',
        bookingEmail: '',
        contactNumber: '',
        contactPerson: '',
        baseRateSqCm: 120,
        colorPremiumPct: 25,
        frontPagePremiumPct: 50,
        defaultAgencyDiscountPct: 15,
      });
    } catch (err: any) {
      alert(err.message);
    }
  };

  // CSV Import Parser
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        setImportData(results.data);
      },
    });
  };

  const handleExecuteImport = async () => {
    if (importData.length === 0) return;
    setImportStatus('इम्पोर्ट हो रहा है...');

    try {
      const res = await fetch('/api/media/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: importData }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setImportStatus(data.message);
      setTimeout(() => {
        setIsImportOpen(false);
        setImportData([]);
        setImportStatus('');
        fetchNewspapers();
      }, 1200);
    } catch (err: any) {
      setImportStatus('त्रुटि: ' + err.message);
    }
  };

  // Download Sample CSV Template
  const downloadSampleCsv = () => {
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      'newspaperName,davpCode,edition,district,language,bookingEmail,contactNumber,contactPerson,baseRateSqCm,defaultAgencyDiscountPct\n' +
      'दैनिक भास्कर (Dainik Bhaskar),MP001,Bhopal City,Bhopal,Hindi,advt.bhopal@dbcorp.in,+91 755 3988888,दिनेश राठौड़,185,15\n' +
      'पत्रिका (Patrika),MP002,Indore Malwa,Indore,Hindi,booking.mp@patrika.com,+91 731 4001234,मनीष जैन,140,15\n' +
      'The Times of India,MP005,MP English,Bhopal,English,advt.toi@timesgroup.com,+91 755 4272727,अपूर्वा निगम,160,15\n';

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'davp_rate_cards_sample_template.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filtered = newspapers.filter(
    (n) =>
      n.newspaperName.toLowerCase().includes(search.toLowerCase()) ||
      n.davpCode.toLowerCase().includes(search.toLowerCase()) ||
      n.edition.toLowerCase().includes(search.toLowerCase()) ||
      n.language.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              समाचार पत्र मास्टर डायरेक्टरी एवं DAVP रेट कार्ड
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              सभी अधिकृत अखबारों की सूची, संस्करण, बुकिंग ईमेल और स्वीकृत बेस रेट्स
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsImportOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs md:text-sm font-semibold border border-slate-300 transition"
            >
              <Upload className="h-4 w-4" />
              एक्सेल / CSV बल्क इम्पोर्ट
            </button>
            <button
              onClick={() => setIsAddOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs md:text-sm font-semibold shadow-xs transition"
            >
              <PlusCircle className="h-4 w-4" />
              नया अखबार जोड़ें
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-xs flex items-center gap-2">
          <Search className="h-4 w-4 text-slate-400 ml-2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="अखबार का नाम, DAVP कोड, भाषा या संस्करण से खोजें..."
            className="w-full text-xs md:text-sm outline-none bg-transparent placeholder-slate-400"
          />
        </div>

        {/* Newspapers Directory Table */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs md:text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase text-[11px] font-bold">
                <tr>
                  <th className="px-4 py-3">DAVP कोड</th>
                  <th className="px-4 py-3">अखबार का नाम</th>
                  <th className="px-4 py-3">संस्करण (Edition)</th>
                  <th className="px-4 py-3">भाषा</th>
                  <th className="px-4 py-3">बुकिंग ईमेल व संपर्क</th>
                  <th className="px-4 py-3">DAVP बेस रेट</th>
                  <th className="px-4 py-3">एजेंसी कमीशन %</th>
                  <th className="px-4 py-3">कलर प्रीमियम %</th>
                  <th className="px-4 py-3">फ्रंट पेज %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {loading ? (
                  <tr>
                    <td colSpan={9} className="px-4 py-8 text-center text-slate-500">
                      लोड हो रहा है...
                    </td>
                  </tr>
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="px-4 py-8 text-center text-slate-500">
                      कोई समाचार पत्र नहीं मिला।
                    </td>
                  </tr>
                ) : (
                  filtered.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/80 transition">
                      <td className="px-4 py-3.5 font-bold text-blue-600">{p.davpCode}</td>
                      <td className="px-4 py-3.5 font-bold text-slate-900">{p.newspaperName}</td>
                      <td className="px-4 py-3.5 text-slate-700">{p.edition}</td>
                      <td className="px-4 py-3.5">
                        <span className="px-2 py-0.5 rounded text-xs font-semibold bg-purple-50 text-purple-700 border border-purple-200">
                          {p.language}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-medium text-slate-800">{p.bookingEmail}</div>
                        <div className="text-[11px] text-slate-500">{p.contactNumber || '—'}</div>
                      </td>
                      <td className="px-4 py-3.5 font-bold text-slate-900">
                        ₹{p.rateCard?.baseRateSqCm || 100} / sq cm
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-emerald-700">
                        {p.defaultAgencyDiscountPct || 15}%
                      </td>
                      <td className="px-4 py-3.5 text-slate-600">
                        +{p.rateCard?.colorPremiumPct || 25}%
                      </td>
                      <td className="px-4 py-3.5 text-slate-600">
                        +{p.rateCard?.frontPagePremiumPct || 50}%
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Bulk Import Modal */}
        {isImportOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
            <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4">
              <div className="flex items-center justify-between border-b pb-3">
                <div className="flex items-center gap-2">
                  <FileSpreadsheet className="h-5 w-5 text-blue-600" />
                  <h3 className="font-bold text-slate-900">DAVP रेट कार्ड बल्क इम्पोर्ट विज़ार्ड</h3>
                </div>
                <button onClick={() => setIsImportOpen(false)} className="text-slate-400 hover:text-slate-600">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <p className="text-xs text-slate-600">
                आप अपने पुराने टेली/एक्सेल या DAVP/राज्य जनसम्पर्क विभाग की सूची को CSV फ़ाइल के माध्यम से एक क्लिक में अपलोड कर सकते हैं।
              </p>

              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-200">
                <div className="text-xs font-semibold text-slate-700">नमूना CSV टेम्पलेट डाउनलोड करें:</div>
                <button
                  onClick={downloadSampleCsv}
                  className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-800"
                >
                  <Download className="h-3.5 w-3.5" />
                  Sample CSV
                </button>
              </div>

              <div className="border-2 border-dashed border-slate-300 rounded-xl p-6 text-center hover:bg-slate-50 transition cursor-pointer">
                <input
                  type="file"
                  accept=".csv"
                  onChange={handleFileUpload}
                  className="w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                />
                <p className="text-[11px] text-slate-400 mt-2">
                  केवल .csv फ़ाइल चुनें (हेडर: newspaperName, davpCode, edition, baseRateSqCm आदि)
                </p>
              </div>

              {importData.length > 0 && (
                <div className="p-3 bg-blue-50 rounded-lg text-xs text-blue-800 font-semibold flex items-center justify-between">
                  <span>{importData.length} रिकॉर्ड्स पढ़े गए</span>
                  <button
                    onClick={handleExecuteImport}
                    className="px-3 py-1.5 bg-blue-600 text-white rounded font-bold hover:bg-blue-700"
                  >
                    इम्पोर्ट की पुष्टि करें
                  </button>
                </div>
              )}

              {importStatus && (
                <div className="text-xs text-center font-bold text-emerald-700">{importStatus}</div>
              )}
            </div>
          </div>
        )}

        {/* Add New Newspaper Modal */}
        {isAddOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
            <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between border-b pb-3">
                <div className="flex items-center gap-2">
                  <Building2 className="h-5 w-5 text-blue-600" />
                  <h3 className="font-bold text-slate-900">नया समाचार पत्र जोड़ें</h3>
                </div>
                <button onClick={() => setIsAddOpen(false)} className="text-slate-400 hover:text-slate-600">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleCreatePaper} className="space-y-3 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">समाचार पत्र का नाम *</label>
                  <input
                    type="text"
                    required
                    value={form.newspaperName}
                    onChange={(e) => setForm({ ...form, newspaperName: e.target.value })}
                    placeholder="उदा. दैनिक जागरण"
                    className="w-full rounded-lg border border-slate-300 p-2 text-sm"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">DAVP / CBC कोड *</label>
                    <input
                      type="text"
                      required
                      value={form.davpCode}
                      onChange={(e) => setForm({ ...form, davpCode: e.target.value })}
                      placeholder="उदा. MP009"
                      className="w-full rounded-lg border border-slate-300 p-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">भाषा (Language) *</label>
                    <select
                      value={form.language}
                      onChange={(e) => setForm({ ...form, language: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 p-2 text-sm bg-white"
                    >
                      <option value="Hindi">हिंदी (Hindi)</option>
                      <option value="English">अंग्रेजी (English)</option>
                      <option value="Urdu">उर्दू (Urdu)</option>
                      <option value="Punjabi">पंजाबी (Punjabi)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">संस्करण (Edition) *</label>
                    <input
                      type="text"
                      required
                      value={form.edition}
                      onChange={(e) => setForm({ ...form, edition: e.target.value })}
                      placeholder="उदा. Bhopal / Indore"
                      className="w-full rounded-lg border border-slate-300 p-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">बुकिंग ईमेल आईडी *</label>
                    <input
                      type="email"
                      required
                      value={form.bookingEmail}
                      onChange={(e) => setForm({ ...form, bookingEmail: e.target.value })}
                      placeholder="booking@newspaper.com"
                      className="w-full rounded-lg border border-slate-300 p-2 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">संपर्क नंबर / फ़ोन</label>
                    <input
                      type="text"
                      value={form.contactNumber}
                      onChange={(e) => setForm({ ...form, contactNumber: e.target.value })}
                      placeholder="+91 98260 00000"
                      className="w-full rounded-lg border border-slate-300 p-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">संपर्क व्यक्ति</label>
                    <input
                      type="text"
                      value={form.contactPerson}
                      onChange={(e) => setForm({ ...form, contactPerson: e.target.value })}
                      placeholder="प्रबंधक विज्ञापन"
                      className="w-full rounded-lg border border-slate-300 p-2 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-2 border-t">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">बेस रेट (₹/sq cm) *</label>
                    <input
                      type="number"
                      required
                      value={form.baseRateSqCm}
                      onChange={(e) => setForm({ ...form, baseRateSqCm: Number(e.target.value) })}
                      className="w-full rounded-lg border border-slate-300 p-2 text-sm font-bold text-blue-700"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">कमीशन %</label>
                    <input
                      type="number"
                      value={form.defaultAgencyDiscountPct}
                      onChange={(e) => setForm({ ...form, defaultAgencyDiscountPct: Number(e.target.value) })}
                      className="w-full rounded-lg border border-slate-300 p-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">कलर प्रीमियम %</label>
                    <input
                      type="number"
                      value={form.colorPremiumPct}
                      onChange={(e) => setForm({ ...form, colorPremiumPct: Number(e.target.value) })}
                      className="w-full rounded-lg border border-slate-300 p-2 text-sm"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-3">
                  <button
                    type="button"
                    onClick={() => setIsAddOpen(false)}
                    className="px-4 py-2 border rounded-lg"
                  >
                    रद्द करें
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700"
                  >
                    अखबार सहेजें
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
