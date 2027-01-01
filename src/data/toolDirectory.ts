import { getSuiteToolSubdomain, SUITE_TOOLS } from './employeeSuiteCatalog';
import { CALCULATORS } from './portalsAndTools';
import { getExtraKeywordsForToolPath } from './seoKeywordGraph';
import { OFFICIAL_FORM_CATALOG } from '../utils/officialFormPrint';
import {
  getCalculatorHref,
  getSuiteToolHref,
  getWorkspaceHref,
} from '../utils/routes';
import type {
  BilingualText,
  CalculatorId,
  SubdomainId,
  TileIconKey,
  TileTone,
  WorkspaceToolId,
} from '../types/portal';

export interface OfficialPortalIconItem {
  id: string;
  name: BilingualText;
  hostDisplay: string;
  url: string;
  icon: TileIconKey;
  tone: TileTone;
  primary?: boolean;
  keywords: string[];
}

/**
 * Dedicated Rajasthan Education Official Portals for Icon-Mode Portal Tab
 */
export const OFFICIAL_GOVT_PORTALS: OfficialPortalIconItem[] = [
  {
    id: 'shaladarpan',
    name: { en: 'ShalaDarpan', hi: 'शाला दर्पण' },
    hostDisplay: 'rajshaladarpan.rajasthan.gov.in',
    url: 'https://rajshaladarpan.rajasthan.gov.in',
    icon: 'globe',
    tone: 'sky',
    primary: true,
    keywords: [
      'shaladarpan',
      'shala darpan',
      'rajshaladarpan',
      'shala darpan school login',
      'shala darpan server 2',
      'shala darpan server 3',
      'shala darpan sd 4',
      'shala darpan elementary school',
      'शाला दर्पण',
    ],
  },
  {
    id: 'staff-window',
    name: { en: 'Staff Window', hi: 'स्टाफ विंडो' },
    hostDisplay: 'rajshaladarpan.rajasthan.gov.in',
    url: 'https://rajshaladarpan.rajasthan.gov.in/SD4/Home/Staff/StaffLogin.aspx',
    icon: 'users',
    tone: 'teal',
    primary: true,
    keywords: [
      'staff window',
      'shala darpan staff window',
      'staff window login rajasthan',
      'shala darpan staff login',
      'online cl',
      'online leave apply for teachers',
      'apar',
      'स्टाफ विंडो',
      'स्टाफ कॉर्नर लॉगिन',
    ],
  },
  {
    id: 'beneficiary-login',
    name: { en: 'Beneficiary / Lado', hi: 'बेनिफिशियरी / लाडो' },
    hostDisplay: 'rajshaladarpan.rajasthan.gov.in',
    url: 'https://rajshaladarpan.rajasthan.gov.in/SD4/BSP/Home/DBT_CommonLogin.aspx',
    icon: 'award',
    tone: 'indigo',
    primary: true,
    keywords: [
      'beneficiary shala darpan',
      'shala darpan school login beneficiary',
      'beneficiary portal rajasthan',
      'lado portal',
      'lado beneficiary search portal',
      'scholarship beneficiary',
      'बेनिफिशियरी लॉगिन',
      'लाडो योजना पोर्टल',
    ],
  },
  {
    id: 'ifms3',
    name: { en: 'IFMS 3.0', hi: 'IFMS 3.0' },
    hostDisplay: 'ifms.rajasthan.gov.in',
    url: 'https://ifms.rajasthan.gov.in',
    icon: 'landmark',
    tone: 'emerald',
    primary: true,
    keywords: [
      'ifms',
      'ifms 3.0',
      'ifms 3.0 rajasthan',
      'ifms 3.0 salary slip rajasthan',
      'ifms 3.0 paymanager',
      'ifms 3.0 salary status',
      'ifms bill status rajasthan',
      'ifpms 3.0',
      'sso ifms 3.0',
      'ddo',
      'budget',
      'वेतन',
    ],
  },
  {
    id: 'paymanager',
    name: { en: 'PayManager', hi: 'पे-मैनेजर' },
    hostDisplay: 'paymanager.rajasthan.gov.in',
    url: 'https://paymanager.rajasthan.gov.in',
    icon: 'wallet',
    tone: 'amber',
    primary: true,
    keywords: [
      'paymanager',
      'ga55',
      'ga 55 download',
      'payslip rajasthan',
      'paymanager ifms 3.0 login',
      'paymanager salary bill',
      'पे-मैनेजर',
    ],
  },
  {
    id: 'sso-sipf',
    name: { en: 'SSO / SIPF', hi: 'SSO / SIPF' },
    hostDisplay: 'sso.rajasthan.gov.in',
    url: 'https://sso.rajasthan.gov.in',
    icon: 'shield',
    tone: 'indigo',
    primary: true,
    keywords: ['sso', 'sipf', 'gpf', 'gpf 2004', 'si slab', 'sso ifms', 'एसएसओ', 'जीपीएफ'],
  },
  {
    id: 'udise-plus',
    name: { en: 'UDISE+', hi: 'UDISE+' },
    hostDisplay: 'udiseplus.gov.in',
    url: 'https://udiseplus.gov.in',
    icon: 'database',
    tone: 'orange',
    primary: true,
    keywords: [
      'udise',
      'udise+',
      'udise progression module',
      'udise plus student module 26 27',
      'apaar',
      'pen',
      'यू-डाइस',
    ],
  },
  {
    id: 'rghs',
    name: { en: 'RGHS Portal', hi: 'RGHS पोर्टल' },
    hostDisplay: 'rghs.rajasthan.gov.in',
    url: 'https://rghs.rajasthan.gov.in',
    icon: 'shield',
    tone: 'rose',
    keywords: [
      'rghs',
      'rghs slab',
      'rghs opd limit',
      'rghs limit form pdf',
      'rghs empanelled hospitals',
      'rghs card limit',
      'आरजीएचएस',
    ],
  },
  {
    id: 'rbse',
    name: { en: 'RBSE Board', hi: 'RBSE बोर्ड' },
    hostDisplay: 'rajeduboard.rajasthan.gov.in',
    url: 'https://rajeduboard.rajasthan.gov.in',
    icon: 'award',
    tone: 'amber',
    keywords: ['rbse', 'board', 'ajmer', 'exam', 'बोर्ड'],
  },
  {
    id: 'rajkaj',
    name: { en: 'RajKaj', hi: 'राजकाज' },
    hostDisplay: 'rajkaj.rajasthan.gov.in',
    url: 'https://rajkaj.rajasthan.gov.in',
    icon: 'briefcase',
    tone: 'indigo',
    keywords: ['rajkaj', 'efile', 'apar', 'राजकाज'],
  },
  {
    id: 'pm-poshan',
    name: { en: 'PM POSHAN / MDM', hi: 'PM पोषण / MDM' },
    hostDisplay: 'pmposhan.education.gov.in',
    url: 'https://pmposhan.education.gov.in',
    icon: 'utensils',
    tone: 'orange',
    keywords: ['mdm', 'pm poshan', 'mid day meal', 'पोषाहार', 'मिड डे मील'],
  },
];

