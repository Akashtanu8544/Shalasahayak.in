import { getSuiteToolSubdomain, SUITE_TOOLS } from './employeeSuiteCatalog';
import { CALCULATORS } from './portalsAndTools';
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
    keywords: ['shaladarpan', 'school', 'login', 'शाला दर्पण'],
  },
  {
    id: 'staff-window',
    name: { en: 'Staff Window', hi: 'स्टाफ विंडो' },
    hostDisplay: 'rajshaladarpan.rajasthan.gov.in',
    url: 'https://rajshaladarpan.rajasthan.gov.in/SD2/Home/Staff/StaffLogin.aspx',
    icon: 'users',
    tone: 'teal',
    primary: true,
    keywords: ['staff window', 'staff login', 'leave', 'apar', 'स्टाफ विंडो'],
  },
  {
    id: 'ifms3',
    name: { en: 'IFMS 3.0', hi: 'IFMS 3.0' },
    hostDisplay: 'ifms.rajasthan.gov.in',
    url: 'https://ifms.rajasthan.gov.in',
    icon: 'landmark',
    tone: 'emerald',
    primary: true,
    keywords: ['ifms', 'ifms 3.0', 'ddo', 'budget', 'salary', 'वेतन'],
  },
  {
    id: 'paymanager',
    name: { en: 'PayManager', hi: 'पे-मैनेजर' },
    hostDisplay: 'paymanager.rajasthan.gov.in',
    url: 'https://paymanager.rajasthan.gov.in',
    icon: 'wallet',
    tone: 'amber',
    primary: true,
    keywords: ['paymanager', 'ga55', 'payslip', 'पे-मैनेजर'],
  },
  {
    id: 'sso-sipf',
    name: { en: 'SSO / SIPF', hi: 'SSO / SIPF' },
    hostDisplay: 'sso.rajasthan.gov.in',
    url: 'https://sso.rajasthan.gov.in',
    icon: 'shield',
    tone: 'indigo',
    primary: true,
    keywords: ['sso', 'sipf', 'gpf', 'si', 'एसएसओ', 'जीपीएफ'],
  },
  {
    id: 'udise-plus',
    name: { en: 'UDISE+', hi: 'UDISE+' },
    hostDisplay: 'udiseplus.gov.in',
    url: 'https://udiseplus.gov.in',
    icon: 'database',
    tone: 'orange',
    primary: true,
    keywords: ['udise', 'udise+', 'apaar', 'pen', 'यू-डाइस'],
  },
  {
    id: 'rghs',
    name: { en: 'RGHS Portal', hi: 'RGHS पोर्टल' },
    hostDisplay: 'rghs.rajasthan.gov.in',
    url: 'https://rghs.rajasthan.gov.in',
    icon: 'shield',
    tone: 'rose',
    keywords: ['rghs', 'medical', 'health', 'आरजीएचएस'],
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
    id: 'education-dept',
    name: { en: 'Edu Dept Raj', hi: 'शिक्षा विभाग' },
    hostDisplay: 'education.rajasthan.gov.in',
    url: 'https://education.rajasthan.gov.in',
    icon: 'school',
    tone: 'emerald',
    keywords: ['education', 'bikaner', 'circular', 'order', 'शिक्षा विभाग'],
  },
  {
    id: 'pm-poshan',
    name: { en: 'MDM / Poshan', hi: 'MDM / पोषण' },
    hostDisplay: 'mdm.rajasthan.gov.in',
    url: 'https://rajshaladarpan.rajasthan.gov.in',
    icon: 'utensils',
    tone: 'teal',
    keywords: ['mdm', 'pm poshan', 'mid day meal', 'पोषाहार'],
  },
  {
    id: 'shala-siddhi',
    name: { en: 'Shala Siddhi', hi: 'शाला सिद्धि' },
    hostDisplay: 'shaalasiddhi.niepa.ac.in',
    url: 'https://shaalasiddhi.niepa.ac.in',
    icon: 'bar-chart',
    tone: 'sky',
    keywords: ['shala siddhi', 'niepa', 'evaluation', 'शाला सिद्धि'],
  },
];

export type UnifiedToolKind = 'workspace' | 'suite' | 'calculator';

