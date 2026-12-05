import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  CalendarDays,
  FileDown,
  Printer,
  Sparkles,
  Sun,
} from 'lucide-react';
import { useSchoolData } from '../context/SchoolDataContext';
import type { Language } from '../types/portal';
import { exportCsvFile, exportTablePdf, printBilingualPdfSheet } from '../utils/pdfExport';

interface ShiviraWorkspaceProps {
  lang: Language;
  initialTab: 'holidays' | 'activities';
  onBack: () => void;
}

interface HolidayEntry {
  dateISO: string;
  dayName: string;
  monthIndex: number;
  titleEn: string;
  titleHi: string;
  category: 'sunday' | 'gazetted' | 'vacation';
}

interface FixedHolidayDef {
  month: number; // 1-12
  day: number;
  en: string;
  hi: string;
  category: 'gazetted' | 'vacation';
}

const RAJASTHAN_SHIVIRA_HOLIDAYS: Record<number, FixedHolidayDef[]> = {
  2026: [
    { month: 1, day: 1, en: 'Winter Vacation (Shivira)', hi: 'शीतकालीन अवकाश (शिविरा)', category: 'vacation' },
    { month: 1, day: 2, en: 'Winter Vacation (Shivira)', hi: 'शीतकालीन अवकाश (शिविरा)', category: 'vacation' },
    { month: 1, day: 3, en: 'Winter Vacation (Shivira)', hi: 'शीतकालीन अवकाश (शिविरा)', category: 'vacation' },
    { month: 1, day: 4, en: 'Winter Vacation (Shivira)', hi: 'शीतकालीन अवकाश (शिविरा)', category: 'vacation' },
    { month: 1, day: 5, en: 'Winter Vacation (Shivira)', hi: 'शीतकालीन अवकाश (शिविरा)', category: 'vacation' },
    { month: 1, day: 26, en: 'Republic Day', hi: 'गणतंत्र दिवस', category: 'gazetted' },
    { month: 2, day: 15, en: 'Maha Shivaratri', hi: 'महाशिवरात्रि', category: 'gazetted' },
    { month: 3, day: 3, en: 'Holika Dahan', hi: 'होलिका दहन', category: 'gazetted' },
    { month: 3, day: 4, en: 'Dhulandi / Holi', hi: 'धुलंडी / होली', category: 'gazetted' },
    { month: 3, day: 20, en: 'Cheti Chand', hi: 'चेटीचंड', category: 'gazetted' },
    { month: 3, day: 21, en: 'Id-ul-Fitr', hi: 'ईद-उल-फ़ितर', category: 'gazetted' },
    { month: 3, day: 26, en: 'Ram Navami', hi: 'रामनवमी', category: 'gazetted' },
    { month: 3, day: 31, en: 'Mahavir Jayanti', hi: 'महावीर जयंती', category: 'gazetted' },
    { month: 4, day: 3, en: 'Good Friday', hi: 'गुड फ्राइडे', category: 'gazetted' },
    { month: 4, day: 14, en: 'Dr. Ambedkar Jayanti', hi: 'डॉ. भीमराव अम्बेडकर जयंती', category: 'gazetted' },
    { month: 5, day: 17, en: 'Summer Vacation Begins (May 17 – Jun 30)', hi: 'ग्रीष्मकालीन अवकाश प्रारंभ (17 मई – 30 जून)', category: 'vacation' },
    { month: 5, day: 27, en: 'Id-ul-Zuha', hi: 'ईद-उल-जुहा', category: 'gazetted' },
    { month: 6, day: 26, en: 'Muharram', hi: 'मुहर्रम', category: 'gazetted' },
    { month: 8, day: 15, en: 'Independence Day', hi: 'स्वतंत्रता दिवस', category: 'gazetted' },
    { month: 8, day: 28, en: 'Raksha Bandhan', hi: 'रक्षाबंधन', category: 'gazetted' },
    { month: 9, day: 4, en: 'Shri Krishna Janmashtami', hi: 'श्रीकृष्ण जन्माष्टमी', category: 'gazetted' },
    { month: 9, day: 21, en: 'Ramdev Jayanti / Teja Dashami', hi: 'रामदेव जयंती / तेजा दशमी', category: 'gazetted' },
    { month: 10, day: 2, en: 'Mahatma Gandhi Jayanti', hi: 'महात्मा गांधी जयंती', category: 'gazetted' },
    { month: 10, day: 20, en: 'Vijayadashami (Dussehra)', hi: 'विजयादशमी (दशहरा)', category: 'gazetted' },
    { month: 11, day: 6, en: 'Mid-Term Diwali Vacation (Nov 6 – Nov 18)', hi: 'मध्यावधि दीपावली अवकाश (06 – 18 नवम्बर)', category: 'vacation' },
    { month: 11, day: 8, en: 'Deepawali', hi: 'दीपावली', category: 'gazetted' },
    { month: 11, day: 9, en: 'Govardhan Puja', hi: 'गोवर्धन पूजा', category: 'gazetted' },
    { month: 11, day: 10, en: 'Bhai Dooj', hi: 'भाई दूज', category: 'gazetted' },
    { month: 11, day: 24, en: 'Guru Nanak Jayanti', hi: 'गुरु नानक जयंती', category: 'gazetted' },
    { month: 12, day: 25, en: 'Christmas / Winter Vacation Begins (Dec 25 – Jan 5)', hi: 'क्रिसमस / शीतकालीन अवकाश प्रारंभ', category: 'vacation' },
  ],
  2027: [
    { month: 1, day: 1, en: 'Winter Vacation (Shivira)', hi: 'शीतकालीन अवकाश (शिविरा)', category: 'vacation' },
    { month: 1, day: 26, en: 'Republic Day', hi: 'गणतंत्र दिवस', category: 'gazetted' },
    { month: 3, day: 6, en: 'Maha Shivaratri', hi: 'महाशिवरात्रि', category: 'gazetted' },
    { month: 3, day: 21, en: 'Holika Dahan', hi: 'होलिका दहन', category: 'gazetted' },
    { month: 3, day: 22, en: 'Dhulandi / Holi', hi: 'धुलंडी / होली', category: 'gazetted' },
    { month: 4, day: 14, en: 'Dr. Ambedkar Jayanti', hi: 'डॉ. अम्बेडकर जयंती', category: 'gazetted' },
    { month: 4, day: 15, en: 'Ram Navami', hi: 'रामनवमी', category: 'gazetted' },
    { month: 4, day: 19, en: 'Mahavir Jayanti', hi: 'महावीर जयंती', category: 'gazetted' },
    { month: 5, day: 17, en: 'Summer Vacation Begins (May 17 – Jun 30)', hi: 'ग्रीष्मकालीन अवकाश प्रारंभ', category: 'vacation' },
    { month: 8, day: 15, en: 'Independence Day', hi: 'स्वतंत्रता दिवस', category: 'gazetted' },
    { month: 8, day: 17, en: 'Raksha Bandhan', hi: 'रक्षाबंधन', category: 'gazetted' },
    { month: 8, day: 25, en: 'Janmashtami', hi: 'श्रीकृष्ण जन्माष्टमी', category: 'gazetted' },
    { month: 10, day: 2, en: 'Mahatma Gandhi Jayanti', hi: 'महात्मा गांधी जयंती', category: 'gazetted' },
    { month: 10, day: 9, en: 'Vijayadashami (Dussehra)', hi: 'दशहरा', category: 'gazetted' },
    { month: 10, day: 29, en: 'Deepawali', hi: 'दीपावली', category: 'gazetted' },
    { month: 11, day: 14, en: 'Guru Nanak Jayanti', hi: 'गुरु नानक जयंती', category: 'gazetted' },
    { month: 12, day: 25, en: 'Christmas / Winter Vacation Begins', hi: 'क्रिसमस / शीतकालीन अवकाश प्रारंभ', category: 'vacation' },
  ],
};