export type UnifiedToolKind = 'workspace' | 'suite' | 'calculator';

export type ToolCategoryId =
  | Exclude<SubdomainId, 'main'>
  | 'formats-hub'
  | 'calculators-hub'
  | 'data-hub';

export interface UnifiedToolItem {
  key: string;
  kind: UnifiedToolKind;
  targetId: string;
  href: string;
  title: BilingualText;
  shortTitle: BilingualText;
  icon: TileIconKey;
  tone: TileTone;
  /** Strictly ONE unique owning category across the entire site (zero cross-category duplicates) */
  primaryCategory: ToolCategoryId;
  /** Only populated when primaryCategory is a SubdomainId; empty for formats-hub, calculators-hub, data-hub */
  desks: SubdomainId[];
  isFormat?: boolean;
  isCalculator?: boolean;
  isTrending?: boolean;
  keywords: string[];
}

function makeDesks(category: ToolCategoryId): SubdomainId[] {
  if (category === 'formats-hub' || category === 'calculators-hub' || category === 'data-hub') {
    return [];
  }
  return [category];
}

const CORE_WORKSPACES: UnifiedToolItem[] = [
  // --- SCHOOL SETTING (Standalone) ---
  {
    key: 'ws:data-hub',
    kind: 'workspace',
    targetId: 'data-hub',
    href: getWorkspaceHref('data-hub'),
    title: { en: 'School Settings & Staff/Student Data', hi: 'विद्यालय सेटिंग एवं स्टाफ/छात्र डेटा' },
    shortTitle: { en: 'School Setting', hi: 'विद्यालय सेटिंग' },
    icon: 'database',
    tone: 'teal',
    primaryCategory: 'data-hub',
    desks: makeDesks('data-hub'),
    keywords: ['school setting', 'employee', 'student', 'excel', 'csv', 'विद्यालय सेटिंग', 'डेटाबेस'],
  },

  // --- PEEO / PRINCIPAL (Unique Administrative & Scheduling Tools) ---
  {
    key: 'ws:timetable',
    kind: 'workspace',
    targetId: 'timetable',
    href: getWorkspaceHref('timetable'),
    title: { en: 'School Timetable Maker (4-Step)', hi: 'विद्यालय समय-सारणी मेकर (4-चरण)' },
    shortTitle: { en: 'Timetable', hi: 'समय-सारणी' },
    icon: 'table',
    tone: 'sky',
    primaryCategory: 'peeo',
    desks: makeDesks('peeo'),
    isTrending: true,
    keywords: ['timetable', 'period', 'schedule', 'substitution', 'xlsx', 'समय-सारणी', 'कालांश'],
  },
  {
    key: 'ws:increment',
    kind: 'workspace',
    targetId: 'increment',
    href: getWorkspaceHref('increment'),
    title: { en: 'PEEO Batch Annual Increment Order (1 July)', hi: 'पीईईओ सामूहिक वेतन वृद्धि आदेश (1 जुलाई)' },
    shortTitle: { en: 'Increment Order', hi: 'वेतन वृद्धि आदेश' },
    icon: 'trending-up',
    tone: 'emerald',
    primaryCategory: 'peeo',
    desks: makeDesks('peeo'),
    isTrending: true,
    keywords: ['increment', 'july', 'peeo', 'order', 'batch', 'वेतन वृद्धि', 'इंक्रीमेंट'],
  },
  {
    key: 'ws:class-teacher-order',
    kind: 'workspace',
    targetId: 'class-teacher-order',
    href: getWorkspaceHref('class-teacher-order'),
    title: { en: 'Class Teacher Allotment Order', hi: 'कक्षाध्यापक नियुक्ति आदेश' },
    shortTitle: { en: 'Class Teacher', hi: 'कक्षाध्यापक आदेश' },
    icon: 'users',
    tone: 'indigo',
    primaryCategory: 'peeo',
    desks: makeDesks('peeo'),
    keywords: ['class teacher', 'order', 'peeo', 'कक्षाध्यापक'],
  },
  {
    key: 'ws:school-verification',
    kind: 'workspace',
    targetId: 'school-verification',
    href: getWorkspaceHref('school-verification'),
    title: { en: 'School Data Verification Order', hi: 'विद्यालय डेटा सत्यापन आदेश' },
    shortTitle: { en: 'Data Verify', hi: 'डेटा सत्यापन' },
    icon: 'shield',
    tone: 'amber',
    primaryCategory: 'peeo',
    desks: makeDesks('peeo'),
    keywords: ['verification', 'peeo', 'school data', 'सत्यापन'],
  },

  // --- OFFICE / DDO (Unique Budget, Treasury & DA Circular Tools) ---
  {
    key: 'ws:ddo-budget-tracker',
    kind: 'workspace',
    targetId: 'ddo-budget-tracker',
    href: getWorkspaceHref('ddo-budget-tracker'),
    title: { en: 'DDO Budget & Grant Tracker (2202/SNA)', hi: 'डीडीओ बजट एवं व्यय ट्रैकर (2202/SNA)' },
    shortTitle: { en: 'DDO Budget', hi: 'डीडीओ बजट' },
    icon: 'wallet',
    tone: 'emerald',
    primaryCategory: 'office',
    desks: makeDesks('office'),
    isTrending: true,
    keywords: ['ddo', 'budget', 'allotment', '2202', 'sna', 'expenditure', 'बजट', 'आवंटन'],
  },
  {
    key: 'ws:da-orders-ifms',
    kind: 'workspace',
    targetId: 'da-orders-ifms',
    href: getWorkspaceHref('da-orders-ifms'),
    title: { en: 'DA Orders Archive & IFMS 3.0 Slip Guide', hi: 'DA आदेश संग्रह व IFMS 3.0 पे-स्लिप गाइड' },
    shortTitle: { en: 'DA & IFMS Slip', hi: 'DA आदेश व स्लिप' },
    icon: 'landmark',
    tone: 'indigo',
    primaryCategory: 'office',
    desks: makeDesks('office'),
    keywords: ['da', 'ifms', 'salary slip', 'paymanager', 'fd order', 'महंगाई भत्ता'],
  },

  // --- TEACHER (Unique Classroom & Service Kit Tools) ---
  {
    key: 'ws:lesson-plan',
    kind: 'workspace',
    targetId: 'lesson-plan',
    href: getWorkspaceHref('lesson-plan'),
    title: { en: '5E Daily Lesson Plan Maker', hi: '5E दैनिक पाठ योजना मेकर' },
    shortTitle: { en: 'Lesson Plan', hi: 'पाठ योजना' },
    icon: 'book',
    tone: 'emerald',
    primaryCategory: 'teacher',
    desks: makeDesks('teacher'),
    keywords: ['lesson plan', '5e', 'diary', 'पाठ योजना'],
  },
  {
    key: 'ws:fixation-form',
    kind: 'workspace',
    targetId: 'fixation-form',
    href: getWorkspaceHref('fixation-form'),
    title: { en: 'Pay Fixation Proforma Maker (DPC/ACP)', hi: 'वेतन स्थिरीकरण प्रपत्र मेकर (DPC/ACP)' },
    shortTitle: { en: 'Fixation Form', hi: 'फ़िक्सेशन फॉर्म' },
    icon: 'file-check',
    tone: 'indigo',
    primaryCategory: 'teacher',
    desks: makeDesks('teacher'),
    keywords: ['fixation form', 'probation', 'acp', 'dpc', 'फ़िक्सेशन प्रपत्र'],
  },
  {
    key: 'ws:service-forms-kit',
    kind: 'workspace',
    targetId: 'service-forms-kit',
    href: getWorkspaceHref('service-forms-kit'),
    title: { en: '9-18-27 Selection Grade Hindi Proforma & Option Checker', hi: '9-18-27 चयनित वेतनमान हिंदी प्रपत्र व विकल्प जाँच' },
    shortTitle: { en: '9-18-27 Kit', hi: '9-18-27 किट' },
    icon: 'file-check',
    tone: 'amber',
    primaryCategory: 'teacher',
    desks: makeDesks('teacher'),
    keywords: ['macp', '9 18 27', 'selection grade', 'option loss', 'चयनित वेतनमान'],
  },

  // --- EXAM (Unique Exam Seating & Invigilator Duty Tools) ---
  {
    key: 'ws:exam-board-seating',
    kind: 'workspace',
    targetId: 'exam-board-seating',
    href: getWorkspaceHref('exam-board-seating'),
    title: { en: 'Board Exam Zig-Zag Seating Plan', hi: 'बोर्ड परीक्षा ज़िग-ज़ैग बैठक व्यवस्था' },
    shortTitle: { en: 'Board Seating', hi: 'बोर्ड बैठक' },
    icon: 'table',
    tone: 'rose',
    primaryCategory: 'exam',
    desks: makeDesks('exam'),
    keywords: ['board', 'seating', 'rbse', 'exam', 'zig-zag', 'बोर्ड बैठक'],
  },
  {
    key: 'ws:exam-local-seating',
    kind: 'workspace',
    targetId: 'exam-local-seating',
    href: getWorkspaceHref('exam-local-seating'),
    title: { en: 'Local Exam Shared-Bench Seating Plan', hi: 'स्थानीय परीक्षा संयुक्त बेंच बैठक व्यवस्था' },
    shortTitle: { en: 'Local Seating', hi: 'स्थानीय बैठक' },
    icon: 'users',
    tone: 'sky',
    primaryCategory: 'exam',
    desks: makeDesks('exam'),
    keywords: ['local exam', 'seating', 'bench', 'स्थानीय परीक्षा'],
  },
  {
    key: 'ws:exam-duty-roster',
    kind: 'workspace',
    targetId: 'exam-duty-roster',
    href: getWorkspaceHref('exam-duty-roster'),
    title: { en: 'Exam Invigilator Duty Roster Maker (XLSX)', hi: 'परीक्षा वीक्षक ड्यूटी रोस्टर मेकर (XLSX)' },
    shortTitle: { en: 'Duty Roster', hi: 'ड्यूटी रोस्टर' },
    icon: 'file-check',
    tone: 'emerald',
    primaryCategory: 'exam',
    desks: makeDesks('exam'),
    keywords: ['duty roster', 'invigilator', 'xlsx', 'ड्यूटी रोस्टर'],
  },

  // --- SHIVIRA (Unique Academic Calendar & Holiday Tools) ---
  {
    key: 'ws:shivira-holidays',
    kind: 'workspace',
    targetId: 'shivira-holidays',
    href: getWorkspaceHref('shivira-holidays'),
    title: { en: 'Shivira Annual Holidays + Sundays PDF', hi: 'शिविरा वार्षिक अवकाश सूची (रविवार सहित)' },
    shortTitle: { en: 'Holidays PDF', hi: 'वार्षिक अवकाश' },
    icon: 'calendar',
    tone: 'sky',
    primaryCategory: 'shivira',
    desks: makeDesks('shivira'),
    keywords: ['shivira', 'holidays', 'sundays', 'अवकाश', 'शिविरा'],
  },
  {
    key: 'ws:shivira-activities',
    kind: 'workspace',
    targetId: 'shivira-activities',
    href: getWorkspaceHref('shivira-activities'),
    title: { en: 'Shivira Monthly Activities & No-Bag-Day', hi: 'शिविरा मासिक गतिविधियाँ व नो-बैग-डे' },
    shortTitle: { en: 'No-Bag-Day', hi: 'मासिक गतिविधियाँ' },
    icon: 'sparkles',
    tone: 'amber',
    primaryCategory: 'shivira',
    desks: makeDesks('shivira'),
    keywords: ['shivira', 'no bag day', 'activities', 'नो-बैग-डे'],
  },

  // --- INCHARGE (Unique School Scheme & Charge Tools) ---
  {
    key: 'ws:work-incharge',
    kind: 'workspace',
    targetId: 'work-incharge',
    href: getWorkspaceHref('work-incharge'),
    title: { en: 'Work Incharge Maker (Shivira Charge Master)', hi: 'कार्य प्रभारी मेकर (शिविरा प्रभार मास्टर)' },
    shortTitle: { en: 'Work Incharge', hi: 'कार्य प्रभारी' },
    icon: 'briefcase',
    tone: 'teal',
    primaryCategory: 'incharge',
    desks: makeDesks('incharge'),
    isTrending: true,
    keywords: ['work incharge', 'charge', 'shivira', 'कार्य प्रभारी', 'कार्य विभाजन'],
  },
  {
    key: 'ws:incharge-lado',
    kind: 'workspace',
    targetId: 'incharge-lado',
    href: getWorkspaceHref('incharge-lado'),
    title: { en: 'Lado Protsahan & Scholarship Helper', hi: 'लाडो प्रोत्साहन व छात्रवृत्ति सहायक' },
    shortTitle: { en: 'Lado / Scholar', hi: 'लाडो छात्रवृत्ति' },
    icon: 'award',
    tone: 'rose',
    primaryCategory: 'incharge',
    desks: makeDesks('incharge'),
    keywords: ['lado', 'scholarship', 'girls', 'लाडो', 'छात्रवृत्ति'],
  },
  {
    key: 'ws:incharge-ftb',
    kind: 'workspace',
    targetId: 'incharge-ftb',
    href: getWorkspaceHref('incharge-ftb'),
    title: { en: 'FTB / Library Demand Register', hi: 'निःशुल्क पाठ्यपुस्तक (FTB) व पुस्तकालय रजिस्टर' },
    shortTitle: { en: 'FTB / Library', hi: 'FTB / पुस्तकालय' },
    icon: 'book',
    tone: 'amber',
    primaryCategory: 'incharge',
    desks: makeDesks('incharge'),
    keywords: ['ftb', 'textbook', 'library', 'पाठ्यपुस्तक'],
  },
  {
    key: 'ws:incharge-udise',
    kind: 'workspace',
    targetId: 'incharge-udise',
    href: getWorkspaceHref('incharge-udise'),
    title: { en: 'UDISE+ PEN & Transport Distance Audit', hi: 'UDISE+ PEN व ट्रांसपोर्ट दूरी पात्रता जाँच' },
    shortTitle: { en: 'UDISE+ / PEN', hi: 'UDISE+ जांच' },
    icon: 'bus',
    tone: 'teal',
    primaryCategory: 'incharge',
    desks: makeDesks('incharge'),
    keywords: ['udise', 'pen', 'apaar', 'transport', 'यू-डाइस'],
  },

  // --- MDM (Unique MDM Cook & Register Hub) ---
  {
    key: 'ws:mdm-shaladarpan-hub',
    kind: 'workspace',
    targetId: 'mdm-shaladarpan-hub',
    href: getWorkspaceHref('mdm-shaladarpan-hub'),
    title: { en: 'MDM Cook Honorarium & In-Charge Register Hub', hi: 'MDM कुक मानदेय आदेश व प्रभारी रजिस्टर हब' },
    shortTitle: { en: 'MDM Cook Hub', hi: 'MDM कुक मानदेय' },
    icon: 'utensils',
    tone: 'teal',
    primaryCategory: 'mdm',
    desks: makeDesks('mdm'),
    keywords: ['mdm', 'cook', 'honorarium', 'register', 'कुक मानदेय'],
  },

  // --- TOOLS (Unique ShalaDarpan Automation Helpers) ---
  {
    key: 'ws:sd-ict',
    kind: 'workspace',
    targetId: 'sd-ict',
    href: getWorkspaceHref('sd-ict'),
    title: { en: 'ShalaDarpan Smart ICT Lab Auto', hi: 'शालादर्पण स्मार्ट ICT लैब ऑटो' },
    shortTitle: { en: 'Smart ICT', hi: 'स्मार्ट ICT' },
    icon: 'cpu',
    tone: 'indigo',
    primaryCategory: 'tools',
    desks: makeDesks('tools'),
    keywords: ['ict', 'shaladarpan', 'smart class', 'स्मार्ट ict'],
  },
  {
    key: 'ws:sd-attendance',
    kind: 'workspace',
    targetId: 'sd-attendance',
    href: getWorkspaceHref('sd-attendance'),
    title: { en: 'SD Staff Attendance Auto Helper', hi: 'शालादर्पण स्टाफ उपस्थिति ऑटो' },
    shortTitle: { en: 'Staff Attendance', hi: 'स्टाफ उपस्थिति' },
    icon: 'users',
    tone: 'emerald',
    primaryCategory: 'tools',
    desks: makeDesks('tools'),
    keywords: ['attendance', 'shaladarpan', 'staff', 'उपस्थिति'],
  },
  {
    key: 'ws:sd-marks',
    kind: 'workspace',
    targetId: 'sd-marks',
    href: getWorkspaceHref('sd-marks'),
    title: { en: 'SD Exam Marks Auto Update Tool', hi: 'शालादर्पण परीक्षा अंक ऑटो अपडेट' },
    shortTitle: { en: 'Marks Update', hi: 'अंक अपडेट' },
    icon: 'file-spreadsheet',
    tone: 'amber',
    primaryCategory: 'tools',
    desks: makeDesks('tools'),
    keywords: ['marks', 'result', 'shaladarpan', 'अंक'],
  },
  {
    key: 'ws:sd-admission',
    kind: 'workspace',
    targetId: 'sd-admission',
    href: getWorkspaceHref('sd-admission'),
    title: { en: 'SD New Admission Auto Filler', hi: 'शालादर्पण नया प्रवेश ऑटो फ़िलर' },
    shortTitle: { en: 'Admission Auto', hi: 'प्रवेश ऑटो' },
    icon: 'database',
    tone: 'sky',
    primaryCategory: 'tools',
    desks: makeDesks('tools'),
    keywords: ['admission', 'sr register', 'shaladarpan', 'प्रवेश'],
  },

  // --- USEFUL TOOLS (Unique Everyday School Stationery Makers) ---
  {
    key: 'ws:invitation-maker',
    kind: 'workspace',
    targetId: 'invitation-maker',
    href: getWorkspaceHref('invitation-maker'),
    title: { en: 'School Invitation Card Maker', hi: 'विद्यालय निमंत्रण पत्र मेकर' },
    shortTitle: { en: 'Invitation Card', hi: 'निमंत्रण पत्र' },
    icon: 'mail',
    tone: 'rose',
    primaryCategory: 'useful',
    desks: makeDesks('useful'),
    keywords: ['invitation', 'card', 'annual day', 'निमंत्रण'],
  },
  {
    key: 'ws:application-maker',
    kind: 'workspace',
    targetId: 'application-maker',
    href: getWorkspaceHref('application-maker'),
    title: { en: 'Official Application & Letter Maker', hi: 'आधिकारिक प्रार्थना-पत्र मेकर' },
    shortTitle: { en: 'Applications', hi: 'प्रार्थना-पत्र' },
    icon: 'file-check',
    tone: 'emerald',
    primaryCategory: 'useful',
    desks: makeDesks('useful'),
    keywords: ['application', 'cl', 'pl', 'noc', 'joining', 'प्रार्थना-पत्र'],
  },

  // --- CALCULATORS HUB (Dedicated Rich Calculator Workspaces — Exclusive to Calculators) ---
  {
    key: 'ws:eighth-cpc',
    kind: 'workspace',
    targetId: 'eighth-cpc',
    href: getWorkspaceHref('eighth-cpc'),
    title: { en: '8th Pay Commission Salary Calculator', hi: '8वां वेतन आयोग वेतन कैलकुलेटर' },
    shortTitle: { en: '8th Pay Calc', hi: '8वां वेतन' },
    icon: 'sparkles',
    tone: 'orange',
    primaryCategory: 'calculators-hub',
    desks: makeDesks('calculators-hub'),
    isCalculator: true,
    isTrending: true,
    keywords: ['8th cpc', '8th pay', 'fitment', 'salary', 'pension', '8वां वेतन'],
  },
  {
    key: 'ws:fixation',
    kind: 'workspace',
    targetId: 'fixation',
    href: getWorkspaceHref('fixation'),
    title: { en: 'Multi-Month Fixation & Arrear Calculator', hi: 'बहु-मासिक स्थिरीकरण व एरियर कैलकुलेटर' },
    shortTitle: { en: 'Arrear Fixation', hi: 'एरियर शीट' },
    icon: 'file-spreadsheet',
    tone: 'amber',
    primaryCategory: 'calculators-hub',
    desks: makeDesks('calculators-hub'),
    isCalculator: true,
    isTrending: true,
    keywords: ['fixation', 'arrear', 'due drawn', 'multi month', 'acp', 'स्थिरीकरण', 'एरियर'],
  },
  {
    key: 'ws:rte-age-calc',
    kind: 'workspace',
    targetId: 'rte-age-calc',
    href: getWorkspaceHref('rte-age-calc'),
    title: { en: 'Rajasthan RTE 25% Admission Age Calculator', hi: 'राजस्थान RTE 25% प्रवेश आयु कैलकुलेटर' },
    shortTitle: { en: 'RTE Age Calc', hi: 'RTE आयु' },
    icon: 'calendar',
    tone: 'emerald',
    primaryCategory: 'calculators-hub',
    desks: makeDesks('calculators-hub'),
    isCalculator: true,
    isTrending: true,
    keywords: ['rte', 'rte 25%', 'admission age', 'pp3+', 'rajpsp', 'class 1', 'आयु पात्रता'],
  },
  {
    key: 'ws:pension-gratuity',
    kind: 'workspace',
    targetId: 'pension-gratuity',
    href: getWorkspaceHref('pension-gratuity'),
    title: { en: 'OPS Pension, DCRG Gratuity & Commutation Calculator', hi: 'OPS पेंशन, DCRG ग्रेच्युटी व कम्यूटेशन कैलकुलेटर' },
    shortTitle: { en: 'OPS Pension', hi: 'पेंशन/DCRG' },
    icon: 'landmark',
    tone: 'indigo',
    primaryCategory: 'calculators-hub',
    desks: makeDesks('calculators-hub'),
    isCalculator: true,
    isTrending: true,
    keywords: ['pension', 'ops', 'dcrg', 'gratuity', 'commutation', 'pl encashment', 'पेंशन', 'ग्रेच्युटी'],
  },
  {
    key: 'ws:shivira-working-days',
    kind: 'workspace',
    targetId: 'shivira-working-days',
    href: getWorkspaceHref('shivira-working-days'),
    title: { en: 'Shivira Working Days & Teaching Hours Counter', hi: 'शिविरा कार्य दिवस एवं शिक्षण घंटे काउंटर' },
    shortTitle: { en: 'Working Days', hi: 'कार्य दिवस' },
    icon: 'calendar',
    tone: 'amber',
    primaryCategory: 'calculators-hub',
    desks: makeDesks('calculators-hub'),
    isCalculator: true,
    keywords: ['shivira', 'working days', 'teaching hours', 'rte 200', '220 days', 'कार्य दिवस'],
  },
  {
    key: 'ws:promotion-fixation',
    kind: 'workspace',
    targetId: 'promotion-fixation',
    href: getWorkspaceHref('promotion-fixation'),
    title: { en: 'RSR Promotion Pay Fixation Calculator (Rule 24/26)', hi: 'RSR पदोन्नति वेतन स्थिरीकरण कैलकुलेटर' },
    shortTitle: { en: 'Promo Fixation', hi: 'पदोन्नति वेतन' },
    icon: 'trending-up',
    tone: 'teal',
    primaryCategory: 'calculators-hub',
    desks: makeDesks('calculators-hub'),
    isCalculator: true,
    keywords: ['promotion', 'pay fixation', 'rule 24', 'rule 26', 'dni', 'option 2', 'पदोन्नति स्थिरीकरण'],
  },
  {
    key: 'ws:tc-bonafide-maker',
    kind: 'workspace',
    targetId: 'tc-bonafide-maker',
    href: getWorkspaceHref('tc-bonafide-maker'),
    title: { en: 'School TC & Bonafide Certificate PDF Maker', hi: 'विद्यालय TC एवं बोनाफाइड प्रमाण-पत्र मेकर' },
    shortTitle: { en: 'TC & Bonafide', hi: 'TC / बोनाफाइड' },
    icon: 'file-check',
    tone: 'sky',
    primaryCategory: 'formats-hub',
    desks: makeDesks('formats-hub'),
    isFormat: true,
    keywords: ['tc', 'transfer certificate', 'bonafide', 'character certificate', 'apaar', 'pen', 'टीसी'],
  },
  {
    key: 'ws:marksheet-register',
    kind: 'workspace',
    targetId: 'marksheet-register',
    href: getWorkspaceHref('marksheet-register'),
    title: { en: 'CCE / Local Exam Marksheet & Result Register Maker', hi: 'CCE / स्थानीय परीक्षा मार्कशीट व रजिस्टर मेकर' },
    shortTitle: { en: 'Marksheet Maker', hi: 'मार्कशीट मेकर' },
    icon: 'award',
    tone: 'indigo',
    primaryCategory: 'formats-hub',
    desks: makeDesks('formats-hub'),
    isFormat: true,
    keywords: ['marksheet', 'result register', 'cce', 'local exam', 'csv', 'मार्कशीट', 'परीक्षा परिणाम'],
  },
  {
    key: 'ws:hra-rate-checker',
    kind: 'workspace',
    targetId: 'hra-rate-checker',
    href: getWorkspaceHref('hra-rate-checker'),
    title: { en: 'Rajasthan HRA City Rate Checker (10% / 20%)', hi: 'राजस्थान HRA शहर श्रेणी चेकर (10% / 20%)' },
    shortTitle: { en: 'HRA Checker', hi: 'HRA चेकर' },
    icon: 'landmark',
    tone: 'emerald',
    primaryCategory: 'calculators-hub',
    desks: makeDesks('calculators-hub'),
    isCalculator: true,
    keywords: ['hra', 'hra 10%', 'hra 20%', 'y class', 'z class', 'rajasthan city', 'मकान किराया भत्ता'],
  },
  {
    key: 'ws:samagra-uc-maker',
    kind: 'workspace',
    targetId: 'samagra-uc-maker',
    href: getWorkspaceHref('samagra-uc-maker'),
    title: { en: 'Samagra Shiksha CSG & PFMS/SNA UC Maker', hi: 'समग्र शिक्षा CSG व PFMS/SNA UC मेकर' },
    shortTitle: { en: 'Samagra UC', hi: 'समग्र UC' },
    icon: 'file-spreadsheet',
    tone: 'teal',
    primaryCategory: 'formats-hub',
    desks: makeDesks('formats-hub'),
    isFormat: true,
    keywords: ['samagra shiksha', 'composite grant', 'csg', 'pfms', 'sna', 'uc', 'gfr 12a', 'उपयोगिता प्रमाण पत्र'],
  },
  {
    key: 'ws:id-card-maker',
    kind: 'workspace',
    targetId: 'id-card-maker',
    href: getWorkspaceHref('id-card-maker'),
    title: { en: 'Rajasthan Govt Employee ID Card Maker', hi: 'राजस्थान सरकार कर्मचारी पहचान पत्र (ID Card) मेकर' },
    shortTitle: { en: 'Employee ID Card', hi: 'ID कार्ड मेकर' },
    icon: 'award',
    tone: 'indigo',
    primaryCategory: 'formats-hub',
    desks: makeDesks('formats-hub'),
    isFormat: true,
    keywords: [
      'id card',
      'employee id card',
      'rajasthan government id card',
      'identity card maker',
      'staff id card',
      'teacher id card',
      'पहचान पत्र',
      'आईडी कार्ड',
      'कर्मचारी पहचान पत्र',
    ],
  },
];

