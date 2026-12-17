import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  ArrowLeft,
  Briefcase,
  CalendarDays,
  Check,
  Database,
  Download,
  FileDown,
  FileSpreadsheet,
  FileText,
  FolderOpen,
  Pencil,
  Plus,
  Printer,
  RotateCcw,
  Save,
  Search,
  Sparkles,
  Trash2,
  Upload,
  UserPlus,
  Users,
  Wand2,
  X,
} from 'lucide-react';
import { useSchoolData } from '../context/SchoolDataContext';
import type { Language } from '../types/portal';
import { exportCsvFile } from '../utils/pdfExport';
import {
  autoDistributeChargesFairly,
  buildMergedStaffList,
  CHARGE_CATEGORIES,
  createAllocationFromCharge,
  DEFAULT_SHIVIRA_CHARGES,
  exportWorkInchargeJsonFile,
  getCategoryLabel,
  getChargeSubTasks,
  loadSavedWorkSessions,
  migrateSavedWorkState,
  persistSavedWorkSessions,
  SHIVIRA_MONTHS,
  validateAndParseWorkInchargeJson,
  WORK_INCHARGE_CATALOG_VERSION,
  WORK_INCHARGE_STORAGE_KEY,
  type ChargeCategoryId,
  type PersistedWorkInchargeState,
  type SavedWorkSession,
  type StaffDirectoryItem,
  type WorkAllocationRow,
  type WorkChargeItem,
} from '../utils/workInchargeData';
import { exportWorkInchargeDocx } from '../utils/workInchargeDocxExport';
import {
  exportEmployeeWiseWorkInchargePdf,
  exportSchoolWiseWorkInchargePdf,
} from '../utils/workInchargePdfBuilder';
import { exportWorkInchargeXlsx } from '../utils/xlsxExport';

interface WorkInchargeMakerProps {
  lang: Language;
  onBack: () => void;
  onOpenDataHub: () => void;
}

type ActiveTab = 'order' | 'staff-wise' | 'shivira-map' | 'charge-master';