const MONTHLY_SHIVIRA_ACTIVITIES: {
  month: number;
  enName: string;
  hiName: string;
  activitiesEn: string[];
  activitiesHi: string[];
}[] = [
  {
    month: 0,
    enName: 'January',
    hiName: 'जनवरी',
    activitiesEn: [
      'School reopens after Winter Vacation; Board Pre-Exam Practice',
      'National Youth Day (Jan 12) & Surya Namaskar Assembly',
      'Republic Day Celebration (Jan 26) & Cultural March Past',
      'Amavasya SMC / SDMC Meeting & Attendance Review',
    ],
    activitiesHi: [
      'शीतकालीन अवकाश पश्चात विद्यालय प्रारंभ व बोर्ड अभ्यास परीक्षा',
      'राष्ट्रीय युवा दिवस (12 जनवरी) व सूर्य नमस्कार अभ्यास',
      'गणतंत्र दिवस समारोह (26 जनवरी) एवं प्रभात फेरी',
      'अमावस्या SMC/SDMC बैठक एवं उपस्थिति समीक्षा',
    ],
  },
  {
    month: 1,
    enName: 'February',
    hiName: 'फ़रवरी',
    activitiesEn: [
      'RBSE Board Practical Exams & Admit Card Verification',
      'Third Test / Remedial Classes for Weak Students',
      'National Science Day (Feb 28) Science Model Exhibition',
      'No-Bag-Day Saturday: Rajasthan Heritage & Career Guidance',
    ],
    activitiesHi: [
      'बोर्ड प्रायोगिक परीक्षा एवं प्रवेश पत्र सत्यापन',
      'तृतीय परख एवं कमजोर विद्यार्थियों हेतु उपचारात्मक शिक्षण',
      'राष्ट्रीय विज्ञान दिवस (28 फ़रवरी) विज्ञान मॉडल प्रदर्शनी',
      'नो-बैग-डे शनिवार: राजस्थान को पहचानो एवं करियर मार्गदर्शन',
    ],
  },
  {
    month: 2,
    enName: 'March',
    hiName: 'मार्च',
    activitiesEn: [
      'RBSE Class 10 & 12 Board Examinations',
      'Annual Exam Timetable & Local Exam Paper Preparation',
      'Financial Year Closing: MDM, Composite Grant & Scholarship Audits',
      'ShalaDarpan Marks Entry Preparation',
    ],
    activitiesHi: [
      'बोर्ड कक्षा 10 व 12 मुख्य परीक्षाएं प्रारंभ',
      'स्थानीय वार्षिक परीक्षा समय-सारणी एवं प्रश्न-पत्र निर्माण',
      'वित्तीय वर्ष समापन: एमडीएम, कम्पोज़िट ग्रांट एवं छात्रवृत्ति ऑडिट',
      'शालादर्पण अंक प्रविष्टि तैयारी',
    ],
  },
  {
    month: 3,
    enName: 'April',
    hiName: 'अप्रैल',
    activitiesEn: [
      'Local Annual Examinations (Classes 1–9 & 11)',
      'Answer Sheet Evaluation & ShalaDarpan Result Compilation',
      'Dr. Ambedkar Jayanti (Apr 14) Samrasta Diwas',
      'Result Declaration & PTM Distribution (Apr 30 / May 1)',
    ],
    activitiesHi: [
      'स्थानीय वार्षिक परीक्षाएं (कक्षा 1 से 9 व 11)',
      'उत्तरपुस्तिका मूल्यांकन एवं शालादर्पण परिणाम निर्माण',
      'डॉ. अम्बेडकर जयंती (14 अप्रैल) समरसता दिवस',
      'वार्षिक परीक्षा परिणाम घोषणा एवं अभिभावक बैठक',
    ],
  },
  {
    month: 4,
    enName: 'May',
    hiName: 'मई',
    activitiesEn: [
      'Praveshotsav Phase-1 Enrollment Drive & Survey',
      'Free Textbook (FTB) Demand Lock on ShalaDarpan',
      'Summer Vacation starts from May 17 as per Shivira Calendar',
      'Teacher Summer Training / Workshop Schedules',
    ],
    activitiesHi: [
      'प्रवेशोत्सव प्रथम चरण नामांकन अभियान व हाउसहोल्ड सर्वे',
      'निःशुल्क पाठ्यपुस्तक (FTB) मांग लॉक करना',
      '17 मई से शिविरा पंचांग अनुसार ग्रीष्मकालीन अवकाश',
      'शिक्षक ग्रीष्मकालीन प्रशिक्षण शिविर',
    ],
  },
  {
    month: 5,
    enName: 'June',
    hiName: 'जून',
    activitiesEn: [
      'International Yoga Day (June 21) Practice & Mass Yoga',
      'Praveshotsav Phase-2 Household Survey (Last Week)',
      'School Sanitation, Timetable & Class Teacher Planning',
    ],
    activitiesHi: [
      'अंतर्राष्ट्रीय योग दिवस (21 जून) सामूहिक योगाभ्यास',
      'प्रवेशोत्सव द्वितीय चरण एवं नव प्रवेश तैयारी',
      'विद्यालय स्वच्छता, समय-सारणी एवं कक्षाध्यापक आवंटन तैयारी',
    ],
  },
  {
    month: 6,
    enName: 'July',
    hiName: 'जुलाई',
    activitiesEn: [
      'New Academic Session Begins (July 1) & Annual Increment Orders',
      'Free Textbook Distribution, Uniform & Transport Voucher Entry',
      'Hariyalo Rajasthan Plantation Drive & Eco Club Formation',
      'Baseline Assessment (RKSMBK) & SMC Annual Meeting',
    ],
    activitiesHi: [
      'नवीन शैक्षणिक सत्र प्रारंभ (1 जुलाई) एवं वार्षिक वेतन वृद्धि आदेश',
      'निःशुल्क पाठ्यपुस्तक वितरण, यूनिफ़ॉर्म एवं ट्रांसपोर्ट वाउचर प्रविष्टि',
      'हरियालो राजस्थान वृक्षारोपण अभियान एवं इको क्लब गठन',
      'आधार रेखा मूल्यांकन (RKSMBK) एवं SMC वार्षिक बैठक',
    ],
  },
  {
    month: 7,
    enName: 'August',
    hiName: 'अगस्त',
    activitiesEn: [
      'Independence Day (Aug 15) Flag Hoisting & Har Ghar Tiranga',
      'First Formative Assessment (First Test)',
      'School Sports Tournaments (Block & District Selection)',
      'Scholarship & Lado Protsahan Portal Verification',
    ],
    activitiesHi: [
      'स्वतंत्रता दिवस (15 अगस्त) ध्वजारोहण एवं हर घर तिरंगा',
      'प्रथम परख (First Test) आयोजन एवं शालादर्पण प्रविष्टि',
      'विद्यालय खेलकूद प्रतियोगिताएं (ब्लॉक व जिला स्तर)',
      'छात्रवृत्ति एवं लाडो प्रोत्साहन पोर्टल सत्यापन',
    ],
  },
  {
    month: 8,
    enName: 'September',
    hiName: 'सितम्बर',
    activitiesEn: [
      'Teachers Day (Sept 5) Celebration & Felicitation',
      'Hindi Diwas (Sept 14) Literary & Debate Competitions',
      'UDISE+ Student, Teacher & Profile Certification',
      'Swachhata Pakhwada & Health Checkup Camp',
    ],
    activitiesHi: [
      'शिक्षक दिवस (5 सितम्बर) समारोह एवं सम्मान',
      'हिन्दी दिवस (14 सितम्बर) साहित्यिक व वाद-विवाद प्रतियोगिता',
      'UDISE+ विद्यार्थी, शिक्षक एवं प्रोफ़ाइल प्रमाणीकरण',
      'स्वच्छता पखवाड़ा एवं स्वास्थ्य परीक्षण शिविर',
    ],
  },
  {
    month: 9,
    enName: 'October',
    hiName: 'अक्टूबर',
    activitiesEn: [
      'Gandhi & Shastri Jayanti (Oct 2) Prayer & Cleanliness Drive',
      'Second Formative Assessment (Second Test) & RKSMBK SA-1',
      'PTM (Mega Parent-Teacher Meeting) & Progress Card Sharing',
      'Mid-Term Vacation Preparation',
    ],
    activitiesHi: [
      'गांधी एवं शास्त्री जयंती (2 अक्टूबर) सर्वधर्म प्रार्थना व स्वच्छता',
      'द्वितीय परख एवं RKSMBK आकलन-1',
      'मेगा अभिभावक-शिक्षक बैठक (PTM) एवं प्रगति पत्र वितरण',
      'मध्यावधि अवकाश पूर्व गृहकार्य आवंटन',
    ],
  },
  {
    month: 10,
    enName: 'November',
    hiName: 'नवम्बर',
    activitiesEn: [
      'Mid-Term Diwali Vacation & School Reopening',
      'Children Day (Nov 14) Bal Mela & Creative Exhibition',
      'Constitution Day (Nov 26) Preamble Reading',
      'Half-Yearly Exam Syllabus Completion Review',
    ],
    activitiesHi: [
      'मध्यावधि दीपावली अवकाश एवं विद्यालय पुनः प्रारंभ',
      'बाल दिवस (14 नवम्बर) बाल मेला एवं प्रदर्शनी',
      'संविधान दिवस (26 नवम्बर) उद्देशिका वाचन',
      'अर्द्धवार्षिक परीक्षा पाठ्यक्रम पूर्णता समीक्षा',
    ],
  },
  {
    month: 11,
    enName: 'December',
    hiName: 'दिसम्बर',
    activitiesEn: [
      'Half-Yearly Examinations (Classes 1–12) & Marks Update',
      'Annual Function / Bhamashah Samman Samaroh',
      'Winter Vacation Starts (Dec 25 – Jan 5)',
      'Board Exam Model Papers Distribution',
    ],
    activitiesHi: [
      'अर्द्धवार्षिक परीक्षाएं (कक्षा 1–12) एवं अंक अद्यतन',
      'वार्षिकोत्सव एवं भामाशाह सम्मान समारोह',
      'शीतकालीन अवकाश प्रारंभ (25 दिसम्बर – 5 जनवरी)',
      'बोर्ड परीक्षा मॉडल पेपर वितरण',
    ],
  },
];

