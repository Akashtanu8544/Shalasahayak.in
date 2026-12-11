import { useMemo, useState } from 'react';
import { Database, Plus, Trash2 } from 'lucide-react';
import { useSchoolData } from '../../context/SchoolDataContext';
import type { Language } from '../../types/portal';
import {
  escapeHtml,
  formatDateDMY,
  formatInr,
  getTodayISO,
  numberToIndianWordsHi,
  printOfficialDocumentHtml,
} from '../../utils/officialFormPrint';
import { exportMultiSheetXlsx } from '../../utils/xlsxExport';
import { OfficialFormShell } from './OfficialFormShell';

export type StoreTransportFormId = 'form-sr-5-6-7' | 'form-transport-voucher';

interface StoreTransportFormsWorkspaceProps {
  formId: StoreTransportFormId;
  lang: Language;
  onBack: () => void;
}

export function StoreTransportFormsWorkspace({
  formId,
  lang,
  onBack,
}: StoreTransportFormsWorkspaceProps) {
  if (formId === 'form-sr-5-6-7') {
    return <Sr567StoreCondemnationTool lang={lang} onBack={onBack} />;
  }
  return <TransportVoucherPackTool lang={lang} onBack={onBack} />;
}

// ============================================================================
// 1. SR-5, SR-6 & SR-7 UNSERVICEABLE STORE CONDEMNATION & AUCTION PACK
// ============================================================================

interface StoreCondemnItem {
  id: string;
  itemNo: string;
  description: string;
  stockRegRef: string;
  makeQuality: string;
  purchaseYear: string;
  qtyOrWeight: string;
  bookValue: number;
  circumstances: string;
  currentCondition: string;
  recoverableEstimate: number;
  disposalMode: string;
  authorityOrder: string;
  buyerNameAddress: string;
  acceptedBid: number;
  rejectedBid: number;
  earnestMoney: number;
  treasuryDepositDate: string;
  deliveredOnSpot: 'हाँ' | 'नहीं';
  auctioneerCommission: number;
  remarks: string;
}