export interface UnifiedToolItem {
  key: string;
  kind: UnifiedToolKind;
  targetId: string;
  href: string;
  title: BilingualText;
  shortTitle: BilingualText;
  icon: TileIconKey;
  tone: TileTone;
  desks: SubdomainId[];
  isFormat?: boolean;
  isCalculator?: boolean;
  isTrending?: boolean;
  keywords: string[];
}

const CORE_WORKSPACES: UnifiedToolItem[] = [
  {
    key: 'ws:ddo-budget-tracker',
    kind: 'workspace',
    targetId: 'ddo-budget-tracker',
    href: getWorkspaceHref('ddo-budget-tracker'),
    title: { en: 'DDO Budget & Grant Tracker', hi: 'डीडीओ बजट एवं व्यय ट्रैकर' },
    shortTitle: { en: 'DDO Budget', hi: 'डीडीओ बजट' },
    icon: 'wallet',
    tone: 'emerald',
    desks: ['office', 'peeo'],
    isCalculator: true,
    isTrending: true,
    keywords: ['ddo', 'budget', 'allotment', '2202', 'sna', 'expenditure', 'बजट', 'आवंटन'],
  },
  {
    key: 'ws:timetable',
    kind: 'workspace',
    targetId: 'timetable',
    href: getWorkspaceHref('timetable'),
    title: { en: 'School Timetable Maker', hi: 'विद्यालय समय-सारणी मेकर' },
    shortTitle: { en: 'Timetable', hi: 'समय-सारणी' },
    icon: 'table',
    tone: 'sky',
    desks: ['peeo', 'teacher', 'tools'],
    isTrending: true,
    keywords: ['timetable', 'period', 'schedule', 'xlsx', 'समय-सारणी', 'कालांश'],
  },
  {
    key: 'ws:increment',
    kind: 'workspace',
    targetId: 'increment',
    href: getWorkspaceHref('increment'),
    title: { en: 'Annual Increment Order (1 July)', hi: 'वार्षिक वेतन वृद्धि आदेश' },
    shortTitle: { en: 'Increment Order', hi: 'वेतन वृद्धि' },
    icon: 'trending-up',
    tone: 'emerald',
    desks: ['peeo', 'office'],
    isFormat: true,
    isTrending: true,
    keywords: ['increment', 'july', 'peeo', 'order', 'वेतन वृद्धि', 'इंक्रीमेंट'],
  },
  {
    key: 'ws:work-incharge',
    kind: 'workspace',
    targetId: 'work-incharge',
    href: getWorkspaceHref('work-incharge'),
    title: { en: 'Work Incharge Maker (Shivira)', hi: 'कार्य प्रभारी मेकर (शिविरा)' },
    shortTitle: { en: 'Work Incharge', hi: 'कार्य प्रभारी' },
    icon: 'briefcase',
    tone: 'teal',
    desks: ['peeo', 'incharge', 'shivira'],
    isFormat: true,
    isTrending: true,
    keywords: ['work incharge', 'charge', 'shivira', 'कार्य प्रभारी', 'कार्य विभाजन'],
  },
  {
    key: 'ws:eighth-cpc',
    kind: 'workspace',
    targetId: 'eighth-cpc',
    href: getWorkspaceHref('eighth-cpc'),
    title: { en: '8th Pay Commission Calculator', hi: '8वां वेतन आयोग कैलकुलेटर' },
    shortTitle: { en: '8th Pay Calc', hi: '8वां वेतन' },
    icon: 'sparkles',
    tone: 'orange',
    desks: ['teacher', 'office'],
    isCalculator: true,
    isTrending: true,
    keywords: ['8th cpc', '8th pay', 'fitment', 'salary', '8वां वेतन'],
  },
  {
    key: 'ws:fixation',
    kind: 'workspace',
    targetId: 'fixation',
    href: getWorkspaceHref('fixation'),
    title: { en: 'Fixation & Arrear Calculator', hi: 'स्थिरीकरण व एरियर कैलकुलेटर' },
    shortTitle: { en: 'Arrear Fixation', hi: 'एरियर शीट' },
    icon: 'file-spreadsheet',
    tone: 'amber',
    desks: ['teacher', 'office'],
    isCalculator: true,
    isTrending: true,
    keywords: ['fixation', 'arrear', 'due drawn', 'acp', 'स्थिरीकरण', 'एरियर'],
  },
  {
    key: 'ws:da-orders-ifms',
    kind: 'workspace',
    targetId: 'da-orders-ifms',
    href: getWorkspaceHref('da-orders-ifms'),
    title: { en: 'DA Orders (60→63%) & IFMS Slip', hi: 'DA आदेश (60→63%) व IFMS स्लिप' },
    shortTitle: { en: 'DA & IFMS Slip', hi: 'DA व IFMS' },
    icon: 'landmark',
    tone: 'indigo',
    desks: ['office', 'teacher'],
    isCalculator: true,
    keywords: ['da', 'ifms', 'salary slip', 'paymanager', 'महंगाई भत्ता'],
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
    desks: ['peeo'],
    isFormat: true,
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
    desks: ['peeo'],
    isFormat: true,
    keywords: ['verification', 'peeo', 'school data', 'सत्यापन'],
  },
  {
    key: 'ws:lesson-plan',
    kind: 'workspace',
    targetId: 'lesson-plan',
    href: getWorkspaceHref('lesson-plan'),
    title: { en: '5E Daily Lesson Plan Maker', hi: '5E दैनिक पाठ योजना मेकर' },
    shortTitle: { en: 'Lesson Plan', hi: 'पाठ योजना' },
    icon: 'book',
    tone: 'emerald',
    desks: ['teacher'],
    isFormat: true,
    keywords: ['lesson plan', '5e', 'diary', 'पाठ योजना'],
  },
  {
    key: 'ws:fixation-form',
    kind: 'workspace',
    targetId: 'fixation-form',
    href: getWorkspaceHref('fixation-form'),
    title: { en: 'Pay Fixation Form Maker', hi: 'वेतन स्थिरीकरण प्रपत्र मेकर' },
    shortTitle: { en: 'Fixation Form', hi: 'फ़िक्सेशन फॉर्म' },
    icon: 'file-check',
    tone: 'indigo',
    desks: ['teacher', 'office'],
    isFormat: true,
    keywords: ['fixation form', 'probation', 'acp', 'फ़िक्सेशन प्रपत्र'],
  },
  {
    key: 'ws:service-forms-kit',
    kind: 'workspace',
    targetId: 'service-forms-kit',
    href: getWorkspaceHref('service-forms-kit'),
    title: { en: 'MACP & 9-18-27 Selection Grade Kit', hi: 'MACP व 9-18-27 चयनित वेतनमान किट' },
    shortTitle: { en: '9-18-27 / MACP', hi: '9-18-27 किट' },
    icon: 'file-check',
    tone: 'amber',
    desks: ['teacher', 'peeo'],
    isFormat: true,
    keywords: ['macp', '9 18 27', 'selection grade', 'चयनित वेतनमान'],
  },
  {
    key: 'ws:exam-board-seating',
    kind: 'workspace',
    targetId: 'exam-board-seating',
    href: getWorkspaceHref('exam-board-seating'),
    title: { en: 'Board Exam Zig-Zag Seating', hi: 'बोर्ड परीक्षा बैठक व्यवस्था' },
    shortTitle: { en: 'Board Seating', hi: 'बोर्ड बैठक' },
    icon: 'table',
    tone: 'rose',
    desks: ['peeo', 'exam', 'incharge'],
    keywords: ['board', 'seating', 'rbse', 'exam', 'बोर्ड बैठक'],
  },
  {
    key: 'ws:exam-local-seating',
    kind: 'workspace',
    targetId: 'exam-local-seating',
    href: getWorkspaceHref('exam-local-seating'),
    title: { en: 'Local Exam Seating Plan', hi: 'स्थानीय परीक्षा बैठक व्यवस्था' },
    shortTitle: { en: 'Local Seating', hi: 'स्थानीय बैठक' },
    icon: 'users',
    tone: 'sky',
    desks: ['peeo', 'exam', 'incharge'],
    keywords: ['local exam', 'seating', 'bench', 'स्थानीय परीक्षा'],
  },
  {
    key: 'ws:exam-duty-roster',
    kind: 'workspace',
    targetId: 'exam-duty-roster',
    href: getWorkspaceHref('exam-duty-roster'),
    title: { en: 'Exam Duty Roster Maker (XLSX)', hi: 'परीक्षा वीक्षक ड्यूटी रोस्टर' },
    shortTitle: { en: 'Duty Roster', hi: 'ड्यूटी रोस्टर' },
    icon: 'file-check',
    tone: 'emerald',
    desks: ['peeo', 'exam', 'incharge'],
    isFormat: true,
    keywords: ['duty roster', 'invigilator', 'xlsx', 'ड्यूटी रोस्टर'],
  },
  {
    key: 'ws:shivira-holidays',
    kind: 'workspace',
    targetId: 'shivira-holidays',
    href: getWorkspaceHref('shivira-holidays'),
    title: { en: 'Shivira Annual Holidays + Sundays', hi: 'शिविरा वार्षिक अवकाश सूची' },
    shortTitle: { en: 'Holidays PDF', hi: 'वार्षिक अवकाश' },
    icon: 'calendar',
    tone: 'sky',
    desks: ['shivira', 'peeo', 'teacher'],
    keywords: ['shivira', 'holidays', 'sundays', 'अवकाश', 'शिविरा'],
  },
  {
    key: 'ws:shivira-activities',
    kind: 'workspace',
    targetId: 'shivira-activities',
    href: getWorkspaceHref('shivira-activities'),
    title: { en: 'Shivira Monthly Activities & No-Bag-Day', hi: 'शिविरा मासिक गतिविधियाँ' },
    shortTitle: { en: 'No-Bag-Day', hi: 'मासिक गतिविधियाँ' },
    icon: 'sparkles',
    tone: 'amber',
    desks: ['shivira', 'incharge', 'teacher'],
    keywords: ['shivira', 'no bag day', 'activities', 'नो-बैग-डे'],
  },
  {
    key: 'ws:sd-ict',
    kind: 'workspace',
    targetId: 'sd-ict',
    href: getWorkspaceHref('sd-ict'),
    title: { en: 'ShalaDarpan Smart ICT Auto', hi: 'शालादर्पण स्मार्ट ICT ऑटो' },
    shortTitle: { en: 'Smart ICT', hi: 'स्मार्ट ICT' },
    icon: 'cpu',
    tone: 'indigo',
    desks: ['tools', 'incharge'],
    keywords: ['ict', 'shaladarpan', 'smart class', 'स्मार्ट ict'],
  },
  {
    key: 'ws:sd-attendance',
    kind: 'workspace',
    targetId: 'sd-attendance',
    href: getWorkspaceHref('sd-attendance'),
    title: { en: 'SD Staff Attendance Auto', hi: 'स्टाफ उपस्थिति ऑटो' },
    shortTitle: { en: 'Staff Attendance', hi: 'स्टाफ उपस्थिति' },
    icon: 'users',
    tone: 'emerald',
    desks: ['tools', 'peeo'],
    keywords: ['attendance', 'shaladarpan', 'staff', 'उपस्थिति'],
  },
  {
    key: 'ws:sd-marks',
    kind: 'workspace',
    targetId: 'sd-marks',
    href: getWorkspaceHref('sd-marks'),
    title: { en: 'SD Exam Marks Auto Update', hi: 'शालादर्पण अंक अपडेट टूल' },
    shortTitle: { en: 'Marks Update', hi: 'अंक अपडेट' },
    icon: 'file-spreadsheet',
    tone: 'amber',
    desks: ['tools', 'exam', 'teacher'],
    keywords: ['marks', 'result', 'shaladarpan', 'अंक'],
  },
  {
    key: 'ws:sd-admission',
    kind: 'workspace',
    targetId: 'sd-admission',
    href: getWorkspaceHref('sd-admission'),
    title: { en: 'SD New Admission Auto Filler', hi: 'नया प्रवेश ऑटो फ़िलर' },
    shortTitle: { en: 'Admission Auto', hi: 'प्रवेश ऑटो' },
    icon: 'database',
    tone: 'sky',
    desks: ['tools', 'incharge'],
    keywords: ['admission', 'sr register', 'shaladarpan', 'प्रवेश'],
  },
  {
    key: 'ws:invitation-maker',
    kind: 'workspace',
    targetId: 'invitation-maker',
    href: getWorkspaceHref('invitation-maker'),
    title: { en: 'School Invitation Card Maker', hi: 'विद्यालय निमंत्रण पत्र मेकर' },
    shortTitle: { en: 'Invitation Card', hi: 'निमंत्रण पत्र' },
    icon: 'mail',
    tone: 'rose',
    desks: ['tools', 'useful', 'peeo'],
    isFormat: true,
    keywords: ['invitation', 'card', 'annual day', 'निमंत्रण'],
  },
  {
    key: 'ws:application-maker',
    kind: 'workspace',
    targetId: 'application-maker',
    href: getWorkspaceHref('application-maker'),
    title: { en: 'Official Application Maker', hi: 'आधिकारिक प्रार्थना-पत्र मेकर' },
    shortTitle: { en: 'Applications', hi: 'प्रार्थना-पत्र' },
    icon: 'file-check',
    tone: 'emerald',
    desks: ['tools', 'useful', 'teacher', 'office'],
    isFormat: true,
    keywords: ['application', 'cl', 'pl', 'noc', 'joining', 'प्रार्थना-पत्र'],
  },
  {
    key: 'ws:incharge-lado',
    kind: 'workspace',
    targetId: 'incharge-lado',
    href: getWorkspaceHref('incharge-lado'),
    title: { en: 'Lado / Scholarship Auto Helper', hi: 'लाडो / छात्रवृत्ति सहायक' },
    shortTitle: { en: 'Lado / Scholar', hi: 'लाडो छात्रवृत्ति' },
    icon: 'award',
    tone: 'rose',
    desks: ['incharge'],
    keywords: ['lado', 'scholarship', 'girls', 'लाडो', 'छात्रवृत्ति'],
  },
  {
    key: 'ws:incharge-ftb',
    kind: 'workspace',
    targetId: 'incharge-ftb',
    href: getWorkspaceHref('incharge-ftb'),
    title: { en: 'FTB / Library Demand Register', hi: 'निःशुल्क पाठ्यपुस्तक (FTB) रजिस्टर' },
    shortTitle: { en: 'FTB / Library', hi: 'FTB / पुस्तकालय' },
    icon: 'book',
    tone: 'amber',
    desks: ['incharge'],
    isFormat: true,
    keywords: ['ftb', 'textbook', 'library', 'पाठ्यपुस्तक'],
  },
  {
    key: 'ws:incharge-udise',
    kind: 'workspace',
    targetId: 'incharge-udise',
    href: getWorkspaceHref('incharge-udise'),
    title: { en: 'UDISE+ PEN & Transport Eligibility', hi: 'UDISE+ PEN व ट्रांसपोर्ट पात्रता' },
    shortTitle: { en: 'UDISE+ / PEN', hi: 'UDISE+ जांच' },
    icon: 'bus',
    tone: 'teal',
    desks: ['incharge', 'tools'],
    keywords: ['udise', 'pen', 'apaar', 'transport', 'यू-डाइस'],
  },
  {
    key: 'ws:mdm-shaladarpan-hub',
    kind: 'workspace',
    targetId: 'mdm-shaladarpan-hub',
    href: getWorkspaceHref('mdm-shaladarpan-hub'),
    title: { en: 'MDM Cook Honorarium & Staff Hub', hi: 'MDM कुक मानदेय व प्रभारी हब' },
    shortTitle: { en: 'MDM Cook Hub', hi: 'MDM मानदेय' },
    icon: 'utensils',
    tone: 'teal',
    desks: ['mdm', 'incharge', 'peeo'],
    isFormat: true,
    keywords: ['mdm', 'cook', 'honorarium', 'कुक मानदेय'],
  },
  {
    key: 'ws:data-hub',
    kind: 'workspace',
    targetId: 'data-hub',
    href: getWorkspaceHref('data-hub'),
    title: { en: 'School Settings & Staff/Student Data', hi: 'विद्यालय सेटिंग एवं स्टाफ/छात्र डेटा' },
    shortTitle: { en: 'School Setting', hi: 'विद्यालय सेटिंग' },
    icon: 'database',
    tone: 'teal',
    desks: ['peeo', 'office', 'tools', 'useful'],
    keywords: ['school setting', 'employee', 'student', 'excel', 'csv', 'विद्यालय सेटिंग', 'डेटाबेस'],
  },
];

