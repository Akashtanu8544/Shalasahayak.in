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
  { id: 'portal', en: 'A. Portal, Establishment & Office', hi: 'A. पोर्टल, संस्थापन एवं कार्यालय प्रभार' },
  { id: 'academic', en: 'B. Academic, Classroom & Exam', hi: 'B. शैक्षणिक, कक्षा एवं परीक्षा प्रभार' },
  { id: 'welfare', en: 'C. Student Welfare, Schemes & MDM', hi: 'C. छात्र कल्याण, योजनाएं एवं एमडीएम' },
  { id: 'shivira', en: 'D. Co-Curricular, Clubs & Safety', hi: 'D. सह-शैक्षणिक, क्लब, सुरक्षा एवं शिविरा' },
  { id: 'governance', en: 'E. Governance, Funds & Infrastructure', hi: 'E. प्रशासन, कोष एवं भौतिक संसाधन' },
  { id: 'custom', en: 'F. Custom School Charges', hi: 'F. कस्टम विद्यालय प्रभार' },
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
  subTasksEn?: string[];
  subTasksHi?: string[];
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
  subTasksEn?: string[];
  subTasksHi?: string[];
  inchargeId: string; // StaffDirectoryItem.id or '__manual__' or ''
  inchargeName: string;
  inchargePost: string;
  coInchargeId: string; // StaffDirectoryItem.id or '__manual__' or ''
  coInchargeName: string;
  coInchargePost: string;
  remarks: string;
}

export const WORK_INCHARGE_CATALOG_VERSION = 2;