// All 19 Separate Official Rajasthan Government PDF Form Tools — EXCLUSIVE to Formats Hub
const OFFICIAL_FORM_UNIFIED: UnifiedToolItem[] = OFFICIAL_FORM_CATALOG.map((entry) => ({
  key: `ws:${entry.id}`,
  kind: 'workspace',
  targetId: entry.id,
  href: getWorkspaceHref(entry.id),
  title: entry.title,
  shortTitle: entry.shortTitle,
  icon: entry.icon,
  tone: entry.tone,
  primaryCategory: 'formats-hub',
  desks: [],
  isFormat: true,
  isCalculator: false,
  isTrending: entry.id === 'form-macp-option' || entry.id === 'form-transport-voucher',
  keywords: [entry.statutoryRef, entry.referencePdfLabel, ...entry.keywords],
}));

// All 4 Built-In Calculators — EXCLUSIVE to Calculators Hub
const CALCULATOR_UNIFIED: UnifiedToolItem[] = CALCULATORS.map((calc) => ({
  key: `calc:${calc.id}`,
  kind: 'calculator',
  targetId: calc.id as CalculatorId,
  href: getCalculatorHref(calc.id),
  title: calc.name,
  shortTitle: calc.shortName,
  icon: calc.icon,
  tone: calc.tone,
  primaryCategory: 'calculators-hub',
  desks: [],
  isCalculator: true,
  isFormat: false,
  isTrending: calc.id === 'mdm' || calc.id === 'salary',
  keywords: calc.keywords,
}));