// All 19 Separate Official Rajasthan Government PDF Form Tools
const OFFICIAL_FORM_UNIFIED: UnifiedToolItem[] = OFFICIAL_FORM_CATALOG.map((entry) => {
  const desks: SubdomainId[] = [entry.parentSubdomain];
  if (entry.id === 'form-hindi-increment' || entry.id === 'form-acp-macp-fixation' || entry.id === 'form-hra-sanction' || entry.id === 'form-leave-sanction') {
    if (!desks.includes('office')) desks.push('office');
  }
  if (entry.id === 'form-pl-retirement' || entry.id === 'form-pl-surrender' || entry.id === 'form-surrender-arrear') {
    if (!desks.includes('peeo')) desks.push('peeo');
  }
  if (entry.id === 'form-sr-5-6-7') {
    if (!desks.includes('peeo')) desks.push('peeo');
    if (!desks.includes('incharge')) desks.push('incharge');
  }
  if (entry.id === 'form-transport-voucher') {
    if (!desks.includes('peeo')) desks.push('peeo');
    if (!desks.includes('office')) desks.push('office');
  }
  return {
    key: `ws:${entry.id}`,
    kind: 'workspace',
    targetId: entry.id,
    href: getWorkspaceHref(entry.id),
    title: entry.title,
    shortTitle: entry.shortTitle,
    icon: entry.icon,
    tone: entry.tone,
    desks,
    isFormat: true,
    isCalculator: entry.id === 'form-surrender-arrear' || entry.id === 'form-acp-macp-fixation' || entry.id === 'form-pl-retirement',
    isTrending: entry.id === 'form-macp-option' || entry.id === 'form-transport-voucher',
    keywords: [entry.statutoryRef, entry.referencePdfLabel, ...entry.keywords],
  };
});