function readSavedState(): Partial<PersistedWorkInchargeState> | null {
  try {
    const raw = localStorage.getItem(WORK_INCHARGE_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as Partial<PersistedWorkInchargeState>;
  } catch {
    return null;
  }
}

export function WorkInchargeMaker({
  lang,
  onBack,
  onOpenDataHub,
}: WorkInchargeMakerProps) {
  const isHi = lang === 'hi';
  const { employees: dbEmployees, schoolProfile, loadSampleData } = useSchoolData();

  const saved = useMemo(() => migrateSavedWorkState(readSavedState()), []);

  // Official Order Header Metadata
  const [schoolName, setSchoolName] = useState(
    saved?.schoolName || schoolProfile.schoolName || ''
  );
  const [peeoName, setPeeoName] = useState(
    saved?.peeoName || schoolProfile.peeoName || ''
  );
  const [udiseCode, setUdiseCode] = useState(
    saved?.udiseCode || schoolProfile.udiseCode || ''
  );
  const [blockDistrict, setBlockDistrict] = useState(
    saved?.blockDistrict ||
      [schoolProfile.block, schoolProfile.district].filter(Boolean).join(', ') ||
      ''
  );
  const [session, setSession] = useState(
    saved?.session || schoolProfile.session || '2026-27'
  );
  const [orderNo, setOrderNo] = useState(
    saved?.orderNo || 'GSSS/Work-Alloc/2026-27/01'
  );
  const [orderDate, setOrderDate] = useState(
    saved?.orderDate || new Date().toISOString().slice(0, 10)
  );

  // Sync blank school header fields if user updates Local Data Hub
  useEffect(() => {
    if (!schoolName && schoolProfile.schoolName) setSchoolName(schoolProfile.schoolName);
    if (!peeoName && schoolProfile.peeoName) setPeeoName(schoolProfile.peeoName);
    if (!udiseCode && schoolProfile.udiseCode) setUdiseCode(schoolProfile.udiseCode);
    if (!blockDistrict && (schoolProfile.block || schoolProfile.district)) {
      setBlockDistrict(
        [schoolProfile.block, schoolProfile.district].filter(Boolean).join(', ')
      );
    }
  }, [schoolProfile, schoolName, peeoName, udiseCode, blockDistrict]);

  // Charge Master (Pre-loaded 50 Shivira charges + user's custom added charges)
  const [charges, setCharges] = useState<WorkChargeItem[]>(() =>
    saved?.charges && saved.charges.length > 0
      ? saved.charges
      : DEFAULT_SHIVIRA_CHARGES
  );

  // Manually added staff members (merged cleanly with Local Data Hub employees)
  const [manualStaff, setManualStaff] = useState<StaffDirectoryItem[]>(
    () => saved?.manualStaff ?? []
  );

  // Active Work Allocation Order Rows (all 50 charges loaded by default)
  const [allocations, setAllocations] = useState<WorkAllocationRow[]>(() => {
    if (saved?.allocations && saved.allocations.length > 0) {
      return saved.allocations;
    }
    return DEFAULT_SHIVIRA_CHARGES.map(createAllocationFromCharge);
  });

  // Persist changes to localStorage
  useEffect(() => {
    try {
      const payload: PersistedWorkInchargeState = {
        catalogVersion: WORK_INCHARGE_CATALOG_VERSION,
        orderNo,
        orderDate,
        schoolName,
        peeoName,
        udiseCode,
        blockDistrict,
        session,
        charges,
        manualStaff,
        allocations,
      };
      localStorage.setItem(WORK_INCHARGE_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage quota errors
    }
  }, [
    orderNo,
    orderDate,
    schoolName,
    peeoName,
    udiseCode,
    blockDistrict,
    session,
    charges,
    manualStaff,
    allocations,
  ]);

  // Merged staff list (Data Hub + Manual Staff)
  const mergedStaff = useMemo(
    () => buildMergedStaffList(dbEmployees, manualStaff),
    [dbEmployees, manualStaff]
  );

  // Navigation & Filter States
  const [activeTab, setActiveTab] = useState<ActiveTab>('order');
  const [categoryFilter, setCategoryFilter] = useState<'all' | ChargeCategoryId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedShiviraMonth, setSelectedShiviraMonth] = useState<number>(7); // July session start
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [exportingDocx, setExportingDocx] = useState(false);
  const [exportingXlsx, setExportingXlsx] = useState(false);

  // Local Saved Sessions & JSON Import/Export
  const jsonInputRef = useRef<HTMLInputElement>(null);
  const [savedSessions, setSavedSessions] = useState<SavedWorkSession[]>(() =>
    loadSavedWorkSessions()
  );
  const [showSessionsPanel, setShowSessionsPanel] = useState(false);
  const [snapshotLabel, setSnapshotLabel] = useState('');

  const showToast = (text: string, type: 'ok' | 'err' = 'ok') => {
    setFeedback({ type, text });
    setTimeout(() => {
      setFeedback((cur) => (cur?.text === text ? null : cur));
    }, 3600);
  };

  const getCurrentPersistedState = (): PersistedWorkInchargeState => ({
    catalogVersion: WORK_INCHARGE_CATALOG_VERSION,
    orderNo,
    orderDate,
    schoolName,
    peeoName,
    udiseCode,
    blockDistrict,
    session,
    charges,
    manualStaff,
    allocations,
  });

  const applyPersistedState = (data: PersistedWorkInchargeState) => {
    setOrderNo(data.orderNo);
    setOrderDate(data.orderDate);
    setSchoolName(data.schoolName);
    setPeeoName(data.peeoName);
    setUdiseCode(data.udiseCode);
    setBlockDistrict(data.blockDistrict);
    setSession(data.session);
    setCharges(data.charges);
    setManualStaff(data.manualStaff);
    setAllocations(data.allocations);
  };

  const handleExportJson = () => {
    const fileName = exportWorkInchargeJsonFile(getCurrentPersistedState());
    showToast(
      isHi
        ? `JSON बैकअप सफलतापूर्वक डाउनलोड हुआ: ${fileName}`
        : `Exported configuration JSON: ${fileName}`
    );
  };

  const handleImportJsonChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const result = validateAndParseWorkInchargeJson(text);
      if (!result.ok) {
        showToast(
          isHi
            ? `JSON इम्पोर्ट त्रुटि: ${result.error}`
            : `JSON import failed: ${result.error}`,
          'err'
        );
        return;
      }
      applyPersistedState(result.state);
      showToast(
        isHi
          ? `सत्र ${result.state.session} का कार्य विभाजन (${result.state.allocations.length} प्रभार) सफलतापूर्वक लोड हुआ।`
          : `Imported session ${result.state.session} (${result.state.allocations.length} allocations) and saved locally.`
      );
    };
    reader.onerror = () => {
      showToast(
        isHi ? 'फ़ाइल पढ़ने में त्रुटि हुई।' : 'Could not read the selected JSON file.',
        'err'
      );
    };
    reader.readAsText(file);
  };

  const handleSaveSessionSnapshot = (e: FormEvent) => {
    e.preventDefault();
    const state = getCurrentPersistedState();
    const cleanLabel =
      snapshotLabel.trim() ||
      `${isHi ? 'सत्र' : 'Session'} ${state.session || '2026-27'}${state.schoolName ? ` — ${state.schoolName.slice(0, 28)}` : ''}`;
    const assignedCount = state.allocations.filter((a) => a.inchargeName.trim().length > 0).length;
    const newSnapshot: SavedWorkSession = {
      id: `sess-${Date.now()}`,
      label: cleanLabel,
      session: state.session || '2026-27',
      schoolName: state.schoolName,
      savedAt: new Date().toISOString(),
      chargeCount: state.allocations.length,
      assignedCount,
      data: state,
    };
    const next = [newSnapshot, ...savedSessions].slice(0, 20);
    setSavedSessions(next);
    persistSavedWorkSessions(next);
    setSnapshotLabel('');
    showToast(
      isHi
        ? `"${cleanLabel}" लोकल स्टोरेज में सुरक्षित किया गया।`
        : `Saved "${cleanLabel}" locally for future sessions.`
    );
  };

  const handleLoadSessionSnapshot = (snap: SavedWorkSession) => {
    applyPersistedState(snap.data);
    setShowSessionsPanel(false);
    showToast(
      isHi
        ? `"${snap.label}" लोड किया गया (${snap.chargeCount} प्रभार)।`
        : `Loaded "${snap.label}" (${snap.chargeCount} allocations).`
    );
  };

  const handleDeleteSessionSnapshot = (snapId: string) => {
    const next = savedSessions.filter((s) => s.id !== snapId);
    setSavedSessions(next);
    persistSavedWorkSessions(next);
    showToast(isHi ? 'सुरक्षित सत्र हटाया गया।' : 'Removed saved local session.');
  };

  // --- QUICK ASSIGN FROM ALREADY ADDED CHARGES ---
  const [pickChargeId, setPickChargeId] = useState<string>('');
  const [pickInchargeMode, setPickInchargeMode] = useState<'select' | 'manual'>('select');
  const [pickInchargeId, setPickInchargeId] = useState<string>('');
  const [pickManualInchargeName, setPickManualInchargeName] = useState<string>('');
  const [pickManualInchargePost, setPickManualInchargePost] = useState<string>('');
  const [pickCoInchargeId, setPickCoInchargeId] = useState<string>('');
  const [pickRemarks, setPickRemarks] = useState<string>('');

  // --- MANUAL STAFF QUICK-ADD FORM ---
  const [showAddStaffPanel, setShowAddStaffPanel] = useState(false);
  const [newStaffName, setNewStaffName] = useState('');
  const [newStaffPost, setNewStaffPost] = useState('Teacher Gr-III (L2)');
  const [newStaffSubject, setNewStaffSubject] = useState('');

  // --- SUB-MODULE: ADD / EDIT CHARGE MASTER FORM ---
  const [editingChargeId, setEditingChargeId] = useState<string | null>(null);
  const [chargeTitleEn, setChargeTitleEn] = useState('');
  const [chargeTitleHi, setChargeTitleHi] = useState('');
  const [chargeCategory, setChargeCategory] = useState<ChargeCategoryId>('shivira');
  const [chargeScheduleEn, setChargeScheduleEn] = useState('');
  const [chargeScheduleHi, setChargeScheduleHi] = useState('');
  const [chargeMonths, setChargeMonths] = useState<number[]>([7, 8, 9, 10, 11, 12, 1, 2, 3, 4]);
  const [chargeDutiesEn, setChargeDutiesEn] = useState('');
  const [chargeDutiesHi, setChargeDutiesHi] = useState('');
  const [addToOrderImmediately, setAddToOrderImmediately] = useState(true);
  const [chargeMasterSearch, setChargeMasterSearch] = useState('');
  const [chargeMasterCatFilter, setChargeMasterCatFilter] = useState<'all' | ChargeCategoryId>('all');

  const assignedChargeIdSet = useMemo(
    () => new Set(allocations.map((a) => a.chargeId)),
    [allocations]
  );

  // Add Manual Staff Handler
  const handleAddManualStaff = (e: FormEvent) => {
    e.preventDefault();
    const cleanName = newStaffName.trim();
    if (!cleanName) {
      showToast(isHi ? 'कृपया कार्मिक का नाम दर्ज करें।' : 'Please enter a staff name.', 'err');
      return;
    }
    const exists = mergedStaff.some((s) => s.name.toLowerCase() === cleanName.toLowerCase());
    if (exists) {
      showToast(
        isHi ? `"${cleanName}" पहले से स्टाफ़ सूची में मौजूद है।` : `"${cleanName}" is already in the staff list.`,
        'err'
      );
      return;
    }
    const created: StaffDirectoryItem = {
      id: `manual-${Date.now()}`,
      name: cleanName,
      post: newStaffPost.trim() || 'Teacher',
      subject: newStaffSubject.trim(),
      empId: '',
      mobile: '',
      source: 'manual',
    };
    setManualStaff((prev) => [created, ...prev]);
    setNewStaffName('');
    setNewStaffSubject('');
    setPickInchargeMode('select');
    setPickInchargeId(created.id);
    showToast(
      isHi
        ? `"${cleanName}" को स्टाफ़ सूची में जोड़ दिया गया है।`
        : `Added "${cleanName}" to the staff directory.`
    );
  };

  const handleRemoveManualStaff = (staffId: string) => {
    setManualStaff((prev) => prev.filter((s) => s.id !== staffId));
  };

  // Assign Selected Charge (from Already Added Charges) to Order
  const handleQuickAssignCharge = (e: FormEvent) => {
    e.preventDefault();
    const selectedCharge = charges.find((c) => c.id === pickChargeId);
    if (!selectedCharge) {
      showToast(
        isHi ? 'कृपया पहले सूची में से कोई प्रभार चुनें।' : 'Please select a charge from the catalog first.',
        'err'
      );
      return;
    }

    let inchargeId = '';
    let inchargeName = '';
    let inchargePost = '';

    if (pickInchargeMode === 'manual') {
      inchargeName = pickManualInchargeName.trim();
      inchargePost = pickManualInchargePost.trim();
      inchargeId = inchargeName ? '__manual__' : '';
      // Also offer to save manual name to manualStaff automatically if non-empty & new
      if (
        inchargeName &&
        !mergedStaff.some((s) => s.name.toLowerCase() === inchargeName.toLowerCase())
      ) {
        const autoManual: StaffDirectoryItem = {
          id: `manual-${Date.now()}`,
          name: inchargeName,
          post: inchargePost || 'Staff',
          subject: '',
          empId: '',
          mobile: '',
          source: 'manual',
        };
        setManualStaff((prev) => [autoManual, ...prev]);
        inchargeId = autoManual.id;
      }
    } else if (pickInchargeId) {
      const st = mergedStaff.find((s) => s.id === pickInchargeId);
      if (st) {
        inchargeId = st.id;
        inchargeName = st.name;
        inchargePost = st.post;
      }
    }

    const coStaff = pickCoInchargeId
      ? mergedStaff.find((s) => s.id === pickCoInchargeId)
      : undefined;

    // Check if this charge already exists in allocations: if yes, update it; else prepend it!
    const existingIdx = allocations.findIndex((a) => a.chargeId === selectedCharge.id);
    if (existingIdx >= 0) {
      setAllocations((prev) =>
        prev.map((row, idx) =>
          idx === existingIdx
            ? {
                ...row,
                inchargeId: inchargeId || row.inchargeId,
                inchargeName: inchargeName || row.inchargeName,
                inchargePost: inchargePost || row.inchargePost,
                coInchargeId: coStaff ? coStaff.id : row.coInchargeId,
                coInchargeName: coStaff ? coStaff.name : row.coInchargeName,
                coInchargePost: coStaff ? coStaff.post : row.coInchargePost,
                remarks: pickRemarks.trim() || row.remarks,
              }
            : row
        )
      );
      showToast(
        isHi
          ? `"${selectedCharge.titleHi}" का प्रभार अद्यतन किया गया।`
          : `Updated assignment for "${selectedCharge.titleEn}".`
      );
    } else {
      const newRow: WorkAllocationRow = {
        ...createAllocationFromCharge(selectedCharge),
        inchargeId,
        inchargeName,
        inchargePost,
        coInchargeId: coStaff?.id ?? '',
        coInchargeName: coStaff?.name ?? '',
        coInchargePost: coStaff?.post ?? '',
        remarks: pickRemarks.trim(),
      };
      setAllocations((prev) => [newRow, ...prev]);
      showToast(
        isHi
          ? `"${selectedCharge.titleHi}" को कार्य आदेश में जोड़ा गया।`
          : `Added "${selectedCharge.titleEn}" to the work order.`
      );
    }

    setPickChargeId('');
    setPickManualInchargeName('');
    setPickManualInchargePost('');
    setPickRemarks('');
  };

  // Inline Row Staff Update
  const updateRowIncharge = (
    rowId: string,
    role: 'primary' | 'co',
    selectedValue: string
  ) => {
    setAllocations((prev) =>
      prev.map((row) => {
        if (row.id !== rowId) return row;
        if (selectedValue === '') {
          return role === 'primary'
            ? { ...row, inchargeId: '', inchargeName: '', inchargePost: '' }
            : { ...row, coInchargeId: '', coInchargeName: '', coInchargePost: '' };
        }
        if (selectedValue === '__manual__') {
          return role === 'primary'
            ? { ...row, inchargeId: '__manual__', inchargeName: '', inchargePost: '' }
            : { ...row, coInchargeId: '__manual__', coInchargeName: '', coInchargePost: '' };
        }
        const st = mergedStaff.find((s) => s.id === selectedValue);
        if (!st) return row;
        return role === 'primary'
          ? { ...row, inchargeId: st.id, inchargeName: st.name, inchargePost: st.post }
          : { ...row, coInchargeId: st.id, coInchargeName: st.name, coInchargePost: st.post };
      })
    );
  };

  const updateRowManualText = (
    rowId: string,
    role: 'primary' | 'co',
    field: 'name' | 'post',
    value: string
  ) => {
    setAllocations((prev) =>
      prev.map((row) => {
        if (row.id !== rowId) return row;
        if (role === 'primary') {
          return field === 'name'
            ? { ...row, inchargeId: '__manual__', inchargeName: value }
            : { ...row, inchargeId: '__manual__', inchargePost: value };
        }
        return field === 'name'
          ? { ...row, coInchargeId: '__manual__', coInchargeName: value }
          : { ...row, coInchargeId: '__manual__', coInchargePost: value };
      })
    );
  };

  const updateRowRemarks = (rowId: string, remarks: string) => {
    setAllocations((prev) =>
      prev.map((row) => (row.id === rowId ? { ...row, remarks } : row))
    );
  };

  const removeAllocationRow = (rowId: string) => {
    setAllocations((prev) => prev.filter((r) => r.id !== rowId));
  };

  // Auto-Distribute Unassigned Charges Fairly across Staff
  const handleAutoDistribute = () => {
    if (mergedStaff.length === 0) {
      showToast(
        isHi
          ? 'ऑटो-मैपिंग से पहले लोकल डेटा हब से स्टाफ़ लोड करें या मैनुअल नाम जोड़ें।'
          : 'Load staff from Data Hub or add manual staff names before auto-mapping.',
        'err'
      );
      return;
    }
    const updated = autoDistributeChargesFairly(allocations, mergedStaff, charges);
    setAllocations(updated);
    showToast(
      isHi
        ? `सभी रिक्त शिविरा प्रभार ${mergedStaff.length} कार्मिकों में समान रूप से आवंटित किए गए।`
        : `Fairly distributed unassigned Shivira charges across ${mergedStaff.length} staff members.`
    );
  };

  // Add All Remaining Shivira Charges to Order
  const handleLoadAllShiviraCharges = () => {
    const existingIds = new Set(allocations.map((a) => a.chargeId));
    const missing = charges.filter((c) => !existingIds.has(c.id));
    if (missing.length === 0) {
      showToast(
        isHi ? 'सभी प्रभार पहले से कार्य आदेश में शामिल हैं।' : 'All charges are already in the work order.'
      );
      return;
    }
    setAllocations((prev) => [...prev, ...missing.map(createAllocationFromCharge)]);
    showToast(
      isHi
        ? `${missing.length} अतिरिक्त शिविरा प्रभार तालिका में जोड़े गए।`
        : `Added ${missing.length} remaining Shivira charges to the order.`
    );
  };

  // --- SUB-MODULE: ADD / EDIT CHARGE HANDLERS ---
  const resetChargeForm = () => {
    setEditingChargeId(null);
    setChargeTitleEn('');
    setChargeTitleHi('');
    setChargeCategory('shivira');
    setChargeScheduleEn('');
    setChargeScheduleHi('');
    setChargeMonths([7, 8, 9, 10, 11, 12, 1, 2, 3, 4]);
    setChargeDutiesEn('');
    setChargeDutiesHi('');
  };

  const toggleChargeMonth = (monthNum: number) => {
    setChargeMonths((prev) =>
      prev.includes(monthNum) ? prev.filter((m) => m !== monthNum) : [...prev, monthNum]
    );
  };

  const parseSubTasksInput = (raw: string): string[] =>
    raw
      .split(/\r?\n|;/)
      .map((s) => s.trim())
      .filter(Boolean);

  const handleSaveCharge = (e: FormEvent) => {
    e.preventDefault();
    const cleanEn = chargeTitleEn.trim();
    const cleanHi = chargeTitleHi.trim() || cleanEn;
    if (!cleanEn && !chargeTitleHi.trim()) {
      showToast(
        isHi ? 'कृपया प्रभार का नाम दर्ज करें।' : 'Please enter a charge title.',
        'err'
      );
      return;
    }
    const finalEn = cleanEn || cleanHi;
    const schedEn =
      chargeScheduleEn.trim() ||
      (chargeMonths.length === 12
        ? 'All Year / Continuous'
        : chargeMonths.length > 0
          ? SHIVIRA_MONTHS.filter((m) => chargeMonths.includes(m.id))
              .map((m) => m.shortEn)
              .join(', ')
          : 'As per Shivira Calendar');
    const schedHi = chargeScheduleHi.trim() || schedEn;

    const rawDutiesEn = chargeDutiesEn.trim();
    const rawDutiesHi = chargeDutiesHi.trim() || rawDutiesEn;
    const subTasksEn = parseSubTasksInput(rawDutiesEn);
    const subTasksHi = parseSubTasksInput(rawDutiesHi);
    const joinedDutiesEn = subTasksEn.join(', ') || rawDutiesEn;
    const joinedDutiesHi = subTasksHi.join(', ') || rawDutiesHi;

    if (editingChargeId) {
      const updatedCharge: WorkChargeItem = {
        id: editingChargeId,
        titleEn: finalEn,
        titleHi: cleanHi,
        category: chargeCategory,
        shiviraScheduleEn: schedEn,
        shiviraScheduleHi: schedHi,
        shiviraMonths: chargeMonths,
        dutiesEn: joinedDutiesEn,
        dutiesHi: joinedDutiesHi,
        subTasksEn: subTasksEn.length > 0 ? subTasksEn : undefined,
        subTasksHi: subTasksHi.length > 0 ? subTasksHi : undefined,
        isCustom: charges.find((c) => c.id === editingChargeId)?.isCustom ?? true,
      };
      setCharges((prev) =>
        prev.map((c) => (c.id === editingChargeId ? updatedCharge : c))
      );
      // Sync updates into active order rows referencing this charge
      setAllocations((prev) =>
        prev.map((a) =>
          a.chargeId === editingChargeId
            ? {
                ...a,
                chargeTitleEn: updatedCharge.titleEn,
                chargeTitleHi: updatedCharge.titleHi,
                category: updatedCharge.category,
                shiviraScheduleEn: updatedCharge.shiviraScheduleEn,
                shiviraScheduleHi: updatedCharge.shiviraScheduleHi,
                shiviraMonths: [...updatedCharge.shiviraMonths],
                dutiesEn: updatedCharge.dutiesEn,
                dutiesHi: updatedCharge.dutiesHi,
                subTasksEn: updatedCharge.subTasksEn ? [...updatedCharge.subTasksEn] : undefined,
                subTasksHi: updatedCharge.subTasksHi ? [...updatedCharge.subTasksHi] : undefined,
              }
            : a
        )
      );
      showToast(
        isHi
          ? `"${cleanHi}" प्रभार सफलतापूर्वक अपडेट किया गया।`
          : `Updated charge "${finalEn}".`
      );
      resetChargeForm();
      return;
    }

    const newCharge: WorkChargeItem = {
      id: `chg-custom-${Date.now()}`,
      titleEn: finalEn,
      titleHi: cleanHi,
      category: chargeCategory,
      shiviraScheduleEn: schedEn,
      shiviraScheduleHi: schedHi,
      shiviraMonths: chargeMonths,
      dutiesEn: joinedDutiesEn,
      dutiesHi: joinedDutiesHi,
      subTasksEn: subTasksEn.length > 0 ? subTasksEn : undefined,
      subTasksHi: subTasksHi.length > 0 ? subTasksHi : undefined,
      isCustom: true,
    };

    setCharges((prev) => [newCharge, ...prev]);
    if (addToOrderImmediately) {
      setAllocations((prev) => [createAllocationFromCharge(newCharge), ...prev]);
    }
    setPickChargeId(newCharge.id);
    showToast(
      isHi
        ? `नया प्रभार "${cleanHi}" जोड़ा गया${addToOrderImmediately ? ' व कार्य आदेश में शामिल किया गया' : ''}।`
        : `Created charge "${finalEn}"${addToOrderImmediately ? ' and added to order' : ''}.`
    );
    resetChargeForm();
  };

  const handleStartEditCharge = (item: WorkChargeItem) => {
    setEditingChargeId(item.id);
    setChargeTitleEn(item.titleEn);
    setChargeTitleHi(item.titleHi);
    setChargeCategory(item.category);
    setChargeScheduleEn(item.shiviraScheduleEn);
    setChargeScheduleHi(item.shiviraScheduleHi);
    setChargeMonths(item.shiviraMonths);
    setChargeDutiesEn(
      item.subTasksEn && item.subTasksEn.length > 0 ? item.subTasksEn.join('\n') : item.dutiesEn
    );
    setChargeDutiesHi(
      item.subTasksHi && item.subTasksHi.length > 0 ? item.subTasksHi.join('\n') : item.dutiesHi
    );
    setActiveTab('charge-master');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEditAllocationRowCharge = (row: WorkAllocationRow) => {
    const masterItem = charges.find((c) => c.id === row.chargeId);
    if (masterItem) {
      handleStartEditCharge(masterItem);
      return;
    }
    handleStartEditCharge({
      id: row.chargeId,
      titleEn: row.chargeTitleEn,
      titleHi: row.chargeTitleHi,
      category: row.category,
      shiviraScheduleEn: row.shiviraScheduleEn,
      shiviraScheduleHi: row.shiviraScheduleHi,
      shiviraMonths: row.shiviraMonths,
      dutiesEn: row.dutiesEn,
      dutiesHi: row.dutiesHi,
      subTasksEn: row.subTasksEn,
      subTasksHi: row.subTasksHi,
      isCustom: true,
    });
  };

  const handleDeleteChargeFromMaster = (chargeId: string) => {
    setCharges((prev) => prev.filter((c) => c.id !== chargeId));
    setAllocations((prev) => prev.filter((a) => a.chargeId !== chargeId));
    if (editingChargeId === chargeId) resetChargeForm();
    showToast(isHi ? 'प्रभार हटाया गया।' : 'Charge removed from catalog.');
  };

  const handleAddChargeFromMasterToOrder = (item: WorkChargeItem) => {
    if (assignedChargeIdSet.has(item.id)) {
      showToast(
        isHi ? 'यह प्रभार पहले से कार्य आदेश में शामिल है।' : 'This charge is already in your work order.'
      );
      return;
    }
    setAllocations((prev) => [createAllocationFromCharge(item), ...prev]);
    showToast(
      isHi
        ? `"${item.titleHi}" कार्य आदेश में जोड़ा गया।`
        : `Added "${item.titleEn}" to your active order.`
    );
  };

  const handleRestoreDefaultCharges = () => {
    const existingIds = new Set(charges.map((c) => c.id));
    const missingDefaults = DEFAULT_SHIVIRA_CHARGES.filter((d) => !existingIds.has(d.id));
    if (missingDefaults.length === 0) {
      showToast(
        isHi ? 'सभी डिफ़ॉल्ट शिविरा प्रभार पहले से मौजूद हैं।' : 'All default Shivira charges are already present.'
      );
      return;
    }
    setCharges((prev) => [...prev, ...missingDefaults]);
    showToast(
      isHi
        ? `${missingDefaults.length} डिफ़ॉल्ट शिविरा प्रभार पुनः जोड़े गए।`
        : `Restored ${missingDefaults.length} default Shivira charges.`
    );
  };

  // Filtered Allocations for Order Table
  const filteredAllocations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allocations.filter((row) => {
      if (categoryFilter !== 'all' && row.category !== categoryFilter) return false;
      if (!q) return true;
      return [
        row.chargeTitleEn,
        row.chargeTitleHi,
        row.shiviraScheduleEn,
        row.shiviraScheduleHi,
        row.inchargeName,
        row.coInchargeName,
        row.dutiesEn,
        row.dutiesHi,
      ].some((f) => f.toLowerCase().includes(q));
    });
  }, [allocations, categoryFilter, searchQuery]);

  // Filtered Charge Master list
  const filteredMasterCharges = useMemo(() => {
    const q = chargeMasterSearch.trim().toLowerCase();
    return charges.filter((c) => {
      if (chargeMasterCatFilter !== 'all' && c.category !== chargeMasterCatFilter) return false;
      if (!q) return true;
      return [c.titleEn, c.titleHi, c.shiviraScheduleEn, c.shiviraScheduleHi, c.dutiesEn, c.dutiesHi].some((f) =>
        f.toLowerCase().includes(q)
      );
    });
  }, [charges, chargeMasterCatFilter, chargeMasterSearch]);

  // Staff-Wise Workload Summary
  const staffWorkload = useMemo(() => {
    const map = new Map<
      string,
      {
        id: string;
        name: string;
        post: string;
        subject: string;
        empId: string;
        source: 'data-hub' | 'manual' | 'inline';
        primary: WorkAllocationRow[];
        co: WorkAllocationRow[];
      }
    >();

    // Seed with every loaded staff member so 0-charge staff are visible too!
    mergedStaff.forEach((st) => {
      map.set(st.name.toLowerCase(), {
        id: st.id,
        name: st.name,
        post: st.post,
        subject: st.subject,
        empId: st.empId,
        source: st.source,
        primary: [],
        co: [],
      });
    });

    allocations.forEach((row) => {
      if (row.inchargeName.trim()) {
        const key = row.inchargeName.trim().toLowerCase();
        const cur = map.get(key) ?? {
          id: row.inchargeId || key,
          name: row.inchargeName.trim(),
          post: row.inchargePost || 'Staff',
          subject: '',
          empId: '',
          source: 'inline' as const,
          primary: [],
          co: [],
        };
        cur.primary.push(row);
        map.set(key, cur);
      }
      if (row.coInchargeName.trim()) {
        const key = row.coInchargeName.trim().toLowerCase();
        const cur = map.get(key) ?? {
          id: row.coInchargeId || key,
          name: row.coInchargeName.trim(),
          post: row.coInchargePost || 'Staff',
          subject: '',
          empId: '',
          source: 'inline' as const,
          primary: [],
          co: [],
        };
        cur.co.push(row);
        map.set(key, cur);
      }
    });

    return Array.from(map.values()).sort(
      (a, b) => b.primary.length - a.primary.length || a.name.localeCompare(b.name)
    );
  }, [mergedStaff, allocations]);

  // Shivira Month-Wise Active Charges
  const monthCharges = useMemo(() => {
    return allocations.filter(
      (a) => a.shiviraMonths.length === 0 || a.shiviraMonths.includes(selectedShiviraMonth)
    );
  }, [allocations, selectedShiviraMonth]);

  // Summary Counts
  const stats = useMemo(() => {
    const assigned = allocations.filter((a) => a.inchargeName.trim().length > 0).length;
    const unassigned = allocations.length - assigned;
    const customChargesCount = charges.filter((c) => c.isCustom).length;
    return {
      totalOrder: allocations.length,
      assigned,
      unassigned,
      staffCount: mergedStaff.length,
      catalogCount: charges.length,
      customChargesCount,
    };
  }, [allocations, mergedStaff.length, charges]);

  // --- EXPORT BUILDERS (School-Wise PDF, Employee-Wise PDF 2-3/page, Direct Print, DOCX, CSV) ---
  const activeExportMode: 'work-wise' | 'staff-wise' =
    activeTab === 'staff-wise' ? 'staff-wise' : 'work-wise';

  const getPdfConfig = (action: 'preview' | 'print' = 'preview') => ({
    lang,
    schoolName,
    peeoName,
    udiseCode,
    blockDistrict,
    session,
    orderNo,
    orderDate,
    allocations,
    staffWorkload,
    action,
  });

  const handleExportSchoolWisePdf = () => {
    exportSchoolWiseWorkInchargePdf(getPdfConfig('preview'));
  };

  const handleExportEmployeeWisePdf = () => {
    exportEmployeeWiseWorkInchargePdf(getPdfConfig('preview'));
  };

  const handlePrintDirect = () => {
    if (activeExportMode === 'staff-wise') {
      exportEmployeeWiseWorkInchargePdf(getPdfConfig('print'));
    } else {
      exportSchoolWiseWorkInchargePdf(getPdfConfig('print'));
    }
  };

  const handleExportDocx = async () => {
    setExportingDocx(true);
    try {
      await exportWorkInchargeDocx({
        lang,
        schoolName,
        peeoName,
        udiseCode,
        blockDistrict,
        session,
        orderNo,
        orderDate,
        allocations,
        viewMode: activeExportMode,
      });
    } finally {
      setExportingDocx(false);
    }
  };

  const handleExportXlsx = async () => {
    setExportingXlsx(true);
    try {
      await exportWorkInchargeXlsx({
        lang,
        schoolName,
        peeoName,
        udiseCode,
        blockDistrict,
        session,
        orderNo,
        orderDate,
        allocations,
        staffWorkload,
      });
      showToast(
        isHi
          ? `एक्सेल स्प्रेडशीट (.xlsx — कार्य आदेश + स्टाफ़ रोस्टर + शिविरा मैट्रिक्स) डाउनलोड हुई।`
          : `Downloaded 3-sheet Excel workbook (.xlsx: Work Order + Staff Duty Roster + Shivira Matrix).`
      );
    } finally {
      setExportingXlsx(false);
    }
  };

  const handleExportCsv = () => {
    exportCsvFile(
      [
        'S.No',
        'Charge (EN)',
        'Charge (HI)',
        'Category',
        'Shivira Schedule',
        'Primary Incharge',
        'Primary Post',
        'Co-Incharge',
        'Co-Incharge Post',
        'Remarks',
      ],
      allocations.map((row, idx) => [
        idx + 1,
        row.chargeTitleEn,
        row.chargeTitleHi,
        row.category,
        row.shiviraScheduleEn,
        row.inchargeName,
        row.inchargePost,
        row.coInchargeName,
        row.coInchargePost,
        row.remarks,
      ]),
      `work-incharge-order-${session}.csv`
    );
  };

  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-5 px-4 py-6 sm:px-7 lg:px-10">
      {/* TOP BANNER */}
      <div className="desk-banner rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <button
              type="button"
              onClick={onBack}
              aria-label={isHi ? 'वापस जाएं' : 'Go back'}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-white transition hover:bg-white/20"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <Briefcase className="h-5 w-5 shrink-0 text-[#f6c445]" />
                <h1 className="text-lg font-bold tracking-tight text-[#f6c445] sm:text-xl">
                  {isHi
                    ? 'कार्य प्रभारी मेकर (शिविरा कार्य विभाजन आदेश)'
                    : 'Work Incharge Maker — Shivira Work Allocation Order'}
                </h1>
              </div>
              <p className="mt-0.5 text-xs text-emerald-100/90">
                {isHi
                  ? 'डेटा हब से स्टाफ़ नाम लोड करें या मैनुअल जोड़ें · शिविरा पंचांग अनुसार प्रभार मैप करें · नए प्रभार जोड़ें · PDF/XLSX/DOCX/Print'
                  : 'Load staff from Local Data Hub or add names manually · Map charges per Shivira Calendar · Add custom charges · Print, PDF, XLSX & DOCX'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={jsonInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleImportJsonChange}
              className="hidden"
              aria-hidden="true"
            />
            <button
              type="button"
              onClick={onOpenDataHub}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-white/12 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/20"
            >
              <Database className="h-4 w-4 text-[#f6c445]" />
              <span className="font-mono-tabular">
                {isHi ? `स्टाफ़ डेटा (${dbEmployees.length})` : `Data Hub (${dbEmployees.length})`}
              </span>
            </button>
            <button
              type="button"
              onClick={handleExportJson}
              title={isHi ? 'वर्तमान सत्र को JSON फ़ाइल में सुरक्षित करें' : 'Export current staff work distribution to JSON'}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-white/12 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/20"
            >
              <Download className="h-4 w-4 text-emerald-300" />
              <span>{isHi ? 'JSON एक्सपोर्ट' : 'Export JSON'}</span>
            </button>
            <button
              type="button"
              onClick={() => jsonInputRef.current?.click()}
              title={isHi ? 'JSON बैकअप से कार्य विभाजन लोड करें' : 'Import work distribution from JSON file'}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-white/12 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/20"
            >
              <Upload className="h-4 w-4 text-amber-300" />
              <span>{isHi ? 'JSON इम्पोर्ट' : 'Import JSON'}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowSessionsPanel((v) => !v)}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-2 text-xs font-semibold transition ${
                showSessionsPanel
                  ? 'bg-white text-slate-950'
                  : 'bg-white/12 text-white hover:bg-white/20'
              }`}
            >
              <FolderOpen className="h-4 w-4 text-sky-300" />
              <span className="font-mono-tabular">
                {isHi ? `सत्र (${savedSessions.length})` : `Sessions (${savedSessions.length})`}
              </span>
            </button>
            <button
              type="button"
              onClick={handleExportSchoolWisePdf}
              title={isHi ? 'विद्यालय-वार संपूर्ण कार्य विभाजन PDF (शिक्षक, प्रभार व हस्ताक्षर सहित)' : 'School-Wise Order PDF (Teacher Name, Charges & Sub-tasks, Sign)'}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#f6c445] px-3 py-2 text-xs font-bold text-slate-950 transition hover:bg-[#eab308]"
            >
              <FileDown className="h-4 w-4" />
              <span>{isHi ? 'विद्यालय PDF' : 'School PDF'}</span>
            </button>
            <button
              type="button"
              onClick={handleExportEmployeeWisePdf}
              title={isHi ? 'व्यक्तिगत कर्मचारी-वार PDF (2–3 कर्मचारी प्रति पृष्ठ व उप-कार्य विवरण)' : 'Individual Employee-Wise PDF (2–3 employees per page with sub-tasks)'}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-amber-300/60 bg-amber-400/20 px-3 py-2 text-xs font-bold text-[#fde68a] transition hover:bg-amber-400/30"
            >
              <Users className="h-4 w-4" />
              <span>{isHi ? 'कर्मचारी PDF (2–3/पृष्ठ)' : 'Employee PDF (2-3/Page)'}</span>
            </button>
            <button
              type="button"
              onClick={() => void handleExportXlsx()}
              disabled={exportingXlsx}
              title={
                isHi
                  ? '3-शीट Excel स्प्रेडशीट डाउनलोड करें (आदेश + स्टाफ़ रोस्टर + शिविरा मैट्रिक्स)'
                  : 'Download 3-sheet Excel workbook (.xlsx: Order + Staff Duty Roster + Shivira Matrix)'
              }
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-emerald-300/45 bg-emerald-500/25 px-3 py-2 text-xs font-bold text-white transition hover:bg-emerald-500/35 disabled:opacity-60"
            >
              <FileSpreadsheet className="h-4 w-4" />
              <span>{exportingXlsx ? '...' : 'XLSX'}</span>
            </button>
            <button
              type="button"
              onClick={() => void handleExportDocx()}
              disabled={exportingDocx}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-white/15 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/25 disabled:opacity-60"
            >
              <FileText className="h-4 w-4 text-sky-200" />
              <span>{exportingDocx ? '...' : 'DOCX'}</span>
            </button>
            <button
              type="button"
              onClick={handlePrintDirect}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-white/12 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/20"
            >
              <Printer className="h-4 w-4" />
              <span>{isHi ? 'प्रिंट' : 'Print'}</span>
            </button>
          </div>
        </div>

        {/* 4 FUNCTIONAL TABS */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3">
          <div className="flex flex-wrap gap-2">
            {[
              {
                id: 'order' as const,
                icon: Briefcase,
                en: `Work Order (${stats.totalOrder})`,
                hi: `कार्य विभाजन आदेश (${stats.totalOrder})`,
              },
              {
                id: 'staff-wise' as const,
                icon: Users,
                en: `Staff-Wise (${stats.staffCount})`,
                hi: `स्टाफ़-वार कार्यभार (${stats.staffCount})`,
              },
              {
                id: 'shivira-map' as const,
                icon: CalendarDays,
                en: 'Shivira Month Map',
                hi: 'शिविरा माह-वार मैप',
              },
              {
                id: 'charge-master' as const,
                icon: Plus,
                en: `Add / Manage Charges (${stats.catalogCount})`,
                hi: `प्रभार जोड़ें / मास्टर (${stats.catalogCount})`,
              },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                    activeTab === tab.id
                      ? 'bg-[#f6c445] text-slate-950'
                      : 'bg-white/10 text-white hover:bg-white/20'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{isHi ? tab.hi : tab.en}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 text-xs text-emerald-100/90 font-mono-tabular">
            <span>
              {isHi ? 'आवंटित' : 'Mapped'}: <strong className="text-white">{stats.assigned}/{stats.totalOrder}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {isHi ? 'कस्टम प्रभार' : 'Custom'}: <strong className="text-white">{stats.customChargesCount}</strong>
            </span>
          </div>
        </div>
      </div>

      {/* FEEDBACK BANNER */}
      {feedback && (
        <div
          role="status"
          className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-2.5 text-xs font-semibold ${
            feedback.type === 'err'
              ? 'border-rose-300 bg-rose-50 text-rose-800 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-200'
              : 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200'
          }`}
        >
          <span>{feedback.text}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="rounded p-1 hover:bg-black/5"
            aria-label="Dismiss"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* LOCAL SESSION SNAPSHOTS & JSON BACKUP DRAWER */}
      {showSessionsPanel && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3 dark:border-slate-800">
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                {isHi
                  ? 'लोकल सत्र प्रबंधक एवं JSON बैकअप (ब्राउज़र में सुरक्षित)'
                  : 'Local Session Configurations & JSON Backup'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isHi
                  ? 'वर्तमान कार्य विभाजन को अलग-अलग सत्रों (जैसे 2025-26, 2026-27) के लिए स्थानीय रूप से सहेजें या JSON फ़ाइल में एक्सपोर्ट/इम्पोर्ट करें।'
                  : 'Save named snapshots locally in your browser for different sessions (e.g. 2025-26, 2026-27) or export/import portable JSON files.'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleExportJson}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-900 transition hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200"
              >
                <Download className="h-3.5 w-3.5" />
                <span>{isHi ? 'JSON डाउनलोड' : 'Export JSON'}</span>
              </button>
              <button
                type="button"
                onClick={() => jsonInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>{isHi ? 'JSON अपलोड' : 'Import JSON'}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowSessionsPanel(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Save Current Session Snapshot Form */}
          <form onSubmit={handleSaveSessionSnapshot} className="mt-3 flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={snapshotLabel}
              onChange={(e) => setSnapshotLabel(e.target.value)}
              placeholder={
                isHi
                  ? `सत्र नाम लिखें (जैसे: सत्र ${session} — अंतिम आदेश)`
                  : `Snapshot label (e.g. Session ${session} — Final Order)`
              }
              className="min-w-[220px] flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#065F46] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#064E3B]"
            >
              <Save className="h-3.5 w-3.5" />
              <span>{isHi ? 'वर्तमान सत्र लोकल सेव करें' : 'Save Current Session Locally'}</span>
            </button>
          </form>

          {/* Saved Local Sessions List */}
          <div className="mt-4">
            {savedSessions.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-200 px-4 py-4 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                {isHi
                  ? 'अभी कोई अतिरिक्त सत्र स्नैपशॉट सुरक्षित नहीं है। आपका सक्रिय कार्य अपने-आप लोकल स्टोरेज में सुरक्षित रहता है।'
                  : 'No named session snapshots saved yet. Your active order is automatically persisted locally in this browser.'}
              </p>
            ) : (
              <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {savedSessions.map((snap) => (
                  <div
                    key={snap.id}
                    className="flex items-start justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/50"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-slate-900 dark:text-white">
                        {snap.label}
                      </p>
                      <p className="mt-0.5 font-mono-tabular text-[11px] text-slate-500 dark:text-slate-400">
                        {snap.session} · {snap.assignedCount}/{snap.chargeCount}{' '}
                        {isHi ? 'आवंटित' : 'mapped'} · {snap.savedAt.slice(0, 10)}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleLoadSessionSnapshot(snap)}
                        className="rounded-lg bg-emerald-700 px-2.5 py-1 text-[11px] font-bold text-white transition hover:bg-emerald-800"
                      >
                        {isHi ? 'लोड' : 'Load'}
                      </button>
                      <button
                        type="button"
                        onClick={() => exportWorkInchargeJsonFile(snap.data)}
                        title={isHi ? 'JSON एक्सपोर्ट' : 'Export JSON'}
                        className="rounded-lg border border-slate-200 bg-white p-1 text-slate-600 hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                      >
                        <Download className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteSessionSnapshot(snap.id)}
                        title={isHi ? 'हटाएं' : 'Delete'}
                        className="rounded-lg border border-slate-200 bg-white p-1 text-slate-500 hover:text-rose-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* SCHOOL / PEEO ORDER LETTERHEAD + STAFF SOURCE BAR */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
            <span className="font-bold text-slate-900 dark:text-white">
              {isHi ? 'आदेश शीर्षक व स्टाफ़ स्रोत' : 'Order Header & Staff Source'}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular">
              {isHi
                ? `डेटा हब से ${dbEmployees.length} + मैनुअल ${manualStaff.length} = कुल ${mergedStaff.length} कार्मिक`
                : `Data Hub: ${dbEmployees.length} + Manual: ${manualStaff.length} = ${mergedStaff.length} Staff`}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {dbEmployees.length === 0 && (
              <button
                type="button"
                onClick={() => {
                  loadSampleData();
                  showToast(
                    isHi
                      ? 'सैंपल विद्यालय स्टाफ़ डेटा लोड हो गया है।'
                      : 'Loaded sample school staff data into Local Data Hub.'
                  );
                }}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-900 transition hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>{isHi ? 'सैंपल स्टाफ़ लोड करें' : 'Load Sample Staff'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowAddStaffPanel((v) => !v)}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                showAddStaffPanel
                  ? 'border-[#065F46] bg-[#065F46] text-white'
                  : 'border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100'
              }`}
            >
              <UserPlus className="h-3.5 w-3.5" />
              <span>{isHi ? 'मैनुअल स्टाफ़ जोड़ें' : 'Add Staff Manually'}</span>
            </button>
          </div>
        </div>

        {/* Manual Staff Quick Add Form */}
        {showAddStaffPanel && (
          <form
            onSubmit={handleAddManualStaff}
            className="mb-4 grid gap-3 rounded-xl border border-emerald-200 bg-emerald-50/50 p-3.5 sm:grid-cols-12 dark:border-emerald-900/60 dark:bg-emerald-950/20"
          >
            <div className="sm:col-span-4">
              <label className="mb-1 block text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                {isHi ? 'कार्मिक का नाम *' : 'Staff Full Name *'}
              </label>
              <input
                type="text"
                value={newStaffName}
                onChange={(e) => setNewStaffName(e.target.value)}
                placeholder={isHi ? 'जैसे: श्री राजेश कुमार मीणा' : 'e.g. Sh. Rajesh Kumar Meena'}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="mb-1 block text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                {isHi ? 'पद (Designation)' : 'Designation / Post'}
              </label>
              <input
                type="text"
                value={newStaffPost}
                onChange={(e) => setNewStaffPost(e.target.value)}
                placeholder="Lecturer / Sr. Teacher / PTI / LDC"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="mb-1 block text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                {isHi ? 'विषय (वैकल्पिक)' : 'Subject (Optional)'}
              </label>
              <input
                type="text"
                value={newStaffSubject}
                onChange={(e) => setNewStaffSubject(e.target.value)}
                placeholder={isHi ? 'गणित / विज्ञान / कंप्यूटर' : 'Maths / Science / Computer'}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
            <div className="flex items-end sm:col-span-2">
              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#065F46] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#064E3B]"
              >
                <Plus className="h-4 w-4" />
                <span>{isHi ? 'जोड़ें' : 'Add Staff'}</span>
              </button>
            </div>
          </form>
        )}

        {/* School / PEEO / Order Details Grid */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <div className="lg:col-span-2">
            <label className="mb-1 block text-[11px] font-semibold text-slate-500">
              {isHi ? 'विद्यालय का नाम' : 'School Name'}
            </label>
            <input
              type="text"
              value={schoolName}
              onChange={(e) => setSchoolName(e.target.value)}
              placeholder={isHi ? 'राजकीय उच्च माध्यमिक विद्यालय...' : 'Govt. Sr. Sec. School...'}
              className="w-full rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs font-medium text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>
          <div className="lg:col-span-2">
            <label className="mb-1 block text-[11px] font-semibold text-slate-500">
              {isHi ? 'पीईईओ (PEEO) का नाम' : 'PEEO Office Name'}
            </label>
            <input
              type="text"
              value={peeoName}
              onChange={(e) => setPeeoName(e.target.value)}
              placeholder={isHi ? 'पीईईओ ...' : 'PEEO Office, Block...'}
              className="w-full rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs font-medium text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-500">
              {isHi ? 'आदेश क्रमांक' : 'Order No.'}
            </label>
            <input
              type="text"
              value={orderNo}
              onChange={(e) => setOrderNo(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 font-mono-tabular text-xs font-medium text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-500">
              {isHi ? 'दिनांक / सत्र' : 'Order Date'}
            </label>
            <div className="flex gap-1.5">
              <input
                type="date"
                value={orderDate}
                onChange={(e) => setOrderDate(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50/70 px-2 py-2 font-mono-tabular text-xs text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              <input
                type="text"
                value={session}
                onChange={(e) => setSession(e.target.value)}
                aria-label="Session"
                className="w-20 shrink-0 rounded-lg border border-slate-200 bg-slate-50/70 px-2 py-2 text-center font-mono-tabular text-xs font-semibold text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
          </div>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* TAB 1: WORK ALLOCATION ORDER TABLE + QUICK ASSIGN FROM ADDED CHARGES  */}
      {/* ===================================================================== */}
      {activeTab === 'order' && (
        <div className="space-y-5">
          {/* Quick Assign Bar: Select from Already Added Charges + Pick/Type Staff */}
          <form
            onSubmit={handleQuickAssignCharge}
            className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                  {isHi
                    ? 'पहले से जोड़े गए प्रभार चुनें व स्टाफ़ आवंटित करें'
                    : 'Select from Already Added Charges & Assign Staff'}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {isHi
                    ? 'शिविरा प्रभार या अपने द्वारा जोड़े गए कस्टम प्रभार चुनें; डेटा से नाम चुनें या सीधे मैनुअल नाम लिखें।'
                    : 'Pick any Shivira or custom charge from the catalog, select staff from Data Hub, or type a name manually.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('charge-master')}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-900 transition hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{isHi ? 'नया प्रभार जोड़ें (सब-मॉड्यूल)' : 'Add New Charge Sub-Module'}</span>
              </button>
            </div>

            <div className="grid gap-3 md:grid-cols-12">
              {/* Select from Already Added Charges */}
              <div className="md:col-span-4">
                <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                  {isHi ? 'उपलब्ध प्रभार चुनें *' : 'Select Charge from Catalog *'}
                </label>
                <select
                  value={pickChargeId}
                  onChange={(e) => setPickChargeId(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  <option value="">
                    {isHi
                      ? `-- प्रभार चुनें (${charges.length} उपलब्ध) --`
                      : `-- Select Charge (${charges.length} available) --`}
                  </option>
                  {CHARGE_CATEGORIES.map((cat) => {
                    const catItems = charges.filter((c) => c.category === cat.id);
                    if (catItems.length === 0) return null;
                    return (
                      <optgroup key={cat.id} label={isHi ? cat.hi : cat.en}>
                        {catItems.map((c) => {
                          const alreadyIn = assignedChargeIdSet.has(c.id);
                          return (
                            <option key={c.id} value={c.id}>
                              {alreadyIn ? '✓ ' : '+ '}
                              {isHi ? c.titleHi : c.titleEn}
                              {c.isCustom ? (isHi ? ' [कस्टम]' : ' [Custom]') : ''}
                            </option>
                          );
                        })}
                      </optgroup>
                    );
                  })}
                </select>
              </div>

              {/* Primary Incharge: Data Dropdown OR Manual Name */}
              <div className="md:col-span-3">
                <div className="mb-1 flex items-center justify-between">
                  <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                    {isHi ? 'प्रभारी (स्टाफ़ नाम)' : 'Primary Incharge'}
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setPickInchargeMode((m) => (m === 'select' ? 'manual' : 'select'))
                    }
                    className="text-[11px] font-bold text-emerald-700 underline-offset-2 hover:underline dark:text-emerald-400"
                  >
                    {pickInchargeMode === 'select'
                      ? isHi
                        ? 'मैनुअल टाइप करें'
                        : 'Type Manually'
                      : isHi
                        ? 'डेटा से चुनें'
                        : 'Pick from Data'}
                  </button>
                </div>

                {pickInchargeMode === 'select' ? (
                  <select
                    value={pickInchargeId}
                    onChange={(e) => setPickInchargeId(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  >
                    <option value="">
                      {isHi ? '-- स्टाफ़ चुनें --' : '-- Choose Staff --'}
                    </option>
                    {mergedStaff.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.post})
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={pickManualInchargeName}
                      onChange={(e) => setPickManualInchargeName(e.target.value)}
                      placeholder={isHi ? 'कार्मिक नाम लिखें...' : 'Enter staff name...'}
                      className="w-full rounded-lg border border-emerald-400 bg-white px-2.5 py-2 text-xs text-slate-900 focus:outline-none dark:border-emerald-700 dark:bg-slate-800 dark:text-white"
                    />
                    <input
                      type="text"
                      value={pickManualInchargePost}
                      onChange={(e) => setPickManualInchargePost(e.target.value)}
                      placeholder={isHi ? 'पद' : 'Post'}
                      className="w-24 shrink-0 rounded-lg border border-slate-300 bg-white px-2 py-2 text-xs text-slate-900 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                )}
              </div>

              {/* Optional Co-Incharge */}
              <div className="md:col-span-3">
                <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                  {isHi ? 'सह-प्रभारी (वैकल्पिक)' : 'Co-Incharge (Optional)'}
                </label>
                <select
                  value={pickCoInchargeId}
                  onChange={(e) => setPickCoInchargeId(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  <option value="">
                    {isHi ? '-- कोई नहीं --' : '-- None --'}
                  </option>
                  {mergedStaff.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.post})
                    </option>
                  ))}
                </select>
              </div>

              {/* Submit Button */}
              <div className="flex items-end md:col-span-2">
                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-[#065F46] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#064E3B]"
                >
                  <Check className="h-4 w-4" />
                  <span>{isHi ? 'आदेश में जोड़ें' : 'Add / Map'}</span>
                </button>
              </div>
            </div>
          </form>

          {/* ORDER TABLE TOOLBAR & FILTER */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={isHi ? 'प्रभार या स्टाफ़ खोजें...' : 'Search charge or staff...'}
                    className="w-56 rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>

                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value as 'all' | ChargeCategoryId)}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  <option value="all">{isHi ? 'सभी श्रेणियां' : 'All Categories'}</option>
                  {CHARGE_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {isHi ? c.hi : c.en}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleAutoDistribute}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#065F46] px-3 py-1.5 text-xs font-bold text-white transition hover:bg-[#064E3B]"
                >
                  <Wand2 className="h-3.5 w-3.5 text-[#f6c445]" />
                  <span>{isHi ? 'ऑटो-मैप (शिविरा अनुसार)' : 'Auto-Map Fairly'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleLoadAllShiviraCharges}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>{isHi ? `सभी ${charges.length} प्रभार लोड` : `Load All ${charges.length} Charges`}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    resetChargeForm();
                    setActiveTab('charge-master');
                  }}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-900 transition hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>{isHi ? 'नया प्रभार जोड़ें' : 'Add New Charge'}</span>
                </button>
                <button
                  type="button"
                  disabled={exportingXlsx}
                  onClick={() => void handleExportXlsx()}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1.5 text-xs font-bold text-emerald-800 transition hover:bg-emerald-100 disabled:opacity-60 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300"
                >
                  <FileSpreadsheet className="h-3.5 w-3.5" />
                  <span>{exportingXlsx ? '...' : 'XLSX'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <span>CSV</span>
                </button>
              </div>
            </div>

            {/* PRINT-READY ON-SCREEN ORDER HEADER PREVIEW */}
            <div className="mb-3 rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-center dark:border-slate-800 dark:bg-slate-950/40">
              <p className="text-sm font-extrabold text-[#064E3B] dark:text-emerald-400">
                {schoolName || (isHi ? 'राजकीय उच्च माध्यमिक विद्यालय, राजस्थान' : 'GOVT. SENIOR SECONDARY SCHOOL, RAJASTHAN')}
              </p>
              {peeoName && (
                <p className="mt-0.5 text-xs font-bold text-slate-700 dark:text-slate-200">
                  {isHi ? `पीईईओ (PEEO): ${peeoName}` : `PEEO: ${peeoName}`}
                </p>
              )}
              <p className="mt-0.5 font-mono-tabular text-[11px] text-slate-500 dark:text-slate-400">
                {isHi ? `कार्य विभाजन आदेश · क्रमांक: ${orderNo} · दिनांक: ${orderDate} · सत्र: ${session}` : `Work Allocation Order · No: ${orderNo} · Date: ${orderDate} · Session: ${session}`}
              </p>
            </div>

            {/* HIGH-DENSITY ALLOCATION TABLE: Teacher Name -> Charges Name & Sub-Tasks -> Sign */}
            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
              <table className="w-full border-collapse text-left text-xs">
                <thead className="bg-slate-50 text-slate-700 dark:bg-slate-800/80 dark:text-slate-200">
                  <tr>
                    <th className="w-10 px-3 py-2.5 text-center font-bold">#</th>
                    <th className="min-w-[235px] px-3 py-2.5 font-bold">
                      {isHi ? 'शिक्षक / प्रभारी का नाम (मुख्य एवं सह)' : 'Teacher Name (Primary & Co-Incharge)'}
                    </th>
                    <th className="min-w-[330px] px-3 py-2.5 font-bold">
                      {isHi ? 'प्रभार का नाम एवं मुख्य उप-कार्य' : 'Charges Name & Sub-Tasks'}
                    </th>
                    <th className="w-28 px-3 py-2.5 text-center font-bold">
                      {isHi ? 'हस्ताक्षर (Sign)' : 'Sign'}
                    </th>
                    <th className="w-20 px-2 py-2.5 text-center font-bold">
                      {isHi ? 'कार्य' : 'Actions'}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredAllocations.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-10 text-center text-slate-400">
                        {isHi
                          ? 'कोई प्रभार नहीं मिला। ऊपर से प्रभार चुनें या "नया प्रभार जोड़ें" पर क्लिक करें।'
                          : 'No work charges match this filter. Select a charge above or click "Add New Charge".'}
                      </td>
                    </tr>
                  ) : (
                    filteredAllocations.map((row, idx) => {
                      const isPrimaryManual =
                        row.inchargeId === '__manual__' ||
                        (row.inchargeName.trim() !== '' &&
                          !mergedStaff.some((s) => s.id === row.inchargeId));
                      const isCoManual =
                        row.coInchargeId === '__manual__' ||
                        (row.coInchargeName.trim() !== '' &&
                          !mergedStaff.some((s) => s.id === row.coInchargeId));
                      const subTasks = getChargeSubTasks(row, lang);

                      return (
                        <tr
                          key={row.id}
                          className="align-top transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/35"
                        >
                          <td className="px-3 py-3 text-center font-mono-tabular font-bold text-slate-400">
                            {idx + 1}
                          </td>

                          {/* 1. TEACHER NAME (Primary + Co-Incharge Pickers / Manual Inputs) */}
                          <td className="px-3 py-2.5 space-y-2">
                            <div>
                              <span className="mb-1 block text-[10px] font-bold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
                                {isHi ? 'मुख्य प्रभारी' : 'Primary Incharge'}
                              </span>
                              <select
                                value={isPrimaryManual ? '__manual__' : row.inchargeId}
                                onChange={(e) =>
                                  updateRowIncharge(row.id, 'primary', e.target.value)
                                }
                                aria-label="Primary Incharge"
                                className={`w-full rounded-lg border px-2.5 py-1.5 text-xs font-medium focus:border-emerald-600 focus:outline-none ${
                                  row.inchargeName.trim()
                                    ? 'border-emerald-200 bg-emerald-50/40 text-slate-900 dark:border-emerald-900 dark:bg-emerald-950/25 dark:text-white'
                                    : 'border-amber-300 bg-amber-50/40 text-slate-700 dark:border-amber-900 dark:bg-amber-950/20 dark:text-slate-200'
                                }`}
                              >
                                <option value="">
                                  {isHi ? '-- शिक्षक / प्रभारी चुनें --' : '-- Select Teacher --'}
                                </option>
                                {mergedStaff.map((st) => (
                                  <option key={st.id} value={st.id}>
                                    {st.name} ({st.post})
                                  </option>
                                ))}
                                <option value="__manual__">
                                  {isHi ? '✎ मैनुअल नाम लिखें...' : '✎ Type Name Manually...'}
                                </option>
                              </select>

                              {isPrimaryManual && (
                                <div className="mt-1.5 flex gap-1">
                                  <input
                                    type="text"
                                    value={row.inchargeName}
                                    onChange={(e) =>
                                      updateRowManualText(row.id, 'primary', 'name', e.target.value)
                                    }
                                    placeholder={isHi ? 'नाम लिखें' : 'Staff name'}
                                    className="w-full rounded-md border border-emerald-400 bg-white px-2 py-1 text-[11px] text-slate-900 focus:outline-none dark:border-emerald-700 dark:bg-slate-900 dark:text-white"
                                  />
                                  <input
                                    type="text"
                                    value={row.inchargePost}
                                    onChange={(e) =>
                                      updateRowManualText(row.id, 'primary', 'post', e.target.value)
                                    }
                                    placeholder={isHi ? 'पद' : 'Post'}
                                    className="w-20 shrink-0 rounded-md border border-slate-300 bg-white px-1.5 py-1 text-[11px] text-slate-900 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                                  />
                                </div>
                              )}
                            </div>

                            <div>
                              <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                                {isHi ? 'सह-प्रभारी (वैकल्पिक)' : 'Co-Incharge (Optional)'}
                              </span>
                              <select
                                value={isCoManual ? '__manual__' : row.coInchargeId}
                                onChange={(e) => updateRowIncharge(row.id, 'co', e.target.value)}
                                aria-label="Co-Incharge"
                                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                              >
                                <option value="">{isHi ? '-- कोई नहीं --' : '-- None --'}</option>
                                {mergedStaff.map((st) => (
                                  <option key={st.id} value={st.id}>
                                    {st.name}
                                  </option>
                                ))}
                                <option value="__manual__">
                                  {isHi ? '✎ मैनुअल नाम...' : '✎ Manual Name...'}
                                </option>
                              </select>

                              {isCoManual && (
                                <input
                                  type="text"
                                  value={row.coInchargeName}
                                  onChange={(e) =>
                                    updateRowManualText(row.id, 'co', 'name', e.target.value)
                                  }
                                  placeholder={isHi ? 'सह-प्रभारी नाम' : 'Co-incharge name'}
                                  className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-2 py-1 text-[11px] text-slate-900 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                                />
                              )}
                            </div>
                          </td>

                          {/* 2. CHARGES NAME & SUB-TASKS + REMARKS */}
                          <td className="px-3 py-3">
                            <p className="font-bold text-slate-900 dark:text-white">
                              {isHi ? row.chargeTitleHi : row.chargeTitleEn}
                            </p>
                            <p className="mt-0.5 text-[11px] text-emerald-700 dark:text-emerald-400">
                              <span className="font-semibold">{getCategoryLabel(row.category, lang)}</span>
                              <span aria-hidden="true"> · </span>
                              <span className="text-slate-600 dark:text-slate-300">
                                {isHi ? row.shiviraScheduleHi : row.shiviraScheduleEn}
                              </span>
                            </p>
                            {subTasks.length > 0 && (
                              <ul className="mt-1.5 list-disc space-y-0.5 pl-4 text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
                                {subTasks.map((task, tIdx) => (
                                  <li key={tIdx}>{task}</li>
                                ))}
                              </ul>
                            )}
                            <input
                              type="text"
                              value={row.remarks}
                              onChange={(e) => updateRowRemarks(row.id, e.target.value)}
                              placeholder={isHi ? 'विशेष निर्देश / टिप्पणी लिखें...' : 'Optional remarks / register note...'}
                              className="mt-2 w-full rounded-lg border border-slate-200 bg-slate-50/70 px-2 py-1 text-[11px] text-slate-700 focus:border-emerald-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-200 dark:focus:bg-slate-800"
                            />
                          </td>

                          {/* 3. SIGN COLUMN */}
                          <td className="px-3 py-3 text-center align-bottom">
                            <div className="mx-auto mt-4 flex h-10 w-24 flex-col justify-end border-b border-dashed border-slate-300 pb-1 dark:border-slate-700">
                              <span className="text-[10px] font-medium text-slate-400">
                                {isHi ? 'हस्ताक्षर' : 'Sign'}
                              </span>
                            </div>
                          </td>

                          {/* 4. EDIT / DELETE ACTIONS */}
                          <td className="px-2 py-3 text-center">
                            <div className="flex items-center justify-center gap-1">
                              <button
                                type="button"
                                onClick={() => handleEditAllocationRowCharge(row)}
                                title={isHi ? 'प्रभार व उप-कार्य संपादित करें' : 'Edit charge & sub-tasks'}
                                aria-label="Edit charge"
                                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-emerald-50 hover:text-emerald-700 dark:hover:bg-emerald-950/40 dark:hover:text-emerald-400"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => removeAllocationRow(row.id)}
                                title={isHi ? 'आदेश से हटाएँ' : 'Remove from order'}
                                aria-label="Remove row"
                                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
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
      )}

      {/* ===================================================================== */}
      {/* TAB 2: STAFF-WISE WORKLOAD SUMMARY                                    */}
      {/* ===================================================================== */}
      {activeTab === 'staff-wise' && (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                {isHi
                  ? 'स्टाफ़-वार प्रभार वितरण एवं व्यक्तिगत आदेश (2–3 कार्मिक/पृष्ठ)'
                  : 'Staff-Wise Work Allocation & Individual Orders (2–3 Employees/Page)'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isHi
                  ? 'प्रत्येक कार्मिक के मुख्य व सह-प्रभार व उनके उप-कार्य देखें और व्यक्तिगत PDF (प्रति पृष्ठ 2–3 कार्मिक) डाउनलोड करें।'
                  : 'Review every teacher’s primary and co-incharge duties with detailed sub-tasks, then export the 2–3 Employees/Page PDF.'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleExportEmployeeWisePdf}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#065F46] px-3 py-1.5 text-xs font-bold text-white transition hover:bg-[#064E3B]"
              >
                <FileText className="h-3.5 w-3.5 text-[#f6c445]" />
                <span>{isHi ? 'कर्मचारी PDF (2–3/पृष्ठ)' : 'Employee PDF (2–3/Page)'}</span>
              </button>
              <button
                type="button"
                disabled={exportingXlsx}
                onClick={() => void handleExportXlsx()}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800 transition hover:bg-emerald-100 disabled:opacity-60 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300"
              >
                <FileSpreadsheet className="h-3.5 w-3.5" />
                <span>{isHi ? 'स्टाफ़ रोस्टर XLSX' : 'Download Roster XLSX'}</span>
              </button>
              <button
                type="button"
                onClick={handleAutoDistribute}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Wand2 className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" />
                <span>{isHi ? 'रिक्त प्रभार स्वतः संतुलित करें' : 'Balance Unassigned Charges'}</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
            <table className="w-full border-collapse text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/80">
                <tr>
                  <th className="w-10 px-3 py-2.5 text-center">#</th>
                  <th className="min-w-[200px] px-3 py-2.5">
                    {isHi ? 'शिक्षक / कार्मिक का नाम एवं पद' : 'Teacher Name & Post'}
                  </th>
                  <th className="min-w-[360px] px-3 py-2.5">
                    {isHi ? 'आवंटित प्रभार एवं उप-कार्य' : 'Assigned Charges & Sub-Tasks'}
                  </th>
                  <th className="w-28 px-3 py-2.5 text-center">{isHi ? 'हस्ताक्षर (Sign)' : 'Sign'}</th>
                  <th className="w-20 px-2 py-2.5 text-center">{isHi ? 'स्रोत' : 'Source'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {staffWorkload.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-10 text-center text-slate-400">
                      {isHi
                        ? 'डेटा हब में स्टाफ़ इम्पोर्ट करें या ऊपर "मैनुअल स्टाफ़ जोड़ें" पर क्लिक करें।'
                        : 'Import staff in Local Data Hub or click "Add Staff Manually" above.'}
                    </td>
                  </tr>
                ) : (
                  staffWorkload.map((st, idx) => (
                    <tr key={st.id} className="align-top hover:bg-slate-50/60 dark:hover:bg-slate-800/30">
                      <td className="px-3 py-3 text-center font-mono-tabular text-slate-400">
                        {idx + 1}
                      </td>
                      <td className="px-3 py-3">
                        <p className="font-bold text-slate-900 dark:text-white">{st.name}</p>
                        <p className="text-[11px] text-slate-500">
                          {st.post}
                          {st.subject ? ` · ${st.subject}` : ''}
                        </p>
                        <p className="mt-1 font-mono-tabular text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                          {st.primary.length} {isHi ? 'मुख्य' : 'Primary'} / {st.co.length} {isHi ? 'सह' : 'Co'}
                        </p>
                      </td>
                      <td className="px-3 py-3">
                        {st.primary.length === 0 && st.co.length === 0 ? (
                          <span className="text-slate-400">{isHi ? 'कोई प्रभार आवंटित नहीं' : 'No charges assigned'}</span>
                        ) : (
                          <div className="space-y-2.5">
                            {st.primary.map((p) => {
                              const subTasks = getChargeSubTasks(p, lang);
                              return (
                                <div key={p.id} className="rounded-lg border border-emerald-100 bg-emerald-50/30 p-2 dark:border-emerald-900/50 dark:bg-emerald-950/20">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <span className="rounded bg-emerald-700 px-1.5 py-0.5 text-[10px] font-bold text-white">
                                      {isHi ? 'मुख्य' : 'Primary'}
                                    </span>
                                    <span className="font-bold text-slate-900 dark:text-white">
                                      {isHi ? p.chargeTitleHi : p.chargeTitleEn}
                                    </span>
                                    <span className="text-[11px] text-slate-500">
                                      · {isHi ? p.shiviraScheduleHi : p.shiviraScheduleEn}
                                    </span>
                                  </div>
                                  {subTasks.length > 0 && (
                                    <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[11px] text-slate-600 dark:text-slate-400">
                                      {subTasks.map((task, tIdx) => (
                                        <li key={tIdx}>{task}</li>
                                      ))}
                                    </ul>
                                  )}
                                </div>
                              );
                            })}
                            {st.co.map((c) => {
                              const subTasks = getChargeSubTasks(c, lang);
                              return (
                                <div key={c.id} className="rounded-lg border border-slate-200 bg-slate-50/60 p-2 dark:border-slate-800 dark:bg-slate-800/40">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <span className="rounded bg-slate-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                                      {isHi ? 'सह-प्रभारी' : 'Co-Incharge'}
                                    </span>
                                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                                      {isHi ? c.chargeTitleHi : c.chargeTitleEn}
                                    </span>
                                  </div>
                                  {subTasks.length > 0 && (
                                    <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[11px] text-slate-500 dark:text-slate-400">
                                      {subTasks.map((task, tIdx) => (
                                        <li key={tIdx}>{task}</li>
                                      ))}
                                    </ul>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </td>
                      <td className="px-3 py-3 text-center align-bottom">
                        <div className="mx-auto mt-4 flex h-10 w-24 flex-col justify-end border-b border-dashed border-slate-300 pb-1 dark:border-slate-700">
                          <span className="text-[10px] font-medium text-slate-400">
                            {isHi ? 'हस्ताक्षर' : 'Sign'}
                          </span>
                        </div>
                      </td>
                      <td className="px-2 py-3 text-center">
                        <div className="flex flex-col items-center gap-1">
                          <span className="text-[10px] font-semibold text-slate-500">
                            {st.source === 'data-hub'
                              ? isHi
                                ? 'डेटा हब'
                                : 'Data Hub'
                              : isHi
                                ? 'मैनुअल'
                                : 'Manual'}
                          </span>
                          {st.source === 'manual' && (
                            <button
                              type="button"
                              onClick={() => handleRemoveManualStaff(st.id)}
                              className="text-[10px] font-semibold text-rose-600 hover:underline"
                            >
                              {isHi ? 'हटाएँ' : 'Remove'}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 3: SHIVIRA MONTH-WISE RESPONSIBILITY MAP                          */}
      {/* ===================================================================== */}
      {activeTab === 'shivira-map' && (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6 lg:grid-cols-12">
            {SHIVIRA_MONTHS.map((m) => {
              const count = allocations.filter(
                (a) => a.shiviraMonths.length === 0 || a.shiviraMonths.includes(m.id)
              ).length;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelectedShiviraMonth(m.id)}
                  className={`rounded-xl border px-2 py-2.5 text-center transition ${
                    selectedShiviraMonth === m.id
                      ? 'border-[#065F46] bg-[#065F46] text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-emerald-300 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200'
                  }`}
                >
                  <p className="text-xs font-bold">{isHi ? m.hi : m.shortEn}</p>
                  <p
                    className={`mt-0.5 font-mono-tabular text-[10px] ${
                      selectedShiviraMonth === m.id ? 'text-emerald-100' : 'text-slate-400'
                    }`}
                  >
                    {count} {isHi ? 'कार्य' : 'works'}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                {(() => {
                  const m = SHIVIRA_MONTHS.find((x) => x.id === selectedShiviraMonth);
                  return isHi
                    ? `${m?.hi ?? ''} माह — शिविरा सक्रिय प्रभार एवं प्रभारी सूची (${monthCharges.length})`
                    : `${m?.en ?? ''} — Active Shivira Charges & Nominated Incharges (${monthCharges.length})`;
                })()}
              </h2>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
              <table className="w-full border-collapse text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/80">
                  <tr>
                    <th className="w-10 px-3 py-2.5 text-center">#</th>
                    <th className="px-3 py-2.5">{isHi ? 'प्रभार' : 'Charge'}</th>
                    <th className="px-3 py-2.5">{isHi ? 'शिविरा समय व कार्य' : 'Shivira Timeline & Duties'}</th>
                    <th className="px-3 py-2.5">{isHi ? 'प्रभारी' : 'Primary Incharge'}</th>
                    <th className="px-3 py-2.5">{isHi ? 'सह-प्रभारी' : 'Co-Incharge'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {monthCharges.map((row, idx) => (
                    <tr key={row.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                      <td className="px-3 py-2.5 text-center font-mono-tabular text-slate-400">
                        {idx + 1}
                      </td>
                      <td className="px-3 py-2.5 font-bold text-slate-900 dark:text-white">
                        {isHi ? row.chargeTitleHi : row.chargeTitleEn}
                      </td>
                      <td className="px-3 py-2.5 text-slate-600 dark:text-slate-300">
                        <p className="font-semibold text-slate-800 dark:text-slate-100">
                          {isHi ? row.shiviraScheduleHi : row.shiviraScheduleEn}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {isHi ? row.dutiesHi : row.dutiesEn}
                        </p>
                      </td>
                      <td className="px-3 py-2.5">
                        {row.inchargeName.trim() ? (
                          <div>
                            <p className="font-bold text-emerald-800 dark:text-emerald-400">
                              {row.inchargeName}
                            </p>
                            {row.inchargePost && (
                              <p className="text-[11px] text-slate-500">{row.inchargePost}</p>
                            )}
                          </div>
                        ) : (
                          <span className="font-semibold text-amber-600">
                            {isHi ? 'अनावंटित' : 'Unassigned'}
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-2.5 text-slate-700 dark:text-slate-300">
                        {row.coInchargeName.trim() || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 4: SUB-MODULE — ADD / EDIT / MANAGE CHARGES CATALOG               */}
      {/* ===================================================================== */}
      {activeTab === 'charge-master' && (
        <div className="grid gap-5 lg:grid-cols-12">
          {/* LEFT: ADD / EDIT CHARGE FORM */}
          <form
            onSubmit={handleSaveCharge}
            className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-5 dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
              <div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                  {editingChargeId
                    ? isHi
                      ? 'प्रभार संपादित करें'
                      : 'Edit Work Charge'
                    : isHi
                      ? 'नया प्रभार जोड़ें (सब-मॉड्यूल)'
                      : 'Add New Work Charge (Sub-Module)'}
                </h2>
                <p className="text-[11px] text-slate-500">
                  {isHi
                    ? 'यहाँ जोड़े गए प्रभार सीधे कार्य विभाजन सूची व ड्रॉपडाउन में उपलब्ध हो जाते हैं।'
                    : 'Charges created here become selectable immediately in the Work Order dropdown and Shivira Map.'}
                </p>
              </div>
              {editingChargeId && (
                <button
                  type="button"
                  onClick={resetChargeForm}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-900"
                >
                  {isHi ? 'रद्द करें' : 'Cancel'}
                </button>
              )}
            </div>

            <div className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {isHi ? 'प्रभार का नाम (English) *' : 'Charge Title (English) *'}
                </label>
                <input
                  type="text"
                  value={chargeTitleEn}
                  onChange={(e) => setChargeTitleEn(e.target.value)}
                  placeholder="e.g. Career Guidance & Counselling Incharge"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {isHi ? 'प्रभार का नाम (हिंदी — वैकल्पिक)' : 'Charge Title (Hindi — Optional)'}
                </label>
                <input
                  type="text"
                  value={chargeTitleHi}
                  onChange={(e) => setChargeTitleHi(e.target.value)}
                  placeholder="जैसे: करियर मार्गदर्शन एवं परामर्श प्रभारी"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {isHi ? 'शिविरा श्रेणी' : 'Shivira Category'}
                  </label>
                  <select
                    value={chargeCategory}
                    onChange={(e) => setChargeCategory(e.target.value as ChargeCategoryId)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  >
                    {CHARGE_CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {isHi ? c.hi : c.en}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {isHi ? 'शिविरा समय-सारणी' : 'Shivira Schedule Text'}
                  </label>
                  <input
                    type="text"
                    value={chargeScheduleEn}
                    onChange={(e) => setChargeScheduleEn(e.target.value)}
                    placeholder={isHi ? 'जैसे: प्रत्येक शनिवार / जुलाई–मार्च' : 'e.g. Every Saturday / Jul–Mar'}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {isHi ? 'सक्रिय शिविरा माह चुनें' : 'Active Shivira Months'}
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setChargeMonths(
                        chargeMonths.length === 12
                          ? []
                          : SHIVIRA_MONTHS.map((m) => m.id)
                      )
                    }
                    className="text-[11px] font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
                  >
                    {chargeMonths.length === 12
                      ? isHi
                        ? 'सभी हटाएँ'
                        : 'Clear all'
                      : isHi
                        ? 'सभी 12 माह'
                        : 'Select all 12'}
                  </button>
                </div>
                <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-6">
                  {SHIVIRA_MONTHS.map((m) => {
                    const active = chargeMonths.includes(m.id);
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => toggleChargeMonth(m.id)}
                        className={`rounded-lg border px-2 py-1.5 text-[11px] font-bold transition ${
                          active
                            ? 'border-[#065F46] bg-[#065F46] text-white'
                            : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-emerald-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        {isHi ? m.hi.slice(0, 3) : m.shortEn}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {isHi ? 'मुख्य उप-कार्य / दायित्व (प्रति पंक्ति 1)' : 'Key Sub-Tasks / Responsibilities (1 per line)'}
                </label>
                <textarea
                  rows={3}
                  value={chargeDutiesEn}
                  onChange={(e) => setChargeDutiesEn(e.target.value)}
                  placeholder={
                    isHi
                      ? 'प्रत्येक उप-कार्य नई पंक्ति में लिखें (PDF में बुलेट सूची के रूप में दिखेगा)...'
                      : 'Enter each sub-task on a new line (prints as bullet list in School & Employee PDFs)...'
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {isHi ? 'हिंदी उप-कार्य (वैकल्पिक — प्रति पंक्ति 1)' : 'Hindi Sub-Tasks (Optional — 1 per line)'}
                </label>
                <textarea
                  rows={2}
                  value={chargeDutiesHi}
                  onChange={(e) => setChargeDutiesHi(e.target.value)}
                  placeholder="जैसे: 1. शाला दर्पण प्रपत्र-5 अद्यतन करना&#10;2. मासिक उपस्थिति व पंजिका संधारण"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>

              {!editingChargeId && (
                <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={addToOrderImmediately}
                    onChange={(e) => setAddToOrderImmediately(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-emerald-700 focus:ring-emerald-600"
                  />
                  <span>
                    {isHi
                      ? 'जोड़ते ही सक्रिय कार्य विभाजन आदेश में भी शामिल करें'
                      : 'Also add immediately to the active Work Allocation Order'}
                  </span>
                </label>
              )}

              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#065F46] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#064E3B]"
              >
                <Plus className="h-4 w-4" />
                <span>
                  {editingChargeId
                    ? isHi
                      ? 'परिवर्तन सहेजें'
                      : 'Save Charge Changes'
                    : isHi
                      ? 'नया प्रभार सहेजें'
                      : 'Save New Charge'}
                </span>
              </button>
            </div>
          </form>

          {/* RIGHT: EXISTING CHARGE MASTER CATALOG */}
          <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                  {isHi
                    ? `पहले से जोड़े गए प्रभार (${filteredMasterCharges.length})`
                    : `Charge Master Library (${filteredMasterCharges.length})`}
                </h2>
                <p className="text-[11px] text-slate-500">
                  {isHi
                    ? 'किसी भी प्रभार को 1-क्लिक में कार्य आदेश में जोड़ें, संपादित करें या हटाएँ।'
                    : 'Add any saved charge into your Work Order with 1 click, or edit its Shivira schedule.'}
                </p>
              </div>
              <button
                type="button"
                onClick={handleRestoreDefaultCharges}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{isHi ? 'शिविरा डिफ़ॉल्ट पुनर्स्थापित' : 'Restore Defaults'}</span>
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              <div className="relative flex-1 min-w-[180px]">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={chargeMasterSearch}
                  onChange={(e) => setChargeMasterSearch(e.target.value)}
                  placeholder={isHi ? 'प्रभार खोजें...' : 'Filter charges...'}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
              <select
                value={chargeMasterCatFilter}
                onChange={(e) =>
                  setChargeMasterCatFilter(e.target.value as 'all' | ChargeCategoryId)
                }
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <option value="all">{isHi ? 'सभी श्रेणियां' : 'All Categories'}</option>
                {CHARGE_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {isHi ? c.hi : c.en}
                  </option>
                ))}
              </select>
            </div>

            <div className="max-h-[560px] divide-y divide-slate-100 overflow-y-auto rounded-xl border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
              {filteredMasterCharges.map((item) => {
                const inOrder = assignedChargeIdSet.has(item.id);
                return (
                  <div
                    key={item.id}
                    className="flex flex-wrap items-start justify-between gap-3 px-3.5 py-3 hover:bg-slate-50/70 dark:hover:bg-slate-800/35"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-slate-900 dark:text-white">
                        {isHi ? item.titleHi : item.titleEn}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                          {getCategoryLabel(item.category, lang)}
                        </span>
                        <span aria-hidden="true"> · </span>
                        <span>{isHi ? item.shiviraScheduleHi : item.shiviraScheduleEn}</span>
                        {item.isCustom && (
                          <>
                            <span aria-hidden="true"> · </span>
                            <span className="font-semibold text-amber-700 dark:text-amber-400">
                              {isHi ? 'कस्टम' : 'Custom'}
                            </span>
                          </>
                        )}
                      </p>
                      {(isHi ? item.dutiesHi : item.dutiesEn) && (
                        <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                          {isHi ? item.dutiesHi : item.dutiesEn}
                        </p>
                      )}
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleAddChargeFromMasterToOrder(item)}
                        disabled={inOrder}
                        className={`inline-flex items-center gap-1 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition ${
                          inOrder
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400'
                            : 'bg-[#065F46] text-white hover:bg-[#064E3B]'
                        }`}
                      >
                        {inOrder ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                        <span>
                          {inOrder
                            ? isHi
                              ? 'शामिल'
                              : 'In Order'
                            : isHi
                              ? 'आदेश में जोड़ें'
                              : 'Add to Order'}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStartEditCharge(item)}
                        title={isHi ? 'संपादित करें' : 'Edit charge'}
                        aria-label="Edit charge"
                        className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:hover:bg-slate-800"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteChargeFromMaster(item.id)}
                        title={isHi ? 'हटाएँ' : 'Delete charge'}
                        aria-label="Delete charge"
                        className="rounded-lg border border-slate-200 p-1.5 text-slate-400 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 dark:border-slate-700 dark:hover:bg-rose-950/40"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
