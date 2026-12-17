import type { BilingualText } from '../types/portal';

export interface PortalLauncherCardItem {
  id: string;
  iconPortalId: string;
  checkTargetId?: PortalStatusTargetId;
  title: BilingualText;
  subtitle: BilingualText;
  badge?: BilingualText;
  url: string;
  hostDisplay: string;
}

export type PortalStatusTargetId =
  | 'sd-main'
  | 'sd-1'
  | 'sd-2'
  | 'sd-3'
  | 'sd-4'
  | 'sd-5'
  | 'staff-window'
  | 'beneficiary-login'
  | 'citizen-window'
  | 'student-samvad'
  | 'sso-sipf'
  | 'ifms3'
  | 'paymanager'
  | 'udise-plus'
  | 'rghs'
  | 'rbse'
  | 'rajkaj'
  | 'rajpsp';

export interface ShalaDarpanServerLink {
  id: PortalStatusTargetId;
  code: string;
  label: BilingualText;
  subtitle: BilingualText;
  url: string;
  hostDisplay: string;
  roleNote: BilingualText;
}

/**
 * All 5 ShalaDarpan Server Mirrors + SD5 probe fallback (zero external tracking, direct .gov.in).
 */
export const SHALADARPAN_SERVER_LINKS: ShalaDarpanServerLink[] = [
  {
    id: 'sd-main',
    code: 'MAIN',
    label: { en: 'Main Portal (Auto Router)', hi: 'मुख्य पोर्टल (ऑटो राउटर)' },
    subtitle: { en: 'Primary Entry & School Login', hi: 'प्राथमिक प्रवेश व स्कूल लॉगिन' },
    url: 'https://rajshaladarpan.rajasthan.gov.in',
    hostDisplay: 'rajshaladarpan.rajasthan.gov.in',
    roleNote: { en: 'Auto-routes to active server', hi: 'सक्रिय सर्वर पर स्वतः भेजता है' },
  },
  {
    id: 'sd-1',
    code: 'SD1',
    label: { en: 'ShalaDarpan Server 1 (SD1)', hi: 'शाला दर्पण सर्वर 1 (SD1)' },
    subtitle: { en: 'School, Admission & Legacy Mirror', hi: 'स्कूल, प्रवेश व SD1 मिरर' },
    url: 'https://rajshaladarpan.rajasthan.gov.in/SD1/Home/Public2/Default.aspx',
    hostDisplay: 'rajshaladarpan.rajasthan.gov.in/SD1',
    roleNote: { en: 'Fast during result/entry load', hi: 'भीड़ के समय वैकल्पिक सर्वर' },
  },
  {
    id: 'sd-2',
    code: 'SD2',
    label: { en: 'ShalaDarpan Server 2 (SD2)', hi: 'शाला दर्पण सर्वर 2 (SD2)' },
    subtitle: { en: 'Staff, BSP & School Portal Mirror', hi: 'स्टाफ व BSP मिरर 2' },
    url: 'https://rajshaladarpan.rajasthan.gov.in/SD2/Home/Public2/Default.aspx',
    hostDisplay: 'rajshaladarpan.rajasthan.gov.in/SD2',
    roleNote: { en: 'Popular Staff & BSP route', hi: 'स्टाफ व छात्रवृत्ति हेतु उपयोगी' },
  },
  {
    id: 'sd-3',
    code: 'SD3',
    label: { en: 'ShalaDarpan Server 3 (SD3)', hi: 'शाला दर्पण सर्वर 3 (SD3)' },
    subtitle: { en: 'Load-Balanced Portal Mirror', hi: 'लोड-बैलेंस्ड सर्वर 3' },
    url: 'https://rajshaladarpan.rajasthan.gov.in/SD3/Home/Public2/Default.aspx',
    hostDisplay: 'rajshaladarpan.rajasthan.gov.in/SD3',
    roleNote: { en: 'Use if SD1/SD2 slow down', hi: 'SD1/SD2 धीमा होने पर खोलें' },
  },
  {
    id: 'sd-4',
    code: 'SD4',
    label: { en: 'ShalaDarpan Server 4 (SD4)', hi: 'शाला दर्पण सर्वर 4 (SD4)' },
    subtitle: { en: 'Active Primary Web Instance', hi: 'वर्तमान सक्रिय मुख्य सर्वर' },
    url: 'https://rajshaladarpan.rajasthan.gov.in/SD4/Home/Public2/Default.aspx',
    hostDisplay: 'rajshaladarpan.rajasthan.gov.in/SD4',
    roleNote: { en: 'Current default homepage', hi: 'वर्तमान डिफ़ॉल्ट मुख्य पृष्ठ' },
  },
];