const NO_BAG_DAY_THEMES = [
  { sat: '1st Sat', en: 'Rajasthan Ko Pahchano (Know Rajasthan)', hi: 'राजस्थान को पहचानो' },
  { sat: '2nd Sat', en: 'Bhasha Kaushal Vikas (Language Skills)', hi: 'भाषा कौशल विकास' },
  { sat: '3rd Sat', en: 'Khelega Rajasthan — Badhega Rajasthan (Sports)', hi: 'खेलेगा राजस्थान - बढ़ेगा राजस्थान' },
  { sat: '4th Sat', en: 'Main Vaigyanik Banunga (Science & Innovation)', hi: 'मैं वैज्ञानिक बनूंगा' },
  { sat: '5th Sat', en: 'Bal Sabha Mere Apno Ke Saath (Community)', hi: 'बाल सभा मेरे अपनों के साथ' },
];

export function ShiviraWorkspace({ lang, initialTab, onBack }: ShiviraWorkspaceProps) {
  const { schoolProfile } = useSchoolData();
  const [activeTab, setActiveTab] = useState<'holidays' | 'activities'>(initialTab);
  const [year, setYear] = useState<2026 | 2027>(2026);
  const [filterType, setFilterType] = useState<'all' | 'sunday' | 'festival'>('all');
  const [selectedMonth, setSelectedMonth] = useState<number>(new Date().getMonth());

  // Programmatically enumerate EVERY Sunday of the year + merge Shivira Holidays chronologically
  const fullYearHolidays = useMemo(() => {
    const map = new Map<string, HolidayEntry>();
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

    // 1. Add ALL Sundays (Jan 1 to Dec 31)
    const cursor = new Date(year, 0, 1);
    while (cursor.getFullYear() === year) {
      if (cursor.getDay() === 0) {
        const mm = String(cursor.getMonth() + 1).padStart(2, '0');
        const dd = String(cursor.getDate()).padStart(2, '0');
        const iso = `${year}-${mm}-${dd}`;
        map.set(iso, {
          dateISO: iso,
          dayName: 'Sunday',
          monthIndex: cursor.getMonth(),
          titleEn: 'Weekly Sunday Holiday',
          titleHi: 'रविवार (साप्ताहिक अवकाश)',
          category: 'sunday',
        });
      }
      cursor.setDate(cursor.getDate() + 1);
    }

    // 2. Merge Gazetted & Shivira Vacation dates
    const defs = RAJASTHAN_SHIVIRA_HOLIDAYS[year] ?? [];
    defs.forEach((h) => {
      const mm = String(h.month).padStart(2, '0');
      const dd = String(h.day).padStart(2, '0');
      const iso = `${year}-${mm}-${dd}`;
      const dt = new Date(year, h.month - 1, h.day);
      const existing = map.get(iso);
      if (existing) {
        map.set(iso, {
          ...existing,
          titleEn: `${h.en} (Sunday)`,
          titleHi: `${h.hi} (रविवार)`,
          category: h.category,
        });
      } else {
        map.set(iso, {
          dateISO: iso,
          dayName: dayNames[dt.getDay()],
          monthIndex: h.month - 1,
          titleEn: h.en,
          titleHi: h.hi,
          category: h.category,
        });
      }
    });

    return Array.from(map.values()).sort((a, b) => a.dateISO.localeCompare(b.dateISO));
  }, [year]);

  const filteredHolidays = useMemo(() => {
    if (filterType === 'sunday') return fullYearHolidays.filter((h) => h.dayName === 'Sunday');
    if (filterType === 'festival') return fullYearHolidays.filter((h) => h.category !== 'sunday');
    return fullYearHolidays;
  }, [fullYearHolidays, filterType]);

  const stats = useMemo(() => {
    const sundays = fullYearHolidays.filter((h) => h.dayName === 'Sunday').length;
    const festivals = fullYearHolidays.filter((h) => h.category !== 'sunday').length;
    const total = fullYearHolidays.length;
    const daysInYear = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0 ? 366 : 365;
    return { sundays, festivals, total, workingEst: Math.max(0, daysInYear - total) };
  }, [fullYearHolidays, year]);

  const exportFullYearHolidaysPdf = (mode: 'download' | 'print') => {
    const payload = {
      title:
        lang === 'en'
          ? `RAJASTHAN SHIVIRA ANNUAL HOLIDAYS LIST — ${year} (INCLUDING ALL SUNDAYS)`
          : `राजस्थान शिविरा वार्षिक अवकाश सूची — ${year} (सभी रविवार सहित)`,
      subtitle: schoolProfile.schoolName || 'Department of School Education, Rajasthan',
      metaRows: [
        { label: lang === 'en' ? 'Calendar Year' : 'वर्ष', value: String(year) },
        { label: lang === 'en' ? 'Total Sundays' : 'कुल रविवार', value: String(stats.sundays) },
        { label: lang === 'en' ? 'Gazetted / Breaks' : 'पर्व / अवकाश', value: String(stats.festivals) },
        { label: lang === 'en' ? 'Listed Off Days' : 'कुल सूचीबद्ध अवकाश', value: String(stats.total) },
      ],
      columns: [
        '#',
        lang === 'en' ? 'Date' : 'दिनांक',
        lang === 'en' ? 'Day' : 'वार',
        lang === 'en' ? 'Holiday / Occasion' : 'अवकाश विवरण',
        lang === 'en' ? 'Type' : 'श्रेणी',
      ],
      rows: filteredHolidays.map((h, i) => [
        i + 1,
        h.dateISO,
        h.dayName,
        lang === 'en' ? h.titleEn : h.titleHi,
        h.category === 'sunday' ? 'Sunday' : h.category === 'vacation' ? 'Vacation' : 'Gazetted',
      ]),
      notes: [
        lang === 'en'
          ? 'Includes every Sunday of the year along with Rajasthan Shivira Gazetted Holidays & Vacation commencement dates.'
          : 'इस सूची में वर्ष के समस्त रविवार एवं राजस्थान शिविरा पंचांग के राजपत्रित व मध्यावधि अवकाश सम्मिलित हैं।',
      ],
      signatures: [lang === 'en' ? 'Principal / PEEO' : 'प्रधानाचार्य / पीईईओ'],
      orientation: 'portrait' as const,
    };

    if (mode === 'print') printBilingualPdfSheet(payload);
    else exportTablePdf({ ...payload, fileName: `shivira-holidays-all-sundays-${year}.pdf` });
  };

  const currentMonthPlan = MONTHLY_SHIVIRA_ACTIVITIES[selectedMonth];

  const exportMonthlyActivityPdf = (mode: 'download' | 'print') => {
    const payload = {
      title:
        lang === 'en'
          ? `SHIVIRA MONTHLY ACTIVITIES — ${currentMonthPlan.enName.toUpperCase()} ${year}`
          : `शिविरा मासिक गतिविधियां — ${currentMonthPlan.hiName} ${year}`,
      subtitle: schoolProfile.schoolName || 'Rajasthan School Education Academic Calendar',
      metaRows: [
        { label: lang === 'en' ? 'Month' : 'माह', value: `${currentMonthPlan.enName} ${year}` },
        { label: lang === 'en' ? 'School' : 'विद्यालय', value: schoolProfile.schoolName },
      ],
      columns: [
        '#',
        lang === 'en' ? 'Category' : 'श्रेणी',
        lang === 'en' ? 'Activity / Theme' : 'गतिविधि विवरण',
      ],
      rows: [
        ...(lang === 'en' ? currentMonthPlan.activitiesEn : currentMonthPlan.activitiesHi).map(
          (act, i) => [i + 1, lang === 'en' ? 'Monthly Activity' : 'मासिक गतिविधि', act]
        ),
        ...NO_BAG_DAY_THEMES.map((nb, i) => [
          currentMonthPlan.activitiesEn.length + i + 1,
          `No-Bag-Day (${nb.sat})`,
          lang === 'en' ? nb.en : nb.hi,
        ]),
      ],
      signatures: [
        lang === 'en' ? 'Activity Incharge' : 'गतिविधि प्रभारी',
        lang === 'en' ? 'Principal / HM' : 'प्रधानाचार्य / संस्थाप्रधान',
      ],
      orientation: 'portrait' as const,
    };

    if (mode === 'print') printBilingualPdfSheet(payload);
    else
      exportTablePdf({
        ...payload,
        fileName: `shivira-activities-${currentMonthPlan.enName.toLowerCase()}-${year}.pdf`,
      });
  };

  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-5 px-4 py-6 sm:px-7 lg:px-10">
      {/* Banner */}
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
              <div className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-[#f6c445]" />
                <h1 className="text-lg font-bold text-[#f6c445] sm:text-xl">
                  {lang === 'en'
                    ? 'Shivira Calendar — Annual Holidays & Monthly Activities'
                    : 'शिविरा पंचांग — वार्षिक अवकाश PDF एवं मासिक गतिविधियां'}
                </h1>
              </div>
              <p className="text-xs text-emerald-100/90">
                {lang === 'en'
                  ? 'Auto PDF export of all holidays including EVERY Sunday of the year + Monthly No-Bag-Day plans'
                  : 'पूरे वर्ष के सभी रविवार सहित अवकाशों का ऑटो PDF एक्सपोर्ट एवं मासिक शिविरा गतिविधियां'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={year}
              onChange={(e) => setYear(Number(e.target.value) as 2026 | 2027)}
              className="rounded-xl bg-white/15 px-3 py-2 font-mono-tabular text-xs font-bold text-white"
            >
              <option value={2026} className="text-slate-900">
                2026
              </option>
              <option value={2027} className="text-slate-900">
                2027
              </option>
            </select>

            <button
              type="button"
              onClick={() =>
                activeTab === 'holidays'
                  ? exportFullYearHolidaysPdf('download')
                  : exportMonthlyActivityPdf('download')
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#f6c445] px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-[#eab308]"
            >
              <FileDown className="h-4 w-4" />
              <span>
                {activeTab === 'holidays'
                  ? lang === 'en'
                    ? 'Export All Holidays PDF'
                    : 'अवकाश सूची PDF'
                  : lang === 'en'
                    ? 'Export Month PDF'
                    : 'मासिक PDF'}
              </span>
            </button>

            <button
              type="button"
              onClick={() =>
                activeTab === 'holidays'
                  ? exportFullYearHolidaysPdf('print')
                  : exportMonthlyActivityPdf('print')
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/12 px-3 py-2 text-xs font-semibold text-white hover:bg-white/20"
            >
              <Printer className="h-4 w-4" />
              <span>{lang === 'en' ? 'Hindi Print' : 'प्रिंट'}</span>
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2 border-t border-white/10 pt-3">
          <button
            type="button"
            onClick={() => setActiveTab('holidays')}
            className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
              activeTab === 'holidays'
                ? 'bg-[#f6c445] text-slate-950'
                : 'bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            <Sun className="h-4 w-4" />
            <span>
              {lang === 'en'
                ? `All Holidays + Sundays (${stats.total})`
                : `सभी अवकाश + रविवार (${stats.total})`}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('activities')}
            className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
              activeTab === 'activities'
                ? 'bg-[#f6c445] text-slate-950'
                : 'bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            <CalendarDays className="h-4 w-4" />
            <span>{lang === 'en' ? 'Monthly Activities' : 'मासिक गतिविधियां'}</span>
          </button>
        </div>
      </div>

      {/* TAB 1: FULL YEAR HOLIDAYS INCLUDING ALL SUNDAYS */}
      {activeTab === 'holidays' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: lang === 'en' ? 'Total Sundays' : 'कुल रविवार', val: stats.sundays, tone: 'text-amber-600' },
              { label: lang === 'en' ? 'Festivals & Breaks' : 'पर्व एवं अवकाश', val: stats.festivals, tone: 'text-emerald-700 dark:text-emerald-400' },
              { label: lang === 'en' ? 'Total Listed Off Days' : 'कुल सूचीबद्ध अवकाश', val: stats.total, tone: 'text-slate-900 dark:text-white' },
              { label: lang === 'en' ? 'Est. Working Days' : 'अनुमानित कार्य दिवस', val: stats.workingEst, tone: 'text-sky-700 dark:text-sky-400' },
            ].map((k) => (
              <div
                key={k.label}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <p className="text-[11px] font-semibold text-slate-500">{k.label}</p>
                <p className={`mt-1 font-mono-tabular text-2xl font-extrabold ${k.tone}`}>{k.val}</p>
              </div>
            ))}
          </div>

          <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'all' as const, en: `All (${fullYearHolidays.length})`, hi: `सभी (${fullYearHolidays.length})` },
                  { id: 'sunday' as const, en: `Sundays (${stats.sundays})`, hi: `रविवार (${stats.sundays})` },
                  { id: 'festival' as const, en: `Festivals/Breaks (${stats.festivals})`, hi: `पर्व / अवकाश (${stats.festivals})` },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFilterType(f.id)}
                    className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                      filterType === f.id
                        ? 'bg-[#0b453c] text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {lang === 'en' ? f.en : f.hi}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() =>
                  exportCsvFile(
                    ['Date', 'Day', 'Occasion (EN)', 'Occasion (HI)', 'Category'],
                    filteredHolidays.map((h) => [h.dateISO, h.dayName, h.titleEn, h.titleHi, h.category]),
                    `shivira-holidays-${year}.csv`
                  )
                }
                className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold hover:bg-slate-50 dark:border-slate-700"
              >
                CSV
              </button>
            </div>

            <div className="max-h-[480px] overflow-y-auto rounded-xl border border-slate-200 dark:border-slate-800">
              <table className="w-full border-collapse text-left text-xs">
                <thead className="sticky top-0 bg-slate-50 dark:bg-slate-800">
                  <tr>
                    <th className="px-3 py-2.5">#</th>
                    <th className="px-3 py-2.5">{lang === 'en' ? 'Date' : 'दिनांक'}</th>
                    <th className="px-3 py-2.5">{lang === 'en' ? 'Day' : 'वार'}</th>
                    <th className="px-3 py-2.5">{lang === 'en' ? 'Holiday / Occasion' : 'अवकाश विवरण'}</th>
                    <th className="px-3 py-2.5">{lang === 'en' ? 'Category' : 'श्रेणी'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredHolidays.map((h, i) => (
                    <tr key={h.dateISO} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="px-3 py-2 font-mono-tabular text-slate-400">{i + 1}</td>
                      <td className="px-3 py-2 font-mono-tabular font-bold">{h.dateISO}</td>
                      <td className="px-3 py-2">{h.dayName}</td>
                      <td className="px-3 py-2 font-medium">
                        {lang === 'en' ? h.titleEn : h.titleHi}
                      </td>
                      <td className="px-3 py-2">
                        <span
                          className={`inline-block rounded-md px-2 py-0.5 text-[10px] font-bold uppercase ${
                            h.category === 'sunday'
                              ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                              : h.category === 'vacation'
                                ? 'bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300'
                                : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                          }`}
                        >
                          {h.category}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: MONTHLY ACTIVITIES */}
      {activeTab === 'activities' && (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6 lg:grid-cols-12">
            {MONTHLY_SHIVIRA_ACTIVITIES.map((m) => (
              <button
                key={m.month}
                type="button"
                onClick={() => setSelectedMonth(m.month)}
                className={`rounded-xl border px-2 py-2.5 text-center text-xs font-bold transition ${
                  selectedMonth === m.month
                    ? 'border-[#0b453c] bg-[#0b453c] text-white shadow-sm'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-emerald-300 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200'
                }`}
              >
                {lang === 'en' ? m.enName.slice(0, 3) : m.hiName}
              </button>
            ))}
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center gap-2">
                <CalendarDays className="h-5 w-5 text-[#0b453c] dark:text-emerald-400" />
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                  {lang === 'en'
                    ? `${currentMonthPlan.enName} ${year} — Institutional Activities`
                    : `${currentMonthPlan.hiName} ${year} — मासिक विद्यालय गतिविधियां`}
                </h2>
              </div>
              <ul className="space-y-2.5">
                {(lang === 'en' ? currentMonthPlan.activitiesEn : currentMonthPlan.activitiesHi).map(
                  (act, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-xs font-medium text-slate-800 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-200"
                    >
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-emerald-100 font-mono-tabular text-[11px] font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                        {idx + 1}
                      </span>
                      <span>{act}</span>
                    </li>
                  )
                )}
              </ul>
            </div>

            <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-amber-500" />
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                  {lang === 'en'
                    ? 'Saturday No-Bag-Day Themes (Rajasthan)'
                    : 'शनिवार नो-बैग-डे थीम (शिविरा राजस्थान)'}
                </h2>
              </div>
              <div className="space-y-2.5">
                {NO_BAG_DAY_THEMES.map((nb) => (
                  <div
                    key={nb.sat}
                    className="flex items-center justify-between gap-3 rounded-xl border border-amber-200/70 bg-amber-50/50 px-3.5 py-2.5 text-xs dark:border-amber-900/50 dark:bg-amber-950/25"
                  >
                    <span className="font-mono-tabular font-extrabold text-amber-800 dark:text-amber-300">
                      {nb.sat}
                    </span>
                    <span className="font-semibold text-slate-800 dark:text-slate-100">
                      {lang === 'en' ? nb.en : nb.hi}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