function Sr567StoreCondemnationTool({ lang, onBack }: { lang: Language; onBack: () => void }) {
  const isHi = lang === 'hi';
  const { schoolProfile } = useSchoolData();
  const [officeName, setOfficeName] = useState(
    schoolProfile.schoolName || 'कार्यालय प्रधानाचार्य, राजकीय उच्च माध्यमिक विद्यालय'
  );
  const [orderRef, setOrderRef] = useState('राउमावि/भण्डार-निस्तारण/2026-27/19');
  const [auctionDate, setAuctionDate] = useState(getTodayISO());
  const [committeeMembers, setCommitteeMembers] = useState(
    '1. प्रधानाचार्य (अध्यक्ष)  2. वरिष्ठ व्याख्याता (सदस्य)  3. भण्डार प्रभारी (सदस्य सचिव)'
  );
  const [activeSheet, setActiveSheet] = useState<'sr5' | 'sr6' | 'sr7'>('sr5');

  const [items, setItems] = useState<StoreCondemnItem[]>([
    {
      id: 'st-1',
      itemNo: '01',
      description: 'टूटी हुई लोहे व लकड़ी की छात्र डेस्क-बेंच',
      stockRegRef: 'भण्डार पंजिका क्र. 02, पृष्ठ 18',
      makeQuality: 'आयरन फ्रेम व प्लाई',
      purchaseYear: '2014-15',
      qtyOrWeight: '24 नग',
      bookValue: 48000,
      circumstances: 'अत्यधिक उपयोग व जंग लगने से मरम्मत अयोग्य',
      currentCondition: 'पूर्णतः अनुपयोगी / कबाड़',
      recoverableEstimate: 4200,
      disposalMode: 'खुली नीलामी द्वारा विक्रय',
      authorityOrder: 'कमेटी अनुशंसा एवं DEO स्वीकृति',
      buyerNameAddress: 'श्री राजू कबाड़ी, सांगानेर बाजार',
      acceptedBid: 4850,
      rejectedBid: 4400,
      earnestMoney: 1000,
      treasuryDepositDate: getTodayISO(),
      deliveredOnSpot: 'हाँ',
      auctioneerCommission: 0,
      remarks: 'ई-ग्रास चालान द्वारा राजकोष में जमा',
    },
    {
      id: 'st-2',
      itemNo: '02',
      description: 'पुराने अनुपयोगी डेस्कटॉप कंप्यूटर व UPS (ई-कचरा)',
      stockRegRef: 'ICT स्टॉक पंजिका क्र. 01, पृष्ठ 09',
      makeQuality: 'विभिन्न ब्रांड (अप्रचलित)',
      purchaseYear: '2013-14',
      qtyOrWeight: '06 सेट',
      bookValue: 162000,
      circumstances: 'तकनीकी रूप से अप्रचलित एवं मरम्मत लागत अधिक',
      currentCondition: 'अनुपयोगी / बंद अवस्था',
      recoverableEstimate: 3000,
      disposalMode: 'खुली नीलामी / अधिकृत ई-वेस्ट वेंडर',
      authorityOrder: 'कमेटी अनुशंसा',
      buyerNameAddress: 'मेसर्स जयपुर ई-रीसाइक्लर्स',
      acceptedBid: 3600,
      rejectedBid: 3100,
      earnestMoney: 500,
      treasuryDepositDate: getTodayISO(),
      deliveredOnSpot: 'हाँ',
      auctioneerCommission: 0,
      remarks: 'नियमानुसार निस्तारित',
    },
  ]);

  const totals = useMemo(() => {
    return {
      bookValue: items.reduce((s, i) => s + (Number(i.bookValue) || 0), 0),
      recoverable: items.reduce((s, i) => s + (Number(i.recoverableEstimate) || 0), 0),
      acceptedBid: items.reduce((s, i) => s + (Number(i.acceptedBid) || 0), 0),
      earnest: items.reduce((s, i) => s + (Number(i.earnestMoney) || 0), 0),
    };
  }, [items]);

  const updateItem = <K extends keyof StoreCondemnItem>(id: string, key: K, val: StoreCondemnItem[K]) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, [key]: val } : it)));
  };

  const handleExportXlsx = async () => {
    await exportMultiSheetXlsx({
      fileName: `sr-5-6-7-unserviceable-store-pack.xlsx`,
      sheets: [
        {
          sheetName: 'SR-5 (Rule 17i)',
          title: `${officeName} — प्रपत्र SR-5 (नियम 17(i)) अप्रचलित एवं अनुपयोगी सामानों का रजिस्टर`,
          subtitle: `संदर्भ: ${orderRef} | दिनांक: ${formatDateDMY(auctionDate)}`,
          columns: ['1. क्र.सं.', '2. सामान का विवरण', '3. स्टॉक रजिस्टर संदर्भ', '4. किस्म/बनावट', '5. क्रय वर्ष', '6. क्रय मूल्य (₹)', '7. अप्रचलित/अनुपयोगी कारण', '8. वर्तमान स्थिति', '9. अनुमानित वसूली मूल्य (₹)', '10. निस्तारण सुझाव', '11. टिप्पणी'],
          rows: items.map((it) => [it.itemNo, it.description, it.stockRegRef, it.makeQuality, it.purchaseYear, it.bookValue, it.circumstances, it.currentCondition, it.recoverableEstimate, it.disposalMode, it.remarks]),
          summaryRow: ['', 'कुल योग', '', '', '', totals.bookValue, '', '', totals.recoverable, '', ''],
        },
        {
          sheetName: 'SR-6 (Rule 21ii)',
          title: `${officeName} — प्रपत्र SR-6 (नियम 21(ii)) सर्वेक्षण प्रतिवेदन (Survey Report)`,
          subtitle: `संदर्भ: ${orderRef}`,
          columns: ['1. क्र.सं.', '2. सामान का विवरण', '3. संख्या / वजन', '4. पुस्तकीय / मूल मूल्य (₹)', '5. क्रय वर्ष', '6. निस्तारण की विधि', '7. सक्षम अधिकारी के आदेश'],
          rows: items.map((it) => [it.itemNo, it.description, it.qtyOrWeight, it.bookValue, it.purchaseYear, it.disposalMode, it.authorityOrder]),
          summaryRow: ['', 'कुल योग', '', totals.bookValue, '', '', ''],
        },
        {
          sheetName: 'SR-7 (Rule 23iii)',
          title: `${officeName} — प्रपत्र SR-7 (नियम 23(iii)) विक्रय लेखा (Sale Account)`,
          subtitle: `नीलामी दिनांक: ${formatDateDMY(auctionDate)}`,
          columns: ['1. क्र.सं.', '2. सामान का विवरण', '3. मात्रा/वजन', '4. क्रेता का नाम व पता', '5. स्वीकृत उच्चतम बोली (₹)', '6. अस्वीकृत बोली (₹)', '7. धरोहर राशि (₹)', '8. पूर्ण भुगतान व चालान दिनांक', '9. मौके पर सुपुर्द?', '10. नीलामकर्ता कमीशन', '11. टिप्पणी'],
          rows: items.map((it) => [it.itemNo, it.description, it.qtyOrWeight, it.buyerNameAddress, it.acceptedBid, it.rejectedBid, it.earnestMoney, formatDateDMY(it.treasuryDepositDate), it.deliveredOnSpot, it.auctioneerCommission, it.remarks]),
          summaryRow: ['', 'कुल योग', '', '', totals.acceptedBid, '', totals.earnest, '', '', 0, ''],
        },
      ],
    });
  };

  const handlePrint = () => {
    const sr5Page = `
      <div class="doc-page">
        <div class="doc-header">
          <p style="text-align:right;font-weight:700;">प्रपत्र SR-5 · GF&amp;AR भाग-II नियम 17(i)</p>
          <h1>अप्रचलित, अतिरिक्त एवं अनुपयोगी सामानों का रजिस्टर (SR-5)</h1>
          <p>${escapeHtml(officeName)} &nbsp;|&nbsp; संदर्भ: ${escapeHtml(orderRef)}</p>
        </div>
        <table class="gov-table" style="font-size:9px;">
          <thead>
            <tr>
              <th>क्र.सं.</th><th>सामान का विवरण</th><th>स्टॉक रजिस्टर संदर्भ</th><th>किस्म / बनावट</th><th>क्रय वर्ष</th>
              <th class="num">क्रय मूल्य (₹)</th><th>अनुपयोगी / अप्रचलित होने का कारण</th><th>वर्तमान दशा</th>
              <th class="num">अनुमानित वसूली मूल्य (₹)</th><th>निस्तारण का सुझाव</th><th>टिप्पणी</th>
            </tr>
          </thead>
          <tbody>
            ${items
              .map(
                (it) => `<tr>
                <td class="ctr">${escapeHtml(it.itemNo)}</td><td>${escapeHtml(it.description)}</td><td>${escapeHtml(it.stockRegRef)}</td>
                <td>${escapeHtml(it.makeQuality)}</td><td class="ctr">${escapeHtml(it.purchaseYear)}</td><td class="num">${formatInr(it.bookValue)}</td>
                <td>${escapeHtml(it.circumstances)}</td><td>${escapeHtml(it.currentCondition)}</td><td class="num">${formatInr(it.recoverableEstimate)}</td>
                <td>${escapeHtml(it.disposalMode)}</td><td>${escapeHtml(it.remarks)}</td>
              </tr>`
              )
              .join('')}
            <tr class="total-row">
              <td colspan="5" class="ctr">महायोग</td>
              <td class="num">${formatInr(totals.bookValue)}</td><td colspan="2"></td>
              <td class="num">${formatInr(totals.recoverable)}</td><td colspan="2"></td>
            </tr>
          </tbody>
        </table>
        <div class="sig-row">
          <div class="sig-block"><strong>भण्डार प्रभारी</strong></div>
          <div class="sig-block"><strong>संस्थाप्रधान / कार्यालयाध्यक्ष</strong><span>${escapeHtml(officeName)}</span></div>
        </div>
      </div>`;

    const sr6Page = `
      <div class="doc-page">
        <div class="doc-header">
          <p style="text-align:right;font-weight:700;">प्रपत्र SR-6 · GF&amp;AR भाग-II नियम 21(ii)</p>
          <h1>सर्वेक्षण प्रतिवेदन (SURVEY REPORT — SR-6)</h1>
          <p>${escapeHtml(officeName)} &nbsp;|&nbsp; दिनांक: ${escapeHtml(formatDateDMY(auctionDate))}</p>
        </div>
        <table class="gov-table">
          <thead>
            <tr><th>क्र.सं.</th><th>सामान का पूर्ण विवरण</th><th>मात्रा / वजन</th><th class="num">पुस्तकीय / मूल मूल्य (₹)</th><th>क्रय वर्ष</th><th>निस्तारण की प्रस्तावित विधि</th><th>सक्षम अधिकारी का आदेश</th></tr>
          </thead>
          <tbody>
            ${items
              .map(
                (it) => `<tr>
                <td class="ctr">${escapeHtml(it.itemNo)}</td><td>${escapeHtml(it.description)}</td><td class="ctr">${escapeHtml(it.qtyOrWeight)}</td>
                <td class="num">${formatInr(it.bookValue)}</td><td class="ctr">${escapeHtml(it.purchaseYear)}</td><td>${escapeHtml(it.disposalMode)}</td><td>${escapeHtml(it.authorityOrder)}</td>
              </tr>`
              )
              .join('')}
            <tr class="total-row"><td colspan="3" class="ctr">कुल मूल मूल्य</td><td class="num">${formatInr(totals.bookValue)}</td><td colspan="3"></td></tr>
          </tbody>
        </table>
        <p class="para"><strong>कमेटी अनुशंसा :-</strong> उपरोक्त समिति (${escapeHtml(committeeMembers)}) द्वारा भौतिक सत्यापन उपरांत उक्त सामग्री को अनुपयोगी (Unserviceable) घोषित कर नीलामी द्वारा निस्तारण की अनुशंसा की जाती है।</p>
        <div class="sig-row">
          <div class="sig-block"><strong>सदस्य-1 (भण्डार प्रभारी)</strong></div>
          <div class="sig-block"><strong>सदस्य-2 (वरिष्ठ कार्मिक)</strong></div>
          <div class="sig-block"><strong>अध्यक्ष / संस्थाप्रधान</strong></div>
        </div>
      </div>`;

    const sr7Page = `
      <div class="doc-page">
        <div class="doc-header">
          <p style="text-align:right;font-weight:700;">प्रपत्र SR-7 · GF&amp;AR भाग-II नियम 23(iii)</p>
          <h1>विक्रय लेखा (SALE ACCOUNT — SR-7)</h1>
          <p>${escapeHtml(officeName)} &nbsp;|&nbsp; नीलामी दिनांक: ${escapeHtml(formatDateDMY(auctionDate))}</p>
        </div>
        <table class="gov-table" style="font-size:9px;">
          <thead>
            <tr>
              <th>क्र.सं.</th><th>सामान का विवरण</th><th>मात्रा / वजन</th><th>क्रेता का नाम व पता</th>
              <th class="num">स्वीकृत उच्चतम बोली (₹)</th><th class="num">अस्वीकृत बोली (₹)</th><th class="num">धरोहर राशि (₹)</th>
              <th>पूर्ण राशि व राजकोष जमा दिनांक</th><th>मौके पर सुपुर्द?</th><th class="num">कमीशन</th><th>टिप्पणी</th>
            </tr>
          </thead>
          <tbody>
            ${items
              .map(
                (it) => `<tr>
                <td class="ctr">${escapeHtml(it.itemNo)}</td><td>${escapeHtml(it.description)}</td><td class="ctr">${escapeHtml(it.qtyOrWeight)}</td>
                <td>${escapeHtml(it.buyerNameAddress)}</td><td class="num"><strong>${formatInr(it.acceptedBid)}</strong></td><td class="num">${formatInr(it.rejectedBid)}</td>
                <td class="num">${formatInr(it.earnestMoney)}</td><td class="ctr">${escapeHtml(formatDateDMY(it.treasuryDepositDate))}</td>
                <td class="ctr">${escapeHtml(it.deliveredOnSpot)}</td><td class="num">${formatInr(it.auctioneerCommission)}</td><td>${escapeHtml(it.remarks)}</td>
              </tr>`
              )
              .join('')}
            <tr class="total-row">
              <td colspan="4" class="ctr">कुल नीलामी विक्रय राशि</td>
              <td class="num">${formatInr(totals.acceptedBid)}</td><td></td><td class="num">${formatInr(totals.earnest)}</td><td colspan="4">${escapeHtml(numberToIndianWordsHi(totals.acceptedBid))}</td>
            </tr>
          </tbody>
        </table>
        <p class="para">प्रमाणित किया जाता है कि नीलामी नियमानुसार खुली बोली द्वारा सम्पन्न हुई तथा प्राप्त संपूर्ण विक्रय राशि ₹${formatInr(totals.acceptedBid)}/- राजकोष में जमा करवाई गई।</p>
        <div class="sig-row">
          <div class="sig-block"><strong>भण्डार प्रभारी</strong></div>
          <div class="sig-block"><strong>नीलामी समिति सदस्य</strong></div>
          <div class="sig-block"><strong>कार्यालयाध्यक्ष / DDO</strong></div>
        </div>
      </div>`;

    printOfficialDocumentHtml(`${sr5Page}${sr6Page}${sr7Page}`, {
      title: 'SR-5 SR-6 SR-7 Unserviceable Store Pack',
      orientation: 'landscape',
      lang: 'hi',
    });
  };

  return (
    <OfficialFormShell
      formId="form-sr-5-6-7"
      lang={lang}
      onBack={onBack}
      onPrint={handlePrint}
      onExportXlsx={handleExportXlsx}
    >
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)]">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="block lg:col-span-2">
            <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{isHi ? 'कार्यालय / विद्यालय का नाम' : 'Office / School Name'}</span>
            <input type="text" value={officeName} onChange={(e) => setOfficeName(e.target.value)} className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{isHi ? 'संदर्भ क्रमांक' : 'Reference / Order No.'}</span>
            <input type="text" value={orderRef} onChange={(e) => setOrderRef(e.target.value)} className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{isHi ? 'सर्वेक्षण / नीलामी दिनांक' : 'Survey / Auction Date'}</span>
            <input type="date" value={auctionDate} onChange={(e) => setAuctionDate(e.target.value)} className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs" />
          </label>
          <label className="block sm:col-span-2 lg:col-span-4">
            <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{isHi ? 'निस्तारण / नीलामी समिति के सदस्य' : 'Condemnation / Auction Committee Members'}</span>
            <input type="text" value={committeeMembers} onChange={(e) => setCommitteeMembers(e.target.value)} className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs" />
          </label>
        </div>

        {/* Auto-synced SR-5 / SR-6 / SR-7 Editor Switcher */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4">
          <div className="flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-1">
            {(
              [
                ['sr5', 'SR-5 (नियम 17i — रजिस्टर)'],
                ['sr6', 'SR-6 (नियम 21ii — सर्वेक्षण)'],
                ['sr7', 'SR-7 (नियम 23iii — विक्रय लेखा)'],
              ] as const
            ).map(([k, lbl]) => (
              <button key={k} type="button" onClick={() => setActiveSheet(k)} className={`h-8 rounded-lg px-3 text-xs font-semibold whitespace-nowrap ${activeSheet === k ? 'bg-[var(--accent-primary)] text-white dark:text-slate-950' : 'text-[var(--text-secondary)]'}`}>
                {lbl}
              </button>
            ))}
          </div>
          <div className="font-mono-tabular text-xs font-bold text-[var(--text-primary)]">
            {isHi
              ? `पुस्तकीय मूल्य: ₹${formatInr(totals.bookValue)} · स्वीकृत बोली: ₹${formatInr(totals.acceptedBid)}`
              : `Book Value: ₹${formatInr(totals.bookValue)} · Accepted Bid: ₹${formatInr(totals.acceptedBid)}`}
          </div>
        </div>

        <div className="mt-4 space-y-3">
          {items.map((it) => (
            <div key={it.id} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5">
              <div className="mb-2 flex items-center justify-between">
                <span className="font-mono-tabular text-xs font-bold text-[var(--accent-primary)]">
                  Item #{it.itemNo} — {it.description || 'New Item'}
                </span>
                <button type="button" onClick={() => setItems((p) => p.filter((x) => x.id !== it.id))} className="inline-flex items-center gap-1 text-xs text-rose-600 hover:underline">
                  <Trash2 className="h-3.5 w-3.5" /> {isHi ? 'हटाएँ' : 'Remove'}
                </button>
              </div>

              {activeSheet === 'sr5' && (
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
                  <input type="text" placeholder="क्र.सं." value={it.itemNo} onChange={(e) => updateItem(it.id, 'itemNo', e.target.value)} className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs" />
                  <input type="text" placeholder="सामान का विवरण" value={it.description} onChange={(e) => updateItem(it.id, 'description', e.target.value)} className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs lg:col-span-2" />
                  <input type="text" placeholder="स्टॉक रजिस्टर संदर्भ" value={it.stockRegRef} onChange={(e) => updateItem(it.id, 'stockRegRef', e.target.value)} className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs" />
                  <input type="text" placeholder="किस्म / बनावट" value={it.makeQuality} onChange={(e) => updateItem(it.id, 'makeQuality', e.target.value)} className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs" />
                  <input type="text" placeholder="क्रय वर्ष" value={it.purchaseYear} onChange={(e) => updateItem(it.id, 'purchaseYear', e.target.value)} className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs" />
                  <input type="number" placeholder="क्रय मूल्य (₹)" value={it.bookValue} onChange={(e) => updateItem(it.id, 'bookValue', Number(e.target.value) || 0)} className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 font-mono-tabular text-xs" />
                  <input type="number" placeholder="अनुमानित वसूली मूल्य (₹)" value={it.recoverableEstimate} onChange={(e) => updateItem(it.id, 'recoverableEstimate', Number(e.target.value) || 0)} className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 font-mono-tabular text-xs" />
                  <input type="text" placeholder="अनुपयोगी होने का कारण" value={it.circumstances} onChange={(e) => updateItem(it.id, 'circumstances', e.target.value)} className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs lg:col-span-2" />
                  <input type="text" placeholder="वर्तमान स्थिति" value={it.currentCondition} onChange={(e) => updateItem(it.id, 'currentCondition', e.target.value)} className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs" />
                  <input type="text" placeholder="निस्तारण सुझाव" value={it.disposalMode} onChange={(e) => updateItem(it.id, 'disposalMode', e.target.value)} className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs" />
                </div>
              )}

              {activeSheet === 'sr6' && (
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
                  <input type="text" placeholder="मात्रा / वजन" value={it.qtyOrWeight} onChange={(e) => updateItem(it.id, 'qtyOrWeight', e.target.value)} className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs" />
                  <input type="number" placeholder="पुस्तकीय मूल्य (₹)" value={it.bookValue} onChange={(e) => updateItem(it.id, 'bookValue', Number(e.target.value) || 0)} className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 font-mono-tabular text-xs" />
                  <input type="text" placeholder="निस्तारण विधि" value={it.disposalMode} onChange={(e) => updateItem(it.id, 'disposalMode', e.target.value)} className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs" />
                  <input type="text" placeholder="सक्षम अधिकारी आदेश" value={it.authorityOrder} onChange={(e) => updateItem(it.id, 'authorityOrder', e.target.value)} className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs" />
                </div>
              )}

              {activeSheet === 'sr7' && (
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
                  <input type="text" placeholder="क्रेता का नाम व पता" value={it.buyerNameAddress} onChange={(e) => updateItem(it.id, 'buyerNameAddress', e.target.value)} className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs lg:col-span-2" />
                  <input type="number" placeholder="स्वीकृत बोली (₹)" value={it.acceptedBid} onChange={(e) => updateItem(it.id, 'acceptedBid', Number(e.target.value) || 0)} className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 font-mono-tabular text-xs font-bold" />
                  <input type="number" placeholder="अस्वीकृत बोली (₹)" value={it.rejectedBid} onChange={(e) => updateItem(it.id, 'rejectedBid', Number(e.target.value) || 0)} className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 font-mono-tabular text-xs" />
                  <input type="number" placeholder="धरोहर राशि (₹)" value={it.earnestMoney} onChange={(e) => updateItem(it.id, 'earnestMoney', Number(e.target.value) || 0)} className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 font-mono-tabular text-xs" />
                  <input type="date" value={it.treasuryDepositDate} onChange={(e) => updateItem(it.id, 'treasuryDepositDate', e.target.value)} className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs" />
                  <select value={it.deliveredOnSpot} onChange={(e) => updateItem(it.id, 'deliveredOnSpot', e.target.value as 'हाँ' | 'नहीं')} className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-xs">
                    <option value="हाँ">मौके पर सुपुर्द: हाँ</option>
                    <option value="नहीं">मौके पर सुपुर्द: नहीं</option>
                  </select>
                  <input type="text" placeholder="टिप्पणी / चालान नं." value={it.remarks} onChange={(e) => updateItem(it.id, 'remarks', e.target.value)} className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs" />
                </div>
              )}
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={() =>
            setItems((p) => [
              ...p,
              {
                id: `st-${Date.now()}`,
                itemNo: String(p.length + 1).padStart(2, '0'),
                description: '',
                stockRegRef: '',
                makeQuality: '',
                purchaseYear: '2016-17',
                qtyOrWeight: '1 नग',
                bookValue: 0,
                circumstances: 'अनुपयोगी एवं मरम्मत अयोग्य',
                currentCondition: 'अनुपयोगी',
                recoverableEstimate: 0,
                disposalMode: 'खुली नीलामी',
                authorityOrder: 'सक्षम स्वीकृति',
                buyerNameAddress: '',
                acceptedBid: 0,
                rejectedBid: 0,
                earnestMoney: 0,
                treasuryDepositDate: getTodayISO(),
                deliveredOnSpot: 'हाँ',
                auctioneerCommission: 0,
                remarks: '',
              },
            ])
          }
          className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 text-xs font-semibold text-[var(--accent-primary)]"
        >
          <Plus className="h-4 w-4" /> <span>{isHi ? 'अनुपयोगी वस्तु जोड़ें (SR-5/6/7 स्वतः सिंक)' : 'Add Unserviceable Item (Auto-Syncs SR-5/6/7)'}</span>
        </button>
      </div>
    </OfficialFormShell>
  );
}

// ============================================================================
// 2. TRANSPORT VOUCHER COMPLETE PACK (PRAPATRA 1-B, 2-A, 2-B, 3 & UC)
// ============================================================================

interface TvStudentRow {
  id: string;
  srNo: string;
  studentName: string;
  guardianName: string;
  className: string;
  bankName: string;
  ifsc: string;
  accountNo: string;
  accountHolder: string;
  period: string;
  facilityType: '1 (वाउचर)' | '2 (समूह परिवहन)';
  payableAmount: number;
}

function TransportVoucherPackTool({ lang, onBack }: { lang: Language; onBack: () => void }) {
  const isHi = lang === 'hi';
  const { schoolProfile, students, loadSampleData } = useSchoolData();
  const [schoolName, setSchoolName] = useState(schoolProfile.schoolName || 'रा.उ.मा.वि. सांगानेर, जयपुर');
  const [udiseCode, setUdiseCode] = useState(schoolProfile.udiseCode || '08120504201');
  const [peeoBlockDistrict, setPeeoBlockDistrict] = useState(
    [schoolProfile.peeoName || 'पीईईओ सांगानेर', schoolProfile.block || 'सांगानेर', schoolProfile.district || 'जयपुर']
      .filter(Boolean)
      .join(', ')
  );
  const [session, setSession] = useState(schoolProfile.session || '2026-27');
  const [orderDate, setOrderDate] = useState(getTodayISO());
  const [activeTab, setActiveTab] = useState<'prapatra1' | 'students' | 'uc'>('students');

  // Prapatra 1-B Class-wise Eligible Counts
  const [class1To5Count, setClass1To5Count] = useState(14);
  const [class6To8Count, setClass6To8Count] = useState(18);
  const [class9To10GirlsCount, setClass9To10GirlsCount] = useState(11);

  // Students (Prapatra 2-A, 2-B & Prapatra 3)
  const [tvStudents, setTvStudents] = useState<TvStudentRow[]>([
    {
      id: 'tv-1',
      srNo: '1042',
      studentName: 'अनन्या मीणा',
      guardianName: 'श्री हरिओम मीणा',
      className: 'कक्षा 6',
      bankName: 'SBI सांगानेर',
      ifsc: 'SBIN0031042',
      accountNo: '39845120441',
      accountHolder: 'हरिओम मीणा',
      period: 'जुलाई–दिसंबर 2026',
      facilityType: '1 (वाउचर)',
      payableAmount: 2400,
    },
    {
      id: 'tv-2',
      srNo: '2012',
      studentName: 'प्रियंका गुर्जर',
      guardianName: 'श्री राम सिंह',
      className: 'कक्षा 8',
      bankName: 'BOB सांगानेर',
      ifsc: 'BARB0SANGAN',
      accountNo: '4102010008912',
      accountHolder: 'प्रियंका गुर्जर',
      period: 'जुलाई–दिसंबर 2026',
      facilityType: '1 (वाउचर)',
      payableAmount: 3000,
    },
  ]);

  // UC (Utilization Certificate)
  const [ucGrantReceived, setUcGrantReceived] = useState(145000);
  const [ucGroupTransportSpent, setUcGroupTransportSpent] = useState(32000);
  const [ucDirectBankSpent, setUcDirectBankSpent] = useState(91200);

  const totalEligible1B = class1To5Count + class6To8Count + class9To10GirlsCount;
  const totalPrapatra3Amount = useMemo(
    () => tvStudents.reduce((s, r) => s + (Number(r.payableAmount) || 0), 0),
    [tvStudents]
  );
  const ucTotalUtilized = ucGroupTransportSpent + ucDirectBankSpent;
  const ucUnspentBalance = ucGrantReceived - ucTotalUtilized;

  const handleImportEligibleStudents = () => {
    if (students.length === 0) {
      loadSampleData();
      return;
    }
    const eligible = students.filter((s) => Number(s.distanceKm) >= 1);
    const list = eligible.length > 0 ? eligible : students;
    setTvStudents(
      list.map((s, idx) => ({
        id: `tv-imp-${idx}-${Date.now()}`,
        srNo: s.srNo || String(idx + 1),
        studentName: s.name,
        guardianName: s.fatherName || s.motherName || '',
        className: s.className,
        bankName: '',
        ifsc: '',
        accountNo: '',
        accountHolder: s.name,
        period: `सत्र ${session}`,
        facilityType: '1 (वाउचर)',
        payableAmount: Number(s.distanceKm) >= 5 ? 3000 : 2000,
      }))
    );
  };

  const handleExportXlsx = async () => {
    await exportMultiSheetXlsx({
      fileName: `transport-voucher-pack-${session}.xlsx`,
      sheets: [
        {
          sheetName: 'Prapatra 1-B Summary',
          title: `${schoolName} — ट्रांसपोर्ट वाउचर प्रपत्र 1 (भाग-ख) पात्र छात्र संख्या`,
          subtitle: `UDISE: ${udiseCode} | सत्र: ${session}`,
          columns: ['क्र.सं.', 'कक्षा वर्ग', 'पात्रता दूरी मानदंड', 'पात्र छात्र/छात्रा संख्या'],
          rows: [
            [1, 'कक्षा 1 से 5', '1 किमी से अधिक दूरी', class1To5Count],
            [2, 'कक्षा 6 से 8', '2 किमी से अधिक दूरी', class6To8Count],
            [3, 'कक्षा 9 से 10 (बालिका / पात्र)', '5 किमी से अधिक दूरी', class9To10GirlsCount],
          ],
          summaryRow: ['', 'कुल पात्र छात्र संख्या', '', totalEligible1B],
        },
        {
          sheetName: 'Prapatra 2-A & 3 List',
          title: `${schoolName} — प्रपत्र 2-क (SMC अनुशंसा) एवं प्रपत्र 3 (राशि स्वीकृति)`,
          subtitle: `UDISE: ${udiseCode} | सत्र: ${session}`,
          columns: ['क्र.सं.', 'SR नं.', 'विद्यार्थी का नाम', 'पिता/अभिभावक', 'कक्षा', 'बैंक का नाम', 'IFSC', 'खाता संख्या', 'खाताधारक', 'अवधि', 'सुविधा प्रकार', 'देय राशि (₹)'],
          rows: tvStudents.map((r, i) => [i + 1, r.srNo, r.studentName, r.guardianName, r.className, r.bankName, r.ifsc, r.accountNo, r.accountHolder, r.period, r.facilityType, r.payableAmount]),
          summaryRow: ['', '', '', '', '', '', '', '', '', '', 'महायोग', totalPrapatra3Amount],
        },
        {
          sheetName: 'Utilization Cert (UC)',
          title: `${schoolName} — ट्रांसपोर्ट वाउचर उपयोगिता प्रमाण-पत्र (UC)`,
          subtitle: `${peeoBlockDistrict} | सत्र: ${session}`,
          columns: ['विवरण (Particulars)', 'राशि (₹)'],
          rows: [
            ['प्राप्त कुल अनुदान (Received Grant)', ucGrantReceived],
            ['व्यय — समूह परिवहन व्यवस्था (Group Transport)', ucGroupTransportSpent],
            ['व्यय — प्रत्यक्ष SNA / बैंक खातों में भुगतान (Direct Bank DBT)', ucDirectBankSpent],
            ['कुल उपयोगित राशि (Total Utilized)', ucTotalUtilized],
            ['अव्ययित शेष राशि (Unspent Balance)', ucUnspentBalance],
          ],
        },
      ],
    });
  };

  const handlePrint = () => {
    const p1 = `
      <div class="doc-page">
        <div class="doc-header">
          <p style="text-align:right;font-weight:700;">राजस्थान स्कूल शिक्षा परिषद् (RajKaj Ref 8516975)</p>
          <h1>ट्रांसपोर्ट वाउचर योजना — प्रपत्र 1 (भाग-ख) एवं प्रपत्र 2 (भाग-ख)</h1>
          <p>${escapeHtml(schoolName)} · UDISE: ${escapeHtml(udiseCode)} · सत्र ${escapeHtml(session)}</p>
        </div>
        <p class="para"><strong>प्रपत्र 1 (भाग-ख) — संस्थाप्रधान प्रमाणीकरण :</strong> प्रमाणित किया जाता है कि विद्यालय में निम्नानुसार कक्षा 1 से 10 के विद्यार्थी दूरी मानदंड अनुसार ट्रांसपोर्ट वाउचर योजना हेतु पात्र हैं :-</p>
        <table class="gov-table">
          <thead><tr><th>क्र.सं.</th><th>कक्षा वर्ग</th><th>पात्रता मानदंड</th><th class="ctr">पात्र विद्यार्थी संख्या</th></tr></thead>
          <tbody>
            <tr><td class="ctr">1</td><td>कक्षा 1 से 5</td><td>1 किमी से अधिक दूरी</td><td class="ctr"><strong>${class1To5Count}</strong></td></tr>
            <tr><td class="ctr">2</td><td>कक्षा 6 से 8</td><td>2 किमी से अधिक दूरी</td><td class="ctr"><strong>${class6To8Count}</strong></td></tr>
            <tr><td class="ctr">3</td><td>कक्षा 9 से 10</td><td>5 किमी से अधिक दूरी</td><td class="ctr"><strong>${class9To10GirlsCount}</strong></td></tr>
            <tr class="total-row"><td colspan="3" class="ctr">कुल पात्र विद्यार्थी योग</td><td class="ctr">${totalEligible1B}</td></tr>
          </tbody>
        </table>
        <p class="para" style="margin-top:16px;"><strong>प्रपत्र 2 (भाग-ख) — शाला दर्पण प्रविष्टि अनुमोदन :</strong> प्रमाणित किया जाता है कि SMC/SDMC द्वारा अनुशंसित समस्त पात्र विद्यार्थियों का डेटा शाला दर्पण पोर्टल पर सत्यापित एवं लॉक कर दिया गया है।</p>
        <div class="sig-row">
          <div class="sig-block"><strong>अध्यक्ष SMC / SDMC</strong></div>
          <div class="sig-block"><strong>संस्थाप्रधान / PEEO</strong><span>${escapeHtml(schoolName)}</span></div>
        </div>
      </div>`;

    const p2 = `
      <div class="doc-page">
        <div class="doc-header">
          <h1>प्रपत्र 2 (भाग-क) : SMC / SDMC अनुशंसा एवं बैंक विवरण सूची</h1>
          <p>${escapeHtml(schoolName)} · सत्र ${escapeHtml(session)}</p>
        </div>
        <table class="gov-table" style="font-size:9.5px;">
          <thead>
            <tr><th>क्र.सं.</th><th>SR नं.</th><th>विद्यार्थी का नाम</th><th>पिता / अभिभावक</th><th>कक्षा</th><th>बैंक का नाम</th><th>IFSC कोड</th><th>खाता संख्या</th><th>खाताधारक का नाम</th></tr>
          </thead>
          <tbody>
            ${tvStudents
              .map(
                (r, i) => `<tr>
                <td class="ctr">${i + 1}</td><td class="ctr">${escapeHtml(r.srNo)}</td><td>${escapeHtml(r.studentName)}</td>
                <td>${escapeHtml(r.guardianName)}</td><td class="ctr">${escapeHtml(r.className)}</td><td>${escapeHtml(r.bankName)}</td>
                <td class="ctr">${escapeHtml(r.ifsc)}</td><td class="ctr">${escapeHtml(r.accountNo)}</td><td>${escapeHtml(r.accountHolder)}</td>
              </tr>`
              )
              .join('')}
          </tbody>
        </table>
        <div class="sig-row">
          <div class="sig-block"><strong>अध्यक्ष SMC / SDMC</strong></div>
          <div class="sig-block"><strong>प्रधानाचार्य / संस्थाप्रधान</strong></div>
        </div>
      </div>`;

    const p3 = `
      <div class="doc-page">
        <div class="doc-header">
          <h1>प्रपत्र 3 : SMC / SDMC ट्रांसपोर्ट वाउचर राशि भुगतान स्वीकृति आदेश</h1>
          <p>${escapeHtml(schoolName)} · सत्र ${escapeHtml(session)} · दिनांक: ${escapeHtml(formatDateDMY(orderDate))}</p>
        </div>
        <table class="gov-table" style="font-size:9.5px;">
          <thead>
            <tr><th>क्र.सं.</th><th>SR नं.</th><th>विद्यार्थी का नाम</th><th>अभिभावक का नाम</th><th>कक्षा</th><th>अवधि</th><th>सुविधा प्रकार (1=वाउचर/2=समूह)</th><th class="num">देय राशि (₹)</th></tr>
          </thead>
          <tbody>
            ${tvStudents
              .map(
                (r, i) => `<tr>
                <td class="ctr">${i + 1}</td><td class="ctr">${escapeHtml(r.srNo)}</td><td>${escapeHtml(r.studentName)}</td>
                <td>${escapeHtml(r.guardianName)}</td><td class="ctr">${escapeHtml(r.className)}</td><td class="ctr">${escapeHtml(r.period)}</td>
                <td class="ctr">${escapeHtml(r.facilityType)}</td><td class="num"><strong>${formatInr(r.payableAmount)}</strong></td>
              </tr>`
              )
              .join('')}
            <tr class="total-row"><td colspan="7" class="num">कुल स्वीकृत देय राशि</td><td class="num">${formatInr(totalPrapatra3Amount)}</td></tr>
          </tbody>
        </table>
        <p class="para"><strong>शब्दों में :-</strong> ₹${formatInr(totalPrapatra3Amount)}/- (${escapeHtml(numberToIndianWordsHi(totalPrapatra3Amount))})।</p>
        <div class="sig-row">
          <div class="sig-block"><strong>अध्यक्ष SMC / SDMC</strong></div>
          <div class="sig-block"><strong>संस्थाप्रधान / सचिव SMC</strong></div>
        </div>
      </div>`;

    const uc = `
      <div class="doc-page">
        <div class="doc-header">
          <h1>उपयोगिता प्रमाण-पत्र (UTILIZATION CERTIFICATE — UC)</h1>
          <h2>ट्रांसपोर्ट वाउचर योजना · सत्र ${escapeHtml(session)}</h2>
          <p>${escapeHtml(schoolName)} · ${escapeHtml(peeoBlockDistrict)} · UDISE: ${escapeHtml(udiseCode)}</p>
        </div>
        <table class="gov-table">
          <thead><tr><th>क्र.सं.</th><th>वित्तीय विवरण (PEEO / ब्लॉक / जिला स्तर)</th><th class="num">राशि (₹)</th></tr></thead>
          <tbody>
            <tr><td class="ctr">1</td><td>प्राप्त कुल अनुदान राशि (Received Grant)</td><td class="num"><strong>${formatInr(ucGrantReceived)}</strong></td></tr>
            <tr><td class="ctr">2(अ)</td><td>समूह परिवहन व्यवस्था पर व्यय (Group Transport)</td><td class="num">${formatInr(ucGroupTransportSpent)}</td></tr>
            <tr><td class="ctr">2(ब)</td><td>प्रत्यक्ष SNA द्वारा विद्यार्थियों के बैंक खातों में भुगतान</td><td class="num">${formatInr(ucDirectBankSpent)}</td></tr>
            <tr class="total-row"><td class="ctr">3</td><td>कुल उपयोगित राशि (Total Utilized = 2अ + 2ब)</td><td class="num">${formatInr(ucTotalUtilized)}</td></tr>
            <tr class="total-row"><td class="ctr">4</td><td>अव्ययित शेष राशि (Unspent Balance = 1 - 3)</td><td class="num">${formatInr(ucUnspentBalance)}</td></tr>
          </tbody>
        </table>
        <p class="para">प्रमाणित किया जाता है कि उपरोक्त उपयोगित राशि ₹${formatInr(ucTotalUtilized)}/- (${escapeHtml(numberToIndianWordsHi(ucTotalUtilized))}) ट्रांसपोर्ट वाउचर योजना के दिशा-निर्देशों के अनुरूप पात्र विद्यार्थियों हेतु ही व्यय की गई है।</p>
        <div class="sig-row">
          <div class="sig-block"><strong>संस्थाप्रधान / PEEO</strong><span>मय कार्यालय मोहर</span></div>
          <div class="sig-block"><strong>मुख्य ब्लॉक शिक्षा अधिकारी (CBEO)</strong><span>सत्यापन एवं प्रतिहस्ताक्षर</span></div>
        </div>
      </div>`;

    printOfficialDocumentHtml(`${p1}${p2}${p3}${uc}`, {
      title: `Transport Voucher Pack ${session}`,
      orientation: 'landscape',
      lang: 'hi',
    });
  };

  return (
    <OfficialFormShell
      formId="form-transport-voucher"
      lang={lang}
      onBack={onBack}
      onPrint={handlePrint}
      onExportXlsx={handleExportXlsx}
    >
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)]">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="block lg:col-span-2">
            <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{isHi ? 'विद्यालय का नाम' : 'School Name'}</span>
            <input type="text" value={schoolName} onChange={(e) => setSchoolName(e.target.value)} className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">UDISE &amp; Session</span>
            <div className="flex gap-1.5">
              <input type="text" value={udiseCode} onChange={(e) => setUdiseCode(e.target.value)} className="h-9 w-3/5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 font-mono-tabular text-xs" />
              <input type="text" value={session} onChange={(e) => setSession(e.target.value)} className="h-9 w-2/5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 font-mono-tabular text-xs" />
            </div>
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">{isHi ? 'पीईईओ / ब्लॉक / जिला व दिनांक' : 'PEEO / Block & Date'}</span>
            <div className="flex gap-1.5">
              <input type="text" value={peeoBlockDistrict} onChange={(e) => setPeeoBlockDistrict(e.target.value)} className="h-9 w-3/5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs" />
              <input type="date" value={orderDate} onChange={(e) => setOrderDate(e.target.value)} className="h-9 w-2/5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs" />
            </div>
          </label>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4">
          <div className="flex flex-wrap items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-1">
            {(
              [
                ['prapatra1', 'प्रपत्र 1-ख (छात्र संख्या)'],
                ['students', `प्रपत्र 2-क, 2-ख व 3 (${tvStudents.length} छात्र)`],
                ['uc', 'उपयोगिता प्रमाण-पत्र (UC)'],
              ] as const
            ).map(([k, lbl]) => (
              <button key={k} type="button" onClick={() => setActiveTab(k)} className={`h-8 rounded-lg px-3 text-xs font-semibold whitespace-nowrap ${activeTab === k ? 'bg-[var(--accent-primary)] text-white dark:text-slate-950' : 'text-[var(--text-secondary)]'}`}>
                {lbl}
              </button>
            ))}
          </div>
          <button type="button" onClick={handleImportEligibleStudents} className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[var(--accent-primary)]/12 px-3 text-xs font-bold text-[var(--accent-primary)]">
            <Database className="h-3.5 w-3.5" />
            <span>{students.length > 0 ? (isHi ? `लोकल डेटाबेस से पात्र छात्र लोड (${students.length})` : `Import Eligible Students (${students.length})`) : (isHi ? 'डेमो छात्र डेटा लोड करें' : 'Load Sample Students')}</span>
          </button>
        </div>

        {activeTab === 'prapatra1' && (
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-4">
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">कक्षा 1–5 पात्र (&gt;1 km)</span>
              <input type="number" value={class1To5Count} onChange={(e) => setClass1To5Count(Math.max(0, Number(e.target.value) || 0))} className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 font-mono-tabular text-sm font-bold" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">कक्षा 6–8 पात्र (&gt;2 km)</span>
              <input type="number" value={class6To8Count} onChange={(e) => setClass6To8Count(Math.max(0, Number(e.target.value) || 0))} className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 font-mono-tabular text-sm font-bold" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">कक्षा 9–10 पात्र (&gt;5 km)</span>
              <input type="number" value={class9To10GirlsCount} onChange={(e) => setClass9To10GirlsCount(Math.max(0, Number(e.target.value) || 0))} className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 font-mono-tabular text-sm font-bold" />
            </label>
            <div className="flex flex-col justify-center rounded-xl bg-emerald-500/10 px-4 py-2">
              <span className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">कुल पात्र छात्र</span>
              <span className="font-mono-tabular text-xl font-extrabold text-emerald-800 dark:text-emerald-300">{totalEligible1B}</span>
            </div>
          </div>
        )}

        {activeTab === 'students' && (
          <div className="mt-4">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[980px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]">
                    <th className="px-2 py-2.5">SR</th>
                    <th className="px-2 py-2.5">विद्यार्थी व अभिभावक</th>
                    <th className="px-2 py-2.5">कक्षा</th>
                    <th className="px-2 py-2.5">बैंक / IFSC</th>
                    <th className="px-2 py-2.5">खाता नं. / धारक</th>
                    <th className="px-2 py-2.5">अवधि / प्रकार</th>
                    <th className="px-2 py-2.5 text-right">देय राशि (₹)</th>
                    <th className="px-2 py-2.5" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {tvStudents.map((r) => (
                    <tr key={r.id}>
                      <td className="px-2 py-2"><input type="text" value={r.srNo} onChange={(e) => setTvStudents((p) => p.map((x) => x.id === r.id ? { ...x, srNo: e.target.value } : x))} className="h-8 w-16 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 font-mono-tabular text-xs" /></td>
                      <td className="px-2 py-2">
                        <div className="space-y-1">
                          <input type="text" placeholder="विद्यार्थी" value={r.studentName} onChange={(e) => setTvStudents((p) => p.map((x) => x.id === r.id ? { ...x, studentName: e.target.value } : x))} className="h-7 w-36 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs" />
                          <input type="text" placeholder="पिता/अभिभावक" value={r.guardianName} onChange={(e) => setTvStudents((p) => p.map((x) => x.id === r.id ? { ...x, guardianName: e.target.value } : x))} className="h-7 w-36 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs" />
                        </div>
                      </td>
                      <td className="px-2 py-2"><input type="text" value={r.className} onChange={(e) => setTvStudents((p) => p.map((x) => x.id === r.id ? { ...x, className: e.target.value } : x))} className="h-8 w-20 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs" /></td>
                      <td className="px-2 py-2">
                        <div className="space-y-1">
                          <input type="text" placeholder="बैंक" value={r.bankName} onChange={(e) => setTvStudents((p) => p.map((x) => x.id === r.id ? { ...x, bankName: e.target.value } : x))} className="h-7 w-28 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs" />
                          <input type="text" placeholder="IFSC" value={r.ifsc} onChange={(e) => setTvStudents((p) => p.map((x) => x.id === r.id ? { ...x, ifsc: e.target.value } : x))} className="h-7 w-28 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 font-mono-tabular text-xs" />
                        </div>
                      </td>
                      <td className="px-2 py-2">
                        <div className="space-y-1">
                          <input type="text" placeholder="खाता नं." value={r.accountNo} onChange={(e) => setTvStudents((p) => p.map((x) => x.id === r.id ? { ...x, accountNo: e.target.value } : x))} className="h-7 w-32 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 font-mono-tabular text-xs" />
                          <input type="text" placeholder="खाताधारक" value={r.accountHolder} onChange={(e) => setTvStudents((p) => p.map((x) => x.id === r.id ? { ...x, accountHolder: e.target.value } : x))} className="h-7 w-32 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs" />
                        </div>
                      </td>
                      <td className="px-2 py-2">
                        <div className="space-y-1">
                          <input type="text" value={r.period} onChange={(e) => setTvStudents((p) => p.map((x) => x.id === r.id ? { ...x, period: e.target.value } : x))} className="h-7 w-28 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs" />
                          <select value={r.facilityType} onChange={(e) => setTvStudents((p) => p.map((x) => x.id === r.id ? { ...x, facilityType: e.target.value as TvStudentRow['facilityType'] } : x))} className="h-7 w-28 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-1.5 text-xs">
                            <option value="1 (वाउचर)">1 (वाउचर)</option>
                            <option value="2 (समूह परिवहन)">2 (समूह परिवहन)</option>
                          </select>
                        </div>
                      </td>
                      <td className="px-2 py-2 text-right">
                        <input type="number" value={r.payableAmount} onChange={(e) => setTvStudents((p) => p.map((x) => x.id === r.id ? { ...x, payableAmount: Number(e.target.value) || 0 } : x))} className="h-8 w-20 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-right font-mono-tabular text-xs font-bold" />
                      </td>
                      <td className="px-2 py-2"><button type="button" onClick={() => setTvStudents((p) => p.filter((x) => x.id !== r.id))} className="p-1 text-[var(--text-muted)] hover:text-rose-600"><Trash2 className="h-3.5 w-3.5" /></button></td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 border-[var(--border-subtle)] bg-[var(--bg-canvas)] font-bold">
                    <td colSpan={6} className="px-3 py-2.5 text-right">कुल स्वीकृत राशि (प्रपत्र 3)</td>
                    <td className="px-2 py-2.5 text-right font-mono-tabular text-emerald-700 dark:text-emerald-400">₹{formatInr(totalPrapatra3Amount)}</td>
                    <td />
                  </tr>
                </tfoot>
              </table>
            </div>
            <button type="button" onClick={() => setTvStudents((p) => [...p, { id: `tv-${Date.now()}`, srNo: '', studentName: '', guardianName: '', className: 'कक्षा 6', bankName: '', ifsc: '', accountNo: '', accountHolder: '', period: `सत्र ${session}`, facilityType: '1 (वाउचर)', payableAmount: 2000 }])} className="mt-3 inline-flex h-9 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 text-xs font-semibold text-[var(--accent-primary)]">
              <Plus className="h-4 w-4" /> <span>{isHi ? 'पात्र विद्यार्थी जोड़ें' : 'Add Eligible Student'}</span>
            </button>
          </div>
        )}

        {activeTab === 'uc' && (
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">प्राप्त अनुदान (₹)</span>
              <input type="number" value={ucGrantReceived} onChange={(e) => setUcGrantReceived(Number(e.target.value) || 0)} className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 font-mono-tabular text-sm font-bold" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">समूह परिवहन व्यय (₹)</span>
              <input type="number" value={ucGroupTransportSpent} onChange={(e) => setUcGroupTransportSpent(Number(e.target.value) || 0)} className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 font-mono-tabular text-sm" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">प्रत्यक्ष SNA बैंक DBT (₹)</span>
              <input type="number" value={ucDirectBankSpent} onChange={(e) => setUcDirectBankSpent(Number(e.target.value) || 0)} className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 font-mono-tabular text-sm" />
            </label>
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">कुल उपयोगित (Utilized)</span>
              <div className="mt-1 font-mono-tabular text-lg font-bold text-[var(--text-primary)]">₹{formatInr(ucTotalUtilized)}</div>
            </div>
            <div className="rounded-xl bg-emerald-500/10 px-4 py-2">
              <span className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">अव्ययित शेष (Unspent)</span>
              <div className={`mt-1 font-mono-tabular text-lg font-extrabold ${ucUnspentBalance < 0 ? 'text-rose-600' : 'text-emerald-800 dark:text-emerald-300'}`}>₹{formatInr(ucUnspentBalance)}</div>
            </div>
          </div>
        )}
      </div>
    </OfficialFormShell>
  );
}