export const DEFAULT_SHIVIRA_CHARGES: WorkChargeItem[] = [
  // =========================================================================
  // A. Portal, Establishment & Office Charges (9)
  // =========================================================================
  {
    id: 'chg-shaladarpan-main',
    titleEn: 'Shala Darpan Main Incharge',
    titleHi: 'शाला दर्पण मुख्य प्रभारी',
    category: 'portal',
    shiviraScheduleEn: 'Daily / Continuous (All 12 Months)',
    shiviraScheduleHi: 'प्रतिदिन / निरंतर (वर्ष पर्यंत)',
    shiviraMonths: [7, 8, 9, 10, 11, 12, 1, 2, 3, 4, 5, 6],
    dutiesEn: 'Overall school profile, portal coordination, Format-3A/9 monitoring, sync & compliance',
    dutiesHi: 'संपूर्ण विद्यालय प्रोफ़ाइल, पोर्टल समन्वय, प्रपत्र-3A/9 मॉनिटरिंग, डेटा सिंक एवं अनुपालना',
    subTasksEn: [
      'Update overall school profile, infrastructure & teacher mapping on Shala Darpan',
      'Monitor Format-3A & Prapatra-9 completeness across all classes',
      'Coordinate portal deadlines, data sync & district/PEEO compliance',
    ],
    subTasksHi: [
      'शाला दर्पण पर संपूर्ण विद्यालय प्रोफ़ाइल, संसाधन व स्टाफ मैपिंग अद्यतन रखना',
      'सभी कक्षाओं के प्रपत्र-3A एवं प्रपत्र-9 की पूर्णता की मॉनिटरिंग करना',
      'समस्त पोर्टल टाइमलाइन, डेटा सिंक व पीईईओ/जिला अनुपालना का समन्वय करना',
    ],
    preferredPostHint: 'computer|ict|math|senior',
  },
  {
    id: 'chg-office-establishment',
    titleEn: 'Office & Establishment Incharge',
    titleHi: 'कार्यालय एवं संस्थापन प्रभारी',
    category: 'portal',
    shiviraScheduleEn: 'All Working Days (Session-long)',
    shiviraScheduleHi: 'सभी कार्य दिवस (वर्ष पर्यंत)',
    shiviraMonths: [7, 8, 9, 10, 11, 12, 1, 2, 3, 4, 5, 6],
    dutiesEn: 'Prapatra-10 (Form-10), service records, joining/relieving, leave records, official correspondence',
    dutiesHi: 'प्रपत्र-10, सेवा अभिलेख, कार्यग्रहण/कार्यमुक्ति, अवकाश रजिस्टर एवं राजकीय पत्राचार संधारण',
    subTasksEn: [
      'Maintain Staff Form-10 (Prapatra-10) & service book entries accurately',
      'Process joining, relieving, CL/PL/CCL/Medical leave registers & dispatch ledger',
      'Draft official correspondence with CBEO/DEO/Directorate & preserve guard files',
    ],
    subTasksHi: [
      'कार्मिक प्रपत्र-10 एवं सेवा पुस्तिका की नियमित प्रविष्टियाँ अद्यतन रखना',
      'कार्यग्रहण, कार्यमुक्ति, CL/PL/CCL/मेडिकल अवकाश पंजिका व आवक-जावक संधारण',
      'CBEO/DEO/निदेशालय से राजकीय पत्राचार व गार्ड फाइल का संधारण करना',
    ],
    preferredPostHint: 'ldc|udc|aaO|senior',
  },
  {
    id: 'chg-daily-attendance',
    titleEn: 'Daily Attendance Incharge',
    titleHi: 'दैनिक उपस्थिति प्रभारी',
    category: 'portal',
    shiviraScheduleEn: 'Daily Morning Lock (All Working Days)',
    shiviraScheduleHi: 'प्रतिदिन प्रातःकालीन लॉक (सभी कार्य दिवस)',
    shiviraMonths: [7, 8, 9, 10, 11, 12, 1, 2, 3, 4],
    dutiesEn: 'Staff & student daily attendance lock on Shala Darpan & Teacher App',
    dutiesHi: 'शाला दर्पण एवं शाला दर्पण टीचर ऐप पर स्टाफ व विद्यार्थी दैनिक उपस्थिति लॉक करना',
    subTasksEn: [
      'Lock daily staff attendance & leave status on Shala Darpan Staff Window / Teacher App',
      'Compile class-wise daily student attendance and lock on Shala Darpan before cutoff',
      'Reconcile monthly attendance summary for MDM & scholarship eligibility',
    ],
    subTasksHi: [
      'शाला दर्पण व टीचर ऐप पर प्रतिदिन निर्धारित समय पर स्टाफ उपस्थिति लॉक करना',
      'कक्षावार दैनिक छात्र उपस्थिति संकलित कर शाला दर्पण पोर्टल पर लॉक करना',
      'MDM व छात्रवृत्ति हेतु मासिक उपस्थिति प्रतिशत का मिलान करना',
    ],
    preferredPostHint: 'computer|l2|l1',
  },
  {
    id: 'chg-udise-apaar',
    titleEn: 'UDISE+ & APAAR / PEN Incharge',
    titleHi: 'यू-डाईस+ एवं APAAR / PEN प्रभारी',
    category: 'portal',
    shiviraScheduleEn: 'July–Sept (Progression/Certification) & Continuous',
    shiviraScheduleHi: 'जुलाई–सितम्बर (प्रोग्रेशन/प्रमाणीकरण) एवं निरंतर',
    shiviraMonths: [7, 8, 9, 10],
    dutiesEn: 'Student progression, Dropbox import, school/teacher profile certification, APAAR ID & PEN verification',
    dutiesHi: 'स्टूडेंट प्रोग्रेशन, ड्रॉपबॉक्स इम्पोर्ट, स्कूल/टीचर प्रोफ़ाइल प्रमाणीकरण एवं APAAR ID/PEN सत्यापन',
    subTasksEn: [
      'Complete annual Student Progression module & import incoming students from Dropbox',
      'Verify & certify UDISE+ School Profile, Facilities & Teacher Profile DCF',
      'Generate, link & correct student APAAR IDs and Permanent Education Numbers (PEN)',
    ],
    subTasksHi: [
      'वार्षिक स्टूडेंट प्रोग्रेशन व ड्रॉपबॉक्स से नवीन विद्यार्थियों का इम्पोर्ट पूर्ण करना',
      'UDISE+ स्कूल प्रोफ़ाइल, सुविधा व टीचर प्रोफ़ाइल DCF का सत्यापन एवं लॉक करना',
      'विद्यार्थियों की APAAR ID व PEN जनरेट कर आधार/नाम त्रुटि सुधार करना',
    ],
    preferredPostHint: 'computer|ict|math',
  },
  {
    id: 'chg-ifms-salary',
    titleEn: 'IFMS 3.0 / PayManager & Salary Incharge',
    titleHi: 'वेतन एवं IFMS 3.0 प्रभारी',
    category: 'portal',
    shiviraScheduleEn: 'Monthly (Salary Bills), July (Increment) & Feb–Mar (Tax)',
    shiviraScheduleHi: 'मासिक (वेतन बिल), जुलाई (वेतन वृद्धि) एवं फ़र–मार्च (आयकर)',
    shiviraMonths: [7, 10, 1, 2, 3],
    dutiesEn: 'Monthly salary bills, July annual increment, DA arrears, GA-55, service book verification',
    dutiesHi: 'मासिक वेतन बिल, जुलाई वार्षिक वेतन वृद्धि, डीए एरियर, GA-55 एवं सेवा पुस्तिका सत्यापन',
    subTasksEn: [
      'Prepare & verify monthly auto-salary bills, deductions (RGHS/GPF/SI/NPS) & DDO e-Sign on IFMS 3.0',
      'Process July 1 annual increment, DA arrear bills & MACP/probation pay fixation orders',
      'Generate annual GA-55, verify TDS Form-16 & update Service Book pay entries',
    ],
    subTasksHi: [
      'IFMS 3.0 पर मासिक वेतन बिल, कटौतियाँ (RGHS/GPF/SI) व DDO सत्यापन करना',
      '1 जुलाई वार्षिक वेतन वृद्धि, डीए एरियर बिल एवं MACP/स्थायीकरण वेतन स्थिरीकरण तैयार करना',
      'वार्षिक GA-55 जारी करना, आयकर/TDS सत्यापन व सेवा पुस्तिका में वेतन प्रविष्टि करना',
    ],
    preferredPostHint: 'ldc|udc|lecturer|math',
  },
  {
    id: 'chg-rajkaj-samvad',
    titleEn: 'RajKaj (APAR / IPR / e-File) & Shala Samvad Incharge',
    titleHi: 'राजकाज एवं शाला संवाद प्रभारी',
    category: 'portal',
    shiviraScheduleEn: 'Jan (IPR), Apr–Jun (APAR) & Daily Orders',
    shiviraScheduleHi: 'जनवरी (IPR), अप्रैल–जून (APAR) एवं दैनिक आदेश',
    shiviraMonths: [1, 4, 5, 6, 7],
    dutiesEn: 'APAR channel tracking, IPR reminders, departmental orders',
    dutiesHi: 'APAR चैनल ट्रैकिंग, अचल संपत्ति विवरण (IPR) रिमाइंडर एवं शाला संवाद विभागीय आदेश संधारण',
    subTasksEn: [
      'Configure APAR reporting/reviewing hierarchy & track timely employee submission on RajKaj',
      'Ensure annual Immovable Property Return (IPR) filing by all staff in January',
      'Check Shala Samvad / SSO departmental circulars daily & circulate to concerned incharges',
    ],
    subTasksHi: [
      'राजकाज पर APAR चैनल सेटअप करना व समयबद्ध ऑनलाइन प्रविष्टि ट्रैक करना',
      'जनवरी माह में समस्त कार्मिकों द्वारा IPR (अचल संपत्ति विवरण) भरवाना सुनिश्चित करना',
      'शाला संवाद पोर्टल से दैनिक विभागीय आदेश डाउनलोड कर संबंधित प्रभारियों को सूचित करना',
    ],
    preferredPostHint: 'lecturer|ldc|computer',
  },
  {
    id: 'chg-ict-smartclass',
    titleEn: 'ICT Lab, Smart Class & Computer Incharge',
    titleHi: 'ICT लैब एवं कंप्यूटर प्रभारी',
    category: 'portal',
    shiviraScheduleEn: 'Weekly Period 8 (Classes 9–12) & Daily Log',
    shiviraScheduleHi: 'साप्ताहिक कालांश 8 (कक्षा 9–12) एवं दैनिक लॉग',
    shiviraMonths: [7, 8, 9, 10, 11, 12, 1, 2, 3, 4],
    dutiesEn: 'ICT hardware logbook, smart classroom operation, e-content classes, Shala Darpan ICT entry',
    dutiesHi: 'ICT हार्डवेयर लॉगबुक, स्मार्ट क्लास संचालन, ई-कंटेंट कक्षाएं एवं शाला दर्पण ICT प्रविष्टि',
    subTasksEn: [
      'Maintain ICT lab computer/UPS/projector stock & daily usage logbook',
      'Run smart classroom e-content / e-Kaksha sessions & computer practicals per timetable',
      'Submit monthly ICT lab functionality & internet connectivity report on Shala Darpan',
    ],
    subTasksHi: [
      'ICT लैब कंप्यूटर, प्रोजेक्टर, UPS व उपकरणों की लॉगबुक और रखरखाव पंजिका संधारित करना',
      'स्मार्ट क्लासरूम में ई-कंटेंट / ई-कक्षा एवं कंप्यूटर प्रायोगिक कक्षाओं का संचालन करना',
      'शाला दर्पण पर मासिक ICT लैब व इंटरनेट कार्यशीलता की प्रविष्टि करना',
    ],
    preferredPostHint: 'computer|ict|science',
  },
  {
    id: 'chg-shala-sambalan',
    titleEn: 'Shala Sambalan / Shala Siddhi Incharge',
    titleHi: 'शाला संबलन एवं शाला सिद्धि प्रभारी',
    category: 'portal',
    shiviraScheduleEn: 'Aug–Nov (Evaluation) & Continuous Inspection',
    shiviraScheduleHi: 'अगस्त–नवम्बर (मूल्यांकन) एवं नियमित निरीक्षण',
    shiviraMonths: [8, 9, 10, 11, 1, 2],
    dutiesEn: 'Inspection readiness, school self-evaluation & ranking data',
    dutiesHi: 'विद्यालय निरीक्षण तैयारी, शाला सिद्धि स्व-मूल्यांकन एवं रैंकिंग डेटा अद्यतन',
    subTasksEn: [
      'Keep Shala Sambalan inspection checklist, academic registers & evidence folders ready',
      'Complete Shala Siddhi 7-domain self-evaluation & external evaluation matrix annually',
      'Audit school ranking indicators (attendance, learning outcomes, schemes) before lock',
    ],
    subTasksHi: [
      'शाला संबलन निरीक्षण चेकलिस्ट, शैक्षणिक रजिस्टर व साक्ष्य पत्रावली अद्यतन रखना',
      'शाला सिद्धि के सभी 7 डोमेन का वार्षिक स्व-मूल्यांकन व पोर्टल प्रविष्टि पूर्ण करना',
      'शाला दर्पण रैंकिंग मानकों (उपस्थिति, परिणाम, योजनाएं) का नियमित मिलान करना',
    ],
    preferredPostHint: 'lecturer|senior|social',
  },
  {
    id: 'chg-rti-grievance',
    titleEn: 'RTI / Public Information & Grievance Incharge',
    titleHi: 'लोक सूचना एवं परिवेदना प्रभारी',
    category: 'portal',
    shiviraScheduleEn: 'Continuous (30-Day Statutory RTI Timeline)',
    shiviraScheduleHi: 'निरंतर (30-दिवसीय RTI समय-सीमा)',
    shiviraMonths: [7, 8, 9, 10, 11, 12, 1, 2, 3, 4, 5, 6],
    dutiesEn: 'RTI replies and student/parent grievance register',
    dutiesHi: 'सूचना का अधिकार (RTI) प्रत्युत्तर एवं विद्यार्थी/अभिभावक परिवेदना पंजिका संधारण',
    subTasksEn: [
      'Log incoming RTI applications and dispatch factual replies within 30 statutory days',
      'Maintain Student/Parent Grievance Register & Sampark Portal complaint resolution log',
      'Compile quarterly/annual RTI disposal returns for PIO/CBEO office',
    ],
    subTasksHi: [
      'प्राप्त RTI आवेदनों को पंजिका में दर्ज कर 30 दिवस की समय-सीमा में तथ्यात्मक जवाब भिजवाना',
      'विद्यार्थी एवं अभिभावक परिवेदना रजिस्टर व राजस्थान संपर्क पोर्टल शिकायत निस्तारण रिकॉर्ड रखना',
      'त्रैमासिक/वार्षिक RTI निस्तारण सूचना उच्च कार्यालय को प्रेषित करना',
    ],
    preferredPostHint: 'lecturer|political|hindi',
  },

  // =========================================================================
  // B. Academic, Classroom & Examination Charges (12)
  // =========================================================================
  {
    id: 'chg-class-teacher',
    titleEn: 'Class Teacher',
    titleHi: 'कक्षाध्यापक',
    category: 'academic',
    shiviraScheduleEn: 'Daily Period 1 & Full Academic Session',
    shiviraScheduleHi: 'प्रतिदिन प्रथम कालांश एवं संपूर्ण सत्र',
    shiviraMonths: [7, 8, 9, 10, 11, 12, 1, 2, 3, 4],
    dutiesEn: 'Prapatra-5, Prapatra-7/7A (3rd language/electives), Prapatra-9, attendance register reconciliation, promotion',
    dutiesHi: 'प्रपत्र-5, प्रपत्र-7/7A (तृतीय भाषा/ऐच्छिक विषय), प्रपत्र-9, उपस्थिति पंजिका मिलान व कक्षोन्नति',
    subTasksEn: [
      'Mark daily student attendance in class register & reconcile totals with Shala Darpan',
      'Verify & lock Prapatra-5, Prapatra-7/7A (3rd language/optional subjects) & Prapatra-9',
      'Track student progress, parent contact & annual class promotion entries',
    ],
    subTasksHi: [
      'कक्षा उपस्थिति पंजिका में दैनिक उपस्थिति दर्ज कर शाला दर्पण से मिलान करना',
      'प्रपत्र-5, प्रपत्र-7/7A (तृतीय भाषा/ऐच्छिक विषय) व प्रपत्र-9 की सटीक प्रविष्टि करना',
      'विद्यार्थी प्रगति, अभिभावक संपर्क एवं सत्रांत कक्षोन्नति (Promotion) पूर्ण करना',
    ],
    preferredPostHint: 'l2|l1|teacher|lecturer',
  },
  {
    id: 'chg-subject-teacher',
    titleEn: 'Subject Teacher',
    titleHi: 'विषयाध्यापक',
    category: 'academic',
    shiviraScheduleEn: 'Daily Teaching Periods & Test Cycles',
    shiviraScheduleHi: 'दैनिक शिक्षण कालांश एवं परख चक्र',
    shiviraMonths: [7, 8, 9, 10, 11, 12, 1, 2, 3, 4],
    dutiesEn: 'Subject-wise marks, CCE/internal evaluation, RKSMBK & exam mapping',
    dutiesHi: 'विषयवार अंक प्रविष्टि, CCE/आंतरिक मूल्यांकन, RKSMBK एवं परीक्षा विषय मैपिंग',
    subTasksEn: [
      'Complete syllabus per Shivira monthly division with teacher diary & lesson planning',
      'Check notebooks, conduct CCE/internal sessional tests & upload subject-wise marks',
      'Verify subject mapping & RKSMBK competency records for assigned classes',
    ],
    subTasksHi: [
      'शिविरा मासिक विभाजन अनुसार शिक्षक डायरी सहित पाठ्यक्रम समय पर पूर्ण करना',
      'गृहकार्य जांच, CCE/सत्रांक मूल्यांकन तथा विषयवार अंक समय पर अपलोड करना',
      'संबद्ध कक्षाओं की विषय मैपिंग एवं RKSMBK दक्षता प्रविष्टि का सत्यापन करना',
    ],
    preferredPostHint: 'teacher|l2|l1|lecturer',
  },
  {
    id: 'chg-timetable',
    titleEn: 'Time Table & Arrangement Incharge',
    titleHi: 'समय-सारणी एवं कालांश व्यवस्था प्रभारी',
    category: 'academic',
    shiviraScheduleEn: 'June–July (Session Start) & Daily Morning Arrangement',
    shiviraScheduleHi: 'जून–जुलाई (सत्रारंभ) एवं दैनिक वैकल्पिक व्यवस्था',
    shiviraMonths: [6, 7, 8, 9, 10, 11, 12, 1, 2, 3, 4],
    dutiesEn: '8-period class/teacher timetable, Period 1 class teacher rule, daily substitution register',
    dutiesHi: '8-कालांश कक्षा/शिक्षक समय-सारणी, प्रथम कालांश कक्षाध्यापक नियम एवं दैनिक अस्थायी व्यवस्था पंजिका',
    subTasksEn: [
      'Prepare clash-free 8-period Master, Class-wise & Teacher-wise timetable with Period 1 class teacher',
      'Allocate Period 7–8 remedial & Saturday No-Bag-Day / library/ICT slots per Shivira norms',
      'Maintain Daily Substitution (Arrangement) Register whenever staff are on leave/duty',
    ],
    subTasksHi: [
      '8-कालांश मास्टर, कक्षावार व शिक्षकवार समय-सारणी (प्रथम कालांश कक्षाध्यापक नियम सहित) बनाना',
      'कालांश 7–8 उपचारात्मक, पुस्तकालय, ICT व शनिवार नो-बैग-डे का शिविरा अनुरूप आवंटन',
      'कार्मिकों के अवकाश पर होने पर दैनिक वैकल्पिक कालांश व्यवस्था (Arrangement) पंजिका संधारित करना',
    ],
    preferredPostHint: 'lecturer|senior|math',
  },
  {
    id: 'chg-exam',
    titleEn: 'Board & Local Examination Incharge',
    titleHi: 'बोर्ड एवं स्थानीय परीक्षा / सत्रांक प्रभारी',
    category: 'academic',
    shiviraScheduleEn: 'Aug (1st Test), Oct (2nd), Dec (Half-Yearly), Feb–Apr (Board/Annual)',
    shiviraScheduleHi: 'अगस्त (प्रथम परख), अक्टूबर (द्वितीय), दिसम्बर (अर्द्धवार्षिक), फ़र–अप्रैल (बोर्ड/वार्षिक)',
    shiviraMonths: [8, 10, 12, 2, 3, 4],
    dutiesEn: 'RBSE 10th/12th & 5th/8th forms, seating plans, invigilation/reliever roster, sessional & exam marks entry, result compilation',
    dutiesHi: 'RBSE 10वीं/12वीं व 5वीं/8वीं आवेदन, बैठक व्यवस्था, वीक्षक रोस्टर, सत्रांक/अंक प्रविष्टि एवं परीक्षा परिणाम',
    subTasksEn: [
      'Verify & lock RBSE 10th/12th and Class 5th/8th board exam forms & nominal rolls',
      'Prepare room-wise seating plans, invigilation/reliever duty rosters & question paper custody',
      'Coordinate Test 1/2/Half-Yearly/Annual exams, lock sessional & exam marks and compile April 30 results',
    ],
    subTasksHi: [
      'RBSE बोर्ड (10वीं/12वीं) एवं प्राथमिक/उच्च प्राथमिक (5वीं/8वीं) बोर्ड फॉर्म व नॉमिनल रोल लॉक करना',
      'कक्षवार बैठक व्यवस्था, वीक्षक/रिलीवर ड्यूटी चार्ट एवं प्रश्नपत्र गोपनीयता संधारण करना',
      'प्रथम/द्वितीय परख, अर्द्धवार्षिक व वार्षिक परीक्षा संचालन, सत्रांक/अंक प्रविष्टि व 30 अप्रैल परिणाम तैयार करना',
    ],
    preferredPostHint: 'lecturer|senior|science',
  },
  {
    id: 'chg-rksmbk',
    titleEn: 'RKSMBK & Baseline Assessment Incharge',
    titleHi: 'RKSMBK एवं आधार रेखा आकलन प्रभारी',
    category: 'academic',
    shiviraScheduleEn: 'July (Baseline), Oct (SA-1), Feb–Apr (SA-2/3)',
    shiviraScheduleHi: 'जुलाई (बेसलाइन), अक्टूबर (आकलन-1), फ़र–अप्रैल (आकलन-2/3)',
    shiviraMonths: [7, 10, 11, 2, 4],
    dutiesEn: 'Baseline grouping, workbook distribution, OCR scanning & competency entry',
    dutiesHi: 'आधार रेखा समूह निर्माण, कार्यपुस्तिका वितरण, OCR स्कैनिंग एवं दक्षता प्रविष्टि',
    subTasksEn: [
      'Conduct July Baseline Assessment for Classes 3–8 & create Group 1/2 remedial clusters',
      'Distribute subject workbooks (Hindi, English, Maths) & track completion',
      'Upload RKSMBK OCR answer sheets on teacher app & verify competency entry',
    ],
    subTasksHi: [
      'कक्षा 3–8 हेतु जुलाई में बेसलाइन आकलन करवाकर समूह-1 एवं समूह-2 का निर्माण करना',
      'हिंदी, अंग्रेजी व गणित कार्यपुस्तिकाओं का वितरण एवं नियमित अभ्यास सुनिश्चित करना',
      'RKSMBK ऐप पर OCR शीट स्कैनिंग एवं दक्षता आकलन प्रविष्टियाँ समयबद्ध पूर्ण करना',
    ],
    preferredPostHint: 'l2|l1|hindi|english',
  },
  {
    id: 'chg-remedial-fln',
    titleEn: 'Remedial Teaching, FLN / NIPUN Bharat & ORF Incharge',
    titleHi: 'उपचारात्मक शिक्षण, FLN एवं ORF प्रभारी',
    category: 'academic',
    shiviraScheduleEn: 'Daily Period 7–8 (All Academic Months)',
    shiviraScheduleHi: 'प्रतिदिन कालांश 7–8 (संपूर्ण सत्र)',
    shiviraMonths: [7, 8, 9, 10, 11, 12, 1, 2, 3],
    dutiesEn: 'Classes 1–8 remedial periods (Period 7–8) and Oral Reading Fluency tracking',
    dutiesHi: 'कक्षा 1–8 हेतु उपचारात्मक कालांश (कालांश 7–8) एवं मौखिक पठन प्रवाह (ORF) ट्रैकिंग',
    subTasksEn: [
      'Ensure daily remedial classes in Periods 7–8 for Group-2 / slow learners (Classes 1–8)',
      'Conduct FLN / NIPUN Bharat foundational literacy & numeracy tasks for Classes 1–3',
      'Record Oral Reading Fluency (ORF) words-per-minute assessments & progress charts',
    ],
    subTasksHi: [
      'कक्षा 1–8 के पीछे रहे विद्यार्थियों हेतु प्रतिदिन कालांश 7–8 में उपचारात्मक शिक्षण सुनिश्चित करना',
      'कक्षा 1–3 में FLN / निपुण भारत अंतर्गत बुनियादी साक्षरता व संख्या ज्ञान गतिविधियाँ चलाना',
      'विद्यार्थियों की ORF (मौखिक पठन प्रवाह) जांच कर प्रगति चार्ट अद्यतन रखना',
    ],
    preferredPostHint: 'l1|l2|hindi|english',
  },
  {
    id: 'chg-admission-sr',
    titleEn: 'Praveshotsav, Admission & Scholar Register (SR) Incharge',
    titleHi: 'प्रवेशोत्सव, नामांकन एवं एस.आर. रजिस्टर प्रभारी',
    category: 'academic',
    shiviraScheduleEn: 'May (Phase-1 Survey) & June–July (Phase-2 Admissions)',
    shiviraScheduleHi: 'मई (प्रथम चरण सर्वे) एवं जून–जुलाई (द्वितीय चरण प्रवेशोत्सव)',
    shiviraMonths: [5, 6, 7, 8],
    dutiesEn: 'Household survey, dropout tracking, admission forms, SR number allotment & register maintenance',
    dutiesHi: 'हाउसहोल्ड सर्वे, ड्रॉपआउट ट्रैकिंग, प्रवेश प्रपत्र, एस.आर. नंबर आवंटन व रजिस्टर संधारण',
    subTasksEn: [
      'Organize Praveshotsav Phase-1 & 2 household survey and enroll out-of-school / dropout children',
      'Verify admission forms, birth/Aadhaar/Jan Aadhaar documents & assign sequential SR numbers',
      'Maintain Scholar Register (SR) physically and synchronize new admissions on Shala Darpan',
    ],
    subTasksHi: [
      'प्रवेशोत्सव चरण-1 व 2 में हाउसहोल्ड सर्वे करवाकर ड्रॉपआउट व नव-प्रवेशित बालकों का नामांकन करना',
      'प्रवेश प्रपत्र, जन्म तिथि/जनाधार दस्तावेजों की जांच कर क्रमानुसार एस.आर. (SR) नंबर आवंटित करना',
      'भौतिक एस.आर. रजिस्टर का संधारण एवं शाला दर्पण पर नवीन प्रवेश प्रविष्टि करना',
    ],
    preferredPostHint: 'l2|social|hindi',
  },
  {
    id: 'chg-tc-incharge',
    titleEn: 'Transfer Certificate (TC) Incharge',
    titleHi: 'टी.सी. प्रभारी',
    category: 'academic',
    shiviraScheduleEn: 'Session-long (Peak: May–August)',
    shiviraScheduleHi: 'संपूर्ण सत्र (प्रमुख: मई–अगस्त)',
    shiviraMonths: [5, 6, 7, 8, 9, 10],
    dutiesEn: 'Online TC generation on Shala Darpan, SR verification, counterfoil record',
    dutiesHi: 'शाला दर्पण से ऑनलाइन टी.सी. जारी करना, एस.आर. मिलान एवं प्रतिपर्ण (Counterfoil) संधारण',
    subTasksEn: [
      'Verify student SR number, date of birth, category & dues clearance before issuing TC',
      'Generate & verify online Transfer Certificate (TC) through Shala Darpan portal',
      'Preserve signed TC counterfoils, guardian applications & update SR remarks',
    ],
    subTasksHi: [
      'टी.सी. जारी करने से पूर्व एस.आर. रजिस्टर, जन्म तिथि, श्रेणी व बकाया जांच सत्यापित करना',
      'शाला दर्पण पोर्टल से ऑनलाइन स्थानांतरण प्रमाण-पत्र (TC) जनरेट व लॉक करना',
      'हस्ताक्षरित TC प्रतिपर्ण व अभिभावक प्रार्थना पत्र सुरक्षित रखकर एस.आर. में टीप अंकित करना',
    ],
    preferredPostHint: 'l2|ldc|social',
  },
  {
    id: 'chg-mega-ptm',
    titleEn: 'Mega PTM & Progress Card Incharge',
    titleHi: 'मेगा PTM एवं प्रगति-पत्र प्रभारी',
    category: 'academic',
    shiviraScheduleEn: 'Oct (Mega PTM), Jan & April 30 (Result Day)',
    shiviraScheduleHi: 'अक्टूबर (मेगा PTM), जनवरी एवं 30 अप्रैल (परिणाम दिवस)',
    shiviraMonths: [10, 1, 4],
    dutiesEn: 'PTM invitations, attendance & feedback register, report card distribution',
    dutiesHi: 'PTM आमंत्रण, अभिभावक उपस्थिति/फीडबैक पंजिका एवं प्रगति-पत्र वितरण',
    subTasksEn: [
      'Send written/SMS invitations to parents & arrange display desks for Mega PTM',
      'Maintain parent attendance register, feedback log & upload PTM statistics on Shala Darpan',
      'Prepare & distribute signed Holistic/Annual Progress Cards to parents on Result Day',
    ],
    subTasksHi: [
      'मेगा PTM हेतु अभिभावकों को आमंत्रण पत्र/संदेश भेजना व प्रदर्शन स्टॉल की व्यवस्था करना',
      'अभिभावक उपस्थिति एवं सुझाव रजिस्टर संधारित कर शाला दर्पण पर PTM डेटा अपलोड करना',
      'परीक्षा परिणाम दिवस पर हस्ताक्षरित प्रगति-पत्रों का वितरण सुनिश्चित करना',
    ],
    preferredPostHint: 'l2|l1|sanskrit|hindi',
  },
  {
    id: 'chg-career-vocational',
    titleEn: 'Career Guidance & Vocational Education Incharge',
    titleHi: 'कैरियर मार्गदर्शन एवं व्यावसायिक शिक्षा प्रभारी',
    category: 'academic',
    shiviraScheduleEn: 'Monthly Sessions & Board Post-Exam Counseling',
    shiviraScheduleHi: 'मासिक सत्र एवं बोर्ड परीक्षा उपरांत परामर्श',
    shiviraMonths: [8, 9, 11, 1, 2, 4],
    dutiesEn: 'Rajiv Gandhi Career Portal guidance and vocational trade / Prapatra-7A entries',
    dutiesHi: 'राजीव गांधी करियर पोर्टल मार्गदर्शन एवं व्यावसायिक शिक्षा ट्रेड / प्रपत्र-7A प्रविष्टियाँ',
    subTasksEn: [
      'Assist Classes 9–12 students with Rajiv Gandhi Career Portal login & stream/college exploration',
      'Coordinate vocational trade lab sessions, guest lectures & industrial visits (where applicable)',
      'Verify vocational subjects / NSQF entries in Prapatra-7A & board registration forms',
    ],
    subTasksHi: [
      'कक्षा 9–12 के विद्यार्थियों को राजीव गांधी करियर पोर्टल लॉगिन व संकाय/कोर्स मार्गदर्शन देना',
      'व्यावसायिक शिक्षा लैब, अतिथि व्याख्यान एवं क्षेत्रीय भ्रमण (जहाँ लागू हो) का समन्वय करना',
      'प्रपत्र-7A व बोर्ड फॉर्म में व्यावसायिक शिक्षा / NSQF विषय प्रविष्टियाँ सत्यापित करना',
    ],
    preferredPostHint: 'lecturer|vocational|economics',
  },
  {
    id: 'chg-balvatika',
    titleEn: 'Balvatika / Pre-Primary Incharge',
    titleHi: 'बालवाटिका / पूर्व-प्राथमिक प्रभारी',
    category: 'academic',
    shiviraScheduleEn: 'Daily Activity Periods (All Academic Months)',
    shiviraScheduleHi: 'दैनिक गतिविधि कालांश (संपूर्ण सत्र)',
    shiviraMonths: [7, 8, 9, 10, 11, 12, 1, 2, 3, 4],
    dutiesEn: 'Pre-primary enrolment, learning kits & activity tracking',
    dutiesHi: 'पूर्व-प्राथमिक नामांकन, टीएलएम/लर्निंग किट संधारण एवं खेल-आधारित गतिविधि ट्रैकिंग',
    subTasksEn: [
      'Manage PP3+/PP4+/PP5+ pre-primary student enrollment & Shala Darpan Balvatika entries',
      'Maintain Jaadui Pitara / TLM learning kits & child-friendly classroom corners',
      'Track play-based readiness milestones & coordinate with local Anganwadi centre',
    ],
    subTasksHi: [
      'PP3+/PP4+/PP5+ बालवाटिका नामांकन एवं शाला दर्पण बालवाटिका मॉड्यूल अपडेट रखना',
      'जादुई पिटारा व टीएलएम लर्निंग किट का संधारण एवं बाल-मित्र कक्ष व्यवस्था करना',
      'खेल-आधारित सीखने की प्रगति का रिकॉर्ड रखना व आंगनवाड़ी केंद्र से समन्वय करना',
    ],
    preferredPostHint: 'l1|ntt|female|hindi',
  },
  {
    id: 'chg-cwsn-inclusive',
    titleEn: 'CWSN / Inclusive Education Incharge',
    titleHi: 'दिव्यांग / समावेशी शिक्षा प्रभारी',
    category: 'academic',
    shiviraScheduleEn: 'July–Aug (Identification/UDID) & Year-round',
    shiviraScheduleHi: 'जुलाई–अगस्त (पहचान/UDID) एवं वर्ष पर्यंत',
    shiviraMonths: [7, 8, 9, 12, 1],
    dutiesEn: 'Identification, assistive devices, escort/stipend records for CWSN students',
    dutiesHi: 'CWSN विद्यार्थियों की पहचान, सहायक उपकरण वितरण तथा एस्कॉर्ट/स्टाइपेंड भत्ता अभिलेख',
    subTasksEn: [
      'Identify Children With Special Needs (CWSN), map UDID disability certificates on Shala Darpan',
      'Coordinate Samagra Shiksha assessment camps for assistive devices, aids & appliances',
      'Process CWSN Escort Allowance & Girl Stipend bank DBT records cleanly',
    ],
    subTasksHi: [
      'विशेष आवश्यकता वाले बालकों (CWSN) की पहचान कर UDID प्रमाण-पत्र शाला दर्पण पर दर्ज करना',
      'समग्र शिक्षा मेडिकल शिविर में सहायक उपकरणों (व्हीलचेयर, श्रवण यंत्र आदि) का समन्वय करना',
      'CWSN एस्कॉर्ट भत्ता व बालिका स्टाइपेंड DBT रिकॉर्ड समय पर सत्यापित करना',
    ],
    preferredPostHint: 'l1|l2|special|biology',
  },

  // =========================================================================
  // C. Student Welfare, Beneficiary Schemes & MDM Charges (8)
  // =========================================================================
  {
    id: 'chg-beneficiary-portal',
    titleEn: 'Beneficiary Scheme Portal Incharge',
    titleHi: 'लाभार्थी योजना पोर्टल प्रभारी',
    category: 'welfare',
    shiviraScheduleEn: 'July–Dec (Window Deadlines) & Session-long',
    shiviraScheduleHi: 'जुलाई–दिसम्बर (पोर्टल समय-सीमा) एवं वर्ष पर्यंत',
    shiviraMonths: [7, 8, 9, 10, 11, 12, 2, 3],
    dutiesEn: 'Dedicated Incharge Login access for DBT/welfare verification',
    dutiesHi: 'DBT एवं छात्र कल्याण योजनाओं के सत्यापन हेतु शाला दर्पण बेनिफिशियरी पोर्टल प्रभारी लॉगिन संचालन',
    subTasksEn: [
      'Operate Shala Darpan Beneficiary Scheme Portal via dedicated School Incharge Login',
      'Verify student Jan Aadhaar, Aadhaar authentication & IFSC/bank account seeding',
      'Monitor DBT pending list across all welfare schemes and clear objections before lock',
    ],
    subTasksHi: [
      'शाला दर्पण लाभार्थी योजना पोर्टल पर प्रभारी लॉगिन के माध्यम से नियमित सत्यापन करना',
      'विद्यार्थियों के जनाधार, आधार व बैंक खाते (DBT/NPCI) प्रमाणीकरण की जांच करना',
      'समस्त योजनाओं की लंबित DBT सूची की मॉनिटरिंग कर अंतिम तिथि से पूर्व लॉक करना',
    ],
    preferredPostHint: 'computer|social|l2',
  },
  {
    id: 'chg-scholarship',
    titleEn: 'Scholarship Incharge',
    titleHi: 'छात्रवृत्ति प्रभारी',
    category: 'welfare',
    shiviraScheduleEn: 'Aug–Nov (Portal Application & Verification)',
    shiviraScheduleHi: 'अगस्त–नवम्बर (आवेदन एवं पोर्टल सत्यापन)',
    shiviraMonths: [8, 9, 10, 11, 12],
    dutiesEn: 'Pre-Matric/Post-Matric (SC/ST/OBC/MBC/Minority), NMMS, Jan Aadhaar & bank verification',
    dutiesHi: 'पूर्व/उत्तर मैट्रिक (SC/ST/OBC/MBC/अल्पसंख्यक), NMMS छात्रवृत्ति एवं जनाधार/बैंक सत्यापन',
    subTasksEn: [
      'Collect & verify Pre-Matric / Post-Matric scholarship applications (SC/ST/OBC/EBC/Minority/BPL)',
      'Process NMMS, NSP & Swachhakar ward scholarship nominations & annual renewals',
      'Verify caste/income certificates, Jan Aadhaar seeding & forward to CBEO/DDO',
    ],
    subTasksHi: [
      'SC/ST/OBC/MBC/अल्पसंख्यक पूर्व व उत्तर मैट्रिक छात्रवृत्ति आवेदन संकलित एवं सत्यापित करना',
      'NMMS, NSP व विशेष छात्रवृत्ति योजनाओं के नवीन आवेदन एवं नवीनीकरण लॉक करना',
      'जाति/आय प्रमाण-पत्र व जनाधार बैंक मिलान कर पोर्टल पर समय पर अग्रेषित करना',
    ],
    preferredPostHint: 'social|hindi|l2',
  },
  {
    id: 'chg-lado-protsahan',
    titleEn: 'Lado Protsahan / Rajshree & Girl Education Incharge',
    titleHi: 'लाडो प्रोत्साहन / राजश्री एवं बालिका शिक्षा प्रभारी',
    category: 'welfare',
    shiviraScheduleEn: 'Aug–Dec (Eligibility & Kist Verification)',
    shiviraScheduleHi: 'अगस्त–दिसम्बर (पात्रता एवं किस्त सत्यापन)',
    shiviraMonths: [8, 9, 10, 11, 12],
    dutiesEn: 'Girl child incentive tracking, eligibility & portal verification',
    dutiesHi: 'बालिका प्रोत्साहन किस्त ट्रैकिंग, पात्रता जांच एवं पोर्टल सत्यापन',
    subTasksEn: [
      'Identify eligible girls in Class 1, 6, 9 & 12 under Lado Protsahan / Mukhyamantri Rajshree Yojana',
      'Match PCTS / Mamta Card / Jan Aadhaar records with Shala Darpan student profiles',
      'Submit and verify instalment release proposals on the Beneficiary Portal without error',
    ],
    subTasksHi: [
      'लाडो प्रोत्साहन / राजश्री योजना के अंतर्गत कक्षा 1, 6, 9 व 12 की पात्र बालिकाओं की सूची बनाना',
      'PCTS / ममता कार्ड / जनाधार विवरण का शाला दर्पण छात्रा प्रोफ़ाइल से मिलान करना',
      'बेनिफिशियरी पोर्टल पर किस्त स्वीकृति प्रस्ताव त्रुटि-रहित सत्यापित एवं लॉक करना',
    ],
    preferredPostHint: 'female|smt|hindi|l2',
  },
  {
    id: 'chg-gargi-inspire',
    titleEn: 'Gargi Puraskar, Balika Protsahan & INSPIRE Award Incharge',
    titleHi: 'गार्गी पुरस्कार, बालिका प्रोत्साहन एवं इंस्पायर अवार्ड प्रभारी',
    category: 'welfare',
    shiviraScheduleEn: 'Aug–Oct (Nomination) & Jan–Feb (Vasant Panchami)',
    shiviraScheduleHi: 'अगस्त–अक्टूबर (नामांकन) एवं जन–फ़र (बसंत पंचमी)',
    shiviraMonths: [8, 9, 10, 1, 2],
    dutiesEn: '75%+ board girl verification and science model nominations',
    dutiesHi: '75%+ बोर्ड बालिका गार्गी/बालिका प्रोत्साहन सत्यापन एवं इंस्पायर अवार्ड विज्ञान मॉडल नामांकन',
    subTasksEn: [
      'Verify 75%+ marks girls from RBSE 10th & 12th for Gargi Puraskar & Balika Protsahan applications',
      'Coordinate Vasant Panchami Gargi Award ceremony certificates & bank DBT verification',
      'Upload innovative student science ideas on E-MIAS portal for INSPIRE Awards MANAK',
    ],
    subTasksHi: [
      '10वीं व 12वीं बोर्ड में 75%+ अंक प्राप्त बालिकाओं का गार्गी व बालिका प्रोत्साहन आवेदन सत्यापित करना',
      'बसंत पंचमी गार्गी पुरस्कार समारोह प्रमाण-पत्र एवं बैंक खाते का मिलान सुनिश्चित करना',
      'इंस्पायर अवार्ड (MANAK) पोर्टल पर नवाचारी विज्ञान विचार/मॉडल नामांकन अपलोड करना',
    ],
    preferredPostHint: 'science|female|smt',
  },
  {
    id: 'chg-ftb',
    titleEn: 'Free Textbook (FTB) Distribution Incharge',
    titleHi: 'निःशुल्क पाठ्यपुस्तक वितरण प्रभारी',
    category: 'welfare',
    shiviraScheduleEn: 'May (Demand Lock) & July–Aug (Distribution)',
    shiviraScheduleHi: 'मई (मांग लॉक) एवं जुलाई–अगस्त (वितरण)',
    shiviraMonths: [5, 7, 8],
    dutiesEn: 'Demand lock, nodal receipt, stock register, student-wise online distribution',
    dutiesHi: 'मांग लॉक, नोडल से प्राप्ति, स्टॉक रजिस्टर एवं छात्रवार ऑनलाइन वितरण प्रविष्टि',
    subTasksEn: [
      'Lock class-wise Free Textbook demand & unused book stock on Shala Darpan FTB module',
      'Receive books from Nodal/Panchayat centre, verify challan & maintain FTB Stock Register',
      'Distribute textbooks to all Classes 1–12 eligible students & complete online entry',
    ],
    subTasksHi: [
      'शाला दर्पण FTB मॉड्यूल पर कक्षावार पाठ्यपुस्तक मांग व अवशेष स्टॉक समय पर लॉक करना',
      'नोडल केंद्र से पुस्तकें प्राप्त कर चालान मिलान व FTB स्टॉक रजिस्टर संधारित करना',
      'कक्षा 1–12 के पात्र विद्यार्थियों को पुस्तकें वितरित कर ऑनलाइन वितरण प्रविष्टि पूर्ण करना',
    ],
    preferredPostHint: 'librarian|hindi|l2',
  },
  {
    id: 'chg-transport-cycle-uniform',
    titleEn: 'Transport Voucher, Free Cycle & Uniform DBT Incharge',
    titleHi: 'ट्रांसपोर्ट वाउचर, साइकिल एवं यूनिफॉर्म DBT प्रभारी',
    category: 'welfare',
    shiviraScheduleEn: 'July–Sept (Mapping) & Jan–Mar (DBT Disbursement)',
    shiviraScheduleHi: 'जुलाई–सितम्बर (प्रविष्टि) एवं जन–मार्च (DBT भुगतान)',
    shiviraMonths: [7, 8, 9, 1, 2, 3],
    dutiesEn: 'Distance eligibility (1/2/5 km), Class 9 girls cycle distribution, uniform DBT verification',
    dutiesHi: 'दूरी पात्रता (1/2/5 किमी), कक्षा 9 बालिका साइकिल वितरण एवं निःशुल्क यूनिफॉर्म DBT सत्यापन',
    subTasksEn: [
      'Verify distance eligibility (>1 km Primary, >2 km UP, >5 km Sec) & monthly attendance for Transport Voucher',
      'Manage Class 9 girls Free Bicycle demand, receipt, chassis/stock register & distribution',
      'Distribute free school uniform fabric sets (Classes 1–8) & verify ₹200 stitching DBT',
    ],
    subTasksHi: [
      '1/2/5 किमी दूरी नियम व उपस्थिति प्रतिशत जांचकर ट्रांसपोर्ट वाउचर पात्रता प्रविष्टि करना',
      'कक्षा 9 की बालिकाओं हेतु निःशुल्क साइकिल मांग, स्टॉक पंजिका (चेसिस नंबर) व वितरण करना',
      'कक्षा 1–8 निःशुल्क यूनिफॉर्म कपड़ा वितरण एवं ₹200 सिलाई राशि DBT सत्यापित करना',
    ],
    preferredPostHint: 'l2|social|pti',
  },
  {
    id: 'chg-mdm',
    titleEn: 'MDM (PM POSHAN) & Bal Gopal Milk Incharge',
    titleHi: 'मिड-डे मील एवं बाल गोपाल दुग्ध प्रभारी',
    category: 'welfare',
    shiviraScheduleEn: 'Daily Feeding & Monthly Return (March Audit)',
    shiviraScheduleHi: 'दैनिक पोषाहार वितरण, मासिक प्रपत्र एवं मार्च ऑडिट',
    shiviraMonths: [7, 8, 9, 10, 11, 12, 1, 2, 3, 4],
    dutiesEn: 'Daily student count, portal/IVRS reporting, grain & cooking conversion cost registers, CCH bills, powder milk dosing',
    dutiesHi: 'दैनिक छात्र संख्या, पोर्टल/IVRS रिपोर्टिंग, खाद्यान्न/कन्वर्जन राशि पंजिका, CCH मानदेय बिल व मिल्क डोज़िंग',
    subTasksEn: [
      'Send daily PM POSHAN SMS/IVRS & Shala Darpan portal beneficiary entry per kitchen log',
      'Maintain daily consumption, grain stock, cooking conversion cost & CCH honorarium registers',
      'Supervise Bal Gopal powder milk dosing hygiene, tasting register & monthly UC reconciliation',
    ],
    subTasksHi: [
      'प्रतिदिन लाभान्वित छात्र संख्या का SMS/IVRS व शाला दर्पण MDM पोर्टल पर प्रेषण करना',
      'दैनिक उपभोग, खाद्यान्न स्टॉक, कन्वर्जन राशि तथा कुक-कम-हेल्पर मानदेय बिल संधारित करना',
      'बाल गोपाल दुग्ध पाउडर मात्रा, स्वच्छता, चखना (Tasting) रजिस्टर व मासिक प्रपत्र तैयार करना',
    ],
    preferredPostHint: 'l1|l2|social',
  },
  {
    id: 'chg-kishori-udaan',
    titleEn: 'Kishori Balika / Udaan / Meena-Raju Manch Incharge',
    titleHi: 'किशोरी बालिका / उड़ान / मीना-राजू मंच प्रभारी',
    category: 'welfare',
    shiviraScheduleEn: 'Monthly Distribution & 3rd/4th Saturday Sessions',
    shiviraScheduleHi: 'मासिक वितरण एवं शनिवार जीवन कौशल सत्र',
    shiviraMonths: [7, 8, 9, 10, 11, 12, 1, 2, 3],
    dutiesEn: 'Sanitary napkin distribution, life-skills sessions, self-defence training',
    dutiesHi: 'सेनेटरी नैपकिन वितरण (उड़ान), जीवन कौशल सत्र, मीना-राजू मंच एवं आत्मरक्षा प्रशिक्षण',
    subTasksEn: [
      'Receive & distribute I Am Shakti Udaan sanitary napkin packs with confidential stock register',
      'Organize Meena-Raju Manch / Gargi Manch sessions on girls education & life skills',
      'Coordinate Rani Laxmibai Self-Defence training camps & record girl participation',
    ],
    subTasksHi: [
      'आई एम शक्ति उड़ान योजना के सेनेटरी नैपकिन प्राप्ति, स्टॉक व छात्रा वितरण रिकॉर्ड रखना',
      'मीना-राजू मंच व गार्गी मंच अंतर्गत बालिका शिक्षा व जीवन कौशल संवाद सत्र आयोजित करना',
      'रानी लक्ष्मीबाई आत्मरक्षा प्रशिक्षण शिविर का संचालन एवं पोर्टल रिपोर्टिंग करना',
    ],
    preferredPostHint: 'female|smt|pti|science',
  },

  // =========================================================================
  // D. Co-Curricular, Clubs, Safety & Shivira Charges (13)
  // =========================================================================
  {
    id: 'chg-library',
    titleEn: 'Library & Reading Corner Incharge',
    titleHi: 'पुस्तकालय एवं वाचनालय प्रभारी',
    category: 'shivira',
    shiviraScheduleEn: 'Daily Period 8 & Book Issue/Return Cycles',
    shiviraScheduleHi: 'प्रतिदिन कालांश 8 एवं पुस्तक निर्गम-आगम चक्र',
    shiviraMonths: [7, 8, 9, 10, 11, 12, 1, 2, 3, 4],
    dutiesEn: 'Book stock register, issue/return register, Period 8 reading activities',
    dutiesHi: 'पुस्तक स्टॉक पंजिका, इश्यू-रिटर्न रजिस्टर एवं कालांश 8 पठन गतिविधियाँ',
    subTasksEn: [
      'Maintain Accession/Book Stock Register & classify NCERT/Samagra Shiksha reading books',
      'Operate class-wise Library Issue/Return Register & primary classroom Reading Corners',
      'Conduct Period 8 silent reading, book review & newspaper/magazine corner activities',
    ],
    subTasksHi: [
      'पुस्तकालय परिग्रहण (Accession) पंजिका संधारित कर विषयवार पुस्तकें व्यवस्थित रखना',
      'कक्षावार पुस्तक निर्गम-आगम रजिस्टर व प्राथमिक कक्षाओं में रीडिंग कॉर्नर संचालित करना',
      'कालांश 8 में वाचन गतिविधि, पुस्तक समीक्षा एवं समाचार-पत्र पठन कॉर्नर आयोजित करना',
    ],
    preferredPostHint: 'librarian|hindi|sanskrit',
  },
  {
    id: 'chg-science-club',
    titleEn: 'Science Club & Laboratory Incharge',
    titleHi: 'विज्ञान क्लब एवं प्रयोगशाला प्रभारी',
    category: 'shivira',
    shiviraScheduleEn: '4th Saturday & Feb 28 (National Science Day)',
    shiviraScheduleHi: 'चतुर्थ शनिवार एवं 28 फ़रवरी (राष्ट्रीय विज्ञान दिवस)',
    shiviraMonths: [8, 11, 1, 2],
    dutiesEn: 'Physics/Chemistry/Biology lab stock, practicals, Feb 28 Science Day exhibition',
    dutiesHi: 'भौतिक/रसायन/जीव विज्ञान लैब स्टॉक, प्रायोगिक कार्य एवं 28 फ़रवरी विज्ञान दिवस प्रदर्शनी',
    subTasksEn: [
      'Maintain Physics, Chemistry & Biology lab stock, apparatus & chemical safety registers',
      'Schedule Classes 9–12 regular practical sessions & RBSE practical exam arrangements',
      'Organize Feb 28 National Science Day exhibition, 4th Sat STEM club & science fairs',
    ],
    subTasksHi: [
      'भौतिक, रसायन व जीव विज्ञान प्रयोगशाला उपकरण व रसायन स्टॉक पंजिका संधारित करना',
      'कक्षा 9–12 के नियमित प्रायोगिक कालांश एवं बोर्ड प्रायोगिक परीक्षा की तैयारी करवाना',
      '28 फ़रवरी राष्ट्रीय विज्ञान दिवस प्रदर्शनी, विज्ञान मेला व STEM क्लब गतिविधियाँ कराना',
    ],
    preferredPostHint: 'science|physics|chemistry|biology',
  },
  {
    id: 'chg-sports',
    titleEn: 'Sports, Yoga Day & Surya Namaskar Incharge',
    titleHi: 'खेलकूद, योग एवं सूर्य नमस्कार प्रभारी',
    category: 'shivira',
    shiviraScheduleEn: 'June 21 (Yoga), Aug–Sept (Tournaments), Jan 12 (Surya Namaskar)',
    shiviraScheduleHi: '21 जून (योग दिवस), अगस्त–सितम्बर (खेल प्रतियोगिता), 12 जनवरी (सूर्य नमस्कार)',
    shiviraMonths: [6, 8, 9, 1],
    dutiesEn: 'Block/District sports teams, ground upkeep, June 21 Yoga Day, Jan 12 Surya Namaskar',
    dutiesHi: 'ब्लॉक/जिला खेलकूद दल तैयारी, मैदान रखरखाव, 21 जून योग दिवस एवं 12 जनवरी सूर्य नमस्कार',
    subTasksEn: [
      'Prepare school teams for Block/District/State tournaments, sports kits & eligibility forms',
      'Maintain playfields/courts & conduct daily PT / Saturday Chetna Shivir sports periods',
      'Organize June 21 International Yoga Day & Jan 12 Surya Namaskar with Shala Darpan reporting',
    ],
    subTasksHi: [
      'ब्लॉक/जिला/राज्य स्तरीय खेलकूद प्रतियोगिताओं हेतु दल तैयारी, पात्रता प्रपत्र व खेल किट संधारण',
      'खेल मैदान रखरखाव एवं दैनिक व्यायाम व शनिवार खेलकूद कालांश संचालन',
      '21 जून अंतर्राष्ट्रीय योग दिवस व सूर्य नमस्कार आयोजन तथा शाला दर्पण पर प्रविष्टि करना',
    ],
    preferredPostHint: 'pti|physical',
  },
  {
    id: 'chg-prayer',
    titleEn: 'Morning Prayer Assembly & Discipline Incharge',
    titleHi: 'प्रार्थना सभा एवं अनुशासन प्रभारी',
    category: 'shivira',
    shiviraScheduleEn: 'Daily 25-Min Morning Assembly (All Working Days)',
    shiviraScheduleHi: 'प्रतिदिन 25-मिनट प्रातःकालीन प्रार्थना सभा (सभी कार्य दिवस)',
    shiviraMonths: [7, 8, 9, 10, 11, 12, 1, 2, 3, 4],
    dutiesEn: '25-minute Shivira assembly, news/thought/pledge, uniform & campus discipline',
    dutiesHi: '25-मिनट शिविरा प्रार्थना सभा संचालन, समाचार/सुविचार/प्रतिज्ञा, गणवेश एवं परिसर अनुशासन',
    subTasksEn: [
      'Conduct 25-minute Shivira Morning Assembly (prayer, thought, news, Constitution pledge, Anthem)',
      'Check student uniform, cleanliness, punctuality & assembly house turn-wise stage duties',
      'Maintain campus discipline during recess, dispersal & zero-tolerance bullying monitoring',
    ],
    subTasksHi: [
      'शिविरा समय अनुसार 25 मिनट प्रार्थना सभा (प्रार्थना, सुविचार, समाचार, प्रतिज्ञा, राष्ट्रगान) संचालन',
      'विद्यार्थियों की गणवेश, स्वच्छता, समयबद्धता व सदनवार मंच प्रस्तुति की जांच करना',
      'मध्यांतर, अवकाश समय एवं संपूर्ण परिसर में अनुशासन व शांति व्यवस्था बनाए रखना',
    ],
    preferredPostHint: 'pti|sanskrit|senior',
  },
  {
    id: 'chg-nobagday',
    titleEn: 'Saturday No-Bag-Day & Bal Sabha Incharge',
    titleHi: 'शनिवार नो-बैग-डे एवं बाल सभा प्रभारी',
    category: 'shivira',
    shiviraScheduleEn: 'Every Saturday (1st–5th Sat Shivira Themes)',
    shiviraScheduleHi: 'प्रत्येक शनिवार (1 से 5 शनिवार शिविरा थीम)',
    shiviraMonths: [7, 8, 9, 10, 11, 12, 1, 2, 3, 4],
    dutiesEn: '5 Saturday Shivira themes & photo/activity register',
    dutiesHi: '5 शनिवार शिविरा थीम संचालन एवं गतिविधि/फ़ोटो पंजिका संधारण',
    subTasksEn: [
      'Plan weekly themes (1. Rajasthan ko Pahchano, 2. Bhasha Kaushal, 3. Khelega Rajasthan, 4. Main Vaigyanik, 5. Bal Sabha)',
      'Coordinate group houses (Ankur, Pravesh, Disha, Kshitij, Unnati) across classes 1–12',
      'Maintain No-Bag-Day Activity & Photo Register and upload Saturday statistics on Shala Darpan',
    ],
    subTasksHi: [
      'पांचों शनिवार की शिविरा थीम (राजस्थान पहचान, भाषा कौशल, खेलेगा राजस्थान, वैज्ञानिक बनूंगा, बाल सभा) नियोजित करना',
      'अंकुर, प्रवेश, दिशा, क्षितिज व उन्नति समूहों के अनुसार सभी कक्षाओं की सहभागिता कराना',
      'नो-बैग-डे गतिविधि व फ़ोटो पंजिका संधारित कर शाला दर्पण पर प्रविष्टि करना',
    ],
    preferredPostHint: 'l2|l1|hindi',
  },
  {
    id: 'chg-festivals-cultural',
    titleEn: 'National Festivals, Cultural & Literary Club Incharge',
    titleHi: 'राष्ट्रीय पर्व, सांस्कृतिक एवं साहित्यिक गतिविधि प्रभारी',
    category: 'shivira',
    shiviraScheduleEn: 'Aug 15, Sept 5/14, Nov 14/26, Dec (Annual Day), Jan 26',
    shiviraScheduleHi: '15 अगस्त, 5/14 सितम्बर, 14/26 नवम्बर, दिसम्बर (वार्षिकोत्सव), 26 जनवरी',
    shiviraMonths: [8, 9, 10, 11, 12, 1, 4],
    dutiesEn: 'Aug 15, Jan 26, Teachers\' Day, Bal Mela, Annual Day, Hindi Diwas, Constitution Day, debates/quizzes',
    dutiesHi: '15 अगस्त, 26 जनवरी, शिक्षक दिवस, बाल मेला, वार्षिकोत्सव, हिंदी/संविधान दिवस, वाद-विवाद व क्विज़',
    subTasksEn: [
      'Organize Aug 15, Jan 26, Sept 5 Teachers\' Day, Nov 14 Bal Mela & Annual Function',
      'Conduct Sept 14 Hindi Diwas, Nov 26 Constitution Preamble reading & Mahapurush Jayantis',
      'Host literary debates, essay, poetry & quiz competitions with prize/certificate records',
    ],
    subTasksHi: [
      '15 अगस्त, 26 जनवरी, शिक्षक दिवस, बाल मेला एवं वार्षिकोत्सव समारोह का मंच व कार्यक्रम संचालन',
      '14 सितम्बर हिंदी दिवस, 26 नवम्बर संविधान उद्देशिका वाचन व महापुरुष जयंतियों का आयोजन',
      'साहित्यिक वाद-विवाद, निबंध, कविता व प्रश्नोत्तरी प्रतियोगिताओं का आयोजन एवं पुरस्कार अभिलेख',
    ],
    preferredPostHint: 'hindi|sanskrit|english|political',
  },
  {
    id: 'chg-scout-nss',
    titleEn: 'Scout & Guide / NSS / Red Cross Incharge',
    titleHi: 'स्काउट-गाइड / एनएसएस / रेड क्रॉस प्रभारी',
    category: 'shivira',
    shiviraScheduleEn: 'July–Aug (Renewal/Camps) & Year-round',
    shiviraScheduleHi: 'जुलाई–अगस्त (पंजीकरण/शिविर) एवं वर्ष पर्यंत',
    shiviraMonths: [7, 8, 10, 11, 1],
    dutiesEn: 'Troop registration, rallies, community service camps',
    dutiesHi: 'दल पंजीकरण, रैलियाँ, प्रशिक्षण शिविर एवं सामुदायिक सेवा कार्य',
    subTasksEn: [
      'Complete BSG Scout/Guide troop registration (Cub/Bulbul/Scout/Guide) or NSS unit renewal',
      'Train students for Pratham/Dwitiya/Tritiya Sopan & Rajya Puraskar badges and rallies',
      'Organize NSS 7-day special camp, Red Cross blood awareness & community service drives',
    ],
    subTasksHi: [
      'स्काउट-गाइड दल (कब/बुलबुल/स्काउट/गाइड) अथवा NSS/रेड क्रॉस इकाई का वार्षिक पंजीकरण करना',
      'प्रथम/द्वितीय/तृतीय सोपान व राज्य पुरस्कार बैज प्रशिक्षण व रैलियों की तैयारी करवाना',
      'NSS विशेष शिविर, सामुदायिक सेवा व जन-जागरूकता अभियानों का संचालन करना',
    ],
    preferredPostHint: 'pti|geography|social',
  },
  {
    id: 'chg-eco-club',
    titleEn: 'Youth & Eco Club / Harit Pathshala Incharge',
    titleHi: 'यूथ एंड इको क्लब / हरित पाठशाला प्रभारी',
    category: 'shivira',
    shiviraScheduleEn: 'July–Aug (Hariyalo Rajasthan Plantation) & Year-round',
    shiviraScheduleHi: 'जुलाई–अगस्त (हरियालो राजस्थान वृक्षारोपण) एवं वर्ष पर्यंत',
    shiviraMonths: [7, 8, 9, 3, 6],
    dutiesEn: 'Plantation geo-tagging (Hariyalo Rajasthan), environment awareness & quiz',
    dutiesHi: 'हरियालो राजस्थान वृक्षारोपण जियो-टैगिंग, हरित पाठशाला एवं पर्यावरण जागरूकता क्विज़',
    subTasksEn: [
      'Organize Youth & Eco Club tree plantation & geo-tag saplings on Hariyalo Rajasthan App',
      'Maintain school Kitchen Garden / Harit Pathshala plants with student tree-guard caretakers',
      'Host June 5 Environment Day, plastic-free campus drives & eco-quiz activities',
    ],
    subTasksHi: [
      'यूथ एंड इको क्लब के तहत वृक्षारोपण कर हरियालो राजस्थान ऐप पर पौधों की जियो-टैगिंग करना',
      'विद्यालय पोषण वाटिका / हरित पाठशाला में पौधों की देखरेख व विद्यार्थी संरक्षण दल बनाना',
      'विश्व पर्यावरण दिवस, प्लास्टिक-मुक्त परिसर अभियान व पर्यावरण क्विज़ आयोजित करना',
    ],
    preferredPostHint: 'geography|biology|science|social',
  },
  {
    id: 'chg-elc',
    titleEn: 'Electoral Literacy Club (ELC 2.0) Incharge',
    titleHi: 'निर्वाचक साक्षरता क्लब (ELC 2.0) प्रभारी',
    category: 'shivira',
    shiviraScheduleEn: 'Aug–Nov & Jan 25 (National Voters\' Day)',
    shiviraScheduleHi: 'अगस्त–नवम्बर एवं 25 जनवरी (राष्ट्रीय मतदाता दिवस)',
    shiviraMonths: [8, 9, 11, 1],
    dutiesEn: 'ELC ID, voter awareness activities & portal reporting',
    dutiesHi: 'ELC आईडी संधारण, मतदाता जागरूकता गतिविधियाँ एवं पोर्टल रिपोर्टिंग',
    subTasksEn: [
      'Register ELC 2.0 Future Voters (Classes 9–12) & update ELC ID on ECI/Shala Darpan',
      'Conduct SVEEP voter awareness activities, mock polling & Form-6 awareness for 17+ students',
      'Celebrate Jan 25 National Voters\' Day & submit ELC activity photos/reports',
    ],
    subTasksHi: [
      'कक्षा 9–12 के भावी मतदाताओं का ELC 2.0 पंजीकरण व विद्यालय ELC ID अद्यतन रखना',
      'SVEEP मतदाता जागरूकता, मॉक वोटिंग व 17+ विद्यार्थियों को फॉर्म-6 की जानकारी देना',
      '25 जनवरी राष्ट्रीय मतदाता दिवस आयोजन एवं पोर्टल पर गतिविधि रिपोर्ट अपलोड करना',
    ],
    preferredPostHint: 'political|social|history',
  },
  {
    id: 'chg-prahari-club',
    titleEn: 'Prahari Club (Drug-Free Campus) Incharge',
    titleHi: 'प्रहरी क्लब / नशामुक्ति प्रभारी',
    category: 'shivira',
    shiviraScheduleEn: 'May 31 (Anti-Tobacco), June 26 & Monthly',
    shiviraScheduleHi: '31 मई (तम्बाकू निषेध), 26 जून एवं मासिक गतिविधियाँ',
    shiviraMonths: [7, 8, 10, 12, 2, 5, 6],
    dutiesEn: 'Anti-drug awareness & positive lifestyle campaigns',
    dutiesHi: 'नशामुक्ति जागरूकता, तम्बाकू मुक्त विद्यालय परिसर एवं सकारात्मक जीवनशैली अभियान',
    subTasksEn: [
      'Maintain Tobacco-Free Educational Institution (ToFEI) signage & 100-yard zone compliance',
      'Form student Prahari Club committee & host anti-drug pledge, poster & rally campaigns',
      'Upload Prahari Club awareness session reports to police/education nodal dashboard',
    ],
    subTasksHi: [
      'तम्बाकू मुक्त शिक्षण संस्थान (ToFEI) संकेतक व 100-गज दायरा अनुपालन सुनिश्चित करना',
      'विद्यार्थी प्रहरी क्लब समिति गठित कर नशामुक्ति शपथ, पोस्टर व संवाद कार्यक्रम कराना',
      'प्रहरी क्लब जागरूकता सत्रों की पंजिका एवं विभागीय/नोडल रिपोर्ट समय पर भेजना',
    ],
    preferredPostHint: 'pti|biology|hindi|social',
  },
  {
    id: 'chg-good-touch-garima',
    titleEn: 'Good Touch–Bad Touch (Surakshit School) & Garima Peti Incharge',
    titleHi: 'गुड टच-बैड टच एवं गरिमा पेटी प्रभारी',
    category: 'shivira',
    shiviraScheduleEn: '3rd Saturday Theme & Weekly Garima Peti Inspection',
    shiviraScheduleHi: 'तृतीय शनिवार सत्र एवं साप्ताहिक गरिमा पेटी जांच',
    shiviraMonths: [7, 8, 9, 10, 11, 12, 1, 2, 3, 4],
    dutiesEn: 'Child safety awareness sessions & complaint box monitoring',
    dutiesHi: 'सुरक्षित स्कूल (गुड टच-बैड टच) जागरूकता सत्र एवं गरिमा पेटी शिकायत निस्तारण',
    subTasksEn: [
      'Conduct age-appropriate Surakshit School Good Touch–Bad Touch workshops & Childline 1098 awareness',
      'Open Garima Peti (complaint box) weekly with Principal/female committee & record minutes',
      'Ensure confidential follow-up & safe school reporting per Rajasthan child protection norms',
    ],
    subTasksHi: [
      'विद्यार्थियों हेतु आयु-अनुरूप सुरक्षित स्कूल (गुड टच-बैड टच) सत्र व चाइल्डलाइन 1098 जागरूकता कराना',
      'समिति की उपस्थिति में साप्ताहिक गरिमा पेटी खोलकर प्राप्त पर्चियों का गोपनीय निस्तारण व पंजिका संधारण',
      'बाल संरक्षण दिशानिर्देशों के अनुसार संवेदनशील मामलों की त्वरित रिपोर्टिंग सुनिश्चित करना',
    ],
    preferredPostHint: 'female|smt|hindi|l1',
  },
  {
    id: 'chg-disaster-safety',
    titleEn: 'Disaster Management & School Safety Incharge',
    titleHi: 'आपदा प्रबंधन एवं विद्यालय सुरक्षा प्रभारी',
    category: 'shivira',
    shiviraScheduleEn: 'Half-Yearly Mock Drills & Monsoon/Summer Safety',
    shiviraScheduleHi: 'अर्द्धवार्षिक मॉक ड्रिल एवं मौसमी सुरक्षा समीक्षा',
    shiviraMonths: [7, 9, 11, 2, 4],
    dutiesEn: 'Mock drills, fire/earthquake safety compliance',
    dutiesHi: 'अग्नि/भूकंप मॉक ड्रिल, अग्निशमन यंत्र जांच एवं विद्यालय सुरक्षा मानक अनुपालना',
    subTasksEn: [
      'Verify expiry/refill dates of Fire Extinguishers, electrical safety & emergency exit signage',
      'Conduct half-yearly earthquake/fire/heatwave evacuation mock drills & log participation',
      'Update School Safety Pledge & Disaster Management Plan on Shala Darpan / UDISE+',
    ],
    subTasksHi: [
      'अग्निशमन यंत्रों की रिफिल तिथि, विद्युत सुरक्षा व आपातकालीन निकास मार्गों की नियमित जांच करना',
      'वर्ष में दो बार भूकंप/अग्नि/लू-तापघात बचाव मॉक ड्रिल आयोजित कर पंजिका में दर्ज करना',
      'विद्यालय आपदा प्रबंधन योजना व सुरक्षा चेकलिस्ट पोर्टल पर अद्यतन रखना',
    ],
    preferredPostHint: 'pti|geography|science',
  },
  {
    id: 'chg-rbsk-wifs-health',
    titleEn: 'School Health (RBSK), WIFS & First-Aid Incharge',
    titleHi: 'स्वास्थ्य परीक्षण, WIFS एवं प्राथमिक उपचार प्रभारी',
    category: 'shivira',
    shiviraScheduleEn: 'Weekly (WIFS IFA), Feb/Aug (Deworming) & RBSK Camp',
    shiviraScheduleHi: 'साप्ताहिक (IFA/WIFS), फ़र/अगस्त (कृमि दिवस) एवं RBSK शिविर',
    shiviraMonths: [8, 9, 10, 1, 2, 3],
    dutiesEn: 'RBSK health camp, BMI register, IFA (Blue/Pink) & Albendazole deworming distribution, First-Aid box',
    dutiesHi: 'RBSK स्वास्थ्य शिविर, BMI पंजिका, IFA (नीली/गुलाबी गोली), एल्बेंडाजोल वितरण व फर्स्ट-एड किट',
    subTasksEn: [
      'Coordinate RBSK medical team checkups & maintain student height/weight/BMI & referral register',
      'Distribute Weekly IFA Blue/Pink tablets (WIFS) & bi-annual Albendazole Deworming doses with reporting',
      'Keep First-Aid box stocked with valid medicines/bandages & arrange emergency parental call log',
    ],
    subTasksHi: [
      'RBSK स्वास्थ्य दल जांच शिविर का समन्वय कर लंबाई, वजन/BMI व रेफरल पंजिका संधारित करना',
      'साप्ताहिक आयरन (WIFS नीली/गुलाबी गोली) व कृमि नाशक एल्बेंडाजोल वितरण की पोर्टल प्रविष्टि करना',
      'विद्यालय फर्स्ट-एड बॉक्स में वैध दवाइयाँ व पट्टी हमेशा तैयार रखना',
    ],
    preferredPostHint: 'biology|science|l1',
  },

  // =========================================================================
  // E. Governance, Finance, Funds & Infrastructure Charges (8)
  // =========================================================================
  {
    id: 'chg-smcsdmc',
    titleEn: 'SMC / SDMC & Amavasya Meeting Incharge',
    titleHi: 'एसएमसी / एसडीएमसी एवं अमावस्या बैठक प्रभारी',
    category: 'governance',
    shiviraScheduleEn: 'Every Monthly Amavasya & July Reconstitution',
    shiviraScheduleHi: 'प्रत्येक मासिक अमावस्या एवं जुलाई पुनर्गठन',
    shiviraMonths: [7, 8, 9, 10, 11, 12, 1, 2, 3, 4],
    dutiesEn: 'Monthly Amavasya meeting agenda/minutes, reconstitution, SDP & Shala Darpan updates',
    dutiesHi: 'मासिक अमावस्या बैठक एजेंडा/कार्यवाही, पुनर्गठन, विद्यालय विकास योजना एवं शाला दर्पण प्रविष्टि',
    subTasksEn: [
      'Issue monthly Amavasya meeting agenda notice (7 days prior) & record SMC/SDMC minutes',
      'Manage annual/biennial SMC & SDMC member reconstitution per Samagra Shiksha norms',
      'Prepare School Development Plan (SDP) & lock Amavasya attendance/photos on Shala Darpan',
    ],
    subTasksHi: [
      'प्रत्येक अमावस्या से पूर्व बैठक एजेंडा सूचना जारी कर SMC/SDMC कार्यवाही पंजिका लिखना',
      'समग्र शिक्षा नियमों अनुसार SMC एवं SDMC कार्यकारिणी के पुनर्गठन व अभिलेख संधारण करना',
      'विद्यालय विकास योजना (SDP) तैयार कर अमावस्या बैठक डेटा शाला दर्पण पर अपलोड करना',
    ],
    preferredPostHint: 'lecturer|senior|social',
  },
  {
    id: 'chg-student-fund',
    titleEn: 'Student Fund (Vidyarthi Kosh) & Fee Collection Incharge',
    titleHi: 'छात्रकोष एवं शुल्क संधारण प्रभारी',
    category: 'governance',
    shiviraScheduleEn: 'July–Sept (Fee Receipt) & Monthly Reconciliation',
    shiviraScheduleHi: 'जुलाई–सितम्बर (शुल्क रसीद) एवं मासिक मिलान',
    shiviraMonths: [7, 8, 9, 12, 3],
    dutiesEn: 'Fee receipt books, cash book & Student Fund accounting',
    dutiesHi: 'शुल्क रसीद बुक, रोकड़ बही (Cash Book) एवं विद्यार्थी कोष लेखा संधारण',
    subTasksEn: [
      'Issue numbered Student Fund / Govt fee receipts (Classes 9–12) per Rajasthan Board/Dept rates',
      'Maintain Student Fund Cash Book, Ledger & deposit cash/remittance in bank within prescribed days',
      'Verify voucher bills for student-welfare expenses & submit annual audit statement',
    ],
    subTasksHi: [
      'निर्धारित राजकीय दरों अनुसार कक्षा 9–12 शुल्क एवं छात्रकोष रसीद बुक से संग्रहण करना',
      'छात्रकोष रोकड़ बही (Cash Book) व लेजर अद्यतन रखकर समयबद्ध बैंक जमा सुनिश्चित करना',
      'विद्यार्थी हित व्यय वाउचर सत्यापित कर वार्षिक लेखा/ऑडिट विवरण तैयार करना',
    ],
    preferredPostHint: 'ldc|udc|math|commerce',
  },
  {
    id: 'chg-composite-grant',
    titleEn: 'Composite Grant, Cash Book & Purchase Committee Incharge',
    titleHi: 'कम्पोजिट ग्रांट, रोकड़ बही एवं क्रय समिति प्रभारी',
    category: 'governance',
    shiviraScheduleEn: 'Session-long & March (UC & Financial Closing)',
    shiviraScheduleHi: 'संपूर्ण सत्र एवं मार्च (UC व वित्तीय समापन)',
    shiviraMonths: [7, 11, 1, 2, 3],
    dutiesEn: 'Bills/vouchers, SNA/PFMS compliance, March Utilization Certificate (UC)',
    dutiesHi: 'बिल/वाउचर, SNA/PFMS/SNA-SPARSH अनुपालना एवं मार्च उपयोगिता प्रमाण-पत्र (UC)',
    subTasksEn: [
      'Execute Composite School Grant purchases through Purchase Committee quotations & GF&AR rules',
      'Maintain Samagra Shiksha Cash Book, Ledger, SNA/PFMS voucher records & GST/TDS bills',
      'Ensure 100% Swachhata 10% earmark compliance & submit March Utilization Certificate (UC)',
    ],
    subTasksHi: [
      'क्रय समिति व GF&AR नियमों के अंतर्गत कोटेशन/बिल द्वारा कम्पोजिट ग्रांट सामग्री क्रय करना',
      'समग्र शिक्षा रोकड़ बही, लेजर, SNA/PFMS वाउचर एवं बिल पत्रावली संधारित करना',
      'नियमानुसार 10% स्वच्छता मद व्यय व मार्च माह में उपयोगिता प्रमाण-पत्र (UC) प्रस्तुत करना',
    ],
    preferredPostHint: 'lecturer|math|commerce|economics',
  },
  {
    id: 'chg-store-deadstock',
    titleEn: 'Store, Dead Stock & Physical Verification Incharge',
    titleHi: 'भंडार, स्टॉक एवं भौतिक सत्यापन प्रभारी',
    category: 'governance',
    shiviraScheduleEn: 'Session-long Entry & March–April Annual PV',
    shiviraScheduleHi: 'निरंतर प्रविष्टि एवं मार्च–अप्रैल वार्षिक भौतिक सत्यापन',
    shiviraMonths: [7, 12, 3, 4],
    dutiesEn: 'Furniture, equipment & annual physical verification register',
    dutiesHi: 'फर्नीचर, उपकरण भंडार पंजिका एवं वार्षिक भौतिक सत्यापन (Physical Verification) रजिस्टर',
    subTasksEn: [
      'Enter every newly purchased or donated item in Consumable / Permanent Dead Stock Register',
      'Tag room-wise furniture, almirahs, fans, labs & sports equipment with stock numbers',
      'Conduct annual March–April Physical Verification (PV) & process condemnation list for broken items',
    ],
    subTasksHi: [
      'क्रय व भेंट प्राप्त समस्त सामग्री की उपभोज्य/स्थायी भंडार पंजिका में प्रविष्टि करना',
      'कक्षवार फर्नीचर, अलमारी, पंखे व उपकरणों पर स्टॉक नंबर अंकित कर सूची चस्पा करना',
      'वार्षिक भौतिक सत्यापन (PV) पूर्ण कर अनुपयोगी सामग्री के निस्तारण (Condemnation) प्रस्ताव तैयार करना',
    ],
    preferredPostHint: 'ldc|l2|science',
  },
  {
    id: 'chg-swachhata-water',
    titleEn: 'Swachhata Pakhwada, Sanitation & Drinking Water Incharge',
    titleHi: 'स्वच्छता पखवाड़ा, स्वच्छता एवं पेयजल प्रभारी',
    category: 'governance',
    shiviraScheduleEn: 'Daily Monitoring & Sept (Swachhata Pakhwada)',
    shiviraScheduleHi: 'दैनिक निरीक्षण एवं सितम्बर (स्वच्छता पखवाड़ा)',
    shiviraMonths: [7, 9, 10, 4, 6],
    dutiesEn: 'Daily toilet/campus hygiene, water tank cleaning, Sept Swachhata Pakhwada reporting',
    dutiesHi: 'दैनिक शौचालय/परिसर स्वच्छता, पेयजल टंकी सफाई एवं सितम्बर स्वच्छता पखवाड़ा रिपोर्टिंग',
    subTasksEn: [
      'Inspect daily cleanliness of classrooms, boys/girls toilets & functional handwashing units',
      'Schedule periodic drinking water tank cleaning, chlorination & water quality check log',
      'Organize Sept 1–15 Swachhata Pakhwada & Oct 2 Gandhi Jayanti Shramdaan with portal photos',
    ],
    subTasksHi: [
      'कक्षा-कक्ष, बालक/बालिका शौचालय व हैंडवॉशिंग यूनिट की दैनिक स्वच्छता सुनिश्चित करना',
      'पेयजल टंकी की नियमित सफाई, क्लोरीनीकरण एवं शुद्ध पेयजल उपलब्धता पंजिका संधारित करना',
      '1–15 सितम्बर स्वच्छता पखवाड़ा व 2 अक्टूबर श्रमदान आयोजित कर पोर्टल पर फोटो अपलोड करना',
    ],
    preferredPostHint: 'l1|pti|social',
  },
  {
    id: 'chg-bhamashah',
    titleEn: 'Bhamashah Motivation & Gyan Sankalp Portal Incharge',
    titleHi: 'भामाशाह प्रेरक एवं ज्ञान संकल्प पोर्टल प्रभारी',
    category: 'governance',
    shiviraScheduleEn: 'Dec (Bhamashah Samman) & Year-round Outreach',
    shiviraScheduleHi: 'दिसम्बर (भामाशाह सम्मान) एवं वर्ष पर्यंत जनसहभागिता',
    shiviraMonths: [8, 12, 1],
    dutiesEn: 'Donor coordination, Gyan Sankalp entries, Bhamashah Samman documentation',
    dutiesHi: 'दानदाता समन्वय, ज्ञान संकल्प पोर्टल प्रविष्टि एवं भामाशाह सम्मान प्रस्ताव पत्रावली',
    subTasksEn: [
      'Mobilize alumni, village donors & CSR partners for school infrastructure/tiffin/prize needs',
      'Enter every cash or material donation transparently on Shala Darpan / Gyan Sankalp Portal',
      'Prepare verified Bhamashah / Prerak Samman nominations at Block, District & State levels',
    ],
    subTasksHi: [
      'पूर्व छात्रों, ग्रामवासियों व भामाशाहों को विद्यालय विकास व संसाधन सहयोग हेतु प्रेरित करना',
      'प्राप्त समस्त नकद व सामग्री सहयोग की ज्ञान संकल्प / शाला दर्पण पोर्टल पर प्रविष्टि करना',
      'ब्लॉक/जिला/राज्य भामाशाह एवं प्रेरक सम्मान समारोह हेतु प्रस्ताव पत्रावली तैयार करना',
    ],
    preferredPostHint: 'lecturer|senior|hindi',
  },
  {
    id: 'chg-building-land',
    titleEn: 'Building, Land / Revenue Record & Civil Works Incharge',
    titleHi: 'भवन, भूमि एवं निर्माण कार्य प्रभारी',
    category: 'governance',
    shiviraScheduleEn: 'Monsoon Inspection & Annual Civil Works Review',
    shiviraScheduleHi: 'वर्षाकाल निरीक्षण एवं वार्षिक निर्माण/मरम्मत समीक्षा',
    shiviraMonths: [7, 8, 11, 2],
    dutiesEn: 'School land/patta records, building repairs & infrastructure details',
    dutiesHi: 'विद्यालय भूमि/पट्टा अभिलेख, भवन मरम्मत एवं भौतिक संसाधन विवरण संधारण',
    subTasksEn: [
      'Preserve certified Jamabandi, Khasra map, boundary patta & school building safety certificates',
      'Supervise minor/major repair works, CSR/DMFT/MLA/MP fund classrooms & measurement checks',
      'Update Shala Darpan Room/Infrastructure & UDISE+ DCF civil facility parameters',
    ],
    subTasksHi: [
      'विद्यालय भूमि की जमाबंदी, खसरा नक्शा, पट्टा एवं भवन सुरक्षा प्रमाण-पत्र की पत्रावली सुरक्षित रखना',
      'भवन मरम्मत व नवीन कक्षा-कक्ष निर्माण कार्यों का नियमित निरीक्षण व समन्वय करना',
      'शाला दर्पण व UDISE+ पर कक्ष व भौतिक संसाधनों का विवरण अद्यतन रखना',
    ],
    preferredPostHint: 'lecturer|senior|geography',
  },
  {
    id: 'chg-peeo-uceeo-nodal',
    titleEn: 'PEEO / UCEEO Nodal Coordination Incharge',
    titleHi: 'पीईईओ / यूसीईईओ समन्वय प्रभारी',
    category: 'governance',
    shiviraScheduleEn: 'Monthly PEEO Review & Nodal Submissions',
    shiviraScheduleHi: 'मासिक पीईईओ समीक्षा एवं नोडल संकलन',
    shiviraMonths: [7, 8, 9, 10, 11, 12, 1, 2, 3, 4],
    dutiesEn: 'Subordinate school reporting & cluster-level compliance (for nodal schools)',
    dutiesHi: 'अधीनस्थ विद्यालयों से सूचना संकलन एवं क्लस्टर-स्तरीय अनुपालना (नोडल विद्यालयों हेतु)',
    subTasksEn: [
      'Compile & verify monthly returns, attendance, MDM & portal reports from subordinate cluster schools',
      'Organize monthly PEEO/UCEEO headmaster review meetings & record cluster action minutes',
      'Facilitate nodal textbook, exam paper, scholarship & inspection coordination across panchayat schools',
    ],
    subTasksHi: [
      'परिक्षेत्र के अधीनस्थ विद्यालयों से मासिक प्रपत्र, उपस्थिति, MDM व पोर्टल सूचनाएं संकलित करना',
      'मासिक पीईईओ/यूसीईईओ संस्थाप्रधान समीक्षा बैठक का आयोजन एवं कार्यवृत्त तैयार करना',
      'परिक्षेत्र विद्यालयों में पाठ्यपुस्तक, परीक्षा सामग्री, छात्रवृत्ति व संबलन समन्वय करना',
    ],
    preferredPostHint: 'lecturer|senior|ldc',
  },
];