// All 4 Built-In Calculators
const CALCULATOR_UNIFIED: UnifiedToolItem[] = CALCULATORS.map((calc) => ({
  key: `calc:${calc.id}`,
  kind: 'calculator',
  targetId: calc.id as CalculatorId,
  href: getCalculatorHref(calc.id),
  title: calc.name,
  shortTitle: calc.shortName,
  icon: calc.icon,
  tone: calc.tone,
  desks: calc.id === 'mdm' ? ['mdm', 'incharge'] : calc.id === 'exam-grade' ? ['exam', 'teacher'] : ['teacher', 'office'],
  isCalculator: true,
  isTrending: calc.id === 'mdm' || calc.id === 'salary',
  keywords: calc.keywords,
}));

function inferSuiteIconAndTone(sectionId: string, format: string): { icon: TileIconKey; tone: TileTone } {
  if (sectionId === 'arrear' || sectionId === 'increment') return { icon: 'trending-up', tone: 'amber' };
  if (sectionId === 'fixation' || sectionId === 'salary-ref') return { icon: 'calculator', tone: 'indigo' };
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

// All 67 Employee & School Utility Suite Tools
const SUITE_UNIFIED: UnifiedToolItem[] = SUITE_TOOLS.map((tool) => {
  const desk = getSuiteToolSubdomain(tool);
  const { icon, tone } = inferSuiteIconAndTone(tool.sectionId, tool.format);
  const isCalc =
    tool.sectionId === 'arrear' ||
    tool.sectionId === 'fixation' ||
    tool.sectionId === 'deductions' ||
    tool.sectionId === 'audit' ||
    tool.format === 'CALC' ||
    tool.slug.includes('calculator') ||
    tool.slug.includes('tax');
  const isFmt =
    tool.sectionId === 'orders' ||
    tool.sectionId === 'documents' ||
    tool.format === 'ORDER' ||
    tool.format === 'DOCX' ||
    tool.format === 'PDF' ||
    tool.format === 'XLSX';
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
    desks: [desk],
    isFormat: isFmt,
    isCalculator: isCalc,
    isTrending: tool.slug === 'da-arrear-calculator-60-to-63' || tool.slug === 'salary-audit-ga-55',
    keywords: [tool.format, tool.slug, ...tool.keywords],
  };
});

