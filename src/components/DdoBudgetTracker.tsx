import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Download,
  FileDown,
  FileSpreadsheet,
  Landmark,
  Pin,
  Plus,
  Printer,
  RotateCcw,
  Search,
  Trash2,
  Upload,
  Wallet,
} from 'lucide-react';
import { useSchoolData } from '../context/SchoolDataContext';
import { useUserPrefs } from '../context/UserPrefsContext';
import type { Language } from '../types/portal';
import { exportCsvFile, exportTablePdf } from '../utils/pdfExport';
import {
  escapeHtml,
  formatDateDMY,
  formatInr,
  getTodayISO,
  numberToIndianWordsEn,
  printOfficialDocumentHtml,
} from '../utils/officialFormPrint';
import { exportMultiSheetXlsx } from '../utils/xlsxExport';
import { StepWizardBar, StepWizardNavFooter, type WizardStepItem } from './ui/StepWizard';

const DDO_STEPS: WizardStepItem[] = [
  { id: 'office', label: { hi: 'डीडीओ कार्यालय', en: 'DDO Office' }, shortLabel: { hi: 'कार्यालय', en: 'Office' } },
  { id: 'heads', label: { hi: 'बजट मद व आवंटन', en: 'Budget Heads' }, shortLabel: { hi: 'बजट मद', en: 'Heads' } },
  { id: 'bills', label: { hi: 'बिल व व्यय प्रविष्टि', en: 'Expenditure Bills' }, shortLabel: { hi: 'व्यय बिल', en: 'Bills' } },
  { id: 'preview', label: { hi: 'प्रीव्यू एवं PDF/XLSX', en: 'Preview & Export' }, shortLabel: { hi: 'प्रीव्यू / प्रिंट', en: 'Preview' } },
];

interface DdoBudgetTrackerProps {
  lang: Language;
  onBack: () => void;
}

type BudgetCategory = 'salary' | 'office' | 'grant' | 'welfare';

interface BudgetHeadRecord {
  id: string;
  majorHead: string;
  objectHead: string;
  nameEn: string;
  nameHi: string;
  category: BudgetCategory;
  allotment: number;
  revisedAllotment: number;
  sanctionOrderNo: string;
}

interface ExpenditureEntry {
  id: string;
  headId: string;
  billNo: string;
  tvNo: string;
  dateISO: string;
  vendorOrPurpose: string;
  amount: number;
  paymentMode: 'IFMS 3.0' | 'SNA-SPARSH' | 'PD Account' | 'ECS / Treasury';
  remarks: string;
}

interface DdoBudgetState {
  financialYear: string;
  ddoCode: string;
  treasuryName: string;
  officeName: string;
  peeoBlock: string;
  heads: BudgetHeadRecord[];
  expenditures: ExpenditureEntry[];
}

const STORAGE_KEY = 'shalasahayak_ddo_budget_tracker_v1';

const DEFAULT_BUDGET_HEADS: BudgetHeadRecord[] = [
  {
    id: 'bh-01',
    majorHead: '2202-02-109-01-01',
    objectHead: '01',
    nameEn: 'Pay & Allowances (Salary — Teaching & Non-Teaching)',
    nameHi: 'वेतन एवं भत्ते (शैक्षणिक एवं अशैक्षणिक स्टाफ़)',
    category: 'salary',
    allotment: 8400000,
    revisedAllotment: 8400000,
    sanctionOrderNo: 'BFC/2026-27/01',
  },
  {
    id: 'bh-03',
    majorHead: '2202-02-109-01-01',
    objectHead: '03',
    nameEn: 'Dearness Allowance (DA) & Arrears',
    nameHi: 'महंगाई भत्ता (DA) एवं एरियर',
    category: 'salary',
    allotment: 4850000,
    revisedAllotment: 5100000,
    sanctionOrderNo: 'FD/DA/63%/2026',
  },
  {
    id: 'bh-04',
    majorHead: '2202-02-109-01-01',
    objectHead: '04',
    nameEn: 'House Rent Allowance (HRA) & Other Allowances',
    nameHi: 'मकान किराया भत्ता (HRA) एवं अन्य भत्ते',
    category: 'salary',
    allotment: 920000,
    revisedAllotment: 920000,
    sanctionOrderNo: 'BFC/2026-27/04',
  },
  {
    id: 'bh-05',
    majorHead: '2202-02-109-01-01',
    objectHead: '05',
    nameEn: 'Office Expenses, Stationery & Contingency',
    nameHi: 'कार्यालय व्यय, स्टेशनरी एवं आकस्मिक व्यय',
    category: 'office',
    allotment: 60000,
    revisedAllotment: 60000,
    sanctionOrderNo: 'DEO/OE/2026/114',
  },
  {
    id: 'bh-06',
    majorHead: '2202-02-109-01-01',
    objectHead: '06',
    nameEn: 'Electricity, Water & Telephone Charges',
    nameHi: 'विद्युत, जल एवं दूरभाष प्रभार',
    category: 'office',
    allotment: 85000,
    revisedAllotment: 85000,
    sanctionOrderNo: 'DEO/ELEC/2026/88',
  },
  {
    id: 'bh-11',
    majorHead: '2202-02-109-01-01',
    objectHead: '11',
    nameEn: 'Medical Reimbursement & RGHS Claims',
    nameHi: 'चिकित्सा पुनर्भरण एवं आरजीएचएस भुगतान',
    category: 'salary',
    allotment: 120000,
    revisedAllotment: 120000,
    sanctionOrderNo: 'BFC/MED/2026',
  },
  {
    id: 'bh-13',
    majorHead: '2202-02-109-01-01',
    objectHead: '13',
    nameEn: 'Domestic Travel Expenses (TA / DA)',
    nameHi: 'यात्रा व्यय (TA / DA)',
    category: 'office',
    allotment: 25000,
    revisedAllotment: 25000,
    sanctionOrderNo: 'BFC/TA/2026',
  },
  {
    id: 'bh-26',
    majorHead: 'Samagra-SNA-CSG',
    objectHead: '26',
    nameEn: 'Composite School Grant (CSG — Samagra Shiksha)',
    nameHi: 'कम्पोजिट स्कूल ग्रांट (CSG — समग्र शिक्षा)',
    category: 'grant',
    allotment: 75000,
    revisedAllotment: 75000,
    sanctionOrderNo: 'RCScE/CSG/2026/402',
  },
  {
    id: 'bh-27',
    majorHead: '2202-02-109-01-01',
    objectHead: '27',
    nameEn: 'Minor Repairs, Building Maintenance & Swachhta',
    nameHi: 'लघु मरम्मत, भवन संधारण एवं स्वच्छता',
    category: 'grant',
    allotment: 50000,
    revisedAllotment: 50000,
    sanctionOrderNo: 'DEO/REP/2026/65',
  },
  {
    id: 'bh-28',
    majorHead: 'MDM-PM-POSHAN',
    objectHead: '28',
    nameEn: 'PM POSHAN (MDM) Cooking Cost & Cook Honorarium',
    nameHi: 'पीएम पोषण (MDM) कन्वर्जन लागत व कुक मानदेय',
    category: 'welfare',
    allotment: 340000,
    revisedAllotment: 340000,
    sanctionOrderNo: 'MDM/SNA/2026/19',
  },
  {
    id: 'bh-29',
    majorHead: 'Samagra-SNA-TV',
    objectHead: '29',
    nameEn: 'Student Transport Voucher Grant (Class 1–10)',
    nameHi: 'विद्यार्थी ट्रांसपोर्ट वाउचर अनुदान (कक्षा 1–10)',
    category: 'welfare',
    allotment: 145000,
    revisedAllotment: 145000,
    sanctionOrderNo: 'RSSP/TV/2026/851',
  },
  {
    id: 'bh-31',
    majorHead: '2202-80-107',
    objectHead: '31',
    nameEn: 'Student Scholarships & Uniform / Cycle Welfare',
    nameHi: 'छात्रवृत्ति एवं विद्यार्थी कल्याण अनुदान',
    category: 'welfare',
    allotment: 180000,
    revisedAllotment: 180000,
    sanctionOrderNo: 'SCH/2026/210',
  },
];

