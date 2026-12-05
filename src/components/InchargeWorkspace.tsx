import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Award,
  BookOpen,
  Bus,
  Check,
  Copy,
  Database,
  FileDown,
  Printer,
} from 'lucide-react';
import { useSchoolData } from '../context/SchoolDataContext';
import type { Language } from '../types/portal';
import { exportTablePdf, printBilingualPdfSheet } from '../utils/pdfExport';

export type InchargeTab = 'incharge-lado' | 'incharge-ftb' | 'incharge-udise';

interface InchargeWorkspaceProps {
  lang: Language;
  initialTab: InchargeTab;
  onBack: () => void;
  onOpenDataHub: () => void;
}

export function InchargeWorkspace({
  lang,
  initialTab,
  onBack,
  onOpenDataHub,
}: InchargeWorkspaceProps) {
  const { schoolProfile, students } = useSchoolData();
  const [activeTab, setActiveTab] = useState<InchargeTab>(initialTab);
  const [copied, setCopied] = useState(false);

  // 1. Lado Protsahan & Pre-Matric Scholarship Eligible Filter
  const ladoEligible = useMemo(() => {
    return students.filter((s) => {
      const isGirl = /^f|girl|म|बा/i.test(s.gender);
      const isReserved = /^(sc|st|obc|mbc|sbc)$/i.test(s.category.trim());
      return isGirl || isReserved;
    });
  }, [students]);

  const ladoScript = useMemo(() => {
    const queue = ladoEligible.map((s) => ({
      srNo: s.srNo,
      name: s.name,
      className: s.className,
      gender: s.gender,
      category: s.category,
      penAadhaar: s.penAadhaar,
    }));
    return `// Rajasthan Lado Protsahan & Pre-Matric Scholarship Portal Auto Helper\nwindow.__LADO_QUEUE__ = ${JSON.stringify(queue, null, 2)};\nconsole.log('Eligible Beneficiaries Loaded:', window.__LADO_QUEUE__.length);`;
  }, [ladoEligible]);

  // 2. FTB Class-wise Textbook Demand from Local DB
  const ftbSummary = useMemo(() => {
    const map = new Map<string, number>();
    students.forEach((s) => {
      const cls = s.className || 'Unspecified';
      map.set(cls, (map.get(cls) ?? 0) + 1);
    });
    return Array.from(map.entries()).map(([cls, enrolled]) => ({
      cls,
      enrolled,
      bufferSets: Math.ceil(enrolled * 1.1),
      booksPerSet: /10|11|12|9/.test(cls) ? 6 : 5,
    }));
  }, [students]);

  // 3. UDISE+ PEN Audit & Transport Voucher Eligibility
  const udiseTransportRows = useMemo(() => {
    return students.map((s) => {
      const dist = Number(s.distanceKm);
      const clsNum = Number(s.className.replace(/[^0-9]/g, '')) || 0;
      const minDist = clsNum >= 9 ? 5 : clsNum >= 6 ? 2 : 1;
      const transportEligible = Number.isFinite(dist) && dist > 0 && dist >= minDist;
      const penOk = Boolean(s.penAadhaar.trim());
      return { ...s, dist, minDist, transportEligible, penOk };
    });
  }, [students]);

  const exportInchargePdf = (mode: 'download' | 'print') => {
    let title = '';
    let columns: string[] = [];
    let rows: (string | number)[][] = [];
    let fileName = 'incharge-report.pdf';

    if (activeTab === 'incharge-lado') {
      title = 'LADO PROTSAHAN & SCHOLARSHIP BENEFICIARY VERIFICATION LIST';
      columns = ['#', 'SR No', 'Student Name', 'Class', 'Gender', 'Category', 'PEN / Aadhaar'];
      rows = ladoEligible.map((s, i) => [
        i + 1,
        s.srNo,
        s.name,
        s.className,
        s.gender,
        s.category,
        s.penAadhaar,
      ]);
      fileName = 'lado-scholarship-beneficiaries.pdf';
    } else if (activeTab === 'incharge-ftb') {
      title = 'FREE TEXTBOOK (FTB) & LIBRARY DEMAND REGISTER';
      columns = ['Class', 'Enrolled Students', 'Demand Sets (+10%)', 'Books/Set', 'Total Books'];
      rows = ftbSummary.map((r) => [
        r.cls,
        r.enrolled,
        r.bufferSets,
        r.booksPerSet,
        r.bufferSets * r.booksPerSet,
      ]);
      fileName = 'ftb-textbook-demand.pdf';
    } else {
      title = 'UDISE+ PEN COMPLETENESS & TRANSPORT VOUCHER ELIGIBILITY ROSTER';
      columns = ['#', 'SR No', 'Student Name', 'Class', 'PEN/Aadhaar', 'Dist (km)', 'Transport Status'];
      rows = udiseTransportRows.map((r, i) => [
        i + 1,
        r.srNo,
        r.name,
        r.className,
        r.penOk ? r.penAadhaar : 'MISSING',
        r.distanceKm,
        r.transportEligible ? 'ELIGIBLE' : r.distanceKm ? 'Below Rule' : '',
      ]);
      fileName = 'udise-transport-roster.pdf';
    }

    const payload = {
      title,
      subtitle: schoolProfile.schoolName || 'Rajasthan School Incharge Desk',
      metaRows: [
        { label: 'School', value: schoolProfile.schoolName },
        { label: 'UDISE+ Code', value: schoolProfile.udiseCode },
        { label: 'Session', value: schoolProfile.session },
        { label: 'Rows', value: String(rows.length) },
      ],
      columns,
      rows,
      signatures: ['Scheme Incharge', 'Principal / PEEO'],
      orientation: 'landscape' as const,
    };

    if (mode === 'print') printBilingualPdfSheet(payload);
    else exportTablePdf({ ...payload, fileName });
  };

  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-5 px-4 py-6 sm:px-7 lg:px-10">
      <div className="desk-banner rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <button
              type="button"
              onClick={onBack}
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white hover:bg-white/20"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-lg font-bold text-[#f6c445] sm:text-xl">
                {lang === 'en'
                  ? 'School Incharge Desk — Lado, FTB & UDISE/Transport'
                  : 'कार्य प्रभारी डेस्क — लाडो/छात्रवृत्ति, FTB व UDISE/ट्रांसपोर्ट'}
              </h1>
              <p className="text-xs text-emerald-100/90">
                {lang === 'en'
                  ? 'Auto-filtered directly from Local DB Students • Blank PEN/Distance fields flagged cleanly'
                  : 'लोकल डेटाबेस विद्यार्थियों से स्वतः फ़िल्टर • अनुपलब्ध PEN/दूरी स्पष्ट रूप से दर्शित'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onOpenDataHub}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/12 px-3 py-2 text-xs font-semibold text-white hover:bg-white/20"
            >
              <Database className="h-4 w-4 text-[#f6c445]" />
              <span>Students ({students.length})</span>
            </button>
            <button
              type="button"
              onClick={() => exportInchargePdf('download')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#f6c445] px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-[#eab308]"
            >
              <FileDown className="h-4 w-4" />
              <span>PDF</span>
            </button>
            <button
              type="button"
              onClick={() => exportInchargePdf('print')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/12 px-3 py-2 text-xs font-semibold text-white hover:bg-white/20"
            >
              <Printer className="h-4 w-4" />
              <span>{lang === 'en' ? 'Print' : 'प्रिंट'}</span>
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2 border-t border-white/10 pt-3">
          {[
            { id: 'incharge-lado' as const, icon: Award, en: 'Lado / Scholarship Auto', hi: 'लाडो / छात्रवृत्ति' },
            { id: 'incharge-ftb' as const, icon: BookOpen, en: 'FTB / Library', hi: 'FTB / पुस्तकालय' },
            { id: 'incharge-udise' as const, icon: Bus, en: 'UDISE / Transport', hi: 'UDISE+ / ट्रांसपोर्ट' },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                  activeTab === t.id
                    ? 'bg-[#f6c445] text-slate-950'
                    : 'bg-white/10 text-white hover:bg-white/20'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{lang === 'en' ? t.en : t.hi}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: LADO / SCHOLARSHIP */}
      {activeTab === 'incharge-lado' && (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-8 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">
              {lang === 'en'
                ? `Eligible Girls & SC/ST/OBC/MBC Students (${ladoEligible.length})`
                : `लाडो प्रोत्साहन व छात्रवृत्ति पात्र विद्यार्थी (${ladoEligible.length})`}
            </h2>
            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
              <table className="w-full border-collapse text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800">
                  <tr>
                    <th className="px-3 py-2">SR</th>
                    <th className="px-3 py-2">Name</th>
                    <th className="px-3 py-2">Class</th>
                    <th className="px-3 py-2">Gender</th>
                    <th className="px-3 py-2">Cat</th>
                    <th className="px-3 py-2">PEN / Aadhaar</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {ladoEligible.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-3 py-8 text-center text-slate-400">
                        Import Students in Local Data Hub to filter Lado/Scholarship beneficiaries.
                      </td>
                    </tr>
                  ) : (
                    ladoEligible.map((s) => (
                      <tr key={s.id}>
                        <td className="px-3 py-2 font-mono-tabular">{s.srNo}</td>
                        <td className="px-3 py-2 font-medium">{s.name}</td>
                        <td className="px-3 py-2">{s.className}</td>
                        <td className="px-3 py-2">{s.gender}</td>
                        <td className="px-3 py-2 font-bold">{s.category}</td>
                        <td className="px-3 py-2 font-mono-tabular">
                          {s.penAadhaar || (
                            <span className="font-sans text-[11px] font-bold text-amber-600">
                              Blank
                            </span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex flex-col space-y-3 rounded-2xl bg-slate-950 p-5 text-slate-100 lg:col-span-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#f6c445]">Auto Helper Script</span>
              <button
                type="button"
                onClick={() => {
                  void navigator.clipboard.writeText(ladoScript);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1800);
                }}
                className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-bold text-white"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
            <pre className="max-h-72 overflow-auto rounded-xl bg-slate-900 p-3 font-mono-tabular text-[11px] text-emerald-300">
              {ladoScript}
            </pre>
          </div>
        </div>
      )}

      {/* TAB 2: FTB / LIBRARY */}
      {activeTab === 'incharge-ftb' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">
            {lang === 'en'
              ? 'Free Textbook (FTB) Class-Wise Demand & Library Register'
              : 'निःशुल्क पाठ्यपुस्तक (FTB) कक्षा-वार मांग एवं पुस्तकालय रजिस्टर'}
          </h2>
          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
            <table className="w-full border-collapse text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800">
                <tr>
                  <th className="px-3 py-2.5">Class</th>
                  <th className="px-3 py-2.5 text-right">Enrolled (Local DB)</th>
                  <th className="px-3 py-2.5 text-right">Demand Sets (+10% Buffer)</th>
                  <th className="px-3 py-2.5 text-right">Est. Books/Set</th>
                  <th className="px-3 py-2.5 text-right">Total Books Required</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono-tabular dark:divide-slate-800">
                {ftbSummary.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-3 py-8 text-center font-sans text-slate-400">
                      Import Students in Local Data Hub to compute class-wise FTB textbook demand.
                    </td>
                  </tr>
                ) : (
                  ftbSummary.map((r) => (
                    <tr key={r.cls}>
                      <td className="px-3 py-2.5 font-sans font-bold">{r.cls}</td>
                      <td className="px-3 py-2.5 text-right">{r.enrolled}</td>
                      <td className="px-3 py-2.5 text-right font-bold text-emerald-700 dark:text-emerald-400">
                        {r.bufferSets}
                      </td>
                      <td className="px-3 py-2.5 text-right">{r.booksPerSet}</td>
                      <td className="px-3 py-2.5 text-right font-bold">
                        {r.bufferSets * r.booksPerSet}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: UDISE / TRANSPORT */}
      {activeTab === 'incharge-udise' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">
            {lang === 'en'
              ? 'UDISE+ PEN Audit & Rajasthan Transport Voucher Eligibility'
              : 'UDISE+ PEN जांच एवं राजस्थान ट्रांसपोर्ट वाउचर पात्रता सूची'}
          </h2>
          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
            <table className="w-full border-collapse text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800">
                <tr>
                  <th className="px-3 py-2">SR</th>
                  <th className="px-3 py-2">Student Name</th>
                  <th className="px-3 py-2">Class</th>
                  <th className="px-3 py-2">PEN / Aadhaar</th>
                  <th className="px-3 py-2 text-right">Distance (km)</th>
                  <th className="px-3 py-2">Transport Voucher</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {udiseTransportRows.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-3 py-8 text-center text-slate-400">
                      Import Students in Local Data Hub to audit UDISE+ PEN and Transport Voucher eligibility.
                    </td>
                  </tr>
                ) : (
                  udiseTransportRows.map((r) => (
                    <tr key={r.id}>
                      <td className="px-3 py-2 font-mono-tabular">{r.srNo}</td>
                      <td className="px-3 py-2 font-medium">{r.name}</td>
                      <td className="px-3 py-2">{r.className}</td>
                      <td className="px-3 py-2 font-mono-tabular">
                        {r.penOk ? (
                          <span className="text-emerald-700 dark:text-emerald-400">{r.penAadhaar}</span>
                        ) : (
                          <span className="font-sans font-bold text-rose-600">Missing</span>
                        )}
                      </td>
                      <td className="px-3 py-2 text-right font-mono-tabular">
                        {r.distanceKm || '—'}
                      </td>
                      <td className="px-3 py-2">
                        {r.transportEligible ? (
                          <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                            ELIGIBLE (&ge;{r.minDist} km)
                          </span>
                        ) : r.distanceKm ? (
                          <span className="text-[11px] text-slate-400">&lt;{r.minDist} km</span>
                        ) : (
                          <span className="text-[11px] text-slate-400">—</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