function inferSuiteIconAndTone(sectionId: string, format: string): { icon: TileIconKey; tone: TileTone } {
  if (sectionId === 'arrear') return { icon: 'trending-up', tone: 'amber' };
  if (sectionId === 'fixation') return { icon: 'calculator', tone: 'indigo' };
  if (sectionId === 'audit' || sectionId === 'deductions') return { icon: 'shield', tone: 'indigo' };
  if (sectionId === 'school') return { icon: 'school', tone: 'emerald' };
  if (sectionId === 'shivira') return { icon: 'calendar', tone: 'amber' };
  if (sectionId === 'orders' || sectionId === 'documents') return { icon: 'file-spreadsheet', tone: 'sky' };
  if (sectionId === 'blogs') return { icon: 'book', tone: 'teal' };
  if (sectionId === 'other') return { icon: 'cpu', tone: 'rose' };
  if (format === 'XLSX') return { icon: 'file-spreadsheet', tone: 'emerald' };
  if (format === 'DOCX' || format === 'ORDER') return { icon: 'file-check', tone: 'indigo' };
  return { icon: 'calculator', tone: 'teal' };
}

/**
 * Strictly disjoint primary category assignment for every unique Suite Tool:
 * - sectionId === 'documents' -> 'formats-hub' (XLSX / PDF / DOCX office packs)
 * - format === 'CALC' -> 'calculators-hub' (DA Arrear, Master DA, GA-55 Tax, Probation Calc, MACP Calc, RSR Leave Calc)
 * - All remaining unique tools -> their single owning SubdomainId (peeo, office, teacher, exam, shivira, tools, blogs)
 */
