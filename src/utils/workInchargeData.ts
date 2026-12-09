import type { ImportedEmployee, Language } from '../types/portal';

export type ChargeCategoryId =
  | 'academic'
  | 'portal'
  | 'welfare'
  | 'shivira'
  | 'governance'
  | 'custom';

export interface ChargeCategoryMeta {
  id: ChargeCategoryId;
  en: string;
  hi: string;
}

export const CHARGE_CATEGORIES: ChargeCategoryMeta[] = [
  { id: 'academic', en: 'Academic & Exam', hi: 'शैक्षणिक एवं परीक्षा' },
  { id: 'portal', en: 'Portals & Digital', hi: 'पोर्टल एवं डिजिटल' },
  { id: 'welfare', en: 'Student Welfare & Schemes', hi: 'छात्र कल्याण एवं योजनाएं' },
  { id: 'shivira', en: 'Shivira Activities & Events', hi: 'शिविरा गतिविधियां एवं उत्सव' },
  { id: 'governance', en: 'Governance & Campus', hi: 'प्रशासन, भंडार एवं परिसर' },
  { id: 'custom', en: 'Custom Charges', hi: 'कस्टम प्रभार' },
];

export const SHIVIRA_MONTHS: Array<{ id: number; en: string; hi: string; shortEn: string }> = [
  { id: 7, en: 'July', hi: 'जुलाई', shortEn: 'Jul' },
  { id: 8, en: 'August', hi: 'अगस्त', shortEn: 'Aug' },
  { id: 9, en: 'September', hi: 'सितम्बर', shortEn: 'Sep' },
  { id: 10, en: 'October', hi: 'अक्टूबर', shortEn: 'Oct' },
  { id: 11, en: 'November', hi: 'नवम्बर', shortEn: 'Nov' },
  { id: 12, en: 'December', hi: 'दिसम्बर', shortEn: 'Dec' },
  { id: 1, en: 'January', hi: 'जनवरी', shortEn: 'Jan' },
  { id: 2, en: 'February', hi: 'फ़रवरी', shortEn: 'Feb' },
  { id: 3, en: 'March', hi: 'मार्च', shortEn: 'Mar' },
  { id: 4, en: 'April', hi: 'अप्रैल', shortEn: 'Apr' },
  { id: 5, en: 'May', hi: 'मई', shortEn: 'May' },
  { id: 6, en: 'June', hi: 'जून', shortEn: 'Jun' },
];

export interface WorkChargeItem {
  id: string;
  titleEn: string;
  titleHi: string;
  category: ChargeCategoryId;
  shiviraScheduleEn: string;
  shiviraScheduleHi: string;
  shiviraMonths: number[]; // 1..12; empty means all-year continuous
  dutiesEn: string;
  dutiesHi: string;
  preferredPostHint?: string; // keyword hint for smart auto-mapping
  isCustom?: boolean;
}

export interface StaffDirectoryItem {
  id: string;
  name: string;
  post: string;
  subject: string;
  empId: string;
  mobile: string;
  source: 'data-hub' | 'manual';
}

export interface WorkAllocationRow {
  id: string;
  chargeId: string;
  chargeTitleEn: string;
  chargeTitleHi: string;
  category: ChargeCategoryId;
  shiviraScheduleEn: string;
  shiviraScheduleHi: string;
  shiviraMonths: number[];
  dutiesEn: string;
  dutiesHi: string;
  inchargeId: string; // StaffDirectoryItem.id or '__manual__' or ''
  inchargeName: string;
  inchargePost: string;
  coInchargeId: string; // StaffDirectoryItem.id or '__manual__' or ''
  coInchargeName: string;
  coInchargePost: string;
  remarks: string;
}