/**
 * 5 Core ShalaDarpan Icon-Based Login & Window Gateways (official .gov.in routes).
 */
export const SHALADARPAN_LOGIN_MODES: Array<{
  id: string;
  iconPortalId: string;
  checkTargetId: PortalStatusTargetId;
  title: BilingualText;
  subtitle: BilingualText;
  badge: BilingualText;
  url: string;
  hostDisplay: string;
}> = [
  {
    id: 'sd-school-login',
    iconPortalId: 'shaladarpan',
    checkTargetId: 'sd-4',
    title: { en: 'School / Office Login', hi: 'स्कूल / ऑफिस लॉगिन' },
    subtitle: { en: 'Principal, PEEO, Form-9 & Marks', hi: 'प्रधानाचार्य, PEEO, प्रपत्र-9 व अंक' },
    badge: { en: 'Admin ID', hi: 'स्कूल ID' },
    url: 'https://rajshaladarpan.rajasthan.gov.in/SD4/Home/Public2/OfficeLoginNew.aspx',
    hostDisplay: 'rajshaladarpan.rajasthan.gov.in',
  },
  {
    id: 'sd-staff-login',
    iconPortalId: 'staff-window',
    checkTargetId: 'staff-window',
    title: { en: 'Staff Window / Staff Login', hi: 'स्टाफ विंडो / स्टाफ लॉगिन' },
    subtitle: { en: 'Online CL/PL, APAR & Form-10', hi: 'ऑनलाइन CL/PL, APAR व प्रपत्र-10' },
    badge: { en: 'NIC-SD ID', hi: 'स्टाफ ID' },
    url: 'https://rajshaladarpan.rajasthan.gov.in/SD4/Home/Staff/StaffLogin.aspx',
    hostDisplay: 'rajshaladarpan.rajasthan.gov.in',
  },
  {
    id: 'sd-beneficiary-login',
    iconPortalId: 'beneficiary-login',
    checkTargetId: 'beneficiary-login',
    title: { en: 'Beneficiary / Lado Login', hi: 'बेनिफिशियरी / लाडो लॉगिन' },
    subtitle: { en: 'BSP DBT, Lado & Scholarships', hi: 'लाडो योजना, गार्गी व छात्रवृत्ति DBT' },
    badge: { en: 'BSP DBT', hi: 'DBT पोर्टल' },
    url: 'https://rajshaladarpan.rajasthan.gov.in/SD4/BSP/Home/DBT_CommonLogin.aspx',
    hostDisplay: 'rajshaladarpan.rajasthan.gov.in',
  },
  {
    id: 'sd-citizen-window',
    iconPortalId: 'citizen-window',
    checkTargetId: 'citizen-window',
    title: { en: 'Citizen Window & School Search', hi: 'नागरिक विंडो व स्कूल खोजें' },
    subtitle: { en: 'Find School NIC-SD ID & Reports', hi: 'स्कूल कोड, रिपोर्ट व सार्वजनिक खोज' },
    badge: { en: 'No Login', hi: 'बिना लॉगिन' },
    url: 'https://rajshaladarpan.rajasthan.gov.in/SD4/Home/Public2/CitizenCorner/Default.aspx',
    hostDisplay: 'rajshaladarpan.rajasthan.gov.in',
  },
  {
    id: 'sd-student-portal',
    iconPortalId: 'student-samvad',
    checkTargetId: 'student-samvad',
    title: { en: 'Students (Shala Samvad) & 5th/8th', hi: 'विद्यार्थी (शाला संवाद) व 5वीं/8वीं' },
    subtitle: { en: 'Board Result, Internship & Samvad', hi: '5वीं/8वीं रिजल्ट, इंटर्नशिप व छात्र सेवा' },
    badge: { en: 'Student', hi: 'विद्यार्थी' },
    url: 'https://rajshaladarpan.rajasthan.gov.in/shalasamvad/Home/Homepage.aspx',
    hostDisplay: 'rajshaladarpan.rajasthan.gov.in',
  },
];