function resolveSuitePrimaryCategory(tool: (typeof SUITE_TOOLS)[number]): ToolCategoryId {
  if (tool.sectionId === 'documents' || tool.format === 'ORDER') return 'formats-hub';
  if (tool.format === 'CALC' || tool.format === 'AUDIT') return 'calculators-hub';
  return getSuiteToolSubdomain(tool);
}

// All Indexable Unique Employee & School Suite Tools (excludes off-topic noindex legacy slugs)
const EXCLUDED_OFF_TOPIC_SLUGS = new Set([
  'pm-fasal-bima-yojana-pmfby-portal-guidelines',
  'ras-test-series-syllabus-portal',
  'rajasthan-latest-govt-jobs-vacancies-portal',
]);
const SUITE_UNIFIED: UnifiedToolItem[] = SUITE_TOOLS.filter(
  (tool) => !EXCLUDED_OFF_TOPIC_SLUGS.has(tool.slug)
).map((tool) => {
  const primaryCategory = resolveSuitePrimaryCategory(tool);
  const { icon, tone } = inferSuiteIconAndTone(tool.sectionId, tool.format);
  const shortEn = tool.title.en.length > 26 ? `${tool.title.en.slice(0, 24).trim()}…` : tool.title.en;
  const shortHi = tool.title.hi.length > 26 ? `${tool.title.hi.slice(0, 24).trim()}…` : tool.title.hi;

  return {
    key: `suite:${tool.slug}`,
    kind: 'suite',
    targetId: tool.slug,
    href: getSuiteToolHref(tool.slug),
    title: tool.title,
    shortTitle: { en: shortEn, hi: shortHi },
    icon,
    tone,
    primaryCategory,
    desks: makeDesks(primaryCategory),
    isFormat: primaryCategory === 'formats-hub',
    isCalculator: primaryCategory === 'calculators-hub',
    isTrending: tool.slug === 'da-arrear-calculator-60-to-63' || tool.slug === 'salary-audit-ga-55',
    keywords: [tool.format, tool.slug, ...tool.keywords],
  };
});

