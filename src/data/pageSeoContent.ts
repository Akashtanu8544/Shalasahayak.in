import { BLOG_POSTS, getBlogPostBySlug, type BlogPostSlug } from './blogPosts';
import { CIRCULARS, GUIDES } from './circularsAndGuides';
import { COMPARISON_PAGES, getComparisonBySlug } from './comparisons';
import { getSuiteSectionById, getSuiteToolBySlug, SUITE_TOOLS } from './employeeSuiteCatalog';
import { SUITE_TOOL_BESPOKE_CONTENT } from './suiteToolContentMap';
import {
  getPortalGuideBySlug,
  getPortalPageHref,
  PORTAL_GUIDE_PAGES,
  type PortalPageSlug,
} from './portalPages';
import { CALCULATORS } from './portalsAndTools';
import { getSubdomainById } from './subdomains';
import {
  getClusterSpokesForPillar,
  getPillarBySlug,
  PILLAR_TOPICS,
} from './topicalMap';
import type {
  BilingualText,
  CalculatorId,
  ComparisonSlug,
  Language,
  LegalSectionId,
  PillarSlug,
  SubdomainId,
  WorkspaceToolId,
} from '../types/portal';
import {
  getBlogHref,
  getCalculatorHref,
  getCircularHref,
  getClusterMapHref,
  getComparisonHref,
  getGuideHref,
  getLegalHref,
  getPillarHref,
  getPortalsHref,
  getRoutePath,
  getSubdomainHref,
  getSuiteToolHref,
  getTopicalMapHref,
  getWorkspaceHref,
  LEGACY_EXACT_PATH_REDIRECTS,
  NOINDEX_SUITE_SLUGS,
  WORKSPACE_PARENT_SUBDOMAIN,
  type AppRoute,
} from '../utils/routes';
import { OFFICIAL_FORM_CATALOG, type OfficialFormCatalogEntry } from '../utils/officialFormPrint';
import { UNIQUE_OFFICIAL_FORM_SEO } from './officialFormSeoUnique';

export interface PageFaqItem {
  question: BilingualText;
  answer: BilingualText;
}

export interface PageBlogStep {
  heading: BilingualText;
  body: BilingualText;
}

export interface PageSeedComment {
  id: string;
  author: string;
  role: BilingualText;
  district: string;
  category: 'suggestion' | 'question' | 'feedback';
  dateISO: string;
  text: BilingualText;
  helpful: number;
}

export interface RelatedPageLink {
  label: BilingualText;
  href: string;
  tag: BilingualText;
}

export interface PageRichContent {
  seoTitle: BilingualText;
  seoDescription: BilingualText;
  schemaType: 'WebApplication' | 'Article' | 'CollectionPage' | 'WebPage' | 'Dataset';
  readMinutes: number;
  updatedISO: string;
  blogHeadline: BilingualText;
  overviewParagraphs: { en: string[]; hi: string[] };
  prerequisites: { en: string[]; hi: string[] };
  steps: PageBlogStep[];
  rulesAndNotes: { en: string[]; hi: string[] };
  faqs: PageFaqItem[];
  seedComments: PageSeedComment[];
  relatedLinks: RelatedPageLink[];
}

interface TopicSpec {
  title: BilingualText;
  seoDesc: BilingualText;
  schemaType: 'WebApplication' | 'Article' | 'CollectionPage' | 'WebPage' | 'Dataset';
  departmentRef: BilingualText;
  overviewEn: string[];
  overviewHi: string[];
  prereqEn: string[];
  prereqHi: string[];
  steps: PageBlogStep[];
  rulesEn: string[];
  rulesHi: string[];
  faqs: PageFaqItem[];
  related: RelatedPageLink[];
  seedAuthor1?: string;
  seedDistrict1?: string;
  seedText1?: BilingualText;
  seedAuthor2?: string;
  seedDistrict2?: string;
  seedText2?: BilingualText;
}

function buildContentFromSpec(spec: TopicSpec): PageRichContent {
  return {
    seoTitle: {
      en: `${spec.title.en} – ShalaSahayak`,
      hi: `${spec.title.hi} – शाला सहायक`,
    },
    seoDescription: spec.seoDesc,
    schemaType: spec.schemaType,
    readMinutes: Math.max(4, Math.min(8, spec.steps.length + 1)),
    updatedISO: '2026-12-04',
    blogHeadline: {
      en: spec.title.en,
      hi: spec.title.hi,
    },
    overviewParagraphs: {
      en: spec.overviewEn,
      hi: spec.overviewHi,
    },
    prerequisites: {
      en: spec.prereqEn,
      hi: spec.prereqHi,
    },
    steps: spec.steps,
    rulesAndNotes: {
      en: spec.rulesEn,
      hi: spec.rulesHi,
    },
    faqs: spec.faqs,
    seedComments: [
      {
        id: 'seed-1',
        author: spec.seedAuthor1 ?? 'Ramesh Kumar Sharma',
        role: { en: 'Senior Teacher (GSSS)', hi: 'वरिष्ठ अध्यापक (रा.उ.मा.वि.)' },
        district: spec.seedDistrict1 ?? 'Jaipur',
        category: 'feedback',
        dateISO: '2026-11-28',
        text: spec.seedText1 ?? {
          en: `Very clean layout for ${spec.title.en}. Exporting the Hindi/English PDF directly without formatting issues saved our school office hours during submission.`,
          hi: `${spec.title.hi} बहुत सरल और उपयोगी है। बिना किसी फ़ॉर्मेटिंग त्रुटि के सीधे हिंदी/अंग्रेज़ी PDF प्रिंट निकल जाने से विद्यालय कार्यालय के समय की भारी बचत हुई।`,
        },
        helpful: 14,
      },
      {
        id: 'seed-2',
        author: spec.seedAuthor2 ?? 'Sunita Meena',
        role: { en: 'PEEO / Principal', hi: 'पीईईओ / प्रधानाचार्य' },
        district: spec.seedDistrict2 ?? 'Alwar',
        category: 'suggestion',
        dateISO: '2026-12-02',
        text: spec.seedText2 ?? {
          en: 'Importing our staff Excel sheet once in the Local Data Hub and reusing it across orders without uploading sensitive files to any external server is a great safeguard.',
          hi: 'लोकल डेटाबेस हब में एक बार स्टाफ़ एक्सेल शीट इम्पोर्ट करके सभी आदेशों में बिना सर्वर अपलोड किए उपयोग करना बेहद सुरक्षित व सुविधाजनक है।',
        },
        helpful: 9,
      },
    ],
    relatedLinks: spec.related,
  };
}

const WORKSPACE_SPECS: Record<WorkspaceToolId, TopicSpec> = {
  'data-hub': {
    title: {
      en: 'Local School Data Hub & Excel/CSV Parser',
      hi: 'लोकल विद्यालय डेटाबेस हब एवं Excel/CSV पार्सर',
    },
    seoDesc: {
      en: 'Import Rajasthan school employee & student Excel, CSV, or JSON files locally into your browser to auto-fill PEEO orders, timetables, arrears, and exam sheets.',
      hi: 'राजस्थान विद्यालय कार्मिक व विद्यार्थी Excel, CSV या JSON फाइल ब्राउज़र में लोकल इम्पोर्ट करें और सभी आदेश व प्रपत्र स्वतः भरें।',
    },
    schemaType: 'WebApplication',
    departmentRef: { en: 'ShalaDarpan & UDISE+ Local Data Standard', hi: 'शाला दर्पण एवं यू-डाइस+ लोकल डेटा मानक' },
    overviewEn: [
      'The ShalaSahayak Local Data Hub & Parser is the foundational data layer designed specifically for Rajasthan government school offices, PEEOs, Principals, and ShalaDarpan operators. Instead of retyping teacher names, Employee IDs (RJ...), Pay Matrix levels, or student SR numbers across ten different registers, you import your exported ShalaDarpan or UDISE+ spreadsheet once and every module on ShalaSahayak becomes instantly autofill-ready.',
      'Privacy and accuracy come first: every uploaded .xlsx, .xls, .csv, .tsv, or .json file is parsed strictly inside your own device browser and saved to localStorage. Nothing is ever sent to a remote server. Equally important is our Strict Blank-Field Policy—if a column such as GPF/PRAN, Mobile Number, or PEN is missing in your source file, ShalaSahayak keeps that field strictly blank rather than inventing placeholder values.',
    ],
    overviewHi: [
      'शाला सहायक लोकल डेटाबेस हब एवं पार्सर राजस्थान के राजकीय विद्यालयों, पीईईओ कार्यालयों, प्रधानाचार्यों और शाला दर्पण प्रभारियों के लिए तैयार किया गया एकीकृत डेटा आधार है। बार-बार शिक्षकों के नाम, एम्प्लॉयी आईडी (RJ...), पे-मैट्रिक्स लेवल या विद्यार्थियों के एसआर नंबर टाइप करने के बजाय आप अपनी शाला दर्पण या यू-डाइस+ एक्सेल शीट को केवल एक बार इम्पोर्ट कर सकते हैं।',
      'गोपनीयता और सटीकता सर्वोच्च प्राथमिकता है: आपकी अपलोड की गई .xlsx, .xls, .csv, .tsv या .json फाइल पूरी तरह आपके ब्राउज़र में ही प्रोसेस होकर लोकल स्टोरेज में सहेजी जाती है—कोई भी डेटा बाहरी सर्वर पर नहीं जाता। साथ ही, यदि आपकी मूल शीट में कोई कॉलम (जैसे GPF/PRAN, मोबाइल या PEN) उपलब्ध नहीं है, तो वह फ़ील्ड पूर्णतः रिक्त ही रखा जाता है।',
    ],
    prereqEn: [
      'ShalaDarpan Staff Format-3A / Employee Excel or CSV export (Employee ID, Name, Post, Subject, Pay Level, Basic Pay, DOB).',
      'ShalaDarpan Format-9 or UDISE+ Student Excel/CSV export (SR No, Roll No, Name, Class, Section, Father Name, Gender, Category, PEN).',
      'School Profile basics: School Name, PEEO Office Name, 11-digit UDISE Code, Block, District, and Academic Session.',
    ],
    prereqHi: [
      'शाला दर्पण प्रपत्र-3A / कार्मिक एक्सेल या CSV फाइल (Employee ID, नाम, पद, विषय, पे-लेवल, मूल वेतन, जन्मतिथि)।',
      'शाला दर्पण प्रपत्र-9 या यू-डाइस+ विद्यार्थी एक्सेल/CSV फाइल (SR No, रोल नंबर, नाम, कक्षा, वर्ग, पिता का नाम, लिंग, श्रेणी, PEN)।',
      'विद्यालय प्रोफ़ाइल विवरण: विद्यालय का नाम, पीईईओ कार्यालय, 11-अंकीय UDISE कोड, ब्लॉक, जिला और शैक्षणिक सत्र।',
    ],
    steps: [
      {
        heading: { en: 'Step 1: Set Up Your School Profile Tab', hi: 'चरण 1: विद्यालय प्रोफ़ाइल टैब सहेजें' },
        body: {
          en: 'Open the School Profile tab inside the Local Data Hub and enter your official School Name, PEEO Office title, 11-digit UDISE code, Block, District, and active session (e.g., 2026-27). Every PDF header across PEEO Increment Orders, Timetables, Exam Seating Plans, and Invitations automatically inherits this letterhead.',
          hi: 'लोकल डेटाबेस हब में स्कूल प्रोफ़ाइल टैब खोलें और विद्यालय का आधिकारिक नाम, पीईईओ कार्यालय, 11-अंकीय UDISE कोड, ब्लॉक, जिला व सत्र (जैसे 2026-27) दर्ज करें। सभी आदेशों व PDF शीर्षकों में यह विवरण स्वतः जुड़ जाएगा।',
        },
      },
      {
        heading: { en: 'Step 2: Import Employee Master File (.xlsx / .csv / .json)', hi: 'चरण 2: कार्मिक मास्टर फाइल इम्पोर्ट करें' },
        body: {
          en: 'Switch to the Employees tab and upload your staff spreadsheet. The smart column parser recognizes both English and Hindi headers (such as "Employee ID / कार्मिक आईडी", "Basic Pay / मूल वेतन", "Post / पद"). Choose Merge to add new records or Replace to refresh the entire roster cleanly.',
          hi: 'कार्मिक (Employees) टैब चुनें और अपनी स्टाफ़ एक्सेल/CSV फाइल अपलोड करें। स्मार्ट पार्सर अंग्रेज़ी व हिंदी दोनों शीर्षकों को स्वतः पहचान लेता है। नया डेटा जोड़ने हेतु Merge या पूरी सूची बदलने हेतु Replace विकल्प चुनें।',
        },
      },
      {
        heading: { en: 'Step 3: Import Student Register (.xlsx / .csv)', hi: 'चरण 3: विद्यार्थी नामांकन फाइल इम्पोर्ट करें' },
        body: {
          en: 'Open the Students tab and upload your class-wise enrollment list exported from ShalaDarpan or UDISE+. Once saved locally, Exam Board/Local Seating Plans, Lado/Scholarship filters, FTB Textbook Demand, and Transport Voucher eligibility sheets populate with one click.',
          hi: 'विद्यार्थी (Students) टैब में शाला दर्पण या यू-डाइस+ से डाउनलोड की गई कक्षावार सूची अपलोड करें। इससे परीक्षा बैठक व्यवस्था, लाडो/छात्रवृत्ति, FTB और ट्रांसपोर्ट वाउचर सूचियां एक क्लिक में तैयार हो जाती हैं।',
        },
      },
      {
        heading: { en: 'Step 4: Verify Missing Fields & Export Master PDF/CSV', hi: 'चरण 4: रिक्त फ़ील्ड जांचें व मास्टर PDF/CSV निर्यात करें' },
        body: {
          en: 'Review the live table preview. Any column absent from your uploaded file appears cleanly blank so you can audit missing PENs, DOBs, or Basic Pay entries immediately. Use the built-in PDF, Hindi Print, or CSV export buttons to archive your cleaned master register.',
          hi: 'लाइव तालिका में डेटा जांचें। आपकी फाइल में अनुपस्थित कॉलम स्पष्ट रूप से रिक्त दिखेंगे जिससे आप अधूरे PEN, जन्मतिथि या मूल वेतन का तुरंत सत्यापन कर सकें। अंत में PDF या CSV बैकअप डाउनलोड करें।',
        },
      },
    ],
    rulesEn: [
      '100% Client-Side Storage: Data stays in your browser localStorage on your own PC or Android device.',
      'Strict Blank-Field Integrity: Missing attributes from uploaded Excel/CSV files are never guessed or auto-fabricated.',
      'Clear Data Anytime: Click Clear Database on shared cyber-cafe or school lab computers after downloading your PDFs.',
    ],
    rulesHi: [
      '100% लोकल स्टोरेज: आपका डेटा केवल आपके कंप्यूटर या मोबाइल ब्राउज़र में सुरक्षित रहता है।',
      'सख्त रिक्त-फ़ील्ड नियम: अपलोड की गई फाइल में अनुपस्थित कॉलम को कभी अनुमान से नहीं भरा जाता।',
      'सुरक्षित क्लियर विकल्प: साझा कंप्यूटर या लैब में कार्य पूर्ण होने के बाद एक क्लिक में लोकल डेटा हटाया जा सकता है।',
    ],
    faqs: [
      {
        question: { en: 'Is my uploaded staff or student Excel file sent to any online server?', hi: 'क्या मेरी अपलोड की गई कार्मिक या छात्र एक्सेल फाइल किसी सर्वर पर भेजी जाती है?' },
        answer: {
          en: 'No. ShalaSahayak parses all .xlsx, .csv, .tsv, and .json files entirely inside your browser using JavaScript and stores the parsed records locally in your browser localStorage.',
          hi: 'नहीं। शाला सहायक सभी एक्सेल, CSV व JSON फाइलों को पूरी तरह आपके ब्राउज़र के भीतर ही प्रोसेस करता है और डेटा केवल आपके डिवाइस के localStorage में सहेजता है।',
        },
      },
      {
        question: { en: 'What happens if my Excel sheet does not have GPF, Mobile, or PEN columns?', hi: 'यदि मेरी एक्सेल शीट में GPF, मोबाइल या PEN कॉलम न हों तो क्या होगा?' },
        answer: {
          en: 'Following our strict blank-field rule, any column missing from your uploaded file remains completely blank across all generated tables and PDF orders—no dummy values are ever inserted.',
          hi: 'हमारे सख्त रिक्त-फ़ील्ड नियम के अनुसार जो कॉलम आपकी फाइल में नहीं हैं, वे सभी प्रपत्रों व PDF में पूर्णतः रिक्त रहेंगे—कोई काल्पनिक मान नहीं जोड़ा जाता।',
        },
      },
      {
        question: { en: 'Which modules automatically read data from the Local Data Hub?', hi: 'कौन-से मॉड्यूल लोकल डेटाबेस हब से स्वतः डेटा लेते हैं?' },
        answer: {
          en: 'PEEO Annual Increment Maker, School Time Table, Class Teacher Order, School Verification, 8th CPC & Fixation Arrear Calculators, Exam Seating & Duty Roster, ShalaDarpan Auto Scripts, Applications, and Incharge modules (Lado, FTB, UDISE+/Transport) all sync directly with your Local DB.',
          hi: 'पीईईओ वेतन वृद्धि, समय-सारणी, कक्षाध्यापक आदेश, सत्यापन, 8वां वेतन व एरियर कैलकुलेटर, परीक्षा बैठक व ड्यूटी रोस्टर, शाला दर्पण ऑटो टूल्स, प्रार्थना-पत्र तथा कार्य प्रभारी (लाडो, FTB, UDISE+) सभी लोकल डेटाबेस से जुड़ते हैं।',
        },
      },
      {
        question: { en: 'Can I test the platform before uploading my school spreadsheet?', hi: 'क्या मैं अपनी वास्तविक फाइल अपलोड किए बिना पोर्टल का परीक्षण कर सकता हूँ?' },
        answer: {
          en: 'Yes. Use the Sample CSV Download button to view the ideal column structure, or click Load Demo Data to explore every module with realistic Rajasthan sample records, and clear it anytime.',
          hi: 'हाँ। आप सैंपल CSV डाउनलोड कर कॉलम प्रारूप देख सकते हैं या Load Demo Data पर क्लिक कर सभी मॉड्यूल का परीक्षण कर सकते हैं और बाद में उसे हटा सकते हैं।',
        },
      },
      {
        question: { en: 'Will my saved data stay intact if I refresh the browser?', hi: 'क्या ब्राउज़र रीफ्रेश करने पर मेरा सहेजा गया डेटा सुरक्षित रहेगा?' },
        answer: {
          en: 'Yes, data persists across page reloads and across all pages on the same browser until you explicitly click Clear Database or clear your browser site data.',
          hi: 'हाँ, जब तक आप स्वयं Clear Database न दबाएँ या ब्राउज़र डेटा न हटाएँ, यह डेटा सभी पृष्ठों पर सुरक्षित बना रहता है।',
        },
      },
    ],
    related: [
      { label: { en: 'PEEO Annual Increment Maker', hi: 'वार्षिक वेतन वृद्धि आदेश' }, href: getWorkspaceHref('increment'), tag: { en: 'PEEO', hi: 'पीईईओ' } },
      { label: { en: 'School Time Table Maker', hi: 'समय-सारणी मेकर' }, href: getWorkspaceHref('timetable'), tag: { en: 'PEEO', hi: 'पीईईओ' } },
      { label: { en: 'Board Exam Seating Plan', hi: 'बोर्ड बैठक व्यवस्था' }, href: getWorkspaceHref('exam-board-seating'), tag: { en: 'Exam', hi: 'परीक्षा' } },
      { label: { en: 'Lado & Scholarship Auto Script', hi: 'लाडो / छात्रवृत्ति ऑटो' }, href: getWorkspaceHref('incharge-lado'), tag: { en: 'Incharge', hi: 'प्रभारी' } },
    ],
  },
  timetable: {
    title: {
      en: 'School Time Table PDF (Class, Teacher & 2-Teacher Format)',
      hi: 'विद्यालय समय-सारणी PDF (कक्षावार, शिक्षकवार व 2-शिक्षक प्रारूप)',
    },
    seoDesc: {
      en: 'Generate printable Class-wise, Teacher-wise & 2-Teacher Primary School Time Table PDF (2026-27) without clashes, plus Exam Seating Plan formats.',
      hi: 'कक्षावार, शिक्षकवार व 2-शिक्षक प्राथमिक विद्यालय समय-सारणी PDF (2026-27) बिना टकराव बनाएँ तथा परीक्षा बैठक व्यवस्था (Seating Plan) प्रारूप डाउनलोड करें।',
    },
    schemaType: 'WebApplication',
    departmentRef: { en: 'Rajasthan Shivira & Academic Timetable Rules', hi: 'राजस्थान शिविरा एवं विद्यालय समय-सारणी नियम' },
    overviewEn: [
      'Preparing an error-free, zero-clash school timetable at the start of every academic session or after staff transfers is one of the most time-consuming tasks for Rajasthan Principals and Vice Principals. The ShalaSahayak Auto Time Table Maker automates the entire scheduling matrix—generating Class-wise, Teacher-wise, and complete School Master timetables from a single teacher-subject-class mapping.',
      'Unlike generic schedulers, our engine is coded specifically for Rajasthan Education Department pedagogical guidelines: every assigned Class Teacher is automatically locked into Period 1 for attendance and daily discipline, while cognitively demanding core subjects (Mathematics, Science, English, Physics, Chemistry, Accounts) are prioritized into morning periods before midday recess.',
    ],
    overviewHi: [
      'नए शैक्षणिक सत्र के प्रारंभ में या शिक्षकों के स्थानांतरण के बाद बिना किसी टकराव (Zero-Clash) के विद्यालय समय-सारणी तैयार करना प्रधानाचार्य एवं समय-सारणी प्रभारी के लिए चुनौतीपूर्ण कार्य होता है। शाला सहायक ऑटो समय-सारणी मेकर केवल शिक्षक, विषय और कक्षा मैपिंग के आधार पर कक्षावार, शिक्षकवार तथा मास्टर स्कूल समय-सारणी स्वतः तैयार कर देता है।',
      'यह इंजन विशेष रूप से राजस्थान शिक्षा विभाग के नियमों पर आधारित है: प्रत्येक कक्षा के कक्षाध्यापक को प्रथम कालांश (Period 1) स्वतः आवंटित होता है तथा कठिन विषयों (गणित, विज्ञान, अंग्रेज़ी, भौतिकी, रसायन आदि) को मध्यांतर से पूर्व के प्रारंभिक कालांशों में प्राथमिकता दी जाती है।',
    ],
    prereqEn: [
      'List of active classes/sections (e.g., Class VI to XII) and daily period count (typically 8 periods).',
      'Teacher roster (can be loaded in 1 click from your Local Data Hub) with assigned subjects and Class Teacher designation.',
      'Weekly period allocation per subject as per RBSE / Rajasthan Education Department curriculum norms.',
    ],
    prereqHi: [
      'विद्यालय की सक्रिय कक्षाएँ व वर्ग (जैसे कक्षा 6 से 12) तथा दैनिक कालांशों की संख्या (सामान्यतः 8 कालांश)।',
      'शिक्षकों की सूची (लोकल डेटाबेस हब से 1 क्लिक में लोड करें), उनके विषय और कक्षाध्यापक प्रभार।',
      'माध्यमिक शिक्षा बोर्ड / विभाग के मानकों के अनुसार प्रत्येक विषय के साप्ताहिक कालांश।',
    ],
    steps: [
      {
        heading: { en: 'Step 1: Load Staff from Local DB or Enter Teacher Mapping', hi: 'चरण 1: लोकल डेटाबेस से स्टाफ़ लोड करें या मैपिंग भरें' },
        body: {
          en: 'Click "Load from Local DB" to import your school teachers instantly, or add teachers manually with their primary subject, classes taught, and weekly periods. Mark the Class Teacher toggle for each class so the algorithm locks Period 1 automatically.',
          hi: 'लोकल डेटाबेस से अपने शिक्षकों को तुरंत लोड करें अथवा शिक्षक का नाम, विषय और कक्षाएँ दर्ज करें। प्रत्येक कक्षा के लिए कक्षाध्यापक (Class Teacher) का चयन करें ताकि प्रथम कालांश स्वतः लॉक हो सके।',
        },
      },
      {
        heading: { en: 'Step 2: Configure Rajasthan Priority Rules (Hard Subjects First)', hi: 'चरण 2: राजस्थान नियम (कठिन विषय पहले) सत्यापित करें' },
        body: {
          en: 'Confirm the period count (8 periods with Recess after Period 4) and keep the Hard Subject Morning Priority active. Mathematics, Science, and English are scheduled in Periods 2–4, while Languages, Social Science, SUPW, and Games are balanced across later periods.',
          hi: 'दैनिक कालांश (8 कालांश, चौथे कालांश के बाद मध्यांतर) तथा कठिन विषय प्राथमिकता चालू रखें। गणित, विज्ञान और अंग्रेज़ी कालांश 2 से 4 में और हिंदी, सामाजिक, कला व खेल बाद के कालांशों में व्यवस्थित होते हैं।',
        },
      },
      {
        heading: { en: 'Step 3: Auto-Generate Clash-Free Schedule', hi: 'चरण 3: टकराव-रहित समय-सारणी स्वतः जनरेट करें' },
        body: {
          en: 'Click Generate Timetable. The conflict-resolution solver verifies that no teacher is double-booked in the same period across different classes and tracks each teacher’s daily workload balance.',
          hi: 'समय-सारणी जनरेट करें बटन पर क्लिक करें। एल्गोरिद्म यह सुनिश्चित करता है कि एक ही कालांश में किसी भी शिक्षक के दो वर्ग न टकराएँ और सभी शिक्षकों का कार्यभार संतुलित रहे।',
        },
      },
      {
        heading: { en: 'Step 4: Switch Views & Export School, Class & Teacher PDFs', hi: 'चरण 4: विद्यालय, कक्षा व शिक्षक वार PDF निर्यात करें' },
        body: {
          en: 'Toggle seamlessly between School Master View, Individual Class View, and Individual Teacher Workload View. Click PDF Download or Bilingual Hindi Print to obtain clean A4 landscape sheets ready for the staffroom notice board and Principal signature.',
          hi: 'मास्टर स्कूल व्यू, कक्षावार व्यू और शिक्षकवार व्यू के बीच स्विच करें। स्टाफ़ कक्ष व कक्षा नोटिस बोर्ड पर लगाने हेतु एक क्लिक में A4 लैंडस्केप PDF या हिंदी प्रिंट प्राप्त करें।',
        },
      },
    ],
    rulesEn: [
      'Period 1 Rule: Class Teacher is always assigned Period 1 for daily roll call and ShalaDarpan attendance marking.',
      'Cognitive Load Rule: Core hard subjects (Maths, Science, English) are prioritized before Lunch/Recess.',
      'Zero Double-Booking: The solver checks every slot diagonally and vertically so no teacher clash can occur.',
    ],
    rulesHi: [
      'प्रथम कालांश नियम: दैनिक उपस्थिति एवं शाला दर्पण हाज़िरी हेतु कक्षाध्यापक को सदैव प्रथम कालांश दिया जाता है।',
      'कठिन विषय नियम: गणित, विज्ञान व अंग्रेज़ी जैसे प्रमुख विषय मध्यांतर से पूर्व रखे जाते हैं।',
      'शून्य टकराव गारंटी: एल्गोरिद्म प्रत्येक कालांश की जाँच कर किसी भी शिक्षक के डबल-बुकिंग टकराव को रोकता है।',
    ],
    faqs: [
      {
        question: { en: 'How does the Timetable Maker enforce Rajasthan Government rules?', hi: 'समय-सारणी मेकर राजस्थान सरकारी नियमों का पालन कैसे करता है?' },
        answer: {
          en: 'It automatically places the designated Class Teacher in Period 1 for every class and assigns high-focus subjects like Mathematics, Science, and English to morning periods (Periods 2–4) before recess.',
          hi: 'यह प्रत्येक कक्षा के कक्षाध्यापक को प्रथम कालांश में लॉक करता है तथा गणित, विज्ञान व अंग्रेज़ी जैसे कठिन विषयों को मध्यांतर से पहले के कालांशों में प्राथमिकता देता है।',
        },
      },
      {
        question: { en: 'Can I export separate PDFs for each Class and each Teacher?', hi: 'क्या मैं विद्यालय, कक्षावार और शिक्षकवार अलग-अलग PDF निकाल सकता हूँ?' },
        answer: {
          en: 'Yes. Switch between the School Master, Class-wise, and Teacher-wise tabs and click PDF or Print to export clean A4 sheets with signature blocks for the Timetable In-charge and Principal.',
          hi: 'हाँ। आप स्कूल मास्टर, कक्षावार और शिक्षकवार टैब में स्विच करके प्रत्येक दृश्य का अलग A4 PDF या हिंदी प्रिंट निकाल सकते हैं।',
        },
      },
      {
        question: { en: 'What if a teacher teaches multiple subjects or classes?', hi: 'यदि एक शिक्षक एक से अधिक विषय या कक्षाएँ पढ़ाता है तो क्या करें?' },
        answer: {
          en: 'Simply add multiple class-subject assignments under the same teacher name. The conflict checker automatically tracks that teacher across all classes so no two periods overlap.',
          hi: 'आप उसी शिक्षक के नाम के अंतर्गत एकाधिक कक्षा-विषय मैपिंग जोड़ सकते हैं। सिस्टम सभी कक्षाओं में उस शिक्षक की उपलब्धता जांचकर टकराव से बचाता है।',
        },
      },
      {
        question: { en: 'Can I import my teachers directly from ShalaDarpan Excel?', hi: 'क्या मैं शाला दर्पण एक्सेल से शिक्षकों को सीधे इम्पोर्ट कर सकता हूँ?' },
        answer: {
          en: 'Yes! Upload your staff Excel or CSV file once in the Local Data Hub, then click "Load from Local DB" inside the Timetable Maker.',
          hi: 'हाँ! एक बार लोकल डेटाबेस हब में अपनी स्टाफ़ एक्सेल/CSV अपलोड करें और फिर समय-सारणी मेकर में Load from Local DB क्लिक करें।',
        },
      },
      {
        question: { en: 'Does the tool support Hindi medium subjects and printing?', hi: 'क्या यह टूल हिंदी माध्यम के विषयों और हिंदी प्रिंट को सपोर्ट करता है?' },
        answer: {
          en: 'Yes. Switch the top-bar language toggle to Hindi (HI) and use the Hindi Print/PDF button for crisp Noto Sans Devanagari printouts.',
          hi: 'हाँ। ऊपर दिए गए भाषा बटन से हिंदी (HI) चुनें और हिंदी प्रिंट बटन द्वारा स्पष्ट देवनागरी प्रिंट निकालें।',
        },
      },
    ],
    related: [
      { label: { en: 'Class Teacher Order Maker', hi: 'कक्षाध्यापक आदेश मेकर' }, href: getWorkspaceHref('class-teacher-order'), tag: { en: 'PEEO', hi: 'पीईईओ' } },
      { label: { en: 'Lesson Plan Maker (5E)', hi: 'पाठ योजना मेकर (5E)' }, href: getWorkspaceHref('lesson-plan'), tag: { en: 'Teacher', hi: 'शिक्षक' } },
      { label: { en: 'PEEO Annual Increment Order', hi: 'वार्षिक वेतन वृद्धि आदेश' }, href: getWorkspaceHref('increment'), tag: { en: 'PEEO', hi: 'पीईईओ' } },
      { label: { en: 'Local Data Hub & Parser', hi: 'लोकल डेटाबेस हब' }, href: getWorkspaceHref('data-hub'), tag: { en: 'Data', hi: 'डेटा' } },
    ],
  },
  increment: {
    title: {
      en: 'PEEO Annual Increment Order Maker (1st July Rajasthan Pay Matrix)',
      hi: 'पीईईओ वार्षिक वेतन वृद्धि आदेश मेकर (1 जुलाई राजस्थान पे-मैट्रिक्स)',
    },
    seoDesc: {
      en: 'Auto-generate official 1st July Annual Increment Orders for PEEO/DDO schools using Rajasthan 7th Pay Matrix (L-1 to L-16) from Excel/CSV or Local DB with PDF export.',
      hi: 'राजस्थान 7वें वेतन मैट्रिक्स (L-1 से L-16) के अनुसार एक्सेल/लोकल डेटाबेस से 1 जुलाई वार्षिक वेतन वृद्धि आदेश स्वतः तैयार करें व PDF डाउनलोड करें।',
    },
    schemaType: 'WebApplication',
    departmentRef: { en: 'Rajasthan Civil Services (Revised Pay) Rules 2017 — 1 July Increment', hi: 'राजस्थान सिविल सेवा (संशोधित वेतन) नियम 2017 — 1 जुलाई वेतन वृद्धि' },
    overviewEn: [
      'Every July, PEEOs, Principals, and DDO clerks across Rajasthan prepare Annual Grade Increment Orders for dozens of subordinate schools and employees under Rajasthan Civil Services (Revised Pay) Rules, 2017. Manually looking up the exact next vertical cell in Pay Matrix Levels L-1 through L-16 and checking probation/EOL eligibility is prone to clerical mistakes.',
      'The ShalaSahayak PEEO Annual Increment Order Maker streamlines the entire workflow. Simply pull your employee list from the Local Data Hub or upload your IFMS 3.0 / PayManager Excel sheet—our Rajasthan 7th Pay Matrix engine automatically locates each employee’s current cell, calculates the next 3% rounded Pay Matrix cell effective 1st July, flags probationers or ineligible staff, and formats an official signed-ready Increment Order PDF.',
    ],
    overviewHi: [
      'प्रत्येक वर्ष जुलाई माह में राजस्थान के सभी पीईईओ, प्रधानाचार्य एवं डीडीओ कार्यालयों को अधीनस्थ विद्यालयों के कार्मिकों के वार्षिक वेतन वृद्धि (1 जुलाई) आदेश जारी करने होते हैं। राजस्थान सिविल सेवा (संशोधित वेतन) नियम 2017 की पे-मैट्रिक्स तालिका (L-1 से L-16) में प्रत्येक कार्मिक का अगला सेल вручную देखकर सूची तैयार करने में त्रुटि की संभावना रहती है।',
      'शाला सहायक पीईईओ वार्षिक वेतन वृद्धि आदेश मेकर इस संपूर्ण प्रक्रिया को स्वचालित बना देता है। लोकल डेटाबेस हब या एक्सेल शीट से कार्मिक डेटा लोड करते ही यह टूल प्रत्येक कार्मिक का वर्तमान पे-लेवल व मूल वेतन पहचानकर 1 जुलाई से देय अगला पे-मैट्रिक्स सेल स्वतः निकालता है और आधिकारिक आदेश PDF तैयार करता है।',
    ],
    prereqEn: [
      'Employee list with Employee ID, Name, Post, Pay Level (L-1 to L-16), and Current Basic Pay (as of 30 June).',
      'Probation status / Date of Joining (employees must complete 6 months regular service after confirmation to be eligible for 1 July increment).',
      'PEEO Office Dispatch Number, Order Date, and School/Office Name.',
    ],
    prereqHi: [
      'कार्मिक सूची जिसमें Employee ID, नाम, पद, पे-लेवल (L-1 से L-16) और 30 जून को वर्तमान मूल वेतन अंकित हो।',
      'परिवीक्षाकाल स्थिति / कार्यग्रहण तिथि (स्थायीकरण के बाद न्यूनतम 6 माह नियमित सेवा पूर्ण होना आवश्यक)।',
      'पीईईओ कार्यालय क्रमांक, आदेश दिनांक और कार्यालय का नाम।',
    ],
    steps: [
      {
        heading: { en: 'Step 1: Import Staff from Local DB or Upload Excel/CSV', hi: 'चरण 1: लोकल डेटाबेस या एक्सेल से कार्मिक लोड करें' },
        body: {
          en: 'Click "Sync from Local DB" or drag-and-drop your PayManager/IFMS staff Excel sheet. The tool extracts Employee ID, Name, Post, Pay Matrix Level, and Current Basic Pay automatically while keeping any unavailable columns cleanly blank.',
          hi: 'लोकल डेटाबेस से सिंक करें या अपनी पे-मैनेजर/IFMS एक्सेल शीट अपलोड करें। टूल स्वतः कार्मिक आईडी, नाम, पद, पे-लेवल और वर्तमान मूल वेतन भर देगा।',
        },
      },
      {
        heading: { en: 'Step 2: Verify Automatic Pay Matrix Cell Jump (3% Rule)', hi: 'चरण 2: स्वचालित पे-मैट्रिक्स सेल वृद्धि जांचें' },
        body: {
          en: 'Check the calculated "New Basic Pay (w.e.f. 1 July)" column. The engine looks up the exact official Rajasthan 7th Pay Commission table cell rather than blindly adding 3%, ensuring 100% accuracy for IFMS 3.0 salary bill matching.',
          hi: 'गणना किए गए नए मूल वेतन (1 जुलाई से प्रभावी) कॉलम की जाँच करें। यह सीधे राजस्थान 7वें वेतन आयोग की आधिकारिक पे-मैट्रिक्स तालिका से अगला सटीक सेल चुनता है।',
        },
      },
      {
        heading: { en: 'Step 3: Review Probation / Ineligible Flags & Dispatch Details', hi: 'चरण 3: परिवीक्षाकाल पात्रता एवं क्रमांक दर्ज करें' },
        body: {
          en: 'Mark any staff member currently under probation or extraordinary leave (EOL) without medical certificate so they are excluded or annotated properly. Enter your official PEEO Dispatch No. and Date.',
          hi: 'परिवीक्षाकाल या बिना चिकित्सा प्रमाण-पत्र असाधारण अवकाश (EOL) पर रहे कार्मिकों की स्थिति जांचें। इसके बाद पीईईओ आदेश क्रमांक व दिनांक दर्ज करें।',
        },
      },
      {
        heading: { en: 'Step 4: Export Official Order PDF & CSV Backup', hi: 'चरण 4: आधिकारिक आदेश PDF व CSV डाउनलोड करें' },
        body: {
          en: 'Download the formatted Increment Order PDF or trigger the Bilingual Hindi Print layout containing office letterhead, official endorsement lines (प्रतिलिपि सूचनार्थ), and PEEO signature block ready for service book entry.',
          hi: 'पीईईओ लेटरहेड, प्रतिलिपि सूचनार्थ व हस्ताक्षर ब्लॉक सहित आधिकारिक आदेश PDF डाउनलोड करें या हिंदी प्रिंट निकालकर सेवा पुस्तिका में संलग्न करें।',
        },
      },
    ],
    rulesEn: [
      'Uniform Increment Date: Under Rajasthan Revised Pay Rules 2017, annual increment falls due on 1st July every year.',
      '6-Month Qualifying Rule: An employee completing at least 6 months in the regular pay matrix before 1 July is eligible.',
      'IFMS 3.0 Cross-Check: Always match final Basic Pay figures with IFMS 3.0 Employee Pay Detail before generating July salary bills.',
    ],
    rulesHi: [
      'समान वेतन वृद्धि तिथि: राजस्थान संशोधित वेतन नियम 2017 के तहत वार्षिक वेतन वृद्धि प्रत्येक वर्ष 1 जुलाई को देय होती है।',
      '6 माह पात्रता नियम: 1 जुलाई से पूर्व नियमित वेतन श्रृंखला में न्यूनतम 6 माह की सेवा पूर्ण करने वाले कार्मिक पात्र होते हैं।',
      'IFMS 3.0 मिलान: जुलाई वेतन बिल बनाने से पहले IFMS 3.0 पोर्टल पर नए मूल वेतन का मिलान अवश्य करें।',
    ],
    faqs: [
      {
        question: { en: 'Does this calculator use the official Rajasthan 7th Pay Matrix table?', hi: 'क्या यह कैलकुलेटर आधिकारिक राजस्थान 7वीं पे-मैट्रिक्स तालिका का उपयोग करता है?' },
        answer: {
          en: 'Yes. It contains the exact Rajasthan Pay Matrix cells from Level L-1 to L-16 so the next basic pay always matches official treasury and IFMS 3.0 figures.',
          hi: 'हाँ। इसमें लेवल L-1 से L-16 तक की सटीक राजस्थान पे-मैट्रिक्स तालिका शामिल है जिससे नया मूल वेतन IFMS 3.0 व कोषागार मानकों से मेल खाता है।',
        },
      },
      {
        question: { en: 'How are Probationer Trainees handled in the increment order?', hi: 'परिवीक्षाकाल (Probation) कार्मिकों का निस्तारण कैसे किया जाता है?' },
        answer: {
          en: 'Probationer trainees receiving fixed remuneration are not eligible for regular annual increments until confirmation and fixation. You can mark their status as Probation so they are clearly excluded from the pay jump.',
          hi: 'नियत पारिश्रमिक प्राप्त करने वाले परिवीक्षाधीन कार्मिक स्थायीकरण व स्थिरीकरण के बाद ही वार्षिक वेतन वृद्धि के पात्र होते हैं। आप उनकी स्थिति Probation चिह्नित कर सकते हैं।',
        },
      },
      {
        question: { en: 'Can I generate the order in Hindi for our PEEO office dispatch register?', hi: 'क्या मैं पीईईओ कार्यालय जावक रजिस्टर के लिए हिंदी में आदेश प्रिंट कर सकता हूँ?' },
        answer: {
          en: 'Yes. Switch the portal language to Hindi (HI) and click the Hindi Print / PDF button to produce a crisp Devanagari official order with endorsement copies.',
          hi: 'हाँ। भाषा को हिंदी (HI) में बदलकर हिंदी प्रिंट/PDF बटन दबाएँ, जिससे स्पष्ट देवनागरी में आधिकारिक आदेश प्राप्त हो जाएगा।',
        },
      },
      {
        question: { en: 'What if some employees are missing Employee ID in my uploaded CSV?', hi: 'यदि मेरी अपलोड CSV में कुछ कार्मिकों की Employee ID नहीं हो तो क्या होगा?' },
        answer: {
          en: 'Those cells remain strictly blank so you can immediately spot and fill them manually before printing the final order.',
          hi: 'वे कॉलम पूर्णतः रिक्त रहेंगे ताकि आप अंतिम आदेश प्रिंट करने से पहले उन्हें आसानी से पहचानकर भर सकें।',
        },
      },
      {
        question: { en: 'Can I also prepare a Pay Fixation Arrear Sheet after increment?', hi: 'क्या मैं वेतन वृद्धि या फ़िक्सेशन के बाद एरियर शीट भी बना सकता हूँ?' },
        answer: {
          en: 'Yes! Open the Auto Fixation Arrear Calculator directly from the Teacher Desk or related links below to build a month-by-month Due & Drawn arrear sheet PDF.',
          hi: 'हाँ! नीचे दिए गए लिंक से सीधे ऑटो फ़िक्सेशन एरियर कैलकुलेटर खोलकर माहवार देय-आहरित एरियर शीट PDF तैयार कर सकते हैं।',
        },
      },
    ],
    related: [
      { label: { en: 'Auto Fixation Arrear Calculator', hi: 'स्थिरीकरण एरियर कैलकुलेटर' }, href: getWorkspaceHref('fixation'), tag: { en: 'Teacher', hi: 'शिक्षक' } },
      { label: { en: 'Fixation Form Maker', hi: 'फ़िक्सेशन फॉर्म मेकर' }, href: getWorkspaceHref('fixation-form'), tag: { en: 'Teacher', hi: 'शिक्षक' } },
      { label: { en: '8th Pay Salary Calculator', hi: '8वां वेतन कैलकुलेटर' }, href: getWorkspaceHref('eighth-cpc'), tag: { en: 'Teacher', hi: 'शिक्षक' } },
      { label: { en: 'Local Data Hub & Parser', hi: 'लोकल डेटाबेस हब' }, href: getWorkspaceHref('data-hub'), tag: { en: 'Data', hi: 'डेटा' } },
    ],
  },
  fixation: {
    title: {
      en: 'Auto Fixation Salary Arrear Calculator (Due & Drawn Sheet PDF)',
      hi: 'ऑटो फ़िक्सेशन वेतन एरियर कैलकुलेटर (देय-आहरित शीट PDF)',
    },
    seoDesc: {
      en: 'Generate month-by-month Rajasthan Probation, ACP, or DPC Fixation Due & Drawn Salary Arrear Sheets with historical DA %, HRA slabs, NPS/GPF deductions & PDF export.',
      hi: 'राजस्थान परिवीक्षाकाल, ACP या DPC स्थिरीकरण की माहवार देय-आहरित वेतन एरियर शीट ऐतिहासिक डीए %, एचआरए व कटौतियों सहित स्वतः बनाएँ व PDF डाउनलोड करें।',
    },
    schemaType: 'WebApplication',
    departmentRef: { en: 'Rajasthan Finance Dept DA History & Due/Drawn Arrear Format', hi: 'राजस्थान वित्त विभाग महंगाई भत्ता इतिहास एवं देय-आहरित एरियर प्रारूप' },
    overviewEn: [
      'When a Rajasthan government teacher completes their 2-year probation period, receives 9/18/27-year ACP selection grade, or gets a retrospective DPC promotion, the DDO office must attach an accurate month-by-month Due & Drawn Arrear Sheet to the IFMS 3.0 / PayManager arrear bill. Calculating partial first-month pro-rata days, July annual increments, and changing semi-annual DA rates (42%, 46%, 50%, 53%, 55%, etc.) manually in spreadsheets frequently leads to treasury objections.',
      'The ShalaSahayak Auto Fixation Salary Arrear Calculator automates the entire timeline from your Fixation Effective Date to your Bill End Date. It computes exact pro-rata day fractions, applies Rajasthan Finance Department DA % slabs chronologically, steps up July annual increments automatically, deducts applicable GPF/NPS/SI differences, and outputs a clean treasury-ready Due & Drawn Arrear Sheet PDF.',
    ],
    overviewHi: [
      'जब राजस्थान के किसी शिक्षक का 2 वर्षीय परिवीक्षाकाल पूर्ण होता है, 9/18/27 वर्षीय ACP चयनित वेतनमान स्वीकृत होता है अथवा पूर्व तिथि से DPC पदोन्नति मिलती है, तो एरियर बिल के साथ सटीक माहवार देय-आहरित (Due & Drawn) एरियर शीट संलग्न करना अनिवार्य होता है। आंशिक माह के दिनों, 1 जुलाई की वार्षिक वेतन वृद्धि और समय-समय पर बदले महंगाई भत्ते (42%, 46%, 50%, 53%, 55% आदि) की मैन्युअल गणना में त्रुटि होने पर कोषागार आपत्ति लग जाती है।',
      'शाला सहायक ऑटो फ़िक्सेशन वेतन एरियर कैलकुलेटर आपकी स्थिरीकरण तिथि से अंतिम तिथि तक की संपूर्ण माहवार तालिका स्वतः तैयार करता है—जिसमें आनुपातिक दिन, ऐतिहासिक डीए दरें, 1 जुलाई वेतन वृद्धि, एचआरए और शुद्ध देय अंतर शामिल होता है—और प्रिंट-रेडी PDF प्रदान करता है।',
    ],
    prereqEn: [
      'Official Fixation / Confirmation / ACP / DPC Order showing Effective Date, Old Pay Level/Basic (or Fixed Probation Pay), and New Pay Level/Basic.',
      'HRA Slab applicable to the posting location (9% for general towns/villages, 18% for X/Y cities like Jaipur, Jodhpur, Kota, Ajmer, Bikaner).',
      'Employee details (auto-fillable in 1 click from your Local Data Hub).',
    ],
    prereqHi: [
      'आधिकारिक स्थिरीकरण / स्थायीकरण / ACP / DPC आदेश जिसमें प्रभावी तिथि, पूर्व मूल वेतन/नियत पारिश्रमिक तथा नया पे-लेवल व मूल वेतन दर्ज हो।',
      'पदस्थापन स्थान का एचआरए स्लैब (सामान्य क्षेत्र हेतु 9%, प्रमुख नगर जैसे जयपुर, जोधपुर, कोटा, अजमेर, बीकानेर हेतु 18%)।',
      'कार्मिक विवरण (लोकल डेटाबेस हब से 1 क्लिक में ऑटो-फ़िल करें)।',
    ],
    steps: [
      {
        heading: { en: 'Step 1: Pick Employee from Local DB & Select Fixation Mode', hi: 'चरण 1: कार्मिक चुनें व फ़िक्सेशन प्रकार तय करें' },
        body: {
          en: 'Select an employee from your Local Data Hub (or enter Name, Employee ID, and Post manually). Choose Probation Confirmation (Fixed Pay to Regular Pay Matrix) or ACP/DPC Promotion (Old Basic to New Basic).',
          hi: 'लोकल डेटाबेस से कार्मिक चुनें (अथवा विवरण दर्ज करें)। परिवीक्षाकाल स्थायीकरण या ACP/DPC पदोन्नति विकल्प का चयन करें।',
        },
      },
      {
        heading: { en: 'Step 2: Enter Fixation Date, End Date & Pay Matrix Levels', hi: 'चरण 2: स्थिरीकरण तिथि, अवधि व पे-लेवल भरें' },
        body: {
          en: 'Input the exact Fixation Effective Date and Arrear End Date. Select Old/Drawn Basic (or fixed remuneration) and New/Due Pay Level & Basic Pay, plus applicable HRA % (9% or 18%) and July increment setting.',
          hi: 'सटीक स्थिरीकरण प्रारंभ तिथि और एरियर अंतिम तिथि भरें। आहरित (Drawn) व देय (Due) मूल वेतन, एचआरए % तथा 1 जुलाई वेतन वृद्धि विकल्प निर्धारित करें।',
        },
      },
      {
        heading: { en: 'Step 3: Review Month-by-Month Due, Drawn & Difference Table', hi: 'चरण 3: माहवार देय, आहरित व अंतर तालिका जांचें' },
        body: {
          en: 'Inspect every monthly row generated automatically—showing exact working days for partial start/end months, applied Rajasthan DA %, HRA, Gross Due, Gross Drawn, Net Cash Difference, and GPF/NPS share.',
          hi: 'स्वतः बनी माहवार तालिका में आंशिक माह के दिन, राजस्थान डीए %, एचआरए, कुल देय, कुल आहरित और शुद्ध अंतर राशि का सूक्ष्म मिलान करें।',
        },
      },
      {
        heading: { en: 'Step 4: Export Arrear Sheet PDF, Hindi Print or Excel/CSV', hi: 'चरण 4: एरियर शीट PDF, हिंदी प्रिंट या CSV डाउनलोड करें' },
        body: {
          en: 'Download the landscape A4 Arrear Sheet PDF complete with Grand Totals and DDO/Accountant/Employee signature blocks for direct attachment with your IFMS 3.0 arrear claim.',
          hi: 'महायोग व डीडीओ/लेखाकार/कार्मिक हस्ताक्षर ब्लॉक सहित A4 लैंडस्केप एरियर शीट PDF डाउनलोड करें और IFMS 3.0 बिल के साथ संलग्न करें।',
        },
      },
    ],
    rulesEn: [
      'Partial Month Formula: Pro-rata pay is computed accurately as (Monthly Pay × Eligible Days) / Actual Days in that Calendar Month (28, 29, 30, or 31).',
      'Rajasthan DA Progression: Historical DA rates are applied month-wise; always double-check any retrospective DA freeze/order dates.',
      'Verify final GPF/NPS deduction head (GPF-2004 / GPF-SAB / NPS) with your DDO before bill submission.',
    ],
    rulesHi: [
      'आंशिक माह सूत्र: आंशिक माह का वेतन (मासिक वेतन × पात्र दिन) / उस माह के कुल कैलेंडर दिन (28, 29, 30 या 31) के अनुसार निकाला जाता है।',
      'महंगाई भत्ता क्रम: प्रत्येक माह में लागू ऐतिहासिक डीए दर का उपयोग होता है; अंतिम बिल से पूर्व वित्त विभाग के आदेशों से पुष्टि करें।',
      'बिल प्रस्तुत करने से पूर्व डीडीओ से GPF-2004 / GPF-SAB कटौती मद की पुष्टि अवश्य करें।',
    ],
    faqs: [
      {
        question: { en: 'Does this arrear calculator handle partial-month fixation dates (like 14th or 21st of a month)?', hi: 'क्या यह कैलकुलेटर माह के मध्य की स्थिरीकरण तिथि (जैसे 14 या 21 तारीख) की सटीक गणना करता है?' },
        answer: {
          en: 'Yes. It calculates exact calendar days for both the starting and ending months using actual month lengths (28/29/30/31 days) to compute accurate pro-rata Due and Drawn amounts.',
          hi: 'हाँ। यह प्रारंभिक व अंतिम आंशिक माह के सटीक कैलेंडर दिनों (28/29/30/31) के आधार पर आनुपातिक देय और आहरित राशि की गणना करता है।',
        },
      },
      {
        question: { en: 'Are 1st July annual increments applied automatically in multi-year arrears?', hi: 'क्या बहु-वर्षीय एरियर में 1 जुलाई की वार्षिक वेतन वृद्धि स्वतः जुड़ती है?' },
        answer: {
          en: 'Yes. When your arrear span crosses 1st July (after completing 6 months qualifying service), the calculator steps up Basic Pay along the Rajasthan 7th Pay Matrix automatically.',
          hi: 'हाँ। जब एरियर अवधि 1 जुलाई से आगे बढ़ती है, तो कैलकुलेटर राजस्थान पे-मैट्रिक्स के अनुसार अगली सेल पर मूल वेतन स्वतः अपडेट करता है।',
        },
      },
      {
        question: { en: 'Can I calculate Probation Confirmation Arrears from Fixed Pay (₹23,700 / ₹26,500 / ₹31,100)?', hi: 'क्या मैं नियत पारिश्रमिक (₹23,700 / ₹26,500 / ₹31,100) से स्थायीकरण एरियर निकाल सकता हूँ?' },
        answer: {
          en: 'Yes. Simply choose Probation Fixation mode and enter your drawn fixed remuneration; the sheet computes exact arrears against your new regular Basic + DA + HRA.',
          hi: 'हाँ। परिवीक्षाकाल स्थिरीकरण विकल्प चुनकर अपना आहरित नियत पारिश्रमिक दर्ज करें; शीट नए मूल वेतन + डीए + एचआरए के विरुद्ध सटीक एरियर निकाल देगी।',
        },
      },
      {
        question: { en: 'Can I export the arrear table to CSV/Excel as well as PDF?', hi: 'क्या मैं एरियर शीट को PDF के साथ CSV/Excel में भी निर्यात कर सकता हूँ?' },
        answer: {
          en: 'Yes. Every arrear report includes one-click PDF Download, Bilingual Hindi Print, and UTF-8 CSV download compatible with Microsoft Excel and LibreOffice Calc.',
          hi: 'हाँ। प्रत्येक एरियर रिपोर्ट के लिए एक क्लिक में PDF डाउनलोड, हिंदी प्रिंट और एक्सेल-संगत CSV निर्यात उपलब्ध है।',
        },
      },
      {
        question: { en: 'Where can I generate the official Pay Fixation Proforma Form to attach with this arrear sheet?', hi: 'इस एरियर शीट के साथ लगाने हेतु आधिकारिक फ़िक्सेशन फॉर्म कहाँ से बनाएं?' },
        answer: {
          en: 'Open the Fixation Form Maker linked directly below to generate the signed Pay Fixation Proforma & Option Form PDF.',
          hi: 'नीचे दिए गए फ़िक्सेशन फॉर्म मेकर लिंक पर जाकर आधिकारिक वेतन स्थिरीकरण प्रपत्र व विकल्प प्रपत्र PDF तैयार करें।',
        },
      },
    ],
    related: [
      { label: { en: 'Fixation Form Maker', hi: 'फ़िक्सेशन फॉर्म मेकर' }, href: getWorkspaceHref('fixation-form'), tag: { en: 'Teacher', hi: 'शिक्षक' } },
      { label: { en: '8th Pay Salary Calculator', hi: '8वां वेतन कैलकुलेटर' }, href: getWorkspaceHref('eighth-cpc'), tag: { en: 'Teacher', hi: 'शिक्षक' } },
      { label: { en: '7th Pay Salary Estimator', hi: '7वां वेतन कैलकुलेटर' }, href: getCalculatorHref('salary'), tag: { en: 'Calc', hi: 'कैलकुलेटर' } },
      { label: { en: 'PEEO Annual Increment Order', hi: 'वार्षिक वेतन वृद्धि आदेश' }, href: getWorkspaceHref('increment'), tag: { en: 'PEEO', hi: 'पीईईओ' } },
    ],
  },
  'eighth-cpc': {
    title: {
      en: 'Rajasthan 8th Pay Commission Salary Calculator 2026',
      hi: 'राजस्थान 8वां वेतन आयोग सैलरी कैलकुलेटर 2026 (3rd व 2nd ग्रेड)',
    },
    seoDesc: {
      en: 'Calculate Rajasthan 3rd Grade (L-10) & 2nd Grade (L-11) teacher salary after 8th Pay Commission fitment factor (1.92-2.86), DA 60% to 63% & HRA.',
      hi: 'राजस्थान तृतीय श्रेणी (L-10) व द्वितीय श्रेणी (L-11) शिक्षक 8वां वेतन आयोग फ़िटमेंट फ़ैक्टर (1.92–2.86), DA 60% से 63% व 9%/18% HRA गणना करें।',
    },
    schemaType: 'WebApplication',
    departmentRef: { en: '7th vs Projected 8th Central / Rajasthan Pay Commission Projection', hi: '7वां बनाम संभावित 8वां वेतन आयोग तुलनात्मक विश्लेषण' },
    overviewEn: [
      'Teachers and state government employees across Rajasthan actively track how the upcoming 8th Pay Commission (8th CPC) fitment factor could impact their monthly Basic Pay, Gross Salary, and Net In-Hand Take-Home Pay. The ShalaSahayak 8th CPC Comparison Calculator provides a clear, side-by-side breakdown contrasting your exact current 7th Pay Commission pay against projected 8th CPC figures across Pay Matrix Levels L-1 to L-16.',
      'Unlike oversimplified estimators that multiply only Basic Pay, this calculator models the complete salary structure: merging existing DA into the revised Basic Pay rounded to the nearest ₹100, selecting projected starting 8th CPC DA (0%, 3%, or 4%), adjusting HRA slabs (10% Z-class / 20% Y-class / custom), factoring GPF-SAB, SI, RGHS, and TDS deductions, and highlighting exact Monthly and Annual In-Hand Gain with one-click PDF Slip export.',
    ],
    overviewHi: [
      'राजस्थान के शिक्षक एवं राज्य कर्मचारी आगामी 8वें वेतन आयोग (8th CPC) के संभावित फ़िटमेंट फ़ैक्टर का अपने मूल वेतन, सकल वेतन और शुद्ध इन-हैंड वेतन पर पड़ने वाले प्रभाव को जानना चाहते हैं। शाला सहायक 8वां वेतन आयोग तुलना कैलकुलेटर लेवल L-1 से L-16 तक आपके वर्तमान 7वें वेतन और संभावित 8वें वेतन का स्पष्ट तुलनात्मक विवरण प्रस्तुत करता है।',
      'यह कैलकुलेटर केवल मूल वेतन को गुणा करने तक सीमित नहीं है, बल्कि पूर्ण वेतन संरचना दिखाता है—फ़िटमेंट फ़ैक्टर (1.92x से 3.00x, डिफ़ॉल्ट 2.22x) से ₹100 के गुणक में नया मूल वेतन, प्रारंभिक डीए (0%/3%/4%), एचआरए (10%/20%/कस्टम), GPF-SAB, SI, RGHS व आयकर कटौतियाँ तथा मासिक व वार्षिक शुद्ध लाभ सहित PDF तुलना पर्ची प्रदान करता है।',
    ],
    prereqEn: [
      'Your current Rajasthan 7th Pay Matrix Level (e.g., L-10 for Teacher Grade III, L-11 for Senior Teacher Grade II, L-12 for Lecturer).',
      'Your current Basic Pay (₹) and active DA % (e.g., 55% or 60%).',
      'Monthly deductions from your latest PayManager/IFMS 3.0 pay slip: GPF-SAB, SI, RGHS, and Income Tax/TDS.',
    ],
    prereqHi: [
      'आपका वर्तमान राजस्थान 7वां पे-मैट्रिक्स लेवल (जैसे तृतीय श्रेणी शिक्षक L-10, वरिष्ठ अध्यापक L-11, व्याख्याता L-12)।',
      'वर्तमान मूल वेतन (₹) और लागू महंगाई भत्ता प्रतिशत (जैसे 55% या 60%)।',
      'नवीनतम वेतन पर्ची से मासिक कटौतियाँ: GPF-SAB, राज्य बीमा (SI), RGHS और आयकर (TDS)।',
    ],
    steps: [
      {
        heading: { en: 'Step 1: Select Pay Matrix Level or Pick Employee from Local DB', hi: 'चरण 1: पे-लेवल चुनें या लोकल डेटाबेस से कार्मिक चुनें' },
        body: {
          en: 'Choose your Rajasthan Pay Level (L-1 to L-16) from the dropdown or pick an imported employee from your Local Data Hub to auto-fill Basic Pay instantly. You can also enter any custom Basic Pay manually.',
          hi: 'ड्रॉपडाउन से अपना पे-मैट्रिक्स लेवल (L-1 से L-16) चुनें या लोकल डेटाबेस से कार्मिक का चयन करें। आप चाहें तो मैन्युअल रूप से भी अपना सटीक मूल वेतन दर्ज कर सकते हैं।',
        },
      },
      {
        heading: { en: 'Step 2: Set Current 7th CPC DA %, HRA & Deductions', hi: 'चरण 2: वर्तमान 7वां डीए %, एचआरए व कटौतियाँ भरें' },
        body: {
          en: 'Use the quick DA % chips (50%, 53%, 55%, 60% or custom) and select your HRA category (10% Z, 20% Y, or custom 9%/18%). Enter current GPF-SAB, SI, RGHS, and Income Tax deductions.',
          hi: 'त्वरित डीए बटन (50%, 53%, 55%, 60%) चुनें तथा एचआरए श्रेणी निर्धारित करें। वर्तमान GPF-SAB, SI, RGHS व आयकर कटौती दर्ज करें।',
        },
      },
      {
        heading: { en: 'Step 3: Choose Projected 8th CPC Fitment Factor & Starting DA', hi: 'चरण 3: 8वां वेतन फ़िटमेंट फ़ैक्टर एवं प्रारंभिक डीए चुनें' },
        body: {
          en: 'Test popular discussed fitment factors from 1.92x up to 3.00x (default 2.22x) or type a custom multiplier. Select the starting 8th CPC DA rate (typically 0% or 3% upon reset).',
          hi: 'चर्चित फ़िटमेंट फ़ैक्टर (1.92x से 3.00x, डिफ़ॉल्ट 2.22x) चुनें अथवा कस्टम गुणक दर्ज करें। नए वेतन आयोग लागू होने पर प्रारंभिक डीए (0%, 3% या 4%) का चयन करें।',
        },
      },
      {
        heading: { en: 'Step 4: Analyze Monthly/Annual Gain & Print Comparison Slip PDF', hi: 'चरण 4: मासिक/वार्षिक लाभ देखें व तुलना पर्ची PDF प्रिंट करें' },
        body: {
          en: 'Review the highlighted Monthly & Annual In-Hand Gain card and the line-by-line Salary Breakdown Comparison Table. Click Print / PDF Slip to save or share your personalized 7th vs 8th CPC comparison report.',
          hi: 'हाइलाइट कार्ड में अनुमानित मासिक व वार्षिक शुद्ध वृद्धि तथा घटक-वार तुलना तालिका देखें। अंत में तुलना पर्ची PDF डाउनलोड या प्रिंट करें।',
        },
      },
    ],
    rulesEn: [
      'Projection Disclaimer: 8th CPC calculations are analytical projections based on discussed fitment factors (1.92x–3.00x). Final pay fixation will follow official Central & Rajasthan Government notifications.',
      'Rounding Convention: Projected 8th CPC Basic Pay is rounded to the nearest ₹100 cell following Pay Commission matrix methodology.',
      'DA Reset Rule: When a new Pay Commission takes effect, accumulated DA merges into Basic Pay and new DA typically starts from 0% (or 3% on first revision).',
    ],
    rulesHi: [
      'अनुमान सूचना: 8वें वेतन आयोग की गणनाएँ चर्चित फ़िटमेंट फ़ैक्टर (1.92x–3.00x) पर आधारित अनुमान हैं। अंतिम वेतन मान केंद्र व राजस्थान सरकार की आधिकारिक अधिसूचना के अनुसार ही मान्य होंगे।',
      'पूर्णांक नियम: नया मूल वेतन वेतन आयोग मैट्रिक्स पद्धति के अनुसार निकटतम ₹100 में पूर्णांकित किया जाता है।',
      'डीए समायोजन: नया वेतन आयोग लागू होने पर पूर्व महंगाई भत्ता मूल वेतन में समाहित हो जाता है और नया डीए सामान्यतः 0% से प्रारंभ होता है।',
    ],
    faqs: [
      {
        question: { en: 'Which fitment factor is most discussed for the 8th Pay Commission?', hi: '8वें वेतन आयोग के लिए कौन-सा फ़िटमेंट फ़ैक्टर सबसे अधिक चर्चा में है?' },
        answer: {
          en: 'Employee associations and analysts commonly compare scenarios between 1.92x, 2.08x, 2.22x, 2.57x, and 2.86x. Our calculator lets you compare every scenario instantly including custom factors.',
          hi: 'कर्मचारी संगठनों व विशेषज्ञों द्वारा सामान्यतः 1.92x, 2.08x, 2.22x, 2.57x और 2.86x पर चर्चा की जाती है। आप इस कैलकुलेटर में हर विकल्प व कस्टम फ़ैक्टर की जांच कर सकते हैं।',
        },
      },
      {
        question: { en: 'How is projected 8th CPC Basic Pay calculated from 7th CPC Basic Pay?', hi: '7वें वेतन के मूल वेतन से 8वें वेतन का अनुमानित मूल वेतन कैसे निकाला जाता है?' },
        answer: {
          en: 'Your current 7th CPC Basic Pay is multiplied by the selected fitment factor (e.g., ₹38,000 × 2.22 = ₹84,360) and rounded to the nearest ₹100 cell (₹84,400).',
          hi: 'वर्तमान 7वें मूल वेतन को चयनित फ़िटमेंट फ़ैक्टर से गुणा किया जाता है (उदा. ₹38,000 × 2.22 = ₹84,360) और निकटतम ₹100 में पूर्णांकित (₹84,400) किया जाता है।',
        },
      },
      {
        question: { en: 'Why does DA appear lower in the 8th CPC column than in 7th CPC?', hi: '8वें वेतन कॉलम में महंगाई भत्ता 7वें वेतन की तुलना में कम क्यों दिखता है?' },
        answer: {
          en: 'Because whenever a new Pay Commission is implemented, existing DA (55%–60%) is merged into the fitment factor to create the higher Basic Pay, and DA resets to 0% (or initial 3%).',
          hi: 'क्योंकि नया वेतन आयोग लागू होने पर पुराना महंगाई भत्ता (55%–60%) फ़िटमेंट फ़ैक्टर के माध्यम से नए मूल वेतन में समाहित हो जाता है और नया डीए शून्य (0%) से पुनः शुरू होता है।',
        },
      },
      {
        question: { en: 'Does this tool cover Rajasthan Teacher Grade III (L-10), Grade II (L-11), and Lecturer (L-12)?', hi: 'क्या इसमें राजस्थान तृतीय श्रेणी (L-10), वरिष्ठ अध्यापक (L-11) व व्याख्याता (L-12) शामिल हैं?' },
        answer: {
          en: 'Yes. All Rajasthan Pay Matrix Levels from L-1 up to L-16 (including L-10, L-11, L-12, L-14, L-16) are preloaded with entry pay references and manual override.',
          hi: 'हाँ। इसमें L-1 से लेकर L-16 तक के सभी राजस्थान पे-मैट्रिक्स लेवल (L-10, L-11, L-12, L-14, L-16 सहित) शामिल हैं।',
        },
      },
      {
        question: { en: 'Can I download a printable comparison slip to share with colleagues?', hi: 'क्या मैं सहकर्मियों से साझा करने हेतु तुलना पर्ची PDF डाउनलोड कर सकता हूँ?' },
        answer: {
          en: 'Yes. Click the Print / PDF Slip button at the top right to export a crisp bilingual comparison sheet.',
          hi: 'हाँ। ऊपर दाईं ओर दिए गए तुलना पर्ची प्रिंट / PDF बटन से आप तुरंत प्रिंट या PDF सहेज सकते हैं।',
        },
      },
    ],
    related: [
      { label: { en: '7th Pay Salary Estimator', hi: '7वां वेतन कैलकुलेटर' }, href: getCalculatorHref('salary'), tag: { en: 'Calc', hi: 'कैलकुलेटर' } },
      { label: { en: 'Auto Fixation Arrear Calculator', hi: 'स्थिरीकरण एरियर कैलकुलेटर' }, href: getWorkspaceHref('fixation'), tag: { en: 'Teacher', hi: 'शिक्षक' } },
      { label: { en: 'PEEO Annual Increment Maker', hi: 'वार्षिक वेतन वृद्धि आदेश' }, href: getWorkspaceHref('increment'), tag: { en: 'PEEO', hi: 'पीईईओ' } },
      { label: { en: 'Age & 60-Yr Retirement Calculator', hi: 'आयु व सेवानिवृत्ति कैलकुलेटर' }, href: getCalculatorHref('age-retirement'), tag: { en: 'Calc', hi: 'कैलकुलेटर' } },
    ],
  },
  'class-teacher-order': {
    title: {
      en: 'PEEO / Principal Class Teacher Allotment Order Maker',
      hi: 'पीईईओ / प्रधानाचार्य कक्षाध्यापक नियुक्ति आदेश मेकर',
    },
    seoDesc: {
      en: 'Generate official Rajasthan school Class Teacher Allotment Orders with room numbers, responsibilities, and Local DB staff sync in printable Hindi/English PDF.',
      hi: 'लोकल डेटाबेस से शिक्षकों को चुनकर कक्ष संख्या व दायित्वों सहित आधिकारिक कक्षाध्यापक नियुक्ति आदेश PDF तैयार करें।',
    },
    schemaType: 'WebApplication',
    departmentRef: { en: 'Rajasthan School Session Administration Order Format', hi: 'राजस्थान विद्यालय सत्रारंभ प्रशासनिक आदेश प्रारूप' },
    overviewEn: [
      'At the start of every session in Rajasthan Government Schools, the Principal or Headmaster issues a formal Class Teacher Allotment Order assigning each class and section to a responsible teacher along with classroom numbers and ShalaDarpan daily attendance duties. Keeping a signed hard copy in the School Order Register is mandatory during PEEO/CBEO inspections.',
      'This dedicated order maker pulls your teaching staff straight from the Local Data Hub, lets you map every class from Balvatika/Class I through Class XII, includes standard Rajasthan departmental duties (daily ShalaDarpan attendance, student diary, scholarship/UDISE verification, PTM outreach), and exports a crisp office order PDF.',
    ],
    overviewHi: [
      'राजस्थान के राजकीय विद्यालयों में प्रत्येक शैक्षणिक सत्र के प्रारंभ में संस्थाप्रधान द्वारा कक्षाध्यापक नियुक्ति का आधिकारिक आदेश जारी कर आदेश पंजिका में संधारित करना अनिवार्य होता है। पीईईओ व सीबीईओ निरीक्षण के दौरान यह आदेश पंजिका जांची जाती है।',
      'यह टूल लोकल डेटाबेस से आपके विद्यालय के शिक्षकों को सीधे लोड करता है, बालवाटिका से कक्षा 12 तक कक्षाध्यापक व कक्ष संख्या मैप करने की सुविधा देता है और विभागीय दायित्वों सहित प्रिंट-रेडी आदेश PDF तैयार करता है।',
    ],
    prereqEn: [
      'School Profile saved in Local Data Hub (School Name, UDISE Code, Block, District, Session).',
      'Staff list with Teacher Name and Post (auto-filled from Local DB).',
      'Office Dispatch Number, Order Date, and Room Numbers for each class.',
    ],
    prereqHi: [
      'लोकल डेटाबेस में विद्यालय प्रोफ़ाइल (विद्यालय नाम, UDISE कोड, ब्लॉक, जिला व सत्र)।',
      'शिक्षकों की सूची (नाम व पद — लोकल डेटाबेस से स्वतः लोड)।',
      'आदेश क्रमांक, दिनांक और प्रत्येक कक्षा की कक्ष संख्या।',
    ],
    steps: [
      {
        heading: { en: 'Step 1: Sync Staff from Local Data Hub', hi: 'चरण 1: लोकल डेटाबेस से स्टाफ़ सिंक करें' },
        body: {
          en: 'Click "Sync from Local DB" to populate the teacher dropdown across every class row, or type teacher names directly.',
          hi: 'लोकल डेटाबेस सिंक बटन दबाकर सभी कक्षाओं के लिए शिक्षक ड्रॉपडाउन तैयार करें अथवा नाम मैन्युअल दर्ज करें।',
        },
      },
      {
        heading: { en: 'Step 2: Map Classes, Sections & Room Numbers', hi: 'चरण 2: कक्षा, वर्ग व कक्ष संख्या दर्ज करें' },
        body: {
          en: 'Assign a Class Teacher and Classroom Number to each active class/section. Add or remove rows according to your school level (PS, UPS, Secondary, or Senior Secondary).',
          hi: 'प्रत्येक सक्रिय कक्षा/वर्ग के लिए कक्षाध्यापक और कक्ष संख्या चुनें। अपने विद्यालय स्तर (प्राथमिक, उच्च प्राथमिक, उ.मा.वि.) के अनुसार पंक्तियाँ जोड़ें या हटाएँ।',
        },
      },
      {
        heading: { en: 'Step 3: Enter Order Dispatch Number & Remarks', hi: 'चरण 3: आदेश क्रमांक व निर्देश भरें' },
        body: {
          en: 'Fill in the Office Order Dispatch Number, Date, and any special instructions regarding ShalaDarpan attendance timing or register maintenance.',
          hi: 'कार्यालय आदेश क्रमांक, दिनांक एवं शाला दर्पण उपस्थिति व पंजिका संधारण संबंधी निर्देश दर्ज करें।',
        },
      },
      {
        heading: { en: 'Step 4: Export Official Order PDF / Hindi Print', hi: 'चरण 4: आधिकारिक आदेश PDF / हिंदी प्रिंट निकालें' },
        body: {
          en: 'Export the cleanly formatted A4 Order PDF with Principal signature and staff acknowledgement columns.',
          hi: 'संस्थाप्रधान हस्ताक्षर व कार्मिक पावती कॉलम सहित साफ A4 आदेश PDF या हिंदी प्रिंट डाउनलोड करें।',
        },
      },
    ],
    rulesEn: [
      'Class Teacher must take Period 1 daily for student roll call and ShalaDarpan attendance.',
      'Obtain dated signatures of all assigned teachers on the office copy of the order.',
    ],
    rulesHi: [
      'प्रत्येक कक्षाध्यापक को प्रथम कालांश में दैनिक उपस्थिति एवं शाला दर्पण प्रविष्टि करनी होती है।',
      'कार्यालय प्रति पर सभी संबंधित कक्षाध्यापकों के दिनांक सहित हस्ताक्षर अवश्य लें।',
    ],
    faqs: [
      {
        question: { en: 'Can I sync Class Teacher assignments with the Timetable Maker?', hi: 'क्या कक्षाध्यापक सूची को समय-सारणी मेकर के साथ उपयोग किया जा सकता है?' },
        answer: {
          en: 'Yes! Both modules read from the exact same Local Data Hub staff roster so your school orders stay 100% consistent.',
          hi: 'हाँ! दोनों मॉड्यूल एक ही लोकल डेटाबेस से जुड़ते हैं जिससे विद्यालय के सभी आदेशों में एकरूपता रहती है।',
        },
      },
      {
        question: { en: 'Does the printed order include an acknowledgement signature column?', hi: 'क्या प्रिंट किए गए आदेश में शिक्षकों के हस्ताक्षर हेतु स्थान होता है?' },
        answer: {
          en: 'Yes, the exported PDF and Hindi Print view include clean signature blocks for the Principal/PEEO and staff acknowledgement.',
          hi: 'हाँ, निर्यात PDF व हिंदी प्रिंट में संस्थाप्रधान हस्ताक्षर तथा कार्मिक पावती कॉलम शामिल होते हैं।',
        },
      },
      {
        question: { en: 'Can Primary and Upper Primary schools customize the class list?', hi: 'क्या प्राथमिक व उच्च प्राथमिक विद्यालय अपनी कक्षाएँ कस्टमाइज़ कर सकते हैं?' },
        answer: {
          en: 'Yes, you can add or remove any class row (Balvatika through Class XII) in seconds.',
          hi: 'हाँ, आप बालवाटिका से कक्षा 12 तक अपनी आवश्यकतानुसार पंक्तियाँ जोड़ या हटा सकते हैं।',
        },
      },
      {
        question: { en: 'Is the order available in both English and Hindi?', hi: 'क्या यह आदेश अंग्रेज़ी और हिंदी दोनों भाषाओं में निकलता है?' },
        answer: {
          en: 'Yes. Toggle EN/HI in the top bar and use Print / Hindi PDF for Devanagari output.',
          hi: 'हाँ। ऊपर दिए गए EN/HI बटन से भाषा चुनें और हिंदी प्रिंट बटन का उपयोग करें।',
        },
      },
    ],
    related: [
      { label: { en: 'School Time Table Maker', hi: 'समय-सारणी मेकर' }, href: getWorkspaceHref('timetable'), tag: { en: 'PEEO', hi: 'पीईईओ' } },
      { label: { en: 'School Data Verification Order', hi: 'विद्यालय डेटा सत्यापन आदेश' }, href: getWorkspaceHref('school-verification'), tag: { en: 'PEEO', hi: 'पीईईओ' } },
      { label: { en: 'PEEO Annual Increment Maker', hi: 'वार्षिक वेतन वृद्धि आदेश' }, href: getWorkspaceHref('increment'), tag: { en: 'PEEO', hi: 'पीईईओ' } },
      { label: { en: 'Local Data Hub & Parser', hi: 'लोकल डेटाबेस हब' }, href: getWorkspaceHref('data-hub'), tag: { en: 'Data', hi: 'डेटा' } },
    ],
  },
  'school-verification': {
    title: {
      en: 'School Data Verification & Audit Order Maker',
      hi: 'विद्यालय डेटा सत्यापन एवं ऑडिट आदेश मेकर',
    },
    seoDesc: {
      en: 'Audit ShalaDarpan, UDISE+, Staff & Student PEN completeness from your Local Data Hub and export official PEEO/Principal Data Verification Orders to PDF.',
      hi: 'लोकल डेटाबेस से शाला दर्पण, यू-डाइस+, स्टाफ़ व छात्र PEN पूर्णता की जांच कर आधिकारिक डेटा सत्यापन आदेश PDF तैयार करें।',
    },
    schemaType: 'WebApplication',
    departmentRef: { en: 'PEEO / CBEO ShalaDarpan & UDISE+ Verification Protocol', hi: 'पीईईओ / सीबीईओ शाला दर्पण एवं यू-डाइस+ सत्यापन मानक' },
    overviewEn: [
      'Before locking ShalaDarpan Format-9, UDISE+ Certification, or PEEO cluster reports, school heads must verify that every teacher and student record is complete and assign verification responsibility formally. The School Data Verification Order Maker scans your locally imported database, highlights blank/missing fields transparently, and prepares a formal Verification Certificate & Duty Order PDF.',
      'Because ShalaSahayak strictly preserves blank fields whenever source data is missing, this tool acts as an instant pre-audit detector—showing exactly how many students lack PEN/Aadhaar entries or how many staff records lack GPF/PRAN numbers before you certify on government portals.',
    ],
    overviewHi: [
      'शाला दर्पण प्रपत्र-9, यू-डाइस+ सर्टिफिकेशन या पीईईओ क्लस्टर रिपोर्ट लॉक करने से पूर्व संस्थाप्रधान को सभी कार्मिक व विद्यार्थी अभिलेखों का सत्यापन कराना होता है। विद्यालय डेटा सत्यापन आदेश मेकर आपके लोकल डेटाबेस को स्कैन कर अधूरे कॉलम स्पष्ट रूप से दिखाता है और आधिकारिक सत्यापन आदेश PDF तैयार करता है।',
      'चूँकि शाला सहायक अनुपस्थित फ़ील्ड को पूर्णतः रिक्त रखता है, यह टूल पोर्टल लॉक करने से पहले ही छूटे हुए PEN, जन्मतिथि या GPF विवरण पकड़ने में मदद करता है।',
    ],
    prereqEn: [
      'Imported Employee & Student records in Local Data Hub.',
      'Verification Committee / In-charge names and deadline date.',
    ],
    prereqHi: [
      'लोकल डेटाबेस हब में इम्पोर्ट किया गया कार्मिक एवं विद्यार्थी डेटा।',
      'सत्यापन प्रभारी का नाम और पूर्णता की अंतिम तिथि।',
    ],
    steps: [
      {
        heading: { en: 'Step 1: Load Live Audit Summary from Local DB', hi: 'चरण 1: लोकल डेटाबेस से लाइव ऑडिट सारांश देखें' },
        body: {
          en: 'Open the Verification tab to inspect automatic counts of total staff, total students, and blank-field audit alerts (missing PEN, DOB, or Pay Level).',
          hi: 'सत्यापन टैब खोलकर कुल कार्मिक, कुल विद्यार्थी तथा रिक्त फ़ील्ड (अधूरे PEN, जन्मतिथि या पे-लेवल) की स्वचालित गणना देखें।',
        },
      },
      {
        heading: { en: 'Step 2: Tick Completed Verification Checkpoints', hi: 'चरण 2: पूर्ण सत्यापन बिंदु चिह्नित करें' },
        body: {
          en: 'Check off ShalaDarpan Format-3A, Format-9, UDISE+ GP/EP/SF, APAAR Consent, and Physical SR Register alignment.',
          hi: 'शाला दर्पण प्रपत्र-3A, प्रपत्र-9, यू-डाइस+ GP/EP/SF, अपार सहमति और भौतिक एसआर रजिस्टर मिलान चिह्नित करें।',
        },
      },
      {
        heading: { en: 'Step 3: Assign Verifying Officer & Export Signed PDF', hi: 'चरण 3: सत्यापन अधिकारी भरें व PDF डाउनलोड करें' },
        body: {
          en: 'Enter Dispatch No., Verifying In-charge name, and export the Verification Certificate / Order PDF for your PEEO inspection file.',
          hi: 'आदेश क्रमांक व सत्यापन प्रभारी का नाम भरकर पीईईओ निरीक्षण फ़ाइल हेतु सत्यापन प्रमाण-पत्र/आदेश PDF डाउनलोड करें।',
        },
      },
    ],
    rulesEn: [
      'Never certify UDISE+ or ShalaDarpan profiles while Dropbox students or blank PEN fields remain unresolved.',
      'Keep a hard copy signed by both Data In-charge and Principal in the School Audit File.',
    ],
    rulesHi: [
      'ड्रॉपबॉक्स छात्र या रिक्त PEN शेष रहते हुए कभी भी यू-डाइस+ फाइनल सर्टिफाई न करें।',
      'प्रभारी व संस्थाप्रधान द्वारा हस्ताक्षरित प्रति विद्यालय ऑडिट फ़ाइल में सुरक्षित रखें।',
    ],
    faqs: [
      {
        question: { en: 'How does the tool detect incomplete records?', hi: 'यह टूल अधूरे अभिलेखों की पहचान कैसे करता है?' },
        answer: {
          en: 'It inspects every locally imported student and employee row and counts strictly blank fields such as missing PEN, DOB, Employee ID, or Pay Level.',
          hi: 'यह प्रत्येक इम्पोर्ट की गई छात्र व कार्मिक पंक्ति में रिक्त PEN, जन्मतिथि, एम्प्लॉयी आईडी या पे-लेवल की सटीक गिनती करता है।',
        },
      },
      {
        question: { en: 'Can PEEOs use this for subordinate schools in their cluster?', hi: 'क्या पीईईओ इसे अपने अधीनस्थ विद्यालयों की जांच हेतु उपयोग कर सकते हैं?' },
        answer: {
          en: 'Yes. PEEOs can import cluster spreadsheets or issue standard verification orders with deadlines to all subordinate school heads.',
          hi: 'हाँ। पीईईओ अपने पंचायत क्षेत्र के सभी अधीनस्थ विद्यालयों हेतु सत्यापन आदेश व जांच सूची PDF जारी कर सकते हैं।',
        },
      },
      {
        question: { en: 'Is PDF and Hindi print supported?', hi: 'क्या PDF और हिंदी प्रिंट उपलब्ध है?' },
        answer: {
          en: 'Yes, both direct PDF download and crisp Hindi Devanagari print output are built in.',
          hi: 'हाँ, सीधा PDF डाउनलोड और स्पष्ट हिंदी देवनागरी प्रिंट दोनों उपलब्ध हैं।',
        },
      },
    ],
    related: [
      { label: { en: 'Local Data Hub & Parser', hi: 'लोकल डेटाबेस हब' }, href: getWorkspaceHref('data-hub'), tag: { en: 'Data', hi: 'डेटा' } },
      { label: { en: 'UDISE+ & Transport Voucher', hi: 'UDISE+ / ट्रांसपोर्ट वाउचर' }, href: getWorkspaceHref('incharge-udise'), tag: { en: 'Incharge', hi: 'प्रभारी' } },
      { label: { en: 'Class Teacher Order Maker', hi: 'कक्षाध्यापक आदेश मेकर' }, href: getWorkspaceHref('class-teacher-order'), tag: { en: 'PEEO', hi: 'पीईईओ' } },
      { label: { en: 'PEEO Desk Hub', hi: 'पीईईओ डेस्क' }, href: getSubdomainHref('peeo'), tag: { en: 'Desk', hi: 'डेस्क' } },
    ],
  },
  'lesson-plan': {
    title: {
      en: '5E Rajasthan Daily Lesson Plan Maker (PDF Export)',
      hi: '5E राजस्थान दैनिक पाठ योजना मेकर (PDF निर्यात)',
    },
    seoDesc: {
      en: 'Create structured 5E model daily lesson plans (Engage, Explore, Explain, Elaborate, Evaluate) for Rajasthan schools with teacher auto-fill & printable PDF.',
      hi: 'राजस्थान विद्यालयों के लिए 5E मॉडल (Engage, Explore, Explain, Elaborate, Evaluate) दैनिक पाठ योजना तैयार करें व PDF डाउनलोड करें।',
    },
    schemaType: 'WebApplication',
    departmentRef: { en: 'NCERT / RSCERT Udaipur 5E Pedagogical Lesson Plan Standard', hi: 'NCERT / RSCERT उदयपुर 5E दैनिक पाठ योजना मानक' },
    overviewEn: [
      'Under RSCERT Udaipur and Rajasthan Education Department classroom supervision guidelines, teachers maintain structured daily lesson plans aligned with Learning Outcomes (LOs) and the constructivist 5E teaching cycle: Engage, Explore, Explain, Elaborate, and Evaluate. The ShalaSahayak Lesson Plan Maker turns this daily paperwork into a crisp, 2-minute workflow.',
      'Select your name directly from the Local Data Hub, enter Class, Subject, Chapter/Topic, Learning Outcomes, and Teaching-Learning Material (TLM), fill or customize the 5E classroom stages, and export a neat A4 Teacher Diary / Lesson Plan PDF ready for inspection or classroom folders.',
    ],
    overviewHi: [
      'RSCERT उदयपुर एवं राजस्थान शिक्षा विभाग के शिक्षण मानकों के अनुसार शिक्षकों को सीखने के प्रतिफल (Learning Outcomes) तथा रचनात्मक 5E मॉडल (संलग्न, अन्वेषण, व्याख्या, विस्तार, मूल्यांकन) पर आधारित दैनिक पाठ योजना संधारित करनी होती है। शाला सहायक पाठ योजना मेकर इस कार्य को अत्यंत सरल व व्यवस्थित बना देता है।',
      'लोकल डेटाबेस से अपना नाम चुनें, कक्षा, विषय, प्रकरण, शिक्षण सहायक सामग्री (TLM) और 5E चरण भरकर तुरंत निरीक्षण-योग्य A4 पाठ योजना PDF प्राप्त करें।',
    ],
    prereqEn: [
      'Class, Subject, Textbook Chapter/Topic, and Period Duration (35–40 minutes).',
      'Targeted RSCERT Learning Outcome code or statement and TLM / Black-board aids.',
    ],
    prereqHi: [
      'कक्षा, विषय, पाठ/प्रकरण तथा कालांश अवधि (35–40 मिनट)।',
      'लक्षित सीखने का प्रतिफल (Learning Outcome) और शिक्षण सहायक सामग्री (TLM)।',
    ],
    steps: [
      {
        heading: { en: 'Step 1: Auto-Fill Teacher & Class Header', hi: 'चरण 1: शिक्षक व कक्षा विवरण भरें' },
        body: {
          en: 'Pick your teacher profile from the Local Data Hub (or enter Name & School) and specify Class, Subject, Date, and Topic.',
          hi: 'लोकल डेटाबेस से अपना नाम चुनें तथा कक्षा, विषय, दिनांक व प्रकरण दर्ज करें।',
        },
      },
      {
        heading: { en: 'Step 2: Define Learning Outcomes & TLM', hi: 'चरण 2: सीखने के प्रतिफल व TLM लिखें' },
        body: {
          en: 'Specify clear measurable learning outcomes, previous knowledge check, and classroom aids such as charts, models, ICT smart board, or textbook diagrams.',
          hi: 'स्पष्ट सीखने के प्रतिफल, पूर्व ज्ञान परीक्षण और प्रयुक्त सहायक सामग्री (चार्ट, मॉडल, स्मार्ट बोर्ड आदि) का उल्लेख करें।',
        },
      },
      {
        heading: { en: 'Step 3: Complete the 5E Instructional Stages', hi: 'चरण 3: 5E शिक्षण चरण पूर्ण करें' },
        body: {
          en: 'Customize Engage (warm-up question), Explore (hands-on activity), Explain (core concept), Elaborate (real-life application), and Evaluate (quick oral/written check & homework).',
          hi: 'संलग्न (Engage), अन्वेषण (Explore), व्याख्या (Explain), विस्तार (Elaborate) और मूल्यांकन (Evaluate) एवं गृहकार्य बिंदु दर्ज करें।',
        },
      },
      {
        heading: { en: 'Step 4: Export Printable Teacher Diary PDF', hi: 'चरण 4: शिक्षक डायरी PDF निर्यात करें' },
        body: {
          en: 'Click PDF Download or Hindi Print to generate a formatted single-page A4 Lesson Plan with Teacher and Principal sign-off lines.',
          hi: 'शिक्षक एवं संस्थाप्रधान हस्ताक्षर पंक्ति सहित एक-पृष्ठ A4 पाठ योजना PDF या हिंदी प्रिंट डाउनलोड करें।',
        },
      },
    ],
    rulesEn: [
      'Aligned with NEP 2020 and RSCERT Udaipur competency-based learning outcomes.',
      'Supports both English-medium (MGGS) and Hindi-medium Rajasthan Government schools.',
    ],
    rulesHi: [
      'राष्ट्रीय शिक्षा नीति 2020 एवं RSCERT उदयपुर दक्षता-आधारित शिक्षण के अनुरूप।',
      'महात्मा गांधी अंग्रेज़ी माध्यम (MGGS) और हिंदी माध्यम दोनों विद्यालयों के लिए उपयुक्त।',
    ],
    faqs: [
      {
        question: { en: 'Is this Lesson Plan format suitable for MGGS (Mahatma Gandhi English Medium Schools)?', hi: 'क्या यह पाठ योजना प्रारूप महात्मा गांधी अंग्रेज़ी माध्यम विद्यालयों (MGGS) के लिए उपयुक्त है?' },
        answer: {
          en: 'Yes! Use English mode (EN) for crisp MGGS 5E Lesson Plan PDFs or Hindi mode (HI) for Hindi-medium government schools.',
          hi: 'हाँ! MGGS के लिए अंग्रेज़ी मोड (EN) तथा हिंदी माध्यम विद्यालयों के लिए हिंदी मोड (HI) में PDF प्रिंट निकाल सकते हैं।',
        },
      },
      {
        question: { en: 'What are the 5 stages in the 5E Lesson Plan model?', hi: '5E पाठ योजना मॉडल के 5 चरण कौन-से हैं?' },
        answer: {
          en: 'The five stages are Engage (hook & prior knowledge), Explore (student inquiry/activity), Explain (concept teaching), Elaborate (extension & practice), and Evaluate (formative check & homework).',
          hi: 'इसके 5 चरण हैं: Engage (संलग्न करना), Explore (अन्वेषण), Explain (व्याख्या), Elaborate (विस्तार) और Evaluate (मूल्यांकन)।',
        },
      },
      {
        question: { en: 'Can I also prepare my School Timetable on ShalaSahayak?', hi: 'क्या मैं शाला सहायक पर विद्यालय समय-सारणी भी बना सकता हूँ?' },
        answer: {
          en: 'Yes, use the School Time Table Maker linked below to generate teacher-wise and class-wise timetables.',
          hi: 'हाँ, नीचे दिए गए समय-सारणी मेकर से शिक्षकवार व कक्षावार समय-सारणी PDF बना सकते हैं।',
        },
      },
    ],
    related: [
      { label: { en: 'School Time Table Maker', hi: 'समय-सारणी मेकर' }, href: getWorkspaceHref('timetable'), tag: { en: 'PEEO', hi: 'पीईईओ' } },
      { label: { en: 'Shivira Monthly Activities', hi: 'मासिक शिविरा गतिविधियां' }, href: getWorkspaceHref('shivira-activities'), tag: { en: 'Shivira', hi: 'शिविरा' } },
      { label: { en: 'Official Application Maker', hi: 'प्रार्थना-पत्र मेकर' }, href: getWorkspaceHref('application-maker'), tag: { en: 'Useful', hi: 'उपयोगी' } },
      { label: { en: 'Teacher Desk Hub', hi: 'शिक्षक डेस्क' }, href: getSubdomainHref('teacher'), tag: { en: 'Desk', hi: 'डेस्क' } },
    ],
  },
  'fixation-form': {
    title: {
      en: 'Rajasthan Pay Fixation Form & Option Proforma Maker (PDF)',
      hi: 'राजस्थान वेतन स्थिरीकरण फॉर्म एवं विकल्प प्रपत्र मेकर (PDF)',
    },
    seoDesc: {
      en: 'Prepare official Rajasthan Pay Fixation Proforma & Option Forms for Probation Confirmation, 9/18/27 ACP, or DPC Promotion with auto Local DB fill and PDF print.',
      hi: 'परिवीक्षाकाल स्थायीकरण, 9/18/27 ACP या DPC पदोन्नति हेतु आधिकारिक राजस्थान वेतन स्थिरीकरण प्रपत्र व विकल्प फॉर्म PDF तैयार करें।',
    },
    schemaType: 'WebApplication',
    departmentRef: { en: 'Rajasthan Civil Services (Revised Pay) Rules 2017 — Fixation Proforma', hi: 'राजस्थान सिविल सेवा (संशोधित वेतन) नियम 2017 — स्थिरीकरण प्रपत्र' },
    overviewEn: [
      'Every Probation Confirmation, 9/18/27-year ACP Selection Grade, or DPC Promotion case in Rajasthan requires a formal Pay Fixation Proforma & Employee Option Form signed by the employee and countersigned by the DDO/PEEO before treasury audit and service book entry.',
      'This tool auto-fills Employee ID, Name, Post, DOB, Date of Joining, and Current Pay Level directly from your Local Data Hub (leaving any missing field blank), computes the proposed Pay Matrix cell, and outputs a clean, official Fixation Statement PDF ready for filing alongside your Due/Drawn Arrear Sheet.',
    ],
    overviewHi: [
      'राजस्थान में परिवीक्षाकाल स्थायीकरण, 9/18/27 वर्षीय ACP चयनित वेतनमान या DPC पदोन्नति के प्रत्येक प्रकरण में कार्मिक व डीडीओ द्वारा हस्ताक्षरित आधिकारिक वेतन स्थिरीकरण प्रपत्र (Fixation Proforma) एवं विकल्प प्रपत्र सेवा पुस्तिका व बिल के साथ संलग्न करना अनिवार्य होता है।',
      'यह टूल लोकल डेटाबेस से कार्मिक विवरण स्वतः भरता है, प्रस्तावित पे-मैट्रिक्स सेल की पुष्टि करता है और सेवा पुस्तिका व कोषागार हेतु मानक स्थिरीकरण प्रपत्र PDF तैयार करता है।',
    ],
    prereqEn: [
      'Sanction Order Number & Date (Confirmation / ACP / DPC order).',
      'Employee details (ID, Post, DOB, Joining Date, Existing Pay Level & Basic Pay).',
      'Proposed Pay Matrix Level, Effective Date, and Date of Next Annual Increment (DNI).',
    ],
    prereqHi: [
      'स्वीकृति आदेश क्रमांक व दिनांक (स्थायीकरण / ACP / DPC आदेश)।',
      'कार्मिक विवरण (ID, पद, जन्मतिथि, कार्यग्रहण तिथि, वर्तमान पे-लेवल व मूल वेतन)।',
      'प्रस्तावित पे-लेवल, प्रभावी तिथि तथा आगामी वार्षिक वेतन वृद्धि तिथि (DNI)।',
    ],
    steps: [
      {
        heading: { en: 'Step 1: Select Employee & Fixation Event Type', hi: 'चरण 1: कार्मिक व स्थिरीकरण प्रकार चुनें' },
        body: {
          en: 'Pick the employee from your Local Data Hub and choose Probation Confirmation, ACP (9/18/27), or DPC Promotion.',
          hi: 'लोकल डेटाबेस से कार्मिक चुनें और परिवीक्षाकाल स्थायीकरण, ACP (9/18/27) या DPC पदोन्नति विकल्प चुनें।',
        },
      },
      {
        heading: { en: 'Step 2: Enter Order Reference, Existing Pay & Proposed Pay', hi: 'चरण 2: आदेश संदर्भ, पूर्व वेतन व प्रस्तावित वेतन भरें' },
        body: {
          en: 'Fill in Order No., Order Date, Effective Fixation Date, Old Pay Level/Basic, and New Pay Matrix Level/Basic along with the Date of Next Increment (1 July).',
          hi: 'आदेश क्रमांक, दिनांक, प्रभावी स्थिरीकरण तिथि, पूर्व वेतन एवं नया पे-मैट्रिक्स लेवल व मूल वेतन तथा आगामी वेतन वृद्धि तिथि (1 जुलाई) भरें।',
        },
      },
      {
        heading: { en: 'Step 3: Verify Declaration & Export Signed Proforma PDF', hi: 'चरण 3: घोषणा जांचें व प्रपत्र PDF निर्यात करें' },
        body: {
          en: 'Preview the formal fixation statement with employee undertaking and DDO verification block, then export to PDF or Bilingual Hindi Print.',
          hi: 'कार्मिक घोषणा व डीडीओ सत्यापन ब्लॉक सहित प्रपत्र का पूर्वावलोकन करें और PDF या हिंदी प्रिंट निकालें।',
        },
      },
    ],
    rulesEn: [
      'Attach a copy of the official confirmation/ACP/DPC order and service book page copy with the fixation form.',
      'For arrears arising from retrospective fixation, pair this form with the Auto Fixation Arrear Calculator PDF.',
    ],
    rulesHi: [
      'स्थिरीकरण प्रपत्र के साथ स्वीकृति आदेश व सेवा पुस्तिका की प्रमाणित प्रति संलग्न करें।',
      'पूर्व तिथि से स्थिरीकरण पर देय एरियर हेतु ऑटो फ़िक्सेशन एरियर कैलकुलेटर से देय-आहरित शीट साथ लगाएँ।',
    ],
    faqs: [
      {
        question: { en: 'What is the difference between Fixation Form Maker and Salary Arrear Maker?', hi: 'फ़िक्सेशन फॉर्म मेकर और वेतन एरियर मेकर में क्या अंतर है?' },
        answer: {
          en: 'The Fixation Form Maker generates the official Pay Fixation Statement & Option Proforma for the service book, whereas the Salary Arrear Maker computes the month-by-month Due & Drawn cash arrear table.',
          hi: 'फ़िक्सेशन फॉर्म मेकर सेवा पुस्तिका हेतु आधिकारिक वेतन स्थिरीकरण प्रपत्र बनाता है, जबकि वेतन एरियर मेकर माहवार देय-आहरित अंतर राशि की एरियर शीट तैयार करता है।',
        },
      },
      {
        question: { en: 'Does it support both Probation Confirmation and 9/18/27 ACP fixation?', hi: 'क्या यह परिवीक्षाकाल स्थायीकरण और 9/18/27 ACP दोनों का समर्थन करता है?' },
        answer: {
          en: 'Yes. You can switch between Probation Confirmation, ACP Selection Grade, and DPC Promotion modes seamlessly.',
          hi: 'हाँ। आप परिवीक्षाकाल स्थायीकरण, ACP चयनित वेतनमान और DPC पदोन्नति तीनों के लिए प्रपत्र बना सकते हैं।',
        },
      },
      {
        question: { en: 'Will unavailable employee fields stay blank?', hi: 'क्या अनुपस्थित कार्मिक फ़ील्ड रिक्त रहेंगे?' },
        answer: {
          en: 'Yes, any attribute missing from your uploaded Local DB record remains cleanly blank for manual verification.',
          hi: 'हाँ, लोकल डेटाबेस में अनुपस्थित कोई भी कॉलम सत्यापन हेतु पूर्णतः रिक्त रहेगा।',
        },
      },
    ],
    related: [
      { label: { en: 'Auto Fixation Arrear Calculator', hi: 'वेतन एरियर मेकर' }, href: getWorkspaceHref('fixation'), tag: { en: 'Teacher', hi: 'शिक्षक' } },
      { label: { en: 'PEEO Annual Increment Maker', hi: 'वार्षिक वेतन वृद्धि आदेश' }, href: getWorkspaceHref('increment'), tag: { en: 'PEEO', hi: 'पीईईओ' } },
      { label: { en: '8th Pay Salary Calculator', hi: '8वां वेतन कैलकुलेटर' }, href: getWorkspaceHref('eighth-cpc'), tag: { en: 'Teacher', hi: 'शिक्षक' } },
      { label: { en: 'Teacher Desk Hub', hi: 'शिक्षक डेस्क' }, href: getSubdomainHref('teacher'), tag: { en: 'Desk', hi: 'डेस्क' } },
    ],
  },
  'exam-board-seating': {
    title: {
      en: 'RBSE Board Exam Seating Arrangement Maker (Zig-Zag Anti-Copying PDF)',
      hi: 'बोर्ड परीक्षा बैठक व्यवस्था मेकर (ज़िग-ज़ैग सीटिंग प्लान PDF)',
    },
    seoDesc: {
      en: 'Generate anti-copying zig-zag RBSE Class 10, 12, 8 & 5 Board Exam Room Seating Plans automatically from roll ranges or Local DB with door-notice PDF export.',
      hi: 'राजस्थान बोर्ड (कक्षा 5, 8, 10, 12) परीक्षा हेतु रोल नंबर रेंज या लोकल डेटाबेस से स्वतः ज़िग-ज़ैग बैठक व्यवस्था चार्ट व कक्ष स्लिप PDF तैयार करें।',
    },
    schemaType: 'WebApplication',
    departmentRef: { en: 'RBSE Ajmer & DIET Board Examination Centre Guidelines', hi: 'माध्यमिक शिक्षा बोर्ड (RBSE) एवं डाइट परीक्षा केंद्र निर्देश' },
    overviewEn: [
      'Exam Centre Superintendents and Exam In-charges across Rajasthan need accurate, tamper-proof room seating charts for RBSE Class 10/12 and DIET Class 5/8 Board Examinations. Standard seating requires 24 examinees per room arranged in an anti-copying zig-zag (serpentine) roll-number sequence across columns so consecutive roll numbers never sit side-by-side.',
      'The ShalaSahayak Board Seating Arrangement Maker computes the complete room-by-room matrix in seconds. Enter your starting Roll Number, total candidates (or import students straight from your Local Data Hub), room count, rows and columns per room, and instantly print A4 room charts and main gate summary sheets.',
    ],
    overviewHi: [
      'राजस्थान माध्यमिक शिक्षा बोर्ड (कक्षा 10 व 12) एवं डाइट (कक्षा 5 व 8) बोर्ड परीक्षा केंद्रों पर केंद्राधीक्षक व परीक्षा प्रभारी को नकल-रोधी ज़िग-ज़ैग क्रम में कक्षवार बैठक व्यवस्था चार्ट तैयार करना होता है। सामान्यतः प्रति कक्ष 24 परीक्षार्थियों को स्तंभों में सर्पिलाकार (Zig-Zag) क्रम में बैठाया जाता है ताकि क्रमागत रोल नंबर आमने-सामने या पास-पास न आएँ।',
      'शाला सहायक बोर्ड बैठक व्यवस्था मेकर प्रारंभिक रोल नंबर या लोकल डेटाबेस से सेकंडों में सभी कक्षों की ज़िग-ज़ैग बैठक योजना, कक्ष द्वार पर्ची और मुख्य नोटिस बोर्ड सारांश PDF तैयार कर देता है।',
    ],
    prereqEn: [
      'RBSE/DIET Centre Code, Exam Name, Subject/Date, and Roll Number Range (or Student list in Local DB).',
      'Number of examination rooms and standard rows × columns per room (e.g., 6 rows × 4 columns = 24 seats).',
    ],
    prereqHi: [
      'परीक्षा केंद्र कोड, परीक्षा का नाम, विषय/दिनांक और रोल नंबर श्रृंखला (या लोकल डेटाबेस विद्यार्थी सूची)।',
      'परीक्षा कक्षों की संख्या तथा प्रति कक्ष पंक्तियाँ व स्तंभ (जैसे 6 पंक्ति × 4 स्तंभ = 24 सीटें)।',
    ],
    steps: [
      {
        heading: { en: 'Step 1: Enter Centre Details & Roll Number Source', hi: 'चरण 1: केंद्र विवरण व रोल नंबर स्रोत चुनें' },
        body: {
          en: 'Enter Centre Name/Code, Exam Title, and either a continuous Roll Number range or click Sync from Local DB to pull real roll numbers and student names.',
          hi: 'परीक्षा केंद्र का नाम/कोड व परीक्षा शीर्षक भरें। रोल नंबर रेंज दर्ज करें या लोकल डेटाबेस से वास्तविक छात्र रोल नंबर सिंक करें।',
        },
      },
      {
        heading: { en: 'Step 2: Configure Room Capacity & Zig-Zag Layout', hi: 'चरण 2: कक्ष क्षमता व ज़िग-ज़ैग लेआउट सेट करें' },
        body: {
          en: 'Set rows and columns per room (default 6×4 = 24 per room as per RBSE norms). The serpentine zig-zag algorithm alternates top-to-bottom and bottom-to-top across columns automatically.',
          hi: 'आरबीएसई मानकों के अनुसार प्रति कक्ष पंक्ति व स्तंभ (डिफ़ॉल्ट 6×4 = 24) चुनें। ज़िग-ज़ैग एल्गोरिद्म स्वतः क्रम बदलते हुए सीटें आवंटित कर देता है।',
        },
      },
      {
        heading: { en: 'Step 3: Inspect Room-by-Room Matrix & Export PDF', hi: 'चरण 3: कक्षवार मैट्रिक्स जांचें व PDF डाउनलोड करें' },
        body: {
          en: 'Preview every room’s desk grid and the consolidated Centre Summary table, then click PDF or Print to paste clean charts outside each room door.',
          hi: 'प्रत्येक कक्ष की बेंच ग्रिड और केंद्र सारांश तालिका का मिलान कर कक्ष के बाहर चस्पा करने हेतु PDF या हिंदी प्रिंट निकालें।',
        },
      },
    ],
    rulesEn: [
      'Standard RBSE norm allocates 24 candidates per room (1 candidate per single desk or opposite ends of a long bench).',
      'Keep one copy on the Exam Centre Notice Board and one copy on each room door before entry bell.',
    ],
    rulesHi: [
      'माध्यमिक शिक्षा बोर्ड के मानकों के अनुसार प्रति कक्ष सामान्यतः 24 परीक्षार्थी बैठाए जाते हैं।',
      'प्रवेश घंटी से पूर्व केंद्र मुख्य सूचना पट्ट व प्रत्येक कक्ष के द्वार पर बैठक चार्ट चस्पा करें।',
    ],
    faqs: [
      {
        question: { en: 'Why is zig-zag (serpentine) seating used in RBSE Board Exams?', hi: 'बोर्ड परीक्षा में ज़िग-ज़ैग (सर्पिलाकार) बैठक व्यवस्था क्यों अपनाई जाती है?' },
        answer: {
          en: 'Zig-zag ordering prevents adjacent roll numbers from sitting right next to each other across columns and makes invigilator question-paper distribution fast and systematic.',
          hi: 'ज़िग-ज़ैग क्रम से क्रमागत रोल नंबर एक-दूसरे के बगल में नहीं बैठते और वीक्षक के लिए प्रश्न-पत्र वितरण व जाँच अत्यंत व्यवस्थित रहती है।',
        },
      },
      {
        question: { en: 'Can I also make dual-class shared bench seating for Half-Yearly/Annual local exams?', hi: 'क्या मैं अर्द्धवार्षिक व वार्षिक स्थानीय परीक्षाओं हेतु दो-कक्षा संयुक्त बेंच प्लान भी बना सकता हूँ?' },
        answer: {
          en: 'Yes! Switch to the Local Exam Seating Arrangement page linked below to pair two different classes on each shared bench automatically.',
          hi: 'हाँ! नीचे दिए गए स्थानीय परीक्षा बैठक व्यवस्था पृष्ठ पर जाकर प्रत्येक बेंच पर दो अलग-अलग कक्षाओं के छात्रों को स्वतः बैठा सकते हैं।',
        },
      },
      {
        question: { en: 'Does it work with my uploaded ShalaDarpan student list?', hi: 'क्या यह मेरी अपलोड की गई शाला दर्पण विद्यार्थी सूची के साथ कार्य करता है?' },
        answer: {
          en: 'Yes, click Sync from Local DB to populate actual roll numbers cleanly without retyping.',
          hi: 'हाँ, लोकल डेटाबेस से एक क्लिक में सभी वास्तविक रोल नंबर लोड हो जाते हैं।',
        },
      },
    ],
    related: [
      { label: { en: 'Local Exam Seating Arrangement', hi: 'स्थानीय परीक्षा बैठक व्यवस्था' }, href: getWorkspaceHref('exam-local-seating'), tag: { en: 'Exam', hi: 'परीक्षा' } },
      { label: { en: 'Exam Duty Roster Maker', hi: 'वीक्षक ड्यूटी रोस्टर' }, href: getWorkspaceHref('exam-duty-roster'), tag: { en: 'Exam', hi: 'परीक्षा' } },
      { label: { en: 'Exam Percentage & CCE Grade', hi: 'परीक्षा प्रतिशत व ग्रेड' }, href: getCalculatorHref('exam-grade'), tag: { en: 'Calc', hi: 'कैलकुलेटर' } },
      { label: { en: 'Exam Desk Hub', hi: 'परीक्षा डेस्क' }, href: getSubdomainHref('exam'), tag: { en: 'Desk', hi: 'डेस्क' } },
    ],
  },
  'exam-local-seating': {
    title: {
      en: 'Local Exam Seating Arrangement Maker (Dual-Class Shared Bench PDF)',
      hi: 'स्थानीय परीक्षा बैठक व्यवस्था मेकर (दो-कक्षा संयुक्त बेंच PDF)',
    },
    seoDesc: {
      en: 'Auto-pair two different classes (e.g., Class 9 + Class 11) on shared benches for Rajasthan Half-Yearly and Annual school exams with printable room charts.',
      hi: 'अर्द्धवार्षिक व वार्षिक विद्यालय परीक्षाओं के लिए एक बेंच पर दो अलग कक्षाओं (जैसे कक्षा 9 + 11) की संयुक्त बैठक योजना PDF तैयार करें।',
    },
    schemaType: 'WebApplication',
    departmentRef: { en: 'Rajasthan Local Half-Yearly & Annual School Exam Norms', hi: 'राजस्थान स्थानीय अर्द्धवार्षिक एवं वार्षिक परीक्षा व्यवस्था' },
    overviewEn: [
      'During Half-Yearly and Annual school examinations (Classes I–IX and XI), Rajasthan schools commonly seat two students from different classes on opposite sides of the same bench—for example, Class IX on the left seat and Class XI on the right seat—so students taking the same question paper never share a desk.',
      'The ShalaSahayak Local Exam Seating Arrangement Maker automatically pairs Class A (Left) and Class B (Right) roll numbers across rooms and benches, supports direct import from your Local Data Hub student register, and exports crisp printable room seating charts in PDF.',
    ],
    overviewHi: [
      'अर्द्धवार्षिक एवं वार्षिक स्थानीय परीक्षाओं (कक्षा 1 से 9 एवं 11) में एक ही बेंच पर दो अलग-अलग कक्षाओं के विद्यार्थियों (जैसे बाएँ कक्षा 9 और दाएँ कक्षा 11) को बैठाया जाता है ताकि समान प्रश्न-पत्र वाले छात्र एक साथ न बैठें।',
      'शाला सहायक स्थानीय परीक्षा बैठक मेकर लोकल डेटाबेस से स्वतः बाएँ व दाएँ कक्षाओं के रोल नंबर जोड़े बनाकर कक्षवार बेंच चार्ट PDF तैयार करता है।',
    ],
    prereqEn: [
      'Two paired classes (Class A Left Seat & Class B Right Seat) with student counts or Local DB student lists.',
      'Room count and benches per room.',
    ],
    prereqHi: [
      'दो चयनित कक्षाएँ (बायाँ व दायाँ वर्ग) और छात्रों की संख्या या लोकल डेटाबेस सूची।',
      'कक्षों की संख्या तथा प्रति कक्ष बेंच संख्या।',
    ],
    steps: [
      {
        heading: { en: 'Step 1: Select Class A (Left) & Class B (Right)', hi: 'चरण 1: बायाँ वर्ग (कक्षा A) व दायाँ वर्ग (कक्षा B) चुनें' },
        body: {
          en: 'Choose the two classes sharing benches (e.g., Class 9 & Class 11 or Class 6 & Class 7) and sync their students from your Local Data Hub or enter roll ranges.',
          hi: 'बेंच साझा करने वाली दो कक्षाएँ (जैसे कक्षा 9 व 11) चुनें और लोकल डेटाबेस से छात्र लोड करें या रोल नंबर रेंज भरें।',
        },
      },
      {
        heading: { en: 'Step 2: Set Benches per Room & Generate Plan', hi: 'चरण 2: प्रति कक्ष बेंच संख्या तय करें' },
        body: {
          en: 'Enter available benches per room (e.g., 12 or 15 benches = 24–30 students). The tool balances both classes automatically across all rooms.',
          hi: 'प्रति कक्ष उपलब्ध बेंच संख्या भरें (जैसे 12 या 15 बेंच)। टूल दोनों कक्षाओं को सभी कक्षों में स्वतः वितरित कर देता है।',
        },
      },
      {
        heading: { en: 'Step 3: Print Room Charts & Summary PDF', hi: 'चरण 3: कक्ष चार्ट व सारांश PDF प्रिंट करें' },
        body: {
          en: 'Download the clean bench-by-bench PDF or Bilingual Hindi Print sheet for room doors and invigilator folders.',
          hi: 'कक्ष द्वार व वीक्षक फ़ोल्डर के लिए बेंच-वार बैठक योजना PDF या हिंदी प्रिंट डाउनलोड करें।',
        },
      },
    ],
    rulesEn: [
      'Always pair classes with non-identical question papers on shared benches.',
      'Verify total examinee count matches the ShalaDarpan attendance register before exam morning.',
    ],
    rulesHi: [
      'एक बेंच पर सदैव भिन्न प्रश्न-पत्र वाली दो कक्षाओं के छात्रों को ही बैठाएँ।',
      'परीक्षा से पूर्व कुल परीक्षार्थी संख्या का शाला दर्पण नामांकन से मिलान अवश्य करें।',
    ],
    faqs: [
      {
        question: { en: 'What if Class A has more students than Class B?', hi: 'यदि कक्षा A में कक्षा B की तुलना में अधिक विद्यार्थी हों तो क्या होगा?' },
        answer: {
          en: 'Once the smaller class finishes, remaining students of the larger class are placed one per bench automatically so same-class students never share a desk.',
          hi: 'छोटी कक्षा समाप्त होने के बाद शेष छात्रों को एक बेंच पर एक ही छात्र के क्रम में बैठाया जाता है ताकि समान कक्षा के छात्र साथ न बैठें।',
        },
      },
      {
        question: { en: 'Can I export room seating charts as PDF?', hi: 'क्या मैं कक्ष बैठक चार्ट PDF में डाउनलोड कर सकता हूँ?' },
        answer: {
          en: 'Yes, click PDF Download or Hindi Print for clean room-wise seating sheets.',
          hi: 'हाँ, एक क्लिक में कक्षवार बैठक चार्ट PDF या हिंदी प्रिंट प्राप्त होता है।',
        },
      },
    ],
    related: [
      { label: { en: 'Board Exam Seating Plan', hi: 'बोर्ड बैठक व्यवस्था' }, href: getWorkspaceHref('exam-board-seating'), tag: { en: 'Exam', hi: 'परीक्षा' } },
      { label: { en: 'Exam Duty Roster Maker', hi: 'वीक्षक ड्यूटी रोस्टर' }, href: getWorkspaceHref('exam-duty-roster'), tag: { en: 'Exam', hi: 'परीक्षा' } },
      { label: { en: 'SD Marks Auto Update', hi: 'शालादर्पण अंक अपडेट' }, href: getWorkspaceHref('sd-marks'), tag: { en: 'SD Tools', hi: 'शालादर्पण' } },
      { label: { en: 'Exam Desk Hub', hi: 'परीक्षा डेस्क' }, href: getSubdomainHref('exam'), tag: { en: 'Desk', hi: 'डेस्क' } },
    ],
  },
  'exam-duty-roster': {
    title: {
      en: 'Exam Invigilator & Reliever Duty Roster Maker (Zero-Clash PDF)',
      hi: 'परीक्षा वीक्षक एवं रिलीवर ड्यूटी रोस्टर मेकर (PDF आदेश)',
    },
    seoDesc: {
      en: 'Auto-rotate exam invigilators and relievers across dates and rooms without clashes or repeat room bias. Syncs with Local Staff DB and exports signed Duty Order PDF.',
      hi: 'परीक्षा तिथियों व कक्षों के लिए बिना टकराव स्वचालित वीक्षक व रिलीवर ड्यूटी रोस्टर बनाएँ और हस्ताक्षर-युक्त आदेश PDF डाउनलोड करें।',
    },
    schemaType: 'WebApplication',
    departmentRef: { en: 'RBSE & School Exam Invigilation Rotation Norms', hi: 'बोर्ड व विद्यालय परीक्षा वीक्षण कार्य वितरण नियम' },
    overviewEn: [
      'Assigning fair, zero-clash invigilation and reliever duties across multiple exam dates and rooms is a sensitive administrative task. Under RBSE and Directorate norms, invigilators should rotate rooms daily so the same teacher is not repeatedly posted in the same room, and subject teachers should avoid invigilating their own board paper.',
      'The ShalaSahayak Exam Duty Roster Maker pulls your teaching staff straight from the Local Data Hub, rotates teachers fairly across rooms and shifts across all exam dates, reserves relievers automatically, and produces an official signed-ready Invigilation Duty Order PDF.',
    ],
    overviewHi: [
      'परीक्षा के दौरान सभी कक्षों व तिथियों के लिए निष्पक्ष एवं टकराव-रहित वीक्षक व रिलीवर ड्यूटी लगाना संवेदनशील कार्य है। विभागीय निर्देशानुसार एक ही वीक्षक को प्रतिदिन समान कक्ष न देकर चक्रीय (Rotation) पद्धति से ड्यूटी लगाई जानी चाहिए।',
      'शाला सहायक परीक्षा ड्यूटी रोस्टर मेकर लोकल डेटाबेस से स्टाफ़ लोड कर सभी परीक्षा तिथियों व कक्षों में स्वचालित चक्रीय वीक्षक व रिलीवर ड्यूटी चार्ट और आधिकारिक आदेश PDF तैयार करता है।',
    ],
    prereqEn: [
      'Available Invigilator staff list (auto-synced from Local Data Hub).',
      'Exam dates/shifts and total active examination rooms.',
    ],
    prereqHi: [
      'उपलब्ध वीक्षक कार्मिक सूची (लोकल डेटाबेस से स्वतः सिंक)।',
      'परीक्षा तिथियाँ/पारियाँ और सक्रिय परीक्षा कक्षों की संख्या।',
    ],
    steps: [
      {
        heading: { en: 'Step 1: Sync Staff & Enter Exam Dates/Rooms', hi: 'चरण 1: स्टाफ़ सिंक करें व परीक्षा तिथियाँ भरें' },
        body: {
          en: 'Load teachers from Local DB, enter the active exam room numbers, and list your exam dates or shifts.',
          hi: 'लोकल डेटाबेस से शिक्षकों को लोड करें तथा परीक्षा कक्ष संख्या और परीक्षा तिथियाँ दर्ज करें।',
        },
      },
      {
        heading: { en: 'Step 2: Generate Auto-Rotating Zero-Clash Duty Matrix', hi: 'चरण 2: चक्रीय ड्यूटी मैट्रिक्स जनरेट करें' },
        body: {
          en: 'Click Generate Roster. The engine rotates teachers across rooms every exam day and assigns spare staff to Reliever / Reserve duty evenly.',
          hi: 'रोस्टर जनरेट करें दबाएँ। सिस्टम प्रतिदिन कक्ष बदलकर सभी शिक्षकों को समान रूप से वीक्षक व रिलीवर ड्यूटी आवंटित करता है।',
        },
      },
      {
        heading: { en: 'Step 3: Export Official Duty Order PDF', hi: 'चरण 3: आधिकारिक ड्यूटी आदेश PDF निर्यात करें' },
        body: {
          en: 'Download the Duty Roster PDF with acknowledgement signature columns for every staff member and Centre Superintendent sign-off.',
          hi: 'कार्मिक हस्ताक्षर कॉलम व केंद्राधीक्षक अनुमोदन सहित ड्यूटी आदेश PDF या हिंदी प्रिंट निकालें।',
        },
      },
    ],
    rulesEn: [
      'Ensure teachers whose own subject board paper is scheduled on a given day are swapped to Reserve/Office duty.',
      'Maintain signed duty attendance daily for RBSE remuneration bills.',
    ],
    rulesHi: [
      'जिस तिथि को संबंधित विषय की बोर्ड परीक्षा हो, उस विषय अध्यापक को उस कक्ष में वीक्षण से मुक्त रखें।',
      'पारिश्रमिक बिल हेतु प्रतिदिन हस्ताक्षरित ड्यूटी उपस्थिति सुरक्षित रखें।',
    ],
    faqs: [
      {
        question: { en: 'Does the roster avoid posting the same teacher in the same room every day?', hi: 'क्या रोस्टर प्रतिदिन एक ही शिक्षक को समान कक्ष में लगाने से बचता है?' },
        answer: {
          en: 'Yes. The cyclic rotation algorithm shifts room assignments automatically on every consecutive exam date.',
          hi: 'हाँ। चक्रीय रोटेशन एल्गोरिद्म प्रत्येक अगली परीक्षा तिथि पर कक्ष स्वतः बदल देता है।',
        },
      },
      {
        question: { en: 'How are Relievers assigned?', hi: 'रिलीवर ड्यूटी कैसे आवंटित होती है?' },
        answer: {
          en: 'After all active examination rooms receive an invigilator, remaining available staff are automatically assigned as Relievers / Reserve.',
          hi: 'सभी सक्रिय कक्षों में वीक्षक आवंटित होने के बाद शेष उपलब्ध कार्मिकों को स्वतः रिलीवर/रिज़र्व ड्यूटी दी जाती है।',
        },
      },
    ],
    related: [
      { label: { en: 'Board Exam Seating Plan', hi: 'बोर्ड बैठक व्यवस्था' }, href: getWorkspaceHref('exam-board-seating'), tag: { en: 'Exam', hi: 'परीक्षा' } },
      { label: { en: 'Local Exam Seating Plan', hi: 'स्थानीय परीक्षा बैठक' }, href: getWorkspaceHref('exam-local-seating'), tag: { en: 'Exam', hi: 'परीक्षा' } },
      { label: { en: 'Local Data Hub & Parser', hi: 'लोकल डेटाबेस हब' }, href: getWorkspaceHref('data-hub'), tag: { en: 'Data', hi: 'डेटा' } },
      { label: { en: 'Exam Desk Hub', hi: 'परीक्षा डेस्क' }, href: getSubdomainHref('exam'), tag: { en: 'Desk', hi: 'डेस्क' } },
    ],
  },
  'shivira-holidays': {
    title: {
      en: 'Rajasthan Shivira Annual Holidays & All Sundays Auto PDF Generator',
      hi: 'राजस्थान शिविरा वार्षिक अवकाश एवं सभी रविवार ऑटो PDF जनरेटर',
    },
    seoDesc: {
      en: 'Download a complete Rajasthan Shivira Annual Holiday Calendar PDF including EVERY Sunday of the year (52/53 Sundays), Gazetted Holidays, Summer & Winter vacations.',
      hi: 'पूरे वर्ष के सभी रविवार (52/53 रविवार), राजपत्रित अवकाश, ग्रीष्मकालीन व शीतकालीन अवकाश सहित संपूर्ण शिविरा अवकाश सूची PDF डाउनलोड करें।',
    },
    schemaType: 'WebApplication',
    departmentRef: { en: 'Directorate of Secondary Education Bikaner — Shivira Panchang', hi: 'माध्यमिक शिक्षा निदेशालय बीकानेर — शिविरा पंचांग' },
    overviewEn: [
      'Every academic year, Rajasthan school heads, MDM in-charges, and clerks need a consolidated master list of ALL school holidays—including every single Sunday of the year plus Gazetted holidays, Diwali/Mid-Term breaks, Winter Vacation, and Summer Vacation—to calculate exact monthly working days, MDM cooking-cost budgets, and attendance register closures.',
      'The ShalaSahayak Shivira Annual Holidays Generator programmatically enumerates all 52 or 53 Sundays for your chosen year (2026 or 2027), merges them chronologically with Rajasthan Shivira Gazetted Holidays and official school vacations, lets you filter by month or category, and exports a clean, notice-board-ready Full-Year Holiday PDF in one click.',
    ],
    overviewHi: [
      'प्रत्येक शैक्षणिक सत्र में राजस्थान के संस्थाप्रधानों, एमडीएम प्रभारियों व लिपिकों को पूरे वर्ष के सभी अवकाशों—जिसमें वर्ष के प्रत्येक रविवार (52/53 रविवार), राजपत्रित अवकाश, मध्यावधि (दीपावली), शीतकालीन व ग्रीष्मकालीन अवकाश शामिल हों—की एकीकृत सूची की आवश्यकता होती है ताकि सटीक कार्यदिवस व पोषाहार गणना की जा सके।',
      'शाला सहायक शिविरा वार्षिक अवकाश जनरेटर चयनित वर्ष के सभी रविवार स्वतः गणना कर राजस्थान शिविरा राजपत्रित व सत्रांत अवकाशों के साथ क्रमबद्ध करता है और एक क्लिक में प्रिंट-रेडी वार्षिक अवकाश PDF प्रदान करता है।',
    ],
    prereqEn: [
      'Select Calendar Year (2026 or 2027) and optionally add your District Collector’s 2 local holidays.',
      'Cross-verify moon-sighting festival dates against latest Rajasthan GAD notifications.',
    ],
    prereqHi: [
      'कैलेंडर वर्ष (2026 या 2027) चुनें तथा जिला कलेक्टर द्वारा घोषित 2 स्थानीय अवकाश जोड़ें।',
      'चाँद दिखने पर आधारित पर्वों की तिथि नवीनतम सामान्य प्रशासन विभाग आदेश से सत्यापित करें।',
    ],
    steps: [
      {
        heading: { en: 'Step 1: Choose Year (2026 / 2027) & Filter Options', hi: 'चरण 1: वर्ष (2026/2027) व फ़िल्टर चुनें' },
        body: {
          en: 'Select the year to automatically enumerate all 52/53 Sundays alongside Gazetted Holidays, Winter Break, Diwali Mid-Term, and Summer Vacation.',
          hi: 'वर्ष का चयन करते ही उस वर्ष के सभी 52/53 रविवार, राजपत्रित अवकाश, दीपावली, शीतकालीन व ग्रीष्मकालीन अवकाश स्वतः सूचीबद्ध हो जाते हैं।',
        },
      },
      {
        heading: { en: 'Step 2: Review Month-by-Month Working Days & Sundays', hi: 'चरण 2: माहवार रविवार व कार्यदिवस जांचें' },
        body: {
          en: 'Inspect the summary counters showing total Sundays, Gazetted Holidays, Vacation days, and exact remaining teaching days for MDM and register planning.',
          hi: 'सारांश कार्ड में कुल रविवार, राजपत्रित अवकाश, दीर्घ अवकाश और एमडीएम हेतु शेष कार्यदिवसों की सटीक संख्या देखें।',
        },
      },
      {
        heading: { en: 'Step 3: Export Full-Year Holidays + Sundays PDF', hi: 'चरण 3: संपूर्ण वर्ष अवकाश (रविवार सहित) PDF डाउनलोड करें' },
        body: {
          en: 'Click "Export All Holidays PDF" or "Hindi Print" to generate a crisp chronological A4 table suitable for your School Office Wall, Attendance Register cover, and Staff WhatsApp group.',
          hi: 'एक क्लिक में संपूर्ण वर्ष के सभी रविवार व अवकाशों की क्रमबद्ध A4 PDF या हिंदी प्रिंट निकालें।',
        },
      },
    ],
    rulesEn: [
      'Includes every calendar Sunday programmatically (never misses a 5th Sunday).',
      'Local Collector Holidays (2 per district) and Institution Head discretionary holidays (2 per session) can be noted separately.',
    ],
    rulesHi: [
      'वर्ष का प्रत्येक रविवार (5वें रविवार सहित) प्रोग्राम द्वारा सटीक रूप से सम्मिलित किया जाता है।',
      'जिला कलेक्टर द्वारा घोषित 2 स्थानीय अवकाश तथा संस्थाप्रधान के 2 ऐच्छिक अवकाश अलग से जोड़े जा सकते हैं।',
    ],
    faqs: [
      {
        question: { en: 'Does the exported PDF automatically include ALL Sundays of the entire year?', hi: 'क्या निर्यात PDF में पूरे वर्ष के सभी रविवार स्वतः शामिल होते हैं?' },
        answer: {
          en: 'Yes! Every single Sunday from January 1 to December 31 (52 or 53 Sundays) is automatically calculated and listed chronologically alongside Rajasthan Shivira holidays.',
          hi: 'हाँ! 1 जनवरी से 31 दिसंबर तक के सभी 52 या 53 रविवार स्वतः गणना होकर शिविरा अवकाशों के साथ क्रमवार PDF में शामिल होते हैं।',
        },
      },
      {
        question: { en: 'How does this help with Monthly MDM Working Day calculation?', hi: 'यह मासिक एमडीएम कार्यदिवस गणना में कैसे सहायक है?' },
        answer: {
          en: 'By filtering any month you immediately see exact Sundays and Gazetted holidays in that month, giving you the exact active MDM feeding days.',
          hi: 'किसी भी माह को फ़िल्टर करने पर उस माह के कुल रविवार व अवकाश तुरंत दिखते हैं, जिससे सटीक एमडीएम कार्यदिवस निकल आते हैं।',
        },
      },
      {
        question: { en: 'Where can I view Monthly Shivira Activities & Saturday No-Bag-Day themes?', hi: 'मासिक शिविरा गतिविधियाँ और शनिवार नो-बैग-डे थीम कहाँ देखें?' },
        answer: {
          en: 'Open the Shivira Monthly Activities Planner linked directly below.',
          hi: 'नीचे दिए गए मासिक शिविरा गतिविधियाँ प्लानर लिंक पर क्लिक करें।',
        },
      },
    ],
    related: [
      { label: { en: 'Shivira Monthly Activities', hi: 'मासिक शिविरा गतिविधियां' }, href: getWorkspaceHref('shivira-activities'), tag: { en: 'Shivira', hi: 'शिविरा' } },
      { label: { en: 'MDM / PM POSHAN Calculator', hi: 'एमडीएम कैलकुलेटर' }, href: getCalculatorHref('mdm'), tag: { en: 'MDM', hi: 'एमडीएम' } },
      { label: { en: 'Shivira Planning Guide', hi: 'शिविरा योजना गाइड' }, href: '/guide/shivira-panchang-monthly-school-planning', tag: { en: 'Guide', hi: 'गाइड' } },
      { label: { en: 'Shivira Desk Hub', hi: 'शिविरा डेस्क' }, href: getSubdomainHref('shivira'), tag: { en: 'Desk', hi: 'डेस्क' } },
    ],
  },
  'shivira-activities': {
    title: {
      en: 'Shivira Monthly Activities & Saturday No-Bag-Day Planner (PDF)',
      hi: 'शिविरा मासिक गतिविधियां एवं शनिवार नो-बैग-डे प्लानर (PDF)',
    },
    seoDesc: {
      en: 'Plan month-wise Rajasthan Shivira school activities, PTM, Amavasya SMC meetings, and 1st–5th Saturday No-Bag-Day themes with printable PDF schedules.',
      hi: 'राजस्थान शिविरा पंचांग के अनुसार माहवार विद्यालय गतिविधियां, पीटीएम, अमावस्या एसएमसी बैठक व शनिवार नो-बैग-डे थीम प्लानर PDF प्राप्त करें।',
    },
    schemaType: 'WebApplication',
    departmentRef: { en: 'Rajasthan Shivira Panchang & No-Bag-Day Circulars', hi: 'राजस्थान शिविरा पंचांग एवं नो-बैग-डे परिपत्र' },
    overviewEn: [
      'Rajasthan government schools follow a structured monthly co-curricular calendar defined by the Shivira Panchang—covering Praveshotsav, PTM, Amavasya SMC/SDMC meetings, Bal Sabha, National Days, and the five thematic No-Bag-Day Saturdays (Rajasthan ko Pahchano, Bhasha Kaushal Vikas, Khelega Rajasthan Badhega Rajasthan, Main Vaigyanik Banunga, and Bal Sabha Mere Apno ke Saath).',
      'Use this interactive planner to browse every month’s scheduled activities, assign house/activity in-charges, and export a neat monthly activity wall-chart PDF for your school notice board.',
    ],
    overviewHi: [
      'राजस्थान के राजकीय विद्यालय शिविरा पंचांग के अनुसार मासिक सह-शैक्षणिक गतिविधियाँ—प्रवेशोत्सव, पीटीएम, अमावस्या एसएमसी/एसडीएमसी बैठक, बाल सभा एवं पाँच शनिवार नो-बैग-डे थीम (राजस्थान को पहचानो, भाषा कौशल विकास, खेलेगा राजस्थान बढ़ेगा राजस्थान, मैं वैज्ञानिक बनूँगा, बाल सभा मेरे अपनों के साथ)—आयोजित करते हैं।',
      'इस प्लानर से किसी भी माह की गतिविधियाँ देखें और विद्यालय नोटिस बोर्ड हेतु मासिक कार्ययोजना PDF डाउनलोड करें।',
    ],
    prereqEn: [
      'Active academic month selection and school activity in-charge list.',
    ],
    prereqHi: [
      'सक्रिय शैक्षणिक माह का चयन एवं गतिविधि प्रभारियों की सूची।',
    ],
    steps: [
      {
        heading: { en: 'Step 1: Select Month in the Shivira Planner', hi: 'चरण 1: शिविरा प्लानर में माह चुनें' },
        body: {
          en: 'Pick any month from July to June to view mandatory Shivira observances, PTM windows, SMC meetings, and exams.',
          hi: 'जुलाई से जून तक किसी भी माह का चयन कर अनिवार्य शिविरा दिवस, पीटीएम, एसएमसी व परीक्षा कार्यक्रम देखें।',
        },
      },
      {
        heading: { en: 'Step 2: Review Saturday No-Bag-Day Themes (1st to 5th Saturday)', hi: 'चरण 2: शनिवार नो-बैग-डे थीम (प्रथम से पाँचवाँ शनिवार) देखें' },
        body: {
          en: 'Verify the exact activity theme for each Saturday of the month across Ankur, Pravesh, Disha, Kshitij, and Unnati student groups.',
          hi: 'अंकुर, प्रवेश, दिशा, क्षितिज और उन्नति छात्र समूहों हेतु प्रत्येक शनिवार की निर्धारित थीम जांचें।',
        },
      },
      {
        heading: { en: 'Step 3: Export Monthly Activity Chart PDF', hi: 'चरण 3: मासिक गतिविधि चार्ट PDF डाउनलोड करें' },
        body: {
          en: 'Print or download the PDF to display in the staff room and keep in your Co-Curricular Activity Register.',
          hi: 'स्टाफ़ कक्ष में चस्पा करने व गतिविधि पंजिका में रखने हेतु PDF या हिंदी प्रिंट निकालें।',
        },
      },
    ],
    rulesEn: [
      'Maintain photo and brief minutes in the No-Bag-Day Register every Saturday.',
      'Issue SMC/SDMC meeting notice at least 3 days prior to Amavasya.',
    ],
    rulesHi: [
      'प्रत्येक शनिवार की नो-बैग-डे गतिविधि का संक्षिप्त विवरण व फ़ोटो पंजिका में संधारित करें।',
      'अमावस्या एसएमसी बैठक की सूचना कम से कम 3 दिवस पूर्व जारी करें।',
    ],
    faqs: [
      {
        question: { en: 'What are the 5 Saturday No-Bag-Day themes in Rajasthan schools?', hi: 'राजस्थान विद्यालयों की 5 शनिवार नो-बैग-डे थीम कौन-सी हैं?' },
        answer: {
          en: '1st Saturday: Rajasthan ko Pahchano; 2nd Saturday: Bhasha Kaushal Vikas; 3rd Saturday: Khelega Rajasthan Badhega Rajasthan; 4th Saturday: Main Vaigyanik Banunga; 5th Saturday: Bal Sabha Mere Apno ke Saath.',
          hi: 'प्रथम शनिवार: राजस्थान को पहचानो; द्वितीय: भाषा कौशल विकास; तृतीय: खेलेगा राजस्थान बढ़ेगा राजस्थान; चतुर्थ: मैं वैज्ञानिक बनूँगा; पंचम: बाल सभा मेरे अपनों के साथ।',
        },
      },
      {
        question: { en: 'Can I download all yearly holidays including Sundays from here?', hi: 'क्या मैं यहीं से पूरे वर्ष के रविवार सहित अवकाश PDF डाउनलोड कर सकता हूँ?' },
        answer: {
          en: 'Yes, click the Annual Holidays + Sundays PDF page linked below.',
          hi: 'हाँ, नीचे दिए गए वार्षिक अवकाश (रविवार सहित) PDF पृष्ठ पर क्लिक करें।',
        },
      },
    ],
    related: [
      { label: { en: 'Annual Holidays + Sundays PDF', hi: 'वार्षिक अवकाश (रविवार सहित)' }, href: getWorkspaceHref('shivira-holidays'), tag: { en: 'Shivira', hi: 'शिविरा' } },
      { label: { en: 'Invitation Card Maker', hi: 'निमंत्रण पत्र मेकर' }, href: getWorkspaceHref('invitation-maker'), tag: { en: 'Useful', hi: 'उपयोगी' } },
      { label: { en: 'Lesson Plan Maker (5E)', hi: 'पाठ योजना मेकर' }, href: getWorkspaceHref('lesson-plan'), tag: { en: 'Teacher', hi: 'शिक्षक' } },
      { label: { en: 'Shivira Desk Hub', hi: 'शिविरा डेस्क' }, href: getSubdomainHref('shivira'), tag: { en: 'Desk', hi: 'डेस्क' } },
    ],
  },
  'sd-ict': {
    title: {
      en: 'ShalaDarpan Smart ICT Lab Auto Helper & Log PDF',
      hi: 'शाला दर्पण स्मार्ट ICT लैब ऑटो हेल्पर एवं लॉग PDF',
    },
    seoDesc: {
      en: 'Prepare daily ShalaDarpan Smart ICT Lab & Smart Classroom entry batches, copy safe autofill helper scripts, and export signed ICT Lab Register PDFs.',
      hi: 'शाला दर्पण स्मार्ट ICT लैब व स्मार्ट क्लास दैनिक प्रविष्टि बैच, हेल्पर स्क्रिप्ट और हस्ताक्षरित ICT लॉग रजिस्टर PDF तैयार करें।',
    },
    schemaType: 'WebApplication',
    departmentRef: { en: 'ShalaDarpan Smart Classroom / ICT Lab Daily Reporting', hi: 'शाला दर्पण स्मार्ट क्लासरूम / ICT लैब दैनिक रिपोर्टिंग' },
    overviewEn: [
      'Schools equipped with Smart Classrooms and ICT Labs in Rajasthan must update daily ICT usage logs, active computer/interactive panel status, and class-wise digital periods on the ShalaDarpan portal. Preparing accurate staging data offline before logging in prevents portal session timeouts.',
      'This tool lets ICT In-charges stage daily lab entries, generate a transparent browser console autofill snippet for authorized ShalaDarpan sessions, and print a physical ICT Lab Usage Register PDF for inspection.',
    ],
    overviewHi: [
      'राजस्थान के स्मार्ट क्लासरूम एवं ICT लैब युक्त विद्यालयों को शाला दर्पण पोर्टल पर दैनिक ICT उपयोग, स्मार्ट बोर्ड व कंप्यूटर स्थिति और कक्षावार डिजिटल कालांश दर्ज करने होते हैं। लॉगिन से पहले ऑफ़लाइन डेटा तैयार करने से पोर्टल टाइमआउट की समस्या से बचा जा सकता है।',
      'यह टूल ICT प्रभारी को दैनिक प्रविष्टि तैयार करने, पारदर्शी ऑटो-फ़िल हेल्पर स्क्रिप्ट कॉपी करने और भौतिक ICT लैब रजिस्टर PDF प्रिंट करने की सुविधा देता है।',
    ],
    prereqEn: [
      'Active Smart Classroom / ICT Lab period schedule, teacher name, and functional hardware counts.',
      'Authorized ShalaDarpan school login session (never share passwords on any third-party site).',
    ],
    prereqHi: [
      'सक्रिय स्मार्ट क्लास/ICT लैब कालांश विवरण, शिक्षक नाम व कार्यशील उपकरण संख्या।',
      'अधिकृत शाला दर्पण विद्यालय लॉगिन सत्र (कभी भी किसी बाहरी साइट पर पासवर्ड साझा न करें)।',
    ],
    steps: [
      {
        heading: { en: 'Step 1: Stage Daily Smart ICT Class Sessions', hi: 'चरण 1: दैनिक स्मार्ट ICT सत्र डेटा भरें' },
        body: {
          en: 'Enter Date, Class, Subject, Digital Content Topic, Student Count, and Teacher Name (synced from Local DB).',
          hi: 'दिनांक, कक्षा, विषय, डिजिटल विषय-वस्तु, छात्र संख्या और शिक्षक नाम (लोकल डेटाबेस से सिंक) दर्ज करें।',
        },
      },
      {
        heading: { en: 'Step 2: Copy Transparent Helper Script or Verify Table', hi: 'चरण 2: हेल्पर स्क्रिप्ट कॉपी करें या तालिका जांचें' },
        body: {
          en: 'Review the clean, readable helper snippet generated from your staged rows and verify every entry before submitting on ShalaDarpan.',
          hi: 'अपने डेटा से बनी पारदर्शी हेल्पर स्क्रिप्ट जांचें और शाला दर्पण पर प्रविष्टि से पूर्व हर पंक्ति का सत्यापन करें।',
        },
      },
      {
        heading: { en: 'Step 3: Print Signed Physical ICT Lab Register PDF', hi: 'चरण 3: हस्ताक्षरित ICT लैब रजिस्टर PDF निकालें' },
        body: {
          en: 'Export the ICT Lab Daily Log PDF with ICT In-charge and Principal signatures for school inspection records.',
          hi: 'निरीक्षण अभिलेख हेतु ICT प्रभारी व प्रधानाचार्य हस्ताक्षर सहित दैनिक लॉग PDF डाउनलोड करें।',
        },
      },
    ],
    rulesEn: [
      'ShalaSahayak never asks for ShalaDarpan passwords or OTPs—all scripts run transparently only in your own authorized browser tab.',
      'Always click final Save/Submit manually on official portals after verifying autofilled values.',
    ],
    rulesHi: [
      'शाला सहायक कभी भी शाला दर्पण पासवर्ड या OTP नहीं माँगता।',
      'आधिकारिक पोर्टल पर ऑटो-फ़िल मानों की जाँच के बाद ही स्वयं अंतिम Save/Submit करें।',
    ],
    faqs: [
      {
        question: { en: 'Does this tool need my ShalaDarpan login ID or password?', hi: 'क्या इस टूल को मेरी शाला दर्पण आईडी या पासवर्ड चाहिए?' },
        answer: {
          en: 'Never. All staging tables and helper scripts are created locally in your browser without requiring any government login credentials.',
          hi: 'कभी नहीं। सभी बैच तालिकाएँ व हेल्पर स्क्रिप्ट पूरी तरह आपके ब्राउज़र में बिना किसी पासवर्ड के तैयार होती हैं।',
        },
      },
      {
        question: { en: 'Can I also export a printed ICT Lab Register for physical inspection?', hi: 'क्या मैं भौतिक निरीक्षण हेतु ICT लैब रजिस्टर PDF प्रिंट कर सकता हूँ?' },
        answer: {
          en: 'Yes, click PDF Download or Hindi Print to get a ready-to-file inspection log.',
          hi: 'हाँ, एक क्लिक में निरीक्षण-योग्य ICT लॉग PDF या हिंदी प्रिंट प्राप्त होता है।',
        },
      },
    ],
    related: [
      { label: { en: 'SD Staff Attendance Auto', hi: 'स्टाफ़ उपस्थिति ऑटो' }, href: getWorkspaceHref('sd-attendance'), tag: { en: 'SD Tools', hi: 'शालादर्पण' } },
      { label: { en: 'SD Marks Auto Update', hi: 'अंक ऑटो अपडेट' }, href: getWorkspaceHref('sd-marks'), tag: { en: 'SD Tools', hi: 'शालादर्पण' } },
      { label: { en: 'SD Admission Auto Filler', hi: 'प्रवेश ऑटो फ़िलर' }, href: getWorkspaceHref('sd-admission'), tag: { en: 'SD Tools', hi: 'शालादर्पण' } },
      { label: { en: 'SD Tools Desk', hi: 'शालादर्पण टूल्स' }, href: getSubdomainHref('tools'), tag: { en: 'Desk', hi: 'डेस्क' } },
    ],
  },
  'sd-attendance': {
    title: {
      en: 'ShalaDarpan Staff Attendance Auto Helper & Daily Register PDF',
      hi: 'शाला दर्पण कार्मिक उपस्थिति ऑटो हेल्पर एवं दैनिक रजिस्टर PDF',
    },
    seoDesc: {
      en: 'Mark daily staff Present, CL, PL, Official Duty, or Training status from your Local Staff DB, copy ShalaDarpan autofill script, and print Daily Attendance PDF.',
      hi: 'लोकल डेटाबेस से दैनिक कार्मिक उपस्थिति (उपस्थित, CL, PL, राजकीय कार्य) तैयार कर शाला दर्पण हेल्पर स्क्रिप्ट व दैनिक रजिस्टर PDF निकालें।',
    },
    schemaType: 'WebApplication',
    departmentRef: { en: 'ShalaDarpan Daily Staff Attendance Module', hi: 'शाला दर्पण दैनिक कार्मिक उपस्थिति मॉड्यूल' },
    overviewEn: [
      'Every morning before the ShalaDarpan attendance deadline, schools mark Present, CL, PL, Medical, Official Duty, or Training status for all posted staff. Using your synced Local Data Hub roster, you can mark exceptions in seconds, generate a clean batch helper script, and archive a daily signed Staff Attendance Sheet PDF.',
    ],
    overviewHi: [
      'प्रत्येक कार्यदिवस पर शाला दर्पण पर निर्धारित समय से पूर्व सभी कार्मिकों की उपस्थिति (Present, CL, PL, राजकीय कार्य, प्रशिक्षण आदि) दर्ज करनी होती है। लोकल डेटाबेस से जुड़े इस टूल द्वारा आप सेकंडों में उपस्थिति सूची, हेल्पर स्क्रिप्ट और दैनिक हस्ताक्षरित शीट PDF तैयार कर सकते हैं।',
    ],
    prereqEn: [
      'Staff list imported in Local Data Hub (Employee ID, Name, Post).',
      'Approved daily leave / official duty applications.',
    ],
    prereqHi: [
      'लोकल डेटाबेस हब में इम्पोर्ट की गई कार्मिक सूची।',
      'दैनिक स्वीकृत अवकाश व राजकीय कार्य आवेदन।',
    ],
    steps: [
      {
        heading: { en: 'Step 1: Sync School Staff Roster', hi: 'चरण 1: विद्यालय कार्मिक सूची सिंक करें' },
        body: {
          en: 'All staff members default to Present; toggle only the staff on CL, PL, Medical, or Official Duty.',
          hi: 'सभी कार्मिक डिफ़ॉल्ट रूप से उपस्थित रहते हैं; केवल अवकाश या राजकीय कार्य पर रहे कार्मिकों की स्थिति बदलें।',
        },
      },
      {
        heading: { en: 'Step 2: Copy Helper Script & Verify on ShalaDarpan', hi: 'चरण 2: हेल्पर स्क्रिप्ट कॉपी कर शाला दर्पण पर सत्यापित करें' },
        body: {
          en: 'Copy the clean attendance helper script for your authorized ShalaDarpan Staff Attendance tab and verify every row before locking.',
          hi: 'अपने अधिकृत शाला दर्पण टैब हेतु उपस्थिति हेल्पर स्क्रिप्ट कॉपी करें और लॉक करने से पूर्व मिलान करें।',
        },
      },
      {
        heading: { en: 'Step 3: Export Daily Attendance Register PDF', hi: 'चरण 3: दैनिक उपस्थिति रजिस्टर PDF डाउनलोड करें' },
        body: {
          en: 'Save or print the dated Staff Attendance PDF with Principal sign-off.',
          hi: 'संस्थाप्रधान हस्ताक्षर सहित दिनांकित दैनिक उपस्थिति PDF सहेजें।',
        },
      },
    ],
    rulesEn: [
      'Cross-check Staff Window online leave requests before marking attendance.',
      'No passwords or login cookies are ever accessed by ShalaSahayak.',
    ],
    rulesHi: [
      'उपस्थिति दर्ज करने से पहले स्टाफ़ विंडो पर ऑनलाइन अवकाश आवेदन अवश्य जांच लें।',
      'शाला सहायक कभी भी किसी पोर्टल का पासवर्ड या लॉगिन डेटा नहीं मांगता।',
    ],
    faqs: [
      {
        question: { en: 'Can I mark Official Duty (OD) and Training separately from CL?', hi: 'क्या मैं राजकीय कार्य (OD) व प्रशिक्षण को CL से अलग चिह्नित कर सकता हूँ?' },
        answer: {
          en: 'Yes. Each employee row supports Present, CL, PL, Medical, Official Duty, and Training statuses.',
          hi: 'हाँ। प्रत्येक कार्मिक के लिए Present, CL, PL, Medical, Official Duty और Training विकल्प उपलब्ध हैं।',
        },
      },
      {
        question: { en: 'Where do I upload my school staff list once?', hi: 'विद्यालय की स्टाफ़ सूची एक बार कहाँ अपलोड करनी है?' },
        answer: {
          en: 'Upload your Excel/CSV file once in the Local Data Hub (`DB` button in the top bar) and it automatically syncs here.',
          hi: 'ऊपर दिए गए DB (लोकल डेटाबेस हब) में एक बार एक्सेल/CSV अपलोड करें और वह यहाँ स्वतः लोड हो जाएगी।',
        },
      },
    ],
    related: [
      { label: { en: 'Local Data Hub & Parser', hi: 'लोकल डेटाबेस हब' }, href: getWorkspaceHref('data-hub'), tag: { en: 'Data', hi: 'डेटा' } },
      { label: { en: 'Official Application Maker', hi: 'प्रार्थना-पत्र मेकर' }, href: getWorkspaceHref('application-maker'), tag: { en: 'Useful', hi: 'उपयोगी' } },
      { label: { en: 'SD Smart ICT Auto', hi: 'स्मार्ट ICT ऑटो' }, href: getWorkspaceHref('sd-ict'), tag: { en: 'SD Tools', hi: 'शालादर्पण' } },
      { label: { en: 'Staff Window Leave Guide', hi: 'स्टाफ विंडो अवकाश गाइड' }, href: '/guide/staff-window-online-cl-pl-leave', tag: { en: 'Guide', hi: 'गाइड' } },
    ],
  },
  'sd-marks': {
    title: {
      en: 'ShalaDarpan Exam Marks Auto Update Helper & Green Sheet PDF',
      hi: 'शाला दर्पण परीक्षा अंक ऑटो अपडेट हेल्पर एवं ग्रीन शीट PDF',
    },
    seoDesc: {
      en: 'Stage class-wise exam & sessional marks from your Local Student DB, copy ShalaDarpan marks autofill script, and print signed Verification Green Sheet PDFs.',
      hi: 'लोकल डेटाबेस से कक्षावार परीक्षा व सत्रांक तैयार कर शाला दर्पण अंक ऑटो अपडेट स्क्रिप्ट व हस्ताक्षरित सत्यापन शीट PDF निकालें।',
    },
    schemaType: 'WebApplication',
    departmentRef: { en: 'ShalaDarpan Result & Sessional Marks Entry Protocol', hi: 'शाला दर्पण परीक्षा परिणाम एवं सत्रांक प्रविष्टि निर्देश' },
    overviewEn: [
      'Entering Test-1, Test-2, Half-Yearly, Annual, or Board Sessional marks for 40–60 students per class directly on a slow portal often leads to dropped entries or accidental typos. Staging your marks cleanly offline with ShalaSahayak lets subject teachers double-check totals, mark Absent (-1/AB) properly instead of zero, generate a transparent batch helper script, and print a signed hard-copy verification sheet before locking ShalaDarpan.',
    ],
    overviewHi: [
      'प्रथम/द्वितीय परख, अर्द्धवार्षिक, वार्षिक अथवा बोर्ड सत्रांक की प्रविष्टि सीधे धीमे पोर्टल पर करने से कई बार सत्र समाप्त होने या टाइपिंग त्रुटि का जोखिम रहता है। शाला सहायक पर ऑफ़लाइन अंक तैयार कर विषय अध्यापक पूर्ण मिलान कर सकते हैं, अनुपस्थित छात्रों को सही चिह्नित कर सकते हैं और हस्ताक्षरित सत्यापन शीट PDF निकाल सकते हैं।',
    ],
    prereqEn: [
      'Class-wise student roster imported in Local Data Hub (SR No, Roll No, Name).',
      'Evaluated subject answer-sheet award list.',
    ],
    prereqHi: [
      'लोकल डेटाबेस हब में कक्षावार विद्यार्थी सूची (SR No, रोल नंबर, नाम)।',
      'मूल्यांकित विषयवार अंक तालिका (Award List)।',
    ],
    steps: [
      {
        heading: { en: 'Step 1: Sync Class Students from Local DB', hi: 'चरण 1: लोकल डेटाबेस से कक्षा छात्र लोड करें' },
        body: {
          en: 'Filter your class and enter Exam Type (Test/Half-Yearly/Annual/Sessional), Subject, and Maximum Marks.',
          hi: 'कक्षा चुनें तथा परीक्षा प्रकार, विषय और पूर्णांक दर्ज करें।',
        },
      },
      {
        heading: { en: 'Step 2: Enter Marks & Validate Out-of-Range Entries', hi: 'चरण 2: अंक दर्ज करें व त्रुटि जांचें' },
        body: {
          en: 'Enter obtained marks or AB for absent students. The staging table computes percentages and flags any mark exceeding maximum marks automatically.',
          hi: 'प्राप्तांक या अनुपस्थित (AB) दर्ज करें। सिस्टम स्वतः प्रतिशत निकालता है और पूर्णांक से अधिक अंक होने पर सचेत करता है।',
        },
      },
      {
        heading: { en: 'Step 3: Print Signed Verification Sheet & Copy Helper Script', hi: 'चरण 3: हस्ताक्षरित सत्यापन शीट PDF व स्क्रिप्ट लें' },
        body: {
          en: 'Export the signed PDF award sheet for the school exam file and copy the helper script for your authorized ShalaDarpan Result tab.',
          hi: 'विद्यालय परीक्षा फ़ाइल हेतु हस्ताक्षरित PDF शीट डाउनलोड करें और शाला दर्पण परिणाम टैब हेतु हेल्पर स्क्रिप्ट कॉपी करें।',
        },
      },
    ],
    rulesEn: [
      'Never enter 0 for an absent student—always use the portal’s Absent marking.',
      'Obtain Class Teacher and Principal verification before Final Lock on ShalaDarpan.',
    ],
    rulesHi: [
      'अनुपस्थित छात्र के लिए कभी भी 0 न भरें—नियमानुसार अनुपस्थित विकल्प ही चुनें।',
      'शाला दर्पण पर फाइनल लॉक से पूर्व विषय अध्यापक व संस्थाप्रधान द्वारा हार्ड कॉपी का मिलान करें।',
    ],
    faqs: [
      {
        question: { en: 'Can I calculate exact RBSE divisions and CCE grades from marks?', hi: 'क्या मैं अंकों से सटीक बोर्ड श्रेणी व सीसीई ग्रेड भी निकाल सकता हूँ?' },
        answer: {
          en: 'Yes! Use the Exam Percentage & CCE Grade Calculator linked below.',
          hi: 'हाँ! नीचे दिए गए परीक्षा प्रतिशत व सीसीई ग्रेड कैलकुलेटर का उपयोग करें।',
        },
      },
      {
        question: { en: 'Is the verification sheet printable in Hindi?', hi: 'क्या सत्यापन शीट हिंदी में प्रिंट हो सकती है?' },
        answer: {
          en: 'Yes, click Hindi Print / PDF for Devanagari output.',
          hi: 'हाँ, हिंदी प्रिंट/PDF बटन से देवनागरी प्रिंट उपलब्ध है।',
        },
      },
    ],
    related: [
      { label: { en: 'Exam Percentage & CCE Grade', hi: 'परीक्षा प्रतिशत व ग्रेड' }, href: getCalculatorHref('exam-grade'), tag: { en: 'Calc', hi: 'कैलकुलेटर' } },
      { label: { en: 'ShalaDarpan Marks Entry Guide', hi: 'अंक प्रविष्टि गाइड' }, href: '/guide/shaladarpan-exam-marks-and-sessional-entry', tag: { en: 'Guide', hi: 'गाइड' } },
      { label: { en: 'SD Admission Auto Filler', hi: 'प्रवेश ऑटो फ़िलर' }, href: getWorkspaceHref('sd-admission'), tag: { en: 'SD Tools', hi: 'शालादर्पण' } },
      { label: { en: 'SD Tools Desk', hi: 'शालादर्पण टूल्स' }, href: getSubdomainHref('tools'), tag: { en: 'Desk', hi: 'डेस्क' } },
    ],
  },
  'sd-admission': {
    title: {
      en: 'ShalaDarpan New Admission Auto Filler & SR Queue PDF',
      hi: 'शाला दर्पण नवीन प्रवेश ऑटो फ़िलर एवं एसआर कतार PDF',
    },
    seoDesc: {
      en: 'Stage new student admissions from your Local Data Hub Excel/CSV, verify SR No, DOB, Father/Mother names, copy autofill helper script, and print Admission Register PDF.',
      hi: 'लोकल डेटाबेस से नवीन छात्र प्रवेश विवरण जांचें, ऑटो फ़िलर हेल्पर स्क्रिप्ट कॉपी करें और प्रवेश पंजिका PDF डाउनलोड करें।',
    },
    schemaType: 'WebApplication',
    departmentRef: { en: 'ShalaDarpan New Admission (Praveshotsav) Workflow', hi: 'शाला दर्पण नवीन प्रवेश (प्रवेशोत्सव) प्रक्रिया' },
    overviewEn: [
      'During Praveshotsav and new academic session admissions, school operators enter dozens of student profiles—SR Number, Student Name, Father/Mother Name, DOB, Gender, Category, and PEN—into ShalaDarpan. Staging the entire batch cleanly from your Local Data Hub allows you to verify Aadhaar/TC spelling accuracy first, export an Admission Register PDF, and speed up form filling cleanly.',
    ],
    overviewHi: [
      'प्रवेशोत्सव व नए सत्र के दौरान शाला दर्पण पर बड़ी संख्या में नवीन विद्यार्थियों के एसआर नंबर, नाम, माता-पिता का नाम, जन्मतिथि, श्रेणी व PEN दर्ज करने होते हैं। लोकल डेटाबेस से पहले ऑफ़लाइन सत्यापन कर लेने से नाम व जन्मतिथि की त्रुटियाँ नहीं होतीं और प्रवेश पंजिका PDF भी साथ में तैयार हो जाती है।',
    ],
    prereqEn: [
      'Verified Student Admission Form / TC / Birth Certificate details imported into Local Data Hub.',
      'Allotted School Scholar Register (SR) numbers.',
    ],
    prereqHi: [
      'लोकल डेटाबेस में सत्यापित प्रवेश फॉर्म / टीसी / जन्म प्रमाण-पत्र विवरण।',
      'विद्यालय द्वारा आवंटित नवीन एसआर (Scholar Register) नंबर।',
    ],
    steps: [
      {
        heading: { en: 'Step 1: Load Student Admission Queue from Local DB', hi: 'चरण 1: लोकल डेटाबेस से प्रवेश सूची लोड करें' },
        body: {
          en: 'Sync new admission records and verify that missing fields (like Mother Name or PEN) remain visibly blank for quick correction.',
          hi: 'नवीन प्रवेश रिकॉर्ड सिंक करें और किसी भी रिक्त फ़ील्ड (माता का नाम, PEN आदि) की जांच कर लें।',
        },
      },
      {
        heading: { en: 'Step 2: Copy Autofill Queue Script & Verify', hi: 'चरण 2: ऑटो फ़िलर स्क्रिप्ट कॉपी करें व जांचें' },
        body: {
          en: 'Use the generated queue helper on your authorized ShalaDarpan New Admission page and double-check DOB and Category before saving.',
          hi: 'अधिकृत शाला दर्पण नवीन प्रवेश पृष्ठ पर स्क्रिप्ट का उपयोग करें और सहेजने से पूर्व जन्मतिथि व श्रेणी का मिलान करें।',
        },
      },
      {
        heading: { en: 'Step 3: Export Admission Summary Register PDF', hi: 'चरण 3: प्रवेश पंजिका सारांश PDF डाउनलोड करें' },
        body: {
          en: 'Print the Admission Summary PDF to match against your physical Scholar Register.',
          hi: 'भौतिक एसआर रजिस्टर से मिलान हेतु प्रवेश सारांश PDF प्रिंट करें।',
        },
      },
    ],
    rulesEn: [
      'Always match Student Name and DOB with Aadhaar/TC to avoid future APAAR ID and Board exam correction hurdles.',
      'Check exact admission cutoff age using the Age & Retirement Calculator.',
    ],
    rulesHi: [
      'भविष्य में अपार आईडी व बोर्ड परीक्षा त्रुटि से बचने हेतु नाम व जन्मतिथि का आधार/टीसी से सटीक मिलान करें।',
      'न्यूनतम प्रवेश आयु की पुष्टि हेतु आयु कैलकुलेटर का उपयोग करें।',
    ],
    faqs: [
      {
        question: { en: 'How do I check exact student age for Class 1 / Balvatika admission?', hi: 'कक्षा 1 या बालवाटिका प्रवेश हेतु सटीक आयु कैसे जांचें?' },
        answer: {
          en: 'Open the Service Age & Cutoff Calculator linked below and set the reference date to 31 March or 1 April as per the current session circular.',
          hi: 'नीचे दिए गए आयु कैलकुलेटर में संदर्भ तिथि 31 मार्च या सत्र परिपत्र के अनुसार तिथि चुनकर सटीक आयु निकालें।',
        },
      },
      {
        question: { en: 'Does the admission helper fill blank columns with fake data?', hi: 'क्या प्रवेश हेल्पर रिक्त कॉलम में कोई काल्पनिक डेटा भरता है?' },
        answer: {
          en: 'No. Missing data always stays strictly blank so you never submit wrong student information.',
          hi: 'नहीं। अनुपस्थित विवरण सदैव रिक्त रहता है ताकि कोई गलत प्रविष्टि न हो।',
        },
      },
    ],
    related: [
      { label: { en: 'Age Cutoff Calculator', hi: 'आयु गणना कैलकुलेटर' }, href: getCalculatorHref('age-retirement'), tag: { en: 'Calc', hi: 'कैलकुलेटर' } },
      { label: { en: 'UDISE+ Progression Guide', hi: 'UDISE+ प्रोग्रेशन गाइड' }, href: '/guide/udise-plus-student-progression-and-pen', tag: { en: 'Guide', hi: 'गाइड' } },
      { label: { en: 'Local Data Hub & Parser', hi: 'लोकल डेटाबेस हब' }, href: getWorkspaceHref('data-hub'), tag: { en: 'Data', hi: 'डेटा' } },
      { label: { en: 'SD Tools Desk', hi: 'शालादर्पण टूल्स' }, href: getSubdomainHref('tools'), tag: { en: 'Desk', hi: 'डेस्क' } },
    ],
  },
  'invitation-maker': {
    title: {
      en: 'School Event Invitation Card Maker (Annual Day, Republic Day & PTM PDF)',
      hi: 'विद्यालय समारोह निमंत्रण पत्र मेकर (वार्षिकोत्सव, गणतंत्र दिवस व पीटीएम PDF)',
    },
    seoDesc: {
      en: 'Design and print dignified bilingual Rajasthan school invitation cards for Annual Day, Independence/Republic Day, Bhamashah Samman, and PTM in instant PDF.',
      hi: 'वार्षिकोत्सव, गणतंत्र दिवस, भामाशाह सम्मान एवं अभिभावक बैठक हेतु सुंदर हिंदी/अंग्रेज़ी विद्यालय निमंत्रण पत्र डिज़ाइन कर तुरंत PDF डाउनलोड करें।',
    },
    schemaType: 'WebApplication',
    departmentRef: { en: 'Rajasthan School Cultural & Community Outreach Events', hi: 'राजस्थान विद्यालय सांस्कृतिक समारोह एवं सामुदायिक सहभागिता' },
    overviewEn: [
      'Whether hosting Republic Day (26 January), Independence Day (15 August), Annual Function & Bhamashah Samman Samaroh, Farewell, or Parent-Teacher Meetings (PTM), schools need formal, clean invitation cards ready for both WhatsApp sharing and A4/A5 printing without paying DTP operators.',
      'The ShalaSahayak Invitation Card Maker automatically pulls your School Name and PEEO letterhead from the Local Data Hub, offers clean formal Rajasthan templates with Chief Guest, Presiding Guest, Venue, Date/Time, and RSVP blocks, and exports crisp bilingual print/PDF cards.',
    ],
    overviewHi: [
      'गणतंत्र दिवस, स्वतंत्रता दिवस, वार्षिकोत्सव एवं भामाशाह सम्मान समारोह, विदाई समारोह अथवा अभिभावक बैठक (PTM) के अवसर पर विद्यालयों को व्हाट्सएप साझा करने व प्रिंट निकालने हेतु शालीन निमंत्रण पत्रों की आवश्यकता होती है।',
      'शाला सहायक निमंत्रण पत्र मेकर लोकल डेटाबेस से विद्यालय नाम स्वतः लेकर मुख्य अतिथि, अध्यक्ष, कार्यक्रम स्थल, दिनांक व दर्शनाभिलाषी विवरण सहित आकर्षक हिंदी/अंग्रेज़ी निमंत्रण कार्ड PDF तैयार कर देता है।',
    ],
    prereqEn: [
      'Event Title, Date, Time, Venue, Chief Guest, and Presiding Guest details.',
      'School Profile name & contact details.',
    ],
    prereqHi: [
      'समारोह का नाम, दिनांक, समय, स्थान, मुख्य अतिथि व अध्यक्ष के नाम।',
      'विद्यालय नाम एवं निवेदक विवरण।',
    ],
    steps: [
      {
        heading: { en: 'Step 1: Pick Event Preset & Language (EN / HI)', hi: 'चरण 1: समारोह प्रकार व भाषा चुनें' },
        body: {
          en: 'Choose Annual Function, Republic Day, Independence Day, Bhamashah Samman, or PTM and toggle EN/HI as needed.',
          hi: 'वार्षिकोत्सव, गणतंत्र दिवस, भामाशाह सम्मान या पीटीएम टेम्पलेट चुनें और अपनी आवश्यकतानुसार हिंदी/अंग्रेज़ी भाषा चुनें।',
        },
      },
      {
        heading: { en: 'Step 2: Enter Guests, Schedule & School Details', hi: 'चरण 2: अतिथि, समय व विद्यालय विवरण भरें' },
        body: {
          en: 'Customize Chief Guest, Special Guests, Program Date, Time, Venue, and Host/Principal name—watch the live card preview update instantly.',
          hi: 'मुख्य अतिथि, विशिष्ट अतिथि, दिनांक, समय, स्थान व प्रधानाचार्य/स्टाफ़ नाम भरें और लाइव पूर्वावलोकन देखें।',
        },
      },
      {
        heading: { en: 'Step 3: Print or Download High-Resolution PDF Card', hi: 'चरण 3: हाई-रिज़ॉल्यूशन निमंत्रण कार्ड PDF डाउनलोड करें' },
        body: {
          en: 'Export as PDF for WhatsApp community groups or print directly on ivory/parchment card paper.',
          hi: 'व्हाट्सएप समूहों में भेजने या प्रिंट निकालने हेतु निमंत्रण पत्र PDF डाउनलोड करें।',
        },
      },
    ],
    rulesEn: [
      'Follow Rajasthan protocol order when listing elected representatives, SMC Chairperson, and Bhamashahs.',
    ],
    rulesHi: [
      'जनप्रतिनिधियों, एसएमसी अध्यक्ष एवं भामाशाहों के नाम प्रोटोकॉल क्रम में अंकित करें।',
    ],
    faqs: [
      {
        question: { en: 'Can I make a Hindi invitation card for Bhamashah Samman & Annual Day?', hi: 'क्या मैं भामाशाह सम्मान व वार्षिकोत्सव हेतु हिंदी में निमंत्रण पत्र बना सकता हूँ?' },
        answer: {
          en: 'Yes! Switch to Hindi (HI) and use the Hindi Print/PDF button for crisp Devanagari typography.',
          hi: 'हाँ! हिंदी (HI) मोड में स्पष्ट देवनागरी फ़ॉन्ट के साथ निमंत्रण पत्र PDF प्रिंट किया जा सकता है।',
        },
      },
      {
        question: { en: 'Is the generated PDF free of watermarks?', hi: 'क्या तैयार PDF बिना किसी वॉटरमार्क के डाउनलोड होता है?' },
        answer: {
          en: 'Yes, all ShalaSahayak PDF exports are clean and completely free for Rajasthan schools.',
          hi: 'हाँ, सभी PDF पूर्णतः स्वच्छ और राजस्थान के विद्यालयों हेतु निःशुल्क हैं।',
        },
      },
    ],
    related: [
      { label: { en: 'Official Application Maker', hi: 'प्रार्थना-पत्र मेकर' }, href: getWorkspaceHref('application-maker'), tag: { en: 'Useful', hi: 'उपयोगी' } },
      { label: { en: 'Shivira Monthly Activities', hi: 'मासिक शिविरा गतिविधियां' }, href: getWorkspaceHref('shivira-activities'), tag: { en: 'Shivira', hi: 'शिविरा' } },
      { label: { en: 'Local Data Hub & Parser', hi: 'लोकल डेटाबेस हब' }, href: getWorkspaceHref('data-hub'), tag: { en: 'Data', hi: 'डेटा' } },
      { label: { en: 'Useful Tools Desk', hi: 'उपयोगी टूल्स' }, href: getSubdomainHref('useful'), tag: { en: 'Desk', hi: 'डेस्क' } },
    ],
  },
  'application-maker': {
    title: {
      en: 'Official Rajasthan Teacher Application Maker (CL, PL, Medical, Joining, NOC PDF)',
      hi: 'विभागीय प्रार्थना-पत्र मेकर (CL, PL, मेडिकल, कार्यग्रहण व NOC PDF)',
    },
    seoDesc: {
      en: 'Generate formal Rajasthan Education Department applications for CL, PL, Medical Leave, Joining Report, and NOC auto-filled from Local DB with instant PDF print.',
      hi: 'लोकल डेटाबेस से ऑटो-फ़िल होकर आकस्मिक अवकाश (CL), PL, मेडिकल, कार्यग्रहण (Joining) व NOC प्रार्थना-पत्र तुरंत PDF में तैयार करें।',
    },
    schemaType: 'WebApplication',
    departmentRef: { en: 'Rajasthan Service Rules (RSR) Official Application Formats', hi: 'राजस्थान सेवा नियम (RSR) आधिकारिक प्रार्थना-पत्र प्रारूप' },
    overviewEn: [
      'Even though leave requests are submitted online on ShalaDarpan Staff Window, Rajasthan schools and PEEO offices still require properly formatted signed hard copies for Casual Leave (CL), Privilege Leave (PL), Medical Leave, Joining Reports, and Higher-Education/Passport NOCs in personal files and attendance folders.',
      'Pick your name from the Local Data Hub, choose the application type, fill in dates and reason, and immediately print a clean, official bilingual letter in standard Rajasthan government office phrasing.',
    ],
    overviewHi: [
      'शाला दर्पण स्टाफ़ विंडो पर ऑनलाइन आवेदन के साथ-साथ व्यक्तिगत पत्रावली व कार्यालय रिकॉर्ड हेतु आकस्मिक अवकाश (CL), उपार्जित अवकाश (PL), चिकित्सा अवकाश, कार्यग्रहण रिपोर्ट (Joining) और NOC के हस्ताक्षरित प्रार्थना-पत्र प्रस्तुत करना आवश्यक होता है।',
      'लोकल डेटाबेस से अपना नाम चुनें, आवेदन प्रकार व तिथियाँ भरें और मानक विभागीय भाषा में तुरंत प्रिंट-रेडी प्रार्थना-पत्र PDF प्राप्त करें।',
    ],
    prereqEn: [
      'Employee details (auto-filled from Local DB: Name, Post, Employee ID, School).',
      'Leave start/end dates, headquarters permission requirement, and addressing authority (Principal/PEEO/CBEO).',
    ],
    prereqHi: [
      'कार्मिक विवरण (लोकल डेटाबेस से स्वतः लोड: नाम, पद, Employee ID, विद्यालय)।',
      'अवकाश प्रारंभ व समाप्ति तिथि, मुख्यालय छोड़ने की अनुमति और अधिकारी पदनाम (प्रधानाचार्य/पीईईओ/सीबीईओ)।',
    ],
    steps: [
      {
        heading: { en: 'Step 1: Select Application Type & Employee', hi: 'चरण 1: प्रार्थना-पत्र प्रकार व कार्मिक चुनें' },
        body: {
          en: 'Pick CL, PL, Medical Leave, Joining Report, or NOC and select your employee record from the Local Data Hub.',
          hi: 'CL, PL, मेडिकल अवकाश, कार्यग्रहण या NOC चुनें तथा लोकल डेटाबेस से अपना नाम चुनें।',
        },
      },
      {
        heading: { en: 'Step 2: Enter Dates, Reason & HQ Leave Status', hi: 'चरण 2: तिथियाँ, कारण व मुख्यालय अनुमति भरें' },
        body: {
          en: 'Set From/To dates, total days, reason, and whether Headquarters Leave permission is requested.',
          hi: 'दिनांक से-तक, कुल दिन, कारण तथा मुख्यालय छोड़ने की अनुमति संबंधी विवरण भरें।',
        },
      },
      {
        heading: { en: 'Step 3: Print or Export Official Application PDF', hi: 'चरण 3: आधिकारिक प्रार्थना-पत्र PDF प्रिंट करें' },
        body: {
          en: 'Review the live official letter preview and click Print / PDF to sign and submit to your Principal or PEEO.',
          hi: 'लाइव पूर्वावलोकन जांचें और हस्ताक्षर कर जमा करने हेतु PDF या हिंदी प्रिंट निकालें।',
        },
      },
    ],
    rulesEn: [
      'Always submit the corresponding leave request on ShalaDarpan Staff Window as well.',
      'Attach Sickness & Fitness certificates when submitting Medical Leave Joining Reports under RSR.',
    ],
    rulesHi: [
      'ऑफ़लाइन पत्र के साथ शाला दर्पण स्टाफ़ विंडो पर भी ऑनलाइन आवेदन अवश्य दर्ज करें।',
      'चिकित्सा अवकाश के पश्चात कार्यग्रहण के साथ नियमानुसार बीमारी व स्वस्थता प्रमाण-पत्र संलग्न करें।',
    ],
    faqs: [
      {
        question: { en: 'Does it include proper Hindi official phrasing (सेवा में, श्रीमान प्रधानाचार्य महोदय)?', hi: 'क्या इसमें मानक हिंदी विभागीय प्रारूप (सेवा में, श्रीमान प्रधानाचार्य महोदय) शामिल है?' },
        answer: {
          en: 'Yes! Switch to Hindi (HI) for authentic Rajasthan Education Department formal Hindi letter formats.',
          hi: 'हाँ! हिंदी (HI) मोड में राजस्थान शिक्षा विभाग की मानक शासकीय भाषा में पत्र तैयार होता है।',
        },
      },
      {
        question: { en: 'Can I read the step-by-step guide for applying CL/PL online on Staff Window?', hi: 'क्या मैं स्टाफ़ विंडो पर ऑनलाइन CL/PL आवेदन की गाइड भी पढ़ सकता हूँ?' },
        answer: {
          en: 'Yes, see the Staff Window Leave Guide linked right below.',
          hi: 'हाँ, नीचे दिए गए स्टाफ़ विंडो अवकाश गाइड लिंक पर क्लिक करें।',
        },
      },
    ],
    related: [
      { label: { en: 'Staff Window Online Leave Guide', hi: 'स्टाफ विंडो अवकाश गाइड' }, href: '/guide/staff-window-online-cl-pl-leave', tag: { en: 'Guide', hi: 'गाइड' } },
      { label: { en: 'Invitation Card Maker', hi: 'निमंत्रण पत्र मेकर' }, href: getWorkspaceHref('invitation-maker'), tag: { en: 'Useful', hi: 'उपयोगी' } },
      { label: { en: 'SD Staff Attendance Auto', hi: 'स्टाफ़ उपस्थिति ऑटो' }, href: getWorkspaceHref('sd-attendance'), tag: { en: 'SD Tools', hi: 'शालादर्पण' } },
      { label: { en: 'Useful Tools Desk', hi: 'उपयोगी टूल्स' }, href: getSubdomainHref('useful'), tag: { en: 'Desk', hi: 'डेस्क' } },
    ],
  },
  'incharge-lado': {
    title: {
      en: 'Lado Protsahan & Rajasthan Scholarship Auto Script & Beneficiary PDF',
      hi: 'लाडो प्रोत्साहन एवं छात्रवृत्ति ऑटो स्क्रिप्ट व पात्र सूची PDF',
    },
    seoDesc: {
      en: 'Filter eligible girl students and SC/ST/OBC/EWS scholarship beneficiaries from your Local Student DB, copy ShalaDarpan helper script, and export verification PDF.',
      hi: 'लोकल डेटाबेस से लाडो प्रोत्साहन योजना व छात्रवृत्ति पात्र विद्यार्थियों की सूची फ़िल्टर करें, हेल्पर स्क्रिप्ट कॉपी करें व सत्यापन PDF निकालें।',
    },
    schemaType: 'WebApplication',
    departmentRef: { en: 'Rajasthan Lado Protsahan Yojana & Pre/Post Matric Scholarship', hi: 'राजस्थान लाडो प्रोत्साहन योजना एवं पूर्व/उत्तर मैट्रिक छात्रवृत्ति' },
    overviewEn: [
      'Scholarship and Scheme In-charges in Rajasthan schools manage multiple welfare schemes simultaneously—including Lado Protsahan Yojana (for girl students across milestone classes), Pre-Matric / Post-Matric SC/ST/OBC/MBC/EWS Scholarships, and Gargi/Balika Protsahan lists. Manually scanning hundreds of SR register rows by Gender, Category, and Class wastes days and risks missing eligible students.',
      'This tool connects directly to your Local Data Hub student database, filters eligible beneficiaries by scheme rules automatically, highlights missing PEN/Aadhaar/Jan-Aadhaar blanks transparently, generates a clean staging helper script, and exports a signed Beneficiary Verification Register PDF.',
    ],
    overviewHi: [
      'राजस्थान के विद्यालयों में छात्रवृत्ति एवं योजना प्रभारी को लाडो प्रोत्साहन योजना, पूर्व/उत्तर मैट्रिक छात्रवृत्ति (SC/ST/OBC/MBC/EWS) और बालिका प्रोत्साहन जैसी योजनाओं के पात्र विद्यार्थियों का चयन करना होता है।',
      'यह टूल लोकल डेटाबेस से लिंग, श्रेणी और कक्षा के आधार पर पात्र विद्यार्थियों की सूची स्वतः फ़िल्टर करता है, अधूरे अभिलेख दिखाता है और हस्ताक्षरित सत्यापन सूची PDF तैयार करता है।',
    ],
    prereqEn: [
      'Student database imported in Local Data Hub with Gender, Category, Class, DOB, and PEN/Aadhaar columns.',
      'Scheme-specific eligibility criteria (Class milestone / Category).',
    ],
    prereqHi: [
      'लोकल डेटाबेस हब में इम्पोर्ट विद्यार्थी सूची (लिंग, श्रेणी, कक्षा, जन्मतिथि, PEN)।',
      'योजना की निर्धारित पात्रता शर्तें (कक्षा व श्रेणी)।',
    ],
    steps: [
      {
        heading: { en: 'Step 1: Sync Student Database & Select Scheme Filter', hi: 'चरण 1: छात्र डेटाबेस सिंक कर योजना फ़िल्टर चुनें' },
        body: {
          en: 'Choose Lado Protsahan (Girl Students) or Scholarship Category filter (SC, ST, OBC, MBC, EWS, Minority) and target classes.',
          hi: 'लाडो प्रोत्साहन (बालिका छात्र) या छात्रवृत्ति श्रेणी (SC, ST, OBC, MBC, EWS) तथा लक्षित कक्षा चुनें।',
        },
      },
      {
        heading: { en: 'Step 2: Audit Blank PEN / Missing Fields', hi: 'चरण 2: रिक्त PEN व दस्तावेज़ सत्यापन जांचें' },
        body: {
          en: 'Spot students whose PEN or Aadhaar field is blank so parents can be informed before the portal closing date.',
          hi: 'जिन छात्रों का PEN या दस्तावेज़ कॉलम रिक्त है उन्हें तुरंत पहचानकर पोर्टल अंतिम तिथि से पूर्व पूर्ण करवाएँ।',
        },
      },
      {
        heading: { en: 'Step 3: Copy Helper Script & Export Verification Register PDF', hi: 'चरण 3: हेल्पर स्क्रिप्ट कॉपी करें व सत्यापन PDF निकालें' },
        body: {
          en: 'Download the Scheme Beneficiary Verification Register PDF with In-charge and Principal signatures.',
          hi: 'प्रभारी व संस्थाप्रधान हस्ताक्षर सहित पात्र विद्यार्थी सत्यापन सूची PDF डाउनलोड करें।',
        },
      },
    ],
    rulesEn: [
      'Verify Jan-Aadhaar authentication and bank account seeding before final portal forwarding.',
      'Any missing fields in your uploaded spreadsheet stay strictly blank for audit safety.',
    ],
    rulesHi: [
      'पोर्टल पर अंतिम अग्रेषण से पूर्व जन-आधार प्रमाणीकरण व बैंक खाता सीडिंग की जाँच अवश्य करें।',
      'अपलोड शीट में अनुपस्थित कॉलम पूर्णतः रिक्त रहते हैं।',
    ],
    faqs: [
      {
        question: { en: 'How does the filter identify eligible Lado / girl scholarship beneficiaries?', hi: 'यह फ़िल्टर लाडो व बालिका छात्रवृत्ति पात्रों की पहचान कैसे करता है?' },
        answer: {
          en: 'It reads the Gender, Class, and Category columns from your Local Data Hub student records and isolates matching students instantaneously.',
          hi: 'यह लोकल डेटाबेस के लिंग, कक्षा व श्रेणी कॉलम पढ़कर पात्र छात्राओं की सूची तुरंत अलग कर देता है।',
        },
      },
      {
        question: { en: 'Can I export the eligible student list to CSV and PDF?', hi: 'क्या मैं पात्र सूची को CSV और PDF दोनों में निर्यात कर सकता हूँ?' },
        answer: {
          en: 'Yes, both direct PDF download, Hindi Print, and CSV export are built in.',
          hi: 'हाँ, PDF, हिंदी प्रिंट और CSV तीनों सुविधाएँ उपलब्ध हैं।',
        },
      },
    ],
    related: [
      { label: { en: 'FTB / Library Demand Register', hi: 'FTB / पुस्तकालय रजिस्टर' }, href: getWorkspaceHref('incharge-ftb'), tag: { en: 'Incharge', hi: 'प्रभारी' } },
      { label: { en: 'UDISE+ & Transport Voucher', hi: 'UDISE+ / ट्रांसपोर्ट वाउचर' }, href: getWorkspaceHref('incharge-udise'), tag: { en: 'Incharge', hi: 'प्रभारी' } },
      { label: { en: 'Local Data Hub & Parser', hi: 'लोकल डेटाबेस हब' }, href: getWorkspaceHref('data-hub'), tag: { en: 'Data', hi: 'डेटा' } },
      { label: { en: 'Incharge Desk Hub', hi: 'कार्य प्रभारी डेस्क' }, href: getSubdomainHref('incharge'), tag: { en: 'Desk', hi: 'डेस्क' } },
    ],
  },
  'incharge-ftb': {
    title: {
      en: 'Free Textbook (FTB) & School Library Demand Register PDF',
      hi: 'निःशुल्क पाठ्यपुस्तक (FTB) एवं पुस्तकालय मांग रजिस्टर PDF',
    },
    seoDesc: {
      en: 'Auto-calculate class-wise Rajasthan Free Textbook (FTB) demand from Local DB enrollment minus old stock return, and export signed FTB/Library Register PDFs.',
      hi: 'लोकल डेटाबेस नामांकन व पुराने स्टॉक मिलान से कक्षावार निःशुल्क पाठ्यपुस्तक (FTB) मांग व पुस्तकालय रजिस्टर PDF स्वतः तैयार करें।',
    },
    schemaType: 'WebApplication',
    departmentRef: { en: 'Rajasthan State Textbook Board (RSTB) & ShalaDarpan FTB Module', hi: 'राजस्थान राज्य पाठ्यपुस्तक मंडल (RSTB) एवं शाला दर्पण FTB मॉड्यूल' },
    overviewEn: [
      'Every academic year, FTB In-charges reconcile previous-year returned books (50% usable stock rule for Classes IV–XII) against projected class-wise enrollment to lock Free Textbook Demand on ShalaDarpan and collect books from the Nodal Centre. Accurate net demand prevents shortages or excess stock objections.',
      'This tool reads class-wise enrollment counts directly from your Local Data Hub, subtracts usable old stock, calculates net new sets required per class, tracks library book stock, and exports an official Nodal Demand & Distribution Register PDF.',
    ],
    overviewHi: [
      'प्रत्येक सत्र में FTB प्रभारी को गत वर्ष के उपयोगी पुराने स्टॉक का समायोजन कर कक्षावार नामांकन के अनुसार शाला दर्पण पर निःशुल्क पाठ्यपुस्तक मांग लॉक करनी होती है तथा नोडल केंद्र से पुस्तकें प्राप्त करनी होती हैं।',
      'यह टूल लोकल डेटाबेस से कक्षावार नामांकन लेकर पुराना स्टॉक घटाते हुए शुद्ध नई मांग स्वतः निकालता है और नोडल मांग व वितरण रजिस्टर PDF तैयार करता है।',
    ],
    prereqEn: [
      'Class-wise enrollment (auto-tallied from Local Data Hub).',
      'Usable returned old textbook count per class.',
    ],
    prereqHi: [
      'कक्षावार नामांकन (लोकल डेटाबेस से स्वतः गणना)।',
      'कक्षावार प्राप्त उपयोगी पुरानी पुस्तकों की संख्या।',
    ],
    steps: [
      {
        heading: { en: 'Step 1: Auto-Tally Class-wise Enrollment', hi: 'चरण 1: कक्षावार नामांकन स्वतः जोड़ें' },
        body: {
          en: 'Pull current class counts from Local DB or enter projected next-session enrollment manually.',
          hi: 'लोकल डेटाबेस से कक्षावार नामांकन लोड करें या आगामी सत्र का अनुमानित नामांकन भरें।',
        },
      },
      {
        heading: { en: 'Step 2: Enter Usable Old Stock & Verify Net Demand', hi: 'चरण 2: उपयोगी पुराना स्टॉक भरें व शुद्ध मांग देखें' },
        body: {
          en: 'Enter returned usable sets for each class; Net New Demand (Enrollment − Old Stock) updates automatically.',
          hi: 'प्रत्येक कक्षा का उपयोगी पुराना स्टॉक दर्ज करें; शुद्ध नई मांग स्वतः गणना हो जाएगी।',
        },
      },
      {
        heading: { en: 'Step 3: Export FTB Nodal Demand & Distribution PDF', hi: 'चरण 3: FTB मांग व वितरण रजिस्टर PDF निकालें' },
        body: {
          en: 'Download the signed PDF to submit at your PEEO/Nodal Textbook Centre and match ShalaDarpan FTB entries.',
          hi: 'नोडल केंद्र पर जमा करने व शाला दर्पण FTB प्रविष्टि से मिलान हेतु हस्ताक्षरित PDF डाउनलोड करें।',
        },
      },
    ],
    rulesEn: [
      'Classes I–III receive 100% new textbooks (workbooks), while higher classes reuse serviceable returned copies per RSTB norms.',
      'Update student-wise distribution date on ShalaDarpan FTB module promptly after distribution.',
    ],
    rulesHi: [
      'कक्षा 1 से 3 हेतु 100% नई पुस्तकें मिलती हैं जबकि उच्च कक्षाओं में उपयोगी पुरानी पुस्तकों का समायोजन किया जाता है।',
      'वितरण के तुरंत बाद शाला दर्पण FTB मॉड्यूल में छात्रवार वितरण अपडेट करें।',
    ],
    faqs: [
      {
        question: { en: 'Does the FTB calculator automatically compute Net Demand?', hi: 'क्या FTB कैलकुलेटर शुद्ध नई मांग स्वतः निकालता है?' },
        answer: {
          en: 'Yes. It subtracts usable returned old stock from projected enrollment for every class and computes grand totals automatically.',
          hi: 'हाँ। यह प्रत्येक कक्षा के नामांकन में से पुराना उपयोगी स्टॉक घटाकर शुद्ध नई मांग और महायोग स्वतः निकालता है।',
        },
      },
      {
        question: { en: 'Can I use this for School Library stock records too?', hi: 'क्या इसका उपयोग विद्यालय पुस्तकालय स्टॉक रिकॉर्ड के लिए भी किया जा सकता है?' },
        answer: {
          en: 'Yes, the workspace includes FTB & Library stock fields with instant PDF/CSV export.',
          hi: 'हाँ, इसमें FTB व पुस्तकालय स्टॉक दोनों का PDF/CSV निर्यात उपलब्ध है।',
        },
      },
    ],
    related: [
      { label: { en: 'Lado / Scholarship Auto Script', hi: 'लाडो / छात्रवृत्ति ऑटो' }, href: getWorkspaceHref('incharge-lado'), tag: { en: 'Incharge', hi: 'प्रभारी' } },
      { label: { en: 'UDISE+ & Transport Voucher', hi: 'UDISE+ / ट्रांसपोर्ट वाउचर' }, href: getWorkspaceHref('incharge-udise'), tag: { en: 'Incharge', hi: 'प्रभारी' } },
      { label: { en: 'Local Data Hub & Parser', hi: 'लोकल डेटाबेस हब' }, href: getWorkspaceHref('data-hub'), tag: { en: 'Data', hi: 'डेटा' } },
      { label: { en: 'Incharge Desk Hub', hi: 'कार्य प्रभारी डेस्क' }, href: getSubdomainHref('incharge'), tag: { en: 'Desk', hi: 'डेस्क' } },
    ],
  },
  'incharge-udise': {
    title: {
      en: 'UDISE+ PEN Audit & Rajasthan Transport Voucher Eligibility PDF',
      hi: 'UDISE+ PEN जांच एवं राजस्थान ट्रांसपोर्ट वाउचर पात्रता PDF',
    },
    seoDesc: {
      en: 'Audit missing UDISE+ Student PEN/APAAR fields and auto-filter Rajasthan Transport Voucher eligible students by class and distance (>1km / >2km / >5km) to PDF.',
      hi: 'लोकल डेटाबेस से अधूरे UDISE+ PEN की जांच करें और दूरी मानक (>1 किमी / >2 किमी / >5 किमी) के अनुसार ट्रांसपोर्ट वाउचर पात्र सूची PDF निकालें।',
    },
    schemaType: 'WebApplication',
    departmentRef: { en: 'RCScE UDISE+ PEN & Rajasthan Transport Voucher Scheme', hi: 'RCScE UDISE+ PEN एवं राजस्थान ट्रांसपोर्ट वाउचर योजना' },
    overviewEn: [
      'UDISE+ and Transport Voucher In-charges must verify two critical student datasets every session: ensuring 100% of enrolled students have valid 11-digit National PEN / APAAR readiness on UDISE+, and identifying rural students eligible for the Rajasthan Transport Voucher Scheme based on official residence-to-school distance norms (Classes I–V > 1 km, Classes VI–VIII > 2 km, and rural Girls in Classes IX–XII > 5 km).',
      'Connected directly to your Local Data Hub, this tool runs an instant blank-PEN audit and automatically filters Transport Voucher eligible students along with daily attendance entitlement and signed Verification PDF export.',
    ],
    overviewHi: [
      'यू-डाइस+ एवं ट्रांसपोर्ट वाउचर प्रभारी को प्रत्येक सत्र में दो महत्वपूर्ण कार्य करने होते हैं: शत-प्रतिशत विद्यार्थियों के 11-अंकीय नेशनल कोड (PEN) व अपार तैयारियों का सत्यापन तथा दूरी मानकों (कक्षा 1–5 > 1 किमी, कक्षा 6–8 > 2 किमी, ग्रामीण बालिकाएँ कक्षा 9–12 > 5 किमी) के अनुसार ट्रांसपोर्ट वाउचर पात्र सूची बनाना।',
      'लोकल डेटाबेस से जुड़ा यह टूल तुरंत रिक्त PEN की जांच करता है और ट्रांसपोर्ट वाउचर पात्र छात्रों की हस्ताक्षरित सत्यापन सूची PDF तैयार करता है।',
    ],
    prereqEn: [
      'Student records imported in Local Data Hub with Class, Gender, PEN/Aadhaar, and Distance (km) columns.',
    ],
    prereqHi: [
      'लोकल डेटाबेस में इम्पोर्ट छात्र सूची (कक्षा, लिंग, PEN/आधार एवं निवास से दूरी किमी में)।',
    ],
    steps: [
      {
        heading: { en: 'Step 1: Sync Student Roster & Run PEN Completeness Audit', hi: 'चरण 1: छात्र सूची सिंक कर PEN ऑडिट चलाएँ' },
        body: {
          en: 'Inspect how many students have valid PEN entries versus blank/missing PEN fields needing immediate UDISE+ lookup.',
          hi: 'तुरंत देखें कि कितने छात्रों का PEN दर्ज है और किन छात्रों का PEN कॉलम रिक्त है।',
        },
      },
      {
        heading: { en: 'Step 2: Apply Rajasthan Transport Voucher Distance Norms', hi: 'चरण 2: ट्रांसपोर्ट वाउचर दूरी मानक लागू करें' },
        body: {
          en: 'Filter eligible students automatically by class tier (>1 km Primary, >2 km Upper Primary, >5 km Senior Girls) and verify distance certificates.',
          hi: 'कक्षा स्तर के अनुसार दूरी मानक लागू कर पात्र विद्यार्थियों की सूची जांचें।',
        },
      },
      {
        heading: { en: 'Step 3: Export Audit & Eligibility Register PDF', hi: 'चरण 3: ऑडिट व पात्रता रजिस्टर PDF डाउनलोड करें' },
        body: {
          en: 'Download the signed PDF or CSV register for SMC approval and ShalaDarpan Transport Voucher entry.',
          hi: 'एसएमसी अनुमोदन व शाला दर्पण प्रविष्टि हेतु हस्ताक्षरित PDF या CSV डाउनलोड करें।',
        },
      },
    ],
    rulesEn: [
      'Distance eligibility follows Rajasthan School Education Council (RCScE) Transport Voucher circulars (verify latest rural-area conditions).',
      'Missing Distance or PEN fields remain strictly blank until entered in your source data.',
    ],
    rulesHi: [
      'दूरी पात्रता राजस्थान स्कूल शिक्षा परिषद (RCScE) के नवीनतम ट्रांसपोर्ट वाउचर परिपत्र के अधीन होती है।',
      'अपलोड डेटा में अनुपस्थित दूरी या PEN फ़ील्ड पूर्णतः रिक्त रहते हैं।',
    ],
    faqs: [
      {
        question: { en: 'What are the standard distance thresholds for Rajasthan Transport Voucher?', hi: 'राजस्थान ट्रांसपोर्ट वाउचर योजना के मानक दूरी नियम क्या हैं?' },
        answer: {
          en: 'Typically >1 km for Classes I–V, >2 km for Classes VI–VIII, and >5 km for rural girl students in Classes IX–XII where no nearer government school exists.',
          hi: 'सामान्यतः कक्षा 1–5 हेतु 1 किमी से अधिक, कक्षा 6–8 हेतु 2 किमी से अधिक और ग्रामीण क्षेत्र की कक्षा 9–12 की बालिकाओं हेतु 5 किमी से अधिक दूरी।',
        },
      },
      {
        question: { en: 'Can I read the complete UDISE+ Progression & PEN Import guide?', hi: 'क्या मैं संपूर्ण UDISE+ प्रोग्रेशन और PEN इम्पोर्ट गाइड पढ़ सकता हूँ?' },
        answer: {
          en: 'Yes, click the UDISE+ Progression Guide linked below.',
          hi: 'हाँ, नीचे दिए गए UDISE+ प्रोग्रेशन गाइड लिंक पर क्लिक करें।',
        },
      },
    ],
    related: [
      { label: { en: 'UDISE+ Progression Guide', hi: 'UDISE+ प्रोग्रेशन गाइड' }, href: '/guide/udise-plus-student-progression-and-pen', tag: { en: 'Guide', hi: 'गाइड' } },
      { label: { en: 'Lado / Scholarship Auto Script', hi: 'लाडो / छात्रवृत्ति ऑटो' }, href: getWorkspaceHref('incharge-lado'), tag: { en: 'Incharge', hi: 'प्रभारी' } },
      { label: { en: 'FTB / Library Register', hi: 'FTB / पुस्तकालय रजिस्टर' }, href: getWorkspaceHref('incharge-ftb'), tag: { en: 'Incharge', hi: 'प्रभारी' } },
      { label: { en: 'Local Data Hub & Parser', hi: 'लोकल डेटाबेस हब' }, href: getWorkspaceHref('data-hub'), tag: { en: 'Data', hi: 'डेटा' } },
    ],
  },
  'blogs-hub': {
    title: {
      en: 'Helping Blogs & Rajasthan Education Step-by-Step Articles',
      hi: 'सहायक ब्लॉग एवं राजस्थान शिक्षा विभाग चरणबद्ध लेख',
    },
    seoDesc: {
      en: 'Read verified, plain-language helping blogs for Rajasthan teachers and PEEOs covering ShalaDarpan, IFMS 3.0, Pay Fixation, UDISE+, and Exam workflows with PDF export.',
      hi: 'राजस्थान शिक्षकों व पीईईओ के लिए शाला दर्पण, IFMS 3.0, वेतन स्थिरीकरण, यू-डाइस+ और परीक्षा कार्यों पर सरल चरणबद्ध सहायक ब्लॉग पढ़ें व PDF डाउनलोड करें।',
    },
    schemaType: 'CollectionPage',
    departmentRef: { en: 'ShalaSahayak Editorial Help Desk', hi: 'शाला सहायक संपादकीय सहायता डेस्क' },
    overviewEn: [
      'Government portal interfaces and departmental circulars change frequently, leaving teachers and school clerks searching through dozens of confusing PDFs for simple answers. The ShalaSahayak Helping Blogs library translates complex Rajasthan Education Department workflows—such as IFMS 3.0 salary verification, 7th/8th Pay Fixation rules, UDISE+ Dropbox resolution, and ShalaDarpan Staff Window leave processes—into clear, searchable articles.',
      'Every blog article can be read distraction-free in both English and Hindi and exported directly as a reference PDF for your school staff room.',
    ],
    overviewHi: [
      'सरकारी पोर्टल प्रक्रियाएँ व विभागीय परिपत्र समय-समय पर बदलते रहते हैं, जिससे शिक्षकों व लिपिकों को स्पष्ट मार्गदर्शन की आवश्यकता होती है। शाला सहायक ब्लॉग अनुभाग IFMS 3.0 वेतन बिल, वेतन स्थिरीकरण, यू-डाइस+ ड्रॉपबॉक्स व शाला दर्पण कार्यों को सरल भाषा में प्रस्तुत करता है।',
      'प्रत्येक ब्लॉग को आप अंग्रेज़ी या हिंदी में शांति से पढ़ सकते हैं और स्टाफ़ कक्ष संदर्भ हेतु PDF में डाउनलोड कर सकते हैं।',
    ],
    prereqEn: ['No login required—search by topic or desk category and read or print instantly.'],
    prereqHi: ['किसी लॉगिन की आवश्यकता नहीं—विषय खोजें और तुरंत पढ़ें या PDF प्रिंट करें।'],
    steps: [
      {
        heading: { en: 'Step 1: Filter or Search Helping Articles by Topic', hi: 'चरण 1: विषय के अनुसार सहायक लेख खोजें' },
        body: {
          en: 'Use the instant search bar or category chips (IFMS 3.0, ShalaDarpan, Salary, UDISE+, Exam) to find the exact walkthrough you need.',
          hi: 'सर्च बार या श्रेणी फ़िल्टर (IFMS 3.0, शाला दर्पण, वेतन, यू-डाइस+, परीक्षा) से आवश्यक लेख चुनें।',
        },
      },
      {
        heading: { en: 'Step 2: Follow Numbered Checklists & Export PDF', hi: 'चरण 2: चरणबद्ध सूची का पालन करें व PDF सहेजें' },
        body: {
          en: 'Read the step-by-step instructions and click PDF Export to keep an offline copy on your phone or office desktop.',
          hi: 'चरणबद्ध निर्देश पढ़ें और ऑफ़लाइन संदर्भ हेतु PDF डाउनलोड करें।',
        },
      },
    ],
    rulesEn: ['All blog guides are informational reference summaries—verify financial/legal orders against original Bikaner/Jaipur circulars.'],
    rulesHi: ['सभी ब्लॉग लेख सहायता एवं संदर्भ हेतु हैं—वित्तीय कार्यवाही से पूर्व मूल विभागीय आदेश अवश्य देखें।'],
    faqs: [
      {
        question: { en: 'Can I suggest a new blog topic or departmental guide?', hi: 'क्या मैं किसी नए विषय पर ब्लॉग लेख का सुझाव दे सकता हूँ?' },
        answer: {
          en: 'Yes! Post your requested topic right below in the Suggestion & Comments box and our editorial team will prioritize it.',
          hi: 'हाँ! नीचे दिए गए सुझाव व टिप्पणी अनुभाग में अपना विषय लिखें।',
        },
      },
      {
        question: { en: 'Are video tutorials also available for visual walkthroughs?', hi: 'क्या विज़ुअल मार्गदर्शन हेतु वीडियो ट्यूटोरियल भी उपलब्ध हैं?' },
        answer: {
          en: 'Yes, visit the YouTube Video Section linked below for curated video walkthroughs with printable step notes.',
          hi: 'हाँ, नीचे दिए गए यूट्यूब वीडियो अनुभाग में विषयवार वीडियो ट्यूटोरियल व PDF नोट्स उपलब्ध हैं।',
        },
      },
    ],
    related: [
      { label: { en: 'YouTube Video Tutorials', hi: 'यूट्यूब वीडियो अनुभाग' }, href: getWorkspaceHref('videos-hub'), tag: { en: 'Videos', hi: 'वीडियो' } },
      { label: { en: 'IFMS 3.0 Salary Bill Guide', hi: 'IFMS 3.0 वेतन बिल गाइड' }, href: '/guide/ifms-3-ddo-salary-bill-verification', tag: { en: 'Guide', hi: 'गाइड' } },
      { label: { en: 'UDISE+ Progression Guide', hi: 'UDISE+ प्रोग्रेशन गाइड' }, href: '/guide/udise-plus-student-progression-and-pen', tag: { en: 'Guide', hi: 'गाइड' } },
      { label: { en: 'Main Hub Home', hi: 'मुख्य केंद्र' }, href: '/', tag: { en: 'Hub', hi: 'मुख्य' } },
    ],
  },
  'videos-hub': {
    title: {
      en: 'YouTube Video Tutorials Section — Rajasthan Education Portals',
      hi: 'यूट्यूब वीडियो ट्यूटोरियल अनुभाग — राजस्थान शिक्षा पोर्टल',
    },
    seoDesc: {
      en: 'Watch curated Rajasthan Education YouTube tutorials for IFMS 3.0, ShalaDarpan, UDISE+, Pay Fixation & Exam tasks alongside printable PDF step notes.',
      hi: 'IFMS 3.0, शाला दर्पण, यू-डाइस+, वेतन स्थिरीकरण व परीक्षा कार्यों के चयनित यूट्यूब वीडियो ट्यूटोरियल देखें और चरणबद्ध PDF नोट्स डाउनलोड करें।',
    },
    schemaType: 'CollectionPage',
    departmentRef: { en: 'Visual Training & Portal Walkthrough Directory', hi: 'विज़ुअल प्रशिक्षण एवं पोर्टल मार्गदर्शिका डायरेक्टरी' },
    overviewEn: [
      'Many teachers and school clerks prefer watching a quick screen-walkthrough before performing unfamiliar portal actions on IFMS 3.0, ShalaDarpan, or UDISE+. The ShalaSahayak YouTube Video Section organizes focused Rajasthan Education video guides by module and pairs each topic with concise printable PDF step notes.',
    ],
    overviewHi: [
      'कई शिक्षक व कार्यालय कार्मिक IFMS 3.0, शाला दर्पण या यू-डाइस+ पर नया कार्य करने से पहले स्क्रीन वीडियो ट्यूटोरियल देखना पसंद करते हैं। शाला सहायक यूट्यूब वीडियो अनुभाग विषयवार वीडियो मार्गदर्शिका व प्रिंट-योग्य PDF नोट्स एक साथ उपलब्ध कराता है।',
    ],
    prereqEn: ['Stable mobile or desktop internet connection to open YouTube tutorial playlists, plus optional PDF notes download for offline revision.'],
    prereqHi: ['यूट्यूब ट्यूटोरियल देखने हेतु इंटरनेट कनेक्शन तथा ऑफ़लाइन पुनरावृत्ति हेतु PDF नोट्स डाउनलोड।'],
    steps: [
      {
        heading: { en: 'Step 1: Filter Tutorials by Portal Category', hi: 'चरण 1: पोर्टल श्रेणी के अनुसार वीडियो चुनें' },
        body: {
          en: 'Choose IFMS 3.0, ShalaDarpan, UDISE+, Fixation/Arrear, or Exam tutorials using the topic tabs.',
          hi: 'IFMS 3.0, शाला दर्पण, यू-डाइस+, वेतन एरियर या परीक्षा टैब से वांछित वीडियो ट्यूटोरियल चुनें।',
        },
      },
      {
        heading: { en: 'Step 2: Watch Tutorial & Download Printable Step Notes PDF', hi: 'चरण 2: वीडियो देखें व चरणबद्ध नोट्स PDF डाउनलोड करें' },
        body: {
          en: 'Open the tutorial directly on YouTube and download the companion PDF checklist to keep beside your computer while executing portal steps.',
          hi: 'यूट्यूब पर ट्यूटोरियल देखें और पोर्टल कार्य करते समय साथ रखने हेतु चरणबद्ध चेकलिस्ट PDF डाउनलोड करें।',
        },
      },
    ],
    rulesEn: ['Always verify that tutorial screen steps match the latest portal UI updates on official government websites.'],
    rulesHi: ['वीडियो देखने के बाद आधिकारिक पोर्टल के नवीनतम विकल्पों की पुष्टि अवश्य करें।'],
    faqs: [
      {
        question: { en: 'Can I download the written steps for each video tutorial as a PDF?', hi: 'क्या प्रत्येक वीडियो ट्यूटोरियल के लिखित चरण PDF में डाउनलोड हो सकते हैं?' },
        answer: {
          en: 'Yes. Every video card includes a companion PDF Notes export button so you can revise steps offline.',
          hi: 'हाँ। प्रत्येक वीडियो कार्ड के साथ PDF नोट्स डाउनलोड बटन उपलब्ध है।',
        },
      },
      {
        question: { en: 'Can users request a specific tutorial video?', hi: 'क्या उपयोगकर्ता किसी विशेष विषय के वीडियो ट्यूटोरियल की मांग कर सकते हैं?' },
        answer: {
          en: 'Yes! Drop your tutorial request in the Suggestion & Comments box directly below.',
          hi: 'हाँ! नीचे दिए गए सुझाव व टिप्पणी बॉक्स में अपना विषय लिखें।',
        },
      },
    ],
    related: [
      { label: { en: 'Editorial Blogs & Rule Guides', hi: 'संपादकीय ब्लॉग एवं गाइड' }, href: '/blogs', tag: { en: 'Blogs', hi: 'ब्लॉग' } },
      { label: { en: '8th Pay Salary Calculator', hi: '8वां वेतन कैलकुलेटर' }, href: getWorkspaceHref('eighth-cpc'), tag: { en: 'Teacher', hi: 'शिक्षक' } },
      { label: { en: 'Auto Fixation Arrear Maker', hi: 'वेतन एरियर मेकर' }, href: getWorkspaceHref('fixation'), tag: { en: 'Teacher', hi: 'शिक्षक' } },
      { label: { en: 'Main Hub Home', hi: 'मुख्य केंद्र' }, href: '/', tag: { en: 'Hub', hi: 'मुख्य' } },
    ],
  },
  'employee-suite': {
    title: {
      en: 'Rajasthan Govt Employee & School Utility Suite — DA 60%→63%, Fixation, Audits & Slabs',
      hi: 'राजस्थान राज्य कर्मचारी एवं विद्यालय यूटिलिटी सूट — DA 60%→63%, स्थिरीकरण, ऑडिट व स्लैब',
    },
    seoDesc: {
      en: 'Complete 10-section Rajasthan Finance Department & School utility directory with 40 unique interactive tools: DA 60% to 63% Arrear, Pay Matrix L-1 to L-24, MACP 9/18/27, GA-55 Tax, RGHS/GPF/SI Slabs, Audits, Shivira 2026-27, Krutidev & PDF Suite.',
      hi: 'राजस्थान वित्त विभाग व विद्यालय हेतु 10 अनुभागों व 40 विशिष्ट टूल्स की संपूर्ण डायरेक्टरी: DA 60% से 63% एरियर, पे-मैट्रिक्स L-1 से L-24, MACP 9/18/27, GA-55 टैक्स, RGHS/GPF/SI स्लैब, ऑडिट, शिविरा 2026-27, कृतिदेव व PDF सूट।',
    },
    schemaType: 'CollectionPage',
    departmentRef: {
      en: 'Rajasthan Finance Department (7th CPC / IFMS 3.0 / RSR 1951) & Education Dept Suite',
      hi: 'राजस्थान वित्त विभाग (7वां वेतन आयोग / IFMS 3.0 / RSR 1951) एवं शिक्षा विभाग सूट',
    },
    overviewEn: [
      'The ShalaSahayak Employee & School Utility Suite brings together 10 dedicated Rajasthan government service categories into one unified, bilingual, client-side workbench with zero duplicate tools. Teachers, PEEOs, DDOs, and ministerial staff can calculate DA 60% to 63% arrears, prepare probation Cell-1 and MACP 9/18/27 pay fixations, generate official orders, and export ready-to-submit Excel (.xlsx), bilingual PDF, and Word (.doc) documents directly from the browser.',
      'Every statutory table—including Rajasthan 7th CPC Pay Matrix Levels L-1 to L-24, RGHS/GPF/SI/GPA deduction slabs, FY 2026-27 Income Tax New vs Old Regime GA-55 audits, and the full 12-month Shivira Panchang 2026-27—works locally without uploading private employee payroll data to external servers.',
    ],
    overviewHi: [
      'शाला सहायक राज्य कर्मचारी व विद्यालय यूटिलिटी सूट राजस्थान सरकार के सभी 10 सेवा अनुभागों को एक ही द्विभाषी, क्लाइंट-साइड कार्यक्षेत्र में बिना किसी डुप्लीकेट टूल के उपलब्ध कराता है। शिक्षक, पीईईओ, डीडीओ व मंत्रालयिक कार्मिक DA 60% से 63% एरियर, प्रोबेशन सेल-1 व MACP 9/18/27 स्थिरीकरण, कार्यालय आदेश तथा Excel (.xlsx), PDF व Word (.doc) दस्तावेज़ सीधे ब्राउज़र में तैयार कर सकते हैं।',
      'राजस्थान 7वां वेतन आयोग पे-मैट्रिक्स L-1 से L-24, RGHS/GPF/SI/GPA कटौती स्लैब, वित्तीय वर्ष 2026-27 आयकर GA-55 ऑडिट व 12 माह का शिविरा पंचांग 2026-27 पूर्णतः ऑफलाइन-सुरक्षित रूप से कार्य करते हैं।',
    ],
    prereqEn: [
      'Keep Employee ID (RJ…), current Basic Pay / Pay Matrix Level (L-1 to L-24), Date of Joining / Confirmation, and GPF/SI/RGHS slab details handy for instant PDF & Excel generation.',
    ],
    prereqHi: [
      'त्वरित PDF व Excel निर्माण हेतु एम्प्लॉयी आईडी (RJ…), वर्तमान मूल वेतन / पे-मैट्रिक्स लेवल (L-1 से L-24), कार्यग्रहण/स्थायीकरण तिथि तथा GPF/SI/RGHS स्लैब विवरण साथ रखें।',
    ],
    steps: [
      {
        heading: { en: 'Step 1: Search or Filter Across 10 Service Sections', hi: 'चरण 1: 10 सेवा अनुभागों में खोजें या फ़िल्टर करें' },
        body: {
          en: 'Use the instant search bar, quick-filter chips (DA 60 to 63%, Pay Fixation, MACP 9-18-27, Excel/PDF/Word, Shivira Panchang), or sticky section tabs to locate any unique utility immediately.',
          hi: 'तुरंत खोज बॉक्स, क्विक-फ़िल्टर चिप्स (DA 60 से 63%, वेतन स्थिरीकरण, MACP 9-18-27, Excel/PDF/Word, शिविरा पंचांग) या अनुभाग टैब का उपयोग कर कोई भी विशिष्ट टूल खोलें।',
        },
      },
      {
        heading: { en: 'Step 2: Pin Daily Tools & Run Calculations Locally', hi: 'चरण 2: दैनिक टूल्स पिन करें व गणना करें' },
        body: {
          en: 'Click the Pin button on frequently used calculators so they stay saved in your browser Quick Access bar, enter employee or school details, and review live statutory outputs.',
          hi: 'बार-बार उपयोग होने वाले कैलकुलेटर को पिन करें ताकि वे ब्राउज़र के क्विक एक्सेस बार में सुरक्षित रहें, विवरण भरें और सटीक परिणाम जांचें।',
        },
      },
      {
        heading: { en: 'Step 3: Preview & Export PDF, Excel (.xlsx) or Word (.doc)', hi: 'चरण 3: PDF प्रिव्यू, Excel (.xlsx) या Word (.doc) डाउनलोड करें' },
        body: {
          en: 'Every tool includes bilingual PDF preview before download, and order/arrear sheets also support instant Excel (.xlsx) and editable Word (.doc) export for IFMS 3.0 & DDO records.',
          hi: 'प्रत्येक टूल में डाउनलोड से पहले हिंदी/अंग्रेज़ी PDF प्रिव्यू उपलब्ध है, और आदेश/एरियर शीट में IFMS 3.0 व DDO रिकॉर्ड हेतु Excel (.xlsx) व Word (.doc) एक्सपोर्ट भी शामिल है।',
        },
      },
    ],
    rulesEn: [
      'DA Arrear sheets follow Rajasthan Finance Department rounding (Math.round per rupee) and reflect the progression 50% → 53% → 55% → 58% → 60% → 63%.',
      'Always cross-verify generated pay fixation orders and deductions against the latest official Rajasthan Finance Department & IFMS 3.0 orders before final bill submission.',
    ],
    rulesHi: [
      'DA एरियर शीट राजस्थान वित्त विभाग के पूर्णांकन नियम (निकटतम रुपये में Math.round) तथा 50% → 53% → 55% → 58% → 60% → 63% क्रम के अनुसार तैयार की जाती हैं।',
      'अंतिम बिल प्रस्तुति से पूर्व राजस्थान वित्त विभाग व IFMS 3.0 के नवीनतम परिपत्र से मिलान अवश्य करें।',
    ],
    faqs: [
      {
        question: { en: 'Are all employee utilities free and available in both Hindi and English?', hi: 'क्या सभी कर्मचारी टूल निःशुल्क हैं और हिंदी व अंग्रेज़ी दोनों में काम करते हैं?' },
        answer: {
          en: 'Yes. Every unique tool across all 10 sections is completely free, runs locally in your browser without registration, and switches smoothly between English and Hindi along with bilingual PDF preview.',
          hi: 'हाँ। सभी 10 अनुभागों के प्रत्येक विशिष्ट टूल पूर्णतः निःशुल्क हैं, बिना लॉगिन ब्राउज़र में चलते हैं और हिंदी/अंग्रेज़ी PDF प्रिव्यू का समर्थन करते हैं।',
        },
      },
      {
        question: { en: 'Do my pinned tools stay saved on my device?', hi: 'क्या मेरे पिन किए गए टूल डिवाइस में सुरक्षित रहते हैं?' },
        answer: {
          en: 'Yes. Pinned quick-access tools are saved automatically in your browser localStorage and restored whenever you return to ShalaSahayak.in.',
          hi: 'हाँ। पिन किए गए टूल आपके ब्राउज़र के localStorage में स्वतः सेव रहते हैं।',
        },
      },
    ],
    related: [
      { label: { en: 'DA 60% to 63% Arrear Calculator', hi: 'DA 60% से 63% एरियर कैलकुलेटर' }, href: getSuiteToolHref('da-arrear-calculator-60-to-63'), tag: { en: 'DA #1', hi: 'DA #1' } },
      { label: { en: 'MACP 9/18/27 Pay Fixation', hi: 'MACP 9/18/27 वेतन स्थिरीकरण' }, href: getSuiteToolHref('macp-acp-9-18-27-pay-matrix-calculator'), tag: { en: 'Fixation', hi: 'स्थिरीकरण' } },
      { label: { en: 'Pay Matrix L-1 to L-24 Table', hi: 'पे-मैट्रिक्स L-1 से L-24 तालिका' }, href: getSuiteToolHref('7th-cpc-pay-matrix-table-l1-to-l24'), tag: { en: 'Matrix', hi: 'मैट्रिक्स' } },
      { label: { en: 'Shivira Panchang 2026-27', hi: 'शिविरा पंचांग 2026-27' }, href: getSuiteToolHref('shivira-panchang-academic-calendar-2026-27'), tag: { en: 'Shivira', hi: 'शिविरा' } },
    ],
  },
  'da-orders-ifms': {
    title: {
      en: 'Rajasthan DA Order 60 to 63% & IFMS 3.0 Slip PDF Guide',
      hi: 'राजस्थान DA आदेश 60 से 63% व IFMS 3.0 सैलरी स्लिप PDF गाइड',
    },
    seoDesc: {
      en: 'Track Rajasthan DA orders (58% to 60% & 60% to 63%), compute cash vs GPF arrear sheets, and download IFMS 3.0 / PayManager salary slip PDFs step by step.',
      hi: 'राजस्थान वित्त विभाग DA आदेश (58%→60% व 60%→63%) ट्रैक करें, कैश बनाम GPF एरियर शीट बनाएँ और IFMS 3.0 / पे-मैनेजर सैलरी स्लिप PDF डाउनलोड करें।',
    },
    schemaType: 'WebApplication',
    departmentRef: {
      en: 'Rajasthan Finance Department (Rules Division) & IFMS 3.0 / PayManager',
      hi: 'राजस्थान वित्त विभाग (नियम अनुभाग) एवं IFMS 3.0 / पे-मैनेजर',
    },
    overviewEn: [
      'Rajasthan government teachers and state employees regularly verify Finance Department Dearness Allowance (DA) enhancement orders—specifically the 58% to 60% and 60% to 63% revisions—alongside downloading monthly salary slips and GA-55 annual statements from IFMS 3.0 and PayManager.',
      'This dedicated DA Order Tracker and IFMS 3.0 Slip Download Hub consolidates every Rajasthan DA revision table, cash versus GPF/GPF-2004 deposit rules, an instant print-ready DA arrear breakdown calculator for Levels L-1 to L-24, and verified SSO / IFMS 3.0 ESS Portal salary slip PDF download steps.',
    ],
    overviewHi: [
      'राजस्थान के राजकीय शिक्षक व कर्मचारी वित्त विभाग के महंगाई भत्ता (DA) वृद्धि आदेशों—विशेष रूप से 58% से 60% तथा 60% से 63%—का सत्यापन करने के साथ IFMS 3.0 व पे-मैनेजर से मासिक वेतन पर्ची एवं GA-55 विवरण डाउनलोड करते हैं।',
      'यह समर्पित DA ऑर्डर ट्रैकर एवं IFMS 3.0 स्लिप गाइड हब सभी DA संशोधन आदेशों की तालिका, कैश बनाम GPF/GPF-2004 जमा नियम, लेवल L-1 से L-24 हेतु त्वरित DA एरियर कैलकुलेटर (प्रिंट-रेडी PDF सहित) और SSO / IFMS 3.0 वेतन पर्ची डाउनलोड चरण एक स्थान पर प्रदान करता है।',
    ],
    prereqEn: [
      'Active Rajasthan SSO ID (RJ...) mapped to your Employee ID on IFMS 3.0 Employee Self Service (ESS).',
      'Current 7th CPC Basic Pay and Pay Matrix Level (e.g. L-10 3rd Grade, L-11 2nd Grade, L-12 Lecturer).',
      'Registered mobile number linked to Jan Aadhaar / SSO for PayManager & IFMS 3.0 OTP verification.',
    ],
    prereqHi: [
      'आपकी सक्रिय राजस्थान SSO आईडी (RJ...) जो IFMS 3.0 एम्प्लॉयी सेल्फ सर्विस (ESS) से जुड़ी हो।',
      'वर्तमान 7वां वेतन मूल वेतन और पे-मैट्रिक्स लेवल (L-10, L-11, L-12 आदि)।',
      'IFMS 3.0 व पे-मैनेजर OTP सत्यापन हेतु पंजीकृत मोबाइल नंबर।',
    ],
    steps: [
      {
        heading: { en: 'Step 1: Verify Applicable DA Order (58%→60% or 60%→63%)', hi: 'चरण 1: लागू DA आदेश (58%→60% या 60%→63%) जांचें' },
        body: {
          en: 'Inspect the Rajasthan Finance Department DA order table above to confirm the effective date, applicable months, and whether the arrear portion credits to GPF / GPF-2004 or pays in cash.',
          hi: 'ऊपर दी गई राजस्थान वित्त विभाग DA तालिका में प्रभावी तिथि, देय माह तथा कैश बनाम GPF / GPF-2004 जमा नियम की पुष्टि करें।',
        },
      },
      {
        heading: { en: 'Step 2: Calculate Monthly DA Hike & Print Arrear Sheet PDF', hi: 'चरण 2: मासिक DA वृद्धि गणना व एरियर शीट PDF प्रिंट करें' },
        body: {
          en: 'Select your Pay Level (L-10, L-11, L-12, etc.), Basic Pay, and arrear months in the interactive calculator to inspect exact Due vs Drawn DA differences and print a clean PDF sheet for DDO verification.',
          hi: 'इंटरैक्टिव कैलकुलेटर में अपना पे-लेवल, मूल वेतन व माह चुनकर देय बनाम आहरित DA अंतर देखें और डीडीओ सत्यापन हेतु PDF प्रिंट करें।',
        },
      },
      {
        heading: { en: 'Step 3: Download Salary Slip PDF from IFMS 3.0 (SSO)', hi: 'चरण 3: IFMS 3.0 (SSO) से वेतन पर्ची PDF डाउनलोड करें' },
        body: {
          en: 'Sign in at sso.rajasthan.gov.in → open the IFMS 3.0 icon → click Employee Self Service (ESS) → navigate to Employee Reports → Salary Slip → pick Financial Year & Month → click Download PDF.',
          hi: 'sso.rajasthan.gov.in पर लॉगिन करें → IFMS 3.0 ऐप खोलें → Employee Self Service (ESS) → Employee Reports → Salary Slip → वर्ष व माह चुनें → Download PDF पर क्लिक करें।',
        },
      },
      {
        heading: { en: 'Step 4: Cross-Check Legacy PayManager Slips & GA-55', hi: 'चरण 4: पुराने पे-मैनेजर बिल व GA-55 का मिलान करें' },
        body: {
          en: 'For pre-IFMS 3.0 financial years, log in to paymanager.rajasthan.gov.in using Employee Login, open Employee Corner → Employee Report → Pay Slip / GA-55, and match GPF/SI/RGHS deductions before tax filing.',
          hi: 'पूर्व वित्तीय वर्षों के लिए paymanager.rajasthan.gov.in पर Employee Login से Employee Corner → Pay Slip / GA-55 डाउनलोड कर GPF/SI/RGHS कटौतियों का मिलान करें।',
        },
      },
    ],
    rulesEn: [
      'Rajasthan DA arrears for prior months are typically credited to the employee GPF / GPF-2004 account (for OPS/post-2004 state staff) while subsequent monthly bills reflect enhanced DA in cash.',
      'Always verify the official Finance Department (Rules Division) order number on finance.rajasthan.gov.in before DDO bill submission.',
    ],
    rulesHi: [
      'राजस्थान में पूर्व माह का DA एरियर सामान्यतः कार्मिक के GPF / GPF-2004 खाते में जमा होता है जबकि आदेश उपरांत मासिक वेतन में बढ़ा हुआ DA नकद देय होता है।',
      'डीडीओ बिल प्रस्तुत करने से पूर्व finance.rajasthan.gov.in पर जारी आधिकारिक वित्त विभाग आदेश संख्या से मिलान अवश्य करें।',
    ],
    faqs: [
      {
        question: { en: 'How do I download my salary slip PDF from IFMS 3.0 Rajasthan?', hi: 'IFMS 3.0 राजस्थान से सैलरी स्लिप PDF कैसे डाउनलोड करें?' },
        answer: {
          en: 'Log in to Rajasthan SSO (sso.rajasthan.gov.in), launch IFMS 3.0, choose Employee Self Service (ESS), open Employee Reports > Salary Slip, select the financial year and month, and export the official PDF.',
          hi: 'राजस्थान SSO पर लॉगिन कर IFMS 3.0 खोलें, Employee Self Service (ESS) में Employee Reports > Salary Slip चुनें, वर्ष व माह चुनकर आधिकारिक PDF डाउनलोड करें।',
        },
      },
      {
        question: { en: 'What is the monthly DA increase when Rajasthan DA rises from 60% to 63%?', hi: 'राजस्थान में DA 60% से 63% होने पर मासिक वेतन कितना बढ़ता है?' },
        answer: {
          en: 'A 3% DA hike adds 3% of your Basic Pay every month. For example, on a Basic Pay of ₹38,000 (Level-10 3rd Grade Teacher), monthly DA rises by ₹1,140 (from ₹22,800 to ₹23,940).',
          hi: '3% DA वृद्धि से आपके मूल वेतन का 3% प्रति माह बढ़ता है। उदाहरणतः ₹38,000 मूल वेतन (L-10 तृतीय श्रेणी शिक्षक) पर मासिक DA ₹1,140 बढ़कर ₹23,940 हो जाता है।',
        },
      },
      {
        question: { en: 'What was the difference in the Rajasthan 58% to 60% DA order vs 60% to 63%?', hi: 'राजस्थान DA 58% से 60% और 60% से 63% आदेश में क्या अंतर है?' },
        answer: {
          en: 'The 58% to 60% revision granted a 2% DA increment, whereas the 60% to 63% revision adds a 3% DA increment on the same 7th CPC Basic Pay matrix. Both follow Rajasthan Finance Dept rounding to the nearest rupee.',
          hi: '58% से 60% संशोधन में 2% की वृद्धि थी जबकि 60% से 63% संशोधन में 3% की वृद्धि होती है। दोनों में राजस्थान वित्त विभाग के निकटतम रुपये पूर्णांकन नियम लागू होते हैं।',
        },
      },
    ],
    related: [
      { label: { en: '8th Pay Commission Salary Calculator', hi: '8वां वेतन आयोग सैलरी कैलकुलेटर' }, href: getWorkspaceHref('eighth-cpc'), tag: { en: '8th CPC', hi: '8th CPC' } },
      { label: { en: 'MACP & 9-18-27 Selection Grade Forms', hi: 'MACP व 9-18-27 चयनित वेतनमान फॉर्म' }, href: getWorkspaceHref('service-forms-kit'), tag: { en: 'Forms', hi: 'फॉर्म' } },
      { label: { en: 'IFMS 3.0 vs PayManager Comparison', hi: 'IFMS 3.0 बनाम पे-मैनेजर तुलना' }, href: getComparisonHref('ifms-3-vs-paymanager-rajasthan'), tag: { en: 'Compare', hi: 'तुलना' } },
      { label: { en: 'DA 60% to 63% Master Sheet Tool', hi: 'DA 60→63% मास्टर शीट टूल' }, href: getSuiteToolHref('da-arrear-calculator-60-to-63'), tag: { en: 'Arrear', hi: 'एरियर' } },
    ],
  },
  'service-forms-kit': {
    title: {
      en: 'MACP Option Form (English) & 9-18-27 Form (Hindi) PDF',
      hi: 'MACP ऑप्शन फॉर्म (अंग्रेज़ी) व 9-18-27 चयनित वेतनमान (हिंदी) PDF',
    },
    seoDesc: {
      en: 'Download fillable printable MACP Option Form Rajasthan PDF in English, 9-18-27 Selection Grade Form in Hindi & check Option-I vs Option-II fixation gain.',
      hi: 'राजस्थान MACP ऑप्शन फॉर्म (अंग्रेज़ी PDF), 9-18-27 चयनित वेतनमान आवेदन प्रपत्र (हिंदी PDF) भरें व प्रिंट करें तथा Option-I बनाम Option-II स्थिरीकरण लाभ जांचें।',
    },
    schemaType: 'WebApplication',
    departmentRef: {
      en: 'Rajasthan Civil Services (Revised Pay) Rules 2017 — MACP & 9-18-27 Selection Grade',
      hi: 'राजस्थान सिविल सेवा (संशोधित वेतन) नियम 2017 — MACP एवं 9-18-27 चयनित वेतनमान',
    },
    overviewEn: [
      'Completing 9, 18, or 27 years of regular service in Rajasthan Education Department entitles teachers and state staff to Selection Grade / Modified Assured Career Progression (MACP). Submitting the correct MACP Option Form (English) and 9-18-27 Selection Grade Application Form (Hindi) within the statutory 1-month window is essential to avoid permanent monthly pay fixation loss.',
      'This interactive Rajasthan Teacher Service Forms & Fixation Kit lets you auto-fill staff records from your Local Data Hub (or enter details manually), compare Option-I (date of MACP) vs Option-II (next 1 July annual increment date), and print or save crisp bilingual official PDF forms directly from your browser.',
    ],
    overviewHi: [
      'राजस्थान शिक्षा विभाग में 9, 18 अथवा 27 वर्ष की नियमित सेवा पूर्ण करने पर शिक्षकों व कार्मिकों को चयनित वेतनमान (9-18-27 / MACP) देय होता है। वेतन स्थिरीकरण हानि से बचने के लिए निर्धारित 1 माह की अवधि में सही MACP ऑप्शन फॉर्म (अंग्रेज़ी) तथा 9-18-27 चयनित वेतनमान प्रपत्र (हिंदी) जमा करना अनिवार्य है।',
      'यह इंटरैक्टिव राजस्थान शिक्षक सेवा प्रपत्र व स्थिरीकरण किट आपको लोकल डेटाबेस से कार्मिक विवरण भरकर Option-I (MACP तिथि) बनाम Option-II (आगामी 1 जुलाई वेतन वृद्धि तिथि) की तुलना करने तथा तुरंत स्वच्छ PDF डाउनलोड/प्रिंट करने की सुविधा देती है।',
    ],
    prereqEn: [
      'First regular appointment order date, Probation Confirmation order copy, and Service Book verification page.',
      'Last 7 years satisfactory APAR summary, No Departmental Enquiry (16/17 CCA) certificate, and Child Count declaration.',
      'Current 7th CPC Pay Level and Basic Pay from your latest IFMS 3.0 salary slip.',
    ],
    prereqHi: [
      'प्रथम नियमित नियुक्ति आदेश तिथि, परिवीक्षा स्थायीकरण आदेश एवं सेवा पुस्तिका सत्यापन पृष्ठ।',
      'विगत 7 वर्षों के संतोषजनक APAR, विभागीय जांच न होने (16/17 CCA) का प्रमाण-पत्र एवं संतान संबंधी घोषणा-पत्र।',
      'नवीनतम IFMS 3.0 वेतन पर्ची से वर्तमान 7वां पे-लेवल एवं मूल वेतन।',
    ],
    steps: [
      {
        heading: { en: 'Step 1: Compare Option-I vs Option-II Before Signing', hi: 'चरण 1: हस्ताक्षर से पूर्व Option-I बनाम Option-II जांचें' },
        body: {
          en: 'Use the built-in Fixation Loss Checker above. When your MACP completion date falls between January and June, choosing Option-II (deferring fixation to 1 July) often protects your regular annual increment plus MACP increment together.',
          hi: 'ऊपर दिए गए स्थिरीकरण हानि चेकर से जांचें। यदि आपकी MACP तिथि जनवरी से जून के बीच है, तो Option-II (1 जुलाई को स्थिरीकरण) चुनने से वार्षिक वेतन वृद्धि और MACP दोनों का लाभ सुरक्षित रहता है।',
        },
      },
      {
        heading: { en: 'Step 2: Fill MACP Option Form (English) or 9-18-27 Form (Hindi)', hi: 'चरण 2: MACP ऑप्शन फॉर्म (अंग्रेज़ी) या 9-18-27 फॉर्म (हिंदी) भरें' },
        body: {
          en: 'Switch between the English MACP Option Form and Hindi 9-18-27 Selection Grade Proforma tabs, enter your Employee ID, school name, appointment date, and pay level, or pick directly from Local DB.',
          hi: 'अंग्रेज़ी MACP ऑप्शन फॉर्म अथवा हिंदी 9-18-27 चयनित वेतनमान टैब चुनें और कार्मिक आईडी, विद्यालय नाम, नियुक्ति तिथि व पे-लेवल भरें।',
        },
      },
      {
        heading: { en: 'Step 3: Print / Save Official PDF & Attach Checklist Enclosures', hi: 'चरण 3: आधिकारिक PDF प्रिंट करें व संलग्नक जोड़ें' },
        body: {
          en: 'Click Print / Save PDF to export an A4 office-ready form, sign at the employee block, get PEEO/Principal countersignature, and forward to CBEO/DEO along with the 7-year APAR and child declaration.',
          hi: 'Print / Save PDF बटन से A4 कार्यालय-उपयोगी प्रपत्र डाउनलोड करें, कार्मिक व संस्थाप्रधान हस्ताक्षर कराकर 7-वर्ष APAR व संतान घोषणा के साथ CBEO/DEO को भिजवाएँ।',
        },
      },
    ],
    rulesEn: [
      'Option Once Exercised Is Final: Under RCS (Revised Pay) Rules 2017 Rule 14/15, your MACP option must be submitted within 1 month of the order date.',
      'Always attach the self-attested Child Count Declaration (post-01.06.2002 norm) and Non-Pendency of 16/17 CCA enquiry certificate.',
    ],
    rulesHi: [
      'विकल्प एक बार देने पर अंतिम माना जाता है: RCS (संशोधित वेतन) नियम 2017 के तहत आदेश जारी होने के 1 माह के भीतर विकल्प पत्र देना आवश्यक है।',
      'आवेदन के साथ स्व-प्रमाणित संतान घोषणा-पत्र (01.06.2002 नियम) व 16/17 CCA जांच लंबित न होने का प्रमाण-पत्र अवश्य संलग्न करें।',
    ],
    faqs: [
      {
        question: { en: 'Where can I download the MACP Option Form Rajasthan PDF in English?', hi: 'राजस्थान का MACP ऑप्शन फॉर्म अंग्रेज़ी PDF कहाँ से डाउनलोड करें?' },
        answer: {
          en: 'Use the interactive MACP Option Form (English) tab on this page to fill your details (or keep fields blank for handwritten entry) and export a clean A4 printable PDF immediately.',
          hi: 'इसी पृष्ठ पर दिए गए MACP Option Form (English) टैब में विवरण भरकर (या रिक्त छोड़कर) तुरंत स्वच्छ A4 प्रिंट-रेडी PDF डाउनलोड कर सकते हैं।',
        },
      },
      {
        question: { en: 'How do I avoid pay fixation loss while filling the 9-18-27 Selection Grade form?', hi: '9-18-27 चयनित वेतनमान प्रपत्र भरते समय वेतन स्थिरीकरण हानि से कैसे बचें?' },
        answer: {
          en: 'Check whether your 9/18/27 completion date precedes 1 July. If it falls within 1–6 months before 1 July, Option-II (fixation on 1 July after drawing the annual increment in the existing level) prevents losing 6–11 months of increment progression.',
          hi: 'यदि आपकी 9/18/27 सेवा पूर्ण तिथि 1 जुलाई से 1–6 माह पूर्व आती है, तो Option-II (1 जुलाई को वार्षिक वेतन वृद्धि के बाद स्थिरीकरण) चुनने से वेतन हानि से बचा जा सकता है।',
        },
      },
      {
        question: { en: 'What documents are required with the 9-18-27 Selection Grade Hindi application?', hi: '9-18-27 चयनित वेतनमान हिंदी आवेदन के साथ कौन-से दस्तावेज़ लगते हैं?' },
        answer: {
          en: 'Attach your First Appointment Order, Probation Confirmation Order, previous Selection Grade order (for 18/27 years), 7-year APAR satisfactory report, Child Count certificate, and Principal/PEEO forwarding letter.',
          hi: 'प्रथम नियुक्ति आदेश, स्थायीकरण आदेश, पूर्व चयनित वेतनमान आदेश (18/27 वर्ष हेतु), 7 वर्ष की APAR रिपोर्ट, संतान घोषणा व संस्थाप्रधान अग्रेषण पत्र संलग्न करें।',
        },
      },
    ],
    related: [
      { label: { en: 'IFMS 3.0 PayManager Salary Slip Guide', hi: 'IFMS 3.0 पे-मैनेजर सैलरी स्लिप गाइड' }, href: getWorkspaceHref('da-orders-ifms'), tag: { en: 'IFMS', hi: 'IFMS' } },
      { label: { en: 'Auto Fixation Arrear Calculator', hi: 'ऑटो स्थिरीकरण एरियर कैलकुलेटर' }, href: getWorkspaceHref('fixation'), tag: { en: 'Arrear', hi: 'एरियर' } },
      { label: { en: 'Shala Darpan Staff Login & MDM Hub', hi: 'शाला दर्पण स्टाफ़ लॉगिन व MDM हब' }, href: getWorkspaceHref('mdm-shaladarpan-hub'), tag: { en: 'ShalaDarpan', hi: 'शाला दर्पण' } },
      { label: { en: '8th Pay Commission Salary Calculator', hi: '8वां वेतन आयोग सैलरी कैलकुलेटर' }, href: getWorkspaceHref('eighth-cpc'), tag: { en: '8th CPC', hi: '8th CPC' } },
    ],
  },
  'mdm-shaladarpan-hub': {
    title: {
      en: 'MDM Cook Salary 2026 PDF, In-Charge & Shala Darpan Staff',
      hi: 'मिड डे मील कुक मानदेय 2026 PDF, प्रभारी व शाला दर्पण स्टाफ़ लॉगिन',
    },
    seoDesc: {
      en: 'Check Rajasthan Mid-Day Meal (PM POSHAN) 2026 Cook-cum-Helper monthly honorarium PDF, MDM In-charge register format & Shala Darpan Staff Login steps.',
      hi: 'राजस्थान मिड डे मील (PM POSHAN) 2026 कुक-कम-हेल्पर मासिक मानदेय PDF, मिड डे मील प्रभारी का नाम/पंजिका प्रारूप व शाला दर्पण स्टाफ़ लॉगिन गाइड देखें।',
    },
    schemaType: 'WebApplication',
    departmentRef: {
      en: 'Mid-Day Meal (PM POSHAN) Rajasthan Commissionerate & Shala Darpan Staff Window',
      hi: 'आयुक्तालय मिड डे मील (PM POSHAN) राजस्थान एवं शाला दर्पण स्टाफ़ विंडो',
    },
    overviewEn: [
      'Every Rajasthan government primary and upper primary school manages two high-frequency administrative tasks: maintaining PM POSHAN (Mid-Day Meal) Cook-cum-Helper monthly honorarium registers under the appointed School MDM In-charge, and completing daily teacher workflows on the Shala Darpan Staff Window (leave, APAR, joining, and attendance across Udaipur and all 41 districts).',
      'This unified MDM Honorarium & Shala Darpan Quick-Action Hub provides a 2026 Cook-cum-Helper monthly honorarium bill & MDM In-charge order PDF generator, an official MDM In-charge (मिड डे मील प्रभारी) duties checklist, and a direct step-by-step Shala Darpan Staff Login workflow guide.',
    ],
    overviewHi: [
      'राजस्थान के प्रत्येक राजकीय प्राथमिक व उच्च प्राथमिक विद्यालय में दो महत्वपूर्ण दैनिक कार्य नियमित रूप से संचालित होते हैं: विद्यालय के मिड डे मील प्रभारी के निर्देशन में PM POSHAN (MDM) कुक-कम-हेल्पर मासिक मानदेय पंजिका संधारण, तथा शाला दर्पण स्टाफ़ विंडो (अवकाश, APAR, उपस्थिति व कार्यग्रहण—उदयपुर सहित राजस्थान के सभी जिलों हेतु) का संचालन।',
      'यह एकीकृत मिड डे मील मानदेय एवं शाला दर्पण त्वरित कार्य हब आपको 2026 कुक-कम-हेल्पर मासिक मानदेय बिल व मिड डे मील प्रभारी आदेश PDF जनरेटर, प्रभारी कर्तव्य चेकलिस्ट तथा शाला दर्पण स्टाफ़ लॉगिन की संपूर्ण प्रक्रिया उपलब्ध कराता है।',
    ],
    prereqEn: [
      'School UDISE Code, District/Block name, appointed MDM In-charge Teacher name (मिड डे मील प्रभारी का नाम), and active Cook-cum-Helper list.',
      'Shala Darpan Staff Window NIC-SD Staff ID and password for teacher self-service login.',
      'Monthly student beneficiary attendance count (Classes 1–5 and 6–8) for PM POSHAN stock & honorarium verification.',
    ],
    prereqHi: [
      'विद्यालय UDISE कोड, जिला/ब्लॉक, नियुक्त मिड डे मील प्रभारी का नाम व कार्यरत कुक-कम-हेल्पर सूची।',
      'शिक्षक सेल्फ-सर्विस लॉगिन हेतु शाला दर्पण स्टाफ़ विंडो NIC-SD आईडी एवं पासवर्ड।',
      'PM POSHAN खाद्यान्न व मानदेय सत्यापन हेतु कक्षा 1–5 व 6–8 की मासिक लाभार्थी छात्र उपस्थिति।',
    ],
    steps: [
      {
        heading: { en: 'Step 1: Enter School Details, MDM In-Charge Name & Cooks', hi: 'चरण 1: विद्यालय विवरण, मिड डे मील प्रभारी का नाम व कुक जोड़ें' },
        body: {
          en: 'Fill your School Name, District (e.g., Udaipur, Jaipur, Jodhpur), appointed MDM In-charge name (मिड डे मील योजना के प्रभारी का नाम), and Cook-cum-Helper roster with current monthly honorarium rate.',
          hi: 'विद्यालय नाम, जिला (जैसे उदयपुर, जयपुर, जोधपुर), नियुक्त मिड डे मील प्रभारी का नाम तथा कुक-कम-हेल्पर विवरण व मासिक मानदेय दर दर्ज करें।',
        },
      },
      {
        heading: { en: 'Step 2: Export Official 2026 MDM Honorarium & In-Charge PDF', hi: 'चरण 2: 2026 MDM मानदेय व प्रभारी आदेश PDF डाउनलोड करें' },
        body: {
          en: 'Click Print / Save PDF to generate a signed-ready Cook-cum-Helper monthly honorarium verification sheet and MDM In-charge order format for SMC/PEEO records.',
          hi: 'Print / Save PDF बटन से एसएमसी/पीईईओ रिकॉर्ड हेतु हस्ताक्षर-योग्य कुक-कम-हेल्पर मासिक मानदेय सत्यापन शीट व मिड डे मील प्रभारी आदेश डाउनलोड करें।',
        },
      },
      {
        heading: { en: 'Step 3: Open Shala Darpan Staff Window & Complete Teacher Tasks', hi: 'चरण 3: शाला दर्पण स्टाफ़ विंडो खोलें व दैनिक कार्य पूर्ण करें' },
        body: {
          en: 'Use the official Shala Darpan Staff Login portal link (rajshaladarpan.rajasthan.gov.in), enter your Staff NIC-SD ID, password, and captcha, and navigate directly to Apply for Leave, APAR, or Staff Profile.',
          hi: 'आधिकारिक शाला दर्पण स्टाफ़ लॉगिन लिंक (rajshaladarpan.rajasthan.gov.in) पर अपनी Staff NIC-SD आईडी, पासवर्ड व कैप्चा से लॉगिन कर अवकाश (CL/PL), APAR या प्रोफ़ाइल कार्य पूर्ण करें।',
        },
      },
    ],
    rulesEn: [
      'MDM Cook-cum-Helper monthly honorarium is paid for 10 academic working months per session as per Rajasthan MDM Commissionerate circulars and transferred directly via DBT/SMC bank account.',
      'School-level MDM In-charge (मिड डे मील प्रभारी) is formally appointed by the Principal/Headmaster via written office order and recorded in the Shivira Work Distribution Register.',
    ],
    rulesHi: [
      'राजस्थान मिड डे मील आयुक्तालय आदेशों के अनुसार कुक-कम-हेल्पर मानदेय सत्र के 10 कार्यशील माह हेतु देय होता है तथा भुगतान सीधे बैंक खाते (DBT/SMC) के माध्यम से किया जाता है।',
      'विद्यालय स्तर पर मिड डे मील प्रभारी की नियुक्ति प्रधानाचार्य/संस्थाप्रधान द्वारा लिखित कार्यालय आदेश एवं शिविरा कार्य विभाजन पंजिका में दर्ज कर की जाती है।',
    ],
    faqs: [
      {
        question: { en: 'What is the Rajasthan Mid-Day Meal (MDM) Cook-cum-Helper salary per month in 2026?', hi: 'राजस्थान में मिड डे मील कुक-कम-हेल्पर का 2026 में मासिक मानदेय कितना है?' },
        answer: {
          en: 'Following Rajasthan State Budget honorarium revisions (incremental annual 10% enhancements notified by the Rajasthan MDM Commissionerate over the ₹2,000+ state-top-up structure), schools verify the active monthly rate per the latest district DEO/MDM order and disburse honorarium for 10 school working months.',
          hi: 'राजस्थान सरकार के बजट मानदेय संशोधनों एवं आयुक्तालय मिड डे मील के वार्षिक वृद्धि परिपत्रों के अनुसार विद्यालय जिला शिक्षा अधिकारी (MDM) के नवीनतम आदेशित मासिक दर से 10 कार्यशील माह का मानदेय भुगतान करते हैं।',
        },
      },
      {
        question: { en: 'मिड डे मील योजना के प्रभारी का नाम कैसे व कहाँ दर्ज होता है?', hi: 'मिड डे मील योजना के प्रभारी का नाम कैसे व कहाँ दर्ज होता है?' },
        answer: {
          en: 'In Rajasthan government schools, the Principal or Headmaster appoints a regular teacher as School MDM In-charge (मिड डे मील प्रभारी) through the annual Shivira Work Distribution Order and updates the In-charge details on Shala Darpan and the MDM Stock/Taste Register.',
          hi: 'राजस्थान के राजकीय विद्यालयों में प्रधानाचार्य/संस्थाप्रधान वार्षिक शिविरा कार्य विभाजन आदेश द्वारा किसी नियमित शिक्षक को विद्यालय मिड डे मील प्रभारी नियुक्त करते हैं तथा उनका नाम शाला दर्पण व MDM स्टॉक/चखना पंजिका में दर्ज किया जाता है।',
        },
      },
      {
        question: { en: 'How do teachers in Udaipur and Rajasthan access Shala Darpan Staff Login?', hi: 'उदयपुर व राजस्थान के शिक्षक शाला दर्पण स्टाफ़ लॉगिन कैसे खोलें?' },
        answer: {
          en: 'Shala Darpan Staff Window is a unified statewide online portal (rajshaladarpan.rajasthan.gov.in) used by teachers in Udaipur and all 41 Rajasthan districts. Click Staff Window → Staff Login, enter your 7-digit Staff NIC-SD ID, password, and captcha.',
          hi: 'शाला दर्पण स्टाफ़ विंडो (rajshaladarpan.rajasthan.gov.in) उदयपुर सहित राजस्थान के सभी 41 जिलों के शिक्षकों हेतु एकीकृत ऑनलाइन पोर्टल है। Staff Window → Staff Login पर अपनी 7-अंकीय Staff NIC-SD आईडी व पासवर्ड से लॉगिन करें।',
        },
      },
    ],
    related: [
      { label: { en: 'School Time Table PDF Maker', hi: 'विद्यालय समय-सारणी PDF मेकर' }, href: getWorkspaceHref('timetable'), tag: { en: 'Timetable', hi: 'समय-सारणी' } },
      { label: { en: 'MDM PM POSHAN Ration Calculator', hi: 'MDM राशन व कुकिंग कॉस्ट कैलकुलेटर' }, href: getCalculatorHref('mdm'), tag: { en: 'MDM Calc', hi: 'MDM कैलक' } },
      { label: { en: 'Work Incharge Maker (Shivira)', hi: 'शिविरा कार्य प्रभारी मेकर' }, href: getWorkspaceHref('work-incharge'), tag: { en: 'Incharge', hi: 'प्रभारी' } },
      { label: { en: 'MACP & 9-18-27 Selection Grade Forms', hi: 'MACP व 9-18-27 चयनित वेतनमान फॉर्म' }, href: getWorkspaceHref('service-forms-kit'), tag: { en: 'Forms', hi: 'फॉर्म' } },
    ],
  },
  'work-incharge': {
    title: {
      en: 'Work Incharge Maker — Rajasthan School Shivira Work Allocation Order',
      hi: 'कार्य प्रभारी मेकर — राजस्थान विद्यालय शिविरा कार्य विभाजन आदेश',
    },
    seoDesc: {
      en: 'Generate Rajasthan school Work Incharge & Shivira Charge Allocation Orders by loading staff from Local Data Hub or adding names manually, selecting saved charges, adding custom charges, and exporting PDF, Print, or DOCX.',
      hi: 'लोकल डेटाबेस से स्टाफ़ नाम लोड कर या मैनुअल जोड़कर राजस्थान विद्यालय का शिविरा आधारित कार्य विभाजन एवं प्रभार आदेश तैयार करें, नया प्रभार जोड़ें और PDF, प्रिंट या DOCX डाउनलोड करें।',
    },
    schemaType: 'WebApplication',
    departmentRef: {
      en: 'Rajasthan School Education — Shivira Panchang 2026-27 Work Allocation Order',
      hi: 'राजस्थान शिक्षा विभाग — शिविरा पंचांग 2026-27 कार्य विभाजन एवं प्रभार आदेश',
    },
    overviewEn: [
      'At the start of every academic session in July, Rajasthan government school Heads, Principals, and PEEOs issue an official Work Allocation & Charge Distribution Order (Karya Vibhajan Adesh) mapping every Shivira Calendar responsibility—such as ShalaDarpan, UDISE+, Board/Local Exams, RKSMBK, Mid-Day Meal (PM POSHAN), Free Textbooks (FTB), Scholarships, Saturday No-Bag-Day, Sports, and SMC/SDMC Amavasya meetings—to teaching and non-teaching staff.',
      'The ShalaSahayak Work Incharge Maker loads your existing staff roster automatically from the Local Data Hub while letting you add extra staff names manually at any time. It comes pre-loaded with 50 Rajasthan Shivira-mapped charges with sub-task explanations, includes a dedicated Add/Edit/Delete Charge sub-module with month-wise Shivira timelines, balances workload fairly across staff, and exports official School-Wise & Employee-Wise (2–3 per page) PDFs, Print, editable Word (.docx), and CSV/XLSX formats.',
    ],
    overviewHi: [
      'प्रत्येक शैक्षणिक सत्र के प्रारंभ में राजस्थान के राजकीय विद्यालयों के प्रधानाचार्य, संस्थाप्रधान एवं पीईईओ द्वारा शिविरा पंचांग के अनुसार विद्यालय के समस्त दायित्वों—जैसे शाला दर्पण, UDISE+, बोर्ड व स्थानीय परीक्षा, RKSMBK, एमडीएम (पीएम पोषण), निःशुल्क पाठ्यपुस्तक (FTB), छात्रवृत्ति, शनिवार नो-बैग-डे, खेलकूद और अमावस्या SMC/SDMC बैठक—का आधिकारिक कार्य विभाजन एवं प्रभार आदेश जारी किया जाता है।',
      'शाला सहायक कार्य प्रभारी मेकर आपके लोकल डेटाबेस हब से सभी कार्मिकों के नाम स्वतः लोड करता है और साथ ही मैनुअल नाम जोड़ने की सुविधा भी देता है। इसमें 50 प्रमुख शिविरा प्रभार व उप-कार्य पहले से जुड़े हैं, नया कस्टम प्रभार जोड़ने/संपादित करने/हटाने का अलग सब-मॉड्यूल है, और आप विद्यालय-वार व कर्मचारी-वार (2–3 प्रति पृष्ठ) PDF प्रिव्यू, सीधे A4 प्रिंट व एडिटेबल Word (.docx) में निर्यात कर सकते हैं।',
    ],
    prereqEn: [
      'Import your staff Excel/CSV once in Local Data Hub (optional) or use the built-in Add Staff Manually form.',
      'Enter School Name, PEEO Office Name, Order No., Order Date, and Session (2026-27) in the letterhead bar.',
    ],
    prereqHi: [
      'लोकल डेटाबेस हब में एक बार स्टाफ़ एक्सेल/CSV इम्पोर्ट करें (वैकल्पिक) या सीधे मैनुअल स्टाफ़ जोड़ें।',
      'आदेश शीर्षक में विद्यालय का नाम, पीईईओ कार्यालय, आदेश क्रमांक, दिनांक व सत्र (2026-27) दर्ज करें।',
    ],
    steps: [
      {
        heading: { en: 'Step 1: Load Staff from Local Data Hub or Add Manually', hi: 'चरण 1: डेटा हब से स्टाफ़ लोड करें या मैनुअल नाम जोड़ें' },
        body: {
          en: 'All staff imported in your Local Data Hub automatically populate every Primary Incharge and Co-Incharge dropdown. For newly joined teachers, guest faculty, or ministerial staff, click Add Staff Manually or type a name inline directly in any row.',
          hi: 'लोकल डेटाबेस हब में सहेजे गए सभी कार्मिक स्वतः प्रभारी व सह-प्रभारी ड्रॉपडाउन में उपलब्ध हो जाते हैं। नए कार्मिक, विद्या संबल या मंत्रालयिक स्टाफ़ के लिए "मैनुअल स्टाफ़ जोड़ें" का उपयोग करें या पंक्ति में सीधा नाम टाइप करें।',
        },
      },
      {
        heading: { en: 'Step 2: Select from Already Added Shivira Charges or Auto-Map', hi: 'चरण 2: पहले से जुड़े शिविरा प्रभार चुनें या ऑटो-मैप करें' },
        body: {
          en: 'Use the Quick Assign bar to select any pre-loaded Shivira charge or custom charge from the catalog and map Primary & Co-Incharge staff, or click Auto-Map Fairly to distribute unassigned Shivira duties evenly based on post and subject.',
          hi: 'क्विक असाइन बार से किसी भी पहले से जुड़े शिविरा या कस्टम प्रभार का चयन कर प्रभारी व सह-प्रभारी नियुक्त करें, अथवा "ऑटो-मैप (शिविरा अनुसार)" दबाकर रिक्त प्रभार सभी कार्मिकों में समान रूप से वितरित करें।',
        },
      },
      {
        heading: { en: 'Step 3: Create Custom Charges in the Add Charge Sub-Module', hi: 'चरण 3: "प्रभार जोड़ें" सब-मॉड्यूल से कस्टम प्रभार बनाएँ' },
        body: {
          en: 'Switch to the Add / Manage Charges tab to create school-specific charges (such as Career Counselling, Bus/Hostel, or Hostel/Lab duties), tag their active Shivira months, and immediately make them selectable in the Work Order dropdown.',
          hi: '"प्रभार जोड़ें / मास्टर" टैब खोलकर अपने विद्यालय की आवश्यकता के अनुसार नए कस्टम प्रभार बनाएँ, उनके सक्रिय शिविरा माह चुनें और उन्हें तुरंत कार्य विभाजन आदेश में शामिल करें।',
        },
      },
      {
        heading: { en: 'Step 4: Review Staff-Wise Balance, Shivira Month Map & Export', hi: 'चरण 4: स्टाफ़-वार कार्यभार, शिविरा माह मैप जांचें व प्रिंट/PDF/DOCX निकालें' },
        body: {
          en: 'Review the Staff-Wise tab to verify balanced workload and the Shivira Month Map to inspect month-by-month responsibilities from July to June, then print directly or download PDF and editable Word (.docx) copies.',
          hi: 'स्टाफ़-वार कार्यभार टैब से समान वितरण की जांच करें और शिविरा माह-वार मैप में जुलाई से जून तक के सक्रिय कार्य देखें, फिर सीधे A4 प्रिंट, PDF या एडिटेबल Word (.docx) डाउनलोड करें।',
        },
      },
    ],
    rulesEn: [
      'Every charge preserves its official Shivira Panchang schedule (daily, Saturday No-Bag-Day, monthly Amavasya, or exam/seasonal months).',
      'All custom charges, manually added staff, and order assignments persist locally in your browser localStorage for instant re-editing.',
    ],
    rulesHi: [
      'प्रत्येक प्रभार के साथ शिविरा पंचांग की आधिकारिक समय-सारणी (दैनिक, शनिवार नो-बैग-डे, मासिक अमावस्या व परीक्षा माह) संलग्न रहती है।',
      'आपके द्वारा जोड़े गए नए प्रभार, मैनुअल स्टाफ़ नाम व कार्य विभाजन आदेश ब्राउज़र में लोकल सुरक्षित रहते हैं।',
    ],
    faqs: [
      {
        question: { en: 'How are staff names loaded into Work Incharge Maker?', hi: 'कार्य प्रभारी मेकर में स्टाफ़ के नाम कैसे लोड होते हैं?' },
        answer: {
          en: 'Staff names, designations, and subjects are automatically loaded from ShalaSahayak Local Data Hub. You can also add additional staff manually via the Add Staff Manually form or type a custom name inline inside any charge row.',
          hi: 'स्टाफ़ के नाम, पद और विषय स्वतः लोकल डेटाबेस हब से लोड होते हैं। इसके अतिरिक्त आप "मैनुअल स्टाफ़ जोड़ें" फॉर्म से या किसी भी पंक्ति में सीधे मैनुअल नाम लिख सकते हैं।',
        },
      },
      {
        question: { en: 'Can I add my own custom school charges and reuse them later?', hi: 'क्या मैं अपने विद्यालय के नए कस्टम प्रभार जोड़कर बाद में पुनः चयन कर सकता हूँ?' },
        answer: {
          en: 'Yes. Open the Add / Manage Charges sub-module tab to create new charges in English or Hindi, assign their Shivira months and duties, and they will remain saved in your Charge Master dropdown permanently.',
          hi: 'हाँ। "प्रभार जोड़ें / मास्टर" सब-मॉड्यूल टैब में हिंदी या अंग्रेज़ी में नया प्रभार जोड़ें व उसके शिविरा माह चुनें—वह स्थायी रूप से आपके प्रभार ड्रॉपडाउन में सहेजा रहेगा।',
        },
      },
      {
        question: { en: 'Can I export both Work-Wise and Staff-Wise orders in Hindi PDF and editable Word DOCX?', hi: 'क्या मैं कार्य-वार व स्टाफ़-वार दोनों आदेश हिंदी PDF और एडिटेबल Word DOCX में डाउनलोड कर सकता हूँ?' },
        answer: {
          en: 'Yes. Switch the website language to Hindi or English and use the PDF, DOCX, or Print buttons. From the Work Order tab it exports the Work-Wise order; from the Staff-Wise tab it exports the Staff-Wise summary sheet.',
          hi: 'हाँ। वेबसाइट की भाषा हिंदी या अंग्रेज़ी चुनकर PDF, DOCX या Print बटन दबाएँ। कार्य आदेश टैब से कार्य-वार आदेश तथा स्टाफ़-वार टैब से स्टाफ़-वार विवरण सीधे निर्यात होता है।',
        },
      },
    ],
    related: [
      { label: { en: 'School Time Table Maker', hi: 'विद्यालय समय-सारणी मेकर' }, href: getWorkspaceHref('timetable'), tag: { en: 'PEEO', hi: 'पीईईओ' } },
      { label: { en: 'Shivira Monthly Activities', hi: 'शिविरा मासिक गतिविधियां' }, href: getWorkspaceHref('shivira-activities'), tag: { en: 'Shivira', hi: 'शिविरा' } },
      { label: { en: 'Class Teacher Order Maker', hi: 'कक्षाध्यापक आदेश मेकर' }, href: getWorkspaceHref('class-teacher-order'), tag: { en: 'PEEO', hi: 'पीईईओ' } },
      { label: { en: 'Local School Data Hub', hi: 'लोकल डेटाबेस हब' }, href: getWorkspaceHref('data-hub'), tag: { en: 'Data', hi: 'डेटा' } },
    ],
  },
  'ddo-budget-tracker': {
    title: {
      en: 'DDO Budget Allotment & Expenditure Tracker',
      hi: 'डीडीओ बजट आवंटन एवं व्यय ट्रैकर (राजस्थान)',
    },
    seoDesc: {
      en: 'Track Rajasthan 2202 Education, Salary, DA, HRA, Composite School Grant, MDM & Transport Voucher budget heads, bill vouchers and remaining grants with XLSX & PDF.',
      hi: 'राजस्थान 2202 शिक्षा, वेतन, DA, HRA, कम्पोजिट स्कूल ग्रांट, MDM व ट्रांसपोर्ट वाउचर बजट आवंटन, बिल व्यय व शेष ग्रांट ट्रैक करें और XLSX/PDF डाउनलोड करें।',
    },
    schemaType: 'WebApplication',
    departmentRef: {
      en: 'Rajasthan Finance Dept & Directorate of Secondary/Elementary Education — DDO Budget Control Register (2202 / SNA-SPARSH)',
      hi: 'राजस्थान वित्त विभाग एवं शिक्षा निदेशालय बीकानेर — डीडीओ बजट नियंत्रण पंजिका (2202 / SNA-SPARSH)',
    },
    overviewEn: [
      'Drawing & Disbursing Officers (DDOs), School Principals, and PEEOs in Rajasthan manage multiple parallel grants throughout the financial year—including Major Head 2202 (Salary, DA, HRA, Medical, Office Expenses, Maintenance) on IFMS 3.0 as well as Samagra Shiksha Composite School Grant (CSG), PM POSHAN (MDM), Transport Voucher, and Scholarship allotments via SNA-SPARSH.',
      'The ShalaSahayak DDO Budget Allotment & Expenditure Tracker replaces error-prone manual cashbooks with a live head-wise Budget Control Register. Monitor Original & Revised Allotments, log bill/TV vouchers, spot low-balance (<15%) or overspent heads instantly, and export a 2-sheet Excel (.xlsx) workbook or official Landscape Control Register PDF for treasury reconciliation and audit.',
    ],
    overviewHi: [
      'राजस्थान के आहरण एवं वितरण अधिकारी (DDO), प्रधानाचार्य एवं पीईईओ पूरे वित्तीय वर्ष में अनेक बजट मदों—जैसे IFMS 3.0 पर मुख्य शीर्ष 2202 (वेतन, DA, HRA, चिकित्सा, कार्यालय व्यय, रखरखाव) तथा SNA-SPARSH पर समग्र शिक्षा कम्पोजिट स्कूल ग्रांट (CSG), पीएम पोषण (MDM), ट्रांसपोर्ट वाउचर व छात्रवृत्ति—का संचालन करते हैं।',
      'शाला सहायक डीडीओ बजट आवंटन एवं व्यय ट्रैकर आपको मद-वार डिजिटल बजट नियंत्रण पंजिका उपलब्ध कराता है। मूल व संशोधित आवंटन अपडेट करें, बिल/टीवी वाउचर दर्ज करें, कम शेष (<15%) या अधिक व्यय की चेतावनी तुरंत देखें तथा कोषागार मिलान व ऑडिट हेतु 2-शीट Excel (.xlsx) व लैंडस्केप PDF डाउनलोड करें।',
    ],
    prereqEn: [
      'Latest IFMS 3.0 / Treasury Budget Allotment sanction order (Major Head 2202 Object Heads 01, 03, 04, 05, 06, 11, 13, 27) and SNA-SPARSH limit limits.',
      'DDO Code, Treasury Name, School/Office Name, and monthly passed bill voucher / TV numbers.',
    ],
    prereqHi: [
      'नवीनतम IFMS 3.0 / कोषागार बजट आवंटन आदेश (मुख्य शीर्ष 2202 ऑब्जेक्ट हेड 01, 03, 04, 05, 06, 11, 13, 27) एवं SNA-SPARSH लिमिट।',
      'डीडीओ कोड, कोषागार का नाम, विद्यालय/कार्यालय विवरण तथा पारित बिल वाउचर / टीवी क्रमांक।',
    ],
    steps: [
      {
        heading: { en: 'Step 1: Select Financial Year & Verify DDO Header', hi: 'चरण 1: वित्तीय वर्ष चुनें व डीडीओ विवरण सत्यापित करें' },
        body: {
          en: 'Choose the active Rajasthan Financial Year (e.g., 2026-27) and enter your School/PEEO Name, DDO Code, and Treasury Name.',
          hi: 'सक्रिय राजस्थान वित्तीय वर्ष (जैसे 2026-27) चुनें तथा विद्यालय/पीईईओ का नाम, डीडीओ कोड व कोषागार का नाम दर्ज करें।',
        },
      },
      {
        heading: { en: 'Step 2: Update Original & Revised Budget Allotments', hi: 'चरण 2: मूल व संशोधित बजट आवंटन अपडेट करें' },
        body: {
          en: 'Edit any pre-loaded 2202 / SNA budget head inline or add a custom budget head for special state/district grants.',
          hi: 'पहले से जुड़े 12 राजस्थान 2202/SNA बजट मदों में मूल या संशोधित आवंटन राशि दर्ज करें या नया कस्टम मद जोड़ें।',
        },
      },
      {
        heading: { en: 'Step 3: Log Bill Vouchers & Monitor Utilization %', hi: 'चरण 3: बिल वाउचर दर्ज करें व उपयोग प्रतिशत जांचें' },
        body: {
          en: 'Record each IFMS 3.0, SNA-SPARSH, or PD bill with Bill/TV No., Date, Payee, and Amount to update remaining balances and low-balance warnings in real time.',
          hi: 'प्रत्येक IFMS 3.0, SNA-SPARSH या PD बिल को बिल/टीवी क्रमांक, दिनांक, भुगतान प्राप्तकर्ता व राशि सहित दर्ज करें—शेष बजट स्वतः अपडेट होगा।',
        },
      },
      {
        heading: { en: 'Step 4: Export Multi-Sheet XLSX, Landscape Register or JSON Backup', hi: 'चरण 4: Excel (.xlsx), लैंडस्केप पंजिका या JSON बैकअप डाउनलोड करें' },
        body: {
          en: 'Download a ready-to-submit 2-sheet Excel workbook (Head Summary + Bill Ledger), print the official A4 Landscape Control Register, or save a JSON backup locally.',
          hi: '2-शीट Excel (.xlsx) वर्कबुक (बजट सारांश + बिल लेजर), आधिकारिक A4 लैंडस्केप नियंत्रण पंजिका प्रिंट या JSON बैकअप एक क्लिक में सहेजें।',
        },
      },
    ],
    rulesEn: [
      'Under Rajasthan GF&AR rules, every DDO must reconcile head-wise expenditure against Treasury / IFMS 3.0 monthly accounts before 15th of the following month.',
      'All budget figures and vouchers are saved locally in your browser (localStorage)—no sensitive financial data leaves your computer.',
    ],
    rulesHi: [
      'राजस्थान GF&AR नियमों के अनुसार प्रत्येक डीडीओ को प्रतिमाह कोषागार / IFMS 3.0 लेखा से मद-वार व्यय का मिलान करना अनिवार्य है।',
      'समस्त बजट आंकड़े व वाउचर आपके ब्राउज़र में लोकल सुरक्षित रहते हैं—कोई भी वित्तीय डेटा सर्वर पर नहीं भेजा जाता।',
    ],
    faqs: [
      {
        question: { en: 'Which Rajasthan Education budget heads are pre-loaded in this tracker?', hi: 'इस ट्रैकर में राजस्थान शिक्षा विभाग के कौन-कौन से बजट मद पहले से जुड़े हैं?' },
        answer: {
          en: 'It includes 12 standard heads: 2202-02-109-01-01 Object Heads 01 (Pay), 03 (DA), 04 (HRA), 05 (Medical), 06 (Office Expenses), 11 (Travel/TA), 13 (Water/Electricity/Telephone), 27 (Building Maintenance), plus Samagra Shiksha CSG, PM POSHAN (MDM), Transport Voucher, and Scholarship Grant (2202-80-107).',
          hi: 'इसमें 12 प्रमुख मद शामिल हैं: 2202-02-109-01-01 ऑब्जेक्ट हेड 01 (वेतन), 03 (DA), 04 (HRA), 05 (चिकित्सा), 06 (कार्यालय व्यय), 11 (यात्रा भत्ता), 13 (जल/विद्युत/दूरभाष), 27 (भवन रखरखाव) तथा समग्र शिक्षा CSG, पीएम पोषण (MDM), ट्रांसपोर्ट वाउचर व छात्रवृत्ति।',
        },
      },
      {
        question: { en: 'Can I export both the Budget Summary and Bill Ledger to Excel (.xlsx)?', hi: 'क्या मैं बजट सारांश और बिल लेजर दोनों को Excel (.xlsx) में डाउनलोड कर सकता हूँ?' },
        answer: {
          en: 'Yes. Clicking Export XLSX downloads a multi-sheet SheetJS Excel workbook with Sheet 1 containing the Head-wise Allotment & Balance Summary and Sheet 2 containing the complete Bill/Voucher Ledger.',
          hi: 'हाँ। Export XLSX पर क्लिक करते ही 2-शीट Excel (.xlsx) फ़ाइल डाउनलोड होती है—शीट 1 में मद-वार आवंटन/शेष सारांश और शीट 2 में संपूर्ण बिल वाउचर लेजर होता है।',
        },
      },
    ],
    related: [
      { label: { en: 'GA-141 Continuous Service Certificate', hi: 'GA-141 निरंतर एवं अर्हकारी सेवा प्रमाण-पत्र' }, href: getWorkspaceHref('form-ga-141'), tag: { en: 'DDO Form', hi: 'डीडीओ फॉर्म' } },
      { label: { en: 'New Joinee First Salary Bill Checklist', hi: 'प्रथम वेतन बिल 24-बिंदु चेकलिस्ट' }, href: getWorkspaceHref('form-first-bill-checklist'), tag: { en: 'Checklist', hi: 'चेकलिस्ट' } },
      { label: { en: 'SR-5, SR-6 & SR-7 Store Condemnation Pack', hi: 'SR-5, SR-6 व SR-7 नाकारा सामान पंजिका' }, href: getWorkspaceHref('form-sr-5-6-7'), tag: { en: 'GF&AR', hi: 'GF&AR' } },
      { label: { en: 'IFMS 3.0 DA Orders & Salary Slip Hub', hi: 'IFMS 3.0 DA आदेश व वेतन पर्ची हब' }, href: getWorkspaceHref('da-orders-ifms'), tag: { en: 'IFMS', hi: 'IFMS' } },
    ],
  },
  'formats-hub': {
    title: {
      en: 'Official Rajasthan Govt Formats & Printable Orders',
      hi: 'समस्त राजकीय प्रपत्र, फ़ॉर्मेट्स एवं आदेश',
    },
    seoDesc: {
      en: 'Browse all 19 automated Rajasthan Government PDF formats, PL/MACP/HRA/Increment office orders, GA-141, GA-90, SR-5/6/7 and Transport Voucher forms.',
      hi: 'राजस्थान सरकार के सभी 19 स्वचालित PDF प्रपत्र, PL/MACP/HRA/वेतन वृद्धि आदेश, GA-141, GA-90, SR-5/6/7 व ट्रांसपोर्ट वाउचर फॉर्म।',
    },
    schemaType: 'CollectionPage',
    departmentRef: {
      en: 'Rajasthan Education & Finance Department Official Forms Directory',
      hi: 'राजस्थान शिक्षा एवं वित्त विभाग आधिकारिक प्रपत्र निर्देशिका',
    },
    overviewEn: [
      'Access every automated Rajasthan Government school office format and statutory proforma in one icon-first hub—covering PL Retirement/Surrender, ACP/MACP Fixation, Hindi Increment, HRA Sanction, CCL, GA-141, GA-90, SR-5/6/7, and Transport Voucher packs.',
      'All 19 bilingual PDF and Word/Excel templates execute 100% locally in your browser with automatic PEEO, Principal, and DDO signature blocks aligned to RSR, RPS-2017, and GF&AR office standards.',
    ],
    overviewHi: [
      'राजस्थान राजकीय विद्यालयों के सभी आधिकारिक प्रपत्र व कार्यालय आदेश एक स्थान पर आइकॉन मोड में उपलब्ध हैं—PL सेवानिवृत्ति/समर्पण, ACP/MACP, हिंदी वेतन वृद्धि, HRA, CCL, GA-141, GA-90, SR-5/6/7 व ट्रांसपोर्ट वाउचर सहित।',
      'ये सभी 19 द्विभाषी प्रपत्र RSR, RPS-2017 व GF&AR मानकों के अनुरूप सीधे आपके ब्राउज़र में बिना लॉगिन स्वच्छ A4 PDF व Excel आउटपुट तैयार करते हैं।',
    ],
    prereqEn: ['Optionally load staff & student records once in School Settings for 1-click auto-fill.'],
    prereqHi: ['1-क्लिक ऑटो-फ़िल के लिए विद्यालय सेटिंग में स्टाफ व विद्यार्थी डेटा एक बार जोड़ें।'],
    steps: [
      {
        heading: { en: 'Search or pick any official format icon', hi: 'कोई भी आधिकारिक प्रपत्र आइकॉन चुनें या खोजें' },
        body: { en: 'Filter by category or type form names like GA-90, CCL, MACP, or SR-5 to jump directly.', hi: 'श्रेणी चुनें या GA-90, CCL, MACP, SR-5 टाइप कर सीधे प्रपत्र खोलें।' },
      },
      {
        heading: { en: 'Print exact A4 PDF or export Excel (.xlsx)', hi: 'सटीक A4 PDF प्रिंट या Excel (.xlsx) डाउनलोड करें' },
        body: { en: 'Every format generates clean bilingual A4 printouts ready for signature and seal.', hi: 'प्रत्येक प्रपत्र हस्ताक्षर व मोहर हेतु स्वच्छ A4 PDF में तैयार होता है।' },
      },
    ],
    rulesEn: ['All formats follow Rajasthan RSR, RPS-2017, GF&AR, and Samagra Shiksha guidelines.'],
    rulesHi: ['सभी प्रपत्र राजस्थान RSR, RPS-2017, GF&AR व समग्र शिक्षा निर्देशों के अनुरूप हैं।'],
    faqs: [
      {
        question: { en: 'Are all Rajasthan Government PDF formats free to fill and print?', hi: 'क्या सभी राजकीय प्रपत्र भरना व PDF प्रिंट करना निःशुल्क है?' },
        answer: { en: 'Yes, every official form tool works 100% free inside your browser without login.', hi: 'हाँ, सभी आधिकारिक फॉर्म टूल्स बिना लॉगिन आपके ब्राउज़र में 100% निःशुल्क चलते हैं।' },
      },
    ],
    related: [
      { label: { en: 'DDO Budget Tracker', hi: 'डीडीओ बजट ट्रैकर' }, href: getWorkspaceHref('ddo-budget-tracker'), tag: { en: 'DDO', hi: 'डीडीओ' } },
      { label: { en: 'All Calculators', hi: 'सभी कैलकुलेटर' }, href: getWorkspaceHref('calculators-hub'), tag: { en: 'Calc', hi: 'गणना' } },
    ],
  },
  'calculators-hub': {
    title: {
      en: 'Rajasthan Salary, Arrear, MDM & School Calculators',
      hi: 'राजस्थान वेतन, एरियर, MDM एवं विद्यालय कैलकुलेटर',
    },
    seoDesc: {
      en: 'All Rajasthan Education calculators in one icon hub: 7th & 8th CPC Salary, DA 60→63% Arrear, Fixation, MDM PM POSHAN, Age/Retirement, Exam Grade & DDO Budget.',
      hi: 'राजस्थान शिक्षा विभाग के सभी कैलकुलेटर एक स्थान पर: 7वां व 8वां वेतन, DA 60→63% एरियर, स्थिरीकरण, MDM, आयु/सेवानिवृत्ति व डीडीओ बजट।',
    },
    schemaType: 'CollectionPage',
    departmentRef: {
      en: 'Rajasthan 7th/8th CPC, RSR & PM POSHAN Calculators Directory',
      hi: 'राजस्थान 7th/8th CPC, RSR एवं पीएम पोषण कैलकुलेटर हब',
    },
    overviewEn: [
      'Fast, accurate Rajasthan teacher and DDO calculators running 100% locally in your browser—from DA 60%→63% arrear sheets and 8th Pay Commission projections to MDM cooking cost, RSR retirement date, and RBSE grades.',
      'Each statutory calculator uses updated RCS (Revised Pay) Rules 2017 Levels L-1 to L-24, RGHS/GPF/SI/HRA slabs, and Finance Department rounding rules with instant A4 PDF export.',
    ],
    overviewHi: [
      'राजस्थान के शिक्षकों व डीडीओ हेतु सटीक और तेज़ कैलकुलेटर—DA 60%→63% एरियर, 8वां वेतन आयोग, MDM पोषाहार राशि, 60 वर्ष सेवानिवृत्ति तिथि व परीक्षा ग्रेड।',
      'प्रत्येक कैलकुलेटर आरसीएस 2017 पे-मैट्रिक्स (L-1 से L-24), RGHS/GPF/SI/HRA स्लैब और वित्त विभाग के पूर्णांकन नियमों पर आधारित होकर तुरंत A4 PDF देता है।',
    ],
    prereqEn: ['Keep your Basic Pay / Pay Matrix Level or student count ready for instant results.'],
    prereqHi: ['त्वरित गणना के लिए अपना मूल वेतन / पे-मैट्रिक्स लेवल या छात्र संख्या तैयार रखें।'],
    steps: [
      {
        heading: { en: 'Select a calculator icon or search by keyword', hi: 'कैलकुलेटर आइकॉन चुनें या खोजें' },
        body: { en: 'Pin your frequently used calculators for 1-click access from the home dashboard.', hi: 'बार-बार उपयोग होने वाले कैलकुलेटर को पिन कर तुरंत खोलें।' },
      },
    ],
    rulesEn: ['Calculations align with current Rajasthan Finance Department DA/HRA slabs and PM POSHAN rates.'],
    rulesHi: ['सभी गणनाएँ राजस्थान वित्त विभाग की नवीनतम DA/HRA दरों व PM POSHAN मानकों पर आधारित हैं।'],
    faqs: [
      {
        question: { en: 'Can I pin my favourite calculators to the top bar?', hi: 'क्या मैं अपने पसंदीदा कैलकुलेटर को पिन कर सकता हूँ?' },
        answer: { en: 'Yes, tap the pin icon on any calculator tile to save it in your personal Pinned Tools strip.', hi: 'हाँ, किसी भी टूल पर पिन आइकॉन दबाकर उसे अपने पसंदीदा टूल्स में जोड़ सकते हैं।' },
      },
    ],
    related: [
      { label: { en: 'Official Formats Hub', hi: 'आधिकारिक फ़ॉर्मेट्स हब' }, href: getWorkspaceHref('formats-hub'), tag: { en: 'Forms', hi: 'प्रपत्र' } },
      { label: { en: '8th Pay Calculator', hi: '8वां वेतन कैलकुलेटर' }, href: getWorkspaceHref('eighth-cpc'), tag: { en: '8th CPC', hi: '8वां वेतन' } },
    ],
  },
  'suggestions-hub': {
    title: {
      en: 'Suggestions, Feedback & New Tool Requests',
      hi: 'सुझाव, प्रतिक्रिया एवं नए टूल अनुरोध',
    },
    seoDesc: {
      en: 'Submit suggestions, report rule updates, or request new Rajasthan school forms and calculators on ShalaSahayak.',
      hi: 'शाला सहायक पर नए राजकीय प्रपत्र, कैलकुलेटर या नियम अपडेट के लिए अपना सुझाव व प्रतिक्रिया दर्ज करें।',
    },
    schemaType: 'WebPage',
    departmentRef: {
      en: 'ShalaSahayak Community Suggestions Desk',
      hi: 'शाला सहायक शिक्षक समुदाय सुझाव डेस्क',
    },
    overviewEn: [
      'Share quick suggestions for new Rajasthan Education formats, DA/Pay updates, or workflow improvements directly with the ShalaSahayak team and community.',
      'Teachers, PEEOs, Principals, and DDO clerks across all Rajasthan districts can report new Finance Department circulars, PM POSHAN rate revisions, or request custom bilingual PDF/Excel school tools without login.',
    ],
    overviewHi: [
      'नए राजस्थान शिक्षा प्रपत्र, DA/वेतन अपडेट या किसी भी टूल में सुधार हेतु सीधे अपना संक्षिप्त सुझाव दर्ज करें।',
      'राजस्थान के सभी जिलों के शिक्षक, पीईईओ, प्रधानाचार्य व डीडीओ लिपिक बिना लॉगिन नवीनतम वित्त विभाग आदेश, पोषाहार दर संशोधन या नए द्विभाषी PDF/Excel प्रपत्र का अनुरोध कर सकते हैं।',
    ],
    prereqEn: ['No account or login required—simply enter your name and suggestion.'],
    prereqHi: ['किसी लॉगिन की आवश्यकता नहीं—केवल अपना नाम व सुझाव लिखें।'],
    steps: [
      {
        heading: { en: 'Write your suggestion below', hi: 'नीचे अपना सुझाव लिखें' },
        body: { en: 'Mention the form name, circular date, or improvement needed so we can prioritize it.', hi: 'प्रपत्र का नाम, आदेश दिनांक या आवश्यक सुधार स्पष्ट लिखें।' },
      },
    ],
    rulesEn: ['Do not post personal passwords, OTPs, or private mobile numbers in public suggestions.'],
    rulesHi: ['सार्वजनिक सुझाव में पासवर्ड, OTP या निजी मोबाइल नंबर न लिखें।'],
    faqs: [
      {
        question: { en: 'How can I request a new Rajasthan Govt PDF form tool?', hi: 'मैं नया राजकीय PDF फॉर्म टूल कैसे जुड़वा सकता हूँ?' },
        answer: { en: 'Write the exact form number (e.g., GA-55, SR-8, RSR order) in the suggestion box and submit.', hi: 'सुझाव बॉक्स में प्रपत्र संख्या या आदेश का नाम लिखकर सबमिट करें।' },
      },
    ],
    related: [
      { label: { en: 'All Formats', hi: 'सभी फ़ॉर्मेट्स' }, href: getWorkspaceHref('formats-hub'), tag: { en: 'Forms', hi: 'प्रपत्र' } },
      { label: { en: 'All Calculators', hi: 'सभी कैलकुलेटर' }, href: getWorkspaceHref('calculators-hub'), tag: { en: 'Calc', hi: 'गणना' } },
    ],
  },
  'rte-age-calc': {
    title: {
      en: 'Rajasthan RTE 25% Admission Age Calculator (PP3+ to Class 1)',
      hi: 'राजस्थान RTE 25% प्रवेश आयु कैलकुलेटर (PP3+ से कक्षा 1)',
    },
    seoDesc: {
      en: 'Check exact child DOB eligibility for Rajasthan RTE 25% free admission (PP3+, PP4+, PP5+ & Class 1) on rajpsp.nic.in with instant PDF report.',
      hi: 'राजस्थान RTE 25% निःशुल्क प्रवेश (PP3+, PP4+, PP5+ व कक्षा 1) हेतु सटीक जन्म तिथि पात्रता कैलकुलेटर एवं PDF रिपोर्ट।',
    },
    schemaType: 'WebApplication',
    departmentRef: {
      en: 'Directorate of Elementary Education Bikaner — Rajasthan RTE 25% Guidelines',
      hi: 'प्रारंभिक शिक्षा निदेशालय बीकानेर — राजस्थान RTE 25% प्रवेश दिशा-निर्देश',
    },
    overviewEn: [
      'The Rajasthan RTE 25% Admission Age Calculator computes a child’s exact age in Years, Months, and Days as on the notified rajpsp.nic.in cut-off date (31 March or 31 July) and immediately maps eligibility across PP3+ (Nursery), PP4+ (LKG), PP5+ (UKG), and Class 1.',
      'Even a single-day DOB mismatch leads to online rejection during school document verification. Parents, e-Mitra operators, and Rajasthan school admission desks can verify eligibility locally and print an official A4 RTE Eligibility & Document Checklist PDF.',
    ],
    overviewHi: [
      'राजस्थान RTE 25% प्रवेश आयु कैलकुलेटर rajpsp.nic.in की निर्धारित कट-ऑफ तिथि (31 मार्च या 31 जुलाई) पर बालक की सटीक आयु (वर्ष, माह, दिन) की गणना कर PP3+, PP4+, PP5+ एवं कक्षा 1 की पात्रता तुरंत दर्शाता है।',
    ],
    prereqEn: ['Child Date of Birth from Birth Certificate / Jan Aadhaar', 'Notified session cut-off date (31 March or 31 July)'],
    prereqHi: ['जन्म प्रमाण-पत्र / जन आधार से बालक की जन्म तिथि', 'सत्र की निर्धारित कट-ऑफ तिथि'],
    steps: [
      { heading: { en: 'Enter Child DOB & Cut-Off Date', hi: 'जन्म तिथि व कट-ऑफ तिथि दर्ज करें' }, body: { en: 'Select the child’s Date of Birth and choose 31 March or 31 July as per the active RTE notification.', hi: 'बालक की जन्म तिथि एवं सत्र की कट-ऑफ तिथि चुनें।' } },
      { heading: { en: 'Verify Entry Class Eligibility Matrix', hi: 'प्रवेश कक्षा पात्रता तालिका जाँचें' }, body: { en: 'Review exact eligibility status for PP3+ (3–4 yrs), PP4+ (4–5 yrs), PP5+ (5–6 yrs), and Class 1 (6–7 yrs).', hi: 'PP3+, PP4+, PP5+ एवं कक्षा 1 हेतु पात्रता स्थिति देखें।' } },
      { heading: { en: 'Export A4 Eligibility & Document PDF', hi: 'पात्रता एवं दस्तावेज़ सूची PDF डाउनलोड करें' }, body: { en: 'Print or save the verification sheet including the ₹2.50 Lakh income and catchment area document checklist.', hi: '₹2.50 लाख आय सीमा व दस्तावेज़ चेकलिस्ट सहित PDF सहेजें।' } },
    ],
    rulesEn: ['Family annual income ceiling under Rajasthan RTE Weaker Section is ₹2.50 Lakh.', 'Catchment priority applies to the same Urban Ward or Rural Gram Panchayat.'],
    rulesHi: ['राजस्थान RTE दुर्बल वर्ग हेतु वार्षिक पारिवारिक आय सीमा ₹2.50 लाख है।', 'शहरी वार्ड या ग्रामीण ग्राम पंचायत कैचमेंट को प्राथमिकता मिलती है।'],
    faqs: [
      { question: { en: 'What is the minimum age for Class 1 under Rajasthan RTE?', hi: 'राजस्थान RTE में कक्षा 1 के लिए न्यूनतम आयु क्या है?' }, answer: { en: 'Under NEP 2020 norms followed in Rajasthan, a child must have completed 6 years and be under 7 years on the notified cut-off date for Class 1.', hi: 'NEP 2020 मानदंडों के अनुसार कक्षा 1 हेतु कट-ऑफ तिथि पर बालक की आयु 6 वर्ष पूर्ण व 7 वर्ष से कम होनी चाहिए।' } },
      { question: { en: 'Which documents are needed for Rajasthan RTE 25% admission?', hi: 'राजस्थान RTE 25% प्रवेश हेतु कौनसे दस्तावेज़ आवश्यक हैं?' }, answer: { en: 'Child Birth Certificate, Caste/Category or Income Certificate (<= ₹2.50L), and Residence Proof (Jan Aadhaar/Ration Card/Voter ID) matching the school catchment area.', hi: 'जन्म प्रमाण-पत्र, जाति/आय प्रमाण-पत्र (<= ₹2.50 लाख) तथा कैचमेंट क्षेत्र का निवास प्रमाण-पत्र।' } },
    ],
    related: [
      { label: { en: 'RTE 2026-27 Age & Docs Guide', hi: 'RTE 2026-27 आयु व दस्तावेज़ गाइड' }, href: '/blog/rajasthan-rte-admission-2026-27-age-limit-documents-guide', tag: { en: 'Blog', hi: 'ब्लॉग' } },
      { label: { en: 'School TC & Bonafide PDF Maker', hi: 'TC व बोनाफाइड PDF मेकर' }, href: '/school-tc-bonafide-certificate-maker', tag: { en: 'School', hi: 'विद्यालय' } },
    ],
  },
  'pension-gratuity': {
    title: {
      en: 'Rajasthan OPS Pension, DCRG Gratuity & Commutation Calculator',
      hi: 'राजस्थान OPS पेंशन, DCRG ग्रेच्युटी व कम्यूटेशन कैलकुलेटर',
    },
    seoDesc: {
      en: 'Calculate Rajasthan OPS 50% Basic Pension (28 years), 40% Commutation (8.194 factor), ₹25 Lakh DCRG Gratuity, and 300-day PL encashment with PDF.',
      hi: 'राजस्थान OPS 50% मूल पेंशन (28 वर्ष सेवा), 40% कम्यूटेशन (8.194), ₹25 लाख DCRG ग्रेच्युटी एवं 300 दिन PL नकदीकरण कैलकुलेटर।',
    },
    schemaType: 'WebApplication',
    departmentRef: {
      en: 'Rajasthan Civil Services (Pension) Rules 1996 & OPS 28-Year Amendment',
      hi: 'राजस्थान सिविल सेवा (पेंशन) नियम 1996 एवं 28-वर्षीय पूर्ण पेंशन संशोधन',
    },
    overviewEn: [
      'This dedicated Rajasthan OPS Retirement Calculator computes your exact monthly Basic Pension (50% of Last Basic Pay at 28+ years qualifying service), Dearness Relief (DR 60%–63%), 40% Commutation lump-sum using the official Rajasthan Commutation Table (8.194 at age 61 next birthday), DCRG Gratuity up to the revised ₹25 Lakh ceiling, and 300-day Retirement PL Encashment.',
      'All calculations run 100% locally in your browser with instant A4 PDF export for retirement planning and IFMS 3.0 e-Pension verification.',
    ],
    overviewHi: [
      'यह राजस्थान OPS सेवानिवृत्ति कैलकुलेटर 28 वर्ष की अर्हकारी सेवा पर 50% मूल पेंशन, 63% DR, 40% कम्यूटेशन, ₹25 लाख सीमा तक DCRG ग्रेच्युटी तथा 300 दिन PL नकदीकरण की सटीक गणना करता है।',
    ],
    prereqEn: ['Last Drawn Basic Pay (7th CPC Pay Matrix)', 'Completed Qualifying Service Years & Accumulated PL Days (max 300)'],
    prereqHi: ['अंतिम मूल वेतन (7वां वेतनमान)', 'पूर्ण अर्हकारी सेवा वर्ष एवं संचित PL दिवस (अधिकतम 300)'],
    steps: [
      { heading: { en: 'Enter Last Basic Pay, DR% & Qualifying Service', hi: 'अंतिम मूल वेतन, DR% व सेवा अवधि भरें' }, body: { en: 'Provide your Last Basic Pay, active DA/DR percentage (e.g., 63%), and total completed years of service.', hi: 'अंतिम मूल वेतन, वर्तमान DR% (63%) एवं कुल सेवा अवधि दर्ज करें।' } },
      { heading: { en: 'Set Commutation % & PL Days', hi: 'कम्यूटेशन % व PL दिवस चुनें' }, body: { en: 'Choose up to 40% commutation, retirement age (default 60), and accumulated Privilege Leave days (up to 300).', hi: 'अधिकतम 40% कम्यूटेशन एवं संचित PL दिवस (अधिकतम 300) चुनें।' } },
      { heading: { en: 'Export Retirement Corpus & Pension PDF', hi: 'सेवानिवृत्ति गणना शीट PDF डाउनलोड करें' }, body: { en: 'Review monthly pension before/after commutation and export a clean A4 summary sheet.', hi: 'मासिक पेंशन व कुल एकमुश्त राशि की A4 PDF शीट डाउनलोड करें।' } },
    ],
    rulesEn: ['Full 50% OPS Pension applies at 28+ years qualifying service in Rajasthan.', 'DCRG ceiling increased from ₹20 Lakh to ₹25 Lakh after DA crossed 50%.'],
    rulesHi: ['राजस्थान में 28 वर्ष की अर्हकारी सेवा पर पूर्ण 50% OPS पेंशन देय है।', '50% DA पार होने के बाद DCRG की अधिकतम सीमा ₹25 लाख है।'],
    faqs: [
      { question: { en: 'How much Commutation can Rajasthan state employees opt for at retirement?', hi: 'राजस्थान राज्य कार्मिक सेवानिवृत्ति पर अधिकतम कितना कम्यूटेशन ले सकते हैं?' }, answer: { en: 'Rajasthan Government employees under OPS can commute up to 40% of their Basic Pension. The commuted portion is restored after 15 years while DR always continues on 100% Basic Pension.', hi: 'OPS के तहत कार्मिक मूल पेंशन का अधिकतम 40% कम्यूटेशन ले सकते हैं, जिसकी कटौती 15 वर्ष बाद बंद हो जाती है और DR सदैव पूर्ण मूल पेंशन पर मिलता है।' } },
      { question: { en: 'Is 300-day retirement PL encashment taxable for Rajasthan teachers?', hi: 'क्या सेवानिवृत्ति पर 300 दिन PL नकदीकरण पर आयकर लगता है?' }, answer: { en: 'No. For state and central government employees, retirement leave encashment up to 300 days is 100% exempt under Section 10(10AA) of the Income Tax Act.', hi: 'नहीं, राजकीय कर्मचारियों के लिए सेवानिवृत्ति पर 300 दिन का PL नकदीकरण धारा 10(10AA) में पूर्णतः कर-मुक्त है।' } },
    ],
    related: [
      { label: { en: 'Retirement OPS, DCRG & PL Guide', hi: 'सेवानिवृत्ति OPS, DCRG व PL गाइड' }, href: '/blog/rajasthan-teacher-retirement-pension-dcrg-pl-encashment-guide', tag: { en: 'Blog', hi: 'ब्लॉग' } },
      { label: { en: '300-Day PL Encashment Form', hi: '300 दिन PL नकदीकरण फॉर्म' }, href: '/pl-retirement-encashment-order-maker', tag: { en: 'Form', hi: 'प्रपत्र' } },
    ],
  },
  'shivira-working-days': {
    title: {
      en: 'Shivira Panchang Working Days & Teaching Hours Counter',
      hi: 'शिविरा पंचांग कार्य दिवस एवं शिक्षण घंटे काउंटर',
    },
    seoDesc: {
      en: 'Month-by-month Rajasthan Shivira Panchang 2026-27 working days counter subtracting Sundays, holidays & vacations with RTE 200/220 compliance PDF.',
      hi: 'राजस्थान शिविरा पंचांग 2026-27 माहवार कार्य दिवस व शिक्षण घंटे कैलकुलेटर — RTE 200/220 दिवस सत्यापन एवं PDF निर्यात।',
    },
    schemaType: 'WebApplication',
    departmentRef: {
      en: 'Directorate of Secondary Education Bikaner — Shivira Panchang & RTE Act Schedule',
      hi: 'माध्यमिक शिक्षा निदेशालय बीकानेर — शिविरा पंचांग एवं RTE अधिनियम मानदंड',
    },
    overviewEn: [
      'The Shivira Working Days & Teaching Hours Counter tracks month-by-month Rajasthan school working days across the full academic session (July to June), automatically accounting for Sundays, gazetted holidays, Summer/Diwali/Winter vacations, and District Collector or Principal local holidays.',
      'Instantly verify whether your school satisfies the mandatory RTE Act benchmarks (200 working days / 800 hours for Primary Classes 1–5; 220 working days / 1,000 hours for Upper Primary & Secondary Classes 6–12) and export an inspection-ready A4 PDF register.',
    ],
    overviewHi: [
      'शिविरा कार्य दिवस एवं शिक्षण घंटे काउंटर संपूर्ण शैक्षणिक सत्र (जुलाई से जून) में रविवार, राजपत्रित अवकाश, मध्यावधि/शीतकालीन अवकाश व स्थानीय अवकाश घटाकर RTE 200/220 कार्य दिवस अनुपालना की जाँच करता है।',
    ],
    prereqEn: ['Active Rajasthan Shivira Panchang 2026–27 schedule', 'District Collector & Institutional local holiday counts'],
    prereqHi: ['शिविरा पंचांग 2026–27 कैलेंडर', 'जिला कलेक्टर व संस्थाप्रधान स्थानीय अवकाश संख्या'],
    steps: [
      { heading: { en: 'Select School Category (Primary 1–5 or 6–12)', hi: 'विद्यालय स्तर चुनें (प्राथमिक 1–5 या 6–12)' }, body: { en: 'Toggle between Primary (200 days / 800 hrs) and Upper Primary/Secondary (220 days / 1,000 hrs) RTE norms.', hi: 'प्राथमिक (200 दिवस) अथवा उच्च प्राथमिक/माध्यमिक (220 दिवस) मानदंड चुनें।' } },
      { heading: { en: 'Adjust Collector / Cold-Wave Local Holidays', hi: 'स्थानीय / शीतलहर अवकाश समायोजित करें' }, body: { en: 'Edit monthly gazetted, vacation, or local holidays to match your district orders.', hi: 'अपने जिले के स्थानीय व मौसम अवकाश के अनुसार माहवार संख्या संपादित करें।' } },
      { heading: { en: 'Export Shivira Working Days PDF Register', hi: 'शिविरा कार्य दिवस रजिस्टर PDF डाउनलोड करें' }, body: { en: 'Download a clean A4 summary table for PEEO/CBEO inspection files.', hi: 'PEEO/CBEO निरीक्षण पंजिका हेतु A4 PDF प्रिंट करें।' } },
    ],
    rulesEn: ['Primary schools require min 200 working days & 800 instructional hours per session.', 'Upper Primary & Secondary schools require min 220 working days & 1,000 instructional hours.'],
    rulesHi: ['प्राथमिक स्तर पर न्यूनतम 200 कार्य दिवस व 800 शिक्षण घंटे अनिवार्य हैं।', 'उच्च प्राथमिक व माध्यमिक स्तर पर न्यूनतम 220 कार्य दिवस व 1,000 घंटे अनिवार्य हैं।'],
    faqs: [
      { question: { en: 'Are Saturday No-Bag-Day sessions counted as Shivira working days?', hi: 'क्या शनिवार नो-बैग-डे को शिविरा कार्य दिवस में गिना जाता है?' }, answer: { en: 'Yes. Working Saturdays featuring the 5 No-Bag-Day themes are full instructional/activity working days under Shivira Panchang.', hi: 'हाँ, नो-बैग-डे वाले कार्यशील शनिवार शिविरा पंचांग के अनुसार पूर्ण कार्य दिवस माने जाते हैं।' } },
    ],
    related: [
      { label: { en: 'Shivira 2026-27 Calendar Guide', hi: 'शिविरा 2026-27 कैलेंडर गाइड' }, href: '/blog/shivira-panchang-2026-27-working-days-holidays-no-bag-day', tag: { en: 'Blog', hi: 'ब्लॉग' } },
      { label: { en: 'Shivira Annual Holidays PDF', hi: 'शिविरा वार्षिक अवकाश PDF' }, href: '/shivira-annual-holidays-pdf', tag: { en: 'Calendar', hi: 'पंचांग' } },
    ],
  },
  'promotion-fixation': {
    title: {
      en: 'RSR Promotion Pay Fixation Calculator (Rule 24/26)',
      hi: 'RSR पदोन्नति वेतन स्थिरीकरण कैलकुलेटर (नियम 24/26)',
    },
    seoDesc: {
      en: 'Compare Rajasthan RSR Rule 24/26 Promotion Pay Fixation Option-I (Promotion Date) vs Option-II (1st July DNI) with ACP/MACP overlap check & PDF.',
      hi: 'राजस्थान RSR नियम 24/26 पदोन्नति वेतन स्थिरीकरण विकल्प-I बनाम विकल्प-II (1 जुलाई DNI) तुलना व ACP ओवरलैप कैलकुलेटर।',
    },
    schemaType: 'WebApplication',
    departmentRef: {
      en: 'Rajasthan Civil Services (Revised Pay) Rules 2017 — Rule 14, Rule 15 & RSR Rule 24/26',
      hi: 'राजस्थान सिविल सेवा (संशोधित वेतन) नियम 2017 एवं RSR नियम 24/26',
    },
    overviewEn: [
      'When a Rajasthan teacher or state employee is promoted (e.g., Grade III L-10 to Senior Teacher L-11, or L-11 to School Lecturer L-12), choosing between Option-I (fixation from Date of Promotion) and Option-II (deferring fixation to 1st July DNI) permanently alters basic pay for the rest of their career.',
      'This browser-local calculator evaluates both options side-by-side on the exact Rajasthan 7th CPC Pay Matrix (L-1 to L-24), flags ACP/MACP same-level overlap rules, and exports an A4 comparison worksheet PDF.',
    ],
    overviewHi: [
      'पदोन्नति (जैसे L-10 से L-11 या L-11 से L-12) के समय RSR नियम 26 के तहत विकल्प-I (पदोन्नति तिथि) बनाम विकल्प-II (1 जुलाई DNI) की सटीक तुलना कर यह कैलकुलेटर अधिकतम स्थायी वेतन लाभ दर्शाता है।',
    ],
    prereqEn: ['Current Pay Level & Basic Pay Cell', 'Promoted Pay Level, Promotion Date & ACP/MACP status'],
    prereqHi: ['वर्तमान पे-लेवल व मूल वेतन सेल', 'पदोन्नत पे-लेवल, पदोन्नति तिथि एवं पूर्व ACP/MACP स्थिति'],
    steps: [
      { heading: { en: 'Select Feeder Level, Basic Pay & Promoted Level', hi: 'वर्तमान व पदोन्नत पे-लेवल चुनें' }, body: { en: 'Choose your current Pay Matrix level/cell and target promotional level (e.g., L-10 → L-11).', hi: 'अपना वर्तमान पे-लेवल, मूल वेतन तथा पदोन्नत पे-लेवल चुनें।' } },
      { heading: { en: 'Check ACP/MACP Overlap & Promotion Date', hi: 'ACP/MACP ओवरलैप व पदोन्नति तिथि जाँचें' }, body: { en: 'Indicate whether you already drew the promoted level via 9/18/27 ACP/MACP.', hi: 'यदि आप पूर्व में MACP/ACP से वही लेवल ले रहे हैं तो विकल्प सक्रिय करें।' } },
      { heading: { en: 'Compare Option-I vs Option-II & Export PDF', hi: 'विकल्प-I व विकल्प-II तुलना कर PDF सहेजें' }, body: { en: 'Identify the winning option and export the comparison sheet before submitting your Option Form within 1 month.', hi: 'लाभदायक विकल्प पहचानें और 1 माह में ऑप्शन फॉर्म जमा करने हेतु PDF निकालें।' } },
    ],
    rulesEn: ['Under RSR Rule 26, Option Form must be submitted within 1 month of promotion order.', 'No extra notional increment is admissible if the same Pay Level was already granted under ACP/MACP.'],
    rulesHi: ['RSR नियम 26 के अंतर्गत पदोन्नति आदेश के 1 माह के भीतर ऑप्शन फॉर्म देना अनिवार्य है।', 'यदि पूर्व में ACP/MACP से वही पे-लेवल मिल चुका है तो पुनः नोशनल इंक्रीमेंट देय नहीं होता।'],
    faqs: [
      { question: { en: 'When is Option-II (1st July DNI) better than Option-I on promotion?', hi: 'पदोन्नति पर विकल्प-II (1 जुलाई DNI) कब अधिक लाभकारी होता है?' }, answer: { en: 'Whenever promotion occurs between 2nd January and 30th June, Option-II grants both the 1st July annual increment and the promotional notional increment in the feeder level, resulting in one permanently higher cell.', hi: '2 जनवरी से 30 जून के मध्य पदोन्नति होने पर विकल्प-II चुनने से 1 जुलाई को वार्षिक व पदोन्नति दोनों वेतनवृद्धि का संयुक्त स्थायी लाभ मिलता है।' } },
    ],
    related: [
      { label: { en: 'MACP 9-18-27 & Option Form Guide', hi: 'MACP 9-18-27 व ऑप्शन फॉर्म गाइड' }, href: '/blog/macp-9-18-27-option-form-pay-fixation-rules-rajasthan', tag: { en: 'Blog', hi: 'ब्लॉग' } },
      { label: { en: 'Auto Fixation & Arrear Sheet', hi: 'ऑटो स्थिरीकरण व एरियर शीट' }, href: '/auto-fixation-arrear-calculator', tag: { en: 'Arrear', hi: 'एरियर' } },
    ],
  },
  'tc-bonafide-maker': {
    title: {
      en: 'School Transfer Certificate (TC) & Bonafide PDF Maker',
      hi: 'विद्यालय स्थानांतरण (TC) एवं बोनाफाइड प्रमाण-पत्र मेकर',
    },
    seoDesc: {
      en: 'Generate bilingual printable Rajasthan School Transfer Certificate (TC), Bonafide, Character & DOB certificates with SR, UDISE+ & PEN/APAAR fields locally.',
      hi: 'SR क्रमांक, UDISE+ एवं PEN/APAAR सहित राजस्थान विद्यालय टीसी (TC), बोनाफाइड, चरित्र व जन्म तिथि प्रमाण-पत्र PDF मेकर।',
    },
    schemaType: 'WebApplication',
    departmentRef: {
      en: 'Rajasthan School Education — Scholar Register (SR) & UDISE+ PEN/APAAR Standards',
      hi: 'राजस्थान स्कूल शिक्षा — प्रवेशांक पंजिका (SR) एवं UDISE+ PEN/APAAR मानक',
    },
    overviewEn: [
      'The School TC & Bonafide PDF Maker creates clean, print-ready A4 certificates for Rajasthan Government and private schools—supporting Transfer Certificate (TC), Bonafide/Study Certificate, Character Certificate, and Date of Birth Verification Certificate in English and Hindi.',
      'Includes mandatory UDISE+ School Code, Scholar Register (SR) Number, 11-digit Student PEN, and 12-digit APAAR ID fields while keeping 100% of student PII strictly inside your browser.',
    ],
    overviewHi: [
      'यह टूल राजस्थान विद्यालयों के लिए प्रवेशांक (SR), UDISE+ कोड, PEN व APAAR ID सहित स्वच्छ A4 स्थानांतरण प्रमाण-पत्र (TC), बोनाफाइड, चरित्र व जन्म तिथि प्रमाण-पत्र PDF बनाता है।',
    ],
    prereqEn: ['School Name, UDISE+ Code & Dispatch/TC Number', 'Student Name, Father/Mother Name, SR No., DOB & PEN/APAAR ID'],
    prereqHi: ['विद्यालय का नाम, UDISE+ कोड व क्रमांक', 'विद्यार्थी का नाम, माता-पिता का नाम, SR नं., जन्म तिथि व PEN/APAAR ID'],
    steps: [
      { heading: { en: 'Choose Certificate Type (TC / Bonafide / Character / DOB)', hi: 'प्रमाण-पत्र का प्रकार चुनें' }, body: { en: 'Select the required school certificate template at the top of the workspace.', hi: 'TC, बोनाफाइड, चरित्र अथवा जन्म तिथि प्रमाण-पत्र चुनें।' } },
      { heading: { en: 'Fill Student SR, PEN/APAAR & School Details', hi: 'विद्यार्थी SR, PEN/APAAR व विद्यालय विवरण भरें' }, body: { en: 'Verify Scholar Register number, DOB in words/digits, attendance, and promotion status.', hi: 'SR क्रमांक, जन्म तिथि, उपस्थिति व उत्तीर्ण स्थिति दर्ज करें।' } },
      { heading: { en: 'Export Print-Ready A4 Certificate PDF', hi: 'प्रिंट-रेडी A4 प्रमाण-पत्र PDF डाउनलोड करें' }, body: { en: 'Generate a sharp bordered PDF ready for Principal signature and school seal.', hi: 'संस्थाप्रधान हस्ताक्षर व मोहर हेतु स्पष्ट A4 PDF डाउनलोड करें।' } },
    ],
    rulesEn: ['Always match Student Name & DOB strictly with Scholar Register (SR) and ShalaDarpan Prapatra-9.', 'Zero student data leaves your browser device.'],
    rulesHi: ['विद्यार्थी का नाम व जन्म तिथि सदैव प्रवेशांक पंजिका (SR) व शाला दर्पण प्रपत्र-9 के अनुसार रखें।', 'कोई भी विद्यार्थी डेटा सर्वर पर अपलोड नहीं होता।'],
    faqs: [
      { question: { en: 'Does this TC Maker include UDISE+ PEN and APAAR ID fields?', hi: 'क्या इस TC मेकर में UDISE+ PEN और APAAR ID फ़ील्ड शामिल हैं?' }, answer: { en: 'Yes. Both the 11-digit National Code (PEN) and 12-digit APAAR ID are printed cleanly on the generated Transfer and Bonafide Certificates.', hi: 'हाँ, इसमें 11-अंकीय PEN और 12-अंकीय APAAR ID दोनों स्पष्ट रूप से प्रिंट होते हैं।' } },
    ],
    related: [
      { label: { en: 'ShalaDarpan & APAAR/PEN Guide', hi: 'शाला दर्पण व APAAR/PEN गाइड' }, href: '/blog/shaladarpan-udise-plus-apaar-pen-krutidev-unicode-workflow', tag: { en: 'Blog', hi: 'ब्लॉग' } },
      { label: { en: 'RTE Admission Age Calculator', hi: 'RTE प्रवेश आयु कैलकुलेटर' }, href: '/rte-admission-age-calculator', tag: { en: 'RTE', hi: 'RTE' } },
    ],
  },
  'marksheet-register': {
    title: {
      en: 'CCE / Local Exam Marksheet & Result Register Maker',
      hi: 'CCE / स्थानीय परीक्षा कक्षा मार्कशीट व परिणाम रजिस्टर मेकर',
    },
    seoDesc: {
      en: 'Convert bulk student CSV marks into printable Rajasthan CCE/Local Exam Class Result Registers, grades (A+ to E), pass %, ranks & student marksheet PDFs.',
      hi: 'बल्क CSV अंकों से राजस्थान स्थानीय परीक्षा कक्षा परिणाम रजिस्टर, CCE ग्रेड, रैंक एवं व्यक्तिगत विद्यार्थी मार्कशीट PDF बनाएँ।',
    },
    schemaType: 'WebApplication',
    departmentRef: {
      en: 'Directorate of Secondary Education Bikaner — Rajasthan Local Exam & CCE Grading Norms',
      hi: 'माध्यमिक शिक्षा निदेशालय बीकानेर — स्थानीय परीक्षा एवं CCE ग्रेडिंग नियम',
    },
    overviewEn: [
      'Built for Rajasthan school exam in-charges and class teachers, the CCE / Local Exam Marksheet & Result Register Maker transforms pasted CSV/Excel marks into an automatic class-wide Result Register with totals, percentages, Rajasthan CCE grades (A+, A, B, C, D, E), class rank, and subject averages.',
      'Export the full landscape Class Result Register PDF or generate individual printable Student Progress Report Cards with one click—100% offline-capable in your browser.',
    ],
    overviewHi: [
      'कक्षाध्यापकों व परीक्षा प्रभारियों के लिए निर्मित यह टूल CSV अंकों से स्वतः कक्षा परिणाम रजिस्टर, प्रतिशत, CCE ग्रेड (A+ से E), कक्षा रैंक व व्यक्तिगत विद्यार्थी मार्कशीट PDF तैयार करता है।',
    ],
    prereqEn: ['Class & Session details with Subject Max Marks', 'Student Roll No., Name & Subject Marks (manual edit or CSV paste)'],
    prereqHi: ['कक्षा, सत्र व विषयवार पूर्णांक', 'विद्यार्थियों के रोल नंबर, नाम व विषयवार प्राप्तांक (CSV या मैनुअल)'],
    steps: [
      { heading: { en: 'Configure Class, Session & Subject Max Marks', hi: 'कक्षा, सत्र व पूर्णांक सेट करें' }, body: { en: 'Enter school name, class, session, and per-subject maximum marks (default 100).', hi: 'विद्यालय का नाम, कक्षा, सत्र व प्रति विषय पूर्णांक दर्ज करें।' } },
      { heading: { en: 'Edit Student Grid or Paste Bulk CSV', hi: 'अंक दर्ज करें या बल्क CSV पेस्ट करें' }, body: { en: 'Type marks inline or import an entire class via CSV paste; totals, grades, and ranks update live.', hi: 'सीधे तालिका में अंक भरें या CSV पेस्ट करें—योग, प्रतिशत व ग्रेड स्वतः बनेंगे।' } },
      { heading: { en: 'Export Class Result Register & Marksheet PDFs', hi: 'कक्षा रजिस्टर व मार्कशीट PDF डाउनलोड करें' }, body: { en: 'Download landscape Class Result Register PDF or individual Student Marksheets for distribution.', hi: 'संपूर्ण कक्षा परिणाम रजिस्टर PDF या व्यक्तिगत छात्र मार्कशीट प्रिंट करें।' } },
    ],
    rulesEn: ['Grades follow standard Rajasthan CCE slabs: A+ (>=91%), A (76–90%), B (61–75%), C (41–60%), D (33–40%), E (<33%).', 'All student marks stay strictly on your local device.'],
    rulesHi: ['राजस्थान CCE ग्रेड मानक: A+ (>=91%), A (76–90%), B (61–75%), C (41–60%), D (33–40%), E (<33%)।', 'विद्यार्थियों के अंक केवल आपके ब्राउज़र में रहते हैं।'],
    faqs: [
      { question: { en: 'Can I paste student marks directly from Excel or ShalaDarpan CSV?', hi: 'क्या मैं एक्सेल या शाला दर्पण CSV से सीधे अंक पेस्ट कर सकता हूँ?' }, answer: { en: 'Yes. Paste Roll, Name, and 6 subject marks as comma-separated lines into the Bulk CSV box to populate the entire class instantly.', hi: 'हाँ, बल्क CSV बॉक्स में कॉमा-सेपरेटेड पंक्तियाँ पेस्ट कर पूरी कक्षा के अंक एक साथ भरे जा सकते हैं।' } },
    ],
    related: [
      { label: { en: 'CCE Grade & Percentage Calculator', hi: 'CCE ग्रेड व प्रतिशत कैलकुलेटर' }, href: '/exam-percentage-cce-grade-calculator', tag: { en: 'Exam', hi: 'परीक्षा' } },
      { label: { en: 'Shivira 2026-27 Exam Calendar Guide', hi: 'शिविरा 2026-27 परीक्षा गाइड' }, href: '/blog/shivira-panchang-2026-27-working-days-holidays-no-bag-day', tag: { en: 'Blog', hi: 'ब्लॉग' } },
    ],
  },
  'hra-rate-checker': {
    title: {
      en: 'Rajasthan HRA City Rate Checker (10% / 20% Slab)',
      hi: 'राजस्थान HRA शहर श्रेणी एवं DA स्लैब चेकर (10% / 20%)',
    },
    seoDesc: {
      en: 'Check Rajasthan Y-class (20%) vs Z-class (10%) HRA city classification after 50% DA revision across Jaipur, Jodhpur, Kota, Ajmer, Bikaner & rural postings.',
      hi: '50% DA के बाद राजस्थान के Y-श्रेणी (20%) व Z-श्रेणी (10%) शहरों की HRA दर व मासिक/वार्षिक HRA अंतर की जाँच करें।',
    },
    schemaType: 'WebApplication',
    departmentRef: {
      en: 'Rajasthan Finance Department — 7th CPC HRA Rules (DA >= 50% Revision: 10% / 20%)',
      hi: 'राजस्थान वित्त विभाग — 7वां वेतनमान HRA नियम (50% DA के बाद 10% / 20%)',
    },
    overviewEn: [
      'Under Rajasthan 7th Pay Commission House Rent Allowance (HRA) rules, rates automatically revised upward from 9%/18% to 10%/20% once Dearness Allowance crossed 50%. The Rajasthan HRA City Category Checker lets employees search their posting city or district to verify Y-Class (20%: Jaipur, Jodhpur, Kota, Ajmer, Bikaner) vs Z-Class (10%: all other towns and rural schools).',
      'Enter your Basic Pay to calculate exact monthly HRA, annual HRA, and compare pre-50% DA (9%/18%) vs post-50% DA (10%/20%) monthly gains with PDF export.',
    ],
    overviewHi: [
      'राजस्थान में 50% DA पार होने के बाद HRA दरें 9%/18% से बढ़कर 10%/20% हो गई हैं। इस टूल से अपने पदस्थापन शहर की Y-श्रेणी (20%) या Z-श्रेणी (10%) जाँचें व मासिक HRA गणना करें।',
    ],
    prereqEn: ['Posting City / District / Rural Block', 'Current 7th CPC Basic Pay & Active DA %'],
    prereqHi: ['पदस्थापन शहर / जिला / ग्रामीण ब्लॉक', 'वर्तमान 7वां वेतनमान मूल वेतन व DA %'],
    steps: [
      { heading: { en: 'Search Your Rajasthan Posting City', hi: 'अपना पदस्थापन शहर खोजें' }, body: { en: 'Filter by city name to confirm Y-Class (Jaipur, Jodhpur, Kota, Ajmer, Bikaner) or Z-Class status.', hi: 'शहर का नाम खोजकर Y-श्रेणी (20%) या Z-श्रेणी (10%) की पुष्टि करें।' } },
      { heading: { en: 'Enter Basic Pay & Active DA %', hi: 'मूल वेतन व वर्तमान DA % दर्ज करें' }, body: { en: 'View live monthly HRA, annual HRA, and exact difference over the old 9%/18% slab.', hi: 'मासिक HRA, वार्षिक HRA तथा पुराने 9%/18% स्लैब से अंतर देखें।' } },
      { heading: { en: 'Export HRA Calculation Slip PDF', hi: 'HRA गणना स्लिप PDF डाउनलोड करें' }, body: { en: 'Print the reference slip for DDO salary bill verification or HRA sanction orders.', hi: 'DDO वेतन बिल सत्यापन हेतु संदर्भ स्लिप PDF सहेजें।' } },
    ],
    rulesEn: ['Only 5 Rajasthan cities (Jaipur, Jodhpur, Kota, Ajmer, Bikaner) fall in Y-Class (20% HRA at DA >= 50%).', 'All remaining Rajasthan districts, towns, and rural postings fall in Z-Class (10% HRA at DA >= 50%).'],
    rulesHi: ['राजस्थान के 5 शहर (जयपुर, जोधपुर, कोटा, अजमेर, बीकानेर) Y-श्रेणी (20% HRA) में आते हैं।', 'अन्य सभी जिले, कस्बे व ग्रामीण विद्यालय Z-श्रेणी (10% HRA) में आते हैं।'],
    faqs: [
      { question: { en: 'Is Udaipur in Y-Class (20%) or Z-Class (10%) for Rajasthan State Govt HRA?', hi: 'क्या उदयपुर राजस्थान राज्य कर्मियों के HRA के लिए Y-श्रेणी (20%) में आता है?' }, answer: { en: 'Under Rajasthan Finance Department 7th CPC HRA classification, only Jaipur, Jodhpur, Kota, Ajmer, and Bikaner are notified as Y-Class (20%); Udaipur falls in Z-Class (10%) unless reclassified by a fresh Finance Dept order.', hi: 'राजस्थान वित्त विभाग की वर्तमान सूची में जयपुर, जोधपुर, कोटा, अजमेर व बीकानेर Y-श्रेणी (20%) में हैं; उदयपुर Z-श्रेणी (10%) में वर्गीकृत है।' } },
    ],
    related: [
      { label: { en: 'HRA Sanction Order Format', hi: 'HRA स्वीकृति आदेश फॉर्मेट' }, href: '/hra-sanction-order-maker', tag: { en: 'Order', hi: 'आदेश' } },
      { label: { en: 'DA 60% to 63% Arrear Guide', hi: 'DA 60% से 63% एरियर गाइड' }, href: '/blog/rajasthan-da-arrear-60-to-63-ifms-3-bill-process', tag: { en: 'Blog', hi: 'ब्लॉग' } },
    ],
  },
  'samagra-uc-maker': {
    title: {
      en: 'Samagra Shiksha CSG & PFMS/SNA UC Register Maker',
      hi: 'समग्र शिक्षा कम्पोजिट ग्रांट व PFMS/SNA UC रजिस्टर मेकर',
    },
    seoDesc: {
      en: 'Compute Rajasthan Samagra Shiksha Composite School Grant slab (₹10k–₹1L), verify 10% Swachhta norm, maintain PFMS/SNA Cashbook & print GFR-12A UC PDF.',
      hi: 'समग्र शिक्षा कम्पोजिट स्कूल ग्रांट स्लैब (₹10k–₹1L), 10% स्वच्छता ऑडिट, PFMS/SNA कैशबुक व GFR-12A उपयोगिता प्रमाण-पत्र PDF बनाएँ।',
    },
    schemaType: 'WebApplication',
    departmentRef: {
      en: 'Rajasthan Council of School Education (RCScE) — Samagra Shiksha PFMS/SNA & GFR-12A',
      hi: 'राजस्थान स्कूल शिक्षा परिषद (RCScE) — समग्र शिक्षा PFMS/SNA एवं GFR-12A',
    },
    overviewEn: [
      'The Samagra Shiksha Composite Grant & PFMS/SNA UC Maker automates annual Composite School Grant (CSG) accounting for Rajasthan Government schools. Enter your school enrollment to auto-detect the official Samagra Shiksha slab (₹10,000 to ₹1,00,000) and mandatory 10% Swachhta Action Plan floor.',
      'Record PFMS Print Payment Advice (PPA) vouchers, audit Swachhta compliance in real time, and export a formatted GFR-12A Utilization Certificate (UC) & SNA Cashbook Register PDF.',
    ],
    overviewHi: [
      'यह टूल विद्यालय नामांकन के अनुसार समग्र शिक्षा कम्पोजिट ग्रांट स्लैब (₹10,000 से ₹1,00,000) और अनिवार्य 10% स्वच्छता व्यय की जाँच कर PFMS/SNA कैशबुक व GFR-12A उपयोगिता प्रमाण-पत्र PDF तैयार करता है।',
    ],
    prereqEn: ['School UDISE+ Code, Session & Student Enrollment', 'PFMS PPA Voucher Numbers, Vendor Names, Dates & Amounts'],
    prereqHi: ['विद्यालय UDISE+ कोड, सत्र व कुल नामांकन', 'PFMS PPA वाउचर क्रमांक, फर्म का नाम, दिनांक व राशि'],
    steps: [
      { heading: { en: 'Enter School Enrollment & Grant Sanction', hi: 'विद्यालय नामांकन व अनुदान स्लैब जाँचें' }, body: { en: 'Auto-calculate the applicable Composite School Grant slab and mandatory 10% Swachhta minimum.', hi: 'नामांकन भरते ही अनुदान स्लैब व 10% स्वच्छता न्यूनतम सीमा स्वतः दिखाई देगी।' } },
      { heading: { en: 'Log PFMS/SNA PPA Vouchers by Head', hi: 'मदवार PFMS/SNA वाउचर प्रविष्टि करें' }, body: { en: 'Add Swachhta, Teaching Aids, Minor Repairs, and Lab/Sports expenditure rows.', hi: 'स्वच्छता, शिक्षण सामग्री, लघु मरम्मत व खेल/लैब व्यय वाउचर जोड़ें।' } },
      { heading: { en: 'Print GFR-12A UC & Cashbook Register PDF', hi: 'GFR-12A उपयोगिता प्रमाण-पत्र व कैशबुक PDF निकालें' }, body: { en: 'Export an audit-ready PDF with Principal/SMC Secretary signature blocks.', hi: 'संस्थाप्रधान व SMC सचिव हस्ताक्षर सहित ऑडिट-रेडी PDF डाउनलोड करें।' } },
    ],
    rulesEn: ['Minimum 10% of Composite School Grant must be spent on Swachhta Action Plan.', 'Retain signed SDMC/SMC resolution, GST invoice, SR-5/6/7 entry, and PFMS PPA with every voucher.'],
    rulesHi: ['कम्पोजिट स्कूल ग्रांट की कम से कम 10% राशि स्वच्छता एक्शन प्लान पर व्यय अनिवार्य है।', 'प्रत्येक वाउचर के साथ SDMC प्रस्ताव, पक्का बिल, स्टॉक इंद्राज व PFMS PPA संलग्न रखें।'],
    faqs: [
      { question: { en: 'What are the Samagra Shiksha Composite School Grant enrollment slabs?', hi: 'समग्र शिक्षा कम्पोजिट स्कूल ग्रांट के नामांकन स्लैब क्या हैं?' }, answer: { en: '1–30 students: ₹10,000; 31–100: ₹25,000; 101–250: ₹50,000; 251–1000: ₹75,000; and >1000 students: ₹1,00,000 per financial year.', hi: '1–30 नामांकन: ₹10,000; 31–100: ₹25,000; 101–250: ₹50,000; 251–1000: ₹75,000; तथा 1000 से अधिक: ₹1,00,000 प्रतिवर्ष।' } },
    ],
    related: [
      { label: { en: 'MDM & Composite Grant UC Guide', hi: 'MDM व समग्र ग्रांट UC गाइड' }, href: '/blog/pm-poshan-mdm-rajasthan-cooking-cost-2026-register-guide', tag: { en: 'Blog', hi: 'ब्लॉग' } },
      { label: { en: 'DDO Budget & SNA Tracker', hi: 'DDO बजट एवं SNA ट्रैकर' }, href: '/ddo-budget-allotment-tracker', tag: { en: 'DDO', hi: 'DDO' } },
    ],
  },
  'id-card-maker': {
    title: {
      en: 'Rajasthan Government Employee ID Card Maker (Photo & Privacy)',
      hi: 'राजस्थान सरकार कर्मचारी पहचान पत्र (ID Card) मेकर',
    },
    seoDesc: {
      en: 'Generate printable Rajasthan Government Employee ID Cards with photo, Name, Gender, DOB, Department, Employee ID, Post, Posting Place, Mobile No., unique card number & hide-details privacy toggle.',
      hi: 'फ़ोटो, नाम, लिंग, जन्म तिथि, विभाग, एम्प्लॉई आईडी, पद, पदस्थापन स्थान, मोबाइल नंबर, यूनिक कार्ड नंबर व विवरण छुपाने के विकल्प के साथ राजस्थान सरकार कर्मचारी ID कार्ड बनाएँ।',
    },
    schemaType: 'WebApplication',
    departmentRef: {
      en: 'ShalaSahayak.in — Self-Generated Employee ID Card Template Utility (Not an Official Govt-Issued Smart Card)',
      hi: 'ShalaSahayak.in — स्व-निर्मित कर्मचारी पहचान पत्र प्रारूप (आधिकारिक सरकारी स्मार्ट कार्ड नहीं)',
    },
    overviewEn: [
      'Create a clean, print-ready CR80 vertical or horizontal Rajasthan Government Employee ID Card directly in your browser. Add your photo, Name, Gender, DOB, Department, Employee ID, Post, Posting Place, and Mobile No. with an auto-generated Unique Card Number and Shalasahayak.in footer.',
      'Use one-tap privacy toggles to hide Mobile No., DOB, Employee ID, or any other field before sharing on WhatsApp, Telegram, or social media.',
    ],
    overviewHi: [
      'अपने ब्राउज़र में सीधे राजस्थान सरकार कर्मचारी पहचान पत्र (Vertical या Horizontal CR80 आकार) तैयार करें। फ़ोटो, नाम, लिंग, जन्म तिथि, विभाग, एम्प्लॉई आईडी, पद, पदस्थापन स्थान, मोबाइल नंबर व यूनिक कार्ड नंबर जोड़ें।',
      'WhatsApp, Telegram या सोशल मीडिया पर शेयर करने से पहले किसी भी विवरण (जैसे मोबाइल नंबर, DOB या Employee ID) को एक क्लिक में छुपा सकते हैं।',
    ],
    prereqEn: ['Passport-size photo (optional, stays local on your device)', 'Basic employee details (Name, Post, Department, Posting Place)'],
    prereqHi: ['पासपोर्ट साइज़ फ़ोटो (वैकल्पिक, केवल आपके डिवाइस में सुरक्षित)', 'सामान्य कर्मचारी विवरण (नाम, पद, विभाग, पदस्थापन स्थान)'],
    steps: [
      { heading: { en: 'Enter Details & Upload Photo', hi: 'विवरण भरें व फ़ोटो जोड़ें' }, body: { en: 'Fill Name, Gender, DOB, Department, Employee ID, Post, Posting Place & Mobile No., or auto-fill from your Profile.', hi: 'नाम, लिंग, DOB, विभाग, एम्प्लॉई आईडी, पद, पदस्थापन स्थान व मोबाइल नं. भरें।' } },
      { heading: { en: 'Hide Sensitive Fields Before Sharing', hi: 'शेयर करने से पहले निजी विवरण छुपाएँ' }, body: { en: 'Toggle the Eye icon on any field (Mobile, DOB, Employee ID) or tap Safe Share Hide.', hi: 'किसी भी फ़ील्ड के सामने दिए आँख बटन से निजी जानकारी छुपाएँ।' } },
      { heading: { en: 'Download PNG, Print CR80 PDF or Share', hi: 'PNG डाउनलोड, PDF प्रिंट या शेयर करें' }, body: { en: 'Export a crisp high-res PNG, print pocket-size CR80 PDF, or share everywhere via WhatsApp, Telegram & native share.', hi: 'उच्च गुणवत्ता PNG डाउनलोड करें, CR80 पॉकेट साइज़ PDF प्रिंट करें या कहीं भी शेयर करें।' } },
    ],
    rulesEn: ['All photos and personal data remain 100% inside your browser storage and are never uploaded to any server.', 'This template is for personal/school utility and convenience; official identity verification requires a department-signed card.'],
    rulesHi: ['आपकी फ़ोटो व सभी व्यक्तिगत जानकारी 100% आपके ब्राउज़र में रहती है, सर्वर पर नहीं भेजी जाती।', 'यह एक स्व-निर्मित उपयोगिता प्रारूप है; आधिकारिक पहचान हेतु विभागीय हस्ताक्षरित कार्ड आवश्यक है।'],
    faqs: [
      { question: { en: 'Does every ID card get a unique number?', hi: 'क्या हर ID कार्ड को एक यूनिक नंबर मिलता है?' }, answer: { en: 'Yes, every card automatically receives a unique SS-RJ-YYYY-XXXXXX serial number with barcode, and you can regenerate a new one anytime.', hi: 'हाँ, हर कार्ड को स्वतः SS-RJ-YYYY-XXXXXX यूनिक सीरियल नंबर व बारकोड मिलता है जिसे आप कभी भी बदल सकते हैं।' } },
      { question: { en: 'Can I hide my mobile number or DOB before sharing?', hi: 'क्या शेयर करने से पहले मोबाइल नंबर या जन्म तिथि छुपा सकते हैं?' }, answer: { en: 'Yes. Every optional field has a hide/show eye toggle plus a one-click Safe Share Hide button.', hi: 'हाँ, हर फ़ील्ड के साथ Hide/Show बटन और एक-क्लिक गोपनीय मोड दिया गया है।' } },
    ],
    related: [
      { label: { en: 'My Profile & Workspace', hi: 'मेरी प्रोफ़ाइल व कार्यक्षेत्र' }, href: '/profile', tag: { en: 'Profile', hi: 'प्रोफ़ाइल' } },
      { label: { en: 'Official Formats & Forms', hi: 'राजकीय प्रपत्र व फ़ॉर्मेट्स' }, href: '/formats', tag: { en: 'Formats', hi: 'प्रपत्र' } },
    ],
  },
  ...(Object.fromEntries(
    OFFICIAL_FORM_CATALOG.map((entry) => [entry.id, buildOfficialFormTopicSpec(entry)])
  ) as Record<
    Exclude<
      WorkspaceToolId,
      | 'data-hub'
      | 'timetable'
      | 'increment'
      | 'fixation'
      | 'class-teacher-order'
      | 'school-verification'
      | 'lesson-plan'
      | 'fixation-form'
      | 'eighth-cpc'
      | 'exam-board-seating'
      | 'exam-local-seating'
      | 'exam-duty-roster'
      | 'shivira-holidays'
      | 'shivira-activities'
      | 'sd-ict'
      | 'sd-attendance'
      | 'sd-marks'
      | 'sd-admission'
      | 'invitation-maker'
      | 'application-maker'
      | 'incharge-lado'
      | 'incharge-ftb'
      | 'incharge-udise'
      | 'work-incharge'
      | 'blogs-hub'
      | 'videos-hub'
      | 'employee-suite'
      | 'da-orders-ifms'
      | 'service-forms-kit'
      | 'mdm-shaladarpan-hub'
      | 'ddo-budget-tracker'
      | 'formats-hub'
      | 'calculators-hub'
      | 'suggestions-hub'
      | 'rte-age-calc'
      | 'pension-gratuity'
      | 'shivira-working-days'
      | 'promotion-fixation'
      | 'tc-bonafide-maker'
      | 'marksheet-register'
      | 'hra-rate-checker'
      | 'samagra-uc-maker'
      | 'id-card-maker'
    >,
    TopicSpec
  >),
};

function buildOfficialFormTopicSpec(entry: OfficialFormCatalogEntry): TopicSpec {
  const peerForms = OFFICIAL_FORM_CATALOG.filter(
    (other) => other.id !== entry.id && other.category === entry.category
  ).slice(0, 3);
  const unique = UNIQUE_OFFICIAL_FORM_SEO[entry.id];
  if (unique) {
    return {
      title: {
        en: unique.seoTitleEn
          ? unique.seoTitleEn.replace(/\s*\|\s*ShalaSahayak$/i, '')
          : entry.title.en.length > 52
            ? entry.shortTitle.en
            : entry.title.en,
        hi: entry.title.hi,
      },
      seoDesc: {
        en: unique.seoDescEn ?? `${entry.description.en} Official ${entry.statutoryRef} format with auto-calculation & A4 PDF print.`,
        hi: unique.seoDescHi ?? `${entry.description.hi} आधिकारिक ${entry.statutoryRef} प्रारूप—स्वचालित गणना व A4 PDF प्रिंट।`,
      },
      schemaType: 'WebApplication',
      departmentRef: {
        en: unique.departmentRefEn,
        hi: unique.departmentRefHi,
      },
      overviewEn: unique.overviewEn,
      overviewHi: unique.overviewHi,
      prereqEn: [
        `Active reference records needed for ${entry.shortTitle.en} (${entry.referencePdfLabel}).`,
        `Applicable Rajasthan rule verified: ${entry.statutoryRef}.`,
      ],
      prereqHi: [
        `${entry.shortTitle.hi} (${entry.referencePdfLabel}) हेतु अद्यतन सेवा/कार्यालय विवरण।`,
        `लागू नियम पुष्टि: ${entry.statutoryRef}।`,
      ],
      steps: unique.steps,
      rulesEn: unique.rulesEn,
      rulesHi: unique.rulesHi,
      faqs: unique.faqs,
      related: [
        { label: { en: 'DDO Budget Allotment & Expenditure Tracker', hi: 'डीडीओ बजट आवंटन एवं व्यय ट्रैकर' }, href: getWorkspaceHref('ddo-budget-tracker'), tag: { en: 'DDO', hi: 'डीडीओ' } },
        ...peerForms.map((peer) => ({
          label: peer.shortTitle,
          href: getWorkspaceHref(peer.id),
          tag: { en: 'Official Form', hi: 'आधिकारिक फॉर्म' },
        })),
      ],
    };
  }
  return {
    title: {
      en: entry.title.en.length > 52 ? entry.shortTitle.en : entry.title.en,
      hi: entry.title.hi,
    },
    seoDesc: {
      en: `${entry.description.en} Official ${entry.statutoryRef} format with auto-calculation & A4 PDF print.`,
      hi: `${entry.description.hi} आधिकारिक ${entry.statutoryRef} प्रारूप—स्वचालित गणना व A4 PDF प्रिंट।`,
    },
    schemaType: 'WebApplication',
    departmentRef: {
      en: `Government of Rajasthan — ${entry.statutoryRef}`,
      hi: `राजस्थान सरकार — ${entry.statutoryRef}`,
    },
    overviewEn: [
      `${entry.title.en} produces the ${entry.referencePdfLabel} document for Rajasthan schools under ${entry.statutoryRef}. ${entry.description.en}`,
      `Designed around ${entry.shortTitle.en} fields (${entry.keywords.slice(0, 4).join(', ')}) for clean A4 signature-ready printing.`,
    ],
    overviewHi: [
      `${entry.title.hi} टूल राजस्थान विद्यालयों में ${entry.statutoryRef} के अंतर्गत प्रयुक्त ${entry.referencePdfLabel} प्रारूप तैयार करता है। ${entry.description.hi}`,
    ],
    prereqEn: [
      `Office dispatch reference and employee records for ${entry.shortTitle.en}.`,
    ],
    prereqHi: [
      `${entry.shortTitle.hi} हेतु कार्यालय जावक क्रमांक एवं कार्मिक विवरण।`,
    ],
    steps: [
      {
        heading: { en: `Fill ${entry.shortTitle.en} Details`, hi: `${entry.shortTitle.hi} का विवरण भरें` },
        body: {
          en: `Enter all required ${entry.shortTitle.en} columns and verify ${entry.referencePdfLabel} dates.`,
          hi: `${entry.shortTitle.hi} के सभी आवश्यक कॉलम भरकर ${entry.referencePdfLabel} दिनांक सत्यापित करें।`,
        },
      },
      {
        heading: { en: `Export ${entry.shortTitle.en} PDF`, hi: `${entry.shortTitle.hi} PDF डाउनलोड करें` },
        body: {
          en: `Download the A4 copy formatted for DDO/Principal signature.`,
          hi: `प्रधानाचार्य/DDO हस्ताक्षर हेतु तैयार A4 PDF डाउनलोड करें।`,
        },
      },
    ],
    rulesEn: [
      `Follows ${entry.statutoryRef} specifications for ${entry.referencePdfLabel}.`,
    ],
    rulesHi: [
      `${entry.shortTitle.hi} प्रारूप ${entry.statutoryRef} दिशानिर्देशों के अनुरूप है।`,
    ],
    faqs: [
      {
        question: { en: `Which rule governs ${entry.shortTitle.en}?`, hi: `${entry.shortTitle.hi} किस नियम के अंतर्गत जारी होता है?` },
        answer: {
          en: `${entry.title.en} follows ${entry.statutoryRef} (${entry.referencePdfLabel}).`,
          hi: `${entry.title.hi} प्रपत्र ${entry.statutoryRef} (${entry.referencePdfLabel}) के अधीन है।`,
        },
      },
    ],
    related: [
      { label: { en: 'DDO Budget Allotment & Expenditure Tracker', hi: 'डीडीओ बजट आवंटन एवं व्यय ट्रैकर' }, href: getWorkspaceHref('ddo-budget-tracker'), tag: { en: 'DDO', hi: 'डीडीओ' } },
      ...peerForms.map((peer) => ({
        label: peer.shortTitle,
        href: getWorkspaceHref(peer.id),
        tag: { en: 'Official Form', hi: 'आधिकारिक फॉर्म' },
      })),
    ],
  };
}

const CALCULATOR_SPECS: Record<CalculatorId, TopicSpec> = {
  mdm: {
    title: {
      en: 'PM POSHAN (MDM) Ration & Cooking Cost Calculator Rajasthan',
      hi: 'पीएम पोषण (एमडीएम) खाद्यान्न एवं कन्वर्जन राशि कैलकुलेटर राजस्थान',
    },
    seoDesc: {
      en: 'Calculate Rajasthan PM POSHAN (MDM) monthly cooking cost at revised ₹6.78 (Primary) & ₹10.17 (Upper Primary) rates, 100g/150g foodgrain, 60:40 split & PDF report.',
      hi: 'राजस्थान पीएम पोषण (एमडीएम) संशोधित दर ₹6.78 (प्राथमिक) व ₹10.17 (उच्च प्राथमिक), 100g/150g खाद्यान्न, 60:40 अंशदान गणना करें व PDF निकालें।',
    },
    schemaType: 'WebApplication',
    departmentRef: { en: 'PM POSHAN (MDM) Rajasthan Revised Cooking Cost Norms', hi: 'पीएम पोषण (एमडीएम) राजस्थान संशोधित कन्वर्जन लागत मानक' },
    overviewEn: [
      'Every month, MDM In-charges and School Heads across Rajasthan must reconcile daily meal beneficiaries, wheat/rice consumption, and cooking cost (conversion amount) before entering figures on ShalaDarpan and submitting SMC-verified reports by the 3rd of the following month. Manual multiplications across Primary (Balvatika to Class V) and Upper Primary (Classes VI to VIII) slabs often result in decimal rounding discrepancies.',
      'The ShalaSahayak PM POSHAN (MDM) Calculator applies the revised Rajasthan cooking cost rates—₹6.78 per student/day for Primary (100g foodgrain) and ₹10.17 per student/day for Upper Primary (150g foodgrain)—and displays the exact Centre (60%) and State (40%) funding split alongside instant PDF and Hindi Print export.',
    ],
    overviewHi: [
      'राजस्थान के सभी राजकीय प्राथमिक एवं उच्च प्राथमिक विद्यालयों में प्रत्येक माह के अंत में एमडीएम प्रभारी व संस्थाप्रधान को लाभार्थी छात्र-दिवस, गेहूँ-चावल उपभोग और कन्वर्जन लागत की सटीक गणना कर शाला दर्पण पर प्रविष्टि करनी होती है।',
      'शाला सहायक पीएम पोषण (एमडीएम) कैलकुलेटर संशोधित दरों—प्राथमिक ₹6.78 (100 ग्राम खाद्यान्न) एवं उच्च प्राथमिक ₹10.17 (150 ग्राम खाद्यान्न)—के आधार पर कुल राशि, कुल खाद्यान्न (किग्रा में) और केंद्र (60%) व राज्य (40%) अंशदान का सटीक विवरण व PDF रिपोर्ट तैयार करता है।',
    ],
    prereqEn: [
      'Average/total Primary students (Balvatika & Classes I–V) and Upper Primary students (Classes VI–VIII) served.',
      'Exact monthly school working/feeding days (verify via our Shivira Holidays + Sundays PDF page).',
    ],
    prereqHi: [
      'प्राथमिक (बालवाटिका व कक्षा 1–5) तथा उच्च प्राथमिक (कक्षा 6–8) के लाभार्थी छात्रों की संख्या।',
      'माह के सटीक पोषाहार कार्यदिवस (शिविरा अवकाश कैलेंडर से सत्यापित)।',
    ],
    steps: [
      {
        heading: { en: 'Step 1: Enter Primary & Upper Primary Beneficiaries', hi: 'चरण 1: प्राथमिक व उच्च प्राथमिक लाभार्थी भरें' },
        body: {
          en: 'Input average daily meal-served students for Primary (Balvatika–V) and Upper Primary (VI–VIII). If you already summed exact monthly student-days, set Working Days to 1 and enter the monthly total directly.',
          hi: 'प्राथमिक (बालवाटिका–5) और उच्च प्राथमिक (कक्षा 6–8) के औसत दैनिक छात्र भरें। यदि आपके पास कुल मासिक छात्र-दिवस हैं तो कार्यदिवस 1 रखकर सीधे कुल योग भरें।',
        },
      },
      {
        heading: { en: 'Step 2: Enter Monthly Working / Feeding Days', hi: 'चरण 2: मासिक कार्यदिवस दर्ज करें' },
        body: {
          en: 'Set the exact number of feeding days (1–31) after deducting Sundays, Gazetted holidays, and local holidays.',
          hi: 'रविवार व अन्य अवकाश घटाकर माह के सटीक पोषाहार कार्यदिवस (1–31) भरें।',
        },
      },
      {
        heading: { en: 'Step 3: Verify Cooking Cost, Grain Kg & 60:40 Split', hi: 'चरण 3: कन्वर्जन राशि, खाद्यान्न व 60:40 अंशदान जांचें' },
        body: {
          en: 'Review Primary Cost (₹6.78), Upper Primary Cost (₹10.17), Total Foodgrain in kg (100g / 150g), and Centre/State shares immediately.',
          hi: 'प्राथमिक व उच्च प्राथमिक कन्वर्जन राशि, किलोग्राम में कुल गेहूँ/चावल और केंद्र-राज्य अंशदान का मिलान करें।',
        },
      },
      {
        heading: { en: 'Step 4: Export Monthly MDM PDF Report or Copy Summary', hi: 'चरण 4: मासिक एमडीएम रिपोर्ट PDF डाउनलोड करें' },
        body: {
          en: 'Click PDF Download or Hindi Print to attach a clean monthly calculation sheet to your Physical MDM Stock Register.',
          hi: 'भौतिक एमडीएम स्टॉक रजिस्टर में संलग्न करने हेतु PDF या हिंदी प्रिंट डाउनलोड करें।',
        },
      },
    ],
    rulesEn: [
      'Revised PM POSHAN Rates (w.e.f. 1 May 2025): ₹6.78 Primary & ₹10.17 Upper Primary.',
      'Foodgrain Entitlement: 100 grams/student/day for Primary & 150 grams/student/day for Upper Primary.',
      'Always reconcile Closing Stock = Opening Stock + Received − Consumed before ShalaDarpan lock.',
    ],
    rulesHi: [
      'संशोधित पीएम पोषण दरें (1 मई 2025 से प्रभावी): प्राथमिक ₹6.78 व उच्च प्राथमिक ₹10.17।',
      'खाद्यान्न मात्रा: प्राथमिक 100 ग्राम तथा उच्च प्राथमिक 150 ग्राम प्रति छात्र प्रति दिवस।',
      'शाला दर्पण लॉक से पूर्व (प्रारंभिक शेष + प्राप्त − उपभोग = अंतिम शेष) का मिलान अवश्य करें।',
    ],
    faqs: [
      {
        question: { en: 'What are the current PM POSHAN cooking cost rates in Rajasthan?', hi: 'राजस्थान में वर्तमान पीएम पोषण कन्वर्जन राशि की दरें क्या हैं?' },
        answer: {
          en: 'The revised PM POSHAN cooking cost rates are ₹6.78 per student per day for Primary (Balvatika–V) and ₹10.17 per student per day for Upper Primary (VI–VIII).',
          hi: 'संशोधित पीएम पोषण कन्वर्जन दरें प्राथमिक (बालवाटिका–5) के लिए ₹6.78 तथा उच्च प्राथमिक (कक्षा 6–8) के लिए ₹10.17 प्रति छात्र प्रति दिवस हैं।',
        },
      },
      {
        question: { en: 'How can I calculate using exact variable daily attendance student-days?', hi: 'यदि प्रतिदिन छात्र संख्या अलग-अलग हो तो सटीक मासिक गणना कैसे करें?' },
        answer: {
          en: 'Simply sum your register’s daily beneficiaries for the whole month, put Working Days = 1, and enter the monthly Primary and Upper Primary student-days in the student fields.',
          hi: 'पूरे माह के दैनिक छात्र-दिवसों का कुल योग निकालकर कार्यदिवस = 1 रखें और प्राथमिक व उच्च प्राथमिक बॉक्स में सीधे कुल मासिक छात्र-दिवस भर दें।',
        },
      },
      {
        question: { en: 'What is the Centre to State share ratio for Rajasthan MDM?', hi: 'राजस्थान एमडीएम में केंद्र व राज्य का अंशदान अनुपात क्या है?' },
        answer: {
          en: 'Cooking cost is shared in a 60% Central Government and 40% Rajasthan State Government ratio, while 100% foodgrain allocation is borne by the Centre.',
          hi: 'कन्वर्जन लागत में 60% केंद्र सरकार व 40% राज्य सरकार का अंशदान होता है, जबकि खाद्यान्न शत-प्रतिशत केंद्र द्वारा उपलब्ध कराया जाता है।',
        },
      },
      {
        question: { en: 'Can I print a Hindi report for my school MDM register?', hi: 'क्या मैं विद्यालय एमडीएम रजिस्टर हेतु हिंदी में रिपोर्ट प्रिंट कर सकता हूँ?' },
        answer: {
          en: 'Yes, click the Print button in Hindi mode for a clean Devanagari report with Principal signature lines.',
          hi: 'हाँ, हिंदी मोड में प्रिंट बटन से संस्थाप्रधान हस्ताक्षर सहित स्पष्ट हिंदी रिपोर्ट निकलती है।',
        },
      },
    ],
    related: [
      { label: { en: 'MDM Monthly Return Guide', hi: 'मासिक एमडीएम रिपोर्ट गाइड' }, href: '/guide/mdm-monthly-report-reconciliation', tag: { en: 'Guide', hi: 'गाइड' } },
      { label: { en: 'Shivira Holidays + Sundays PDF', hi: 'शिविरा वार्षिक अवकाश PDF' }, href: getWorkspaceHref('shivira-holidays'), tag: { en: 'Shivira', hi: 'शिविरा' } },
      { label: { en: 'MDM Quick Desk', hi: 'एमडीएम डेस्क' }, href: getSubdomainHref('mdm'), tag: { en: 'Desk', hi: 'डेस्क' } },
      { label: { en: '7th Pay Salary Calculator', hi: '7वां वेतन कैलकुलेटर' }, href: getCalculatorHref('salary'), tag: { en: 'Calc', hi: 'कैलकुलेटर' } },
    ],
  },
  salary: {
    title: {
      en: 'Rajasthan 7th Pay Salary, DA & HRA Calculator (PDF Slip)',
      hi: 'राजस्थान 7वां वेतन, डीए एवं एचआरए कैलकुलेटर (वेतन पर्ची PDF)',
    },
    seoDesc: {
      en: 'Estimate monthly Rajasthan government teacher & employee 7th Pay salary with Basic Pay, DA %, 9%/18% HRA, GPF/NPS, SI, RGHS deductions and downloadable PDF slip.',
      hi: 'राजस्थान शिक्षकों व कार्मिकों हेतु मूल वेतन, डीए %, 9%/18% एचआरए, जीपीएफ/एसआई/आरजीएचएस कटौती के साथ शुद्ध मासिक वेतन की गणना करें व PDF निकालें।',
    },
    schemaType: 'WebApplication',
    departmentRef: { en: 'Rajasthan 7th Pay Matrix & Finance Dept DA/HRA Orders', hi: 'राजस्थान 7वां वेतन आयोग एवं वित्त विभाग डीए/एचआरए आदेश' },
    overviewEn: [
      'Checking expected monthly take-home pay after an annual 1st July increment, a semi-annual Dearness Allowance (DA) hike, a transfer between 9% and 18% HRA cities, or an SI/GPF slab revision is an everyday requirement for Rajasthan teachers. The ShalaSahayak 7th Pay Salary Calculator delivers an instant, accurate Gross and Net Pay estimate right in your browser.',
      'Enter your Basic Pay, current DA %, HRA slab (9% for general towns/rural postings or 18% for major Y-class cities like Jaipur, Jodhpur, Kota, Ajmer, and Bikaner), and monthly deductions (GPF/NPS, State Insurance SI, RGHS) to export a clean printable Pay Estimate PDF.',
    ],
    overviewHi: [
      '1 जुलाई की वार्षिक वेतन वृद्धि, महंगाई भत्ता (DA) बढ़ोतरी, 9% से 18% एचआरए नगर में स्थानांतरण या एसआई/जीपीएफ स्लैब परिवर्तन के बाद अपने शुद्ध मासिक वेतन का अनुमान लगाना प्रत्येक कार्मिक के लिए आवश्यक होता है।',
      'मूल वेतन, वर्तमान डीए %, एचआरए (9% या 18%) और मासिक कटौतियाँ (GPF, SI, RGHS) दर्ज करते ही यह कैलकुलेटर सकल व शुद्ध वेतन की सटीक गणना कर प्रिंट-योग्य वेतन अनुमान पर्ची PDF प्रदान करता है।',
    ],
    prereqEn: [
      'Current Basic Pay from your 7th Pay Matrix cell (or latest IFMS 3.0 / PayManager pay slip).',
      'Active Rajasthan Finance Department DA % and posting HRA slab (9% or 18%).',
    ],
    prereqHi: [
      '7वें वेतन मैट्रिक्स से आपका वर्तमान मूल वेतन (अथवा IFMS 3.0 / पे-मैनेजर पर्ची)।',
      'वर्तमान राजस्थान वित्त विभाग डीए % तथा पदस्थापन एचआरए स्लैब (9% या 18%)।',
    ],
    steps: [
      {
        heading: { en: 'Step 1: Enter Basic Pay & Active DA %', hi: 'चरण 1: मूल वेतन व वर्तमान डीए % भरें' },
        body: {
          en: 'Type your exact 7th Pay Matrix Basic Pay (e.g., ₹33,800, ₹38,000, ₹44,300) and current Dearness Allowance percentage.',
          hi: 'अपना सटीक 7वां पे-मैट्रिक्स मूल वेतन और लागू महंगाई भत्ता प्रतिशत भरें।',
        },
      },
      {
        heading: { en: 'Step 2: Choose Rajasthan HRA Slab (9% or 18%)', hi: 'चरण 2: राजस्थान एचआरए स्लैब (9% या 18%) चुनें' },
        body: {
          en: 'Select 9% for Z-category towns/villages or 18% for Jaipur, Jodhpur, Kota, Ajmer, and Bikaner.',
          hi: 'सामान्य कस्बों/ग्रामीण क्षेत्र हेतु 9% तथा जयपुर, जोधपुर, कोटा, अजमेर व बीकानेर हेतु 18% चुनें।',
        },
      },
      {
        heading: { en: 'Step 3: Enter GPF, SI & RGHS Deductions & Export PDF', hi: 'चरण 3: जीपीएफ, एसआई व आरजीएचएस भरें और PDF निकालें' },
        body: {
          en: 'Enter your monthly GPF/NPS, State Insurance (SI), and RGHS slab deductions to see Gross Pay, Total Deductions, and Net Take-Home Pay—then download or print the PDF slip.',
          hi: 'जीपीएफ/एनपीएस, राज्य बीमा और आरजीएचएस कटौती भरकर सकल व शुद्ध वेतन देखें और PDF पर्ची डाउनलोड करें।',
        },
      },
    ],
    rulesEn: [
      'Rajasthan HRA Slabs under 7th CPC: 9% (Z) and 18% (Y cities — Jaipur, Jodhpur, Kota, Ajmer, Bikaner).',
      'Want to compare against the upcoming 8th Pay Commission? Open our dedicated 8th CPC Comparison Calculator below.',
    ],
    rulesHi: [
      '7वें वेतन आयोग में राजस्थान एचआरए दरें: 9% सामान्य व 18% प्रमुख नगर।',
      'आगामी 8वें वेतन आयोग से तुलना करने हेतु नीचे दिया गया 8वां वेतन कैलकुलेटर खोलें।',
    ],
    faqs: [
      {
        question: { en: 'Which Rajasthan cities qualify for 18% HRA under 7th CPC?', hi: 'राजस्थान के किन शहरों में 7वें वेतन आयोग में 18% एचआरए देय है?' },
        answer: {
          en: 'Jaipur, Jodhpur, Kota, Ajmer, and Bikaner fall under the 18% HRA slab; all other towns and rural postings in Rajasthan receive 9% HRA (subject to Finance Dept updates when DA crosses revised thresholds).',
          hi: 'जयपुर, जोधपुर, कोटा, अजमेर और बीकानेर में 18% तथा शेष सभी क्षेत्रों में 9% एचआरए लागू है।',
        },
      },
      {
        question: { en: 'How do I calculate projected 8th Pay Commission salary?', hi: 'संभावित 8वें वेतन आयोग के वेतन की तुलना कैसे करें?' },
        answer: {
          en: 'Open the dedicated 8th Pay Salary Comparison Calculator linked below to test fitment factors from 1.92x to 3.00x.',
          hi: 'नीचे दिए गए 8वां वेतन आयोग कैलकुलेटर पर जाकर 1.92x से 3.00x फ़िटमेंट फ़ैक्टर की पूर्ण तुलना देख सकते हैं।',
        },
      },
      {
        question: { en: 'Is my salary information stored on any server?', hi: 'क्या मेरा वेतन विवरण किसी सर्वर पर सेव होता है?' },
        answer: {
          en: 'No. Every calculation runs strictly inside your browser with zero server transmission.',
          hi: 'नहीं। सभी गणनाएँ पूरी तरह आपके ब्राउज़र में ही होती हैं।',
        },
      },
    ],
    related: [
      { label: { en: '8th Pay Commission Calculator', hi: '8वां वेतन कैलकुलेटर' }, href: getWorkspaceHref('eighth-cpc'), tag: { en: '8th CPC', hi: '8वां वेतन' } },
      { label: { en: 'Auto Fixation Arrear Calculator', hi: 'वेतन एरियर मेकर' }, href: getWorkspaceHref('fixation'), tag: { en: 'Arrear', hi: 'एरियर' } },
      { label: { en: 'IFMS 3.0 Salary Bill Guide', hi: 'IFMS 3.0 वेतन बिल गाइड' }, href: '/guide/ifms-3-ddo-salary-bill-verification', tag: { en: 'Guide', hi: 'गाइड' } },
      { label: { en: 'Teacher Desk Hub', hi: 'शिक्षक डेस्क' }, href: getSubdomainHref('teacher'), tag: { en: 'Desk', hi: 'डेस्क' } },
    ],
  },
  'age-retirement': {
    title: {
      en: 'Exact Age Cutoff & Rajasthan 60-Year Retirement Date Calculator (RSR)',
      hi: 'सटीक आयु एवं राजस्थान 60 वर्ष सेवानिवृत्ति तिथि कैलकुलेटर (RSR)',
    },
    seoDesc: {
      en: 'Calculate exact completed age in years, months, and days for admissions/recruitment and official 60-year retirement date under Rajasthan Service Rules (RSR) with PDF.',
      hi: 'प्रवेश व भर्ती हेतु सटीक आयु (वर्ष, माह, दिन) और राजस्थान सेवा नियम (RSR) के अनुसार 60 वर्ष सेवानिवृत्ति तिथि व शेष सेवा अवधि निकालें तथा PDF डाउनलोड करें।',
    },
    schemaType: 'WebApplication',
    departmentRef: { en: 'Rajasthan Service Rules (RSR) Rule 56 — Superannuation Date', hi: 'राजस्थान सेवा नियम (RSR) नियम 56 — अधिवार्षिकी सेवानिवृत्ति तिथि' },
    overviewEn: [
      'Under Rajasthan Service Rules (RSR), a state government employee retires on superannuation on the afternoon of the last day of the month in which they attain the age of 60 years—with one crucial exception that trips up manual calculations: if an employee’s Date of Birth is the 1st of a month, they retire on the last day of the PRECEDING month!',
      'The ShalaSahayak Age & Retirement Calculator implements the exact RSR 1st-of-month rule alongside exact calendar-day subtraction (Years, Months, Days) for both service retirement verification and Class 1 / Balvatika student admission cutoff age verification, with instant printable PDF slips.',
    ],
    overviewHi: [
      'राजस्थान सेवा नियम (RSR) के अनुसार राज्य कर्मचारी 60 वर्ष की आयु पूर्ण करने वाले माह के अंतिम दिन अपराह्न में सेवानिवृत्त होता है—परंतु एक महत्वपूर्ण नियम यह है कि यदि किसी कार्मिक की जन्मतिथि किसी माह की 1 तारीख है, तो उसकी सेवानिवृत्ति पूर्ववर्ती माह के अंतिम दिवस को होती है!',
      'शाला सहायक आयु एवं सेवानिवृत्ति कैलकुलेटर इस विशेष RSR नियम सहित विद्यालय प्रवेश आयु व शेष सेवा अवधि (वर्ष, माह, दिन) की सटीक गणना कर प्रिंट-योग्य सत्यापन पर्ची PDF प्रदान करता है।',
    ],
    prereqEn: [
      'Verified Date of Birth (from Service Book / 10th Board Marksheet / Student Birth Certificate).',
      'Reference / Cutoff Date (today’s date, 31 March, or recruitment notification cutoff date).',
    ],
    prereqHi: [
      'सत्यापित जन्मतिथि (सेवा पुस्तिका / 10वीं अंकतालिका / जन्म प्रमाण-पत्र के अनुसार)।',
      'संदर्भ या कट-ऑफ तिथि (वर्तमान तिथि, 31 मार्च या विज्ञप्ति तिथि)।',
    ],
    steps: [
      {
        heading: { en: 'Step 1: Enter Date of Birth (DOB)', hi: 'चरण 1: जन्मतिथि दर्ज करें' },
        body: {
          en: 'Select the exact Date of Birth using the date picker.',
          hi: 'कैलेंडर से सटीक जन्मतिथि का चयन करें।',
        },
      },
      {
        heading: { en: 'Step 2: Choose Reference / Cutoff Date', hi: 'चरण 2: संदर्भ / कट-ऑफ तिथि चुनें' },
        body: {
          en: 'Keep today’s date or change it to a specific admission or recruitment cutoff date.',
          hi: 'वर्तमान तिथि रखें अथवा प्रवेश या भर्ती की निर्धारित कट-ऑफ तिथि चुनें।',
        },
      },
      {
        heading: { en: 'Step 3: Review Exact Age, RSR Retirement Date & Remaining Service', hi: 'चरण 3: सटीक आयु, सेवानिवृत्ति तिथि व शेष सेवा देखें' },
        body: {
          en: 'Inspect Exact Age (Years, Months, Days), Official 60-Year Retirement Date, and Remaining Service Period—then export the Verification Slip PDF.',
          hi: 'सटीक आयु, 60 वर्षीय सेवानिवृत्ति तिथि और शेष सेवा अवधि जांचकर सत्यापन पर्ची PDF डाउनलोड करें।',
        },
      },
    ],
    rulesEn: [
      'RSR 1st-of-Month Rule: Born on 01 July 1966 → Retires on 30 June 2026 (last day of preceding month).',
      'RSR General Rule: Born on 02 July 1966 to 31 July 1966 → Retires on 31 July 2026 (last day of same month).',
    ],
    rulesHi: [
      'RSR 1 तारीख नियम: जन्मतिथि 01 जुलाई 1966 होने पर सेवानिवृत्ति 30 जून 2026 को होगी।',
      'सामान्य नियम: 02 जुलाई से 31 जुलाई के मध्य जन्म होने पर सेवानिवृत्ति 31 जुलाई को होगी।',
    ],
    faqs: [
      {
        question: { en: 'Why does an employee born on the 1st of a month retire at the end of the previous month?', hi: 'माह की 1 तारीख को जन्मे कार्मिक की सेवानिवृत्ति पिछले माह के अंत में क्यों होती है?' },
        answer: {
          en: 'Under Rajasthan Service Rules (RSR) and Fundamental Rules, a person born on the 1st completes their 60th year on the last day of the preceding month, hence superannuation occurs on that preceding month-end.',
          hi: 'राजस्थान सेवा नियम (RSR) के अनुसार माह की 1 तारीख को जन्मा कार्मिक पूर्व माह के अंतिम दिन अपने 60 वर्ष पूर्ण कर लेता है, अतः सेवानिवृत्ति पूर्व माह की अंतिम तिथि को होती है।',
        },
      },
      {
        question: { en: 'Can I use this tool to check Balvatika / Class 1 student admission age?', hi: 'क्या इस टूल से बालवाटिका या कक्षा 1 प्रवेश की आयु जांच सकते हैं?' },
        answer: {
          en: 'Yes! Enter the student’s Date of Birth and set the reference date to the session admission cutoff date to verify exact Years, Months, and Days.',
          hi: 'हाँ! छात्र की जन्मतिथि और सत्र की प्रवेश कट-ऑफ तिथि दर्ज करके सटीक आयु (वर्ष, माह, दिन) जांच सकते हैं।',
        },
      },
    ],
    related: [
      { label: { en: '7th Pay Salary Calculator', hi: '7वां वेतन कैलकुलेटर' }, href: getCalculatorHref('salary'), tag: { en: 'Calc', hi: 'कैलकुलेटर' } },
      { label: { en: '8th Pay Comparison Calculator', hi: '8वां वेतन कैलकुलेटर' }, href: getWorkspaceHref('eighth-cpc'), tag: { en: '8th CPC', hi: '8वां वेतन' } },
      { label: { en: 'SD Admission Auto Filler', hi: 'प्रवेश ऑटो फ़िलर' }, href: getWorkspaceHref('sd-admission'), tag: { en: 'SD Tools', hi: 'शालादर्पण' } },
      { label: { en: 'Teacher Desk Hub', hi: 'शिक्षक डेस्क' }, href: getSubdomainHref('teacher'), tag: { en: 'Desk', hi: 'डेस्क' } },
    ],
  },
  'exam-grade': {
    title: {
      en: 'School Exam Percentage, RBSE Division & CCE Grade Calculator',
      hi: 'विद्यालय परीक्षा प्रतिशत, बोर्ड श्रेणी एवं सीसीई ग्रेड कैलकुलेटर',
    },
    seoDesc: {
      en: 'Convert student marks into exact percentage, RBSE First/Second/Third Division, and Rajasthan school CCE Grade (A+, A, B, C, D) instantly with PDF slip export.',
      hi: 'विद्यार्थियों के प्राप्तांक से सटीक प्रतिशत, माध्यमिक शिक्षा बोर्ड श्रेणी (प्रथम/द्वितीय/तृतीय) और राजस्थान सीसीई ग्रेड (A+ से D) तुरंत निकालें व PDF डाउनलोड करें।',
    },
    schemaType: 'WebApplication',
    departmentRef: { en: 'RBSE Division & Rajasthan School CCE Grading Bands', hi: 'माध्यमिक शिक्षा बोर्ड श्रेणी एवं राजस्थान सीसीई ग्रेडिंग मानक' },
    overviewEn: [
      'During Half-Yearly, Annual, and Board result compilation, class teachers verify hundreds of green-sheet totals to assign accurate percentages, RBSE divisions, and CCE grades (A+ through D) before locking marks on ShalaDarpan. One borderline percentage error (such as 59.83% vs 60.00% or 75.8% vs 76%) can change a student’s reported grade.',
      'This lightweight calculator gives instant two-decimal percentages, exact CCE grade bands, and official division labels with quick presets (100, 200, 500, 600 marks) and printable PDF verification slips.',
    ],
    overviewHi: [
      'अर्द्धवार्षिक, वार्षिक एवं बोर्ड परीक्षा परिणाम संकलन के दौरान कक्षाध्यापकों को सैकड़ों छात्रों के कुल अंकों से सटीक प्रतिशत, श्रेणी और सीसीई ग्रेड (A+ से D) की पुष्टि करनी होती है।',
      'यह त्वरित कैलकुलेटर 100, 200, 500 व 600 पूर्णांक प्रीसेट के साथ दो दशमलव स्थान तक सटीक प्रतिशत, सीसीई ग्रेड और बोर्ड श्रेणी तुरंत दिखाता है तथा PDF सत्यापन पर्ची प्रदान करता है।',
    ],
    prereqEn: ['Maximum Marks (Total Full Marks) and Student Obtained Marks.'],
    prereqHi: ['पूर्णांक (Maximum Marks) एवं विद्यार्थी के प्राप्तांक (Obtained Marks)।'],
    steps: [
      {
        heading: { en: 'Step 1: Select or Enter Maximum Marks', hi: 'चरण 1: पूर्णांक चुनें या दर्ज करें' },
        body: {
          en: 'Use quick preset buttons (100, 200, 500, 600) or type any custom maximum marks value.',
          hi: 'त्वरित बटन (100, 200, 500, 600) चुनें अथवा कोई भी कस्टम पूर्णांक भरें।',
        },
      },
      {
        heading: { en: 'Step 2: Enter Obtained Marks', hi: 'चरण 2: प्राप्तांक भरें' },
        body: {
          en: 'Enter the student’s total obtained marks to immediately see Percentage, CCE Grade, and RBSE Division.',
          hi: 'प्राप्तांक दर्ज करते ही प्रतिशत, सीसीई ग्रेड और बोर्ड श्रेणी तुरंत प्रदर्शित हो जाएगी।',
        },
      },
      {
        heading: { en: 'Step 3: Copy Result Summary or Export PDF', hi: 'चरण 3: परिणाम कॉपी करें या PDF निकालें' },
        body: {
          en: 'Copy the formatted summary line or export a clean verification slip PDF.',
          hi: 'सारांश कॉपी करें अथवा सत्यापन पर्ची PDF डाउनलोड करें।',
        },
      },
    ],
    rulesEn: [
      'CCE Grade Reference: A+ (91%+), A (76–90%), B (61–75%), C (41–60%), D (40% or below).',
      'RBSE Division Reference: First Division ≥ 60%, Second Division 48%–59.99%, Third Division 36%–47.99%.',
    ],
    rulesHi: [
      'सीसीई ग्रेड मानक: A+ (91%+), A (76–90%), B (61–75%), C (41–60%), D (40% या कम)।',
      'बोर्ड श्रेणी: प्रथम श्रेणी ≥ 60%, द्वितीय श्रेणी 48%–59.99%, तृतीय श्रेणी 36%–47.99%।',
    ],
    faqs: [
      {
        question: { en: 'What percentage is required for First Division in RBSE Rajasthan?', hi: 'राजस्थान बोर्ड में प्रथम श्रेणी हेतु न्यूनतम कितना प्रतिशत आवश्यक है?' },
        answer: {
          en: '60% and above qualifies for First Division, 48% to 59.99% is Second Division, and 36% to 47.99% is Third Division.',
          hi: '60% या अधिक अंक प्रथम श्रेणी, 48% से 59.99% द्वितीय श्रेणी तथा 36% से 47.99% तृतीय श्रेणी मानी जाती है।',
        },
      },
      {
        question: { en: 'How do I prepare batch marks for ShalaDarpan upload?', hi: 'शाला दर्पण पर कक्षा के सभी छात्रों के अंक बैच में कैसे तैयार करें?' },
        answer: {
          en: 'Open the ShalaDarpan Marks Auto Update tool linked below to stage an entire class from your Local Data Hub.',
          hi: 'नीचे दिए गए शाला दर्पण अंक ऑटो अपडेट टूल से पूरी कक्षा के अंक एक साथ तैयार कर सकते हैं।',
        },
      },
    ],
    related: [
      { label: { en: 'SD Marks Auto Update', hi: 'शालादर्पण अंक अपडेट' }, href: getWorkspaceHref('sd-marks'), tag: { en: 'SD Tools', hi: 'शालादर्पण' } },
      { label: { en: 'Board Exam Seating Plan', hi: 'बोर्ड बैठक व्यवस्था' }, href: getWorkspaceHref('exam-board-seating'), tag: { en: 'Exam', hi: 'परीक्षा' } },
      { label: { en: 'Exam Marks Entry Guide', hi: 'अंक प्रविष्टि गाइड' }, href: '/guide/shaladarpan-exam-marks-and-sessional-entry', tag: { en: 'Guide', hi: 'गाइड' } },
      { label: { en: 'Exam Desk Hub', hi: 'परीक्षा डेस्क' }, href: getSubdomainHref('exam'), tag: { en: 'Desk', hi: 'डेस्क' } },
    ],
  },
};

function buildSubdomainContent(id: SubdomainId): PageRichContent {
  const desk = getSubdomainById(id);
  const isMain = id === 'main';

  if (isMain) {
    return buildContentFromSpec({
      title: {
        en: 'ShalaSahayak — Rajasthan School Portals, PDF Tools & Office Hub',
        hi: 'शाला सहायक — राजस्थान विद्यालय पोर्टल, PDF टूल्स व कार्यालय केंद्र',
      },
      seoDesc: {
        en: 'Free bilingual Rajasthan Education Department hub for teachers, Principals & PEEOs: Timetable, Increment, Fixation Arrear, 8th CPC, Exam Seating, Shivira PDF & Local Data Parser.',
        hi: 'राजस्थान के शिक्षकों, प्रधानाचार्यों व पीईईओ हेतु निःशुल्क पोर्टल केंद्र: समय-सारणी, वेतन वृद्धि, एरियर, 8वां वेतन, परीक्षा बैठक, शिविरा PDF व लोकल डेटाबेस पार्सर।',
      },
      schemaType: 'WebApplication',
      departmentRef: { en: 'Rajasthan School Education Utility Ecosystem', hi: 'राजस्थान स्कूल शिक्षा उपयोगिता मंच' },
      overviewEn: [
        'ShalaSahayak (shalasahayak.in) is built as a calm, distraction-free, mobile-first digital office desk for Rajasthan Government school teachers, Principals, PEEOs, Exam In-charges, and Scheme In-charges. Every single module—from PEEO Annual Increment Orders and Rajasthan-rule Time Tables to 8th Pay Commission projections, Fixation Due/Drawn Arrear Sheets, RBSE Exam Seating Plans, and Full-Year Shivira Holidays—opens on its own dedicated, bookmarkable URL with instant PDF and bilingual Hindi Print export.',
        'At the heart of ShalaSahayak sits our privacy-first Local Data Hub & Parser. Import your school’s Employee and Student Excel or CSV spreadsheets once on your device, and every tool automatically pulls matching fields while keeping any missing column strictly blank. Your school’s confidential records never leave your browser.',
      ],
      overviewHi: [
        'शाला सहायक (shalasahayak.in) राजस्थान के राजकीय विद्यालयों के शिक्षकों, संस्थाप्रधानों, पीईईओ और कार्य प्रभारियों के लिए निर्मित एक शांत, तेज़ और मोबाइल-फ़्रेंडली डिजिटल कार्यालय केंद्र है। प्रत्येक टूल—समय-सारणी, वार्षिक वेतन वृद्धि आदेश, वेतन एरियर, 8वां वेतन कैलकुलेटर, परीक्षा बैठक व्यवस्था व शिविरा अवकाश—अपने स्वयं के समर्पित पृष्ठ पर खुलता है और PDF व हिंदी प्रिंट निर्यात प्रदान करता है।',
        'इसके केंद्र में गोपनीयता-आधारित लोकल डेटाबेस हब एवं पार्सर है। एक बार अपनी विद्यालय की कार्मिक व विद्यार्थी एक्सेल/CSV फाइल इम्पोर्ट करें और सभी मॉड्यूल में स्वतः विवरण भरें—जबकि अनुपस्थित फ़ील्ड पूर्णतः रिक्त रहते हैं। आपका कोई भी डेटा बाहरी सर्वर पर अपलोड नहीं होता।',
      ],
      prereqEn: [
        'Works directly in any Android Chrome, Edge, Firefox, or Desktop browser—no software install or sign-up needed.',
        'Optional: Export your ShalaDarpan Staff (Format-3A) & Student (Format-9) Excel/CSV once to unlock one-click autofill across all 10 modules.',
      ],
      prereqHi: [
        'किसी भी एंड्रॉइड मोबाइल या कंप्यूटर ब्राउज़र में बिना लॉगिन व बिना ऐप इंस्टॉल किए सीधे चलता है।',
        'वैकल्पिक: सभी 10 मॉड्यूल में 1-क्लिक ऑटो-फ़िल हेतु अपनी शाला दर्पण एक्सेल/CSV फाइल लोकल डेटाबेस में एक बार इम्पोर्ट करें।',
      ],
      steps: [
        {
          heading: { en: 'Step 1: Choose English or Hindi (EN / HI) & Light/Dark Mode', hi: 'चरण 1: भाषा (EN / HI) व लाइट/डार्क मोड चुनें' },
          body: {
            en: 'Use the top navigation bar toggle to switch the entire portal—labels, calculators, forms, guides, and PDF printouts—between crisp English and Noto Sans Devanagari Hindi.',
            hi: 'शीर्ष बार में दिए गए बटन से संपूर्ण वेबसाइट, कैलकुलेटर, आदेश और प्रिंट को अंग्रेज़ी या हिंदी में बदलें।',
          },
        },
        {
          heading: { en: 'Step 2: Import School Excel/CSV Once in the Local Data Hub (DB)', hi: 'चरण 2: लोकल डेटाबेस (DB) में एक बार एक्सेल/CSV इम्पोर्ट करें' },
          body: {
            en: 'Click the golden DB button in the header to load your Staff and Student spreadsheets locally. All records persist inside your browser localStorage so you never retype employee IDs or student SR numbers.',
            hi: 'शीर्ष बार के DB बटन से अपनी कार्मिक व विद्यार्थी शीट लोकल रूप से इम्पोर्ट करें। इससे सभी टूल में बार-बार डेटा टाइप करने की आवश्यकता समाप्त हो जाती है।',
          },
        },
        {
          heading: { en: 'Step 3: Open Any Dedicated Module or Calculator Page', hi: 'चरण 3: किसी भी मॉड्यूल या कैलकुलेटर का पूर्ण पृष्ठ खोलें' },
          body: {
            en: 'Tap any icon tile—PEEO Increment, School Timetable, 8th Pay Calculator, Fixation Arrear, Exam Seating, Shivira Holidays, SD Automation, Useful Tools, or Incharge Desk—to open its dedicated full workspace.',
            hi: 'किसी भी आइकॉन पर क्लिक करें—पीईईओ, शिक्षक, परीक्षा, शिविरा, शाला दर्पण टूल्स, उपयोगी टूल्स या कार्य प्रभारी—प्रत्येक सुविधा अपने स्वतंत्र पृष्ठ पर खुलती है।',
          },
        },
        {
          heading: { en: 'Step 4: Export Clean Official PDFs, Hindi Prints & CSV Sheets', hi: 'चरण 4: आधिकारिक PDF, हिंदी प्रिंट व CSV डाउनलोड करें' },
          body: {
            en: 'Every single tool on ShalaSahayak includes built-in PDF download and Devanagari Print export formatted cleanly for A4 school registers and PEEO office files.',
            hi: 'प्रत्येक टूल में विद्यालय पंजिकाओं व पीईईओ फ़ाइलों के अनुरूप A4 PDF डाउनलोड तथा हिंदी प्रिंट सुविधा अंतर्निहित है।',
          },
        },
      ],
      rulesEn: [
        'Independent Platform: ShalaSahayak is an independent educational utility hub and is not affiliated with the Government of Rajasthan or NIC.',
        'Zero Password Policy: Never enter ShalaDarpan, SSO, or IFMS 3.0 passwords on any third-party site—use our quick links to reach official *.rajasthan.gov.in portals safely.',
      ],
      rulesHi: [
        'स्वतंत्र मंच: शाला सहायक एक स्वतंत्र शैक्षणिक उपयोगिता केंद्र है और राजस्थान सरकार या एनआईसी से संबद्ध नहीं है।',
        'सुरक्षा नियम: कभी भी किसी तृतीय-पक्ष वेबसाइट पर शाला दर्पण, एसएसओ या IFMS 3.0 का पासवर्ड दर्ज न करें।',
      ],
      faqs: [
        {
          question: { en: 'Is ShalaSahayak completely free for Rajasthan teachers and PEEO offices?', hi: 'क्या शाला सहायक राजस्थान के शिक्षकों व पीईईओ कार्यालयों के लिए पूर्णतः निःशुल्क है?' },
          answer: {
            en: 'Yes. All 10 modules, calculators, order makers, Local Data Parser, and PDF exports are 100% free to use without account registration.',
            hi: 'हाँ। सभी 10 मॉड्यूल, कैलकुलेटर, आदेश मेकर, लोकल डेटा पार्सर और PDF निर्यात बिना किसी पंजीकरण के पूर्णतः निःशुल्क हैं।',
          },
        },
        {
          question: { en: 'Does every tool open on its own direct shareable link?', hi: 'क्या प्रत्येक टूल का अपना अलग सीधे साझा करने योग्य लिंक है?' },
          answer: {
            en: 'Yes! Every desk, calculator, workspace, circular, and guide has its own clean dedicated URL so you can bookmark or share any exact tool in teacher WhatsApp groups.',
            hi: 'हाँ! प्रत्येक डेस्क, कैलकुलेटर, टूल, परिपत्र और गाइड का अपना अलग स्थायी लिंक है जिसे आप बुकमार्क या व्हाट्सएप पर सीधे साझा कर सकते हैं।',
          },
        },
        {
          question: { en: 'Is student and employee data safe when using the Local Data Hub?', hi: 'लोकल डेटाबेस हब में विद्यार्थी व कार्मिक डेटा कितना सुरक्षित है?' },
          answer: {
            en: 'Completely safe—Excel and CSV files are parsed inside your own browser memory and stored only in your device localStorage. Nothing is uploaded to any external server.',
            hi: 'पूर्णतः सुरक्षित—एक्सेल व CSV फाइलें केवल आपके ब्राउज़र में ही प्रोसेस होकर आपके डिवाइस में सहेजी जाती हैं, किसी बाहरी सर्वर पर नहीं जातीं।',
          },
        },
        {
          question: { en: 'Does ShalaSahayak support Hindi printing for official school orders?', hi: 'क्या शाला सहायक आधिकारिक विद्यालय आदेशों का हिंदी प्रिंट सपोर्ट करता है?' },
          answer: {
            en: 'Yes. Switch the top-bar language button to HI and click the Print button inside any tool for sharp Noto Sans Devanagari printouts and Save-as-PDF output.',
            hi: 'हाँ। शीर्ष बार से हिंदी (HI) चुनकर किसी भी टूल के प्रिंट बटन से स्पष्ट देवनागरी आदेश प्रिंट व PDF प्राप्त कर सकते हैं।',
          },
        },
        {
          question: { en: 'How can I request a new Rajasthan school utility or report a rate update?', hi: 'मैं नया टूल कैसे सुझा सकता हूँ या दर अद्यतन की सूचना कैसे दे सकता हूँ?' },
          answer: {
            en: 'Leave a message in the Suggestions & Comments section right below on any page, or visit our Contact Us page in the footer.',
            hi: 'किसी भी पृष्ठ के नीचे दिए गए सुझाव व टिप्पणी अनुभाग में अपना संदेश लिखें या फ़ुटर में संपर्क पृष्ठ देखें।',
          },
        },
      ],
      related: [
        { label: { en: 'Local Data Hub & Parser', hi: 'लोकल डेटाबेस हब' }, href: getWorkspaceHref('data-hub'), tag: { en: 'Start Here', hi: 'यहाँ से शुरू' } },
        { label: { en: '8th Pay Commission Calculator', hi: '8वां वेतन कैलकुलेटर' }, href: getWorkspaceHref('eighth-cpc'), tag: { en: 'Popular', hi: 'लोकप्रिय' } },
        { label: { en: 'School Time Table Maker', hi: 'समय-सारणी मेकर' }, href: getWorkspaceHref('timetable'), tag: { en: 'PEEO', hi: 'पीईईओ' } },
        { label: { en: 'Annual Holidays + Sundays PDF', hi: 'वार्षिक अवकाश PDF' }, href: getWorkspaceHref('shivira-holidays'), tag: { en: 'Shivira', hi: 'शिविरा' } },
      ],
    });
  }

  // Dedicated rich content for each of the Subdomain Desks (skip deprecated blogs-hub target)
  const workflowLinks: RelatedPageLink[] =
    id === 'blogs'
      ? BLOG_POSTS.slice(0, 4).map((post) => ({
          label: { en: post.titleEn, hi: post.titleHi },
          href: getBlogHref(post.slug),
          tag: { en: 'Blog', hi: 'ब्लॉग' },
        }))
      : desk.workflows
          .filter((w) => w.actionType !== 'external' && w.targetId !== 'blogs-hub')
          .slice(0, 4)
          .map((w) => ({
            label: w.title,
            href:
              w.actionType === 'workspace'
                ? getWorkspaceHref(w.targetId as WorkspaceToolId)
                : w.actionType === 'calculator'
                  ? getCalculatorHref(w.targetId as CalculatorId)
                  : getGuideHref(GUIDES.find((g) => g.id === w.targetId)?.slug ?? w.targetId),
            tag: desk.navLabel,
          }));

  if (id === 'blogs') {
    return buildContentFromSpec({
      title: {
        en: 'Rajasthan Education Blogs & Rule-Cited Guides',
        hi: 'राजस्थान शिक्षा ब्लॉग एवं विभागीय नियम गाइड',
      },
      seoDesc: {
        en: 'Rule-cited Rajasthan teacher & DDO blogs on DA 60%–63% arrears, IFMS 3.0 GA-55, Form 10E, 8th CPC, RTE 2026-27, OPS Pension, MACP, Shivira & MDM.',
        hi: 'राजस्थान शिक्षकों व DDO हेतु DA 60%–63% एरियर, IFMS 3.0 GA-55, फॉर्म 10E, 8वां वेतनमान, RTE 2026-27, OPS पेंशन, MACP व शिविरा पर प्रामाणिक ब्लॉग।',
      },
      schemaType: 'CollectionPage',
      departmentRef: { en: 'ShalaSahayak Editorial Desk — Rajasthan Education Guides', hi: 'शाला सहायक संपादकीय डेस्क — राजस्थान शिक्षा गाइड' },
      overviewEn: [
        'Explore ShalaSahayak’s curated editorial hub of official-rule-cited guides for Rajasthan Government teachers, Principals, PEEOs, and DDOs—filtered across Salary & Arrears, IFMS 3.0 & Tax, ShalaDarpan & UDISE+, PEEO Orders, Shivira & Exams, and MDM & RSR Rules.',
        'Every article includes worked Rajasthan Pay Matrix tables, Finance Department / DSE Bikaner citations, FAQs, and direct launch links to our browser-local interactive calculators and PDF makers.',
      ],
      overviewHi: [
        'राजस्थान राजकीय विद्यालयों के शिक्षकों, प्रधानाचार्यों, PEEO एवं DDO हेतु वित्त विभाग व शिक्षा निदेशालय नियमों पर आधारित प्रामाणिक ब्लॉग व टूल मार्गदर्शिकाएँ पढ़ें।',
      ],
      prereqEn: ['Browse by category tab or instant keyword search above.'],
      prereqHi: ['ऊपर श्रेणी टैब या त्वरित खोज बॉक्स से अपना विषय चुनें।'],
      steps: BLOG_POSTS.slice(0, 5).map((p) => ({
        heading: { en: p.titleEn, hi: p.titleHi },
        body: { en: p.metaDescriptionEn, hi: p.metaDescriptionHi },
      })),
      rulesEn: [
        'All articles are reviewed by the ShalaSahayak Editorial Desk against Rajasthan Finance Dept, DSE Bikaner, and CBDT notifications.',
        'Every guide pairs directly with free client-side calculators with instant A4 PDF export.',
      ],
      rulesHi: [
        'सभी लेख राजस्थान वित्त विभाग, शिक्षा निदेशालय बीकानेर व आयकर नियमों के अनुसार सत्यापित हैं।',
      ],
      faqs: [
        {
          question: { en: 'Are ShalaSahayak blog guides updated for FY 2026–27 & 63% DA?', hi: 'क्या शाला सहायक के ब्लॉग FY 2026–27 और 63% DA के अनुसार अपडेट हैं?' },
          answer: {
            en: 'Yes. Every guide on /blogs covers 2026–27 Rajasthan rules including 60%→63% DA arrears, FY 2026–27 Old vs New Tax Regime, 28-year OPS Pension, ₹25L DCRG, and Shivira Panchang 2026–27.',
            hi: 'हाँ, /blogs के सभी लेख 60%→63% DA एरियर, FY 2026–27 आयकर स्लैब, 28-वर्षीय OPS पेंशन, ₹25L DCRG व शिविरा 2026–27 के अनुसार अद्यतन हैं।',
          },
        },
      ],
      related: workflowLinks,
    });
  }

  return buildContentFromSpec({
    title: desk.title,
    seoDesc: {
      en: `${desk.title.en} (${desk.host}): ${desk.tagline.en}. Free Rajasthan Education tools with Local DB autofill and instant PDF export.`,
      hi: `${desk.title.hi} (${desk.host}): ${desk.tagline.hi}। लोकल डेटाबेस ऑटो-फ़िल व तुरंत PDF निर्यात सहित निःशुल्क राजस्थान शिक्षा टूल्स।`,
    },
    schemaType: 'CollectionPage',
    departmentRef: { en: `${desk.title.en} — Rajasthan School Workflow Hub`, hi: `${desk.title.hi} — राजस्थान विद्यालय कार्य केंद्र` },
    overviewEn: [
      `${desk.title.en} (${desk.host}) organizes dedicated workflows for ${desk.audience.en} — covering ${desk.tagline.en.toLowerCase()}.`,
      `${desk.summary.en} Core topics covered on this desk include ${desk.keywords.slice(0, 6).join(', ')}.`,
    ],
    overviewHi: [
      `${desk.title.hi} (${desk.host}) विशेष रूप से ${desk.audience.hi} के लिए ${desk.tagline.hi} संबंधी सभी कार्य एक स्थान पर प्रदान करता है।`,
      `${desk.summary.hi}`,
    ],
    prereqEn: [
      `Optional school profile or CSV/Excel roster prepared for ${desk.navLabel.en} tasks.`,
      `Active circulars or session records relevant to ${desk.tagline.en}.`,
    ],
    prereqHi: [
      `${desk.navLabel.hi} कार्यों हेतु विद्यालय प्रोफ़ाइल व वैकल्पिक CSV/Excel सूची।`,
      `${desk.tagline.hi} से संबंधित वर्तमान सत्र के विभागीय परिपत्र।`,
    ],
    steps: [
      {
        heading: { en: `Open Any ${desk.navLabel.en} Module`, hi: `${desk.navLabel.hi} का कोई भी मॉड्यूल खोलें` },
        body: {
          en: `Pick a dedicated workflow tile from ${desk.title.en} to launch its standalone page tailored for ${desk.audience.en}.`,
          hi: `${desk.title.hi} की किसी भी टाइल पर क्लिक कर ${desk.audience.hi} हेतु समर्पित पृष्ठ खोलें।`,
        },
      },
      {
        heading: { en: `Prepare ${desk.navLabel.en} Data Once`, hi: `${desk.navLabel.hi} डेटा एक बार तैयार करें` },
        body: {
          en: `Reuse your saved school roster across ${desk.navLabel.en} forms and registers while keeping blank fields clean for manual review.`,
          hi: `${desk.navLabel.hi} प्रपत्रों व पंजिकाओं में सहेजे गए विद्यालय डेटा का पुनः उपयोग करें।`,
        },
      },
      {
        heading: { en: `Export ${desk.navLabel.en} Records to PDF`, hi: `${desk.navLabel.hi} रिकॉर्ड PDF में निकालें` },
        body: {
          en: `Save bilingual printable copies formatted for ${desk.navLabel.en} files, inspection folders, and office submission.`,
          hi: `${desk.navLabel.hi} पंजिका व निरीक्षण फ़ाइलों हेतु स्पष्ट हिंदी/अंग्रेज़ी PDF सहेजें।`,
        },
      },
    ],
    rulesEn: [
      `${desk.navLabel.en} modules run completely inside your browser for privacy.`,
      `Confirm active ${desk.navLabel.en} dates, slabs, and circulars on official Rajasthan Education portals before final filing.`,
    ],
    rulesHi: [
      `${desk.navLabel.hi} के सभी मॉड्यूल गोपनीयता हेतु ब्राउज़र के भीतर ही चलते हैं।`,
      `अंतिम सबमिशन से पूर्व ${desk.navLabel.hi} से जुड़े नवीनतम राजकीय आदेश सत्यापित करें।`,
    ],
    faqs: [
      {
        question: { en: `Which Rajasthan staff use the ${desk.navLabel.en} Desk?`, hi: `${desk.navLabel.hi} डेस्क किन कर्मचारियों के लिए है?` },
        answer: {
          en: `${desk.title.en} serves ${desk.audience.en} handling ${desk.tagline.en.toLowerCase()}.`,
          hi: `${desk.title.hi} मुख्य रूप से ${desk.audience.hi} के लिए ${desk.tagline.hi} में सहायक है।`,
        },
      },
      {
        question: { en: `What workflows are grouped under ${desk.navLabel.en}?`, hi: `${desk.navLabel.hi} डेस्क में कौन-कौन से कार्य शामिल हैं?` },
        answer: {
          en: `${desk.summary.en}`,
          hi: `${desk.summary.hi}`,
        },
      },
      {
        question: { en: `Can I save individual ${desk.navLabel.en} pages?`, hi: `क्या ${desk.navLabel.hi} के व्यक्तिगत पृष्ठ सहेजे जा सकते हैं?` },
        answer: {
          en: `Each ${desk.navLabel.en} utility has its own permanent route for direct bookmarking and sharing.`,
          hi: `हाँ, ${desk.navLabel.hi} का हर टूल अपने स्थायी लिंक पर खुलता है।`,
        },
      },
    ],
    related:
      workflowLinks.length >= 2
        ? workflowLinks
        : [
            { label: { en: 'Local Data Hub & Parser', hi: 'लोकल डेटाबेस हब' }, href: getWorkspaceHref('data-hub'), tag: { en: 'Data', hi: 'डेटा' } },
            { label: { en: 'PEEO / Principal Desk', hi: 'पीईईओ डेस्क' }, href: getSubdomainHref('peeo'), tag: { en: 'Desk', hi: 'डेस्क' } },
            { label: { en: 'Teacher Desk', hi: 'शिक्षक डेस्क' }, href: getSubdomainHref('teacher'), tag: { en: 'Desk', hi: 'डेस्क' } },
            { label: { en: 'Main Hub Home', hi: 'मुख्य केंद्र' }, href: '/', tag: { en: 'Hub', hi: 'मुख्य' } },
          ],
  });
}

function buildCircularContent(id: string): PageRichContent {
  const circ = CIRCULARS.find((c) => c.id === id) ?? CIRCULARS[0];
  const desk = getSubdomainById(circ.subdomainId);
  return buildContentFromSpec({
    title: circ.title,
    seoDesc: {
      en: `${circ.summary.en} Order No: ${circ.orderNo}. Read full key points, checklist & export PDF on ShalaSahayak.`,
      hi: `${circ.summary.hi} आदेश क्रमांक: ${circ.orderNo}। मुख्य बिंदु, चेकलिस्ट और PDF डाउनलोड शाला सहायक पर।`,
    },
    schemaType: 'Article',
    departmentRef: circ.department,
    overviewEn: [
      `This Rajasthan Education Department circular brief (${circ.orderNo}, dated ${circ.dateISO}) summarizes actionable instructions issued by ${circ.department.en}. ${circ.summary.en}`,
      'School Heads, PEEOs, and concerned in-charges should review the action points below, complete required portal entries within the prescribed timeline, and retain signed hard copies in the relevant school register.',
    ],
    overviewHi: [
      `यह विभागीय परिपत्र सारांश (आदेश क्रमांक: ${circ.orderNo}, दिनांक: ${circ.dateISO}) ${circ.department.hi} द्वारा जारी प्रमुख निर्देशों को सरल रूप में प्रस्तुत करता है। ${circ.summary.hi}`,
      'संस्थाप्रधानों, पीईईओ व संबंधित प्रभारियों को नीचे दिए गए कार्यवाही बिंदुओं के अनुसार निर्धारित समयावधि में पोर्टल प्रविष्टि पूर्ण कर हस्ताक्षरित प्रति सुरक्षित रखनी चाहिए।',
    ],
    prereqEn: [
      `Original departmental order reference (${circ.orderNo}) and school login access on ${circ.officialPortalName?.en ?? 'the official portal'}.`,
    ],
    prereqHi: [
      `मूल विभागीय आदेश संदर्भ (${circ.orderNo}) तथा ${circ.officialPortalName?.hi ?? 'आधिकारिक पोर्टल'} पर विद्यालय लॉगिन।`,
    ],
    steps: circ.keyPoints.en.map((pt, idx) => ({
      heading: {
        en: `Action Point ${idx + 1}`,
        hi: `मुख्य कार्यवाही बिंदु ${idx + 1}`,
      },
      body: {
        en: pt,
        hi: circ.keyPoints.hi[idx] ?? pt,
      },
    })),
    rulesEn: [
      'This summary is prepared for quick administrative reference—always verify final legal/financial text against the official signed department circular.',
    ],
    rulesHi: [
      'यह सारांश त्वरित प्रशासनिक सुविधा हेतु तैयार किया गया है—अंतिम कार्यवाही से पूर्व मूल हस्ताक्षरित विभागीय आदेश अवश्य देखें।',
    ],
    faqs: [
      {
        question: { en: `Which department issued order ${circ.orderNo}?`, hi: `आदेश क्रमांक ${circ.orderNo} किस विभाग द्वारा जारी किया गया है?` },
        answer: {
          en: `This reference circular relates to instructions from ${circ.department.en} under the ${desk.navLabel.en} desk workflow.`,
          hi: `यह परिपत्र ${circ.department.hi} के निर्देशों एवं ${desk.navLabel.hi} कार्यप्रणाली से संबंधित है।`,
        },
      },
      {
        question: { en: 'Can I download this circular summary as a printable PDF?', hi: 'क्या मैं इस परिपत्र सारांश को प्रिंट-योग्य PDF में डाउनलोड कर सकता हूँ?' },
        answer: {
          en: 'Yes. Use the PDF or Print button in the circular header above to save a clean A4 reference sheet for your staff notice board.',
          hi: 'हाँ। ऊपर दिए गए PDF या प्रिंट बटन से स्टाफ़ सूचना पट्ट हेतु स्पष्ट A4 प्रति डाउनलोड की जा सकती है।',
        },
      },
      {
        question: { en: 'Is there a paired calculator or tool for this circular?', hi: 'क्या इस परिपत्र से जुड़ा कोई त्वरित कैलकुलेटर या टूल उपलब्ध है?' },
        answer: {
          en: 'Yes, launch the paired interactive tool directly from the top bar of this circular or the related links below.',
          hi: 'हाँ, इस परिपत्र के ऊपर दिए गए लिंक या नीचे संबंधित टूल्स से सीधे संबंधित कैलकुलेटर खोल सकते हैं।',
        },
      },
    ],
    related: [
      { label: desk.title, href: getSubdomainHref(desk.id), tag: desk.navLabel },
      ...(circ.relatedToolId
        ? [
            {
              label: CALCULATORS.find((c) => c.id === circ.relatedToolId)?.name ?? { en: 'Paired Calculator', hi: 'संबंधित कैलकुलेटर' },
              href: getCalculatorHref(circ.relatedToolId),
              tag: { en: 'Tool', hi: 'टूल' },
            },
          ]
        : []),
      { label: { en: 'Editorial Blogs & Guides', hi: 'संपादकीय ब्लॉग व गाइड' }, href: '/blogs', tag: { en: 'Blogs', hi: 'ब्लॉग' } },
      { label: { en: 'Main Hub Home', hi: 'मुख्य केंद्र' }, href: '/', tag: { en: 'Hub', hi: 'मुख्य' } },
    ],
  });
}

function buildGuideContent(slug: string): PageRichContent {
  const guide = GUIDES.find((g) => g.slug === slug || g.id === slug) ?? GUIDES[0];
  const desk = getSubdomainById(guide.subdomainId);

  const deepOverviewEn = [
    ...(guide.introParagraphs?.en ?? [guide.summary.en]),
    ...(guide.sections?.flatMap((sec) => sec.paragraphs.en.slice(0, 1)) ?? [
      `This practical ${guide.readMinutes}-minute guide is tailored for ${desk.audience.en} in Rajasthan Government schools. Follow the numbered checklist above and the quick FAQs below to complete your portal work cleanly without common lock or objection errors.`,
    ]),
  ];

  const deepOverviewHi = [
    ...(guide.introParagraphs?.hi ?? [guide.summary.hi]),
    ...(guide.sections?.flatMap((sec) => sec.paragraphs.hi.slice(0, 1)) ?? [
      `यह व्यावहारिक ${guide.readMinutes}-मिनट की मार्गदर्शिका राजस्थान के राजकीय विद्यालयों के ${desk.audience.hi} के लिए तैयार की गई है। बिना किसी त्रुटि या कोषागार आपत्ति के कार्य पूर्ण करने हेतु ऊपर दिए गए चरणों व नीचे दिए गए सामान्य प्रश्नों का पालन करें।`,
    ]),
  ];

  const guideFaqs =
    guide.faqs && guide.faqs.length > 0
      ? guide.faqs
      : [
          {
            question: { en: 'How long does it take to complete this workflow?', hi: 'इस प्रक्रिया को पूर्ण करने में सामान्यतः कितना समय लगता है?' },
            answer: {
              en: `Once your prerequisite records are ready, following these ${guide.steps.length} steps takes roughly ${guide.readMinutes}–10 minutes on the official portal.`,
              hi: `आवश्यक अभिलेख तैयार होने पर इन ${guide.steps.length} चरणों के माध्यम से लगभग ${guide.readMinutes}–10 मिनट में कार्य पूर्ण हो जाता है।`,
            },
          },
          {
            question: { en: 'Can I print this step-by-step guide and checklist as PDF?', hi: 'क्या मैं इस चरणबद्ध गाइड व चेकलिस्ट का PDF प्रिंट निकाल सकता हूँ?' },
            answer: {
              en: 'Yes! Click the PDF or Print button in the guide header above to save a neat A4 copy.',
              hi: 'हाँ! ऊपर दिए गए PDF या प्रिंट बटन से स्पष्ट A4 प्रति सहेजें।',
            },
          },
          {
            question: { en: 'What if I still face a technical portal lock issue?', hi: 'यदि आधिकारिक पोर्टल पर तकनीकी लॉक समस्या आए तो क्या करें?' },
            answer: {
              en: 'Contact your concerned PEEO, CBEO MIS In-charge, or the official department helpdesk with your School UDISE/NIC code and screenshot.',
              hi: 'अपने संबंधित पीईईओ, सीबीईओ एमआईएस प्रभारी या आधिकारिक विभागीय हेल्पडेस्क से विद्यालय कोड सहित संपर्क करें।',
            },
          },
        ];

  return buildContentFromSpec({
    title: guide.title,
    seoDesc: {
      en: `${guide.summary.en} Original Rajasthan Education Department handbook with reference tables, FAQs & PDF download on ShalaSahayak.`,
      hi: `${guide.summary.hi} राजस्थान शिक्षा विभाग हेतु संदर्भ तालिका, सामान्य प्रश्न व PDF सहित संपूर्ण गाइड शाला सहायक पर।`,
    },
    schemaType: 'Article',
    departmentRef: guide.statutoryRef ?? desk.title,
    overviewEn: deepOverviewEn,
    overviewHi: deepOverviewHi,
    prereqEn: guide.checklist.en,
    prereqHi: guide.checklist.hi,
    steps: guide.steps.map((s) => ({ heading: s.heading, body: s.detail })),
    rulesEn: [
      ...(guide.statutoryRef ? [`Primary Reference: ${guide.statutoryRef.en}.`] : []),
      'Always retain a signed hard copy of generated verification sheets in the relevant school register.',
      'Never share official portal credentials or OTPs outside authorized *.rajasthan.gov.in websites.',
    ],
    rulesHi: [
      ...(guide.statutoryRef ? [`प्रमुख संदर्भ: ${guide.statutoryRef.hi}।`] : []),
      'जनरेट किए गए सत्यापन प्रपत्रों की हस्ताक्षरित प्रति सदैव विद्यालय पंजिका में सुरक्षित रखें।',
      'कभी भी आधिकारिक पोर्टल का पासवर्ड या OTP किसी अनधिकृत साइट पर साझा न करें।',
    ],
    faqs: guideFaqs,
    related: [
      ...(guide.pairedLinks?.map((l) => ({
        label: l.label,
        href: l.href,
        tag: { en: 'Tool', hi: 'टूल' },
      })) ?? []),
      { label: desk.title, href: getSubdomainHref(desk.id), tag: desk.navLabel },
      ...(guide.relatedToolId
        ? [
            {
              label: CALCULATORS.find((c) => c.id === guide.relatedToolId)?.name ?? { en: 'Paired Calculator', hi: 'संबंधित कैलकुलेटर' },
              href: getCalculatorHref(guide.relatedToolId),
              tag: { en: 'Calc', hi: 'कैलकुलेटर' },
            },
          ]
        : []),
      { label: { en: 'All Editorial Blogs & Guides', hi: 'सभी ब्लॉग एवं गाइड' }, href: '/blogs', tag: { en: 'Blogs', hi: 'ब्लॉग' } },
      { label: { en: 'Main Hub Home', hi: 'मुख्य केंद्र' }, href: '/', tag: { en: 'Hub', hi: 'मुख्य' } },
    ],
  });
}

function buildLegalContent(id: LegalSectionId): PageRichContent {
  const legalSpecs: Record<LegalSectionId, TopicSpec> = {
    about: {
      title: { en: 'About ShalaSahayak & Editorial Policy', hi: 'शाला सहायक के बारे में एवं संपादकीय नीति' },
      seoDesc: {
        en: 'Learn about ShalaSahayak.in, our Rajasthan Education editorial desk, verification standards against Finance Dept & Shivira orders, and zero-upload privacy.',
        hi: 'ShalaSahayak.in, हमारे राजस्थान शिक्षा संपादकीय डेस्क, विभागीय सत्यापन प्रक्रिया और 100% ब्राउज़र-लोकल गोपनीयता मॉडल के बारे में जानें।',
      },
      schemaType: 'WebPage',
      departmentRef: { en: 'ShalaSahayak Editorial Standards & Mission', hi: 'शाला सहायक संपादकीय मानक एवं उद्देश्य' },
      overviewEn: [
        'ShalaSahayak (shalasahayak.in) is an independent bilingual (English and Hindi) educational technology and administrative utility platform built specifically for Rajasthan Government school teachers, Principals, PEEOs, DDOs, Ministerial Staff, and state employees.',
        'Every pay matrix table, DA arrear formula (60% to 63%), HRA rule (9%/18%), RGHS/GPF/SI slab, PM POSHAN cooking cost rate, RBSE examination seating chart, and Shivira Panchang 2026-27 schedule is reviewed by the ShalaSahayak Editorial Desk against published circulars from the Finance Department (Rules Division), Directorate of Secondary Education (Bikaner), RBSE (Ajmer), and Mid-Day Meal Commissionerate.',
      ],
      overviewHi: [
        'शाला सहायक (shalasahayak.in) राजस्थान के राजकीय विद्यालयों के शिक्षकों, प्रधानाचार्यों, पीईईओ, डीडीओ एवं राज्य कर्मचारियों के लिए निर्मित एक स्वतंत्र द्विभाषी (हिंदी व अंग्रेज़ी) शैक्षणिक उपयोगिता मंच है।',
        'सभी पे-मैट्रिक्स, DA एरियर सूत्र, RGHS/GPF/SI स्लैब, पीएम पोषण दरें एवं शिविरा पंचांग 2026-27 का मिलान वित्त विभाग (राजस्थान), शिक्षा निदेशालय (बीकानेर) व आरबीएसई के प्रकाशित परिपत्रों से किया जाता है।',
      ],
      prereqEn: [
        '100% free access for all Rajasthan school staff with no account registration or SSO login required.',
        'Every utility displays its last-reviewed date and links directly to official *.rajasthan.gov.in portals.',
      ],
      prereqHi: [
        'राजस्थान के सभी विद्यालय कार्मिकों के लिए पूर्णतः निःशुल्क, बिना किसी पंजीकरण या SSO लॉगिन के।',
        'प्रत्येक टूल पर अंतिम सत्यापन तिथि एवं आधिकारिक *.rajasthan.gov.in पोर्टल संदर्भ दिया जाता है।',
      ],
      steps: [
        {
          heading: { en: 'Editorial Review & Source Verification Process', hi: 'संपादकीय समीक्षा एवं स्रोत सत्यापन प्रक्रिया' },
          body: {
            en: 'Before publishing or updating any calculator, circular digest, or guide, our editorial team cross-checks order numbers, effective dates, pay matrix cells, and calculation formulas against official Rajasthan Finance Department and Directorate of Secondary Education notifications.',
            hi: 'किसी भी कैलकुलेटर, परिपत्र सारांश या गाइड के प्रकाशन से पूर्व हमारी संपादकीय टीम आदेश क्रमांक, प्रभावी तिथि, पे-मैट्रिक्स सेल और गणना सूत्रों का आधिकारिक विभागीय अधिसूचनाओं से मिलान करती है।',
          },
        },
        {
          heading: { en: 'Corrections & Rapid Rate Updates', hi: 'सुधार एवं त्वरित दर अद्यतन नीति' },
          body: {
            en: 'When a new DA percentage, PM POSHAN conversion rate, income tax slab, or Shivira holiday amendment is issued, educators can flag updates at support@shalasahayak.in and affected tools are revised promptly.',
            hi: 'जब कोई नई DA दर, पीएम पोषण कन्वर्जन लागत, आयकर स्लैब या शिविरा संशोधन जारी होता है, तो शिक्षक support@shalasahayak.in पर सूचित कर सकते हैं और संबंधित टूल शीघ्र अद्यतन किए जाते हैं।',
          },
        },
        {
          heading: { en: 'Browser-Local Privacy First Design', hi: 'ब्राउज़र-लोकल गोपनीयता-प्रथम डिज़ाइन' },
          body: {
            en: 'All salary estimations, Excel/CSV staff imports, exam seating charts, and PDF/DOCX exports run strictly inside your browser memory so confidential school and employee records never touch external servers.',
            hi: 'सभी वेतन गणनाएँ, एक्सेल/CSV स्टाफ़ आयात, परीक्षा बैठक चार्ट और PDF/DOCX निर्यात पूर्णतः आपके ब्राउज़र में चलते हैं ताकि गोपनीय विद्यालय डेटा बाहरी सर्वर तक न जाए।',
          },
        },
      ],
      rulesEn: [
        'Editorial Desk: ShalaSahayak Rajasthan Education & Payroll Editorial Desk (Jaipur, Rajasthan).',
        'Editorial Corrections Contact: support@shalasahayak.in.',
      ],
      rulesHi: [
        'संपादकीय डेस्क: शाला सहायक राजस्थान शिक्षा एवं वेतन संपादकीय डेस्क (जयपुर, राजस्थान)।',
        'संपादकीय सुधार संपर्क: support@shalasahayak.in।',
      ],
      faqs: [
        {
          question: { en: 'Who maintains and verifies calculators on ShalaSahayak.in?', hi: 'ShalaSahayak.in के कैलकुलेटर और गाइड का सत्यापन कौन करता है?' },
          answer: {
            en: 'The ShalaSahayak Editorial Desk reviews formulas, pay matrix tables, and circular summaries against published Rajasthan Finance Department, DSE Bikaner, and RBSE orders.',
            hi: 'शाला सहायक संपादकीय डेस्क राजस्थान वित्त विभाग, शिक्षा निदेशालय बीकानेर व आरबीएसई के प्रकाशित आदेशों के आधार पर सभी सूत्रों व तालिकाओं की समीक्षा करता है।',
          },
        },
        {
          question: { en: 'How is ShalaSahayak kept free for Rajasthan teachers?', hi: 'राजस्थान के शिक्षकों के लिए शाला सहायक निःशुल्क कैसे संचालित होता है?' },
          answer: {
            en: 'ShalaSahayak is independently funded through non-intrusive Google AdSense advertising so every calculator, PDF order maker, and reference guide remains 100% free with zero paywalls.',
            hi: 'शाला सहायक गैर-दखलंदाज़ी Google AdSense विज्ञापनों द्वारा संचालित होता है जिससे सभी कैलकुलेटर, PDF मेकर और गाइड 100% निःशुल्क रहते हैं।',
          },
        },
      ],
      related: [
        { label: { en: 'Privacy Policy', hi: 'गोपनीयता नीति' }, href: getLegalHref('privacy'), tag: { en: 'Policy', hi: 'नीति' } },
        { label: { en: 'Terms of Use', hi: 'उपयोग की शर्तें' }, href: getLegalHref('terms'), tag: { en: 'Terms', hi: 'शर्तें' } },
        { label: { en: 'Platform Disclaimer', hi: 'अस्वीकरण' }, href: getLegalHref('disclaimer'), tag: { en: 'Notice', hi: 'सूचना' } },
        { label: { en: 'Contact Editorial Desk', hi: 'संपर्क डेस्क' }, href: getLegalHref('contact'), tag: { en: 'Contact', hi: 'संपर्क' } },
      ],
    },
    privacy: {
      title: { en: 'Privacy Policy & AdSense Cookie Disclosure', hi: 'गोपनीयता नीति एवं कुकी प्रकटीकरण' },
      seoDesc: {
        en: 'ShalaSahayak.in Privacy Policy: 100% client-side browser processing, zero employee/student PII uploads, Google Analytics & Google AdSense cookie opt-out details.',
        hi: 'ShalaSahayak.in गोपनीयता नीति: 100% ब्राउज़र-लोकल प्रोसेसिंग, Google Analytics व Google AdSense कुकीज़ और ऑप्ट-आउट विकल्पों की संपूर्ण जानकारी।',
      },
      schemaType: 'WebPage',
      departmentRef: { en: 'ShalaSahayak Data Privacy & Cookie Policy', hi: 'शाला सहायक डेटा गोपनीयता एवं कुकी नीति' },
      overviewEn: [
        'ShalaSahayak.in is built on a zero-upload, client-side architecture. Every salary calculator, DA arrear estimator, exam seating planner, Local Data Hub Excel/CSV parser, and PDF/DOCX generator executes entirely inside your web browser—we never collect, transmit, or store employee IDs, bank details, ShalaDarpan passwords, SSO credentials, or student records on our servers.',
        'This Privacy Policy explains what limited technical data (such as anonymized Google Analytics usage metrics and Google AdSense advertising cookies) may be processed when you visit shalasahayak.in, and how you can control or opt out at any time.',
      ],
      overviewHi: [
        'ShalaSahayak.in शून्य-अपलोड क्लाइंट-साइड संरचना पर आधारित है। सभी वेतन कैलकुलेटर, लोकल डेटाबेस एक्सेल/CSV पार्सर और PDF/DOCX जनरेटर पूर्णतः आपके ब्राउज़र में चलते हैं—कोई भी कार्मिक आईडी, बैंक विवरण, शाला दर्पण पासवर्ड या विद्यार्थी डेटा हमारे सर्वर पर संग्रहीत नहीं होता।',
        'यह गोपनीयता नीति स्पष्ट करती है कि वेबसाइट पर Google Analytics एवं Google AdSense कुकीज़ का उपयोग कैसे होता है और आप उन्हें कभी भी कैसे नियंत्रित कर सकते हैं।',
      ],
      prereqEn: [
        'No user registration, SSO ID, or ShalaDarpan login is ever required or requested.',
        'Uploaded CSV/Excel files in Local Data Hub stay inside your device browser localStorage and can be wiped in one click.',
      ],
      prereqHi: [
        'वेबसाइट पर कभी भी कोई पंजीकरण, SSO ID या शाला दर्पण पासवर्ड नहीं माँगा जाता।',
        'लोकल डेटाबेस में अपलोड फ़ाइलें केवल आपके ब्राउज़र के localStorage में रहती हैं और एक क्लिक में हटाई जा सकती हैं।',
      ],
      steps: [
        {
          heading: { en: '1. Zero-Upload Client-Side Processing', hi: '1. शून्य-अपलोड ब्राउज़र-लोकल प्रोसेसिंग' },
          body: {
            en: 'All interactive calculators, spreadsheet imports, and printable PDF/DOCX exports run strictly on your own device. Only interface preferences (language, light/dark theme, cookie notice acknowledgment) and optional Local Data Hub records are stored in your browser localStorage.',
            hi: 'सभी कैलकुलेटर, स्प्रेडशीट इम्पोर्ट और प्रिंटेबल PDF/DOCX निर्यात केवल आपके उपकरण पर चलते हैं। केवल भाषा, थीम व लोकल डेटाबेस सेटिंग्स आपके ब्राउज़र localStorage में सहेजी जाती हैं।',
          },
        },
        {
          heading: { en: '2. Google AdSense & Third-Party Advertising Cookies', hi: '2. Google AdSense एवं तृतीय-पक्ष विज्ञापन कुकीज़' },
          body: {
            en: 'ShalaSahayak displays ads via Google AdSense (Publisher ID: ca-pub-9282190735069880). Third-party vendors, including Google, use cookies to serve ads based on your prior visits to shalasahayak.in or other websites. You may opt out of personalized advertising anytime via Google Ads Settings (https://adssettings.google.com/) or https://www.aboutads.info/choices/.',
            hi: 'शाला सहायक Google AdSense (ca-pub-9282190735069880) द्वारा विज्ञापन दिखाता है। Google सहित तृतीय-पक्ष विक्रेता विज्ञापन कुकीज़ का उपयोग कर सकते हैं। आप https://adssettings.google.com/ या https://www.aboutads.info/choices/ से वैयक्तिकृत विज्ञापन बंद कर सकते हैं।',
          },
        },
        {
          heading: { en: '3. Google Analytics (GA4) & Public Comments', hi: '3. Google Analytics (GA4) एवं सार्वजनिक टिप्पणियाँ' },
          body: {
            en: 'We use Google Analytics 4 (Measurement ID: G-WCZHVBY8C7) to measure aggregate page traffic and improve school utilities without identifying individuals. If you voluntarily submit a public suggestion or question, please avoid posting Aadhaar numbers, PAN, phone numbers, or private student PII.',
            hi: 'हम समग्र पेज ट्रैफ़िक समझने हेतु Google Analytics 4 (G-WCZHVBY8C7) का उपयोग करते हैं। कृपया सार्वजनिक सुझाव/टिप्पणी में आधार, पैन, मोबाइल नंबर या निजी छात्र विवरण न लिखें।',
          },
        },
        {
          heading: { en: '4. Children’s Privacy & Data Removal Requests', hi: '4. बाल गोपनीयता एवं डेटा हटाने का अनुरोध' },
          body: {
            en: 'ShalaSahayak is built exclusively for adult educators, school heads, and government employees—not children under 13. To request removal of any voluntary public comment or ask a privacy question, email support@shalasahayak.in.',
            hi: 'शाला सहायक केवल वयस्क शिक्षकों, संस्थाप्रधानों व राजकीय कर्मचारियों के लिए निर्मित है। किसी सार्वजनिक टिप्पणी को हटवाने या गोपनीयता प्रश्न हेतु support@shalasahayak.in पर ईमेल करें।',
          },
        },
      ],
      rulesEn: [
        'Authorized Digital Sellers file is published at https://shalasahayak.in/ads.txt (ca-pub-9282190735069880).',
        'Privacy inquiries and comment removal requests are handled at support@shalasahayak.in within 48 working hours.',
      ],
      rulesHi: [
        'सत्यापित ads.txt फ़ाइल https://shalasahayak.in/ads.txt पर प्रकाशित है।',
        'गोपनीयता प्रश्न एवं टिप्पणी हटाने के अनुरोध support@shalasahayak.in पर 48 कार्य घंटों में निस्तारित किए जाते हैं।',
      ],
      faqs: [
        {
          question: { en: 'Does ShalaSahayak upload my school Excel files or employee data to any server?', hi: 'क्या शाला सहायक मेरी विद्यालय एक्सेल फ़ाइल या कर्मचारी डेटा सर्वर पर सहेजता है?' },
          answer: {
            en: 'Never. All CSV/Excel parsing, salary sheets, exam seating plans, and PDF exports execute 100% locally inside your web browser with zero server-side PII upload.',
            hi: 'कभी नहीं। सभी CSV/एक्सेल पार्सिंग, वेतन शीट, परीक्षा बैठक प्लान और PDF निर्माण पूर्णतः आपके ब्राउज़र में स्थानीय रूप से होते हैं।',
          },
        },
        {
          question: { en: 'How can I opt out of personalized Google AdSense cookies?', hi: 'मैं वैयक्तिकृत Google AdSense कुकीज़ को कैसे बंद कर सकता हूँ?' },
          answer: {
            en: 'Visit Google Ads Settings at https://adssettings.google.com/ to turn off ad personalization, or manage/block third-party cookies directly in your browser privacy settings.',
            hi: 'Google विज्ञापन सेटिंग्स (https://adssettings.google.com/) पर जाकर वैयक्तिकृत विज्ञापन बंद करें, अथवा अपने ब्राउज़र की गोपनीयता सेटिंग से तृतीय-पक्ष कुकीज़ नियंत्रित करें।',
          },
        },
      ],
      related: [
        { label: { en: 'About ShalaSahayak', hi: 'हमारे बारे में' }, href: getLegalHref('about'), tag: { en: 'About', hi: 'परिचय' } },
        { label: { en: 'Terms of Use', hi: 'उपयोग की शर्तें' }, href: getLegalHref('terms'), tag: { en: 'Terms', hi: 'शर्तें' } },
        { label: { en: 'Platform Disclaimer', hi: 'अस्वीकरण' }, href: getLegalHref('disclaimer'), tag: { en: 'Notice', hi: 'सूचना' } },
        { label: { en: 'Contact Us', hi: 'संपर्क करें' }, href: getLegalHref('contact'), tag: { en: 'Support', hi: 'संपर्क' } },
      ],
    },
    terms: {
      title: { en: 'Terms of Use & Reference Policy', hi: 'उपयोग की शर्तें एवं संदर्भ नीति' },
      seoDesc: {
        en: 'Terms of Use for ShalaSahayak.in covering Rajasthan teacher calculators, DA arrear sheets, PEEO PDF makers, educational fair use, and official portal verification.',
        hi: 'ShalaSahayak.in उपयोग की शर्तें — राजस्थान शिक्षक कैलकुलेटर, DA एरियर शीट, पीईईओ PDF मेकर और विभागीय सत्यापन संबंधी नियम।',
      },
      schemaType: 'WebPage',
      departmentRef: { en: 'ShalaSahayak Terms of Service & Fair Use', hi: 'शाला सहायक सेवा शर्तें एवं उचित उपयोग' },
      overviewEn: [
        'By accessing or using shalasahayak.in, you agree to these Terms of Use. All calculators, pay fixation worksheets, DA arrear estimators, exam seating tools, school timetable makers, and bilingual PDF/DOCX order generators are provided free of charge strictly as planning and administrative convenience aids.',
        'Users, Drawing & Disbursing Officers (DDOs), Principals, and teachers remain responsible for verifying calculated outputs against original Government of Rajasthan notifications, Treasury rules, and official portal records before formal submission.',
      ],
      overviewHi: [
        'shalasahayak.in का उपयोग करने पर आप इन उपयोग की शर्तों से सहमत होते हैं। सभी कैलकुलेटर, वेतन निर्धारण शीट, DA एरियर टूल, परीक्षा बैठक प्लान और PDF/DOCX आदेश मेकर केवल शैक्षणिक व प्रशासनिक सुविधा हेतु निःशुल्क उपलब्ध कराए गए हैं।',
        'आधिकारिक बिल या कार्यालय आदेश प्रस्तुत करने से पूर्व सभी आँकड़ों का मूल राजस्थान सरकार अधिसूचना एवं आधिकारिक पोर्टल से सत्यापन करना उपयोगकर्ता / DDO का दायित्व है।',
      ],
      prereqEn: [
        'Tools are licensed for free non-commercial educational and school administrative use.',
        'Automated scraping, republishing entire tool datasets, or framing shalasahayak.in commercially without written consent is prohibited.',
      ],
      prereqHi: [
        'ये सभी टूल्स गैर-व्यावसायिक शैक्षणिक व विद्यालय प्रशासनिक उपयोग हेतु निःशुल्क हैं।',
        'बिना लिखित अनुमति के वेबसाइट सामग्री की व्यावसायिक पुनर्प्रकाशन या स्वचालित स्क्रैपिंग निषिद्ध है।',
      ],
      steps: [
        {
          heading: { en: '1. Educational & Planning Use Only', hi: '1. केवल शैक्षणिक एवं योजना उपयोग' },
          body: {
            en: 'ShalaSahayak provides reference calculations, format builders, and plain-language summaries of Rajasthan Education Department workflows. Outputs generated by any tool are estimates and drafts until signed and verified by the competent school or DDO authority.',
            hi: 'शाला सहायक राजस्थान शिक्षा विभाग के कार्यों हेतु संदर्भ गणनाएँ व प्रारूप उपलब्ध कराता है। किसी भी टूल से प्राप्त परिणाम सक्षम अधिकारी/DDO द्वारा सत्यापन व हस्ताक्षर के बाद ही आधिकारिक होते हैं।',
          },
        },
        {
          heading: { en: '2. Official Circular Verification Responsibility', hi: '2. आधिकारिक परिपत्र सत्यापन दायित्व' },
          body: {
            en: 'Because Finance Department DA percentages, HRA classifications, RGHS/GPF/SI slabs, PM POSHAN rates, and Shivira holiday dates change periodically, users must confirm current rates on official *.rajasthan.gov.in notifications before filing treasury bills or official orders.',
            hi: 'चूँकि वित्त विभाग के DA प्रतिशत, HRA श्रेणी, RGHS/GPF/SI स्लैब, पीएम पोषण दरें व शिविरा तिथियाँ समय-समय पर संशोधित होती हैं, अतः कोषागार बिल या आदेश से पूर्व आधिकारिक *.rajasthan.gov.in आदेश अवश्य जाँचें।',
          },
        },
        {
          heading: { en: '3. Intellectual Property & Permitted School Sharing', hi: '3. बौद्धिक संपदा एवं अनुमत विद्यालय साझाकरण' },
          body: {
            en: 'Teachers, PEEOs, and schools are welcome to print, download, and share generated PDFs, DOCX orders, and timetables internally for school administration. Repackaging or mirroring ShalaSahayak source code or editorial guides on third-party sites without attribution and permission is not permitted.',
            hi: 'शिक्षक, पीईईओ व विद्यालय अपनी प्रशासनिक आवश्यकता हेतु तैयार PDF, DOCX आदेश व समय-सारणी निःसंकोच प्रिंट व साझा कर सकते हैं, परंतु वेबसाइट के कोड या संपादकीय लेखों की अनधिकृत नकल वर्जित है।',
          },
        },
      ],
      rulesEn: [
        'Limitation of Liability: ShalaSahayak is provided on an "as-is" basis without warranty for treasury audit objections or external portal downtime.',
        'Questions regarding permitted educational reuse can be emailed to support@shalasahayak.in.',
      ],
      rulesHi: [
        'दायित्व सीमा: शाला सहायक "जैसा है" आधार पर प्रदान किया जाता है; कोषागार आपत्ति या बाहरी पोर्टल अवरोध हेतु मंच उत्तरदायी नहीं होगा।',
        'शैक्षणिक उपयोग संबंधी प्रश्नों के लिए support@shalasahayak.in पर संपर्क करें।',
      ],
      faqs: [
        {
          question: { en: 'Can schools print and submit PDFs generated on ShalaSahayak for office records?', hi: 'क्या विद्यालय कार्यालय रिकॉर्ड हेतु शाला सहायक से बने PDF प्रिंट कर सकते हैं?' },
          answer: {
            en: 'Yes. Schools, PEEOs, and teachers may freely print and use generated timetables, seating charts, lesson plans, and calculation worksheets after verifying all figures against official circulars.',
            hi: 'हाँ। विद्यालय, पीईईओ व शिक्षक सभी आँकड़ों का आधिकारिक परिपत्र से मिलान करने के बाद तैयार समय-सारणी, बैठक चार्ट, पाठ योजना व गणना शीट निःशुल्क उपयोग कर सकते हैं।',
          },
        },
        {
          question: { en: 'Are calculation outputs legally binding as Government orders?', hi: 'क्या कैलकुलेटर से प्राप्त गणनाएँ कानूनी रूप से सरकारी आदेश मानी जाएँगी?' },
          answer: {
            en: 'No. Outputs are reference estimates prepared for convenience; official Rajasthan Finance Department and Directorate orders always supersede third-party tools.',
            hi: 'नहीं। ये केवल सुविधा हेतु संदर्भ अनुमान हैं; सदैव राजस्थान वित्त विभाग व शिक्षा निदेशालय के मूल आदेश ही मान्य होते हैं।',
          },
        },
      ],
      related: [
        { label: { en: 'Platform Disclaimer', hi: 'अस्वीकरण' }, href: getLegalHref('disclaimer'), tag: { en: 'Notice', hi: 'सूचना' } },
        { label: { en: 'Privacy Policy', hi: 'गोपनीयता नीति' }, href: getLegalHref('privacy'), tag: { en: 'Policy', hi: 'नीति' } },
        { label: { en: 'About ShalaSahayak', hi: 'हमारे बारे में' }, href: getLegalHref('about'), tag: { en: 'About', hi: 'परिचय' } },
        { label: { en: 'Contact Us', hi: 'संपर्क करें' }, href: getLegalHref('contact'), tag: { en: 'Support', hi: 'संपर्क' } },
      ],
    },
    disclaimer: {
      title: { en: 'Unofficial & Independent Platform Disclaimer', hi: 'अनाधिकारिक एवं स्वतंत्र मंच अस्वीकरण' },
      seoDesc: {
        en: 'Independent platform disclaimer: ShalaSahayak.in is not affiliated with the Government of Rajasthan, NIC, ShalaDarpan, or IFMS 3.0. Verify figures on official orders.',
        hi: 'स्वतंत्र मंच अस्वीकरण: ShalaSahayak.in राजस्थान सरकार, NIC, शाला दर्पण या IFMS 3.0 से संबद्ध नहीं है। अंतिम प्रविष्टि आधिकारिक आदेशों से सत्यापित करें।',
      },
      schemaType: 'WebPage',
      departmentRef: { en: 'Non-Affiliation & Official Portal Verification Notice', hi: 'गैर-संबद्धता एवं आधिकारिक पोर्टल सत्यापन सूचना' },
      overviewEn: [
        'ShalaSahayak (https://shalasahayak.in) is a strictly independent, privately operated educational reference and productivity website. It is NOT an official portal of, nor affiliated with, endorsed by, or sponsored by the Government of Rajasthan, Department of School Education Rajasthan, Directorate of Secondary Education (Bikaner), National Informatics Centre (NIC), ShalaDarpan, IFMS 3.0, PayManager, SIPF, or UDISE+.',
        'All departmental portal names and trademarks referenced on this website belong to their respective Government authorities and are cited solely to help teachers navigate to official *.rajasthan.gov.in and *.gov.in websites.',
      ],
      overviewHi: [
        'शाला सहायक (https://shalasahayak.in) एक पूर्णतः स्वतंत्र एवं निजी रूप से संचालित शैक्षणिक संदर्भ वेबसाइट है। यह राजस्थान सरकार, स्कूल शिक्षा विभाग राजस्थान, माध्यमिक शिक्षा निदेशालय (बीकानेर), NIC, शाला दर्पण, IFMS 3.0, पे-मैनेजर, SIPF अथवा UDISE+ का आधिकारिक पोर्टल नहीं है।',
        'वेबसाइट पर उल्लिखित सभी सरकारी पोर्टल नाम उनके संबंधित विभागों की संपत्ति हैं और केवल शिक्षकों को आधिकारिक *.rajasthan.gov.in व *.gov.in वेबसाइटों तक पहुँचने में सहायता हेतु दिए गए हैं।',
      ],
      prereqEn: [
        'Always verify salary bills, DA arrears, income tax filings, and office orders against original signed Government circulars.',
        'Only enter Rajasthan SSO IDs or ShalaDarpan passwords on verified *.rajasthan.gov.in domains.',
      ],
      prereqHi: [
        'वेतन बिल, DA एरियर, आयकर व कार्यालय आदेश सदैव मूल हस्ताक्षरित सरकारी परिपत्रों से मिलान करें।',
        'अपनी SSO ID या शाला दर्पण पासवर्ड केवल आधिकारिक *.rajasthan.gov.in वेबसाइटों पर ही दर्ज करें।',
      ],
      steps: [
        {
          heading: { en: '1. No Government Affiliation', hi: '1. किसी सरकारी विभाग से संबद्धता नहीं' },
          body: {
            en: 'ShalaSahayak operates independently as a helper utility hub for Rajasthan teachers, Principals, and PEEOs. Nothing on this domain constitutes official legal, financial, tax, or departmental advice.',
            hi: 'शाला सहायक शिक्षकों, प्रधानाचार्यों व पीईईओ की सहायता हेतु स्वतंत्र रूप से संचालित है। इस वेबसाइट की कोई भी सामग्री आधिकारिक विधिक, कर या विभागीय आदेश नहीं है।',
          },
        },
        {
          heading: { en: '2. External Official Portal Links', hi: '2. बाहरी आधिकारिक पोर्टल लिंक' },
          body: {
            en: 'Quick portal buttons direct users straight to authentic government domains such as rajshaladarpan.rajasthan.gov.in, ifms.rajasthan.gov.in, sso.rajasthan.gov.in, paymanager.rajasthan.gov.in, and udiseplus.gov.in. ShalaSahayak has no control over uptime, content, or policies of external portals.',
            hi: 'त्वरित पोर्टल लिंक सीधे वास्तविक सरकारी डोमेन जैसे rajshaladarpan.rajasthan.gov.in, ifms.rajasthan.gov.in, sso.rajasthan.gov.in और udiseplus.gov.in पर ले जाते हैं। बाहरी पोर्टलों की उपलब्धता या नीति पर हमारा नियंत्रण नहीं है।',
          },
        },
        {
          heading: { en: '3. Accuracy & Reporting Discrepancies', hi: '3. सटीकता एवं त्रुटि सुधार सूचना' },
          body: {
            en: 'While every formula and summary is checked carefully against published Finance Department and DSE Bikaner orders, inadvertent typographical errors or newly issued amendments can occur. Report any discrepancy to support@shalasahayak.in for immediate correction.',
            hi: 'यद्यपि प्रत्येक सूत्र व सारांश का वित्त विभाग व शिक्षा निदेशालय के आदेशों से सावधानीपूर्वक मिलान किया जाता है, फिर भी किसी नए संशोधन या त्रुटि की सूचना तुरंत support@shalasahayak.in पर दें।',
          },
        },
      ],
      rulesEn: [
        'Official Rajasthan Finance Orders: https://finance.rajasthan.gov.in/',
        'Official ShalaDarpan Portal: https://rajshaladarpan.rajasthan.gov.in/',
      ],
      rulesHi: [
        'आधिकारिक राजस्थान वित्त विभाग आदेश: https://finance.rajasthan.gov.in/',
        'आधिकारिक शाला दर्पण पोर्टल: https://rajshaladarpan.rajasthan.gov.in/',
      ],
      faqs: [
        {
          question: { en: 'Is shalasahayak.in affiliated with ShalaDarpan or the Government of Rajasthan?', hi: 'क्या shalasahayak.in शाला दर्पण या राजस्थान सरकार से संबद्ध है?' },
          answer: {
            en: 'No. ShalaSahayak is an independent educational utility website created to assist Rajasthan school staff; it has no affiliation with the Government of Rajasthan, NIC, or ShalaDarpan.',
            hi: 'नहीं। शाला सहायक राजस्थान विद्यालय स्टाफ़ की सुविधा हेतु निर्मित एक स्वतंत्र मंच है और राजस्थान सरकार, NIC या शाला दर्पण से संबद्ध नहीं है।',
          },
        },
        {
          question: { en: 'Where should I verify final DA, HRA, or service rule orders?', hi: 'अंतिम DA, HRA या सेवा नियम आदेश कहाँ सत्यापित करने चाहिए?' },
          answer: {
            en: 'Always verify final statutory orders on official Government websites including finance.rajasthan.gov.in, education.rajasthan.gov.in, and your DDO / CBEO office circulars.',
            hi: 'अंतिम वैधानिक आदेश सदैव finance.rajasthan.gov.in, education.rajasthan.gov.in तथा अपने DDO/CBEO कार्यालय परिपत्रों से सत्यापित करें।',
          },
        },
      ],
      related: [
        { label: { en: 'About ShalaSahayak', hi: 'हमारे बारे में' }, href: getLegalHref('about'), tag: { en: 'About', hi: 'परिचय' } },
        { label: { en: 'Terms of Use', hi: 'उपयोग की शर्तें' }, href: getLegalHref('terms'), tag: { en: 'Terms', hi: 'शर्तें' } },
        { label: { en: 'Privacy Policy', hi: 'गोपनीयता नीति' }, href: getLegalHref('privacy'), tag: { en: 'Policy', hi: 'नीति' } },
        { label: { en: 'Contact Editorial Desk', hi: 'संपर्क डेस्क' }, href: getLegalHref('contact'), tag: { en: 'Support', hi: 'संपर्क' } },
      ],
    },
    contact: {
      title: { en: 'Contact Us & Editorial Corrections Desk', hi: 'संपर्क एवं संपादकीय सुधार डेस्क' },
      seoDesc: {
        en: 'Contact ShalaSahayak.in editorial desk at support@shalasahayak.in to report Rajasthan DA/MDM rate updates, circular corrections, or request school utility tools.',
        hi: 'राजस्थान DA/MDM दर अपडेट, परिपत्र सुधार या नए विद्यालय टूल अनुरोध हेतु support@shalasahayak.in पर शाला सहायक संपादकीय डेस्क से संपर्क करें।',
      },
      schemaType: 'WebPage',
      departmentRef: { en: 'ShalaSahayak Educator Support & Feedback Desk', hi: 'शाला सहायक शिक्षक सहायता एवं सुझाव डेस्क' },
      overviewEn: [
        'Have a newly issued Rajasthan Finance Department DA order, Shivira Panchang update, circular correction, bug report, or request for a new school office PDF tool? Reach the ShalaSahayak Editorial Desk directly at support@shalasahayak.in.',
        'Our Rajasthan educator support desk reviews incoming corrections and tool suggestions every working day and typically responds within 24 to 48 working hours.',
      ],
      overviewHi: [
        'यदि आपके पास राजस्थान वित्त विभाग का नया DA आदेश, शिविरा पंचांग अपडेट, परिपत्र सुधार, तकनीकी समस्या या किसी नए विद्यालय PDF टूल का सुझाव है, तो सीधे support@shalasahayak.in पर शाला सहायक संपादकीय डेस्क से संपर्क करें।',
        'हमारी टीम प्रत्येक कार्यदिवस पर प्राप्त सुधारों व सुझावों की समीक्षा करती है और सामान्यतः 24 से 48 कार्य घंटों के भीतर उत्तर देती है।',
      ],
      prereqEn: [
        'Include the page URL and official order number (if reporting a circular or calculation rate update) for faster verification.',
        'Do not attach confidential employee bank statements, Aadhaar numbers, or student PII in support emails.',
      ],
      prereqHi: [
        'शीघ्र सत्यापन हेतु संबंधित पृष्ठ का URL तथा आधिकारिक आदेश क्रमांक अवश्य लिखें।',
        'कृपया सहायता ईमेल में गोपनीय बैंक विवरण, आधार संख्या या छात्र व्यक्तिगत डेटा संलग्न न करें।',
      ],
      steps: [
        {
          heading: { en: '1. Editorial Corrections & Rate Updates', hi: '1. संपादकीय सुधार एवं दर अद्यतन' },
          body: {
            en: 'Email support@shalasahayak.in with subject "Rate/Circular Update" and mention the official order number, date, and affected calculator URL. Verified updates are prioritized and pushed across affected calculators and guides.',
            hi: 'support@shalasahayak.in पर "Rate/Circular Update" विषय के साथ आधिकारिक आदेश संख्या, तिथि व संबंधित टूल URL भेजें। सत्यापित अद्यतन प्राथमिकता से लागू किए जाते हैं।',
          },
        },
        {
          heading: { en: '2. Request a New School or DDO Tool', hi: '2. नए विद्यालय या DDO टूल का अनुरोध' },
          body: {
            en: 'Teachers, PEEOs, and ministerial staff can suggest new bilingual order formats, Excel utilities, or exam helpers via email or the Suggestions Hub (/suggestions).',
            hi: 'शिक्षक, पीईईओ व कार्यालय कार्मिक ईमेल या सुझाव केंद्र (/suggestions) के माध्यम से नए द्विभाषी आदेश प्रारूप या एक्सेल टूल का अनुरोध कर सकते हैं।',
          },
        },
        {
          heading: { en: '3. Privacy, Copyright & AdSense Compliance Inquiries', hi: '3. गोपनीयता, कॉपीराइट एवं अनुपालन पूछताछ' },
          body: {
            en: 'For comment removal requests, copyright attribution queries, or partner compliance notices, write directly to support@shalasahayak.in.',
            hi: 'टिप्पणी हटाने के अनुरोध, कॉपीराइट या नीति अनुपालन संबंधी किसी भी विषय के लिए सीधे support@shalasahayak.in पर लिखें।',
          },
        },
      ],
      rulesEn: [
        'Official Support Email: support@shalasahayak.in',
        'Editorial Hours: Monday to Saturday, 10:00 AM – 6:00 PM IST (Response SLA: 24–48 working hours).',
      ],
      rulesHi: [
        'आधिकारिक सहायता ईमेल: support@shalasahayak.in',
        'संपादकीय समय: सोमवार से शनिवार, प्रातः 10:00 से सायं 6:00 बजे तक (उत्तर समय: 24–48 कार्य घंटे)।',
      ],
      faqs: [
        {
          question: { en: 'How quickly does ShalaSahayak respond to correction emails?', hi: 'शाला सहायक सुधार ईमेल का उत्तर कितनी जल्दी देता है?' },
          answer: {
            en: 'Our editorial desk reviews messages daily and typically replies within 24–48 working hours; urgent DA, Shivira, or exam format corrections are prioritized immediately.',
            hi: 'हमारा संपादकीय डेस्क प्रतिदिन संदेशों की समीक्षा करता है और सामान्यतः 24–48 कार्य घंटों में उत्तर देता है; आवश्यक DA या शिविरा सुधार प्राथमिकता से किए जाते हैं।',
          },
        },
        {
          question: { en: 'Can ShalaSahayak help reset my ShalaDarpan or SSO Rajasthan password?', hi: 'क्या शाला सहायक मेरा शाला दर्पण या SSO पासवर्ड रीसेट कर सकता है?' },
          answer: {
            en: 'No. Because ShalaSahayak is an independent portal with no access to government accounts, password resets and locked IDs must be resolved directly through sso.rajasthan.gov.in or your Block/District ShalaDarpan helpdesk.',
            hi: 'नहीं। शाला सहायक एक स्वतंत्र मंच है और सरकारी खातों तक इसकी कोई पहुँच नहीं है। पासवर्ड रीसेट हेतु सीधे sso.rajasthan.gov.in या अपने ब्लॉक/जिला शाला दर्पण हेल्पडेस्क से संपर्क करें।',
          },
        },
      ],
      related: [
        { label: { en: 'About ShalaSahayak', hi: 'हमारे बारे में' }, href: getLegalHref('about'), tag: { en: 'About', hi: 'परिचय' } },
        { label: { en: 'Privacy Policy', hi: 'गोपनीयता नीति' }, href: getLegalHref('privacy'), tag: { en: 'Policy', hi: 'नीति' } },
        { label: { en: 'Platform Disclaimer', hi: 'अस्वीकरण' }, href: getLegalHref('disclaimer'), tag: { en: 'Notice', hi: 'सूचना' } },
        { label: { en: 'Suggestions Hub', hi: 'सुझाव केंद्र' }, href: getWorkspaceHref('suggestions-hub'), tag: { en: 'Feedback', hi: 'सुझाव' } },
      ],
    },
  };

  return buildContentFromSpec(legalSpecs[id]);
}

const OFF_TOPIC_NOINDEX_SLUGS = new Set([
  'pm-fasal-bima-yojana-pmfby-portal-guidelines',
  'ras-test-series-syllabus-portal',
  'rajasthan-latest-govt-jobs-vacancies-portal',
]);

const DIGITAL_FILE_TOOL_SLUGS = new Set([
  'krutidev-010-to-unicode-mangal-converter',
  'pdf-utility-suite-merge-split-compress-100kb',
  'shala-darpan-sso-photo-signature-resizer',
  'qr-code-barcode-generator-school-id',
]);

function buildSuiteToolContent(slug: string): PageRichContent {
  const tool = getSuiteToolBySlug(slug) ?? SUITE_TOOLS[0];
  const section = getSuiteSectionById(tool.sectionId);
  const schemaType: PageRichContent['schemaType'] =
    (tool.sectionId === 'deductions' && tool.format !== 'CALC') ||
    tool.id === 'pay-matrix-full' ||
    tool.id === 'departments-directory'
      ? 'Dataset'
      : tool.sectionId === 'blogs'
        ? 'Article'
        : 'WebApplication';

  const siblingTools = SUITE_TOOLS.filter(
    (t) =>
      t.sectionId === tool.sectionId &&
      t.slug !== tool.slug &&
      !OFF_TOPIC_NOINDEX_SLUGS.has(t.slug) &&
      !NOINDEX_SUITE_SLUGS.has(t.slug)
  ).slice(0, 3);

  const isDigitalFileTool =
    DIGITAL_FILE_TOOL_SLUGS.has(tool.slug) || tool.sectionId === 'other';
  const isShiviraTool = tool.sectionId === 'shivira';
  const isSchoolAdminTool =
    tool.sectionId === 'school' ||
    tool.slug.includes('timetable') ||
    tool.slug.includes('certificate') ||
    tool.slug.includes('attendance') ||
    tool.slug.includes('udise');
  const isGuideOrBlogTool = tool.sectionId === 'blogs';
  const isPayrollTool =
    !isDigitalFileTool && !isShiviraTool && !isSchoolAdminTool && !isGuideOrBlogTool;

  const related = [
    {
      label: { en: 'All Rajasthan Education & Office Tools', hi: 'सभी राजस्थान शिक्षा एवं कार्यालय टूल्स' },
      href: getWorkspaceHref('employee-suite'),
      tag: { en: 'Directory', hi: 'डायरेक्टरी' },
    },
    ...siblingTools.map((sib) => ({
      label: sib.title,
      href: getSuiteToolHref(sib.slug),
      tag: { en: `Sec ${section.number}`, hi: `भाग ${section.number}` },
    })),
  ];

  const bespoke = SUITE_TOOL_BESPOKE_CONTENT[tool.slug];

  if (isDigitalFileTool) {
    return buildContentFromSpec({
      title: {
        en: `${tool.title.en} — Browser Utility`,
        hi: `${tool.title.hi} — ऑनलाइन विद्यालय यूटिलिटी`,
      },
      seoDesc: {
        en: `${tool.description.en} Runs 100% locally in your browser with zero file uploads for Rajasthan schools, ShalaDarpan & SSO portals.`,
        hi: `${tool.description.hi} राजस्थान विद्यालय, शाला दर्पण व SSO पोर्टल हेतु 100% ब्राउज़र में बिना अपलोड कार्य करने वाला निःशुल्क टूल।`,
      },
      schemaType,
      departmentRef: bespoke?.departmentRef ?? {
        en: `${section.title.en} · ShalaDarpan & SSO Digital Document Standards`,
        hi: `${section.title.hi} · शाला दर्पण एवं SSO डिजिटल दस्तावेज़ मानक`,
      },
      overviewEn: bespoke?.overviewEn ?? [
        `${tool.title.en} helps Rajasthan school staff, computer operators, and teachers prepare compliant text, PDF, image, and office files directly inside the web browser. ${tool.description.en}`,
        'Because all processing executes locally via client-side Web APIs, sensitive student records, official orders, and passport photos never leave your computer or phone.',
      ],
      overviewHi: bespoke?.overviewHi ?? [
        `${tool.title.hi} राजस्थान के शिक्षकों, विद्यालय कार्यालयों और शाला दर्पण ऑपरेटरों को सीधे ब्राउज़र में सटीक दस्तावेज़, फ़ॉन्ट व फ़ाइलें तैयार करने में मदद करता है। ${tool.description.hi}`,
        'संपूर्ण प्रोसेसिंग आपके डिवाइस के ब्राउज़र में लोकल होती है—कोई भी फ़ाइल या व्यक्तिगत डेटा किसी बाहरी सर्वर पर अपलोड नहीं होता।',
      ],
      prereqEn: [
        `Keep your source text, image, or PDF ready on your device before opening ${tool.title.en}.`,
        'Check the target upload limit (e.g., 20 KB–50 KB for SSO/ShalaDarpan photos or under 100 KB for PDFs) before saving.',
      ],
      prereqHi: [
        `${tool.title.hi} का उपयोग करने से पहले अपनी मूल टेक्स्ट, फ़ोटो या PDF फ़ाइल डिवाइस में तैयार रखें।`,
        'डाउनलोड करने से पहले संबंधित पोर्टल (जैसे SSO/शाला दर्पण हेतु 20–50 KB या PDF हेतु 100 KB) की अधिकतम साइज सीमा जांच लें।',
      ],
      steps: [
        {
          heading: { en: `Step 1: Add Your Text or File in ${tool.title.en}`, hi: `चरण 1: ${tool.title.hi} में टेक्स्ट या फ़ाइल जोड़ें` },
          body: {
            en: 'Paste your source content or select your local image/PDF document in the workspace above. No account login or software installation is required.',
            hi: 'ऊपर दिए कार्यक्षेत्र में अपना टेक्स्ट पेस्ट करें या डिवाइस से फ़ोटो/PDF चुनें। किसी लॉगिन या अतिरिक्त सॉफ्टवेयर की आवश्यकता नहीं है।',
          },
        },
        {
          heading: { en: 'Step 2: Adjust Output Format, Size or Quality', hi: 'चरण 2: आउटपुट फ़ॉर्मेट, साइज या गुणवत्ता चुनें' },
          body: {
            en: 'Pick the exact portal requirement—such as Unicode Mangal vs KrutiDev-010 conversion, target KB compression, or pixel dimensions—and preview the result live.',
            hi: 'पोर्टल की आवश्यकता अनुसार विकल्प चुनें—जैसे यूनिकोड मंगल/कृतिदेव रूपांतरण, लक्षित KB कम्प्रेशन या पिक्सल आकार—और लाइव प्रिव्यू देखें।',
          },
        },
        {
          heading: { en: 'Step 3: Copy or Download Clean Output File', hi: 'चरण 3: तैयार फ़ाइल कॉपी या डाउनलोड करें' },
          body: {
            en: 'Download the processed file or copy the converted text in one click for immediate upload to ShalaDarpan, UDISE+, or Rajasthan SSO.',
            hi: 'तैयार फ़ाइल या रूपांतरित टेक्स्ट को एक क्लिक में कॉपी/डाउनलोड करें और सीधे शाला दर्पण, UDISE+ या SSO पर अपलोड करें।',
          },
        },
      ],
      rulesEn: bespoke
        ? [
            bespoke.workedNoteEn,
            '100% browser-local execution: files and text stay in local memory and are never uploaded to remote servers.',
          ]
        : [
            '100% browser-local execution: files and text stay in local memory and are never uploaded to remote servers.',
            'Optimized for ShalaDarpan, UDISE+, RBSE, and Rajasthan SSO portal file size and Hindi Unicode (UTF-8) guidelines.',
          ],
      rulesHi: bespoke
        ? [
            bespoke.workedNoteHi,
            '100% ब्राउज़र-लोकल प्रोसेसिंग: आपकी फ़ाइलें और टेक्स्ट कभी किसी बाहरी सर्वर पर नहीं भेजे जाते।',
          ]
        : [
            '100% ब्राउज़र-लोकल प्रोसेसिंग: आपकी फ़ाइलें और टेक्स्ट कभी किसी बाहरी सर्वर पर नहीं भेजे जाते।',
            'शाला दर्पण, UDISE+, RBSE और राजस्थान SSO पोर्टल के फ़ाइल आकार व हिंदी यूनिकोड (UTF-8) मानकों के अनुकूल।',
          ],
      faqs: bespoke?.faqs ?? [
        {
          question: {
            en: `Are my files uploaded to a server when using ${tool.title.en}?`,
            hi: `क्या ${tool.title.hi} का उपयोग करते समय मेरी फ़ाइलें किसी सर्वर पर अपलोड होती हैं?`,
          },
          answer: {
            en: 'No. Every conversion, resize, merge, or compression runs completely inside your browser memory so school documents and photos remain 100% private.',
            hi: 'नहीं। प्रत्येक रूपांतरण, रीसाइज़ या PDF प्रोसेसिंग पूर्णतः आपके ब्राउज़र में होती है, जिससे विद्यालय के दस्तावेज़ व फ़ोटो सुरक्षित रहते हैं।',
          },
        },
        {
          question: {
            en: `Does ${tool.title.en} work on mobile phones and slow school internet?`,
            hi: `क्या ${tool.title.hi} मोबाइल फ़ोन और धीमे इंटरनेट पर भी काम करता है?`,
          },
          answer: {
            en: 'Yes. Once the page loads, processing requires zero server round-trips and works reliably on Android phones, school desktops, and low-bandwidth connections.',
            hi: 'हाँ। पेज लोड होने के बाद टूल बिना सर्वर प्रतीक्षा के सीधे मोबाइल और स्कूल कंप्यूटर पर तेज़ी से कार्य करता है।',
          },
        },
      ],
      related,
    });
  }

  if (isShiviraTool || isSchoolAdminTool) {
    return buildContentFromSpec({
      title: {
        en: `${tool.title.en} — Rajasthan School Tool`,
        hi: `${tool.title.hi} — राजस्थान विद्यालय प्रबंधन टूल`,
      },
      seoDesc: {
        en: `${tool.description.en} Built for Rajasthan government schools, Principals, PEEOs & teachers per Bikaner Directorate Shivira guidelines.`,
        hi: `${tool.description.hi} माध्यमिक शिक्षा निदेशालय बीकानेर के शिविरा पंचांग व विद्यालय प्रबंधन दिशानिर्देशों के अनुरूप।`,
      },
      schemaType,
      departmentRef: bespoke?.departmentRef ?? {
        en: `${section.title.en} · Directorate of Secondary Education, Rajasthan (Bikaner)`,
        hi: `${section.title.hi} · माध्यमिक शिक्षा निदेशालय, राजस्थान (बीकानेर)`,
      },
      overviewEn: bespoke?.overviewEn ?? [
        `${tool.title.en} streamlines day-to-day academic planning and school office registers for Rajasthan government schools. ${tool.description.en}`,
        'Aligned with Directorate of Secondary Education (Bikaner) Shivira Panchang norms, RTE 2009 working-day standards, and bilingual Hindi/English school register formats.',
      ],
      overviewHi: bespoke?.overviewHi ?? [
        `${tool.title.hi} राजस्थान के राजकीय विद्यालयों के दैनिक शैक्षणिक नियोजन एवं कार्यालय रजिस्टरों को सरल बनाता है। ${tool.description.hi}`,
        'यह टूल माध्यमिक शिक्षा निदेशालय (बीकानेर) के शिविरा पंचांग, RTE 2009 कार्यदिवस मानकों व द्विभाषी विद्यालय प्रपत्रों के अनुरूप है।',
      ],
      prereqEn: [
        'Keep your school name, UDISE/ShalaDarpan code, session (2026-27), and class or staff schedule details ready.',
        'Cross-check district-specific local holidays (Collector declared) against your district calendar before printing.',
      ],
      prereqHi: [
        'विद्यालय का नाम, UDISE/शाला दर्पण कोड, सत्र (2026-27) और कक्षा/स्टाफ विवरण साथ रखें।',
        'प्रिंट करने से पहले जिला कलेक्टर द्वारा घोषित दो स्थानीय अवकाशों का मिलान अपने जिले के आदेश से अवश्य करें।',
      ],
      steps: [
        {
          heading: { en: `Step 1: Configure School & Academic Inputs in ${tool.title.en}`, hi: `चरण 1: ${tool.title.hi} में विद्यालय व शैक्षणिक विवरण भरें` },
          body: {
            en: 'Enter your school details, class sections, periods, or monthly calendar parameters in the form above. Updates reflect immediately without page reloads.',
            hi: 'ऊपर दिए फॉर्म में विद्यालय का नाम, कक्षा/वर्ग, कालांश अथवा मासिक पंचांग विवरण भरें। बदलाव तुरंत लाइव दिखाई देते हैं।',
          },
        },
        {
          heading: { en: 'Step 2: Verify Shivira & Clash-Free Compliance', hi: 'चरण 2: शिविरा मानक एवं त्रुटि-मुक्त जांच करें' },
          body: {
            en: 'Check working-day totals, No-Bag Day Saturday schedules, or teacher period allocations to ensure zero overlaps and full RTE compliance.',
            hi: 'कार्यदिवस योग, नो-बैग-डे शनिवार गतिविधियाँ अथवा शिक्षक कालांश आवंटन जांचें ताकि कोई टकराव न रहे।',
          },
        },
        {
          heading: { en: 'Step 3: Print or Export A4 Bilingual PDF', hi: 'चरण 3: A4 द्विभाषी PDF प्रिंट या डाउनलोड करें' },
          body: {
            en: 'Preview your formatted register, timetable, or planner in Hindi or English and export a clean A4 PDF ready for notice boards and PEEO inspection files.',
            hi: 'हिंदी या अंग्रेज़ी में प्रिव्यू देखकर नोटिस बोर्ड व PEEO निरीक्षण फ़ाइल हेतु साफ़ A4 PDF डाउनलोड करें।',
          },
        },
      ],
      rulesEn: bespoke
        ? [
            bespoke.workedNoteEn,
            'Follows Directorate of Secondary Education (Bikaner) Shivira Panchang 2026-27 and RTE Act minimum instructional norms (200 days Primary / 220 days Upper Primary).',
          ]
        : [
            'Follows Directorate of Secondary Education (Bikaner) Shivira Panchang 2026-27 and RTE Act minimum instructional norms (200 days Primary / 220 days Upper Primary).',
            'All school, teacher, and student inputs stay strictly in your browser—nothing is stored on external servers.',
          ],
      rulesHi: bespoke
        ? [
            bespoke.workedNoteHi,
            'माध्यमिक शिक्षा निदेशालय (बीकानेर) के शिविरा पंचांग 2026-27 तथा RTE अधिनियम (200 प्राथमिक / 220 उच्च प्राथमिक कार्यदिवस) के अनुरूप।',
          ]
        : [
            'माध्यमिक शिक्षा निदेशालय (बीकानेर) के शिविरा पंचांग 2026-27 तथा RTE अधिनियम (200 प्राथमिक / 220 उच्च प्राथमिक कार्यदिवस) के अनुरूप।',
            'विद्यालय, शिक्षक और विद्यार्थी डेटा केवल आपके ब्राउज़र में रहता है—बाहरी सर्वर पर अपलोड नहीं होता।',
          ],
      faqs: bespoke?.faqs ?? [
        {
          question: {
            en: `Is ${tool.title.en} updated for the Rajasthan 2026-27 academic session?`,
            hi: `क्या ${tool.title.hi} राजस्थान सत्र 2026-27 के अनुसार अद्यतन है?`,
          },
          answer: {
            en: 'Yes. Schedules, Saturday No-Bag Day themes, and school register layouts reflect the 2026-27 Rajasthan Education Department academic calendar, with editable fields for local district holidays.',
            hi: 'हाँ। सभी तिथियाँ, शनिवार नो-बैग-डे थीम व विद्यालय प्रपत्र सत्र 2026-27 के अनुसार हैं और आप स्थानीय जिला अवकाश भी संपादित कर सकते हैं।',
          },
        },
        {
          question: {
            en: `Can I print ${tool.title.en} output in Hindi A4 PDF for the school notice board?`,
            hi: `क्या मैं ${tool.title.hi} का आउटपुट विद्यालय नोटिस बोर्ड हेतु हिंदी A4 PDF में प्रिंट कर सकता हूँ?`,
          },
          answer: {
            en: 'Yes. Switch the header toggle to Hindi or English and click Export PDF to generate a clean, print-ready A4 sheet with Principal/PEEO signature lines.',
            hi: 'हाँ। ऊपर दिए भाषा टॉगल से हिंदी या अंग्रेज़ी चुनें और प्रधानाचार्य/PEEO हस्ताक्षर स्थान सहित साफ़ A4 PDF डाउनलोड करें।',
          },
        },
      ],
      related,
    });
  }

  if (isGuideOrBlogTool) {
    return buildContentFromSpec({
      title: {
        en: `${tool.title.en} — Rajasthan Reference Guide`,
        hi: `${tool.title.hi} — राजस्थान विभागीय नियम गाइड`,
      },
      seoDesc: {
        en: `${tool.description.en} Official Rajasthan Finance & Education Department rule reference and checklists on ShalaSahayak.in.`,
        hi: `${tool.description.hi} राजस्थान वित्त एवं शिक्षा विभाग के आधिकारिक नियमों व चेकलिस्ट पर आधारित मार्गदर्शिका।`,
      },
      schemaType,
      departmentRef: {
        en: `${section.title.en} · Rajasthan Service Rules (RSR 1951) & Finance Dept`,
        hi: `${section.title.hi} · राजस्थान सेवा नियम (RSR 1951) एवं वित्त विभाग`,
      },
      overviewEn: [
        `${tool.title.en} explains Rajasthan ${section.title.en.toLowerCase()} procedures in concise bilingual format. ${tool.description.en}`,
        `Key topics covered inside this reference include ${tool.keywords.slice(0, 5).join(', ')} — designed for quick verification alongside your service book or office file.`,
      ],
      overviewHi: [
        `${tool.title.hi} राजस्थान ${section.title.hi} के नियमों व प्रक्रियाओं को सरल हिंदी/अंग्रेज़ी में समझाता है। ${tool.description.hi}`,
        `${tool.title.hi} से जुड़े प्रमुख संदर्भ बिंदु (${tool.keywords.slice(0, 4).join(', ')}) सेवा पुस्तिका व कार्यालय पत्रावली सत्यापन में सहायक हैं।`,
      ],
      prereqEn: [
        `Have your relevant ${tool.title.en} service records, dates, and department order number ready when checking applicability.`,
      ],
      prereqHi: [
        `${tool.title.hi} की पात्रता जांचते समय संबंधित सेवा अभिलेख, तिथियाँ व विभागीय आदेश संख्या साथ रखें।`,
      ],
      steps: [
        {
          heading: { en: `Check ${tool.title.en} Eligibility & Clause`, hi: `${tool.title.hi} पात्रता व नियम खंड पढ़ें` },
          body: {
            en: `Match your cadre and pay level against the specific ${tool.title.en} requirements summarized above.`,
            hi: `अपने संवर्ग व पे-लेवल के अनुसार ${tool.title.hi} की शर्तों की पुष्टि करें।`,
          },
        },
        {
          heading: { en: `Verify ${tool.title.en} Calculations`, hi: `${tool.title.hi} से जुड़े आँकड़ों का मिलान करें` },
          body: {
            en: `Cross-check figures with related ${section.title.en} calculators before submitting applications or portal entries.`,
            hi: `आवेदन प्रस्तुत करने से पहले ${section.title.hi} के संबंधित कैलकुलेटर से गणना जांचें।`,
          },
        },
      ],
      rulesEn: [
        `Independent reference note for ${tool.title.en}; confirm the active circular from the relevant Rajasthan department before final sanction.`,
      ],
      rulesHi: [
        `${tool.title.hi} हेतु स्वतंत्र संदर्भ सामग्री; अंतिम स्वीकृति से पूर्व संबंधित राजकीय आदेश देखें।`,
      ],
      faqs: [
        {
          question: {
            en: `Where should I verify official circulars for ${tool.title.en}?`,
            hi: `${tool.title.hi} से जुड़े आधिकारिक परिपत्र कहाँ सत्यापित करें?`,
          },
          answer: {
            en: `Check the latest order matching ${tool.title.en} on the relevant Rajasthan government portal (Finance Department, ShalaDarpan, or Directorate) prior to DDO approval.`,
            hi: `DDO स्वीकृति से पहले संबंधित राजकीय पोर्टल (वित्त विभाग, शाला दर्पण या निदेशालय) पर ${tool.title.hi} का नवीनतम आदेश सत्यापित करें।`,
          },
        },
      ],
      related,
    });
  }

  // Payroll, IFMS 3.0, Arrear, Fixation, Income Tax & Statutory Deduction Tools
  return buildContentFromSpec({
    title: {
      en: `${tool.title.en} — Rajasthan Govt Utility`,
      hi: `${tool.title.hi} — राजस्थान राज्य कर्मचारी यूटिलिटी`,
    },
    seoDesc: {
      en: `${tool.description.en} Free bilingual ${tool.format} tool on ShalaSahayak.in for Rajasthan 7th CPC, IFMS 3.0 & DDO payroll verification.`,
      hi: `${tool.description.hi} राजस्थान 7वां वेतन आयोग, IFMS 3.0 व DDO वेतन सत्यापन हेतु निःशुल्क ${tool.format} टूल — ShalaSahayak.in।`,
    },
    schemaType,
    departmentRef: bespoke?.departmentRef ?? {
      en: `${section.title.en} · Rajasthan Finance Department (IFMS 3.0 & 7th CPC)`,
      hi: `${section.title.hi} · राजस्थान वित्त विभाग (IFMS 3.0 एवं 7वां वेतन आयोग)`,
    },
    overviewEn: bespoke?.overviewEn ?? [
      `${tool.title.en} computes verified Rajasthan government payroll and treasury schedules directly in your browser. ${tool.description.en}`,
      `Engineered for Rajasthan teachers, PEEOs, DDOs, and state employees under RCS (Revised Pay) Rules 2017 and IFMS 3.0 billing rules, this ${isPayrollTool ? 'payroll ' : ''}tool exports print-ready bilingual PDFs locally with zero server upload.`,
    ],
    overviewHi: bespoke?.overviewHi ?? [
      `${tool.title.hi} राजस्थान राज्य कर्मचारियों व शिक्षकों हेतु सटीक वेतन एवं कोषागार गणना सीधे ब्राउज़र में तैयार करता है। ${tool.description.hi}`,
      `आरसीएस (पुनरीक्षित वेतन) नियम 2017 व IFMS 3.0 बिलिंग प्रक्रिया के अनुरूप यह टूल हिंदी/अंग्रेज़ी PDF व ${tool.format} आउटपुट लोकल रूप से प्रदान करता है।`,
    ],
    prereqEn: [
      `Keep relevant service details handy (Employee ID, Pay Matrix Level L-1 to L-24, Basic Pay, DA/HRA rate, or effective order date) to complete ${tool.title.en} accurately.`,
      'Cross-verify final figures against your IFMS 3.0 Pay Slip / GA-55 statement and the latest Rajasthan Finance Department circular.',
    ],
    prereqHi: [
      `${tool.title.hi} के सटीक उपयोग हेतु संबंधित सेवा विवरण (एम्प्लॉयी आईडी, पे-मैट्रिक्स लेवल L-1 से L-24, मूल वेतन, DA/HRA दर या प्रभावी तिथि) साथ रखें।`,
      'अंतिम मिलान अपनी IFMS 3.0 पे-स्लिप / GA-55 विवरण तथा नवीनतम राजस्थान वित्त विभाग परिपत्र से अवश्य करें।',
    ],
    steps: [
      {
        heading: {
          en: `Step 1: Enter Pay Matrix & Service Inputs in ${tool.title.en}`,
          hi: `चरण 1: ${tool.title.hi} में पे-मैट्रिक्स व सेवा विवरण दर्ज करें`,
        },
        body: {
          en: 'Select the applicable Rajasthan 7th CPC Pay Level (L-1 to L-24), Basic Pay, effective dates, or slab parameters in the interactive form above. Calculations update immediately.',
          hi: 'ऊपर दिए गए फॉर्म में लागू राजस्थान 7वां पे-मैट्रिक्स लेवल (L-1 से L-24), मूल वेतन, प्रभावी तिथियाँ या स्लैब चुनें। गणना तुरंत लाइव अपडेट होती है।',
        },
      },
      {
        heading: {
          en: 'Step 2: Review Statutory Breakdown & Verification Checks',
          hi: 'चरण 2: वैधानिक गणना विवरण एवं सत्यापन जांचें',
        },
        body: {
          en: 'Inspect the rupee breakdown, statutory deduction mapping, or Due–Drawn differences to confirm alignment with Rajasthan Finance Department rules.',
          hi: 'रुपये का माहवार/घटकवार विवरण, वैधानिक कटौती स्लैब अथवा देय-आहरित अंतर जांचें।',
        },
      },
      {
        heading: {
          en: `Step 3: Export Bilingual PDF${tool.format === 'XLSX' ? ', Excel (.xlsx)' : ''}${tool.format === 'DOCX' ? ' or Word (.doc)' : ''}`,
          hi: `चरण 3: हिंदी/अंग्रेज़ी PDF${tool.format === 'XLSX' ? ', Excel (.xlsx)' : ''}${tool.format === 'DOCX' ? ' या Word (.doc)' : ''} डाउनलोड करें`,
        },
        body: {
          en: 'Click Export / PDF Preview to inspect your formatted print sheet in English or Hindi before downloading for DDO verification or office records.',
          hi: 'DDO सत्यापन या कार्यालय रिकॉर्ड हेतु डाउनलोड करने से पहले अंग्रेज़ी या हिंदी में स्वरूपित प्रिंट शीट प्रिव्यू करें।',
        },
      },
    ],
    rulesEn: bespoke
      ? [
          bespoke.workedNoteEn,
          'All rupee amounts are rounded to the nearest rupee per Rajasthan Finance Department payroll convention (Math.round); inputs never leave your browser.',
        ]
      : [
          'All rupee amounts are rounded to the nearest rupee per Rajasthan Finance Department payroll convention (Math.round).',
          'Client-side computation guarantees complete privacy: employee IDs and salary figures stay inside your browser session and are never transmitted to external servers.',
        ],
    rulesHi: bespoke
      ? [
          bespoke.workedNoteHi,
          'सभी राशियाँ राजस्थान वित्त विभाग की पेरोल परंपरा (निकटतम रुपये में Math.round) के अनुसार पूर्णांकित होती हैं तथा विवरण केवल आपके ब्राउज़र में रहते हैं।',
        ]
      : [
          'सभी वेतन व एरियर राशियाँ राजस्थान वित्त विभाग की पेरोल परंपरा (निकटतम रुपये में Math.round) के अनुसार पूर्णांकित की जाती हैं।',
          'क्लाइंट-साइड गणना पूर्ण गोपनीयता सुनिश्चित करती है: कर्मचारी विवरण केवल आपके ब्राउज़र में ही रहते हैं।',
        ],
    faqs: bespoke?.faqs ?? [
      {
        question: {
          en: `Are ${tool.title.en} calculations aligned with Rajasthan 7th CPC & IFMS 3.0 rules?`,
          hi: `क्या ${tool.title.hi} की गणना राजस्थान 7वें वेतन आयोग और IFMS 3.0 नियमों के अनुरूप है?`,
        },
        answer: {
          en: 'Yes. Payroll formulas follow RCS (Revised Pay) Rules 2017 (Levels L-1 to L-24), updated DA rates up to 63%, and official RGHS/GPF/SI/HRA slabs. Always cross-check fresh Finance Department circulars for special cases.',
          hi: 'हाँ। पेरोल सूत्र आरसीएस (पुनरीक्षित वेतन) नियम 2017 (L-1 से L-24), 63% तक की अद्यतन DA दरों तथा आधिकारिक RGHS/GPF/SI/HRA स्लैब पर आधारित हैं।',
        },
      },
    ],
    related,
  });
}

function buildPillarContent(slug: PillarSlug): PageRichContent {
  const pillar = getPillarBySlug(slug);
  const spokes = getClusterSpokesForPillar(slug);
  const desk = getSubdomainById(pillar.primarySubdomain);
  const adjacent = pillar.adjacentPillars.map(getPillarBySlug);

  return {
    seoTitle: pillar.seoTitle,
    seoDescription: pillar.seoDescription,
    schemaType: 'CollectionPage',
    readMinutes: 6,
    updatedISO: pillar.updatedISO,
    blogHeadline: {
      en: `${pillar.title.en} — Complete Topic Architecture & Official Workflow Guide`,
      hi: `${pillar.title.hi} — संपूर्ण विषय संरचना एवं आधिकारिक प्रक्रिया गाइड`,
    },
    overviewParagraphs: {
      en: [
        pillar.heroSummary.en,
        `This Pillar Hub organizes ${spokes.length} verified Rajasthan Education Department utilities, interactive workspaces, calculators, departmental circulars, and bilingual guides across ${pillar.subClusters.length} structured sub-clusters for ${pillar.targetAudience.en}.`,
        `Key statutory authorities & frameworks covered: ${pillar.statutoryEntities.join(', ')}. Every cluster page links back to this pillar and laterally to sibling utilities for zero-friction departmental compliance.`,
      ],
      hi: [
        pillar.heroSummary.hi,
        `यह पिलर हब ${pillar.targetAudience.hi} के लिए ${pillar.subClusters.length} सुव्यवस्थित उप-समूहों में ${spokes.length} सत्यापित राजस्थान शिक्षा विभाग टूल्स, इंटरैक्टिव वर्कस्पेस, कैलकुलेटर, परिपत्र और हिंदी-अंग्रेज़ी गाइड एक स्थान पर जोड़ता है।`,
        `शामिल प्रमुख वैधानिक नियम व पोर्टल: ${pillar.statutoryEntities.join(', ')}। प्रत्येक क्लस्टर पृष्ठ इस पिलर और संबंधित टूल्स से सीधे जुड़ा है।`,
      ],
    },
    prerequisites: {
      en: [
        `Target users: ${pillar.targetAudience.en}.`,
        `Primary workspace desk: ${desk.title.en} (${desk.host}).`,
        'Keep employee Basic Pay / Level, School UDISE code, or ShalaDarpan CSV ready for instant local browser computation.',
      ],
      hi: [
        `उपयोगकर्ता वर्ग: ${pillar.targetAudience.hi}।`,
        `प्रमुख सबडोमेन डेस्क: ${desk.title.hi} (${desk.host})।`,
        'त्वरित ब्राउज़र-आधारित गणना हेतु कार्मिक का मूल वेतन/लेवल, विद्यालय UDISE कोड या शाला दर्पण CSV तैयार रखें।',
      ],
    },
    steps: pillar.subClusters.map((sub, idx) => {
      const subSpokes = spokes.filter((s) => s.subClusterId === sub.id);
      return {
        heading: {
          en: `Sub-Cluster ${idx + 1}: ${sub.title.en} (${subSpokes.length} resources)`,
          hi: `उप-समूह ${idx + 1}: ${sub.title.hi} (${subSpokes.length} संसाधन)`,
        },
        body: {
          en: `${sub.description.en} Includes direct access to ${subSpokes
            .slice(0, 4)
            .map((s) => s.title.en)
            .join(', ')}${subSpokes.length > 4 ? ` and ${subSpokes.length - 4} more tools.` : '.'}`,
          hi: `${sub.description.hi} इसमें ${subSpokes
            .slice(0, 4)
            .map((s) => s.title.hi)
            .join(', ')}${subSpokes.length > 4 ? ` सहित ${subSpokes.length - 4} अन्य टूल्स शामिल हैं।` : ' शामिल हैं।'}`,
        },
      };
    }),
    rulesAndNotes: {
      en: [
        `All ${spokes.length} cluster pages under Pillar ${pillar.number} execute 100% locally inside your browser with zero server upload of school or employee data.`,
        'Always verify final submissions against the latest Rajasthan Finance Department, Bikaner Directorate, or ShalaDarpan official circulars.',
      ],
      hi: [
        `पिलर ${pillar.number} के अंतर्गत सभी ${spokes.length} क्लस्टर पृष्ठ 100% आपके ब्राउज़र में लोकल चलते हैं—कोई भी डेटा सर्वर पर अपलोड नहीं होता।`,
        'अंतिम विभागीय प्रविष्टि से पूर्व नवीनतम राजस्थान वित्त विभाग, निदेशालय बीकानेर अथवा शाला दर्पण आदेशों से मिलान अवश्य करें।',
      ],
    },
    faqs: pillar.faqs,
    seedComments: [
      {
        id: `seed-pillar-${pillar.slug}`,
        author: 'Rajendra Sharma',
        role: { en: 'Principal / PEEO', hi: 'प्रधानाचार्य / पीईईओ' },
        district: 'Jaipur',
        category: 'feedback',
        dateISO: pillar.updatedISO,
        text: {
          en: `Having all ${spokes.length} ${pillar.shortTitle.en} tools organized in one Pillar Hub saves substantial time during monthly inspections and bill verification.`,
          hi: `${pillar.shortTitle.hi} के सभी ${spokes.length} टूल्स एक पिलर हब में मिलने से मासिक बिल सत्यापन व पीईईओ कार्यों में काफी समय बचता है।`,
        },
        helpful: 14,
      },
    ],
    relatedLinks: [
      {
        label: { en: 'Full Topical Map & Coverage', hi: 'संपूर्ण टॉपिकल मैप व कवरेज' },
        href: getTopicalMapHref(),
        tag: { en: 'Topical Map', hi: 'टॉपिकल मैप' },
      },
      {
        label: desk.title,
        href: getSubdomainHref(desk.id),
        tag: { en: desk.host.replace('.shalasahayak.in', '').toUpperCase(), hi: desk.navLabel.hi },
      },
      ...adjacent.map((adj) => ({
        label: adj.shortTitle,
        href: getPillarHref(adj.slug),
        tag: { en: `Pillar ${adj.number}`, hi: `पिलर ${adj.number}` },
      })),
    ],
  };
}

function buildTopicalMapContent(): PageRichContent {
  const totalSpokes = PILLAR_TOPICS.reduce(
    (sum, p) => sum + getClusterSpokesForPillar(p.slug).length,
    0
  );

  return {
    seoTitle: {
      en: 'Topical Authority Map, 7 Pillars & Complete Route Coverage | ShalaSahayak.in',
      hi: 'टॉपिकल अथॉरिटी मैप, 7 पिलर एवं संपूर्ण पोर्टल कवरेज | शाला सहायक',
    },
    seoDescription: {
      en: `Explore ShalaSahayak.in's complete Pillar-Cluster topical map covering all 7 Rajasthan Education pillars, ${totalSpokes} cluster tools/guides, 0 orphan pages, and AI/crawler discovery files.`,
      hi: `शाला सहायक का संपूर्ण पिलर-क्लस्टर टॉपिकल मैप देखें—7 प्रमुख राजस्थान शिक्षा पिलर, ${totalSpokes} क्लस्टर टूल्स व गाइड, 0 ऑर्फ़न पेज तथा Sitemap/LLMs.txt।`,
    },
    schemaType: 'CollectionPage',
    readMinutes: 5,
    updatedISO: '2026-12-14',
    blogHeadline: {
      en: 'ShalaSahayak.in Topical Authority Architecture: 7 Pillars, Cluster Spokes & Internal Link Graph',
      hi: 'शाला सहायक टॉपिकल अथॉरिटी संरचना: 7 पिलर, क्लस्टर टूल्स व आंतरिक लिंक नेटवर्क',
    },
    overviewParagraphs: {
      en: [
        `ShalaSahayak.in organizes every Rajasthan government school administration tool, 7th & 8th CPC payroll calculator, IFMS 3.0 audit sheet, RBSE exam utility, Shivira Panchang calendar, and departmental guide into 7 authoritative Pillar Pages and ${totalSpokes} Cluster Spokes.`,
        'Every cluster page maintains bidirectional internal links: upward to its parent Pillar Hub, laterally to 6 related sibling resources, and across adjacent Pillars—guaranteeing 100% topical coverage, zero orphan pages, and shallow crawl depth (≤ 2 clicks from the home hub).',
      ],
      hi: [
        `शाला सहायक राजस्थान राजकीय विद्यालय प्रशासन, 7वां-8वां वेतन आयोग कैलकुलेटर, IFMS 3.0 ऑडिट, RBSE परीक्षा व्यवस्था, शिविरा पंचांग व विभागीय गाइड को 7 मुख्य पिलर पृष्ठों और ${totalSpokes} क्लस्टर संसाधनों में संगठित करता है।`,
        'प्रत्येक पृष्ठ अपने पैरेंट पिलर और 6 संबंधित टूल्स से द्वि-दिशात्मक रूप से जुड़ा है—जिससे 100% टॉपिकल कवरेज और शून्य ऑर्फ़न पेज सुनिश्चित होते हैं।',
      ],
    },
    prerequisites: {
      en: [
        'Use the Pillar cards above to jump directly to any Rajasthan Education topic cluster.',
        'Search engines and AI assistants can inspect /sitemap.xml, /robots.txt, /llms.txt, /llms-full.txt, and /ai-catalog.json.',
      ],
      hi: [
        'किसी भी राजस्थान शिक्षा विषय पर सीधे जाने के लिए ऊपर दिए गए पिलर कार्ड का उपयोग करें।',
        'सर्च इंजन व AI डिस्कवरी हेतु /sitemap.xml, /robots.txt, /llms.txt, /llms-full.txt व /ai-catalog.json उपलब्ध हैं।',
      ],
    },
    steps: PILLAR_TOPICS.map((pillar) => ({
      heading: {
        en: `Pillar ${pillar.number}: ${pillar.shortTitle.en}`,
        hi: `पिलर ${pillar.number}: ${pillar.shortTitle.hi}`,
      },
      body: {
        en: `${pillar.heroSummary.en} (${getClusterSpokesForPillar(pillar.slug).length} linked cluster pages).`,
        hi: `${pillar.heroSummary.hi} (${getClusterSpokesForPillar(pillar.slug).length} जुड़े क्लस्टर पृष्ठ)।`,
      },
    })),
    rulesAndNotes: {
      en: [
        'Every URL listed in the Topical Map is pre-rendered with a unique clean canonical URL (Hindi-first hi-IN), Open Graph metadata, and Schema.org JSON-LD.',
        'Machine-readable AI discovery endpoints (/llms.txt, /llms-full.txt, /ai-catalog.json) stay automatically synchronized with the live portal catalog.',
      ],
      hi: [
        'टॉपिकल मैप में सूचीबद्ध प्रत्येक URL में विशिष्ट स्वच्छ कैनोनिकल टैग (हिंदी-प्रथम hi-IN), Open Graph और Schema.org JSON-LD शामिल हैं।',
        'AI डिस्कवरी फ़ाइलें (/llms.txt, /llms-full.txt, /ai-catalog.json) लाइव पोर्टल कैटलॉग के साथ स्वतः सिंक रहती हैं।',
      ],
    },
    faqs: [
      {
        question: {
          en: 'How are ShalaSahayak.in tools organized into Pillars and Clusters?',
          hi: 'शाला सहायक के टूल्स पिलर और क्लस्टर में कैसे विभाजित हैं?',
        },
        answer: {
          en: `All ${totalSpokes} desks, interactive workspaces, 67+ employee utilities, calculators, circulars, and guides are grouped into 7 core Rajasthan Education Pillars—Salary & Pay Matrix, PEEO Administration, IFMS/DDO Audit, RBSE Exams, Shivira Panchang, ShalaDarpan/UDISE Digital Tools, and Student Welfare/MDM/RSR Rules.`,
          hi: `सभी ${totalSpokes} डेस्क, वर्कस्पेस, 67+ कर्मचारी टूल्स, कैलकुलेटर, परिपत्र व गाइड 7 मुख्य राजस्थान शिक्षा पिलर में विभाजित हैं—वेतन व पे-मैट्रिक्स, पीईईओ प्रशासन, IFMS/DDO ऑडिट, RBSE परीक्षा, शिविरा पंचांग, शाला दर्पण डिजिटल टूल्स और विद्यार्थी कल्याण/MDM/RSR नियम।`,
        },
      },
      {
        question: {
          en: 'Does ShalaSahayak.in publish llms.txt and structured sitemaps for search engines and AI systems?',
          hi: 'क्या शाला सहायक सर्च इंजन व AI के लिए llms.txt और संरचित साइटमैप उपलब्ध कराता है?',
        },
        answer: {
          en: 'Yes. ShalaSahayak.in serves /sitemap.xml, /robots.txt, /rss.xml, /llms.txt, /llms-full.txt, and /ai-catalog.json directly at the site root.',
          hi: 'हाँ। शाला सहायक रूट पर /sitemap.xml, /robots.txt, /rss.xml, /llms.txt, /llms-full.txt और /ai-catalog.json उपलब्ध कराता है।',
        },
      },
    ],
    seedComments: [
      {
        id: 'seed-topical-map',
        author: 'Mahesh Choudhary',
        role: { en: 'Senior Teacher & ICT Incharge', hi: 'वरिष्ठ अध्यापक एवं ICT प्रभारी' },
        district: 'Sikar',
        category: 'feedback',
        dateISO: '2026-12-14',
        text: {
          en: 'The Topical Map makes it effortless to locate any Rajasthan school rule, DA arrear sheet, or ShalaDarpan tool within two clicks.',
          hi: 'टॉपिकल मैप की मदद से कोई भी राजस्थान विद्यालय नियम, DA एरियर शीट या शाला दर्पण टूल दो क्लिक में मिल जाता है।',
        },
        helpful: 11,
      },
    ],
    relatedLinks: PILLAR_TOPICS.map((p) => ({
      label: p.shortTitle,
      href: getPillarHref(p.slug),
      tag: { en: `Pillar ${p.number}`, hi: `पिलर ${p.number}` },
    })),
  };
}

function buildComparisonContent(slug: ComparisonSlug): PageRichContent {
  const comp = getComparisonBySlug(slug);
  const pillar = getPillarBySlug(comp.parentPillar);

  return {
    seoTitle: comp.seoTitle,
    seoDescription: comp.seoDescription,
    schemaType: 'Article',
    readMinutes: 6,
    updatedISO: comp.updatedISO,
    blogHeadline: comp.title,
    overviewParagraphs: {
      en: [
        comp.executiveVerdict.en,
        `Score summary: ${comp.optionA.name.en} (${comp.optionA.score}/10) vs ${comp.optionB.name.en} (${comp.optionB.score}/10). ${comp.fairnessDisclosure.en}`,
      ],
      hi: [
        comp.executiveVerdict.hi,
        `स्कोर सारांश: ${comp.optionA.name.hi} (${comp.optionA.score}/10) बनाम ${comp.optionB.name.hi} (${comp.optionB.score}/10)। ${comp.fairnessDisclosure.hi}`,
      ],
    },
    prerequisites: {
      en: [
        `Best for ${comp.optionA.name.en}: ${comp.optionA.bestFor.en}`,
        `Best for ${comp.optionB.name.en}: ${comp.optionB.bestFor.en}`,
        `Primary statutory references: ${comp.citations.map((c) => `${c.label} (${c.authority})`).join('; ')}.`,
      ],
      hi: [
        `${comp.optionA.name.hi} किसके लिए उपयुक्त: ${comp.optionA.bestFor.hi}`,
        `${comp.optionB.name.hi} किसके लिए उपयुक्त: ${comp.optionB.bestFor.hi}`,
        `प्रमुख संदर्भ: ${comp.citations.map((c) => `${c.label} (${c.authority})`).join('; ')}।`,
      ],
    },
    steps: comp.matrix.map((row) => ({
      heading: {
        en: `${row.criterion.en} (${row.weight}% weight)`,
        hi: `${row.criterion.hi} (${row.weight}% भार)`,
      },
      body: {
        en: `${comp.optionA.name.en}: ${row.optionAValue.en} (${row.scoreA}/10) vs ${comp.optionB.name.en}: ${row.optionBValue.en} (${row.scoreB}/10). Source: ${row.sourceNote.en}.`,
        hi: `${comp.optionA.name.hi}: ${row.optionAValue.hi} (${row.scoreA}/10) बनाम ${comp.optionB.name.hi}: ${row.optionBValue.hi} (${row.scoreB}/10)। स्रोत: ${row.sourceNote.hi}।`,
      },
    })),
    rulesAndNotes: {
      en: [
        comp.fairnessDisclosure.en,
        `Verified against ${comp.citations.map((c) => c.authority).join(' & ')}.`,
      ],
      hi: [
        comp.fairnessDisclosure.hi,
        `${comp.citations.map((c) => c.authority).join(' एवं ')} के संदर्भों से सत्यापित।`,
      ],
    },
    faqs: comp.faqs,
    seedComments: [
      {
        id: `seed-comp-${comp.slug}`,
        author: 'Suresh Meena',
        role: { en: 'Lecturer / DDO Assistant', hi: 'व्याख्याता / DDO सहायक' },
        district: 'Kota',
        category: 'feedback',
        dateISO: comp.updatedISO,
        text: {
          en: `Clear side-by-side comparison with actual Rajasthan rule citations—very helpful before preparing bills and annual tax planning.`,
          hi: `राजस्थान नियमों के प्रमाणिक संदर्भ सहित स्पष्ट तुलना—बिल तैयारी व वार्षिक योजना में अत्यंत उपयोगी।`,
        },
        helpful: 16,
      },
    ],
    relatedLinks: [
      {
        label: comp.primaryCta.label,
        href: comp.primaryCta.href,
        tag: { en: 'Live Tool', hi: 'लाइव टूल' },
      },
      {
        label: pillar.shortTitle,
        href: getPillarHref(pillar.slug),
        tag: { en: `Pillar ${pillar.number}`, hi: `पिलर ${pillar.number}` },
      },
      ...COMPARISON_PAGES.filter((c) => c.slug !== comp.slug).map((c) => ({
        label: c.shortTitle,
        href: getComparisonHref(c.slug),
        tag: { en: 'Compare', hi: 'तुलना' },
      })),
    ],
  };
}

function buildClusterMapContent(): PageRichContent {
  return {
    seoTitle: {
      en: 'Interactive Semantic Cluster Map, Keyword Universe & Live SEO/GEO Audit | ShalaSahayak',
      hi: 'इंटरैक्टिव क्लस्टर मैप, कीवर्ड यूनिवर्स एवं लाइव SEO/GEO ऑडिट | शाला सहायक',
    },
    seoDescription: {
      en: 'Visual Hub-and-Spoke semantic cluster map for ShalaSahayak.in: 7 Pillars, 4 Comparisons, 84+ expanded keywords, 7x7 internal link matrix, Hreflang, Schema & GEO citability audit.',
      hi: 'शाला सहायक का इंटरैक्टिव हब-एंड-स्पोक क्लस्टर मैप: 7 पिलर, 4 तुलना पृष्ठ, 84+ विस्तारित कीवर्ड, 7x7 आंतरिक लिंक मैट्रिक्स, Hreflang व GEO साइटेबिलिटी ऑडिट।',
    },
    schemaType: 'CollectionPage',
    readMinutes: 5,
    updatedISO: '2026-12-14',
    blogHeadline: {
      en: 'ShalaSahayak.in Semantic Cluster Map, Internal Link Matrix & Technical SEO/GEO Verification',
      hi: 'शाला सहायक सेमेंटिक क्लस्टर मैप, आंतरिक लिंक मैट्रिक्स एवं तकनीकी SEO/GEO सत्यापन',
    },
    overviewParagraphs: {
      en: [
        'This interactive /cluster-map hub visualizes ShalaSahayak.in’s Hub-and-Spoke architecture across 7 Authority Pillars, 4 fair Comparison pages, and 120+ Rajasthan school and employee utilities.',
        'Every route is continuously audited for Sitemaps.org compliance (<50k URLs, zero deprecated priority/changefreq tags), single clean HTTPS Hindi-first canonical alignment, Schema.org JSON-LD, thin-content prevention, and AI/GEO citability.',
      ],
      hi: [
        'यह इंटरैक्टिव /cluster-map पृष्ठ शाला सहायक के 7 पिलर, 4 तुलना पृष्ठ और 120+ राजस्थान शिक्षा टूल्स की हब-एंड-स्पोक संरचना दर्शाता है।',
        'प्रत्येक पृष्ठ की Sitemaps.org शुद्धता, एकल स्वच्छ HTTPS हिंदी-प्रथम कैनोनिकल, Schema.org JSON-LD और GEO साइटेबिलिटी हेतु नियमित जांच होती है।',
      ],
    },
    prerequisites: {
      en: [
        'Click any Pillar node in the Hub-and-Spoke SVG graph to inspect its sub-clusters and linked tools.',
        'Filter the 84+ expanded keyword table by search intent (transactional, informational, commercial, navigational).',
      ],
      hi: [
        'उप-समूह और जुड़े टूल्स देखने के लिए हब-एंड-स्पोक SVG ग्राफ़ में किसी भी पिलर नोड पर क्लिक करें।',
        '84+ विस्तारित कीवर्ड तालिका को सर्च इंटेंट के अनुसार फ़िल्टर करें।',
      ],
    },
    steps: [
      {
        heading: { en: 'Step 1: Explore the Hub-and-Spoke SVG Cluster Graph', hi: 'चरण 1: हब-एंड-स्पोक SVG क्लस्टर ग्राफ़ देखें' },
        body: { en: 'Select any of the 7 Authority Pillars to inspect bidirectional links, spoke counts, and adjacent pillar relationships.', hi: 'द्वि-दिशात्मक लिंक व उप-समूह देखने के लिए किसी भी पिलर नोड का चयन करें।' },
      },
      {
        heading: { en: 'Step 2: Verify Technical SEO, Hreflang & GEO Citability', hi: 'चरण 2: तकनीकी SEO, Hreflang व GEO साइटेबिलिटी जांचें' },
        body: { en: 'Review real-time route coverage (100%), zero orphan status, thin-content gate, and schema completeness across all routes.', hi: '100% रूट कवरेज, शून्य ऑर्फ़न पेज, थिन-कंटेंट सुरक्षा और स्कीमा पूर्णता की जांच करें।' },
      },
    ],
    rulesAndNotes: {
      en: [
        'All XML sitemaps exclude deprecated <priority> and <changefreq> tags and enforce strict RFC 3986 percent-encoding.',
        'Every page ships a single clean extensionless Hindi-first HTTPS canonical URL without duplicate /hi or /en directories.',
      ],
      hi: [
        'सभी XML साइटमैप में पुराने <priority> व <changefreq> टैग हटा दिए गए हैं और RFC 3986 URL एन्कोडिंग लागू है।',
        'प्रत्येक पृष्ठ पर बिना /hi या /en डुप्लीकेट के एकल स्वच्छ हिंदी-प्रथम HTTPS कैनोनिकल संरेखित है।',
      ],
    },
    faqs: [
      {
        question: { en: 'How does /cluster-map differ from /topical-map?', hi: '/cluster-map और /topical-map में क्या अंतर है?' },
        answer: { en: '/topical-map is the directory of all 7 Pillars and their Cluster Spokes, while /cluster-map adds an interactive Hub-and-Spoke SVG graph, 7x7 internal link matrix, 84+ expanded keyword intent table, and live technical/GEO audit.', hi: '/topical-map सभी 7 पिलर व क्लस्टर टूल्स की निर्देशिका है, जबकि /cluster-map इंटरैक्टिव SVG ग्राफ़, 7x7 आंतरिक लिंक मैट्रिक्स, 84+ कीवर्ड इंटेंट तालिका और लाइव SEO/GEO ऑडिट प्रदान करता है।' },
      },
    ],
    seedComments: [],
    relatedLinks: [
      {
        label: { en: 'Topical Authority Map', hi: 'टॉपिकल अथॉरिटी मैप' },
        href: getTopicalMapHref(),
        tag: { en: 'Directory', hi: 'निर्देशिका' },
      },
      ...COMPARISON_PAGES.map((c) => ({
        label: c.shortTitle,
        href: getComparisonHref(c.slug),
        tag: { en: 'Compare', hi: 'तुलना' },
      })),
    ],
  };
}

function buildNotFoundContent(missingPath: string): PageRichContent {
  return {
    seoTitle: {
      en: 'Page Not Found (404) | ShalaSahayak',
      hi: 'पृष्ठ उपलब्ध नहीं (404) | शाला सहायक',
    },
    seoDescription: {
      en: 'The requested ShalaSahayak page could not be found. Browse Rajasthan teacher calculators, DA arrear sheets, IFMS 3.0 tools, and Shivira guides from Main Hub.',
      hi: 'वांछित शाला सहायक पृष्ठ उपलब्ध नहीं है। मुख्य केंद्र से राजस्थान शिक्षक कैलकुलेटर, DA एरियर शीट, IFMS 3.0 टूल्स और शिविरा गाइड देखें।',
    },
    schemaType: 'WebPage',
    readMinutes: 1,
    updatedISO: '2026-12-04',
    blogHeadline: {
      en: `Page Not Found: ${missingPath || '/404'}`,
      hi: `पृष्ठ उपलब्ध नहीं मिला: ${missingPath || '/404'}`,
    },
    overviewParagraphs: {
      en: ['The URL you visited does not match an active ShalaSahayak page. Use the quick links below to reach our Rajasthan Education calculators, order makers, and topical hubs.'],
      hi: ['आपने जो लिंक खोला है वह शाला सहायक पर उपलब्ध नहीं है। नीचे दिए गए लिंक से हमारे राजस्थान शिक्षा कैलकुलेटर, आदेश मेकर और गाइड खोलें।'],
    },
    prerequisites: { en: [], hi: [] },
    steps: [],
    rulesAndNotes: { en: [], hi: [] },
    faqs: [],
    seedComments: [],
    relatedLinks: [
      { label: { en: 'Main Hub Home', hi: 'मुख्य केंद्र' }, href: '/', tag: { en: 'Home', hi: 'होम' } },
      { label: { en: '67+ Employee Utility Suite', hi: '67+ कर्मचारी सूट' }, href: getWorkspaceHref('employee-suite'), tag: { en: 'Suite', hi: 'सूट' } },
      { label: { en: '8th Pay Commission Calculator', hi: '8वां वेतन कैलकुलेटर' }, href: getWorkspaceHref('eighth-cpc'), tag: { en: 'Salary', hi: 'वेतन' } },
      { label: { en: 'Topical Authority Map', hi: 'टॉपिकल मैप' }, href: getTopicalMapHref(), tag: { en: 'Map', hi: 'मैप' } },
    ],
  };
}

function buildAppsContent(): PageRichContent {
  return {
    seoTitle: {
      en: 'ShalaSahayak Mobile App (PWA) & Play Store | Offline MDM',
      hi: 'शाला सहायक मोबाइल ऐप (PWA) डाउनलोड | ऑफ़लाइन MDM व स्कूल टूल्स',
    },
    seoDescription: {
      en: 'Install ShalaSahayak mobile PWA app free for Android & iOS: offline 4-input MDM & Bal Gopal register, stock, UC PDF, DA 63%, GA-55 & Shivira 2026-27.',
      hi: 'शाला सहायक निःशुल्क मोबाइल ऐप (PWA) डाउनलोड करें: ऑफ़लाइन MDM व बाल गोपाल गणना, स्टॉक रजिस्टर, मासिक UC PDF, DA 63% व शिविरा पंचांग।',
    },
    schemaType: 'WebApplication',
    readMinutes: 4,
    updatedISO: '2026-12-31',
    blogHeadline: {
      en: 'ShalaSahayak Mobile App (PWA) & Upcoming Play Store Android App',
      hi: 'शाला सहायक मोबाइल ऐप (PWA) एवं आगामी Google Play Store ऐप',
    },
    overviewParagraphs: {
      en: [
        'ShalaSahayak Mobile App is a lightweight (<2 MB), offline-first Progressive Web App (PWA) built specifically for Rajasthan government school teachers, Poshahar Prabhari, Principals, and PEEOs.',
        'Inspired by everyday rural school register needs, it simplifies daily PM POSHAN (MDM) & Bal Gopal Milk Powder entries into 4 numbers, maintains stock balances locally on your phone with zero server uploads, and keeps DA arrears, GA-55 tax, official formats, and Shivira 2026-27 one tap away.',
      ],
      hi: [
        'शाला सहायक मोबाइल ऐप राजस्थान के राजकीय शिक्षकों, पोषाहार प्रभारियों, प्रधानाचार्यों व PEEO के लिए निर्मित हल्का (<2 MB) व ऑफ़लाइन-सक्षम PWA ऐप है।',
        'यह रोज़ बस 4 संख्याओं से MDM व बाल गोपाल दूध गणना, स्टॉक रजिस्टर, मासिक बिल/UC, DA 60-63% एरियर, GA-55 आयकर और शिविरा पंचांग को बिना इंटरनेट आपके मोबाइल में 100% सुरक्षित रखता है।',
      ],
    },
    prerequisites: {
      en: ['Android Chrome, Edge, or iPhone Safari browser', 'Less than 2 MB free storage'],
      hi: ['Android Chrome, Edge या iPhone Safari ब्राउज़र', '2 MB से भी कम खाली स्थान'],
    },
    steps: [
      {
        heading: { en: 'Open shalasahayak.in/apps', hi: 'shalasahayak.in/apps खोलें' },
        body: {
          en: 'Visit the dedicated ShalaSahayak Mobile App page on Chrome (Android) or Safari (iPhone).',
          hi: 'अपने मोबाइल में Chrome (Android) या Safari (iPhone) पर शाला सहायक ऐप पेज खोलें।',
        },
      },
      {
        heading: { en: 'Tap Install PWA App', hi: 'Install PWA App बटन दबाएँ' },
        body: {
          en: 'Approve the Add to Home Screen prompt so ShalaSahayak launches full-screen like a native app.',
          hi: 'Add to Home Screen या Install App चुनें ताकि यह फ़ोन की स्क्रीन पर स्वतंत्र ऐप की तरह जुड़े।',
        },
      },
      {
        heading: { en: 'Back Up Weekly Locally', hi: 'सप्ताह में एक बार बैकअप लें' },
        body: {
          en: 'Export your JSON Master Backup to WhatsApp or Google Drive anytime before changing phones.',
          hi: 'फ़ोन बदलने से पूर्व मास्टर बैकअप फ़ाइल को अपने WhatsApp या Google Drive में सहेज लें।',
        },
      },
    ],
    rulesAndNotes: {
      en: [
        'All MDM stock, salary, and school profile entries stay 100% inside your device browser storage.',
        'Full native Android APK on Google Play Store is currently under final development and testing.',
        'Always cross-verify final bills and UCs against current Rajasthan Education & Finance Department circulars.',
      ],
      hi: [
        'सभी MDM स्टॉक, वेतन व विद्यालय रिकॉर्ड 100% आपके फ़ोन में ही सुरक्षित रहते हैं।',
        'पूर्ण Google Play Store Android ऐप जल्द लॉन्च किया जा रहा है।',
        'अंतिम बिल व UC जमा करने से पूर्व विभागीय परिपत्र से अवश्य मिलान करें।',
      ],
    },
    faqs: [
      {
        question: {
          en: 'Is ShalaSahayak Mobile App free to install?',
          hi: 'क्या शाला सहायक मोबाइल ऐप निःशुल्क है?',
        },
        answer: {
          en: 'Yes, the PWA installs free on Android, iOS, and Desktop without requiring any login or fee.',
          hi: 'हाँ, यह Android, iPhone व कंप्यूटर पर बिना किसी लॉगिन या शुल्क के निःशुल्क इंस्टॉल होता है।',
        },
      },
    ],
    seedComments: [],
    relatedLinks: [
      { href: '/mdm-pm-poshan-calculator', label: { en: 'MDM & PM POSHAN Calculator', hi: 'MDM पोषाहार कैलकुलेटर' }, tag: { en: 'Calculator', hi: 'कैलकुलेटर' } },
      { href: '/portals', label: { en: 'Rajasthan Portals Launcher', hi: 'राज पोर्टल लॉन्चर' }, tag: { en: 'Portals', hi: 'पोर्टल' } },
      { href: '/calculators', label: { en: 'All Calculators', hi: 'सभी कैलकुलेटर' }, tag: { en: 'Hub', hi: 'हब' } },
      { href: '/formats', label: { en: 'All Official Formats', hi: 'सभी प्रपत्र व फॉर्मेट' }, tag: { en: 'Formats', hi: 'प्रपत्र' } },
    ],
  };
}

function buildOrdersContent(): PageRichContent {
  return {
    seoTitle: {
      en: 'Rajasthan Govt Orders, Circulars & PDF Archive | ShalaSahayak',
      hi: 'राजस्थान राजकीय आदेश, परिपत्र एवं PDF संग्रह | शाला सहायक',
    },
    seoDescription: {
      en: 'Search and download latest Rajasthan Education, Finance, IFMS 3.0, DA, MDM, and IPR 2027 government orders and departmental circulars.',
      hi: 'राजस्थान शिक्षा विभाग, वित्त विभाग, IFMS 3.0, DA, MDM एवं IPR 2027 के नवीनतम आदेश व परिपत्र खोजें और PDF डाउनलोड करें।',
    },
    blogHeadline: {
      en: 'Rajasthan Govt. Orders & Circulars',
      hi: 'राजस्थान राजकीय आदेश एवं परिपत्र',
    },
    schemaType: 'CollectionPage',
    updatedISO: '2027-01-01',
    readMinutes: 3,
    prerequisites: {
      en: ['Department name or circular subject keyword'],
      hi: ['विभाग का नाम या आदेश का विषय'],
    },
    overviewParagraphs: {
      en: ['Search verified Rajasthan Education Department, Finance, IFMS 3.0, and DoP circulars including IPR 2027 online submission PDF.'],
      hi: ['राजस्थान शिक्षा, वित्त, IFMS 3.0 एवं कार्मिक विभाग (IPR 2027 सहित) के महत्वपूर्ण आदेश व परिपत्र खोजें।'],
    },
    steps: [
      {
        heading: { en: 'Filter by Department', hi: 'विभाग चुनें' },
        body: { en: 'Choose Finance, Service/DA, MDM, Shivira, or Exams.', hi: 'वित्त, सेवा/DA, MDM, शिविरा या परीक्षा फ़िल्टर चुनें।' },
      },
    ],
    rulesAndNotes: {
      en: ['Always verify final submission deadlines on the official Rajasthan portal.'],
      hi: ['अंतिम तिथि एवं आदेश की पुष्टि आधिकारिक सरकारी पोर्टल पर अवश्य करें।'],
    },
    faqs: [
      {
        question: { en: 'Where can I download IPR 2027 circular PDF?', hi: 'IPR 2027 आदेश PDF कहाँ से डाउनलोड करें?' },
        answer: { en: 'It is pinned at the top of the ShalaSahayak Orders page with direct PDF download and step-by-step guide.', hi: 'यह शाला सहायक आदेश पेज पर सबसे ऊपर सीधे PDF डाउनलोड व गाइड के साथ उपलब्ध है।' },
      },
    ],
    seedComments: [],
    relatedLinks: [
      { href: '/portals', label: { en: 'Rajasthan Portals', hi: 'राज पोर्टल' }, tag: { en: 'Portals', hi: 'पोर्टल' } },
      { href: '/blogs', label: { en: 'Blogs & Guides', hi: 'ब्लॉग व गाइड' }, tag: { en: 'Blogs', hi: 'ब्लॉग' } },
    ],
  };
}

function buildProfileContent(): PageRichContent {
  return {
    seoTitle: {
      en: 'My Workspace & School Profile | ShalaSahayak',
      hi: 'मेरा वर्कस्पेस एवं विद्यालय प्रोफ़ाइल | शाला सहायक',
    },
    seoDescription: {
      en: 'Save teacher or school admin details locally for instant autofill across ShalaSahayak tools with full JSON import/export backup.',
      hi: 'शिक्षक या विद्यालय एडमिन विवरण स्थानीय रूप से सेव करें और सभी टूल्स में ऑटो-फ़िल व JSON बैकअप का लाभ लें।',
    },
    blogHeadline: {
      en: 'My Profile & Workspace',
      hi: 'मेरा प्रोफ़ाइल व वर्कस्पेस',
    },
    schemaType: 'WebPage',
    updatedISO: '2027-01-01',
    readMinutes: 2,
    prerequisites: {
      en: ['Teacher or school name (saved locally in browser)'],
      hi: ['शिक्षक या विद्यालय का नाम (केवल आपके ब्राउज़र में सुरक्षित)'],
    },
    overviewParagraphs: {
      en: ['Switch between Individual Teacher mode and School Admin mode with employee/student rosters stored purely in your browser.'],
      hi: ['व्यक्तिगत शिक्षक व विद्यालय एडमिन मोड के बीच चुनें। सारा डेटा केवल आपके ब्राउज़र में सुरक्षित रहता है।'],
    },
    steps: [
      {
        heading: { en: 'Enter Your Name & School', hi: 'नाम व विद्यालय जोड़ें' },
        body: { en: 'Saved details appear on the Home hero banner and autofill supported tools.', hi: 'सेव विवरण होमपेज बैनर और सभी उपयोगी टूल्स में अपने-आप भर जाता है।' },
      },
    ],
    rulesAndNotes: {
      en: ['Data stays on your device until browser cache is cleared. Export a JSON backup regularly.'],
      hi: ['डेटा ब्राउज़र कैश साफ़ होने तक सुरक्षित रहता है। समय-समय पर JSON बैकअप डाउनलोड करें।'],
    },
    faqs: [
      {
        question: { en: 'Is my profile uploaded to any server?', hi: 'क्या मेरा डेटा किसी सर्वर पर अपलोड होता है?' },
        answer: { en: 'No. Everything is saved strictly inside your browser localStorage.', hi: 'नहीं। सब कुछ केवल आपके ब्राउज़र localStorage में सुरक्षित रहता है।' },
      },
    ],
    seedComments: [],
    relatedLinks: [
      { href: '/calculators', label: { en: 'Calculators', hi: 'कैलकुलेटर' }, tag: { en: 'Hub', hi: 'हब' } },
      { href: '/orders', label: { en: 'Orders & Circulars', hi: 'आदेश व परिपत्र' }, tag: { en: 'Orders', hi: 'आदेश' } },
    ],
  };
}

function buildPortalsContent(): PageRichContent {
  return {
    seoTitle: {
      en: 'Rajasthan Govt Portals Launcher | ShalaSahayak',
      hi: 'राजस्थान सरकारी पोर्टल लॉन्चर ऐप | शाला सहायक',
    },
    seoDescription: {
      en: 'Installable one-tap Rajasthan portals launcher: ShalaDarpan (SD1-SD4), Staff Window, Beneficiary, SSO, IFMS 3.0, PayManager, UDISE+ & RGHS.',
      hi: 'राजस्थान के सभी प्रमुख पोर्टल एक क्लिक में: शाला दर्पण (SD1–SD4), स्टाफ विंडो, बेनिफिशियरी, SSO, IFMS 3.0, पे-मैनेजर व UDISE+ मोबाइल ऐप।',
    },
    schemaType: 'CollectionPage',
    readMinutes: 2,
    updatedISO: '2026-12-15',
    blogHeadline: {
      en: 'Rajasthan Govt Portals Launcher — ShalaDarpan, SSO & IFMS',
      hi: 'राजस्थान शिक्षा व कर्मचारी पोर्टल हब (Raj Portals)',
    },
    overviewParagraphs: {
      en: [
        'One-tap mobile-installable launcher for Rajasthan’s highest-searched government portals: ShalaDarpan Main & SD1–SD4 mirrors, Staff Window, Beneficiary / Lado Portal, Rajasthan SSO, IFMS 3.0, PayManager, UDISE+, RGHS, RBSE, RajKaj, and PM POSHAN.',
      ],
      hi: [
        'राजस्थान के सर्वाधिक खोजे जाने वाले सभी राजकीय पोर्टल (शाला दर्पण Main व SD1–SD4, स्टाफ विंडो, बेनिफिशियरी, SSO, IFMS 3.0, पे-मैनेजर, UDISE+, RGHS, RBSE व राजकाज) एक ही इंस्टॉलेबल मोबाइल ऐप पेज पर।',
      ],
    },
    prerequisites: {
      en: ['Official .gov.in portals only', 'Works offline as an installed phone shortcut'],
      hi: ['केवल आधिकारिक .gov.in लिंक', 'फोन होम-स्क्रीन पर इंस्टॉल करने योग्य'],
    },
    steps: [
      {
        heading: { en: '1. Tap Any Official Portal Icon', hi: '1. किसी भी आधिकारिक पोर्टल आइकन पर टैप करें' },
        body: {
          en: 'Open ShalaDarpan School/Staff/Beneficiary, SSO, IFMS 3.0, PayManager, or UDISE+ directly in a secure new tab.',
          hi: 'शाला दर्पण, स्टाफ विंडो, बेनिफिशियरी, SSO, IFMS 3.0 या UDISE+ को सीधे सुरक्षित नए टैब में खोलें।',
        },
      },
      {
        heading: { en: '2. Install Only This Portals Page on Your Phone', hi: '2. केवल इस पोर्टल पेज को फोन पर इंस्टॉल करें' },
        body: {
          en: 'Click "Install on Phone" (or Safari Share → Add to Home Screen) to launch Raj Portals anytime from your phone home screen.',
          hi: '"फोन में इंस्टॉल करें" बटन (या Safari Share → Add to Home Screen) से इस पेज को ऐप के रूप में सेव करें।',
        },
      },
    ],
    rulesAndNotes: {
      en: ['ShalaSahayak never asks for or stores ShalaDarpan/SSO passwords or OTPs.'],
      hi: ['शाला सहायक कभी भी शाला दर्पण/SSO पासवर्ड या OTP नहीं माँगता व न ही सेव करता है।'],
    },
    faqs: [
      {
        qEn: 'Can I install only the Portals page on my Android or iPhone?',
        qHi: 'क्या केवल इस पोर्टल्स पेज को एंड्रॉइड या आईफोन पर इंस्टॉल किया जा सकता है?',
        aEn: 'Yes. The /portals page uses its own scoped web app manifest so installing it opens Raj Portals directly in standalone mode.',
        aHi: 'हाँ। /portals पेज का अलग मैनिफेस्ट है, जिससे इंस्टॉल करने पर सीधे यही पोर्टल लॉन्चर ऐप के रूप में खुलता है।',
      },
    ].map((f) => ({
      question: { en: f.qEn, hi: f.qHi },
      answer: { en: f.aEn, hi: f.aHi },
    })),
    seedComments: [],
    relatedLinks: [
      { label: { en: 'ShalaDarpan School Login & PEEO Module', hi: 'शाला दर्पण स्कूल लॉगिन व PEEO मॉड्यूल' }, href: '/shaladarpan-school-login', tag: { en: 'Portal', hi: 'पोर्टल' } },
      { label: { en: 'ShalaDarpan Staff Window Login', hi: 'स्टाफ विंडो लॉगिन गाइड' }, href: '/shaladarpan-staff-login', tag: { en: 'Portal', hi: 'पोर्टल' } },
      { label: { en: 'ShalaDarpan Beneficiary / Lado', hi: 'बेनिफिशियरी व लाडो पोर्टल' }, href: '/shaladarpan-beneficiary-portal-login', tag: { en: 'Portal', hi: 'पोर्टल' } },
      { label: { en: 'Rajasthan SSO Login Guide', hi: 'राजस्थान SSO लॉगिन गाइड' }, href: '/rajasthan-sso-login', tag: { en: 'Portal', hi: 'पोर्टल' } },
      { label: { en: 'IFMS 3.0 Rajasthan Login', hi: 'IFMS 3.0 राजस्थान लॉगिन' }, href: '/ifms-3-login', tag: { en: 'Portal', hi: 'पोर्टल' } },
      { label: { en: 'UDISE+ Login & APAAR ID', hi: 'UDISE+ लॉगिन व APAAR ID' }, href: '/udise-plus-login', tag: { en: 'Portal', hi: 'पोर्टल' } },
    ],
  };
}

function buildPortalGuideContent(slug: PortalPageSlug): PageRichContent {
  const page = getPortalGuideBySlug(slug) ?? PORTAL_GUIDE_PAGES[0];
  return {
    seoTitle: {
      en: page.seoTitleEn,
      hi: page.seoTitleHi,
    },
    seoDescription: {
      en: page.metaDescriptionEn,
      hi: page.metaDescriptionHi,
    },
    schemaType: 'Article',
    readMinutes: page.readMinutes,
    updatedISO: page.updatedISO,
    blogHeadline: page.headline,
    overviewParagraphs: {
      en: [page.directSummary.en, ...page.sections.flatMap((s) => s.paragraphs.en)],
      hi: [page.directSummary.hi, ...page.sections.flatMap((s) => s.paragraphs.hi)],
    },
    prerequisites: {
      en: [`Official portal: ${page.officialHost}`, page.authority.en],
      hi: [`आधिकारिक पोर्टल: ${page.officialHost}`, page.authority.hi],
    },
    steps: page.loginSteps.map((s) => ({
      heading: s.title,
      body: s.detail,
    })),
    rulesAndNotes: {
      en: [
        `Always confirm ${page.officialHost} in the browser address bar before signing in.`,
        ...page.troubleshooting.map((t) => `${t.issue.en}: ${t.fix.en}`),
      ],
      hi: [
        `लॉगिन से पहले ब्राउज़र एड्रेस बार में ${page.officialHost} अवश्य जाँच लें।`,
        ...page.troubleshooting.map((t) => `${t.issue.hi}: ${t.fix.hi}`),
      ],
    },
    faqs: page.faqs.map((f) => ({
      question: { en: f.qEn, hi: f.qHi },
      answer: { en: f.aEn, hi: f.aHi },
    })),
    seedComments: [],
    relatedLinks: [
      {
        label: { en: 'All Rajasthan Portals Launcher (/portals)', hi: 'सभी पोर्टल लॉन्चर (/portals)' },
        href: '/portals',
        tag: { en: 'App', hi: 'ऐप' },
      },
      ...page.suggestedSlugs.slice(0, 3).map((s) => {
        const rel = getPortalGuideBySlug(s);
        return {
          label: rel ? rel.shortLabel : { en: s, hi: s },
          href: getPortalPageHref(s),
          tag: { en: 'Portal', hi: 'पोर्टल' },
        };
      }),
      ...page.pairedTools.slice(0, 2).map((t) => ({
        label: t.label,
        href: t.href,
        tag: { en: 'Tool', hi: 'टूल' },
      })),
    ],
  };
}

function buildBlogContent(slug: BlogPostSlug): PageRichContent {
  const post = getBlogPostBySlug(slug) ?? BLOG_POSTS[0];
  return {
    seoTitle: {
      en: `${post.seoTitleEn} | ShalaSahayak`,
      hi: `${post.titleHi} | शाला सहायक`,
    },
    seoDescription: {
      en: post.metaDescriptionEn,
      hi: post.metaDescriptionHi,
    },
    schemaType: 'Article',
    readMinutes: post.readMinutes,
    updatedISO: post.updatedISO,
    blogHeadline: {
      en: post.titleEn,
      hi: post.titleHi,
    },
    overviewParagraphs: {
      en: [post.metaDescriptionEn, ...post.sections.map((s) => s.bodyEn)],
      hi: [post.metaDescriptionHi, ...post.sections.map((s) => s.bodyHi)],
    },
    prerequisites: {
      en: [post.officialRef],
      hi: [post.officialRef],
    },
    steps: post.sections.map((s) => ({
      heading: { en: s.headingEn, hi: s.headingHi },
      body: { en: s.bodyEn, hi: s.bodyHi },
    })),
    rulesAndNotes: {
      en: [
        `Official Rule Reference: ${post.officialRef}`,
        'All paired ShalaSahayak calculators run 100% locally in your browser with instant A4 PDF export.',
      ],
      hi: [
        `आधिकारिक संदर्भ: ${post.officialRef}`,
        'सभी संबद्ध शाला सहायक कैलकुलेटर 100% आपके ब्राउज़र में चलते हैं व A4 PDF देते हैं।',
      ],
    },
    faqs: post.faqs.map((f) => ({
      question: { en: f.qEn, hi: f.qHi },
      answer: { en: f.aEn, hi: f.aHi },
    })),
    seedComments: [],
    relatedLinks: [
      {
        label: { en: post.primaryTool.titleEn, hi: post.primaryTool.titleHi },
        href: post.primaryTool.href,
        tag: { en: 'Primary Tool', hi: 'मुख्य टूल' },
      },
      ...post.relatedTools.map((t) => ({
        label: { en: t.titleEn, hi: t.titleHi },
        href: t.href,
        tag: { en: 'Tool', hi: 'टूल' },
      })),
      {
        label: { en: 'All Rajasthan Education Blogs', hi: 'सभी शिक्षा ब्लॉग' },
        href: '/blogs',
        tag: { en: 'Blogs', hi: 'ब्लॉग' },
      },
    ],
  };
}

const HOME_TITLE_EN = 'ShalaSahayak — Rajasthan Teacher, IFMS & ShalaDarpan Tools';
const HOME_DESC_EN =
  'Free Rajasthan Education Department tools for teachers, Principals & PEEOs: 7th/8th CPC salary, DA arrear (60–63%), IFMS 3.0, ShalaDarpan & Shivira PDFs.';

const HOME_TITLE_HI = 'शाला सहायक — राजस्थान शिक्षक, IFMS 3.0 व शालादर्पण टूल्स';
const HOME_DESC_HI =
  'राजस्थान शिक्षकों व पीईईओ हेतु निःशुल्क टूल्स: शालादर्पण, IFMS 3.0, DA 60–63% एरियर, 8वां वेतन, RGHS/GPF स्लैब, शिविरा 2026-27 व MDM।';

const SEO_TITLE_OVERRIDES: Record<string, string> = {
  '/blogs': 'Rajasthan Education Blogs & Guides | ShalaSahayak',
  '/utility/da-arrear-calculator-60-to-63': 'DA Arrear Calculator (60→63% & Custom) | ShalaSahayak',
  '/utility/form-10e-income-tax-relief-section-89-1': 'Form 10E & Section 89(1) Calculator | ShalaSahayak',
  '/utility/ga-55-income-tax-calculator-old-vs-new-regime': 'GA-55 Income Tax FY 2026-27 Calc | ShalaSahayak',
  '/rte-admission-age-calculator': 'Rajasthan RTE 25% Age Calculator | ShalaSahayak',
  '/rajasthan-pension-gratuity-calculator': 'Rajasthan OPS Pension & DCRG Calc | ShalaSahayak',
  '/shivira-working-days-calculator': 'Shivira Working Days & Hours Counter | ShalaSahayak',
  '/promotion-pay-fixation-calculator': 'RSR Promotion Pay Fixation Calc | ShalaSahayak',
  '/school-tc-bonafide-certificate-maker': 'School TC & Bonafide PDF Maker | ShalaSahayak',
  '/local-exam-marksheet-register-maker': 'CCE Exam Marksheet & Register Maker | ShalaSahayak',
  '/rajasthan-hra-rate-checker': 'Rajasthan HRA Rate Checker 10%/20% | ShalaSahayak',
  '/samagra-shiksha-uc-register-maker': 'Samagra Shiksha CSG & SNA UC Maker | ShalaSahayak',
  '/topical-map': 'Topical Map & 7 Education Pillars | ShalaSahayak',
  '/cluster-map': 'Semantic Cluster Map & SEO Audit | ShalaSahayak',
  '/shivira-annual-holidays-pdf': 'Shivira Annual Holidays 2026-27 PDF | ShalaSahayak',
  '/school-timetable-maker': 'Rajasthan School Time Table Maker PDF | ShalaSahayak',
  '/macp-9-18-27-selection-grade-forms': 'MACP 9-18-27 Fixation & Option Forms | ShalaSahayak',
  '/pillar/rajasthan-7th-8th-cpc-salary-arrear': 'Rajasthan 7th/8th CPC & DA Arrear Hub | ShalaSahayak',
  '/pillar/peeo-principal-school-administration': 'PEEO & Principal School Admin Tools | ShalaSahayak',
  '/pillar/ifms-ddo-salary-audit-accounts': 'IFMS 3.0, DDO Accounts & GA-55 Audits | ShalaSahayak',
  '/pillar/rbse-board-local-exam-management': 'RBSE Board Exam Seating & Duty Tools | ShalaSahayak',
  '/pillar/shivira-panchang-academic-calendar': 'Shivira Panchang Dec 2026 & Jan 2027 PDF | ShalaSahayak',
  '/pillar/shaladarpan-udise-digital-school-tools': 'ShalaDarpan, UDISE+ & PDF Tools | ShalaSahayak',
  '/pillar/student-welfare-mdm-schemes-rsr-rules': 'MDM, Student Schemes & RSR 1951 Hub | ShalaSahayak',
  '/guide/shivira-panchang-monthly-school-planning': 'Shivira Panchang Monthly Plan PDF | ShalaSahayak',
  '/guide/shivira-panchang-2026-27-december-sheetkalin-avkash-guide': 'Shivira Panchang 2026-27: Dec–Jan Holidays PDF | ShalaSahayak',
  '/guide/rajasthan-service-rules-rsr-1951-retirement-ops-leave-guide': 'Rajasthan Service Rules RSR 1951 PDF | ShalaSahayak',
  '/guide/staff-window-online-cl-pl-leave': 'ShalaDarpan Staff Window Login & CL/PL | ShalaSahayak',
  '/circular/circ-shivira-december-2026': 'Shivira Dec 2026–Jan 2027 Break PDF | ShalaSahayak',
  '/utility/ifms-3-shala-darpan-monthly-ddo-compliance-guide': 'IFMS 3.0 Login, Salary Slip & DDO PDF | ShalaSahayak',
  '/lado-scholarship-auto-script': 'SD BSP Beneficiary & Lado Portal Tool | ShalaSahayak',
  '/utility/rajasthan-pension-scheme-ops-vs-nps-ups-guide': 'Rajasthan OPS vs NPS & UPS Chart 2027 | ShalaSahayak',
  '/guide/8th-pay-commission-rajasthan-teacher-salary-guide': '8th Pay Teacher Salary Chart 2026-27 | ShalaSahayak',
  '/guide/rghs-slab-opd-ipd-limit-form-probation-rules-rajasthan': 'RGHS Slab & OPD Limit Form PDF 2026 | ShalaSahayak',
  '/guide/ifms-3-ddo-salary-bill-verification': 'IFMS 3.0 Salary Bill Check & DDO PDF | ShalaSahayak',
  '/service-age-retirement-calculator': 'Rajasthan 60-Yr Retirement Calc PDF | ShalaSahayak',
  '/guide/shala-darpan-staff-window-beneficiary-lado-udise-guide': 'ShalaDarpan Staff, BSP & Lado Links | ShalaSahayak',
  '/8th-pay-commission-salary-calculator': '8th Pay Salary Calculator Rajasthan | ShalaSahayak',
  '/about-us': 'About ShalaSahayak & Editorial Policy | ShalaSahayak',
  '/privacy-policy': 'Privacy Policy & Cookie Disclosure | ShalaSahayak',
  '/terms-of-use': 'Terms of Use & Reference Policy | ShalaSahayak',
  '/disclaimer': 'Independent Platform Disclaimer | ShalaSahayak',
  '/contact-us': 'Contact Us & Editorial Support Desk | ShalaSahayak',
  '/shaladarpan-tools': 'ShalaDarpan All Server SD1–SD5 Links | ShalaSahayak',
  '/exam-percentage-cce-grade-calculator': 'CCE Grade, 600 Marks % & RBSE Calc | ShalaSahayak',
  '/da-order-rajasthan-ifms-salary-slip': 'DA Order 60–63% PDF & Arrear Sheet | ShalaSahayak',
  '/rajasthan-7th-pay-salary-calculator': 'Rajasthan 7th Pay & 63% DA Salary Calc | ShalaSahayak',
  '/shivira-calendar': 'Shivira Panchang 2026-27 Jan PDF | ShalaSahayak',
  '/guide/mdm-monthly-report-reconciliation': 'PM POSHAN MDM Rate 2026 & Report PDF | ShalaSahayak',
  '/utility/slabs-deductions-summary-guide': 'RGHS, GPF-2004, SI & GPA Slabs PDF | ShalaSahayak',
  '/utility/rghs-opd-ipd-limits-empanelled-hospitals-guide': 'RGHS OPD/IPD Limit & Hospital List | ShalaSahayak',
  '/utility/salary-audit-ga-55': 'IFMS 3.0 Payslip, GA-55 & GPF Audit | ShalaSahayak',
  '/utility/ga-55-income-tax-calculation-form': 'GA-55 Blank Format PDF & Tax Calc | ShalaSahayak',
};

const SEO_TITLE_OVERRIDES_HI: Record<string, string> = {
  '/guide/staff-window-online-cl-pl-leave': 'शाला दर्पण स्टाफ विंडो लॉगिन व CL/PL | शाला सहायक',
  '/guide/shivira-panchang-2026-27-december-sheetkalin-avkash-guide': 'शिविरा पंचांग 2026-27: दिसंबर-जनवरी अवकाश PDF | शाला सहायक',
  '/circular/circ-shivira-december-2026': 'शिविरा दिसंबर 2026 व जनवरी 2027 PDF | शाला सहायक',
  '/utility/ifms-3-shala-darpan-monthly-ddo-compliance-guide': 'IFMS 3.0 लॉगिन, सैलरी स्लिप व DDO | शाला सहायक',
  '/lado-scholarship-auto-script': 'SD BSP बेनिफिशियरी व लाडो पोर्टल | शाला सहायक',
  '/utility/rajasthan-pension-scheme-ops-vs-nps-ups-guide': 'राजस्थान OPS बनाम NPS व UPS 2027 | शाला सहायक',
  '/guide/8th-pay-commission-rajasthan-teacher-salary-guide': '8वां वेतन शिक्षक सैलरी चार्ट 2026-27 | शाला सहायक',
  '/guide/rghs-slab-opd-ipd-limit-form-probation-rules-rajasthan': 'RGHS स्लैब व OPD लिमिट फॉर्म PDF | शाला सहायक',
  '/guide/ifms-3-ddo-salary-bill-verification': 'IFMS 3.0 वेतन बिल जाँच व DDO PDF | शाला सहायक',
  '/service-age-retirement-calculator': '60 वर्ष रिटायरमेंट व आयु कैलकुलेटर | शाला सहायक',
  '/guide/shala-darpan-staff-window-beneficiary-lado-udise-guide': 'शाला दर्पण स्टाफ, BSP व लाडो लिंक | शाला सहायक',
  '/8th-pay-commission-salary-calculator': '8वां वेतन सैलरी कैलकुलेटर राजस्थान | शाला सहायक',
  '/pillar/shivira-panchang-academic-calendar': 'शिविरा पंचांग दिसंबर 2026-जनवरी 2027 PDF | शाला सहायक',
  '/blog/rajasthan-teacher-apar-online-rajkaj-channel-list-2026': 'राजस्थान शिक्षक APAR व चैनल लिस्ट | शाला सहायक',
  '/blog/rajasthan-govt-employee-ipr-online-2027-rajkaj-sso-guide': 'राजकाज IPR 2027 ऑनलाइन (31 Jan) | शाला सहायक',
  '/shaladarpan-tools': 'शाला दर्पण SD1–SD5 सभी सर्वर लिंक | शाला सहायक',
  '/exam-percentage-cce-grade-calculator': 'CCE ग्रेड व 600 अंक प्रतिशत कैलकुलेटर | शाला सहायक',
  '/da-order-rajasthan-ifms-salary-slip': 'DA आदेश 60–63% PDF व सैलरी स्लिप | शाला सहायक',
  '/rajasthan-7th-pay-salary-calculator': '7वां वेतन, 63% DA व HRA कैलकुलेटर | शाला सहायक',
  '/shivira-calendar': 'शिविरा पंचांग 2026-27 जनवरी PDF | शाला सहायक',
  '/guide/mdm-monthly-report-reconciliation': 'PM POSHAN MDM दर 2026 व रिपोर्ट PDF | शाला सहायक',
  '/utility/slabs-deductions-summary-guide': 'RGHS, GPF-2004, SI व GPA स्लैब PDF | शाला सहायक',
  '/utility/rghs-opd-ipd-limits-empanelled-hospitals-guide': 'RGHS OPD/IPD लिमिट व अस्पताल सूची | शाला सहायक',
  '/utility/salary-audit-ga-55': 'IFMS 3.0 स्लिप, GA-55 व GPF ऑडिट | शाला सहायक',
  '/utility/ga-55-income-tax-calculation-form': 'GA-55 ब्लैंक फॉर्म PDF व टैक्स गणना | शाला सहायक',
};

const SEO_DESC_OVERRIDES_EN: Record<string, string> = {
  '/guide/staff-window-online-cl-pl-leave':
    'Direct ShalaDarpan Staff Window login (SD1–SD5) to apply online CL/PL leave, find NIC-SD ID, OTR, HQ permission & Joining Reports. Step-by-step Hindi/EN.',
  '/circular/circ-shivira-december-2026':
    'Download Shivira Panchang Dec 2026 & Jan 2027 PDF: Sheetkalin Avkash (25 Dec–5 Jan), school reopening date, working days, Republic Day & No-Bag-Day.',
  '/pillar/shivira-panchang-academic-calendar':
    'Download Rajasthan Shivira Panchang 2026-27 PDF: December 2026 & January 2027 calendar, Winter Break (25 Dec–5 Jan), holidays, working days & No-Bag-Day.',
  '/utility/ifms-3-shala-darpan-monthly-ddo-compliance-guide':
    'Direct IFMS 3.0 Rajasthan SSO login guide — download salary slip PDF, check bill status, DA 63%/HRA audit, GA-55 form & monthly DDO checklist.',
  '/lado-scholarship-auto-script':
    'Filter girl students & SC/ST/OBC/EWS beneficiaries for ShalaDarpan Beneficiary Portal & Lado Protsahan Yojana, audit PEN/Aadhaar & export signed PDF.',
  '/utility/rajasthan-pension-scheme-ops-vs-nps-ups-guide':
    'Compare Rajasthan Old Pension Scheme (OPS 50% at 28 yrs, GPF-2004, ₹25L DCRG) vs NPS and Central UPS with official Finance Dept notification rules.',
  '/guide/8th-pay-commission-rajasthan-teacher-salary-guide':
    'Projected 8th Pay Commission Rajasthan teacher salary for 3rd Grade (L-10), 2nd Grade (L-11) & Lecturer: fitment factor math, DA 0% reset & HRA slabs.',
  '/guide/rghs-slab-opd-ipd-limit-form-probation-rules-rajasthan':
    'Check Rajasthan RGHS monthly deduction slabs (₹265–₹875), OPD/IPD card limit enhancement form steps, empanelled hospitals & probation trainee rules.',
  '/guide/ifms-3-ddo-salary-bill-verification':
    'Verify IFMS 3.0 auto-processed salary bills, DA/HRA slabs, GPF/SI/RGHS deductions, Inner/Outer sheets & treasury forwarding for Rajasthan DDOs & PEEOs.',
  '/service-age-retirement-calculator':
    'Calculate exact completed age & Rajasthan 60-year superannuation date under RSR Rule 56 (including 1st-of-month DOB rule) with printable PDF slip.',
  '/guide/shala-darpan-staff-window-beneficiary-lado-udise-guide':
    'Complete operator handbook for ShalaDarpan Staff Window, Beneficiary / Lado Protsahan Yojana portal, FTB demand & UDISE+ 2026-27 PEN/APAAR progression.',
  '/shaladarpan-tools':
    'Official ShalaDarpan School & Staff Window links, marks/attendance tools, Krutidev to Unicode converter, PDF compress & photo/sign resizer for Rajasthan.',
  '/exam-percentage-cce-grade-calculator':
    'Calculate 100/500/600 marks percentage, Rajasthan CCE Grade (A+ to D) & RBSE First/Second/Third Division instantly with printable A4 PDF verification slip.',
  '/da-order-rajasthan-ifms-salary-slip':
    'Check Rajasthan Finance Dept DA orders (58% to 60% & 60% to 63%), GPF vs cash arrear rules & step-by-step IFMS 3.0 / PayManager salary slip PDF download.',
  '/rajasthan-7th-pay-salary-calculator':
    'Calculate Rajasthan 7th Pay teacher salary (L-1 to L-24) with 63% DA, 10%/20% HRA, GPF-2004, SI, RGHS & NPS deductions plus instant A4 salary slip PDF.',
  '/shivira-annual-holidays-pdf':
    'Download full-year Rajasthan Shivira 2026-27 Holiday Calendar PDF with all 52/53 Sundays, Gazetted Holidays, Diwali & Sheetkalin Winter Break dates.',
  '/shivira-calendar':
    'Official Rajasthan Shivira Panchang 2026-27 calendar: download full-year Holidays + All Sundays PDF, December Sheetkalin Avkash & No-Bag-Day activities.',
  '/guide/mdm-monthly-report-reconciliation':
    'Reconcile daily PM POSHAN MDM attendance, Bal Gopal milk, wheat/rice grain stock & ₹6.78/₹10.17 cooking cost bills for Rajasthan monthly MIS reporting.',
  '/utility/docx-employee-leave-option-form-noc-formats':
    'Download editable Word templates for Rajasthan CL/PL/CCL leave, 7th CPC pay fixation option form, and passport, exam & higher-study NOC orders.',
  '/utility/da-arrear-sheet-50-to-63':
    'Full retroactive Rajasthan Dearness Allowance arrear schedule across 50%, 53%, 55%, 58%, 60% & 63% slabs with monthly cash/GPF totals in one PDF table.',
  '/utility/63-percent-da-arrear-calculation-bill-guide':
    'Step-by-step DDO guide to generate 60%→63% DA arrear bills on IFMS 3.0 Rajasthan, verify GPF-2004 credit periods, inner/outer sheets & treasury e-Sign.',
  '/utility/rghs-opd-ipd-limits-empanelled-hospitals-guide':
    'Check Rajasthan RGHS cashless IPD coverage, annual OPD pharmacy wallet limit, TID generation steps, empanelled hospital search & Jan Aadhaar mapping.',
  '/utility/superannuation-retirement-relieving-order':
    'Draft official Rajasthan 60-year retirement & relieving office orders under RSR Rule 56 with service history, charge handover & no-dues certificate.',
  '/utility/docx-ddo-sanction-increment-relieving-templates':
    'Download ready-to-edit Word templates for Rajasthan DDO HRA sanction, 1st July annual increment, PL surrender sanction & employee relieving orders.',
  '/utility/shala-darpan-sso-photo-signature-resizer':
    'Resize and compress JPG/PNG photos & signatures right in your browser to exact 20KB, 50KB or 100KB limits for ShalaDarpan, SSO & exam application portals.',
  '/suggestions':
    'Submit feedback, report updated Rajasthan Finance Dept or Shivira circulars, and request new teacher calculators or office forms on ShalaSahayak.',
  '/utility/school-salary-arrear-order-format-1':
    'Draft official Rajasthan DDO/PEEO Format-1 salary arrear sanction orders and treasury copies under RSR rules with employee matrix & instant PDF export.',
  '/utility/2-year-probation-confirmation-pay-fitting-rules':
    'Rajasthan 2-year probation confirmation guide: 30-day EOL extension rules, police & character verification, Cell-1 pay fixation on L-1 to L-24 & arrears.',
  '/utility/macp-acp-9-18-27-pay-matrix-calculator':
    'Calculate Rajasthan MACP/ACP (9/18/27 & 10/20/30 years) pay fixation: step one cell down in current level, then fix at equal or next higher cell in PDF.',
  '/utility/rajasthan-departments-posts-pay-level-directory':
    'Searchable directory of Rajasthan state departments, education cadres & posts mapped to 7th CPC Pay Levels L-1 to L-24, Grade Pay & entry basic pay.',
  '/utility/rajasthan-service-rules-rsr-1951-guide':
    'Plain-language Rajasthan Service Rules (RSR 1951) reference covering probation, joining time, CL/PL/HPL/CCL/maternity leave, lien & 60-year retirement.',
  '/utility/macp-9-18-27-years-financial-upgradation-guide':
    'Rajasthan FD MACP/ACP eligibility rules (9/18/27 & 10/20/30 years), APAR grading benchmarks, notional increment fixation & option date choice guide.',
  '/utility/da-arrear-calculator-60-to-63':
    'Compute Rajasthan DA arrears (60%→63%, 58%→60% or custom slabs) with month-by-month cash vs GPF-2004 breakup, basic pay edits & printable A4 PDF slip.',
  '/utility/ga-55-income-tax-calculation-form':
    'Generate 12-month Rajasthan GA-55 / Vetan Draw salary statements with Section 80C/80D, standard deduction & Old vs New Tax Regime comparison PDF.',
  '/utility/7th-cpc-pay-matrix-table-l1-to-l24':
    'Searchable Rajasthan 7th CPC Pay Matrix covering Pay Levels L-1 to L-24, Grade Pay, probation fixed pay & all cells with instant printable PDF export.',
  '/utility/ops-gpf-deduction-advance-withdrawal-rules':
    'Rajasthan OPS GPF-2004 interest rate, monthly deduction slabs, temporary advance vs part-final withdrawal rules on SIPF New portal & DDO approval steps.',
  '/guide/udise-plus-student-progression-and-pen':
    'Complete annual UDISE+ student progression cleanly, resolve Dropbox & PEN mismatches, verify APAAR IDs, and certify school records without lock errors.',
  '/utility/fixed-remuneration-probation-trainee-l1-l24':
    'Complete Rajasthan 2-year probation trainee fixed monthly pay table across L-1 to L-24 with GPF-SAB, RGHS deductions & net in-hand salary PDF chart.',
  '/utility/income-tax-fy-2026-27-new-vs-old-regime-guide':
    'Updated FY 2026-27 (AY 2027-28) income tax slabs, ₹75,000 standard deduction, Section 87A rebate rules & Old vs New Regime break-even comparison table.',
  '/utility/krutidev-010-to-unicode-mangal-converter':
    'Free instant bidirectional Krutidev 010 to Unicode / Mangal / Noto Sans Devanagari converter built for Rajasthan government letters, orders & circulars.',
  '/utility/rsr-leave-account-pl-ccl-calculator':
    'Compute Rajasthan 15+15 half-yearly PL credit (300-day cap), HPL/Commuted leave balance & 730-day Child Care Leave (CCL) ledger under RSR 1951 rules.',
  '/utility/salary-audit-ga-55':
    'Unified Rajasthan salary audit tool for GA-55, IFMS 3.0 Innersheet & payslip verifying Basic Pay, DA 63%, HRA, RGHS, GPF, March SI & April GPA slabs.',
  '/utility/shivira-panchang-academic-calendar-2026-27':
    'Interactive 12-month Rajasthan Shivira Panchang 2026-27 calendar with summer/winter timings, holidays, exams, No-Bag-Day themes & ShalaDarpan tasks.',
  '/utility/slabs-deductions-summary-guide':
    'Unified interactive lookup for Rajasthan RGHS monthly slabs, GPF-2004 / GPF-SAB (probation), State Insurance (SI) & annual April GIS/GPA deduction tables.',
  '/medical-sickness-fitness-certificate':
    'Generate bilingual 2-page Medical Sickness and Fitness Certificates for Rajasthan Gazetted Officers with AMA signature blocks, seal lines & A4 PDF print.',
  '/pillar/student-welfare-mdm-schemes-rsr-rules':
    'Rajasthan school welfare & rules hub: PM POSHAN MDM & Bal Gopal calculator, Lado Protsahan, scholarships, Free Textbook (FTB) & UDISE+ compliance.',
};

const SEO_DESC_OVERRIDES_HI: Record<string, string> = {
  '/guide/staff-window-online-cl-pl-leave':
    'सीधे शाला दर्पण स्टाफ विंडो लॉगिन (SD1–SD5) से अपनी NIC-SD ID खोजें, ऑनलाइन CL/PL अवकाश आवेदन, मुख्यालय अनुमति व कार्यग्रहण रिपोर्ट दर्ज करें।',
  '/circular/circ-shivira-december-2026':
    'दिसंबर 2026 व जनवरी 2027 शिविरा पंचांग PDF: शीतकालीन अवकाश (25 दिसंबर–5 जनवरी), स्कूल खुलने की तिथि, कार्यदिवस, गणतंत्र दिवस व नो-बैग-डे थीम।',
  '/pillar/shivira-panchang-academic-calendar':
    'राजस्थान शिविरा पंचांग 2026-27 PDF डाउनलोड: दिसंबर 2026 व जनवरी 2027 कैलेंडर, शीतकालीन अवकाश (25 Dec–5 Jan), कुल कार्यदिवस व शनिवार नो-बैग-डे।',
  '/utility/ifms-3-shala-darpan-monthly-ddo-compliance-guide':
    'SSO से IFMS 3.0 राजस्थान सीधा लॉगिन — सैलरी स्लिप PDF डाउनलोड, वेतन बिल स्थिति, 63% DA/HRA जाँच, GA-55 व मासिक DDO अनुपालन कैलेंडर।',
  '/lado-scholarship-auto-script':
    'शाला दर्पण स्कूल लॉगिन बेनिफिशियरी पोर्टल व लाडो प्रोत्साहन पात्र सूची फ़िल्टर करें, रिक्त PEN/आधार जाँचें और हस्ताक्षरित सत्यापन PDF निकालें।',
  '/utility/rajasthan-pension-scheme-ops-vs-nps-ups-guide':
    'राजस्थान पुरानी पेंशन योजना (OPS — 28 वर्ष पर 50% पेंशन, GPF-2004, ₹25 लाख DCRG) बनाम NPS व केंद्रीय UPS की तुलना व वित्त विभाग नियम।',
  '/guide/8th-pay-commission-rajasthan-teacher-salary-guide':
    '8वें वेतन आयोग के अंतर्गत राजस्थान तृतीय श्रेणी (L-10), द्वितीय श्रेणी (L-11) व व्याख्याता संभावित वेतन, फिटमेंट फैक्टर गणित, DA 0% रीसेट व HRA विवरण।',
  '/guide/rghs-slab-opd-ipd-limit-form-probation-rules-rajasthan':
    'राजस्थान RGHS मासिक कटौती स्लैब (₹265–₹875), OPD/IPD कार्ड लिमिट बढ़ाने का फॉर्म, अनुमोदित अस्पताल सूची एवं परिवीक्षाधीन कार्मिक नियम।',
  '/guide/ifms-3-ddo-salary-bill-verification':
    'राजस्थान DDO व PEEO के लिए IFMS 3.0 ऑटो-सैलरी बिल जाँच, DA/HRA स्लैब, GPF/SI/RGHS कटौती मिलान, इनर-आउटर व कोषागार अग्रेषण गाइड।',
  '/service-age-retirement-calculator':
    'राजस्थान सेवा नियम (RSR नियम 56) के अनुसार 60 वर्ष सेवानिवृत्ति तिथि (माह की 1 तारीख जन्मतिथि नियम सहित) व सटीक आयु की गणना कर PDF निकालें।',
  '/guide/shala-darpan-staff-window-beneficiary-lado-udise-guide':
    'शाला दर्पण स्टाफ विंडो, बेनिफिशियरी / लाडो प्रोत्साहन पोर्टल, निःशुल्क पाठ्यपुस्तक (FTB) व UDISE+ 2026-27 PEN/APAAR प्रोग्रेशन की संपूर्ण ऑपरेटर गाइड।',
  '/shaladarpan-tools':
    'राजस्थान शिक्षकों हेतु शाला दर्पण स्कूल/स्टाफ लॉगिन, अंक व उपस्थिति टूल, कृतिदेव-यूनिकोड कन्वर्टर, PDF व फ़ोटो/हस्ताक्षर रिसाइज़र।',
  '/exam-percentage-cce-grade-calculator':
    '100/500/600 पूर्णांक से सटीक प्रतिशत, राजस्थान स्कूल CCE ग्रेड (A+ से D) व RBSE प्रथम/द्वितीय/तृतीय श्रेणी तुरंत निकालें व A4 PDF डाउनलोड करें।',
  '/da-order-rajasthan-ifms-salary-slip':
    'राजस्थान वित्त विभाग DA आदेश (58→60% व 60→63%), GPF बनाम नकद एरियर नियम एवं IFMS 3.0 / पे-मैनेजर सैलरी स्लिप व GA-55 डाउनलोड गाइड।',
  '/rajasthan-7th-pay-salary-calculator':
    'राजस्थान 7वें वेतनमान (L-1 से L-24) शिक्षक वेतन की गणना करें: 63% DA, 10%/20% HRA, GPF-2004, SI, RGHS कटौती व शुद्ध वेतन PDF डाउनलोड।',
  '/shivira-annual-holidays-pdf':
    'साल के सभी 52/53 रविवार, राजपत्रित अवकाश, मध्यावधि व शीतकालीन अवकाश (25 दिसंबर–5 जनवरी) सहित संपूर्ण राजस्थान शिविरा अवकाश सूची PDF डाउनलोड करें।',
  '/shivira-calendar':
    'राजस्थान शिक्षा विभाग शिविरा पंचांग 2026-27: पूरे वर्ष के अवकाश व सभी रविवार PDF, दिसंबर शीतकालीन अवकाश और शनिवार नो-बैग-डे गतिविधियां देखें।',
};

const BRAND_SUFFIX_RE = /\s*(?:[|–—-])\s*ShalaSahayak(?:\.in)?\s*$/gi;
const BRAND_SUFFIX_HI_RE = /\s*(?:[|–—-])\s*(?:शाला\s*सहायक|ShalaSahayak(?:\.in)?)\s*$/gi;
const BRAND_PREFIX_HI_RE = /^शाला\s*सहायक\s*(?:[|–—:-])\s*/i;
const DANGLING_TAIL_WORDS_RE =
  /\s+(?:&|and|or|for|of|to|in|on|with|by|the|a|an|vs\.?|from|complete|all|monthly|full|duty|official|free|best|using|how|step|new)$/i;
const DANGLING_TAIL_WORDS_HI_RE =
  /\s+(?:&|व|एवं|एवम्|और|तथा|के|की|का|को|हेतु|में|से|पर|लिए|द्वारा|अथवा|या|बनाम|vs\.?|for|of|to|and|in|on|with)$/i;

/**
 * Normalizes any English <title> to <= 60 characters with a single "| ShalaSahayak" brand suffix,
 * clean phrase-boundary trimming (never slicing mid-clause), and zero duplicate brand names.
 */
function formatSeoTitleEn(rawTitle: string): string {
  const cleaned = rawTitle
    .replace(/\s+/g, ' ')
    .replace(BRAND_SUFFIX_RE, '')
    .replace(BRAND_SUFFIX_RE, '')
    .trim();

  const suffix = ' | ShalaSahayak';
  const maxCore = 60 - suffix.length; // 45 chars

  if (cleaned.length <= maxCore) {
    return `${cleaned}${suffix}`;
  }

  // Prefer natural concise clause before subtitle separators (: / — / –) or parentheticals
  const clauseVariants = [
    cleaned.replace(/\s*[:—–]\s*.*$/, '').trim(),
    cleaned.replace(/\s*\([^)]*\)/g, '').replace(/\s*[:—–]\s*.*$/, '').trim(),
    cleaned.replace(/\s*\([^)]*\)/g, '').trim(),
  ];

  for (const variant of clauseVariants) {
    if (variant.length >= 20 && variant.length <= maxCore) {
      const tidied = variant
        .replace(/[:;,–—\-/|(\[]+$/, '')
        .replace(DANGLING_TAIL_WORDS_RE, '')
        .replace(/[:;,–—\-/|(\[]+$/, '')
        .trim();
      if (tidied.length >= 18) return `${tidied}${suffix}`;
    }
  }

  // Try breaking cleanly at a comma or ampersand boundary within [22, maxCore]
  let candidate = cleaned.replace(/\s*\([^)]*\)/g, '').trim();
  if (candidate.length > maxCore) {
    const within = candidate.slice(0, maxCore + 1);
    const sepPos = Math.max(within.lastIndexOf(','), within.lastIndexOf(' & '));
    if (sepPos >= 22) {
      candidate = within.slice(0, sepPos).trim();
    } else {
      const lastSpace = within.lastIndexOf(' ');
      candidate = (lastSpace >= 18 ? within.slice(0, lastSpace) : candidate.slice(0, maxCore)).trim();
    }
  }

  for (let i = 0; i < 3; i += 1) {
    const next = candidate
      .replace(/[:;,–—\-/|(\[]+$/, '')
      .replace(DANGLING_TAIL_WORDS_RE, '')
      .replace(/[:;,–—\-/|(\[]+$/, '')
      .trim();
    if (next === candidate) break;
    candidate = next;
  }

  return `${candidate}${suffix}`;
}

/**
 * Normalizes any Hindi <title> to <= 60 characters with a single "| शाला सहायक" brand suffix,
 * clean Hindi clause/word-boundary trimming, and zero duplicate brand names.
 */
function formatSeoTitleHi(rawTitle: string): string {
  const cleaned = rawTitle
    .replace(/\s+/g, ' ')
    .replace(BRAND_SUFFIX_HI_RE, '')
    .replace(BRAND_SUFFIX_HI_RE, '')
    .replace(BRAND_PREFIX_HI_RE, '')
    .trim();

  const suffix = ' | शाला सहायक';
  const maxCore = 60 - suffix.length; // 47 chars

  if (cleaned.length <= maxCore) {
    return `${cleaned}${suffix}`;
  }

  const clauseVariants = [
    cleaned.replace(/\s*[:—–]\s*.*$/, '').trim(),
    cleaned.replace(/\s*\([^)]*\)/g, '').replace(/\s*[:—–]\s*.*$/, '').trim(),
    cleaned.replace(/\s*\([^)]*\)/g, '').trim(),
  ];

  for (const variant of clauseVariants) {
    if (variant.length >= 16 && variant.length <= maxCore) {
      const tidied = variant
        .replace(/[:;,–—\-/|(\[]+$/, '')
        .replace(DANGLING_TAIL_WORDS_HI_RE, '')
        .replace(/[:;,–—\-/|(\[]+$/, '')
        .trim();
      if (tidied.length >= 14) return `${tidied}${suffix}`;
    }
  }

  let candidate = cleaned.replace(/\s*\([^)]*\)/g, '').trim();
  if (candidate.length < 14) candidate = cleaned;

  if (candidate.length > maxCore) {
    const within = candidate.slice(0, maxCore + 1);
    const sepPos = Math.max(
      within.lastIndexOf(','),
      within.lastIndexOf(' व '),
      within.lastIndexOf(' एवं '),
      within.lastIndexOf(' & ')
    );
    if (sepPos >= 18) {
      candidate = within.slice(0, sepPos).trim();
    } else {
      const lastSpace = within.lastIndexOf(' ');
      candidate = (lastSpace >= 16 ? within.slice(0, lastSpace) : candidate.slice(0, maxCore)).trim();
    }
  }

  for (let i = 0; i < 4; i += 1) {
    const next = candidate
      .replace(/[:;,–—\-/|(\[]+$/, '')
      .replace(DANGLING_TAIL_WORDS_HI_RE, '')
      .replace(/[:;,–—\-/|(\[]+$/, '')
      .trim();
    if (next === candidate) break;
    candidate = next;
  }

  if (candidate.length > maxCore) {
    candidate = candidate.slice(0, maxCore).trim();
  }

  return `${candidate}${suffix}`;
}

/**
 * Normalizes any English <meta name="description"> to <= 155 characters (even after HTML escaping)
 * on a clean sentence or word boundary.
 */
function formatSeoDescriptionEn(rawDesc: string): string {
  const cleaned = rawDesc
    .replace(/<->/g, 'to')
    .replace(/>=\s*/g, 'min ')
    .replace(/<=\s*/g, 'up to ')
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (cleaned.length <= 153) return cleaned;

  const limit = 152;
  const within = cleaned.slice(0, limit + 1);

  // If there is a clean sentence boundary between 105 and 153 chars, end there
  const lastPeriod = within.lastIndexOf('. ');
  if (lastPeriod >= 105) {
    return within.slice(0, lastPeriod + 1).trim();
  }

  const lastSpace = within.lastIndexOf(' ');
  let trimmed = (lastSpace >= 90 ? within.slice(0, lastSpace) : cleaned.slice(0, limit)).trim();
  trimmed = trimmed
    .replace(/[:;,–—\-/|(\[&]+$/, '')
    .replace(DANGLING_TAIL_WORDS_RE, '')
    .replace(/[:;,–—\-/|(\[&.]+$/, '')
    .trim();

  return `${trimmed}.`;
}

/**
 * Normalizes any Hindi <meta name="description"> to <= 156 characters on a clean
 * Devanagari sentence or word boundary, stripping raw URL parentheticals.
 */
function formatSeoDescriptionHi(rawDesc: string): string {
  const cleaned = rawDesc
    .replace(/\s*\(shalasahayak\.in[^)]*\)/gi, '')
    .replace(/<->/g, 'से')
    .replace(/>=\s*/g, 'न्यूनतम ')
    .replace(/<=\s*/g, 'अधिकतम ')
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (cleaned.length <= 155) return cleaned;

  const limit = 154;
  const within = cleaned.slice(0, limit + 1);

  const lastDanda = within.lastIndexOf('। ');
  if (lastDanda >= 95) {
    return within.slice(0, lastDanda + 1).trim();
  }

  const lastPeriod = within.lastIndexOf('. ');
  if (lastPeriod >= 95) {
    return within.slice(0, lastPeriod + 1).trim();
  }

  const lastSpace = within.lastIndexOf(' ');
  let trimmed = (lastSpace >= 85 ? within.slice(0, lastSpace) : cleaned.slice(0, limit)).trim();

  for (let i = 0; i < 3; i += 1) {
    const next = trimmed
      .replace(/[:;,–—\-/|(\[&।.]+$/, '')
      .replace(DANGLING_TAIL_WORDS_HI_RE, '')
      .replace(/[:;,–—\-/|(\[&।.]+$/, '')
      .trim();
    if (next === trimmed) break;
    trimmed = next;
  }

  return `${trimmed}।`;
}

/**
 * Produces a concise, citation-ready 40–60 word Direct Answer capsule (AEO + GEO)
 * from a page's primary overview and metadata for Featured Snippets, AI Overviews, and Voice Speakable.
 */
export function buildDirectAnswerText(rich: PageRichContent, lang: Language): string {
  const p0 = (rich.overviewParagraphs[lang][0] || rich.seoDescription[lang] || '')
    .replace(/\s+/g, ' ')
    .trim();
  const p1 = (rich.overviewParagraphs[lang][1] || '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!p0) return rich.seoDescription[lang];

  let combined = p0;
  if (p0.split(/\s+/).length < 42 && p1 && !p0.includes(p1)) {
    combined = `${p0} ${p1}`;
  }

  const words = combined.split(/\s+/);
  if (words.length <= 76) return combined;

  // Prefer ending cleanly at a sentence boundary within 40–74 words
  const sentences = combined.split(/(?<=[.।?!])\s+/);
  let assembled = '';
  for (const s of sentences) {
    const candidate = assembled ? `${assembled} ${s}` : s;
    const count = candidate.split(/\s+/).length;
    if (count <= 74) {
      assembled = candidate;
      if (count >= 42) break;
    } else {
      break;
    }
  }
  if (assembled && assembled.split(/\s+/).length >= 38) {
    return assembled;
  }
  return `${words.slice(0, 62).join(' ').replace(/[,;:\-]+$/, '')}.`;
}

function finalizeSeoContent(raw: PageRichContent, route: AppRoute): PageRichContent {
  const seenLinkHrefs = new Set<string>();
  const normalizedLinks = raw.relatedLinks
    .map((link) => {
      const stripped = link.href.replace(/\.html$/i, '');
      const canonicalHref = LEGACY_EXACT_PATH_REDIRECTS[stripped] ?? stripped;
      return { ...link, href: canonicalHref };
    })
    .filter((link) => {
      if (seenLinkHrefs.has(link.href)) return false;
      seenLinkHrefs.add(link.href);
      return true;
    });

  if (route.kind === 'hub') {
    return {
      ...raw,
      seoTitle: { en: HOME_TITLE_EN, hi: HOME_TITLE_HI },
      seoDescription: { en: HOME_DESC_EN, hi: HOME_DESC_HI },
      relatedLinks: normalizedLinks,
    };
  }

  const routePath = getRoutePath(route);
  const overrideTitle = SEO_TITLE_OVERRIDES[routePath];
  const overrideTitleHi = SEO_TITLE_OVERRIDES_HI[routePath];
  const overrideDescEn = SEO_DESC_OVERRIDES_EN[routePath];
  const overrideDescHi = SEO_DESC_OVERRIDES_HI[routePath];

  return {
    ...raw,
    seoTitle: {
      en: overrideTitle ?? formatSeoTitleEn(raw.seoTitle.en),
      hi: overrideTitleHi ?? formatSeoTitleHi(raw.seoTitle.hi),
    },
    seoDescription: {
      en: overrideDescEn ?? formatSeoDescriptionEn(raw.seoDescription.en),
      hi: overrideDescHi ?? formatSeoDescriptionHi(raw.seoDescription.hi),
    },
    relatedLinks: normalizedLinks,
  };
}

/**
 * Resolves full bilingual SEO metadata, FAQ items, step-by-step blog article,
 * seed community comments, and internal cross-links for ANY route in the app.
 */
export function getPageRichContent(route: AppRoute): PageRichContent {
  let raw: PageRichContent;
  switch (route.kind) {
    case 'hub':
      raw = buildSubdomainContent('main');
      break;
    case 'subdomain':
      raw = buildSubdomainContent(route.id);
      break;
    case 'workspace':
      raw = buildContentFromSpec(WORKSPACE_SPECS[route.id]);
      break;
    case 'suite-tool':
      raw = buildSuiteToolContent(route.slug);
      break;
    case 'calculator':
      raw = buildContentFromSpec(CALCULATOR_SPECS[route.id]);
      break;
    case 'circular':
      raw = buildCircularContent(route.id);
      break;
    case 'guide':
      raw = buildGuideContent(route.slug);
      break;
    case 'pillar':
      raw = buildPillarContent(route.slug);
      break;
    case 'topical-map':
      raw = buildTopicalMapContent();
      break;
    case 'cluster-map':
      raw = buildClusterMapContent();
      break;
    case 'comparison':
      raw = buildComparisonContent(route.slug);
      break;
    case 'blog':
      raw = buildBlogContent(route.slug);
      break;
    case 'portals':
      raw = buildPortalsContent();
      break;
    case 'apps':
      raw = buildAppsContent();
      break;
    case 'orders':
      raw = buildOrdersContent();
      break;
    case 'profile':
      raw = buildProfileContent();
      break;
    case 'portal-guide':
      raw = buildPortalGuideContent(route.slug);
      break;
    case 'legal':
      raw = buildLegalContent(route.id);
      break;
    case 'not-found':
      raw = buildNotFoundContent(route.path);
      break;
  }
  return finalizeSeoContent(raw, route);
}

export function getRouteBreadcrumb(route: AppRoute, lang: Language): Array<{ name: string; path: string }> {
  const home = { name: lang === 'hi' ? 'मुख्य केंद्र' : 'Main Hub', path: '/' };
  if (route.kind === 'hub') return [home];

  if (route.kind === 'not-found') {
    return [home, { name: lang === 'hi' ? 'पृष्ठ उपलब्ध नहीं (404)' : '404 Not Found', path: route.path || '/404' }];
  }

  if (route.kind === 'topical-map') {
    return [
      home,
      {
        name: lang === 'hi' ? 'टॉपिकल अथॉरिटी मैप' : 'Topical Authority Map',
        path: getTopicalMapHref(),
      },
    ];
  }

  if (route.kind === 'cluster-map') {
    return [
      home,
      {
        name: lang === 'hi' ? 'टॉपिकल मैप' : 'Topical Map',
        path: getTopicalMapHref(),
      },
      {
        name: lang === 'hi' ? 'क्लस्टर मैप एवं ऑडिट' : 'Cluster Map & Audit',
        path: getClusterMapHref(),
      },
    ];
  }

  if (route.kind === 'comparison') {
    const comp = getComparisonBySlug(route.slug);
    const pillar = getPillarBySlug(comp.parentPillar);
    return [
      home,
      {
        name: pillar.shortTitle[lang],
        path: getPillarHref(pillar.slug),
      },
      {
        name: comp.shortTitle[lang],
        path: getComparisonHref(comp.slug),
      },
    ];
  }

  if (route.kind === 'portals') {
    return [
      home,
      {
        name: lang === 'hi' ? 'राजस्थान पोर्टल ऐप' : 'Rajasthan Portals',
        path: getPortalsHref(),
      },
    ];
  }
  if (route.kind === 'apps') {
    return [
      home,
      {
        name: lang === 'hi' ? 'मोबाइल ऐप (PWA)' : 'Mobile App (PWA)',
        path: '/apps',
      },
    ];
  }

  if (route.kind === 'portal-guide') {
    const page = getPortalGuideBySlug(route.slug) ?? PORTAL_GUIDE_PAGES[0];
    return [
      home,
      {
        name: lang === 'hi' ? 'पोर्टल ऐप्स' : 'Portals',
        path: getPortalsHref(),
      },
      {
        name: lang === 'hi' ? page.shortLabel.hi : page.shortLabel.en,
        path: getPortalPageHref(page.slug),
      },
    ];
  }

  if (route.kind === 'blog') {
    const post = getBlogPostBySlug(route.slug) ?? BLOG_POSTS[0];
    return [
      home,
      {
        name: lang === 'hi' ? 'ब्लॉग एवं गाइड' : 'Blogs & Guides',
        path: '/blogs',
      },
      {
        name: lang === 'hi' ? post.titleHi : post.titleEn,
        path: getBlogHref(post.slug),
      },
    ];
  }

  if (route.kind === 'pillar') {
    const pillar = getPillarBySlug(route.slug);
    return [
      home,
      {
        name: lang === 'hi' ? 'टॉपिकल मैप' : 'Topical Map',
        path: getTopicalMapHref(),
      },
      {
        name: pillar.shortTitle[lang],
        path: getPillarHref(pillar.slug),
      },
    ];
  }

  if (route.kind === 'subdomain') {
    const desk = getSubdomainById(route.id);
    return [home, { name: desk.navLabel[lang], path: getSubdomainHref(desk.id) }];
  }

  if (route.kind === 'legal') {
    const content = getPageRichContent(route);
    return [
      home,
      {
        name: content.seoTitle[lang].replace(/\s*[|–—-]\s*(?:ShalaSahayak|शाला सहायक).*$/, ''),
        path: getLegalHref(route.id),
      },
    ];
  }

  if (route.kind === 'suite-tool') {
    const tool = getSuiteToolBySlug(route.slug) ?? SUITE_TOOLS[0];
    return [
      home,
      {
        name: lang === 'hi' ? '67+ कर्मचारी सूट' : '67+ Employee Suite',
        path: getWorkspaceHref('employee-suite'),
      },
      { name: tool.title[lang], path: getSuiteToolHref(tool.slug) },
    ];
  }

  if (route.kind === 'workspace') {
    const spec = WORKSPACE_SPECS[route.id];
    const parentId = WORKSPACE_PARENT_SUBDOMAIN[route.id] ?? 'useful';
    const desk = getSubdomainById(parentId);
    return [
      home,
      { name: desk.navLabel[lang], path: getSubdomainHref(desk.id) },
      { name: spec.title[lang], path: getWorkspaceHref(route.id) },
    ];
  }

  if (route.kind === 'calculator') {
    const calc = CALCULATORS.find((c) => c.id === route.id) ?? CALCULATORS[0];
    const desk = getSubdomainById(calc.subdomainId);
    return [
      home,
      { name: desk.navLabel[lang], path: getSubdomainHref(desk.id) },
      { name: calc.shortName[lang], path: getCalculatorHref(calc.id) },
    ];
  }

  if (route.kind === 'circular') {
    const circ = CIRCULARS.find((c) => c.id === route.id) ?? CIRCULARS[0];
    const desk = getSubdomainById(circ.subdomainId);
    return [
      home,
      { name: desk.navLabel[lang], path: getSubdomainHref(desk.id) },
      { name: circ.orderNo, path: getCircularHref(circ.id) },
    ];
  }

  if (route.kind === 'orders') {
    return [
      home,
      { name: lang === 'hi' ? 'राजकीय आदेश व परिपत्र' : 'Orders & Circulars', path: '/orders' },
    ];
  }

  if (route.kind === 'profile') {
    return [
      home,
      { name: lang === 'hi' ? 'मेरा प्रोफ़ाइल व वर्कस्पेस' : 'My Profile & Workspace', path: '/profile' },
    ];
  }

  const guide = GUIDES.find((g) => g.slug === route.slug || g.id === route.slug) ?? GUIDES[0];
  const desk = getSubdomainById(guide.subdomainId);
  return [
    home,
    { name: desk.navLabel[lang], path: getSubdomainHref(desk.id) },
    { name: guide.title[lang], path: getGuideHref(guide.slug) },
  ];
}