const DEFAULT_EXPENDITURES: ExpenditureEntry[] = [
  {
    id: 'exp-1',
    headId: 'bh-01',
    billNo: 'IFMS-2026-041',
    tvNo: 'TV-44102',
    dateISO: '2026-05-01',
    vendorOrPurpose: 'April 2026 Regular Staff Salary Bill',
    amount: 710000,
    paymentMode: 'IFMS 3.0',
    remarks: 'Passed by Sub-Treasury',
  },
  {
    id: 'exp-2',
    headId: 'bh-03',
    billNo: 'IFMS-2026-042',
    tvNo: 'TV-44118',
    dateISO: '2026-05-01',
    vendorOrPurpose: 'April 2026 Dearness Allowance (60%)',
    amount: 426000,
    paymentMode: 'IFMS 3.0',
    remarks: 'Auto-salary batch',
  },
  {
    id: 'exp-3',
    headId: 'bh-05',
    billNo: 'OE-2026-009',
    tvNo: 'TV-44890',
    dateISO: '2026-07-14',
    vendorOrPurpose: 'Chalk, Registers, Attendance & Exam Stationery',
    amount: 18450,
    paymentMode: 'IFMS 3.0',
    remarks: 'Verified in Stock Register p.14',
  },
  {
    id: 'exp-4',
    headId: 'bh-06',
    billNo: 'ELEC-2026-014',
    tvNo: 'TV-45210',
    dateISO: '2026-08-08',
    vendorOrPurpose: 'JVVNL School Electricity Bill (Apr–Jul)',
    amount: 34200,
    paymentMode: 'IFMS 3.0',
    remarks: 'Meter No. RJ-224109',
  },
  {
    id: 'exp-5',
    headId: 'bh-26',
    billNo: 'SNA-CSG-004',
    tvNo: 'SNA-8921',
    dateISO: '2026-09-10',
    vendorOrPurpose: 'Swachhta Material (10% Mandatory) & Lab Glassware',
    amount: 42500,
    paymentMode: 'SNA-SPARSH',
    remarks: 'SDMC Resolution #4 dt. 05-09-2026',
  },
  {
    id: 'exp-6',
    headId: 'bh-28',
    billNo: 'MDM-2026-011',
    tvNo: 'SNA-9104',
    dateISO: '2026-10-06',
    vendorOrPurpose: 'Q1–Q2 MDM Conversion Cost & Cook Honorarium',
    amount: 168000,
    paymentMode: 'SNA-SPARSH',
    remarks: 'Reconciled with ShalaDarpan MDM return',
  },
  {
    id: 'exp-7',
    headId: 'bh-29',
    billNo: 'TV-SNA-002',
    tvNo: 'SNA-9450',
    dateISO: '2026-11-12',
    vendorOrPurpose: 'Transport Voucher Direct DBT (38 Eligible Students)',
    amount: 91200,
    paymentMode: 'SNA-SPARSH',
    remarks: 'Prapatra-3 Approved by SMC/SDMC',
  },
];

function loadSavedState(fallbackOffice: string, fallbackBlock: string): DdoBudgetState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<DdoBudgetState>;
      if (Array.isArray(parsed.heads) && Array.isArray(parsed.expenditures)) {
        return {
          financialYear: parsed.financialYear || '2026-27',
          ddoCode: parsed.ddoCode || '15428',
          treasuryName: parsed.treasuryName || 'Sub-Treasury Sanganer, Jaipur',
          officeName: parsed.officeName || fallbackOffice,
          peeoBlock: parsed.peeoBlock || fallbackBlock,
          heads: parsed.heads,
          expenditures: parsed.expenditures,
        };
      }
    }
  } catch {
    // ignore corrupted local storage
  }
  return {
    financialYear: '2026-27',
    ddoCode: '15428',
    treasuryName: 'Sub-Treasury Office',
    officeName: fallbackOffice || 'Govt. Senior Secondary School, Rajasthan',
    peeoBlock: fallbackBlock || 'PEEO / Block Office',
    heads: DEFAULT_BUDGET_HEADS,
    expenditures: DEFAULT_EXPENDITURES,
  };
}