export const ALL_UNIFIED_TOOLS: UnifiedToolItem[] = [
  ...CORE_WORKSPACES,
  ...OFFICIAL_FORM_UNIFIED,
  ...CALCULATOR_UNIFIED,
  ...SUITE_UNIFIED,
].map((tool) => {
  const extra = getExtraKeywordsForToolPath(tool.href);
  if (extra.length === 0) return tool;
  return {
    ...tool,
    keywords: Array.from(new Set([...tool.keywords, ...extra])),
  };
});

const TOOL_MAP = new Map<string, UnifiedToolItem>(ALL_UNIFIED_TOOLS.map((t) => [t.key, t]));

export function getToolByKey(key: string): UnifiedToolItem | undefined {
  return TOOL_MAP.get(key);
}

export const TRENDING_TOOLS: UnifiedToolItem[] = [
  'suite:da-arrear-calculator-60-to-63',
  'suite:ga-55-income-tax-calculator-old-vs-new-regime',
  'suite:form-10e-income-tax-relief-section-89-1',
  'ws:rte-age-calc',
  'ws:pension-gratuity',
  'ws:eighth-cpc',
  'ws:ddo-budget-tracker',
  'ws:timetable',
  'ws:increment',
  'ws:work-incharge',
  'suite:salary-audit-ga-55',
  'calc:mdm',
]
  .map((k) => TOOL_MAP.get(k))
  .filter((x): x is UnifiedToolItem => Boolean(x));