export const ALL_UNIFIED_TOOLS: UnifiedToolItem[] = [
  ...CORE_WORKSPACES,
  ...OFFICIAL_FORM_UNIFIED,
  ...CALCULATOR_UNIFIED,
  ...SUITE_UNIFIED,
];

const TOOL_MAP = new Map<string, UnifiedToolItem>(ALL_UNIFIED_TOOLS.map((t) => [t.key, t]));

export function getToolByKey(key: string): UnifiedToolItem | undefined {
  return TOOL_MAP.get(key);
}

export const TRENDING_TOOLS: UnifiedToolItem[] = [
  'suite:da-arrear-calculator-60-to-63',
  'ws:eighth-cpc',
  'ws:ddo-budget-tracker',
  'ws:timetable',
  'ws:increment',
  'ws:work-incharge',
  'suite:salary-audit-ga-55',
  'ws:form-transport-voucher',
  'calc:mdm',
  'ws:form-macp-option',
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

export function getToolsForDesk(deskId: SubdomainId): UnifiedToolItem[] {
  if (deskId === 'main') return ALL_UNIFIED_TOOLS;
  return ALL_UNIFIED_TOOLS.filter((t) => t.desks.includes(deskId));
}

export function getFormatTools(): UnifiedToolItem[] {
  // Prioritize the 19 official Rajasthan Govt PDF forms first, then core format makers, then suite templates
  const seen = new Set<string>();
  const ordered = [
    ...OFFICIAL_FORM_UNIFIED,
    ...CORE_WORKSPACES.filter((t) => t.isFormat),
    ...SUITE_UNIFIED.filter((t) => t.isFormat),
  ];
  return ordered.filter((t) => {
    if (seen.has(t.key)) return false;
    seen.add(t.key);
    return true;
  });
}

export function getCalculatorTools(): UnifiedToolItem[] {
  const seen = new Set<string>();
  const ordered = [
    ...CALCULATOR_UNIFIED,
    ...CORE_WORKSPACES.filter((t) => t.isCalculator),
    ...SUITE_UNIFIED.filter((t) => t.isCalculator),
    ...OFFICIAL_FORM_UNIFIED.filter((t) => t.isCalculator),
  ];
  return ordered.filter((t) => {
    if (seen.has(t.key)) return false;
    seen.add(t.key);
    return true;
  });
}

const NEIGHBOR_DESKS: Record<SubdomainId, SubdomainId[]> = {
  main: ['peeo', 'office', 'teacher', 'incharge', 'shivira', 'tools'],
  peeo: ['office', 'teacher', 'incharge', 'shivira', 'exam'],
  office: ['peeo', 'teacher', 'incharge', 'tools'],
  teacher: ['office', 'peeo', 'shivira', 'exam', 'mdm'],
  exam: ['peeo', 'teacher', 'shivira', 'incharge'],
  shivira: ['peeo', 'incharge', 'teacher', 'exam'],
  tools: ['peeo', 'office', 'incharge', 'teacher'],
  useful: ['teacher', 'peeo', 'office', 'tools'],
  incharge: ['peeo', 'mdm', 'shivira', 'office'],
  mdm: ['incharge', 'peeo', 'office', 'shivira'],
  blogs: ['teacher', 'peeo', 'office', 'shivira'],
  videos: ['tools', 'office', 'peeo', 'teacher'],
};

export function getRelatedToolsFromOtherDesks(
  currentDeskId: SubdomainId,
  limit = 8
): UnifiedToolItem[] {
  const ownKeys = new Set(getToolsForDesk(currentDeskId).map((t) => t.key));
  const neighbors = NEIGHBOR_DESKS[currentDeskId] ?? NEIGHBOR_DESKS.main;
  const picks: UnifiedToolItem[] = [];
  const seen = new Set<string>();

  for (const desk of neighbors) {
    const deskTools = getToolsForDesk(desk);
    for (const tool of deskTools) {
      if (ownKeys.has(tool.key) || seen.has(tool.key)) continue;
      seen.add(tool.key);
      picks.push(tool);
      if (picks.length >= limit) return picks;
      break;
    }
  }
  // Fill remaining slots from trending/popular tools not in current desk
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