export const DEFAULT_SHIVIRA_CHARGES: WorkChargeItem[] = [
  // 1. Academic & Exam
  {
    id: 'chg-timetable',
    titleEn: 'Time Table & Period Distribution Incharge',
    titleHi: 'समय-सारणी एवं कालांश विभाजन प्रभारी',
    category: 'academic',
    shiviraScheduleEn: 'June–July (Session Start) & Monthly Review',
    shiviraScheduleHi: 'जून–जुलाई (सत्रारंभ) एवं मासिक समीक्षा',
    shiviraMonths: [6, 7],
    dutiesEn: '8-period school/class/teacher timetable, Period 1 class teacher rule, arrangement register',
    dutiesHi: '8-कालांश समय-सारणी निर्माण, प्रथम कालांश कक्षाध्यापक व अस्थायी व्यवस्था रजिस्टर',
    preferredPostHint: 'lecturer|senior|math',
  },
  {
    id: 'chg-exam',
    titleEn: 'Board & Local Examination Incharge',
    titleHi: 'बोर्ड एवं स्थानीय परीक्षा प्रभारी',
    category: 'academic',
    shiviraScheduleEn: 'Aug (1st Test), Oct (2nd), Dec (Half-Yearly), Feb–Apr (Board/Annual)',
    shiviraScheduleHi: 'अगस्त (प्रथम परख), अक्टूबर (द्वितीय), दिसम्बर (अर्द्धवार्षिक), फ़र–अप्रैल (वार्षिक/बोर्ड)',
    shiviraMonths: [8, 10, 12, 2, 3, 4],
    dutiesEn: 'RBSE 10th/12th & 5th/8th board forms, seating plan, invigilation roster, result & ShalaDarpan marks',
    dutiesHi: 'बोर्ड व स्थानीय परीक्षा फॉर्म, बैठक व्यवस्था, वीक्षक ड्यूटी रोस्टर एवं परीक्षा परिणाम निर्माण',
    preferredPostHint: 'lecturer|senior|science',
  },
  {
    id: 'chg-rksmbk',
    titleEn: 'RKSMBK & Baseline Assessment Incharge',
    titleHi: 'RKSMBK एवं आधार रेखा आकलन प्रभारी',
    category: 'academic',
    shiviraScheduleEn: 'July (Baseline), Oct (SA-1), Feb–Apr (SA-2/3)',
    shiviraScheduleHi: 'जुलाई (बेसलाइन), अक्टूबर (आकलन-1), फ़र–अप्रैल (आकलन-2/3)',
    shiviraMonths: [7, 10, 2, 4],
    dutiesEn: 'Baseline grouping, workbook distribution, OCR scanning on RKSMBK app, competency tracking',
    dutiesHi: 'आधार रेखा समूह निर्माण, कार्यपुस्तिका वितरण एवं RKSMBK ऐप पर OCR आकलन प्रविष्टि',
    preferredPostHint: 'l2|l1|hindi|english',
  },
  {
    id: 'chg-remedial',
    titleEn: 'Remedial Teaching & ORF Incharge (Classes 1–8)',
    titleHi: 'उपचारात्मक शिक्षण एवं ORF प्रभारी (कक्षा 1–8)',
    category: 'academic',
    shiviraScheduleEn: 'Daily Period 7–8 (All Academic Months)',
    shiviraScheduleHi: 'प्रतिदिन कालांश 7–8 (संपूर्ण सत्र)',
    shiviraMonths: [7, 8, 9, 10, 11, 12, 1, 2, 3],
    dutiesEn: 'Oral Reading Fluency (Hindi/English) & Remedial register for slow learners per Shivira norms',
    dutiesHi: 'कक्षा 1–8 हेतु ORF (हिंदी/अंग्रेजी पठन) एवं कमजोर विद्यार्थियों के उपचारात्मक शिक्षण की मॉनिटरिंग',
    preferredPostHint: 'l1|l2|hindi|english',
  },
  {
    id: 'chg-admission',
    titleEn: 'Praveshotsav, Admission & SR Register Incharge',
    titleHi: 'प्रवेशोत्सव, नामांकन एवं एस.आर. रजिस्टर प्रभारी',
    category: 'academic',
    shiviraScheduleEn: 'May (Phase-1), June–July (Phase-2 Survey)',
    shiviraScheduleHi: 'मई (प्रथम चरण), जून–जुलाई (द्वितीय चरण सर्वे)',
    shiviraMonths: [5, 6, 7],
    dutiesEn: 'Household survey, dropout tracking, new admission forms, Scholar Register (SR) & TC issuance',
    dutiesHi: 'हाउसहोल्ड सर्वे, नामांकन वृद्धि अभियान, प्रवेश प्रपत्र, एस.आर. रजिस्टर संधारण एवं टी.सी. जारी करना',
    preferredPostHint: 'l2|social|hindi',
  },
  {
    id: 'chg-ptm',
    titleEn: 'Mega PTM & Student Progress Card Incharge',
    titleHi: 'मेगा अभिभावक-शिक्षक बैठक (PTM) एवं प्रगति-पत्र प्रभारी',
    category: 'academic',
    shiviraScheduleEn: 'Oct (Mega PTM), Jan & Apr 30 (Result Day)',
    shiviraScheduleHi: 'अक्टूबर (मेगा PTM), जनवरी एवं 30 अप्रैल (परिणाम दिवस)',
    shiviraMonths: [10, 1, 4],
    dutiesEn: 'Parent invitation, Mega PTM attendance record, report card distribution & feedback documentation',
    dutiesHi: 'अभिभावक निमंत्रण, मेगा PTM उपस्थिति रजिस्टर एवं प्रगति-पत्र वितरण कार्यवाही',
    preferredPostHint: 'l2|l1|sanskrit|hindi',
  },

  // 2. Portals & Digital
  {
    id: 'chg-shaladarpan',
    titleEn: 'ShalaDarpan Portal & Daily Attendance Incharge',
    titleHi: 'शाला दर्पण पोर्टल एवं दैनिक उपस्थिति प्रभारी',
    category: 'portal',
    shiviraScheduleEn: 'Daily / Continuous (All 12 Months)',
    shiviraScheduleHi: 'प्रतिदिन / निरंतर (वर्ष पर्यंत)',
    shiviraMonths: [7, 8, 9, 10, 11, 12, 1, 2, 3, 4, 5, 6],
    dutiesEn: 'Daily staff & student attendance lock, Format-9/3A updates, scheme entries & portal compliance',
    dutiesHi: 'दैनिक स्टाफ व विद्यार्थी उपस्थिति लॉक, प्रपत्र-9/3A अद्यतन एवं समस्त शाला दर्पण मॉड्यूल प्रविष्टि',
    preferredPostHint: 'computer|ict|math|science',
  },
  {
    id: 'chg-udise',
    titleEn: 'UDISE+ Progression & APAAR / PEN Incharge',
    titleHi: 'UDISE+ प्रोग्रेशन एवं APAAR / PEN प्रमाणीकरण प्रभारी',
    category: 'portal',
    shiviraScheduleEn: 'July–Sept (Certification) & Continuous',
    shiviraScheduleHi: 'जुलाई–सितम्बर (प्रमाणीकरण) एवं निरंतर',
    shiviraMonths: [7, 8, 9],
    dutiesEn: 'Student progression, Dropbox import, School & Teacher profile lock, APAAR ID & PEN audit',
    dutiesHi: 'विद्यार्थी प्रोग्रेशन, ड्रॉपबॉक्स इम्पोर्ट, स्कूल/टीचर प्रोफ़ाइल लॉक व APAAR/PEN सत्यापन',
    preferredPostHint: 'computer|senior|math',
  },
  {
    id: 'chg-ict',
    titleEn: 'ICT Lab, Smart Class & Computer Incharge',
    titleHi: 'ICT लैब, स्मार्ट क्लास एवं कंप्यूटर प्रभारी',
    category: 'portal',
    shiviraScheduleEn: 'Weekly Period 8 (Classes 9–12) & Daily Log',
    shiviraScheduleHi: 'साप्ताहिक कालांश 8 (कक्षा 9–12) एवं दैनिक लॉग',
    shiviraMonths: [7, 8, 9, 10, 11, 12, 1, 2, 3, 4],
    dutiesEn: 'ICT Lab hardware logbook, smart board operation, e-content classes & ShalaDarpan ICT report',
    dutiesHi: 'ICT लैब लॉगबुक, स्मार्ट क्लास संचालन, ई-कंटेंट शिक्षण एवं शाला दर्पण ICT प्रविष्टि',
    preferredPostHint: 'computer|ict|science',
  },
  {
    id: 'chg-ifms',
    titleEn: 'IFMS 3.0, PayManager & Establishment Incharge',
    titleHi: 'IFMS 3.0, पे-मैनेजर एवं संस्थापन (वेतन) प्रभारी',
    category: 'portal',
    shiviraScheduleEn: 'Monthly (Salary Bills) & July (Annual Increment)',
    shiviraScheduleHi: 'मासिक (वेतन बिल) एवं जुलाई (वार्षिक वेतन वृद्धि)',
    shiviraMonths: [7, 3, 1],
    dutiesEn: 'Monthly salary bill verification, July increment orders, DA arrear, service book & GA-55',
    dutiesHi: 'मासिक वेतन बिल सत्यापन, 1 जुलाई वेतन वृद्धि, डीए एरियर, सेवा पुस्तिका एवं GA-55 संधारण',
    preferredPostHint: 'ldc|udc|lecturer|math',
  },

  // 3. Student Welfare & Schemes
  {
    id: 'chg-mdm',
    titleEn: 'MDM (PM POSHAN) & Bal Gopal Milk Incharge',
    titleHi: 'एमडीएम (पीएम पोषण) एवं बाल गोपाल दूध प्रभारी',
    category: 'welfare',
    shiviraScheduleEn: 'Daily Feeding & Monthly Return (March Audit)',
    shiviraScheduleHi: 'दैनिक पोषाहार वितरण, मासिक प्रपत्र व मार्च ऑडिट',
    shiviraMonths: [7, 8, 9, 10, 11, 12, 1, 2, 3, 4],
    dutiesEn: 'Daily student count, conversion cost & foodgrain stock register, milk distribution & IVRS/portal SMS',
    dutiesHi: 'दैनिक छात्र संख्या, कन्वर्जन राशि व खाद्यान्न स्टॉक रजिस्टर, दूध वितरण एवं दैनिक SMS/पोर्टल प्रविष्टि',
    preferredPostHint: 'l1|l2|social',
  },
  {
    id: 'chg-ftb',
    titleEn: 'Free Textbook (FTB) & Library Incharge',
    titleHi: 'निःशुल्क पाठ्यपुस्तक (FTB) एवं पुस्तकालय प्रभारी',
    category: 'welfare',
    shiviraScheduleEn: 'May (Demand Lock), July (Distribution) & P8 Library',
    shiviraScheduleHi: 'मई (मांग लॉक), जुलाई (वितरण) एवं कालांश 8 पुस्तकालय',
    shiviraMonths: [5, 7, 8],
    dutiesEn: 'ShalaDarpan FTB demand lock, nodal receipt, class-wise book distribution & library issue register',
    dutiesHi: 'FTB मांग लॉक, नोडल से प्राप्ति, कक्षावार पाठ्यपुस्तक वितरण एवं पुस्तकालय इश्यू रजिस्टर संधारण',
    preferredPostHint: 'librarian|hindi|sanskrit',
  },
  {
    id: 'chg-scholarship',
    titleEn: 'Scholarship & Lado Protsahan Yojana Incharge',
    titleHi: 'छात्रवृत्ति एवं लाडो प्रोत्साहन योजना प्रभारी',
    category: 'welfare',
    shiviraScheduleEn: 'Aug–Nov (Portal Application & Verification)',
    shiviraScheduleHi: 'अगस्त–नवम्बर (पोर्टल आवेदन एवं सत्यापन)',
    shiviraMonths: [8, 9, 10, 11],
    dutiesEn: 'Pre/Post-Matric SC/ST/OBC/MBC scholarships, Lado Protsahan & Jan Aadhaar authentication',
    dutiesHi: 'पूर्व/उत्तर मैट्रिक छात्रवृत्ति, लाडो प्रोत्साहन योजना आवेदन, जनाधार प्रमाणीकरण व पोर्टल लॉक',
    preferredPostHint: 'social|hindi|l2',
  },
  {
    id: 'chg-transport',
    titleEn: 'Transport Voucher, Free Cycle & Uniform Incharge',
    titleHi: 'ट्रांसपोर्ट वाउचर, निःशुल्क साइकिल एवं यूनिफ़ॉर्म प्रभारी',
    category: 'welfare',
    shiviraScheduleEn: 'July–Sept (Entry) & Feb–Mar (DBT Disbursement)',
    shiviraScheduleHi: 'जुलाई–सितम्बर (प्रविष्टि) एवं फ़र–मार्च (DBT भुगतान)',
    shiviraMonths: [7, 8, 9, 2, 3],
    dutiesEn: 'Distance rule eligibility (1/2/5 km), Class 9 girls bicycle distribution, DBT uniform verification',
    dutiesHi: 'दूरी नियम अनुसार ट्रांसपोर्ट वाउचर पात्रता, कक्षा 9 बालिका साइकिल एवं यूनिफ़ॉर्म DBT सत्यापन',
    preferredPostHint: 'l2|social|pti',
  },
  {
    id: 'chg-gargi',
    titleEn: 'Gargi Puraskar, Balika Shiksha & Inspire Award Incharge',
    titleHi: 'गार्गी पुरस्कार, बालिका शिक्षा एवं इंस्पायर अवार्ड प्रभारी',
    category: 'welfare',
    shiviraScheduleEn: 'Aug–Oct (Nomination) & Jan–Feb (Vasant Panchami)',
    shiviraScheduleHi: 'अगस्त–अक्टूबर (नामांकन) एवं जन–फ़र (बसंत पंचमी)',
    shiviraMonths: [8, 9, 10, 1, 2],
    dutiesEn: '75%+ board girls Gargi/Balika Protsahan verification, Meena Manch & INSPIRE Award science ideas',
    dutiesHi: '75%+ बोर्ड बालिका गार्गी/प्रोत्साहन सत्यापन, मीना मंच एवं इंस्पायर अवार्ड मानक नामांकन',
    preferredPostHint: 'science|female|smt',
  },

  // 4. Shivira Activities & Celebrations
  {
    id: 'chg-nobagday',
    titleEn: 'Saturday No-Bag-Day & Bal Sabha Incharge',
    titleHi: 'शनिवार नो-बैग-डे एवं बाल सभा प्रभारी',
    category: 'shivira',
    shiviraScheduleEn: 'Every Saturday (1st–5th Sat Shivira Themes)',
    shiviraScheduleHi: 'प्रत्येक शनिवार (1 से 5 शनिवार शिविरा थीम)',
    shiviraMonths: [7, 8, 9, 10, 11, 12, 1, 2, 3, 4],
    dutiesEn: 'Organize all 5 Saturday themes (Rajasthan, Language, Sports, Science, Bal Sabha) & maintain photo register',
    dutiesHi: 'पांचों शनिवार नो-बैग-डे थीम (राजस्थान, भाषा, खेल, विज्ञान, बाल सभा) आयोजन व रजिस्टर संधारण',
    preferredPostHint: 'l2|l1|hindi',
  },
  {
    id: 'chg-prayer',
    titleEn: 'Morning Prayer Assembly & Discipline Incharge',
    titleHi: 'प्रार्थना सभा एवं विद्यालय अनुशासन प्रभारी',
    category: 'shivira',
    shiviraScheduleEn: 'Daily Morning Assembly (All Working Days)',
    shiviraScheduleHi: 'प्रतिदिन प्रार्थना सभा (सभी कार्य दिवस)',
    shiviraMonths: [7, 8, 9, 10, 11, 12, 1, 2, 3, 4],
    dutiesEn: '25-min Shivira prayer format, news, thought, pledge, National Anthem, uniform & campus discipline',
    dutiesHi: '25 मिनट शिविरा प्रार्थना सभा संचालन, समाचार, सुविचार, प्रतिज्ञा, राष्ट्रगान एवं अनुशासन व्यवस्था',
    preferredPostHint: 'pti|sanskrit|senior',
  },
  {
    id: 'chg-festivals',
    titleEn: 'National Festivals & Cultural Program Incharge',
    titleHi: 'राष्ट्रीय पर्व, जयंती एवं सांस्कृतिक कार्यक्रम प्रभारी',
    category: 'shivira',
    shiviraScheduleEn: 'Aug 15, Sept 5, Oct 2, Nov 14, Dec (Annual Day), Jan 26, Apr 14',
    shiviraScheduleHi: '15 अगस्त, 5 सितम्बर, 2 अक्टूबर, 14 नवम्बर, वार्षिकोत्सव, 26 जनवरी, 14 अप्रैल',
    shiviraMonths: [8, 9, 10, 11, 12, 1, 4],
    dutiesEn: 'Independence Day, Teachers Day, Gandhi Jayanti, Bal Mela, Annual Function & Republic Day stage management',
    dutiesHi: 'स्वतंत्रता/गणतंत्र दिवस, शिक्षक दिवस, गांधी जयंती, बाल मेला, वार्षिकोत्सव एवं सांस्कृतिक मंच संचालन',
    preferredPostHint: 'hindi|sanskrit|english',
  },
  {
    id: 'chg-sports',
    titleEn: 'Sports, Yoga Day & Surya Namaskar Incharge',
    titleHi: 'खेलकूद, अंतर्राष्ट्रीय योग दिवस एवं सूर्य नमस्कार प्रभारी',
    category: 'shivira',
    shiviraScheduleEn: 'June 21 (Yoga), Aug–Sept (Tournaments), Jan 12 (Youth Day)',
    shiviraScheduleHi: '21 जून (योग दिवस), अगस्त–सितम्बर (खेल प्रतियोगिता), 12 जनवरी (युवा दिवस)',
    shiviraMonths: [6, 8, 9, 1],
    dutiesEn: 'Block/District sports team prep, ground maintenance, June 21 Yoga Day & Jan 12 Surya Namaskar',
    dutiesHi: 'ब्लॉक/जिला खेलकूद दल तैयारी, खेल मैदान, 21 जून योग दिवस एवं सूर्य नमस्कार सामूहिक अभ्यास',
    preferredPostHint: 'pti|physical',
  },
  {
    id: 'chg-scout',
    titleEn: 'Scout & Guide / NSS / Eco Club Incharge',
    titleHi: 'स्काउट-गाइड / एनएसएस / इको क्लब प्रभारी',
    category: 'shivira',
    shiviraScheduleEn: 'July–Aug (Hariyalo Rajasthan Plantation) & Year-round',
    shiviraScheduleHi: 'जुलाई–अगस्त (हरियालो राजस्थान वृक्षारोपण) एवं वर्ष पर्यंत',
    shiviraMonths: [7, 8, 11],
    dutiesEn: 'Scout/Guide troop registration, Hariyalo Rajasthan plantation geo-tagging & environmental rallies',
    dutiesHi: 'स्काउट-गाइड दल पंजीकरण, हरियालो राजस्थान वृक्षारोपण जियो-टैगिंग एवं पर्यावरण जागरूकता रैली',
    preferredPostHint: 'geography|social|pti',
  },
  {
    id: 'chg-science-club',
    titleEn: 'Science Club, Lab & National Science Day Incharge',
    titleHi: 'विज्ञान क्लब, प्रयोगशाला एवं राष्ट्रीय विज्ञान दिवस प्रभारी',
    category: 'shivira',
    shiviraScheduleEn: '4th Saturday & Feb 28 (Science Exhibition)',
    shiviraScheduleHi: 'चतुर्थ शनिवार एवं 28 फ़रवरी (विज्ञान मॉडल प्रदर्शनी)',
    shiviraMonths: [2, 11, 8],
    dutiesEn: 'Science laboratory stock & practicals, Feb 28 Science Day exhibition & 4th Sat innovation activities',
    dutiesHi: 'विज्ञान प्रयोगशाला संधारण, 28 फ़रवरी विज्ञान दिवस प्रदर्शनी एवं चतुर्थ शनिवार वैज्ञानिक गतिविधियां',
    preferredPostHint: 'science|physics|chemistry|biology',
  },
  {
    id: 'chg-literary',
    titleEn: 'Literary Club, Hindi Diwas & Constitution Day Incharge',
    titleHi: 'साहित्यिक मंच, हिंदी दिवस एवं संविधान दिवस प्रभारी',
    category: 'shivira',
    shiviraScheduleEn: 'Sept 14 (Hindi Diwas) & Nov 26 (Constitution Day)',
    shiviraScheduleHi: '14 सितम्बर (हिंदी दिवस) एवं 26 नवम्बर (संविधान दिवस)',
    shiviraMonths: [9, 11],
    dutiesEn: 'Debate, essay, quiz competitions, Sept 14 Hindi Diwas & Nov 26 Constitution Preamble reading',
    dutiesHi: 'वाद-विवाद, निबंध, क्विज़, 14 सितम्बर हिंदी दिवस एवं 26 नवम्बर संविधान उद्देशिका वाचन कार्यक्रम',
    preferredPostHint: 'hindi|political|english',
  },

  // 5. Governance & Campus
  {
    id: 'chg-smcsdmc',
    titleEn: 'SMC / SDMC & Amavasya Meeting Incharge',
    titleHi: 'SMC / SDMC एवं अमावस्या बैठक प्रभारी',
    category: 'governance',
    shiviraScheduleEn: 'Every Amavasya & July (Annual Reconstitution)',
    shiviraScheduleHi: 'प्रत्येक अमावस्या एवं जुलाई (वार्षिक गठन बैठक)',
    shiviraMonths: [7, 8, 9, 10, 11, 12, 1, 2, 3, 4],
    dutiesEn: 'Monthly Amavasya agenda notice, SMC/SDMC minutes register, School Development Plan (SDP) & ShalaDarpan entry',
    dutiesHi: 'मासिक अमावस्या बैठक एजेंडा, कार्यवाही रजिस्टर, विद्यालय विकास योजना एवं शाला दर्पण प्रविष्टि',
    preferredPostHint: 'lecturer|senior|social',
  },
  {
    id: 'chg-grant',
    titleEn: 'Composite Grant, Stock & Purchase Committee Incharge',
    titleHi: 'कम्पोज़िट ग्रांट, भंडार एवं क्रय समिति प्रभारी',
    category: 'governance',
    shiviraScheduleEn: 'Session-long & March (Financial Year Closing Audit)',
    shiviraScheduleHi: 'संपूर्ण सत्र एवं मार्च (वित्तीय वर्ष समापन ऑडिट)',
    shiviraMonths: [7, 12, 2, 3],
    dutiesEn: 'Composite School Grant bills/vouchers, SNA/PFMS compliance, Stock Register verification & March UC',
    dutiesHi: 'कम्पोज़िट स्कूल ग्रांट बिल-वाउचर, भंडार रजिस्टर सत्यापन एवं मार्च उपयोगिता प्रमाण-पत्र (UC)',
    preferredPostHint: 'lecturer|math|economics',
  },
  {
    id: 'chg-swachhata',
    titleEn: 'Swachhata Pakhwada, Sanitation & Water Incharge',
    titleHi: 'स्वच्छता पखवाड़ा, परिसर स्वच्छता एवं पेयजल प्रभारी',
    category: 'governance',
    shiviraScheduleEn: 'Daily & Sept (Swachhata Pakhwada) + Oct 2',
    shiviraScheduleHi: 'प्रतिदिन, सितम्बर (स्वच्छता पखवाड़ा) एवं 2 अक्टूबर',
    shiviraMonths: [9, 10, 6],
    dutiesEn: 'Classroom/toilet cleanliness, safe drinking water tank cleaning, Swachhata Pakhwada reports',
    dutiesHi: 'कक्षा-कक्ष व शौचालय स्वच्छता, पेयजल टंकी सफाई एवं सितम्बर स्वच्छता पखवाड़ा रिपोर्टिंग',
    preferredPostHint: 'l1|pti|social',
  },
  {
    id: 'chg-bhamashah',
    titleEn: 'Bhamashah Motivation & Community Mobilization Incharge',
    titleHi: 'भामाशाह प्रेरक एवं जनसहभागिता प्रभारी',
    category: 'governance',
    shiviraScheduleEn: 'Dec (Bhamashah Samman) & Year-round',
    shiviraScheduleHi: 'दिसम्बर (भामाशाह सम्मान समारोह) एवं वर्ष पर्यंत',
    shiviraMonths: [12, 1, 7],
    dutiesEn: 'Donor coordination, Gyan Sankalp portal entries, Bhamashah Samman register & community outreach',
    dutiesHi: 'भामाशाह समन्वय, ज्ञान संकल्प पोर्टल प्रविष्टि, भामाशाह सम्मान रजिस्टर एवं जनसहभागिता',
    preferredPostHint: 'lecturer|senior|hindi',
  },
  {
    id: 'chg-health',
    titleEn: 'School Health Checkup (RBSK) & First Aid Incharge',
    titleHi: 'विद्यालय स्वास्थ्य परीक्षण (RBSK) एवं प्राथमिक उपचार प्रभारी',
    category: 'governance',
    shiviraScheduleEn: 'Sept & Feb (Health Camp & IFA / Deworming)',
    shiviraScheduleHi: 'सितम्बर एवं फ़रवरी (स्वास्थ्य शिविर, IFA एवं कृमि नाशक)',
    shiviraMonths: [9, 2],
    dutiesEn: 'RBSK medical team coordination, BMI/height-weight register, IFA tablet/Albendazole & First-Aid box',
    dutiesHi: 'RBSK स्वास्थ्य दल समन्वय, लंबाई-वजन रजिस्टर, आयरन/एल्बेंडाजोल वितरण व फर्स्ट-एड किट संधारण',
    preferredPostHint: 'science|biology|l1',
  },
];