/**
 * Strict server-side allowlist for `/api/portal-status?target=<id>` edge health checks (zero SSRF).
 */
export const PORTAL_STATUS_ALLOWLIST: Record<PortalStatusTargetId, string> = {
  'sd-main': 'https://rajshaladarpan.rajasthan.gov.in/',
  'sd-1': 'https://rajshaladarpan.rajasthan.gov.in/SD1/Home/Public2/Default.aspx',
  'sd-2': 'https://rajshaladarpan.rajasthan.gov.in/SD2/Home/Public2/Default.aspx',
  'sd-3': 'https://rajshaladarpan.rajasthan.gov.in/SD3/Home/Public2/Default.aspx',
  'sd-4': 'https://rajshaladarpan.rajasthan.gov.in/SD4/Home/Public2/Default.aspx',
  'sd-5': 'https://rajshaladarpan.rajasthan.gov.in/SD5/Home/Public2/Default.aspx',
  'staff-window': 'https://rajshaladarpan.rajasthan.gov.in/SD4/Home/Staff/StaffLogin.aspx',
  'beneficiary-login': 'https://rajshaladarpan.rajasthan.gov.in/SD4/BSP/Home/DBT_CommonLogin.aspx',
  'citizen-window': 'https://rajshaladarpan.rajasthan.gov.in/SD4/Home/Public2/CitizenCorner/Default.aspx',
  'student-samvad': 'https://rajshaladarpan.rajasthan.gov.in/shalasamvad/Home/Homepage.aspx',
  'sso-sipf': 'https://sso.rajasthan.gov.in/',
  ifms3: 'https://ifms.rajasthan.gov.in/',
  paymanager: 'https://paymanager.rajasthan.gov.in/',
  'udise-plus': 'https://udiseplus.gov.in/',
  rghs: 'https://rghs.rajasthan.gov.in/',
  rbse: 'https://rajeduboard.rajasthan.gov.in/',
  rajkaj: 'https://rajkaj.rajasthan.gov.in/',
  rajpsp: 'https://rajpsp.rajasthan.gov.in/',
};


export type StandalonePortalCategory = 'shaladarpan' | 'finance' | 'student';

export interface StandalonePortalEntry {
  id: string;
  iconPortalId: string;
  category: StandalonePortalCategory;
  name: BilingualText;
  subtitle: BilingualText;
  hostDisplay: string;
  url: string;
  checkTargetId?: PortalStatusTargetId;
  guideHref?: string;
  keywords: string[];
}

/**
 * Curated high-search-volume Rajasthan & national school portals for the standalone /portals PWA page.
 */