export const DEFAULT_POPULAR_TOOL_KEYS: string[] = [
  'suite:da-arrear-calculator-60-to-63',
  'ws:timetable',
  'ws:increment',
  'ws:ddo-budget-tracker',
  'ws:eighth-cpc',
  'calc:mdm',
];

/** Returns strictly ONLY the unique tools owned by this desk (zero cross-category overlap) */
export function getToolsForDesk(deskId: SubdomainId): UnifiedToolItem[] {
  if (deskId === 'main') return ALL_UNIFIED_TOOLS;
  return ALL_UNIFIED_TOOLS.filter((t) => t.primaryCategory === deskId);
}

/** Returns strictly ONLY the unique official formats & templates owned by Formats Hub */
export function getFormatTools(): UnifiedToolItem[] {
  return ALL_UNIFIED_TOOLS.filter((t) => t.primaryCategory === 'formats-hub');
}

/** Returns strictly ONLY the unique calculators owned by Calculators Hub */
export function getCalculatorTools(): UnifiedToolItem[] {
  return ALL_UNIFIED_TOOLS.filter((t) => t.primaryCategory === 'calculators-hub');
}

const NEIGHBOR_DESKS: Record<SubdomainId, ToolCategoryId[]> = {
  main: ['peeo', 'office', 'teacher', 'incharge', 'shivira', 'tools', 'formats-hub', 'calculators-hub'],
  peeo: ['office', 'teacher', 'incharge', 'exam', 'formats-hub', 'calculators-hub'],
  office: ['peeo', 'teacher', 'formats-hub', 'calculators-hub', 'incharge', 'tools'],
  teacher: ['calculators-hub', 'formats-hub', 'peeo', 'office', 'shivira', 'exam'],
  exam: ['peeo', 'calculators-hub', 'teacher', 'shivira', 'incharge', 'tools'],
  shivira: ['peeo', 'incharge', 'teacher', 'exam', 'formats-hub', 'calculators-hub'],
  tools: ['peeo', 'office', 'incharge', 'useful', 'formats-hub', 'calculators-hub'],
  useful: ['tools', 'teacher', 'peeo', 'office', 'formats-hub', 'calculators-hub'],
  incharge: ['peeo', 'mdm', 'shivira', 'office', 'formats-hub', 'calculators-hub'],
  mdm: ['incharge', 'calculators-hub', 'peeo', 'office', 'formats-hub', 'shivira'],
  blogs: ['teacher', 'peeo', 'office', 'calculators-hub', 'formats-hub', 'shivira'],
  videos: ['tools', 'office', 'peeo', 'teacher', 'calculators-hub', 'formats-hub'],
};