export function DdoBudgetTracker({ lang, onBack }: DdoBudgetTrackerProps) {
  const isHi = lang === 'hi';
  const { schoolProfile } = useSchoolData();
  const { isPinned, togglePin } = useUserPrefs();
  const pinned = isPinned('ws:ddo-budget-tracker');

  const [step, setStep] = useState(0);
  const [showAddHeadForm, setShowAddHeadForm] = useState(false);

  const [state, setState] = useState<DdoBudgetState>(() =>
    loadSavedState(
      schoolProfile.schoolName,
      [schoolProfile.peeoName, schoolProfile.block, schoolProfile.district].filter(Boolean).join(', ')
    )
  );

  const [categoryFilter, setCategoryFilter] = useState<'all' | BudgetCategory>('all');
  const [searchTerm, setSearchTerm] = useState('');

  // New Expenditure form state
  const [expHeadId, setExpHeadId] = useState<string>(() => state.heads[0]?.id ?? '');
  const [expBillNo, setExpBillNo] = useState('');
  const [expTvNo, setExpTvNo] = useState('');
  const [expDate, setExpDate] = useState(getTodayISO());
  const [expVendor, setExpVendor] = useState('');
  const [expAmount, setExpAmount] = useState('');
  const [expMode, setExpMode] = useState<ExpenditureEntry['paymentMode']>('IFMS 3.0');
  const [expRemarks, setExpRemarks] = useState('');

  // New Budget Head form state
  const [newMajorHead, setNewMajorHead] = useState('2202-02-109-01-01');
  const [newObjectHead, setNewObjectHead] = useState('35');
  const [newHeadNameEn, setNewHeadNameEn] = useState('');
  const [newHeadNameHi, setNewHeadNameHi] = useState('');
  const [newHeadCategory, setNewHeadCategory] = useState<BudgetCategory>('grant');
  const [newAllotment, setNewAllotment] = useState('');
  const [newOrderNo, setNewOrderNo] = useState('');
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  const importInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota
    }
  }, [state]);

  // Sync office name from SchoolDataContext if user hadn't edited default placeholder
  useEffect(() => {
    if (
      schoolProfile.schoolName &&
      state.officeName === 'Govt. Senior Secondary School, Rajasthan'
    ) {
      setState((prev) => ({
        ...prev,
        officeName: schoolProfile.schoolName,
        peeoBlock:
          [schoolProfile.peeoName, schoolProfile.block, schoolProfile.district]
            .filter(Boolean)
            .join(', ') || prev.peeoBlock,
      }));
    }
  }, [schoolProfile, state.officeName]);

  const headStats = useMemo(() => {
    const spentByHead = new Map<string, number>();
    const countByHead = new Map<string, number>();
    for (const exp of state.expenditures) {
      spentByHead.set(exp.headId, (spentByHead.get(exp.headId) ?? 0) + (Number(exp.amount) || 0));
      countByHead.set(exp.headId, (countByHead.get(exp.headId) ?? 0) + 1);
    }

    return state.heads.map((h) => {
      const effectiveBudget = h.revisedAllotment > 0 ? h.revisedAllotment : h.allotment;
      const expended = spentByHead.get(h.id) ?? 0;
      const balance = effectiveBudget - expended;
      const pct = effectiveBudget > 0 ? Math.min(999, (expended / effectiveBudget) * 100) : 0;
      const status: 'over' | 'low' | 'healthy' =
        balance < 0 ? 'over' : pct >= 85 ? 'low' : 'healthy';
      return {
        ...h,
        effectiveBudget,
        expended,
        balance,
        pct,
        billCount: countByHead.get(h.id) ?? 0,
        status,
      };
    });
  }, [state.heads, state.expenditures]);

  const totals = useMemo(() => {
    const totalOriginal = headStats.reduce((s, h) => s + h.allotment, 0);
    const totalAllotted = headStats.reduce((s, h) => s + h.effectiveBudget, 0);
    const totalExpended = headStats.reduce((s, h) => s + h.expended, 0);
    const totalBalance = totalAllotted - totalExpended;
    const utilizationPct = totalAllotted > 0 ? (totalExpended / totalAllotted) * 100 : 0;
    const alertCount = headStats.filter((h) => h.status === 'over' || h.status === 'low').length;
    return {
      totalOriginal,
      totalAllotted,
      totalExpended,
      totalBalance,
      utilizationPct,
      alertCount,
    };
  }, [headStats]);

  const filteredHeads = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return headStats.filter((h) => {
      if (categoryFilter !== 'all' && h.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        h.majorHead.toLowerCase().includes(q) ||
        h.objectHead.toLowerCase().includes(q) ||
        h.nameEn.toLowerCase().includes(q) ||
        h.nameHi.toLowerCase().includes(q) ||
        h.sanctionOrderNo.toLowerCase().includes(q)
      );
    });
  }, [headStats, categoryFilter, searchTerm]);

  const filteredExpenditures = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const headMap = new Map(state.heads.map((h) => [h.id, h]));
    return state.expenditures
      .filter((e) => {
        const h = headMap.get(e.headId);
        if (categoryFilter !== 'all' && h && h.category !== categoryFilter) return false;
        if (!q) return true;
        return (
          e.billNo.toLowerCase().includes(q) ||
          e.tvNo.toLowerCase().includes(q) ||
          e.vendorOrPurpose.toLowerCase().includes(q) ||
          (h?.nameEn.toLowerCase().includes(q) ?? false) ||
          (h?.objectHead.toLowerCase().includes(q) ?? false)
        );
      })
      .sort((a, b) => b.dateISO.localeCompare(a.dateISO));
  }, [state.expenditures, state.heads, categoryFilter, searchTerm]);

  const notify = (msg: string) => {
    setFeedbackMsg(msg);
    setTimeout(() => setFeedbackMsg(null), 3500);
  };

  const handleUpdateAllotment = (
    headId: string,
    field: 'allotment' | 'revisedAllotment' | 'sanctionOrderNo',
    val: string
  ) => {
    setState((prev) => ({
      ...prev,
      heads: prev.heads.map((h) => {
        if (h.id !== headId) return h;
        if (field === 'sanctionOrderNo') return { ...h, sanctionOrderNo: val };
        const num = Math.max(0, Number(val) || 0);
        if (field === 'allotment') {
          return {
            ...h,
            allotment: num,
            revisedAllotment: h.revisedAllotment === h.allotment ? num : h.revisedAllotment,
          };
        }
        return { ...h, revisedAllotment: num };
      }),
    }));
  };

  const handleDeleteHead = (headId: string) => {
    setState((prev) => ({
      ...prev,
      heads: prev.heads.filter((h) => h.id !== headId),
      expenditures: prev.expenditures.filter((e) => e.headId !== headId),
    }));
    notify(isHi ? 'बजट मद हटा दिया गया।' : 'Budget head removed.');
  };

  const handleAddExpenditure = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Math.round(Number(expAmount) || 0);
    if (!expHeadId || amt <= 0 || !expVendor.trim()) {
      notify(
        isHi
          ? 'कृपया बजट मद, व्यय का विवरण एवं मान्य राशि दर्ज करें।'
          : 'Please select a budget head, enter vendor/purpose, and a valid amount.'
      );
      return;
    }
    const newEntry: ExpenditureEntry = {
      id: `exp-${Date.now()}`,
      headId: expHeadId,
      billNo: expBillNo.trim() || `BILL-${state.expenditures.length + 1}`,
      tvNo: expTvNo.trim() || '—',
      dateISO: expDate || getTodayISO(),
      vendorOrPurpose: expVendor.trim(),
      amount: amt,
      paymentMode: expMode,
      remarks: expRemarks.trim(),
    };
    setState((prev) => ({ ...prev, expenditures: [newEntry, ...prev.expenditures] }));
    setExpBillNo('');
    setExpTvNo('');
    setExpVendor('');
    setExpAmount('');
    setExpRemarks('');
    notify(isHi ? 'व्यय बिल सफलतापूर्वक दर्ज हुआ।' : 'Expenditure bill logged.');
  };

  const handleDeleteExpenditure = (expId: string) => {
    setState((prev) => ({
      ...prev,
      expenditures: prev.expenditures.filter((e) => e.id !== expId),
    }));
  };

  const handleAddBudgetHead = (e: React.FormEvent) => {
    e.preventDefault();
    const allot = Math.max(0, Math.round(Number(newAllotment) || 0));
    if (!newHeadNameEn.trim() && !newHeadNameHi.trim()) {
      notify(isHi ? 'कृपया बजट मद का नाम दर्ज करें।' : 'Please enter the budget head name.');
      return;
    }
    const created: BudgetHeadRecord = {
      id: `bh-${Date.now()}`,
      majorHead: newMajorHead.trim() || '2202-02-109-01-01',
      objectHead: newObjectHead.trim() || '99',
      nameEn: newHeadNameEn.trim() || newHeadNameHi.trim(),
      nameHi: newHeadNameHi.trim() || newHeadNameEn.trim(),
      category: newHeadCategory,
      allotment: allot,
      revisedAllotment: allot,
      sanctionOrderNo: newOrderNo.trim() || `BFC/${state.financialYear}`,
    };
    setState((prev) => ({ ...prev, heads: [...prev.heads, created] }));
    setExpHeadId(created.id);
    setNewHeadNameEn('');
    setNewHeadNameHi('');
    setNewAllotment('');
    setNewOrderNo('');
    setShowAddHeadForm(false);
    notify(isHi ? 'नया बजट मद जोड़ा गया।' : 'New budget head added.');
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ddo-budget-tracker-${state.financialYear}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as DdoBudgetState;
        if (Array.isArray(parsed.heads) && Array.isArray(parsed.expenditures)) {
          setState(parsed);
          notify(isHi ? 'JSON बैकअप सफलतापूर्वक लोड हुआ।' : 'JSON backup restored successfully.');
        }
      } catch {
        notify(isHi ? 'अमान्य JSON फ़ाइल।' : 'Invalid JSON backup file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleResetDemo = () => {
    setState({
      financialYear: '2026-27',
      ddoCode: '15428',
      treasuryName: 'Sub-Treasury Office',
      officeName: schoolProfile.schoolName || 'Govt. Senior Secondary School, Rajasthan',
      peeoBlock:
        [schoolProfile.peeoName, schoolProfile.block, schoolProfile.district]
          .filter(Boolean)
          .join(', ') || 'PEEO / Block Office',
      heads: DEFAULT_BUDGET_HEADS,
      expenditures: DEFAULT_EXPENDITURES,
    });
    notify(isHi ? 'डिफ़ॉल्ट राजस्थान बजट मद रीसेट किए गए।' : 'Reset to default Rajasthan budget heads.');
  };

  const handleExportXlsx = async () => {
    const headLookup = new Map(state.heads.map((h) => [h.id, h]));
    await exportMultiSheetXlsx({
      fileName: `ddo-budget-allotment-expenditure-${state.financialYear}.xlsx`,
      sheets: [
        {
          sheetName: isHi ? 'बजट मद सारांश' : 'Budget Head Summary',
          title: `${state.officeName} — ${isHi ? 'डीडीओ बजट आवंटन एवं व्यय विवरण' : 'DDO BUDGET ALLOTMENT & EXPENDITURE STATEMENT'}`,
          subtitle: `${isHi ? 'वित्तीय वर्ष' : 'Financial Year'}: ${state.financialYear} | DDO Code: ${state.ddoCode} | ${state.treasuryName}`,
          metaLine: `${isHi ? 'पीईईओ / ब्लॉक' : 'PEEO / Block'}: ${state.peeoBlock}`,
          columns: [
            '#',
            isHi ? 'बजट मद (Major Head)' : 'Budget / Major Head',
            isHi ? 'ऑब्जेक्ट हेड' : 'Obj Head',
            isHi ? 'मद विवरण' : 'Head Description',
            isHi ? 'स्वीकृति आदेश' : 'Sanction Ref',
            isHi ? 'मूल आवंटन (₹)' : 'Original Allotment (₹)',
            isHi ? 'संशोधित आवंटन (₹)' : 'Revised Allotment (₹)',
            isHi ? 'कुल व्यय (₹)' : 'Total Expended (₹)',
            isHi ? 'शेष अनुदान (₹)' : 'Remaining Balance (₹)',
            isHi ? 'उपयोग %' : 'Utilization %',
          ],
          rows: headStats.map((h, i) => [
            i + 1,
            h.majorHead,
            h.objectHead,
            isHi ? h.nameHi : h.nameEn,
            h.sanctionOrderNo,
            h.allotment,
            h.effectiveBudget,
            h.expended,
            h.balance,
            `${h.pct.toFixed(1)}%`,
          ]),
          summaryRow: [
            '',
            '',
            '',
            isHi ? 'महायोग (GRAND TOTAL)' : 'GRAND TOTAL',
            '',
            totals.totalOriginal,
            totals.totalAllotted,
            totals.totalExpended,
            totals.totalBalance,
            `${totals.utilizationPct.toFixed(1)}%`,
          ],
          colOverrides: { 0: 5, 1: 20, 2: 10, 3: 38, 4: 18 },
        },
        {
          sheetName: isHi ? 'बिल व्यय पंजिका' : 'Bill Expenditure Ledger',
          title: `${state.officeName} — ${isHi ? 'बिल एवं वाउचर व्यय पंजिका' : 'BILL & VOUCHER EXPENDITURE LEDGER'}`,
          subtitle: `FY ${state.financialYear} | DDO Code: ${state.ddoCode}`,
          columns: [
            '#',
            isHi ? 'दिनांक' : 'Date',
            isHi ? 'बिल संख्या' : 'Bill No.',
            isHi ? 'टी.वी. / यूटीआर नं.' : 'TV / SNA No.',
            isHi ? 'बजट मद' : 'Budget Head',
            isHi ? 'व्यय विवरण / फर्म' : 'Vendor / Purpose',
            isHi ? 'माध्यम' : 'Mode',
            isHi ? 'राशि (₹)' : 'Amount (₹)',
            isHi ? 'टिप्पणी' : 'Remarks',
          ],
          rows: state.expenditures.map((exp, i) => {
            const h = headLookup.get(exp.headId);
            return [
              i + 1,
              formatDateDMY(exp.dateISO),
              exp.billNo,
              exp.tvNo,
              h ? `${h.objectHead} — ${isHi ? h.nameHi : h.nameEn}` : '—',
              exp.vendorOrPurpose,
              exp.paymentMode,
              exp.amount,
              exp.remarks,
            ];
          }),
          summaryRow: [
            '',
            '',
            '',
            '',
            '',
            isHi ? 'कुल व्यय योग' : 'TOTAL EXPENDITURE',
            '',
            totals.totalExpended,
            '',
          ],
          colOverrides: { 0: 5, 4: 32, 5: 34, 8: 26 },
        },
      ],
    });
  };

  const handleExportPdf = () => {
    exportTablePdf({
      title: isHi
        ? `डीडीओ बजट आवंटन एवं व्यय विवरण — वित्तीय वर्ष ${state.financialYear}`
        : `DDO Budget Allotment & Expenditure Statement — FY ${state.financialYear}`,
      subtitle: `${state.officeName} | DDO Code: ${state.ddoCode}`,
      metaRows: [
        { label: isHi ? 'कार्यालय / विद्यालय' : 'Office / School', value: state.officeName },
        { label: isHi ? 'डीडीओ कोड' : 'DDO Code', value: state.ddoCode },
        { label: isHi ? 'कोषागार' : 'Treasury', value: state.treasuryName },
        { label: isHi ? 'पीईईओ / ब्लॉक' : 'PEEO / Block', value: state.peeoBlock },
        { label: isHi ? 'कुल आवंटन' : 'Total Allotted', value: `₹${formatInr(totals.totalAllotted)}` },
        { label: isHi ? 'शेष अनुदान' : 'Remaining Grant', value: `₹${formatInr(totals.totalBalance)}` },
      ],
      columns: [
        '#',
        isHi ? 'बजट मद' : 'Budget Head',
        isHi ? 'ऑब्जेक्ट' : 'Obj',
        isHi ? 'मद विवरण' : 'Description',
        isHi ? 'आवंटन (₹)' : 'Allotted (₹)',
        isHi ? 'व्यय (₹)' : 'Expended (₹)',
        isHi ? 'शेष (₹)' : 'Balance (₹)',
        isHi ? 'उपयोग %' : 'Used %',
      ],
      rows: headStats.map((h, i) => [
        i + 1,
        h.majorHead,
        h.objectHead,
        isHi ? h.nameHi : h.nameEn,
        formatInr(h.effectiveBudget),
        formatInr(h.expended),
        formatInr(h.balance),
        `${h.pct.toFixed(1)}%`,
      ]),
      summaryRow: [
        '',
        '',
        '',
        isHi ? 'महायोग' : 'GRAND TOTAL',
        formatInr(totals.totalAllotted),
        formatInr(totals.totalExpended),
        formatInr(totals.totalBalance),
        `${totals.utilizationPct.toFixed(1)}%`,
      ],
      notes: [
        isHi
          ? `कुल शेष अनुदान शब्दों में: ${numberToIndianWordsEn(Math.max(0, totals.totalBalance))}`
          : `Remaining Balance in Words: ${numberToIndianWordsEn(Math.max(0, totals.totalBalance))}`,
        isHi
          ? 'वित्तीय वर्ष के अंत से पूर्व IFMS 3.0 / SNA-SPARSH पोर्टल से वास्तविक कोषागार मिलान (Reconciliation) सुनिश्चित करें।'
          : 'Reconcile monthly TV numbers and SNA-SPARSH unspent balances with Treasury/IFMS 3.0 prior to March surrender deadline.',
      ],
      signatures: [
        isHi ? 'लेखा सहायक / लिपिक' : 'Accounts Clerk / UDC',
        isHi ? 'आहरण एवं वितरण अधिकारी (DDO / PEEO)' : 'Drawing & Disbursing Officer (DDO / PEEO)',
      ],
      orientation: 'landscape',
      fileName: `ddo-budget-statement-${state.financialYear}.pdf`,
      lang,
    });
  };

  const handlePrintOfficialRegister = () => {
    const rowsHtml = headStats
      .map(
        (h, i) => `
      <tr>
        <td class="ctr">${i + 1}</td>
        <td>${escapeHtml(h.majorHead)}</td>
        <td class="ctr"><strong>${escapeHtml(h.objectHead)}</strong></td>
        <td>${escapeHtml(isHi ? h.nameHi : h.nameEn)}<br/><span class="small-note">${escapeHtml(h.sanctionOrderNo)}</span></td>
        <td class="num">${formatInr(h.allotment)}</td>
        <td class="num">${formatInr(h.effectiveBudget)}</td>
        <td class="num">${formatInr(h.expended)}</td>
        <td class="num"><strong>${formatInr(h.balance)}</strong></td>
        <td class="ctr">${h.pct.toFixed(1)}%</td>
      </tr>`
      )
      .join('');

    printOfficialDocumentHtml(
      `
      <div class="doc-page">
        <div class="doc-header">
          <h1>${escapeHtml(state.officeName)}</h1>
          <h2>${escapeHtml(isHi ? 'डीडीओ बजट आवंटन एवं व्यय नियंत्रण पंजिका (GF&AR / IFMS 3.0)' : 'DDO BUDGET ALLOTMENT & EXPENDITURE CONTROL REGISTER (GF&AR / IFMS 3.0)')}</h2>
          <p>${escapeHtml(`FY: ${state.financialYear}  |  DDO Code: ${state.ddoCode}  |  ${state.treasuryName}  |  ${state.peeoBlock}`)}</p>
        </div>
        <table class="gov-table">
          <thead>
            <tr>
              <th>#</th>
              <th>${escapeHtml(isHi ? 'बजट मद (Major Head)' : 'Budget Head')}</th>
              <th>${escapeHtml(isHi ? 'ऑब्जेक्ट' : 'Obj')}</th>
              <th>${escapeHtml(isHi ? 'मद का विवरण एवं स्वीकृति' : 'Head Description & Sanction')}</th>
              <th class="num">${escapeHtml(isHi ? 'मूल आवंटन' : 'Original')}</th>
              <th class="num">${escapeHtml(isHi ? 'संशोधित बजट' : 'Revised')}</th>
              <th class="num">${escapeHtml(isHi ? 'कुल व्यय' : 'Expended')}</th>
              <th class="num">${escapeHtml(isHi ? 'शेष अनुदान' : 'Balance')}</th>
              <th class="ctr">${escapeHtml(isHi ? 'उपयोग %' : 'Used %')}</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
            <tr class="total-row">
              <td colspan="4" class="ctr">${escapeHtml(isHi ? 'महायोग (GRAND TOTAL)' : 'GRAND TOTAL')}</td>
              <td class="num">${formatInr(totals.totalOriginal)}</td>
              <td class="num">${formatInr(totals.totalAllotted)}</td>
              <td class="num">${formatInr(totals.totalExpended)}</td>
              <td class="num">${formatInr(totals.totalBalance)}</td>
              <td class="ctr">${totals.utilizationPct.toFixed(1)}%</td>
            </tr>
          </tbody>
        </table>
        <p class="para"><strong>${escapeHtml(isHi ? 'प्रमाण-पत्र:' : 'Certificate:')}</strong> ${escapeHtml(
          isHi
            ? 'प्रमाणित किया जाता है कि उपरोक्त बजट आवंटन एवं व्यय प्रविष्टियों का मिलान IFMS 3.0 / SNA-SPARSH एवं कोषागार वाउचर (TV) से कर लिया गया है।'
            : 'Certified that the above budget allotments and bill expenditures have been verified against IFMS 3.0 / SNA-SPARSH and Treasury Vouchers.'
        )}</p>
        <div class="sig-row">
          <div class="sig-block"><strong>${escapeHtml(isHi ? 'सहायक लेखा / कैशियर' : 'Accounts Assistant / UDC')}</strong></div>
          <div class="sig-block"><strong>${escapeHtml(isHi ? 'आहरण एवं वितरण अधिकारी (DDO / PEEO)' : 'Drawing & Disbursing Officer (DDO / PEEO)')}</strong><span>${escapeHtml(state.officeName)}</span></div>
        </div>
      </div>`,
      {
        title: `DDO Budget Control Register ${state.financialYear}`,
        orientation: 'landscape',
        lang,
      }
    );
  };

  const handleExportCsv = () => {
    exportCsvFile(
      ['Budget Head', 'Object Head', 'Description', 'Sanction Ref', 'Original', 'Revised', 'Expended', 'Balance', 'Utilization %'],
      headStats.map((h) => [
        h.majorHead,
        h.objectHead,
        isHi ? h.nameHi : h.nameEn,
        h.sanctionOrderNo,
        h.allotment,
        h.effectiveBudget,
        h.expended,
        h.balance,
        `${h.pct.toFixed(1)}%`,
      ]),
      `ddo-budget-heads-${state.financialYear}.csv`
    );
  };

  const categoryLabels: Record<'all' | BudgetCategory, { en: string; hi: string }> = {
    all: { en: 'All Heads', hi: 'सभी मद' },
    salary: { en: 'Salary & DA', hi: 'वेतन व DA' },
    office: { en: 'Office & Bills', hi: 'कार्यालय व्यय' },
    grant: { en: 'School Grants', hi: 'विद्यालय अनुदान' },
    welfare: { en: 'MDM & Welfare', hi: 'MDM व कल्याण' },
  };

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-7 lg:px-10">
      {/* Top Action Bar */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{isHi ? 'वापस' : 'Back'}</span>
          </button>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-[var(--text-primary)] sm:text-2xl">
              {isHi
                ? 'डीडीओ बजट आवंटन एवं व्यय ट्रैकर (राजस्थान)'
                : 'DDO Budget Allotment & Expenditure Tracker'}
            </h1>
            <p className="text-xs text-[var(--text-secondary)]">
              {isHi
                ? '2202 शिक्षा बजट मद · IFMS 3.0 · SNA-SPARSH · कम्पोजिट ग्रांट · शेष अनुदान नियंत्रण पंजिका'
                : 'Rajasthan 2202 Education Budget Heads · IFMS 3.0 · SNA-SPARSH · Composite Grant & Balance Control'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => togglePin('ws:ddo-budget-tracker')}
            className={`inline-flex h-10 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold whitespace-nowrap transition-colors ${
              pinned
                ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/12 text-[var(--accent-primary)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]'
            }`}
          >
            <Pin className={`h-3.5 w-3.5 ${pinned ? 'fill-current' : ''}`} aria-hidden="true" />
            <span>{pinned ? (isHi ? 'पिन किया गया' : 'Pinned') : isHi ? 'पिन करें' : 'Pin'}</span>
          </button>
          <button
            type="button"
            onClick={handleExportXlsx}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 text-xs font-bold text-white transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
          >
            <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
            <span>{isHi ? 'Excel (.xlsx)' : 'Export XLSX'}</span>
          </button>
          <button
            type="button"
            onClick={handlePrintOfficialRegister}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-3.5 text-xs font-bold text-white transition-opacity hover:opacity-90 dark:text-slate-950 whitespace-nowrap shrink-0"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            <span>{isHi ? 'पंजिका प्रिंट' : 'Print Register'}</span>
          </button>
          <button
            type="button"
            onClick={handleExportPdf}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] whitespace-nowrap shrink-0"
          >
            <FileDown className="h-4 w-4" aria-hidden="true" />
            <span>PDF</span>
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] whitespace-nowrap shrink-0"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>CSV</span>
          </button>
        </div>
      </div>

      {/* Unified Step-by-Step Progress Bar */}
      <div className="mb-5">
        <StepWizardBar
          steps={DDO_STEPS}
          currentStep={step}
          onStepChange={(idx) => {
            setStep(idx);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          lang={lang}
        />
      </div>

      {feedbackMsg && (
        <div
          role="status"
          className="mb-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300"
        >
          {feedbackMsg}
        </div>
      )}

      {/* STEP 1: Office / DDO Metadata Bar */}
      {step === 0 && (
      <div className="mb-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)]">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
              {isHi ? 'वित्तीय वर्ष (FY)' : 'Financial Year'}
            </span>
            <select
              value={state.financialYear}
              onChange={(e) => setState((p) => ({ ...p, financialYear: e.target.value }))}
              className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)]"
            >
              <option value="2024-25">2024-25</option>
              <option value="2025-26">2025-26</option>
              <option value="2026-27">2026-27</option>
              <option value="2027-28">2027-28</option>
            </select>
          </label>
          <label className="block lg:col-span-2">
            <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
              {isHi ? 'विद्यालय / डीडीओ कार्यालय का नाम' : 'School / DDO Office Name'}
            </span>
            <input
              type="text"
              value={state.officeName}
              onChange={(e) => setState((p) => ({ ...p, officeName: e.target.value }))}
              className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)]"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
              {isHi ? 'डीडीओ कोड (IFMS)' : 'DDO Code (IFMS)'}
            </span>
            <input
              type="text"
              value={state.ddoCode}
              onChange={(e) => setState((p) => ({ ...p, ddoCode: e.target.value }))}
              className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 font-mono-tabular text-sm text-[var(--text-primary)]"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
              {isHi ? 'कोषागार / उप-कोषागार' : 'Treasury / Sub-Treasury'}
            </span>
            <input
              type="text"
              value={state.treasuryName}
              onChange={(e) => setState((p) => ({ ...p, treasuryName: e.target.value }))}
              className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)]"
            />
          </label>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
          <p className="text-xs text-[var(--text-muted)]">
            {isHi
              ? 'डेटा आपके ब्राउज़र में स्वतः सुरक्षित रहता है (कोई सर्वर अपलोड नहीं)।'
              : 'All budget records are saved locally in your browser (zero server upload).'}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--accent-primary)] whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" />
              <span>{isHi ? 'JSON बैकअप' : 'Backup JSON'}</span>
            </button>
            <button
              type="button"
              onClick={() => importInputRef.current?.click()}
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--accent-primary)] whitespace-nowrap"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>{isHi ? 'JSON लोड' : 'Restore JSON'}</span>
            </button>
            <input
              ref={importInputRef}
              type="file"
              accept="application/json"
              onChange={handleImportJson}
              className="hidden"
            />
            <button
              type="button"
              onClick={handleResetDemo}
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs font-medium text-[var(--text-secondary)] hover:text-rose-600 whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{isHi ? 'रीसेट' : 'Reset'}</span>
            </button>
          </div>
        </div>
        <StepWizardNavFooter
          currentStep={step}
          totalSteps={DDO_STEPS.length}
          onPrev={() => setStep(0)}
          onNext={() => setStep(1)}
          lang={lang}
          nextLabel={isHi ? 'चरण 2: बजट मद व आवंटन' : 'Step 2: Budget Heads'}
        />
      </div>
      )}

      {/* KPI Summary Strip (shown in Step 1 overview and Step 4 preview) */}
      {(step === 0 || step === 3) && (
      <div className="mb-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-secondary)]">
            <span>{isHi ? 'कुल संशोधित बजट आवंटन' : 'Total Budget Allotted'}</span>
            <Landmark className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-mono-tabular text-2xl font-bold text-[var(--text-primary)]">
            ₹{formatInr(totals.totalAllotted)}
          </p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            {state.heads.length} {isHi ? 'सक्रिय बजट मद' : 'active budget heads'} · FY {state.financialYear}
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-secondary)]">
            <span>{isHi ? 'कुल व्यय (स्वीकृत बिल)' : 'Total Expenditure Logged'}</span>
            <Wallet className="h-4 w-4 text-sky-600 dark:text-sky-400" aria-hidden="true" />
          </div>
          <p className="mt-2 font-mono-tabular text-2xl font-bold text-[var(--text-primary)]">
            ₹{formatInr(totals.totalExpended)}
          </p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            {state.expenditures.length} {isHi ? 'बिल / वाउचर प्रविष्टियाँ' : 'bills / vouchers recorded'}
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-secondary)]">
            <span>{isHi ? 'शेष उपलब्ध अनुदान' : 'Remaining Grant Balance'}</span>
            <Wallet className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          </div>
          <p
            className={`mt-2 font-mono-tabular text-2xl font-bold ${
              totals.totalBalance < 0
                ? 'text-rose-600 dark:text-rose-400'
                : 'text-emerald-700 dark:text-emerald-400'
            }`}
          >
            ₹{formatInr(totals.totalBalance)}
          </p>
          <p className="mt-1 truncate text-xs text-[var(--text-muted)]">
            {totals.totalBalance < 0
              ? isHi
                ? 'चेतावनी: आवंटन से अधिक व्यय'
                : 'Warning: Expenditure exceeds allotment'
              : isHi
                ? 'व्यय / समर्पण हेतु उपलब्ध'
                : 'Available for disbursement / surrender'}
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-secondary)]">
            <span>{isHi ? 'बजट उपयोग दर एवं अलर्ट' : 'Overall Utilization & Alerts'}</span>
            <AlertTriangle
              className={`h-4 w-4 ${totals.alertCount > 0 ? 'text-amber-600' : 'text-emerald-600'}`}
              aria-hidden="true"
            />
          </div>
          <p className="mt-2 font-mono-tabular text-2xl font-bold text-[var(--text-primary)]">
            {totals.utilizationPct.toFixed(1)}%
          </p>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
            <div
              className={`h-full transition-all ${
                totals.utilizationPct > 100
                  ? 'bg-rose-600'
                  : totals.utilizationPct >= 85
                    ? 'bg-amber-500'
                    : 'bg-emerald-600'
              }`}
              style={{ width: `${Math.min(100, totals.utilizationPct)}%` }}
            />
          </div>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            {totals.alertCount > 0
              ? `${totals.alertCount} ${isHi ? 'मद 85%+ उपयोग या ओवरस्पेंड पर' : 'heads ≥85% used or overspent'}`
              : isHi
                ? 'सभी बजट मद सुरक्षित सीमा में'
                : 'All budget heads within safe limits'}
          </p>
        </div>
      </div>
      )}

      {/* Filter & Search Toolbar for Steps 2 & 3 */}
      {(step === 1 || step === 2) && (
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {step === 1 && (
            <button
              type="button"
              onClick={() => setShowAddHeadForm((v) => !v)}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-3.5 text-xs font-bold text-white transition-opacity hover:opacity-90 dark:text-slate-950 whitespace-nowrap"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {showAddHeadForm
                  ? isHi ? 'फॉर्म बंद करें' : 'Close Form'
                  : isHi ? 'नया बजट मद जोड़ें' : 'Add Custom Budget Head'}
              </span>
            </button>
          )}
          <div className="relative min-w-[200px] flex-1 sm:flex-none">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={isHi ? 'बजट मद, बिल नं. खोजें…' : 'Search head, object code, bill…'}
              className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] pl-9 pr-3 text-xs text-[var(--text-primary)] sm:w-64"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1">
          {(['all', 'salary', 'office', 'grant', 'welfare'] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`h-7 rounded-lg px-2.5 text-xs font-medium whitespace-nowrap transition-colors ${
                categoryFilter === cat
                  ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-950'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {categoryLabels[cat][lang]}
            </button>
          ))}
        </div>
      </div>
      )}

      {/* STEP 2: BUDGET HEADS MATRIX + OPTIONAL ADD HEAD FORM */}
      {step === 1 && (
        <div className="space-y-4">
        {showAddHeadForm && (
          <form
            onSubmit={handleAddBudgetHead}
            className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)]"
          >
            <h2 className="text-sm font-bold text-[var(--text-primary)]">
              {isHi ? 'कस्टम राजस्थान बजट मद / अनुदान जोड़ें' : 'Add Custom Rajasthan Budget Head / Grant'}
            </h2>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              <input
                type="text"
                value={newMajorHead}
                onChange={(e) => setNewMajorHead(e.target.value)}
                placeholder={isHi ? 'मेजर हेड' : 'Major Head'}
                className="h-9 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 font-mono-tabular text-xs text-[var(--text-primary)]"
              />
              <input
                type="text"
                value={newObjectHead}
                onChange={(e) => setNewObjectHead(e.target.value)}
                placeholder={isHi ? 'ऑब्जेक्ट हेड' : 'Object Head'}
                className="h-9 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 font-mono-tabular text-xs text-[var(--text-primary)]"
              />
              <input
                type="text"
                value={newHeadNameHi}
                onChange={(e) => setNewHeadNameHi(e.target.value)}
                placeholder={isHi ? 'मद नाम (हिंदी)' : 'Head Name (Hindi)'}
                className="h-9 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]"
              />
              <input
                type="text"
                value={newHeadNameEn}
                onChange={(e) => setNewHeadNameEn(e.target.value)}
                placeholder={isHi ? 'मद नाम (English)' : 'Head Name (English)'}
                className="h-9 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]"
              />
              <select
                value={newHeadCategory}
                onChange={(e) => setNewHeadCategory(e.target.value as BudgetCategory)}
                className="h-9 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]"
              >
                <option value="salary">{categoryLabels.salary[lang]}</option>
                <option value="office">{categoryLabels.office[lang]}</option>
                <option value="grant">{categoryLabels.grant[lang]}</option>
                <option value="welfare">{categoryLabels.welfare[lang]}</option>
              </select>
              <input
                type="number"
                min={0}
                required
                value={newAllotment}
                onChange={(e) => setNewAllotment(e.target.value)}
                placeholder={isHi ? 'आवंटन राशि (₹)' : 'Allotment (₹)'}
                className="h-9 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 font-mono-tabular text-xs text-[var(--text-primary)]"
              />
              <input
                type="text"
                value={newOrderNo}
                onChange={(e) => setNewOrderNo(e.target.value)}
                placeholder={isHi ? 'स्वीकृति आदेश क्र.' : 'Sanction Order No.'}
                className="h-9 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]"
              />
              <button
                type="submit"
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-4 text-xs font-bold text-white hover:opacity-90 dark:text-slate-950"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{isHi ? 'मद सहेजें' : 'Save Head'}</span>
              </button>
            </div>
          </form>
        )}
        <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--tile-shadow)]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]">
                  <th className="px-3.5 py-3 font-bold">{isHi ? 'बजट मद / ऑब्जेक्ट' : 'Budget / Object Head'}</th>
                  <th className="px-3.5 py-3 font-bold">{isHi ? 'मद विवरण एवं स्वीकृति संदर्भ' : 'Head Description & Sanction Ref'}</th>
                  <th className="px-3 py-3 text-right font-bold">{isHi ? 'मूल आवंटन (₹)' : 'Original (₹)'}</th>
                  <th className="px-3 py-3 text-right font-bold">{isHi ? 'संशोधित बजट (₹)' : 'Revised (₹)'}</th>
                  <th className="px-3 py-3 text-right font-bold">{isHi ? 'कुल व्यय (₹)' : 'Expended (₹)'}</th>
                  <th className="px-3 py-3 text-right font-bold">{isHi ? 'शेष अनुदान (₹)' : 'Remaining (₹)'}</th>
                  <th className="px-3.5 py-3 font-bold">{isHi ? 'उपयोग स्थिति' : 'Utilization'}</th>
                  <th className="px-2.5 py-3 text-center font-bold">{isHi ? 'कार्य' : 'Action'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {filteredHeads.map((h) => (
                  <tr key={h.id} className="hover:bg-[var(--bg-subtle)]/40">
                    <td className="px-3.5 py-3 align-top">
                      <div className="font-mono-tabular font-bold text-[var(--text-primary)]">
                        {h.majorHead}
                      </div>
                      <div className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                        {isHi ? 'ऑब्जेक्ट' : 'Object'} {h.objectHead} · {categoryLabels[h.category][lang]}
                      </div>
                    </td>
                    <td className="px-3.5 py-3 align-top">
                      <div className="font-semibold text-[var(--text-primary)]">
                        {isHi ? h.nameHi : h.nameEn}
                      </div>
                      <input
                        type="text"
                        value={h.sanctionOrderNo}
                        onChange={(e) => handleUpdateAllotment(h.id, 'sanctionOrderNo', e.target.value)}
                        aria-label="Sanction order number"
                        className="mt-1 h-7 w-44 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 font-mono-tabular text-[11px] text-[var(--text-secondary)]"
                      />
                    </td>
                    <td className="px-3 py-3 text-right align-top">
                      <input
                        type="number"
                        min={0}
                        step={1000}
                        value={h.allotment}
                        onChange={(e) => handleUpdateAllotment(h.id, 'allotment', e.target.value)}
                        aria-label="Original allotment"
                        className="h-8 w-28 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-right font-mono-tabular text-xs text-[var(--text-primary)]"
                      />
                    </td>
                    <td className="px-3 py-3 text-right align-top">
                      <input
                        type="number"
                        min={0}
                        step={1000}
                        value={h.revisedAllotment}
                        onChange={(e) => handleUpdateAllotment(h.id, 'revisedAllotment', e.target.value)}
                        aria-label="Revised allotment"
                        className="h-8 w-28 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-right font-mono-tabular text-xs font-semibold text-[var(--text-primary)]"
                      />
                    </td>
                    <td className="px-3 py-3 text-right align-top font-mono-tabular font-semibold text-[var(--text-primary)]">
                      ₹{formatInr(h.expended)}
                      <div className="text-[11px] font-normal text-[var(--text-muted)]">
                        {h.billCount} {isHi ? 'बिल' : h.billCount === 1 ? 'bill' : 'bills'}
                      </div>
                    </td>
                    <td
                      className={`px-3 py-3 text-right align-top font-mono-tabular font-bold ${
                        h.balance < 0
                          ? 'text-rose-600 dark:text-rose-400'
                          : 'text-emerald-700 dark:text-emerald-400'
                      }`}
                    >
                      ₹{formatInr(h.balance)}
                    </td>
                    <td className="px-3.5 py-3 align-top">
                      <div className="flex items-center justify-between gap-2 font-mono-tabular text-[11px]">
                        <span className="font-semibold text-[var(--text-primary)]">
                          {h.pct.toFixed(1)}%
                        </span>
                        <span
                          className={`font-semibold ${
                            h.status === 'over'
                              ? 'text-rose-600 dark:text-rose-400'
                              : h.status === 'low'
                                ? 'text-amber-600 dark:text-amber-400'
                                : 'text-emerald-700 dark:text-emerald-400'
                          }`}
                        >
                          {h.status === 'over'
                            ? isHi
                              ? 'अधिक व्यय'
                              : 'Overspent'
                            : h.status === 'low'
                              ? isHi
                                ? 'कम शेष'
                                : 'Low Balance'
                              : isHi
                                ? 'सामान्य'
                                : 'Nominal'}
                        </span>
                      </div>
                      <div className="mt-1.5 h-2 w-32 overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                        <div
                          className={`h-full ${
                            h.status === 'over'
                              ? 'bg-rose-600'
                              : h.status === 'low'
                                ? 'bg-amber-500'
                                : 'bg-emerald-600'
                          }`}
                          style={{ width: `${Math.min(100, h.pct)}%` }}
                        />
                      </div>
                    </td>
                    <td className="px-2.5 py-3 text-center align-top">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setExpHeadId(h.id);
                            setStep(2);
                          }}
                          className="inline-flex h-8 items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-[11px] font-semibold text-[var(--accent-primary)] hover:border-[var(--accent-primary)] whitespace-nowrap"
                        >
                          <Plus className="h-3 w-3" />
                          <span>{isHi ? 'बिल' : 'Bill'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteHead(h.id)}
                          aria-label="Delete budget head"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-rose-500/10 hover:text-rose-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-[var(--border-subtle)] bg-[var(--bg-canvas)] font-bold text-[var(--text-primary)]">
                  <td colSpan={2} className="px-3.5 py-3">
                    {isHi ? 'महायोग (GRAND TOTAL)' : 'GRAND TOTAL'}
                  </td>
                  <td className="px-3 py-3 text-right font-mono-tabular">
                    ₹{formatInr(totals.totalOriginal)}
                  </td>
                  <td className="px-3 py-3 text-right font-mono-tabular">
                    ₹{formatInr(totals.totalAllotted)}
                  </td>
                  <td className="px-3 py-3 text-right font-mono-tabular">
                    ₹{formatInr(totals.totalExpended)}
                  </td>
                  <td className="px-3 py-3 text-right font-mono-tabular text-emerald-700 dark:text-emerald-400">
                    ₹{formatInr(totals.totalBalance)}
                  </td>
                  <td colSpan={2} className="px-3.5 py-3 font-mono-tabular">
                    {totals.utilizationPct.toFixed(1)}% {isHi ? 'उपयोगित' : 'Utilized'}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
        <StepWizardNavFooter
          currentStep={step}
          totalSteps={DDO_STEPS.length}
          onPrev={() => setStep(0)}
          onNext={() => setStep(2)}
          lang={lang}
          nextLabel={isHi ? 'चरण 3: व्यय बिल दर्ज करें' : 'Step 3: Log Bills'}
        />
        </div>
      )}

      {/* STEP 3: EXPENDITURE BILLS */}
      {step === 2 && (
        <div>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Log New Expenditure Form */}
          <form
            onSubmit={handleAddExpenditure}
            className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)] lg:col-span-4"
          >
            <h2 className="text-sm font-bold text-[var(--text-primary)]">
              {isHi ? 'नया व्यय बिल / वाउचर दर्ज करें' : 'Log New Expenditure Bill / Voucher'}
            </h2>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              {isHi
                ? 'IFMS 3.0, SNA-SPARSH या कोषागार से पारित बिल जोड़ें — शेष अनुदान स्वतः घटेगा।'
                : 'Log bills passed on IFMS 3.0 or SNA-SPARSH — remaining grant updates automatically.'}
            </p>

            <div className="mt-4 space-y-3">
              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                  {isHi ? 'बजट मद चुनें' : 'Budget Head'}
                </span>
                <select
                  value={expHeadId}
                  onChange={(e) => setExpHeadId(e.target.value)}
                  className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]"
                >
                  {state.heads.map((h) => (
                    <option key={h.id} value={h.id}>
                      [{h.objectHead}] {isHi ? h.nameHi : h.nameEn}
                    </option>
                  ))}
                </select>
              </label>

              <div className="grid grid-cols-2 gap-2.5">
                <label className="block">
                  <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                    {isHi ? 'बिल संख्या' : 'Bill No.'}
                  </span>
                  <input
                    type="text"
                    value={expBillNo}
                    onChange={(e) => setExpBillNo(e.target.value)}
                    placeholder="IFMS-2026-055"
                    className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]"
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                    {isHi ? 'टी.वी. / SNA नं.' : 'TV / SNA No.'}
                  </span>
                  <input
                    type="text"
                    value={expTvNo}
                    onChange={(e) => setExpTvNo(e.target.value)}
                    placeholder="TV-46102"
                    className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <label className="block">
                  <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                    {isHi ? 'दिनांक' : 'Bill Date'}
                  </span>
                  <input
                    type="date"
                    value={expDate}
                    onChange={(e) => setExpDate(e.target.value)}
                    className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]"
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                    {isHi ? 'राशि (₹)' : 'Amount (₹)'}
                  </span>
                  <input
                    type="number"
                    min={1}
                    required
                    value={expAmount}
                    onChange={(e) => setExpAmount(e.target.value)}
                    placeholder="25000"
                    className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 font-mono-tabular text-xs font-semibold text-[var(--text-primary)]"
                  />
                </label>
              </div>

              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                  {isHi ? 'व्यय का विवरण / फर्म का नाम' : 'Vendor / Purpose of Expenditure'}
                </span>
                <input
                  type="text"
                  required
                  value={expVendor}
                  onChange={(e) => setExpVendor(e.target.value)}
                  placeholder={isHi ? 'जैसे: नवंबर वेतन बिल / लैब सामग्री' : 'e.g., Nov Salary Bill / Lab Equipment'}
                  className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]"
                />
              </label>

              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                  {isHi ? 'भुगतान पोर्टल / माध्यम' : 'Payment Mode'}
                </span>
                <select
                  value={expMode}
                  onChange={(e) => setExpMode(e.target.value as ExpenditureEntry['paymentMode'])}
                  className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]"
                >
                  <option value="IFMS 3.0">IFMS 3.0</option>
                  <option value="SNA-SPARSH">SNA-SPARSH</option>
                  <option value="PD Account">PD Account</option>
                  <option value="ECS / Treasury">ECS / Treasury</option>
                </select>
              </label>

              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                  {isHi ? 'टिप्पणी / स्टॉक रजिस्टर पृष्ठ' : 'Remarks / Stock Register Ref'}
                </span>
                <input
                  type="text"
                  value={expRemarks}
                  onChange={(e) => setExpRemarks(e.target.value)}
                  placeholder={isHi ? 'स्टॉक रजिस्टर पृष्ठ नं. / SDMC प्रस्ताव' : 'Stock register page / SDMC resolution'}
                  className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]"
                />
              </label>

              <button
                type="submit"
                className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-4 text-xs font-bold text-white transition-opacity hover:opacity-90 dark:text-slate-950"
              >
                <Plus className="h-4 w-4" />
                <span>{isHi ? 'व्यय प्रविष्टि जोड़ें' : 'Add Expenditure Entry'}</span>
              </button>
            </div>
          </form>

          {/* Bill Ledger Table */}
          <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--tile-shadow)] lg:col-span-8">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]">
                    <th className="px-3.5 py-3 font-bold">{isHi ? 'दिनांक / बिल' : 'Date / Bill'}</th>
                    <th className="px-3.5 py-3 font-bold">{isHi ? 'बजट मद' : 'Budget Head'}</th>
                    <th className="px-3.5 py-3 font-bold">{isHi ? 'विवरण / माध्यम' : 'Purpose / Mode'}</th>
                    <th className="px-3.5 py-3 text-right font-bold">{isHi ? 'राशि (₹)' : 'Amount (₹)'}</th>
                    <th className="px-2.5 py-3 text-center font-bold">{isHi ? 'हटाएँ' : 'Del'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {filteredExpenditures.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-xs text-[var(--text-muted)]">
                        {isHi ? 'कोई व्यय बिल प्रविष्टि नहीं मिली।' : 'No expenditure bills match your filter.'}
                      </td>
                    </tr>
                  ) : (
                    filteredExpenditures.map((exp) => {
                      const h = state.heads.find((x) => x.id === exp.headId);
                      return (
                        <tr key={exp.id} className="hover:bg-[var(--bg-subtle)]/40">
                          <td className="px-3.5 py-3 align-top font-mono-tabular">
                            <div className="font-semibold text-[var(--text-primary)]">
                              {formatDateDMY(exp.dateISO)}
                            </div>
                            <div className="text-[11px] text-[var(--text-muted)]">
                              {exp.billNo} · {exp.tvNo}
                            </div>
                          </td>
                          <td className="px-3.5 py-3 align-top">
                            <div className="font-semibold text-[var(--text-primary)]">
                              {h ? `[${h.objectHead}] ${isHi ? h.nameHi : h.nameEn}` : '—'}
                            </div>
                            <div className="font-mono-tabular text-[11px] text-[var(--text-muted)]">
                              {h?.majorHead ?? ''}
                            </div>
                          </td>
                          <td className="px-3.5 py-3 align-top">
                            <div className="font-medium text-[var(--text-primary)]">
                              {exp.vendorOrPurpose}
                            </div>
                            <div className="text-[11px] text-[var(--text-muted)]">
                              {exp.paymentMode}
                              {exp.remarks ? ` · ${exp.remarks}` : ''}
                            </div>
                          </td>
                          <td className="px-3.5 py-3 text-right align-top font-mono-tabular font-bold text-[var(--text-primary)]">
                            ₹{formatInr(exp.amount)}
                          </td>
                          <td className="px-2.5 py-3 text-center align-top">
                            <button
                              type="button"
                              onClick={() => handleDeleteExpenditure(exp.id)}
                              aria-label="Delete bill"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-rose-500/10 hover:text-rose-600"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
        <StepWizardNavFooter
          currentStep={step}
          totalSteps={DDO_STEPS.length}
          onPrev={() => setStep(1)}
          onNext={() => setStep(3)}
          lang={lang}
          nextLabel={isHi ? 'चरण 4: प्रीव्यू एवं PDF/XLSX' : 'Step 4: Preview & Export'}
        />
        </div>
      )}

      {/* STEP 4: OFFICIAL REGISTER PREVIEW & EXPORT */}
      {step === 3 && (
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)] sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-[var(--text-primary)]">
                {state.officeName}
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                FY {state.financialYear} · DDO: {state.ddoCode} · {state.treasuryName}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handlePrintOfficialRegister}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-4 text-xs font-bold text-white hover:opacity-90 dark:text-slate-950"
              >
                <Printer className="h-4 w-4" aria-hidden="true" />
                <span>{isHi ? 'पंजिका प्रिंट / PDF' : 'Print Official Register'}</span>
              </button>
              <button
                type="button"
                onClick={handleExportXlsx}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-emerald-700 px-4 text-xs font-bold text-white hover:opacity-90"
              >
                <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
                <span>{isHi ? 'Excel (.xlsx)' : 'Export XLSX'}</span>
              </button>
              <button
                type="button"
                onClick={handleExportPdf}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
              >
                <FileDown className="h-4 w-4" aria-hidden="true" />
                <span>PDF</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-[var(--border-subtle)]">
            <table className="w-full min-w-[760px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]">
                  <th className="px-3 py-2.5 font-bold">#</th>
                  <th className="px-3 py-2.5 font-bold">{isHi ? 'बजट मद' : 'Budget Head'}</th>
                  <th className="px-3 py-2.5 font-bold">{isHi ? 'मद विवरण' : 'Description'}</th>
                  <th className="px-3 py-2.5 text-right font-bold">{isHi ? 'आवंटन (₹)' : 'Allotted (₹)'}</th>
                  <th className="px-3 py-2.5 text-right font-bold">{isHi ? 'व्यय (₹)' : 'Expended (₹)'}</th>
                  <th className="px-3 py-2.5 text-right font-bold">{isHi ? 'शेष (₹)' : 'Balance (₹)'}</th>
                  <th className="px-3 py-2.5 text-right font-bold">{isHi ? 'उपयोग %' : 'Used %'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {headStats.map((h, i) => (
                  <tr key={h.id}>
                    <td className="px-3 py-2 font-mono-tabular text-[var(--text-muted)]">{i + 1}</td>
                    <td className="px-3 py-2 font-mono-tabular font-semibold text-[var(--text-primary)]">
                      {h.majorHead} ({h.objectHead})
                    </td>
                    <td className="px-3 py-2 text-[var(--text-primary)]">{isHi ? h.nameHi : h.nameEn}</td>
                    <td className="px-3 py-2 text-right font-mono-tabular">₹{formatInr(h.effectiveBudget)}</td>
                    <td className="px-3 py-2 text-right font-mono-tabular">₹{formatInr(h.expended)}</td>
                    <td className={`px-3 py-2 text-right font-mono-tabular font-bold ${h.balance < 0 ? 'text-rose-600' : 'text-emerald-700 dark:text-emerald-400'}`}>
                      ₹{formatInr(h.balance)}
                    </td>
                    <td className="px-3 py-2 text-right font-mono-tabular">{h.pct.toFixed(1)}%</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-[var(--border-subtle)] bg-[var(--bg-canvas)] font-bold">
                  <td colSpan={3} className="px-3 py-2.5">{isHi ? 'महायोग (GRAND TOTAL)' : 'GRAND TOTAL'}</td>
                  <td className="px-3 py-2.5 text-right font-mono-tabular">₹{formatInr(totals.totalAllotted)}</td>
                  <td className="px-3 py-2.5 text-right font-mono-tabular">₹{formatInr(totals.totalExpended)}</td>
                  <td className="px-3 py-2.5 text-right font-mono-tabular text-emerald-700 dark:text-emerald-400">
                    ₹{formatInr(totals.totalBalance)}
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono-tabular">{totals.utilizationPct.toFixed(1)}%</td>
                </tr>
              </tfoot>
            </table>
          </div>

          <StepWizardNavFooter
            currentStep={step}
            totalSteps={DDO_STEPS.length}
            onPrev={() => setStep(2)}
            onNext={() => setStep(3)}
            lang={lang}
            prevLabel={isHi ? 'व्यय बिल संपादित करें' : 'Edit Expenditure Bills'}
          />
        </section>
      )}
    </div>
  );
}