export const WORK_INCHARGE_STORAGE_KEY = 'shalasahayak_work_incharge_v1';
export const WORK_INCHARGE_SESSIONS_KEY = 'shalasahayak_work_incharge_sessions_v1';

export interface PersistedWorkInchargeState {
  orderNo: string;
  orderDate: string;
  schoolName: string;
  peeoName: string;
  udiseCode: string;
  blockDistrict: string;
  session: string;
  charges: WorkChargeItem[];
  manualStaff: StaffDirectoryItem[];
  allocations: WorkAllocationRow[];
}

export interface SavedWorkSession {
  id: string;
  label: string;
  session: string;
  schoolName: string;
  savedAt: string;
  chargeCount: number;
  assignedCount: number;
  data: PersistedWorkInchargeState;
}

export interface WorkInchargeJsonBackup {
  app: 'ShalaSahayak.in';
  module: 'work-incharge-maker';
  version: 1;
  exportedAt: string;
  data: PersistedWorkInchargeState;
}

const VALID_CHARGE_CATEGORIES = new Set<ChargeCategoryId>([
  'academic',
  'portal',
  'welfare',
  'shivira',
  'governance',
  'custom',
]);

function normalizeCategory(val: unknown): ChargeCategoryId {
  if (typeof val === 'string' && VALID_CHARGE_CATEGORIES.has(val as ChargeCategoryId)) {
    return val as ChargeCategoryId;
  }
  return 'custom';
}