export const WORK_INCHARGE_STORAGE_KEY = 'shalasahayak_work_incharge_v1';
export const WORK_INCHARGE_SESSIONS_KEY = 'shalasahayak_work_incharge_sessions_v1';

export interface PersistedWorkInchargeState {
  catalogVersion?: number;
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

function normalizeStringArray(val: unknown): string[] | undefined {
  if (!Array.isArray(val)) return undefined;
  const cleaned = val.map((v) => String(v ?? '').trim()).filter(Boolean);
  return cleaned.length > 0 ? cleaned : undefined;
}

/**
 * Returns clean structured sub-tasks for a charge or allocation row in English or Hindi.
 * Falls back cleanly to splitting duties text when custom charges don't provide bullet arrays.
 */
export function getChargeSubTasks(
  item: {
    subTasksEn?: string[];
    subTasksHi?: string[];
    dutiesEn?: string;
    dutiesHi?: string;
  },
  lang: Language
): string[] {
  const arr = lang === 'hi' ? item.subTasksHi ?? item.subTasksEn : item.subTasksEn ?? item.subTasksHi;
  if (arr && arr.length > 0) return arr;

  const rawText = (lang === 'hi' ? item.dutiesHi || item.dutiesEn : item.dutiesEn || item.dutiesHi) || '';
  const cleaned = rawText.trim();
  if (!cleaned) return [];

  const parts = cleaned
    .split(/\s*[;\n•]+\s*|\s*,\s*(?=[A-Za-z0-9\u0900-\u097F])/)
    .map((p) => p.trim())
    .filter(Boolean);

  return parts.length > 0 ? parts : [cleaned];
}

/**
 * Upgrades legacy v1 (26-charge) saved states cleanly to the 50-charge catalog
 * while preserving existing user assignments and custom charges.
 */
export function migrateSavedWorkState(
  saved: Partial<PersistedWorkInchargeState> | null
): Partial<PersistedWorkInchargeState> | null {
  if (!saved) return null;
  if ((saved.catalogVersion ?? 1) >= WORK_INCHARGE_CATALOG_VERSION) {
    return saved;
  }

  const defaultById = new Map(DEFAULT_SHIVIRA_CHARGES.map((c) => [c.id, c]));
  const existingCustom = (saved.charges ?? []).filter((c) => c.isCustom || !defaultById.has(c.id));
  // Keep legacy default ids only if they are no longer in new catalog OR map to new equivalents cleanly
  const LEGACY_ID_MAP: Record<string, string> = {
    'chg-shaladarpan': 'chg-shaladarpan-main',
    'chg-udise': 'chg-udise-apaar',
    'chg-ict': 'chg-ict-smartclass',
    'chg-ifms': 'chg-ifms-salary',
    'chg-remedial': 'chg-remedial-fln',
    'chg-admission': 'chg-admission-sr',
    'chg-ptm': 'chg-mega-ptm',
    'chg-scholarship': 'chg-scholarship',
    'chg-transport': 'chg-transport-cycle-uniform',
    'chg-gargi': 'chg-gargi-inspire',
    'chg-festivals': 'chg-festivals-cultural',
    'chg-scout': 'chg-scout-nss',
    'chg-grant': 'chg-composite-grant',
    'chg-swachhata': 'chg-swachhata-water',
    'chg-health': 'chg-rbsk-wifs-health',
  };

  const mergedCharges: WorkChargeItem[] = [...DEFAULT_SHIVIRA_CHARGES];
  const mergedIds = new Set(mergedCharges.map((c) => c.id));
  for (const custom of existingCustom) {
    if (!LEGACY_ID_MAP[custom.id] && custom.id !== 'chg-literary' && !mergedIds.has(custom.id)) {
      mergedCharges.push(custom);
      mergedIds.add(custom.id);
    }
  }

  const legacyAllocMap = new Map<string, WorkAllocationRow>();
  for (const alloc of saved.allocations ?? []) {
    const mappedId = LEGACY_ID_MAP[alloc.chargeId] ?? alloc.chargeId;
    if (!legacyAllocMap.has(mappedId) || alloc.inchargeName.trim()) {
      legacyAllocMap.set(mappedId, alloc);
    }
  }

  const upgradedAllocations: WorkAllocationRow[] = mergedCharges.map((ch) => {
    const oldAlloc = legacyAllocMap.get(ch.id);
    const fresh = createAllocationFromCharge(ch);
    if (!oldAlloc) return fresh;
    return {
      ...fresh,
      inchargeId: oldAlloc.inchargeId,
      inchargeName: oldAlloc.inchargeName,
      inchargePost: oldAlloc.inchargePost,
      coInchargeId: oldAlloc.coInchargeId,
      coInchargeName: oldAlloc.coInchargeName,
      coInchargePost: oldAlloc.coInchargePost,
      remarks: oldAlloc.remarks,
    };
  });

  return {
    ...saved,
    catalogVersion: WORK_INCHARGE_CATALOG_VERSION,
    charges: mergedCharges,
    allocations: upgradedAllocations,
  };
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
      subTasksEn: normalizeStringArray(c.subTasksEn),
      subTasksHi: normalizeStringArray(c.subTasksHi),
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
      subTasksEn: normalizeStringArray(a.subTasksEn),
      subTasksHi: normalizeStringArray(a.subTasksHi),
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
      catalogVersion: WORK_INCHARGE_CATALOG_VERSION,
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
    subTasksEn: charge.subTasksEn ? [...charge.subTasksEn] : undefined,
    subTasksHi: charge.subTasksHi ? [...charge.subTasksHi] : undefined,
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