function getToolsForCategory(cat: ToolCategoryId): UnifiedToolItem[] {
  return ALL_UNIFIED_TOOLS.filter((t) => t.primaryCategory === cat);
}

export function getRelatedToolsFromOtherDesks(
  currentDeskId: SubdomainId,
  limit = 8
): UnifiedToolItem[] {
  const ownKeys = new Set(getToolsForDesk(currentDeskId).map((t) => t.key));
  const neighbors = NEIGHBOR_DESKS[currentDeskId] ?? NEIGHBOR_DESKS.main;
  const picks: UnifiedToolItem[] = [];
  const seen = new Set<string>();

  for (const cat of neighbors) {
    const catTools = getToolsForCategory(cat);
    for (const tool of catTools) {
      if (ownKeys.has(tool.key) || seen.has(tool.key)) continue;
      seen.add(tool.key);
      picks.push(tool);
      if (picks.length >= limit) return picks;
      break;
    }
  }
  for (const tool of [...TRENDING_TOOLS, ...CORE_WORKSPACES]) {
    if (ownKeys.has(tool.key) || seen.has(tool.key)) continue;
    seen.add(tool.key);
    picks.push(tool);
    if (picks.length >= limit) break;
  }
  return picks;
}

export function getSuggestedTools(excludeKeys: string[], limit = 6): UnifiedToolItem[] {
  const excluded = new Set(excludeKeys);
  const pool = [
    ...TRENDING_TOOLS,
    ...OFFICIAL_FORM_UNIFIED.slice(0, 6),
    ...CORE_WORKSPACES,
    ...CALCULATOR_UNIFIED,
  ];
  const result: UnifiedToolItem[] = [];
  const seen = new Set<string>();
  for (const item of pool) {
    if (excluded.has(item.key) || seen.has(item.key)) continue;
    seen.add(item.key);
    result.push(item);
    if (result.length >= limit) break;
  }
  return result;
}