function normalizeMonths(val: unknown): number[] {
  if (!Array.isArray(val)) return [];
  return val
    .map((m) => Number(m))
    .filter((m) => Number.isInteger(m) && m >= 1 && m <= 12);
}

/**
 * Validates and sanitizes an imported JSON backup (wrapped or direct PersistedWorkInchargeState).
 */
export function validateAndParseWorkInchargeJson(
  rawText: string
): { ok: true; state: PersistedWorkInchargeState } | { ok: false; error: string } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { ok: false, error: 'Invalid JSON syntax. Please choose a valid .json backup file.' };
  }

  if (!parsed || typeof parsed !== 'object') {
    return { ok: false, error: 'JSON root must be an object.' };
  }

  const root = parsed as Record<string, unknown>;
  const candidate =
    root.data && typeof root.data === 'object'
      ? (root.data as Record<string, unknown>)
      : root;

  if (!Array.isArray(candidate.allocations) && !Array.isArray(candidate.charges)) {
    return {
      ok: false,
      error: 'File does not contain valid Work Incharge charges or allocations.',
    };
  }

  const rawCharges = Array.isArray(candidate.charges) ? candidate.charges : DEFAULT_SHIVIRA_CHARGES;
  const charges: WorkChargeItem[] = rawCharges
    .filter((c): c is Record<string, unknown> => Boolean(c && typeof c === 'object'))
    .map((c, idx) => ({
      id: typeof c.id === 'string' && c.id.trim() ? c.id.trim() : `chg-imp-${idx + 1}`,
      titleEn: String(c.titleEn ?? c.titleHi ?? `Charge ${idx + 1}`).trim(),
      titleHi: String(c.titleHi ?? c.titleEn ?? `प्रभार ${idx + 1}`).trim(),
      category: normalizeCategory(c.category),
      shiviraScheduleEn: String(c.shiviraScheduleEn ?? '').trim(),
      shiviraScheduleHi: String(c.shiviraScheduleHi ?? c.shiviraScheduleEn ?? '').trim(),
      shiviraMonths: normalizeMonths(c.shiviraMonths),
      dutiesEn: String(c.dutiesEn ?? '').trim(),
      dutiesHi: String(c.dutiesHi ?? c.dutiesEn ?? '').trim(),
      preferredPostHint: typeof c.preferredPostHint === 'string' ? c.preferredPostHint : undefined,
      isCustom: Boolean(c.isCustom),
    }));

  const rawManualStaff = Array.isArray(candidate.manualStaff) ? candidate.manualStaff : [];
  const manualStaff: StaffDirectoryItem[] = rawManualStaff
    .filter((s): s is Record<string, unknown> => Boolean(s && typeof s === 'object' && String(s.name ?? '').trim()))
    .map((s, idx) => ({
      id: typeof s.id === 'string' && s.id.trim() ? s.id.trim() : `manual-imp-${idx + 1}`,
      name: String(s.name).trim(),
      post: String(s.post ?? 'Staff').trim(),
      subject: String(s.subject ?? '').trim(),
      empId: String(s.empId ?? '').trim(),
      mobile: String(s.mobile ?? '').trim(),
      source: 'manual',
    }));

  const rawAllocations = Array.isArray(candidate.allocations) ? candidate.allocations : [];
  const allocations: WorkAllocationRow[] = rawAllocations
    .filter((a): a is Record<string, unknown> => Boolean(a && typeof a === 'object'))
    .map((a, idx) => ({
      id: typeof a.id === 'string' && a.id.trim() ? a.id.trim() : `alloc-imp-${idx + 1}`,
      chargeId: String(a.chargeId ?? `chg-imp-${idx + 1}`).trim(),
      chargeTitleEn: String(a.chargeTitleEn ?? a.chargeTitleHi ?? `Charge ${idx + 1}`).trim(),
      chargeTitleHi: String(a.chargeTitleHi ?? a.chargeTitleEn ?? `प्रभार ${idx + 1}`).trim(),
      category: normalizeCategory(a.category),
      shiviraScheduleEn: String(a.shiviraScheduleEn ?? '').trim(),
      shiviraScheduleHi: String(a.shiviraScheduleHi ?? a.shiviraScheduleEn ?? '').trim(),
      shiviraMonths: normalizeMonths(a.shiviraMonths),
      dutiesEn: String(a.dutiesEn ?? '').trim(),
      dutiesHi: String(a.dutiesHi ?? a.dutiesEn ?? '').trim(),
      inchargeId: String(a.inchargeId ?? '').trim(),
      inchargeName: String(a.inchargeName ?? '').trim(),
      inchargePost: String(a.inchargePost ?? '').trim(),
      coInchargeId: String(a.coInchargeId ?? '').trim(),
      coInchargeName: String(a.coInchargeName ?? '').trim(),
      coInchargePost: String(a.coInchargePost ?? '').trim(),
      remarks: String(a.remarks ?? '').trim(),
    }));

  return {
    ok: true,
    state: {
      orderNo: String(candidate.orderNo ?? 'GSSS/Work-Alloc/2026-27/01').trim(),
      orderDate: String(candidate.orderDate ?? new Date().toISOString().slice(0, 10)).trim(),
      schoolName: String(candidate.schoolName ?? '').trim(),
      peeoName: String(candidate.peeoName ?? '').trim(),
      udiseCode: String(candidate.udiseCode ?? '').trim(),
      blockDistrict: String(candidate.blockDistrict ?? '').trim(),
      session: String(candidate.session ?? '2026-27').trim(),
      charges: charges.length > 0 ? charges : DEFAULT_SHIVIRA_CHARGES,
      manualStaff,
      allocations,
    },
  };
}