export const STANDALONE_PORTALS_LIST: StandalonePortalEntry[] = [
  {
    id: 'shaladarpan-main',
    iconPortalId: 'shaladarpan',
    category: 'shaladarpan',
    name: { en: 'ShalaDarpan Main Login', hi: 'शाला दर्पण मुख्य लॉगिन' },
    subtitle: { en: 'School / Office Portal (Auto Server)', hi: 'स्कूल / कार्यालय पोर्टल (मुख्य लिंक)' },
    hostDisplay: 'rajshaladarpan.rajasthan.gov.in',
    url: 'https://rajshaladarpan.rajasthan.gov.in/SD4/Home/Public2/OfficeLoginNew.aspx',
    checkTargetId: 'sd-main',
    guideHref: '/blog/shaladarpan-login-all-5-server-links-portal-guide',
    keywords: ['shaladarpan', 'shala darpan', 'login', 'school login', 'rajshaladarpan', 'शाला दर्पण'],
  },
  {
    id: 'staff-window',
    iconPortalId: 'staff-window',
    category: 'shaladarpan',
    name: { en: 'ShalaDarpan Staff Window', hi: 'शाला दर्पण स्टाफ विंडो' },
    subtitle: { en: 'Teacher Login, CL/PL Leave, APAR, Form-10', hi: 'शिक्षक लॉगिन, अवकाश, APAR व प्रपत्र-10' },
    hostDisplay: 'rajshaladarpan.rajasthan.gov.in',
    url: 'https://rajshaladarpan.rajasthan.gov.in/SD4/Home/Staff/StaffLogin.aspx',
    checkTargetId: 'staff-window',
    guideHref: '/blog/shaladarpan-staff-login-staff-window-guide',
    keywords: ['staff window', 'staff login', 'teacher login', 'cl', 'pl', 'apar', 'स्टाफ विंडो'],
  },
  {
    id: 'beneficiary-login',
    iconPortalId: 'beneficiary-login',
    category: 'shaladarpan',
    name: { en: 'Beneficiary / Lado Portal', hi: 'बेनिफिशियरी / लाडो पोर्टल' },
    subtitle: { en: 'BSP DBT Login, Lado & Scholarships', hi: 'लाडो योजना, गार्गी व छात्रवृत्ति DBT' },
    hostDisplay: 'rajshaladarpan.rajasthan.gov.in',
    url: 'https://rajshaladarpan.rajasthan.gov.in/SD4/BSP/Home/DBT_CommonLogin.aspx',
    checkTargetId: 'beneficiary-login',
    guideHref: '/blog/shaladarpan-beneficiary-login-lado-scheme-portal',
    keywords: ['beneficiary', 'lado', 'bsp', 'scholarship', 'dbt', 'बेनिफिशियरी', 'लाडो'],
  },
  {
    id: 'citizen-window',
    iconPortalId: 'citizen-window',
    category: 'shaladarpan',
    name: { en: 'Citizen Window & School Search', hi: 'नागरिक विंडो व स्कूल खोजें' },
    subtitle: { en: 'Find School NIC-SD ID & Public Reports', hi: 'स्कूल कोड व रिपोर्ट बिना लॉगिन देखें' },
    hostDisplay: 'rajshaladarpan.rajasthan.gov.in',
    url: 'https://rajshaladarpan.rajasthan.gov.in/SD4/Home/Public2/CitizenCorner/Default.aspx',
    checkTargetId: 'citizen-window',
    guideHref: '/blog/shaladarpan-login-all-5-server-links-portal-guide',
    keywords: ['citizen window', 'school search', 'nic sd id', 'नागरिक विंडो'],
  },
  {
    id: 'student-samvad',
    iconPortalId: 'student-samvad',
    category: 'shaladarpan',
    name: { en: 'Shala Samvad & 5th/8th Result', hi: 'शाला संवाद व 5वीं/8वीं रिजल्ट' },
    subtitle: { en: 'Student Portal, Board Results & Internship', hi: 'विद्यार्थी सेवा, 5वीं/8वीं व इंटर्नशिप' },
    hostDisplay: 'rajshaladarpan.rajasthan.gov.in',
    url: 'https://rajshaladarpan.rajasthan.gov.in/shalasamvad/Home/Homepage.aspx',
    checkTargetId: 'student-samvad',
    guideHref: '/blog/shaladarpan-login-all-5-server-links-portal-guide',
    keywords: ['student', 'shalasamvad', '5th result', '8th result', 'internship', 'छात्र'],
  },
  {
    id: 'sso-sipf',
    iconPortalId: 'sso-sipf',
    category: 'finance',
    name: { en: 'Rajasthan SSO Login (RajSSO)', hi: 'राजस्थान SSO लॉगिन (RajSSO)' },
    subtitle: { en: 'Single Sign-On for SIPF, IFMS, RajKaj & Jobs', hi: 'SIPF, IFMS 3.0, राजकाज व भर्ती पोर्टल' },
    hostDisplay: 'sso.rajasthan.gov.in',
    url: 'https://sso.rajasthan.gov.in',
    checkTargetId: 'sso-sipf',
    guideHref: '/blog/rajasthan-sso-login-id-sipf-ifms-portal-guide',
    keywords: ['sso', 'sso login', 'rajsso', 'sipf', 'gpf', 'si', 'एसएसओ'],
  },
  {
    id: 'ifms3',
    iconPortalId: 'ifms3',
    category: 'finance',
    name: { en: 'IFMS 3.0 Rajasthan', hi: 'IFMS 3.0 राजस्थान' },
    subtitle: { en: 'ESS Salary Slip, GA-55, DDO Bills & Tax', hi: 'ESS सैलरी स्लिप, GA-55, बिल व आयकर' },
    hostDisplay: 'ifms.rajasthan.gov.in',
    url: 'https://ifms.rajasthan.gov.in',
    checkTargetId: 'ifms3',
    guideHref: '/blog/ifms-3-rajasthan-login-salary-slip-tax-declaration-guide',
    keywords: ['ifms', 'ifms 3.0', 'salary slip', 'ga-55', 'ddo', 'bill status', 'वेतन'],
  },
  {
    id: 'paymanager',
    iconPortalId: 'paymanager',
    category: 'finance',
    name: { en: 'PayManager Rajasthan', hi: 'पे-मैनेजर राजस्थान' },
    subtitle: { en: 'Legacy Salary Bills, GA-55 & Pay Slips', hi: 'वेतन बिल, GA-55 व सैलरी स्लिप' },
    hostDisplay: 'paymanager.rajasthan.gov.in',
    url: 'https://paymanager.rajasthan.gov.in',
    checkTargetId: 'paymanager',
    guideHref: '/compare/ifms-3-vs-paymanager-rajasthan',
    keywords: ['paymanager', 'ga55', 'payslip', 'salary', 'पे-मैनेजर'],
  },
  {
    id: 'rghs',
    iconPortalId: 'rghs',
    category: 'finance',
    name: { en: 'RGHS Health Portal', hi: 'RGHS स्वास्थ्य पोर्टल' },
    subtitle: { en: 'OPD/IPD Card, Hospitals & Limit Status', hi: 'OPD/IPD कार्ड, अस्पताल व लिमिट' },
    hostDisplay: 'rghs.rajasthan.gov.in',
    url: 'https://rghs.rajasthan.gov.in',
    checkTargetId: 'rghs',
    guideHref: '/guide/rghs-slab-opd-ipd-limit-form-probation-rules-rajasthan',
    keywords: ['rghs', 'opd', 'ipd', 'hospital', 'health card', 'आरजीएचएस'],
  },
  {
    id: 'rajkaj',
    iconPortalId: 'rajkaj',
    category: 'finance',
    name: { en: 'RajKaj e-Office & APAR', hi: 'राजकाज ई-ऑफिस व APAR' },
    subtitle: { en: 'ACR / APAR, IPR & File Tracking via SSO', hi: 'IPR संपत्ति विवरण, APAR व ई-फाइल' },
    hostDisplay: 'rajkaj.rajasthan.gov.in',
    url: 'https://rajkaj.rajasthan.gov.in',
    checkTargetId: 'rajkaj',
    guideHref: '/blog/rajasthan-govt-employee-ipr-online-2027-rajkaj-sso-guide',
    keywords: ['rajkaj', 'ipr', 'apar', 'efile', 'राजकाज'],
  },
  {
    id: 'udise-plus',
    iconPortalId: 'udise-plus',
    category: 'student',
    name: { en: 'UDISE+ Portal (SDMS)', hi: 'यू-डाइस+ पोर्टल (SDMS)' },
    subtitle: { en: 'Student Progression, PEN & APAAR ID', hi: 'स्टूडेंट प्रोग्रेशन, PEN व APAAR ID' },
    hostDisplay: 'udiseplus.gov.in',
    url: 'https://udiseplus.gov.in',
    checkTargetId: 'udise-plus',
    guideHref: '/blog/shaladarpan-udise-plus-apaar-pen-krutidev-unicode-workflow',
    keywords: ['udise', 'udise+', 'apaar', 'pen', 'progression', 'यू-डाइस'],
  },
  {
    id: 'rbse',
    iconPortalId: 'rbse',
    category: 'student',
    name: { en: 'RBSE Board Ajmer', hi: 'RBSE बोर्ड अजमेर' },
    subtitle: { en: '10th/12th Exam Forms, Admit Card & Result', hi: 'बोर्ड परीक्षा फॉर्म, प्रवेश पत्र व रिजल्ट' },
    hostDisplay: 'rajeduboard.rajasthan.gov.in',
    url: 'https://rajeduboard.rajasthan.gov.in',
    checkTargetId: 'rbse',
    guideHref: '/pillar/rbse-board-local-exam-management',
    keywords: ['rbse', 'board', 'ajmer', '10th', '12th', 'बोर्ड'],
  },
  {
    id: 'rajpsp',
    iconPortalId: 'rajpsp',
    category: 'student',
    name: { en: 'Private School Portal (RajPSP)', hi: 'प्राइवेट स्कूल पोर्टल (RajPSP)' },
    subtitle: { en: 'RTE 25% Admission & Private School Login', hi: 'RTE 25% प्रवेश व निजी विद्यालय लॉगिन' },
    hostDisplay: 'rajpsp.rajasthan.gov.in',
    url: 'https://rajpsp.rajasthan.gov.in',
    checkTargetId: 'rajpsp',
    guideHref: '/blog/rajasthan-rte-admission-2026-27-age-limit-documents-guide',
    keywords: ['rajpsp', 'private school', 'rte', 'प्राइवेट स्कूल'],
  },
  {
    id: 'pm-poshan',
    iconPortalId: 'pm-poshan',
    category: 'student',
    name: { en: 'PM POSHAN / MDM Portal', hi: 'PM POSHAN / MDM पोर्टल' },
    subtitle: { en: 'Mid-Day Meal Daily & Monthly MIS', hi: 'पोषाहार दैनिक व मासिक प्रविष्टि' },
    hostDisplay: 'pmposhan.education.gov.in',
    url: 'https://pmposhan.education.gov.in',
    guideHref: '/mdm-pm-poshan-calculator',
    keywords: ['mdm', 'pm poshan', 'mid day meal', 'पोषाहार'],
  },
  {
    id: 'gyan-sankalp',
    iconPortalId: 'gyan-sankalp',
    category: 'student',
    name: { en: 'Gyan Sankalp Portal', hi: 'ज्ञान संकल्प पोर्टल' },
    subtitle: { en: 'Bhamashah School Donation & CSR', hi: 'भामाशाह विद्यालय सहयोग व दान' },
    hostDisplay: 'gyansankalp.rajasthan.gov.in',
    url: 'https://gyansankalp.rajasthan.gov.in/Home/HomePage.aspx',
    keywords: ['gyan sankalp', 'bhamashah', 'donation', 'ज्ञान संकल्प'],
  },
  {
    id: 'diksha',
    iconPortalId: 'diksha',
    category: 'student',
    name: { en: 'DIKSHA / NISHTHA Training', hi: 'दीक्षा / निष्ठा प्रशिक्षण' },
    subtitle: { en: 'Teacher Online Courses & e-Content', hi: 'शिक्षक प्रशिक्षण व ई-सामग्री' },
    hostDisplay: 'diksha.gov.in/rj',
    url: 'https://diksha.gov.in/rj/',
    keywords: ['diksha', 'nishtha', 'training', 'दीक्षा'],
  },
];