export function exportWorkInchargeJsonFile(state: PersistedWorkInchargeState): string {
  const backup: WorkInchargeJsonBackup = {
    app: 'ShalaSahayak.in',
    module: 'work-incharge-maker',
    version: 1,
    exportedAt: new Date().toISOString(),
    data: state,
  };
  const safeSession = (state.session || 'session').replace(/[^a-zA-Z0-9_-]+/g, '-');
  const dateStamp = new Date().toISOString().slice(0, 10);
  const fileName = `work-incharge-${safeSession}-${dateStamp}.json`;

  const blob = new Blob([JSON.stringify(backup, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return fileName;
}

export function loadSavedWorkSessions(): SavedWorkSession[] {
  try {
    const raw = localStorage.getItem(WORK_INCHARGE_SESSIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SavedWorkSession[]) : [];
  } catch {
    return [];
  }
}

export function persistSavedWorkSessions(sessions: SavedWorkSession[]): void {
  try {
    localStorage.setItem(WORK_INCHARGE_SESSIONS_KEY, JSON.stringify(sessions));
  } catch {
    // ignore quota errors
  }
}

export function buildMergedStaffList(
  dbEmployees: ImportedEmployee[],
  manualStaff: StaffDirectoryItem[]
): StaffDirectoryItem[] {
  const seen = new Set<string>();
  const merged: StaffDirectoryItem[] = [];

  for (const emp of dbEmployees) {
    const cleanName = emp.name.trim();
    if (!cleanName) continue;
    const key = cleanName.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    merged.push({
      id: `db-${emp.id}`,
      name: cleanName,
      post: emp.post?.trim() || 'Teacher',
      subject: emp.subject?.trim() || '',
      empId: emp.empId?.trim() || '',
      mobile: emp.mobile?.trim() || '',
      source: 'data-hub',
    });
  }

  for (const ms of manualStaff) {
    const cleanName = ms.name.trim();
    if (!cleanName) continue;
    const key = cleanName.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    merged.push({ ...ms, source: 'manual' });
  }

  return merged;
}

export function createAllocationFromCharge(charge: WorkChargeItem): WorkAllocationRow {
  return {
    id: `alloc-${charge.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    chargeId: charge.id,
    chargeTitleEn: charge.titleEn,
    chargeTitleHi: charge.titleHi || charge.titleEn,
    category: charge.category,
    shiviraScheduleEn: charge.shiviraScheduleEn,
    shiviraScheduleHi: charge.shiviraScheduleHi || charge.shiviraScheduleEn,
    shiviraMonths: [...charge.shiviraMonths],
    dutiesEn: charge.dutiesEn,
    dutiesHi: charge.dutiesHi || charge.dutiesEn,
    inchargeId: '',
    inchargeName: '',
    inchargePost: '',
    coInchargeId: '',
    coInchargeName: '',
    coInchargePost: '',
    remarks: '',
  };
}

/**
 * Smart Shivira Auto-Distributor:
 * Fairly maps unassigned charges across available staff members using post/subject affinity
 * while balancing total primary charge count evenly. Never overwrites already-assigned rows!
 */
export function autoDistributeChargesFairly(
  allocations: WorkAllocationRow[],
  staffList: StaffDirectoryItem[],
  allCharges: WorkChargeItem[]
): WorkAllocationRow[] {
  if (staffList.length === 0) return allocations;

  const chargeHintMap = new Map<string, string>();
  allCharges.forEach((c) => {
    if (c.preferredPostHint) chargeHintMap.set(c.id, c.preferredPostHint.toLowerCase());
  });

  // Count existing primary load per staff member
  const primaryCount = new Map<string, number>();
  staffList.forEach((s) => primaryCount.set(s.id, 0));
  allocations.forEach((row) => {
    if (row.inchargeId && primaryCount.has(row.inchargeId)) {
      primaryCount.set(row.inchargeId, (primaryCount.get(row.inchargeId) ?? 0) + 1);
    }
  });

  return allocations.map((row) => {
    // Keep existing manual or selected assignment intact
    if (row.inchargeName.trim()) return row;

    const hintPattern = chargeHintMap.get(row.chargeId);
    const hintRegex = hintPattern ? new RegExp(hintPattern, 'i') : null;

    // Pick staff with lowest load, breaking ties by subject/post affinity
    const ranked = [...staffList].sort((a, b) => {
      const loadA = primaryCount.get(a.id) ?? 0;
      const loadB = primaryCount.get(b.id) ?? 0;
      const matchA = hintRegex && hintRegex.test(`${a.post} ${a.subject} ${a.name}`) ? 1 : 0;
      const matchB = hintRegex && hintRegex.test(`${b.post} ${b.subject} ${b.name}`) ? 1 : 0;
      // Allow a small affinity preference (-0.6 load bonus) without overloading anyone
      const scoreA = loadA - matchA * 0.6;
      const scoreB = loadB - matchB * 0.6;
      return scoreA - scoreB;
    });

    const chosen = ranked[0];
    if (!chosen) return row;

    primaryCount.set(chosen.id, (primaryCount.get(chosen.id) ?? 0) + 1);

    // Optional Co-Incharge if >= 2 staff exist (pick next lightest distinct staff)
    const coCandidate = ranked.find((s) => s.id !== chosen.id);

    return {
      ...row,
      inchargeId: chosen.id,
      inchargeName: chosen.name,
      inchargePost: chosen.post,
      coInchargeId: coCandidate && !row.coInchargeName.trim() ? coCandidate.id : row.coInchargeId,
      coInchargeName: coCandidate && !row.coInchargeName.trim() ? coCandidate.name : row.coInchargeName,
      coInchargePost: coCandidate && !row.coInchargeName.trim() ? coCandidate.post : row.coInchargePost,
    };
  });
}

export function getCategoryLabel(cat: ChargeCategoryId, lang: Language): string {
  const found = CHARGE_CATEGORIES.find((c) => c.id === cat);
  if (!found) return cat;
  return lang === 'hi' ? found.hi : found.en;
}
