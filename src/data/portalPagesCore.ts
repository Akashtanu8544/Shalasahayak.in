import type { BilingualText } from '../types/portal';

export type PortalPageSlug =
  | 'shaladarpan-school-login'
  | 'shaladarpan-staff-login'
  | 'shaladarpan-beneficiary-portal-login'
  | 'rajasthan-school-search'
  | 'shaladarpan-student-portal-login'
  | 'rajasthan-sso-login'
  | 'ifms-3-login'
  | 'paymanager-login'
  | 'udise-plus-login'
  | 'pm-poshan-mdm-portal'
  | 'rajpsp-private-school-login'
  | 'rbse-board-login'
  | 'rghs-login'
  | 'rajkaj-login'
  | 'gyan-sankalp-portal'
  | 'diksha-rajasthan-portal';

export interface PortalQuickAnswer {
  id: string;
  sectionId: string;
  /** Lowercase Hinglish/Hindi/English match keywords for instant query skip */
  matchTerms: string[];
  question: BilingualText;
  directAnswer: BilingualText;
  /** Optional direct deep-link URL to official portal or sibling ShalaSahayak page */
  jumpHref?: string;
  jumpLabel?: BilingualText;
}

export interface PortalGuideSection {
  id: string;
  heading: BilingualText;
  paragraphs: { en: string[]; hi: string[] };
  bullets?: { en: string[]; hi: string[] };
}

export interface PortalReferenceTable {
  captionEn: string;
  captionHi: string;
  headersEn: string[];
  headersHi: string[];
  rows: string[][];
  sourceNoteEn: string;
}

export interface PortalGuidePage {
  slug: PortalPageSlug;
  iconPortalId: string;
  category: 'shaladarpan' | 'finance' | 'education';
  shortLabel: BilingualText;
  seoTitleEn: string;
  seoTitleHi: string;
  metaDescriptionEn: string;
  metaDescriptionHi: string;
  headline: BilingualText;
  subheadline: BilingualText;
  officialUrl: string;
  officialHost: string;
  primaryCtaLabel: BilingualText;
  secondaryPortalLabel?: BilingualText;
  secondaryPortalUrl?: string;
  showShalaDarpanServers?: boolean;
  authority: BilingualText;
  updatedISO: string;
  readMinutes: number;
  keywords: string[];
  directSummary: BilingualText;
  quickAnswers: PortalQuickAnswer[];
  loginSteps: Array<{ title: BilingualText; detail: BilingualText }>;
  sections: PortalGuideSection[];
  table: PortalReferenceTable;
  troubleshooting: Array<{ issue: BilingualText; fix: BilingualText }>;
  faqs: Array<{ qEn: string; qHi: string; aEn: string; aHi: string }>;
  suggestedSlugs: PortalPageSlug[];
  pairedTools: Array<{ href: string; label: BilingualText }>;
}

export const PORTAL_PAGES_CORE: PortalGuidePage[] = [
  {
    slug: 'shaladarpan-school-login',
    iconPortalId: 'shaladarpan',
    category: 'shaladarpan',
    shortLabel: { en: 'ShalaDarpan School Login', hi: 'शाला दर्पण स्कूल लॉगिन' },
    seoTitleEn: 'ShalaDarpan School Login, PEEO Module & 5 Links | ShalaSahayak',
    seoTitleHi: 'शाला दर्पण स्कूल लॉगिन, PEEO मॉड्यूल व 5 सर्वर लिंक | शाला सहायक',
    metaDescriptionEn:
      'Direct ShalaDarpan School Login (rajshaladarpan.rajasthan.gov.in) with 5 server mirrors, PEEO module opening steps, username finder, and official helpline.',
    metaDescriptionHi:
      'शाला दर्पण स्कूल व ऑफिस लॉगिन का सीधा लिंक, SD1–SD4 सर्वर चेक, PEEO मॉड्यूल खोलने के चरण, स्कूल यूज़रनेम खोज व आधिकारिक हेल्पलाइन।',
    headline: {
      en: 'ShalaDarpan School Login (Office Login) — Direct Link & Complete Guide',
      hi: 'शाला दर्पण स्कूल लॉगिन (Office Login) — सीधा लिंक, PEEO मॉड्यूल व संपूर्ण मार्गदर्शिका',
    },
    subheadline: {
      en: 'Official rajshaladarpan.rajasthan.gov.in gateway for Principals, PEEOs, and School Admins with instant answers for PEEO module, attendance, Form-9, and password recovery.',
      hi: 'प्रधानाचार्य, PEEO और विद्यालय प्रभारियों के लिए आधिकारिक शाला दर्पण स्कूल लॉगिन, दैनिक उपस्थिति, प्रपत्र-9 व पासवर्ड रीसेट की सरल हिन्दी गाइड।',
    },
    officialUrl: 'https://rajshaladarpan.rajasthan.gov.in/SD4/Home/Public2/OfficeLoginNew.aspx',
    officialHost: 'rajshaladarpan.rajasthan.gov.in',
    primaryCtaLabel: { en: 'Open School Login', hi: 'स्कूल लॉगिन खोलें' },
    secondaryPortalLabel: { en: 'Open Staff Login', hi: 'स्टाफ लॉगिन' },
    secondaryPortalUrl: 'https://rajshaladarpan.rajasthan.gov.in/SD4/Home/Staff/StaffLogin.aspx',
    showShalaDarpanServers: true,
    authority: {
      en: 'Department of School Education, Govt. of Rajasthan (NIC Rajasthan)',
      hi: 'स्कूल शिक्षा विभाग, राजस्थान सरकार (एनआईसी राजस्थान)',
    },
    updatedISO: '2026-12-27',
    readMinutes: 7,
    keywords: [
      'shaladarpan school login',
      'shala darpan login',
      'rajshaladarpan office login',
      'peeo module shaladarpan',
      'sd1 sd2 sd3 sd4 server link',
      'school login password reset',
    ],
    directSummary: {
      en: 'To open ShalaDarpan School Login, click the official OfficeLoginNew link above, enter your 6-digit School Login ID (or PEEO code), password, and captcha. Inside the dashboard, switch to the PEEO Role from the top-right profile/role switcher to open the PEEO module.',
      hi: 'शाला दर्पण स्कूल लॉगिन के लिए ऊपर दिए गए आधिकारिक बटन पर क्लिक करें, अपनी स्कूल लॉगिन ID, पासवर्ड और कैप्चा दर्ज करें। लॉगिन के बाद ऊपर दाईं ओर दिए गए रोल स्विचर (Role Switcher) से PEEO विकल्प चुनकर PEEO मॉड्यूल खोलें।',
    },
    quickAnswers: [
      {
        id: 'qa-peeo-module',
        sectionId: 'sec-peeo-module',
        matchTerms: ['peeo', 'module', 'kese kholte', 'kaise khole', 'switch role', 'पीईईओ', 'मॉड्यूल'],
        question: {
          en: 'How to open the PEEO Module inside ShalaDarpan?',
          hi: 'शाला दर्पण पर PEEO मॉड्यूल कैसे खोलते हैं?',
        },
        directAnswer: {
          en: 'Log in with your PEEO nodal school credentials, then click the yellow/blue "School / PEEO" role toggle on the top-right menu bar next to your school name. The dashboard reloads with Panchayat-level monitoring, attendance lock, and inspection tabs.',
          hi: 'अपने नोडल विद्यालय की स्कूल ID से लॉगिन करें। डैशबोर्ड के ऊपर दाईं ओर विद्यालय के नाम के पास स्थित रोल स्विचर पर क्लिक कर "PEEO" चुनें — पंचायत स्तरीय मॉड्यूल तुरंत खुल जाएगा।',
        },
      },
      {
        id: 'qa-school-username',
        sectionId: 'sec-username-recovery',
        matchTerms: ['username', 'school id', 'nic id', 'forgot', 'kaise nikale', 'यूजरनेम', 'भूल गए'],
        question: {
          en: 'How to find School Login ID or reset a forgotten password?',
          hi: 'स्कूल लॉगिन यूज़रनेम या भूला हुआ पासवर्ड कैसे निकालें?',
        },
        directAnswer: {
          en: 'Use Citizen Window → Search School to verify your NIC-SD ID, or click "Forgot Password" on the login screen and enter School Login ID, registered Mobile No., and Email ID to receive an OTP reset.',
          hi: 'स्कूल NIC-SD ID जानने के लिए नागरिक विंडो (School Search) खोलें। पासवर्ड भूलने पर लॉगिन बॉक्स के नीचे "Forgot Password" पर क्लिक कर स्कूल ID, पंजीकृत मोबाइल व ईमेल दर्ज कर OTP से नया पासवर्ड बनाएँ।',
        },
        jumpHref: '/rajasthan-school-search',
        jumpLabel: { en: 'Open School Search Guide →', hi: 'स्कूल खोज गाइड खोलें →' },
      },
      {
        id: 'qa-server-slow',
        sectionId: 'sec-five-servers',
        matchTerms: ['server', 'down', 'slow', 'sd1', 'sd2', 'sd3', 'sd4', 'error', 'सर्वर', 'धीमा'],
        question: {
          en: 'Which ShalaDarpan server link works best during peak traffic?',
          hi: 'पोर्टल धीमा या बंद हो तो कौन-सा सर्वर लिंक खोलें?',
        },
        directAnswer: {
          en: 'Try SD1, SD2, SD3, or SD4 mirrors in the live checker box above. All mirrors connect to the same live school database.',
          hi: 'ऊपर दिए गए 5-सर्वर लाइव चेकर से SD1, SD2, SD3 या SD4 में से जो सर्वर तेज़ खुले, उसका उपयोग करें — सभी मिरर एक ही डेटाबेस से जुड़े हैं।',
        },
      },
      {
        id: 'qa-helpline',
        sectionId: 'sec-helpline',
        matchTerms: ['helpline', 'contact', 'number', 'email', 'toll free', 'हेल्पलाइन', 'संपर्क'],
        question: {
          en: 'What is the official ShalaDarpan Helpdesk number and email?',
          hi: 'शाला दर्पण आधिकारिक हेल्पडेस्क नंबर और ईमेल क्या है?',
        },
        directAnswer: {
          en: 'Jaipur helpdesk: 0141-2700872 / 0141-2711964; Email: bikanersd@gmail.com (verify latest updates on the official Contact Us page).',
          hi: 'जयपुर हेल्पडेस्क: 0141-2700872 / 0141-2711964 तथा ईमेल: bikanersd@gmail.com (नवीनतम अपडेट हेतु आधिकारिक Contact Us पृष्ठ देखें)।',
        },
      },
    ],
    loginSteps: [
      {
        title: { en: 'Open Official School Login Page', hi: 'आधिकारिक स्कूल लॉगिन पृष्ठ खोलें' },
        detail: {
          en: 'Tap "Open School Login" above or visit rajshaladarpan.rajasthan.gov.in and select "Login" from the top menu bar.',
          hi: 'ऊपर दिए गए 3D बटन "स्कूल लॉगिन खोलें" पर क्लिक करें या सीधे rajshaladarpan.rajasthan.gov.in खोलकर Login चुनें।',
        },
      },
      {
        title: { en: 'Select School / Office Role', hi: 'स्कूल / ऑफिस लॉगिन विकल्प चुनें' },
        detail: {
          en: 'Ensure you are on the OfficeLoginNew screen (not Staff Window or BSP login) so full school admin menus appear.',
          hi: 'सुनिश्चित करें कि आप Office/School लॉगिन टैब पर हैं ताकि प्रधानाचार्य व PEEO के सभी मॉड्यूल दिखाई दें।',
        },
      },
      {
        title: { en: 'Enter School ID, Password & Captcha', hi: 'स्कूल ID, पासवर्ड व कैप्चा दर्ज करें' },
        detail: {
          en: 'Type the school Login ID, case-sensitive password, and exact captcha image characters, then press Login.',
          hi: 'अपनी विद्यालय लॉगिन ID, सही पासवर्ड और स्क्रीन पर दिख रहा कैप्चा कोड भरकर Login पर क्लिक करें।',
        },
      },
      {
        title: { en: 'Verify Dashboard & Switch to PEEO Role if Applicable', hi: 'डैशबोर्ड जाँचें व आवश्यकता अनुसार PEEO रोल बदलें' },
        detail: {
          en: 'Check daily pending alerts on the home screen; PEEO nodal heads can toggle to the PEEO role from the top-right header.',
          hi: 'डैशबोर्ड पर लंबित अलर्ट देखें। पीईईओ नोडल प्रभारी ऊपर दाईं ओर से PEEO रोल पर स्विच कर सकते हैं।',
        },
      },
    ],
    sections: [
      {
        id: 'sec-peeo-module',
        heading: {
          en: 'How to Open the PEEO Module & Key PEEO Tasks',
          hi: 'शाला दर्पण पर PEEO मॉड्यूल कैसे खोलें और प्रमुख कार्य',
        },
        paragraphs: {
          en: [
            'Many Panchayat Elementary Education Officers (PEEOs) accidentally look for a separate PEEO URL. In Rajasthan ShalaDarpan, there is no separate login URL for PEEOs — the PEEO role sits directly inside the Senior Secondary Nodal School login dashboard.',
            'After logging in with the nodal school credentials, open the Role Switcher dropdown near the school name at the top-right corner and choose "PEEO". Once switched, the navigation bar updates to display Panchayat-level school mapping, daily staff/student attendance compliance, MDM inspection entries, scholarship verification forwarding, and UDISE+ coordination.',
          ],
          hi: [
            'अनेक शिक्षक और संस्था प्रधान अलग से PEEO लॉगिन लिंक खोजते हैं, जबकि शाला दर्पण पर PEEO मॉड्यूल नोडल उच्च माध्यमिक विद्यालय की मुख्य स्कूल लॉगिन ID के अंदर ही उपलब्ध होता है।',
            'स्कूल लॉगिन करने के बाद ऊपर दाईं ओर विद्यालय के नाम के पास स्थित रोल स्विचर (Role Switcher) से "PEEO" चुनते ही पंचायत स्तरीय डैशबोर्ड खुल जाता है। इसमें अधीनस्थ विद्यालयों की दैनिक उपस्थिति मॉनिटरिंग, छात्रवृत्ति सत्यापन, MDM निरीक्षण, प्रपत्र-3A/9 जाँच और ब्लॉक स्तर की रिपोर्ट उपलब्ध रहती हैं।',
          ],
        },
        bullets: {
          en: [
            'Monitor daily student & staff attendance lock across all Panchayat schools.',
            'Forward or return scholarship, Lado Protsahan, and cycle/transport voucher lists.',
            'Verify new employee joining, relieving, and Form-10 service book approvals.',
            'Track monthly ranking, PTM participation, and No-Bag-Day activity reports.',
          ],
          hi: [
            'पंचायत के सभी विद्यालयों की दैनिक छात्र व स्टाफ उपस्थिति लॉक स्थिति देखना।',
            'लाडो प्रोत्साहन, छात्रवृत्ति, साइकिल व ट्रांसपोर्ट वाउचर सूचियाँ अग्रसारित करना।',
            'नए कार्मिकों की जॉइनिंग, रिलीविंग और प्रपत्र-10 का सत्यापन करना।',
            'मासिक विद्यालय रैंकिंग, PTM व नो-बैग-डे गतिविधियों की रिपोर्ट संकलन।',
          ],
        },
      },
      {
        id: 'sec-five-servers',
        heading: {
          en: 'All 5 ShalaDarpan Server Mirrors (Main, SD1, SD2, SD3, SD4)',
          hi: 'शाला दर्पण के सभी 5 सर्वर लिंक का सही उपयोग',
        },
        paragraphs: {
          en: [
            'During board exam form lock, half-yearly marks entry, or result declaration, the main rajshaladarpan.rajasthan.gov.in entry point can slow down due to high concurrent school traffic. NIC Rajasthan balances requests across numbered application mirrors (SD1 through SD4).',
            'Use the Live Check button in the server box on this page to identify which mirror responds fastest on your network, then bookmark that direct link only temporarily while finishing your entry.',
          ],
          hi: [
            'बोर्ड परीक्षा फॉर्म लॉक, अर्धवार्षिक अंक प्रविष्टि या रिजल्ट के समय मुख्य लिंक पर भारी लोड आ जाता है। ऐसी स्थिति में एनआईसी राजस्थान द्वारा संचालित SD1, SD2, SD3 और SD4 मिरर समान डेटाबेस के साथ तेज़ गति प्रदान करते हैं।',
            'ऊपर दिए गए लाइव चेकर से देखें कि आपके इंटरनेट पर कौन-सा सर्वर सबसे तेज़ी से खुल रहा है और उसी से अपना कार्य तुरंत पूरा करें।',
          ],
        },
      },
      {
        id: 'sec-username-recovery',
        heading: {
          en: 'School Dashboard Modules & Password Recovery Guide',
          hi: 'प्रमुख स्कूल मॉड्यूल और पासवर्ड रीसेट प्रक्रिया',
        },
        paragraphs: {
          en: [
            'Inside School Login, administrators operate six primary tabs: Vidyalaya (profile, recognition, ICT lab, classroom count), Karmik (staff attendance, Form-10, Form-3A, work distribution), Vidyarthi (admissions, TC generation, Form-9 verification, attendance), Pariksha (exam schedules, green sheet, marks entry), Yojana (free textbooks, cycle, uniform, Lado DBT forwarding), and Reports (monthly ranking, dropout tracking, UDISE+ sync).',
            'If a password stops working or the principal transfers, use "Forgot Password" with the official school mobile number and email registered in the school profile. Never share your school password over unsecured group chats.',
          ],
          hi: [
            'स्कूल लॉगिन में छह मुख्य टैब मिलते हैं: विद्यालय (प्रोफाइल, कक्षा-कक्ष, ICT लैब), कार्मिक (उपस्थिति, प्रपत्र-10, कार्य-वितरण), विद्यार्थी (प्रवेश, TC, प्रपत्र-9 सत्यापन), परीक्षा (अंक प्रविष्टि, परिणाम), योजना (निःशुल्क पाठ्यपुस्तक, साइकिल, यूनिफॉर्म, DBT) और रिपोर्ट्स।',
            'यदि पासवर्ड भूल जाएँ या संस्था प्रधान का स्थानांतरण हो जाए, तो "Forgot Password" से पंजीकृत मोबाइल/ईमेल द्वारा तुरंत रीसेट करें। स्कूल पासवर्ड को किसी भी व्हाट्सएप समूह में साझा न करें।',
          ],
        },
      },
      {
        id: 'sec-helpline',
        heading: {
          en: 'Official Helpdesk Contact & Important Security Reminder',
          hi: 'आधिकारिक हेल्पडेस्क संपर्क व सुरक्षा सावधानियाँ',
        },
        paragraphs: {
          en: [
            'ShalaSahayak is an independent educational utility site providing verified direct links and bilingual guides. We never ask for or store your ShalaDarpan password, OTP, or school database credentials. Always check that the browser address bar shows rajshaladarpan.rajasthan.gov.in before signing in.',
          ],
          hi: [
            'शाला सहायक एक स्वतंत्र शिक्षक उपयोगी मंच है। हम कभी भी आपका शाला दर्पण पासवर्ड या OTP नहीं माँगते। लॉगिन से पहले ब्राउज़र एड्रेस बार में rajshaladarpan.rajasthan.gov.in अवश्य जाँच लें।',
          ],
        },
      },
    ],
    table: {
      captionEn: 'ShalaDarpan School Login — Official Modules, Credentials & Helpdesk Reference',
      captionHi: 'शाला दर्पण स्कूल लॉगिन — आधिकारिक मॉड्यूल, क्रेडेंशियल व हेल्पडेस्क तालिका',
      headersEn: ['Module / Support Item', 'Who Uses It', 'Required Credential / Number', 'Purpose'],
      headersHi: ['मॉड्यूल / संपर्क', 'उपयोगकर्ता', 'आवश्यक ID / नंबर', 'मुख्य कार्य'],
      rows: [
        ['Office / School Login', 'Principal / HM / Incharge', 'School Login ID + Password', 'Form-9, TC, Marks, Staff Attendance Lock'],
        ['PEEO Role Switcher', 'PEEO Nodal Head', 'Same Nodal School ID (switch role)', 'Panchayat Monitoring & Approvals'],
        ['Helpdesk Landline (Jaipur)', 'Schools & PEEOs', '0141-2700872 / 0141-2711964', 'Technical & Portal Access Support'],
        ['Official Support Email', 'Schools & Offices', 'bikanersd@gmail.com', 'Data Correction & Escalations'],
        ['Password Reset', 'Registered School Mobile', 'School ID + Mobile + Email OTP', 'Instant self-service password recovery'],
      ],
      sourceNoteEn: 'Helpdesk details reflect published ShalaDarpan portal Contact Us references; verify current working hours on rajshaladarpan.rajasthan.gov.in.',
    },
    troubleshooting: [
      {
        issue: { en: 'Session Expired / Blank Dashboard After Login', hi: 'लॉगिन के बाद सेशन एक्सपायर या खाली डैशबोर्ड' },
        fix: {
          en: 'Clear browser cache for rajshaladarpan.rajasthan.gov.in, switch to SD1/SD2/SD3 mirror, and avoid opening two school tabs simultaneously.',
          hi: 'ब्राउज़र कैश साफ़ करें, दो टैब में एक साथ लॉगिन न करें और SD1/SD2/SD3 सर्वर मिरर से पुनः प्रयास करें।',
        },
      },
      {
        issue: { en: 'Invalid Captcha Repeatedly', hi: 'बार-बार कैप्चा अमान्य बताना' },
        fix: {
          en: 'Click the captcha refresh icon once and enter uppercase/lowercase characters strictly without leading spaces.',
          hi: 'कैप्चा को एक बार रिफ्रेश करें और छोटे-बड़े अक्षर बिना अतिरिक्त स्पेस के सही-सही दर्ज करें।',
        },
      },
    ],
    faqs: [
      {
        qEn: 'Is there a separate login link for PEEO on ShalaDarpan?',
        qHi: 'क्या शाला दर्पण पर PEEO लॉगिन का कोई अलग लिंक होता है?',
        aEn: 'No. Log in through the Nodal School Office Login page and switch to the PEEO role from the top-right role menu inside the dashboard.',
        aHi: 'नहीं। नोडल विद्यालय की मुख्य स्कूल लॉगिन ID से लॉगिन कर डैशबोर्ड में ऊपर दाईं ओर से PEEO रोल पर स्विच किया जाता है।',
      },
      {
        qEn: 'How can I open ShalaDarpan safely on mobile?',
        qHi: 'मोबाइल में शाला दर्पण सुरक्षित रूप से कैसे खोलें?',
        aEn: 'Install our standalone /portals launcher app on your phone home screen for one-tap access directly to rajshaladarpan.rajasthan.gov.in.',
        aHi: 'आप हमारे /portals ऐप को फोन की होम-स्क्रीन पर जोड़कर एक क्लिक में सुरक्षित .gov.in लॉगिन खोल सकते हैं।',
      },
    ],
    suggestedSlugs: [
      'shaladarpan-staff-login',
      'shaladarpan-beneficiary-portal-login',
      'rajasthan-school-search',
      'shaladarpan-student-portal-login',
      'udise-plus-login',
    ],
    pairedTools: [
      { href: '/shaladarpan-staff-attendance-auto', label: { en: 'Staff Attendance Helper', hi: 'स्टाफ उपस्थिति हेल्पर' } },
      { href: '/shaladarpan-marks-auto-update', label: { en: 'Marks Entry Staging Tool', hi: 'अंक प्रविष्टि टूल' } },
      { href: '/school-tc-bonafide-certificate-maker', label: { en: 'TC & Bonafide PDF Maker', hi: 'TC व बोनाफाइड PDF' } },
    ],
  },
  {
    slug: 'shaladarpan-staff-login',
    iconPortalId: 'staff-window',
    category: 'shaladarpan',
    shortLabel: { en: 'ShalaDarpan Staff Login', hi: 'स्टाफ विंडो लॉगिन' },
    seoTitleEn: 'ShalaDarpan Staff Login (Staff Window), OTR & CL/PL | ShalaSahayak',
    seoTitleHi: 'शाला दर्पण स्टाफ लॉगिन (स्टाफ विंडो), OTR व CL/PL अवकाश | शाला सहायक',
    metaDescriptionEn:
      'Direct ShalaDarpan Staff Window login (StaffLogin.aspx), Know Staff NIC-SD ID lookup, first-time OTR registration, online CL/PL leave, and APAR filing guide.',
    metaDescriptionHi:
      'शाला दर्पण स्टाफ विंडो का सीधा लॉगिन लिंक, अपनी NIC-SD ID खोजें, प्रथम बार OTR पंजीकरण, ऑनलाइन CL/PL अवकाश व APAR भरने की संपूर्ण गाइड।',
    headline: {
      en: 'ShalaDarpan Staff Login (Staff Window) — Direct Link, NIC-SD ID & OTR Guide',
      hi: 'शाला दर्पण स्टाफ लॉगिन (स्टाफ विंडो) — सीधा लिंक, NIC-SD ID खोज व OTR पंजीकरण',
    },
    subheadline: {
      en: 'One-tap access to StaffLogin.aspx for Rajasthan government teachers to apply for CL/PL/CCL leave, update Form-10, file APAR, and track transfer or ACR status.',
      hi: 'राजस्थान के शिक्षकों के लिए ऑनलाइन आकस्मिक/उपार्जित अवकाश, प्रपत्र-10 संशोधन, APAR आवेदन और प्रशिक्षण विवरण हेतु आधिकारिक स्टाफ विंडो।',
    },
    officialUrl: 'https://rajshaladarpan.rajasthan.gov.in/SD4/Home/Staff/StaffLogin.aspx',
    officialHost: 'rajshaladarpan.rajasthan.gov.in',
    primaryCtaLabel: { en: 'Open Staff Window', hi: 'स्टाफ विंडो खोलें' },
    secondaryPortalLabel: { en: 'School Login', hi: 'स्कूल लॉगिन' },
    secondaryPortalUrl: 'https://rajshaladarpan.rajasthan.gov.in/SD4/Home/Public2/OfficeLoginNew.aspx',
    showShalaDarpanServers: true,
    authority: {
      en: 'Directorate of Secondary Education, Bikaner (ShalaDarpan)',
      hi: 'माध्यमिक शिक्षा निदेशालय, बीकानेर (शाला दर्पण)',
    },
    updatedISO: '2026-12-27',
    readMinutes: 6,
    keywords: [
      'shaladarpan staff login',
      'staff window login',
      'know staff nic sd id',
      'shaladarpan otr registration',
      'online cl pl leave shaladarpan',
    ],
    directSummary: {
      en: 'Click "Open Staff Window" above to launch StaffLogin.aspx, enter your personal Staff NIC-SD ID (Username), password, and captcha. New teachers must first retrieve their 7-digit NIC-SD ID via "Know Staff Details" and complete One-Time Registration (OTR) using their registered mobile OTP.',
      hi: 'स्टाफ विंडो खोलने के लिए ऊपर 3D बटन दबाएँ और अपनी व्यक्तिगत NIC-SD ID, पासवर्ड व कैप्चा दर्ज करें। नए शिक्षक पहले "Know Staff Details" से अपनी 7-अंकों की NIC-SD ID निकालें और फिर मोबाइल OTP द्वारा One-Time Registration (OTR) पूरा करें।',
    },
    quickAnswers: [
      {
        id: 'qa-nic-sd-id',
        sectionId: 'sec-staff-otr',
        matchTerms: ['nic', 'staff id', 'know staff', 'username', 'kaise nikale', 'स्टाफ आईडी'],
        question: {
          en: 'How to find my Staff NIC-SD ID (Username)?',
          hi: 'अपनी स्टाफ NIC-SD ID (यूज़रनेम) कैसे खोजें?',
        },
        directAnswer: {
          en: 'On the Staff Window login page, click "Know Staff Details", select District, Block, and School, type the first 3 letters of your name, and submit captcha to see your 7-digit Staff NIC-SD ID.',
          hi: 'स्टाफ विंडो पृष्ठ पर "Know Staff Details" चुनें, जिला, ब्लॉक व विद्यालय भरें, अपने नाम के शुरुआती 3 अक्षर लिखें और कैप्चा दर्ज कर अपनी 7-अंकीय Staff ID देख लें।',
        },
      },
      {
        id: 'qa-otr',
        sectionId: 'sec-staff-otr',
        matchTerms: ['otr', 'first time', 'register', 'new teacher', 'पंजीकरण', 'नए शिक्षक'],
        question: {
          en: 'How do newly joined teachers complete Staff Window OTR?',
          hi: 'नवनियुक्त शिक्षक स्टाफ विंडो पर OTR कैसे करें?',
        },
        directAnswer: {
          en: 'Ensure your Principal has filled and verified your Form-10 in School Login first. Then click "Register for Staff Login" on Staff Window, enter Staff NIC-SD ID, Employee ID, Name, DOB, and Mobile No., and verify OTP.',
          hi: 'पहले स्कूल लॉगिन से अपना प्रपत्र-10 भरवाकर सत्यापित कराएँ। इसके बाद स्टाफ विंडो पर "Register for Staff Login" में Staff ID, एम्प्लॉयी ID, जन्मतिथि व मोबाइल नंबर दर्ज कर OTP से पंजीकरण करें।',
        },
      },
      {
        id: 'qa-cl-apply',
        sectionId: 'sec-staff-leave',
        matchTerms: ['cl', 'pl', 'ccl', 'leave', 'avkash', 'छुट्टी', 'अवकाश'],
        question: {
          en: 'How to apply for online CL/PL leave on Staff Window?',
          hi: 'स्टाफ विंडो से ऑनलाइन CL/PL अवकाश कैसे लागू करें?',
        },
        directAnswer: {
          en: 'Inside Staff Window, go to Apply → Leave Application, choose Leave Type (CL/PL/HPL/CCL) and dates, select Headquarter Leave status if leaving station, and submit for Principal approval.',
          hi: 'लॉगिन करने के बाद बाईं ओर Apply → Leave Application खोलें, अवकाश का प्रकार (CL/PL/CCL), तिथियाँ और मुख्यालय छोड़ने का विकल्प चुनकर संस्था प्रधान को सबमिट करें।',
        },
      },
    ],
    loginSteps: [
      {
        title: { en: 'Open StaffLogin.aspx', hi: 'StaffLogin.aspx पृष्ठ खोलें' },
        detail: {
          en: 'Use the 3D button above to go straight to ShalaDarpan Staff Window without confusing it with School Login.',
          hi: 'ऊपर दिए गए 3D बटन से सीधे व्यक्तिगत स्टाफ विंडो पृष्ठ खोलें।',
        },
      },
      {
        title: { en: 'Enter Staff NIC-SD ID & Password', hi: 'Staff NIC-SD ID व पासवर्ड दर्ज करें' },
        detail: {
          en: 'Note that Staff ID is different from your SSO/Employee RJID. Use your 7-digit ShalaDarpan Staff ID.',
          hi: 'ध्यान रखें कि स्टाफ ID आपकी Employee ID (RJID) से अलग होती है — यहाँ 7-अंकों की शाला दर्पण Staff ID भरें।',
        },
      },
      {
        title: { en: 'Access Leave, APAR & Form-10 Tabs', hi: 'अवकाश, APAR व प्रपत्र-10 खोलें' },
        detail: {
          en: 'From the left sidebar menu, manage daily attendance, online leave, APAR channel creation, and training applications.',
          hi: 'बाईं ओर के मेनू से अवकाश आवेदन, APAR चैनल, प्रपत्र-10 अपडेट और प्रशिक्षण विवरण प्रबंधित करें।',
        },
      },
    ],
    sections: [
      {
        id: 'sec-staff-otr',
        heading: {
          en: 'First-Time Staff Window OTR & NIC-SD ID Recovery',
          hi: 'प्रथम बार OTR पंजीकरण व NIC-SD ID खोजने की विधि',
        },
        paragraphs: {
          en: [
            'Every regular Rajasthan Education Department employee receives a personal Staff Window account linked to the school Form-10 record. If the mobile number or DOB does not match during One-Time Registration, ask your Principal or PEEO to update Form-10 in School Login first, then retry OTR after 10 minutes.',
            'Once registered, your temporary password is sent via SMS to your registered mobile number. On first login, set a strong mixed-case password containing letters, digits, and one special symbol.',
          ],
          hi: [
            'राजस्थान शिक्षा विभाग के प्रत्येक कार्मिक को प्रपत्र-10 के आधार पर व्यक्तिगत स्टाफ विंडो खाता आवंटित होता है। यदि OTR के समय मोबाइल नंबर या जन्मतिथि मेल न खाए, तो पहले विद्यालय के स्कूल लॉगिन से प्रपत्र-10 अपडेट करवाएँ।',
            'पंजीकरण पूर्ण होते ही SMS द्वारा प्रारंभिक पासवर्ड आता है। पहली बार लॉगिन कर नया मजबूत पासवर्ड तुरंत बदल लें।',
          ],
        },
      },
      {
        id: 'sec-staff-leave',
        heading: {
          en: 'Key Tasks Teachers Complete on Staff Window',
          hi: 'स्टाफ विंडो से होने वाले प्रमुख शिक्षक कार्य',
        },
        paragraphs: {
          en: [
            'Staff Window streamlines almost all paper-based HR requests for Rajasthan teachers. Online Casual Leave (CL), Privilege Leave (PL), Medical/HPL, and Child Care Leave (CCL) applications route directly to your school head, leaving a verifiable audit trail.',
            'It is also the official interface for annual APAR channel submission, Form-10 personal profile verification, ICT/NISHTHA training certificates, and voluntary transfer applications when the window opens.',
          ],
          hi: [
            'स्टाफ विंडो ने शिक्षकों के अधिकांश कागज़ी आवेदन ऑनलाइन कर दिए हैं। आकस्मिक अवकाश (CL), उपार्जित अवकाश (PL), चिकित्सा अवकाश (HPL) और चाइल्ड केयर लीव (CCL) सीधे संस्था प्रधान को ऑनलाइन भेजे जा सकते हैं।',
            'इसके अतिरिक्त वार्षिक APAR चैनल निर्माण, प्रपत्र-10 व्यक्तिगत प्रोफाइल सत्यापन, प्रशिक्षण नामांकन और स्थानांतरण आवेदन भी यहीं से होते हैं।',
          ],
        },
        bullets: {
          en: [
            'Online Leave Application & Leave Balance ledger check.',
            'APAR (Annual Performance Appraisal Report) filing & channel tracking.',
            'Form-10 verification requests (qualification, nomination, mobile, email).',
            'Student attendance & marks entry delegation assigned by Principal.',
          ],
          hi: [
            'ऑनलाइन अवकाश आवेदन व शेष अवकाश बैलेंस की जाँच।',
            'वार्षिक कार्य मूल्यांकन प्रतिवेदन (APAR) भरना व स्थिति ट्रैक करना।',
            'प्रपत्र-10 संशोधन अनुरोध (योग्यता, नामांकन, मोबाइल व ईमेल)।',
            'संस्था प्रधान द्वारा सौंपी गई उपस्थिति व परीक्षा अंक प्रविष्टि।',
          ],
        },
      },
    ],
    table: {
      captionEn: 'ShalaDarpan Staff Window — Menu Shortcuts & Approval Authorities',
      captionHi: 'शाला दर्पण स्टाफ विंडो — प्रमुख मेनू व अनुमोदन अधिकारी',
      headersEn: ['Staff Window Feature', 'Menu Path', 'Approval Authority', 'Required Data'],
      headersHi: ['सुविधा', 'मेनू पथ', 'स्वीकर्ता अधिकारी', 'आवश्यक विवरण'],
      rows: [
        ['CL / PL / CCL Leave', 'Apply → Leave Application', 'Principal / HM / PEEO', 'Leave Dates & Reason'],
        ['APAR Filing', 'APAR → APAR Dashboard', 'Reporting / Reviewing / Accepting', 'Session Dates & Self-Assessment'],
        ['Form-10 Correction', 'Profile → Form-10 Request', 'Principal / DDO', 'Supporting Certificate'],
        ['Training Application', 'Apply → Training Request', 'CBEO / DIET', 'Course Code & Subject'],
        ['OTR / Forgot Password', 'Login Page → Register / Forgot', 'Automated Mobile OTP', 'NIC-SD ID, DOB & Mobile'],
      ],
      sourceNoteEn: 'Ensure your mobile number matches Form-10 before initiating OTR or password reset.',
    },
    troubleshooting: [
      {
        issue: { en: 'OTP Not Received on Mobile', hi: 'मोबाइल पर OTP नहीं आ रहा है' },
        fix: {
          en: 'Check if your number in Form-10 is active and free of DND blocking; retry outside peak 10 AM–12 PM window or request Principal to update mobile in School Login.',
          hi: 'जाँचें कि प्रपत्र-10 में दर्ज मोबाइल नंबर सक्रिय है। सुबह के भीड़ भरे समय के बजाय दोपहर में प्रयास करें या प्रपत्र-10 में नंबर संशोधित कराएँ।',
        },
      },
      {
        issue: { en: 'APAR Reporting Officer Not Listed', hi: 'APAR रिपोर्टिंग अधिकारी दिखाई नहीं दे रहा' },
        fix: {
          en: 'Verify current posting dates in Form-10 and confirm your school head has marked joining/relieving accurately before creating the APAR channel.',
          hi: 'प्रपत्र-10 में वर्तमान पदस्थापन तिथियों की पुष्टि करें और चैनल बनाने से पहले सही अधिकारी की Employee ID खोजें।',
        },
      },
    ],
    faqs: [
      {
        qEn: 'Is Staff Window ID the same as my RJID (Employee ID)?',
        qHi: 'क्या स्टाफ विंडो ID और Employee ID (RJID) एक ही हैं?',
        aEn: 'No. Your SSO/IFMS login uses RJID (e.g. RJJA2019...), whereas ShalaDarpan Staff Window uses a numeric 7-digit NIC-SD Staff ID.',
        aHi: 'नहीं। SSO/IFMS के लिए Employee ID (RJ...) काम आती है, जबकि स्टाफ विंडो पर 7-अंकों की संख्यात्मक NIC-SD ID लगती है।',
      },
      {
        qEn: 'Can I apply for Child Care Leave (CCL) through Staff Window?',
        qHi: 'क्या स्टाफ विंडो से चाइल्ड केयर लीव (CCL) के लिए आवेदन कर सकते हैं?',
        aEn: 'Yes. Select Leave Type as CCL, upload required declaration, and submit it along with your CCL Account Ledger reference.',
        aHi: 'हाँ। Leave Type में CCL चुनकर आवश्यक विवरण के साथ ऑनलाइन आवेदन किया जा सकता है।',
      },
    ],
    suggestedSlugs: [
      'shaladarpan-school-login',
      'rajasthan-sso-login',
      'rajkaj-login',
      'shaladarpan-beneficiary-portal-login',
      'diksha-rajasthan-portal',
    ],
    pairedTools: [
      { href: '/blog/rajasthan-teacher-apar-online-rajkaj-channel-list-2026', label: { en: 'Teacher APAR Channel List', hi: 'शिक्षक APAR चैनल लिस्ट' } },
      { href: '/ccl-application-form-maker', label: { en: 'CCL Application PDF Maker', hi: 'CCL आवेदन पत्र PDF' } },
      { href: '/leave-sanction-office-order-maker', label: { en: 'Leave Sanction Order Maker', hi: 'अवकाश स्वीकृति आदेश' } },
    ],
  },
  {
    slug: 'shaladarpan-beneficiary-portal-login',
    iconPortalId: 'beneficiary-login',
    category: 'shaladarpan',
    shortLabel: { en: 'Beneficiary / Lado Portal', hi: 'बेनिफिशियरी / लाडो पोर्टल' },
    seoTitleEn: 'ShalaDarpan Beneficiary Portal Login (BSP DBT & Lado) | ShalaSahayak',
    seoTitleHi: 'शाला दर्पण बेनिफिशियरी पोर्टल लॉगिन (BSP DBT व लाडो योजना) | शाला सहायक',
    metaDescriptionEn:
      'Direct ShalaDarpan Beneficiary Scheme Portal (BSP DBT) login link for Lado Protsahan Yojana, Gargi Puraskar, Balika Shiksha, and cycle/uniform scholarships.',
    metaDescriptionHi:
      'शाला दर्पण बेनिफिशियरी स्कीम पोर्टल (BSP DBT) का सीधा लॉगिन लिंक — लाडो प्रोत्साहन योजना, गार्गी पुरस्कार, छात्रवृत्ति व Jan Aadhaar सत्यापन गाइड।',
    headline: {
      en: 'ShalaDarpan Beneficiary Portal Login (BSP DBT) — Lado Yojana & Scholarship Guide',
      hi: 'शाला दर्पण बेनिफिशियरी पोर्टल लॉगिन (BSP DBT) — लाडो योजना व छात्रवृत्ति गाइड',
    },
    subheadline: {
      en: 'Official DBT_CommonLogin.aspx link for school incharges, PEEOs, and nodal officers managing Rajasthan student DBT benefits and Lado Protsahan applications.',
      hi: 'लाडो प्रोत्साहन योजना, गार्गी पुरस्कार, निःशुल्क यूनिफॉर्म व छात्रवृत्ति DBT आवेदनों के सत्यापन हेतु आधिकारिक शाला दर्पण BSP पोर्टल।',
    },
    officialUrl: 'https://rajshaladarpan.rajasthan.gov.in/SD4/BSP/Home/DBT_CommonLogin.aspx',
    officialHost: 'rajshaladarpan.rajasthan.gov.in',
    primaryCtaLabel: { en: 'Open Beneficiary Login', hi: 'बेनिफिशियरी लॉगिन खोलें' },
    secondaryPortalLabel: { en: 'School Login', hi: 'स्कूल लॉगिन' },
    secondaryPortalUrl: 'https://rajshaladarpan.rajasthan.gov.in/SD4/Home/Public2/OfficeLoginNew.aspx',
    showShalaDarpanServers: true,
    authority: {
      en: 'School Education Department & Balika Shiksha Foundation, Rajasthan',
      hi: 'स्कूल शिक्षा विभाग एवं बालिका शिक्षा फाउंडेशन, राजस्थान',
    },
    updatedISO: '2026-12-27',
    readMinutes: 6,
    keywords: [
      'shaladarpan beneficiary portal login',
      'bsp dbt common login',
      'lado protsahan yojana login',
      'gargi puraskar shaladarpan',
      'rajasthan student scholarship dbt',
    ],
    directSummary: {
      en: 'Open the official BSP DBT_CommonLogin.aspx link above and sign in with your School / Office ID (or allotted Incharge credentials) and password. All Lado Protsahan Yojana, uniform DBT, pre-matric scholarships, and Balika Shiksha verifications require authenticated Jan Aadhaar mapping in Student Form-9.',
      hi: 'ऊपर दिए गए 3D बटन से आधिकारिक BSP DBT पोर्टल खोलें और स्कूल/प्रभारी ID व पासवर्ड से लॉगिन करें। लाडो प्रोत्साहन योजना, यूनिफॉर्म DBT और छात्रवृत्ति भुगतान से पहले छात्र के प्रपत्र-9 में जन-आधार सत्यापन अनिवार्य है।',
    },
    quickAnswers: [
      {
        id: 'qa-lado-login',
        sectionId: 'sec-bsp-schemes',
        matchTerms: ['lado', 'protsahan', 'db', 'dbt', 'common login', 'लाडो'],
        question: {
          en: 'How to process Lado Protsahan Yojana on Beneficiary Portal?',
          hi: 'बेनिफिशियरी पोर्टल पर लाडो प्रोत्साहन योजना का सत्यापन कैसे करें?',
        },
        directAnswer: {
          en: 'Log into BSP DBT with School credentials, select Lado Protsahan Yojana from the scheme dropdown, verify student Jan Aadhaar & bank IFSC authentication status, and lock/forward eligible girl students to the nodal officer.',
          hi: 'स्कूल ID से BSP पोर्टल में लॉगिन करें, योजना सूची से "लाडो प्रोत्साहन योजना" चुनें, जन-आधार व बैंक विवरण की जाँच कर पात्र बालिकाओं की सूची लॉक व अग्रसारित करें।',
        },
      },
      {
        id: 'qa-jan-aadhaar-fail',
        sectionId: 'sec-bsp-auth',
        matchTerms: ['jan aadhaar', 'mismatch', 'reject', 'failed', 'name', 'जन आधार'],
        question: {
          en: 'Why does a student fail Jan Aadhaar authentication in BSP?',
          hi: 'BSP पोर्टल पर जन-आधार सत्यापन फेल क्यों होता है?',
        },
        directAnswer: {
          en: 'Name spelling, Gender, or Date of Birth in Student Form-9 must exactly match the Jan Aadhaar card. Fix mismatches via e-Mitra or Form-9 before re-running authentication.',
          hi: 'छात्र का नाम, जन्मतिथि और लिंग प्रपत्र-9 व जन-आधार कार्ड में अक्षरशः समान होने चाहिए। अंतर होने पर पहले जन-आधार या प्रपत्र-9 सुधारें।',
        },
      },
    ],
    loginSteps: [
      {
        title: { en: 'Open BSP DBT Common Login', hi: 'BSP DBT कॉमन लॉगिन खोलें' },
        detail: {
          en: 'Click "Open Beneficiary Login" above to jump straight to DBT_CommonLogin.aspx.',
          hi: 'ऊपर दिए गए बटन से सीधे DBT_CommonLogin.aspx पृष्ठ पर जाएँ।',
        },
      },
      {
        title: { en: 'Verify Role (School / PEEO / District)', hi: 'लॉगिन रोल चुनें' },
        detail: {
          en: 'Select the matching school or nodal officer login tab, enter credentials, and solve the captcha.',
          hi: 'विद्यालय या नोडल अधिकारी की सही टैब चुनें, लॉगिन ID, पासवर्ड और कैप्चा दर्ज करें।',
        },
      },
      {
        title: { en: 'Choose Scheme & Lock Verified Entries', hi: 'योजना चुनें और सत्यापित सूचियाँ लॉक करें' },
        detail: {
          en: 'Review green "Verified" vs red "Pending" student rows before forwarding the DBT batch for treasury disbursement.',
          hi: 'छात्रों की हरा (Verified) व लाल (Pending) स्थिति देखकर ही DBT बैच अग्रसारित करें।',
        },
      },
    ],
    sections: [
      {
        id: 'sec-bsp-schemes',
        heading: {
          en: 'Major Rajasthan Schemes Managed on BSP DBT',
          hi: 'बेनिफिशियरी पोर्टल (BSP) पर संचालित प्रमुख योजनाएँ',
        },
        paragraphs: {
          en: [
            'The ShalaDarpan Beneficiary Scheme Portal (BSP) acts as the unified Direct Benefit Transfer backbone for Rajasthan government schools. Instead of separate Excel sheets per scheme, principals verify eligibility once from verified student Form-9 records and push clean DBT batches to treasury.',
            'Key schemes processed on this portal include Lado Protsahan Yojana (installment tracking for eligible girl students), CM Free Uniform Stitching DBT, Gargi Puraskar / Balika Protsahan certificates, Pre-Matric SC/ST/OBC scholarships, and Transport Voucher reimbursements.',
          ],
          hi: [
            'बेनिफिशियरी स्कीम पोर्टल (BSP) राजस्थान के सरकारी विद्यालयों के लिए एकीकृत डायरेक्ट बेनिफिट ट्रांसफर (DBT) मंच है। इसके माध्यम से छात्रवृत्ति व प्रोत्साहन राशियाँ बिना बिचौलियों के सीधे छात्र/अभिभावक के बैंक खाते में जाती हैं।',
            'इस पर लाडो प्रोत्साहन योजना, मुख्यमंत्री निःशुल्क यूनिफॉर्म सिलाई DBT, गार्गी पुरस्कार, बालिका प्रोत्साहन, प्री-मैट्रिक छात्रवृत्ति और ट्रांसपोर्ट वाउचर का सत्यापन होता है।',
          ],
        },
      },
      {
        id: 'sec-bsp-auth',
        heading: {
          en: 'Preventing DBT Failures & Bank Rejection',
          hi: 'DBT भुगतान विफलता व बैंक रिजेक्शन से बचाव',
        },
        paragraphs: {
          en: [
            'Most rejected installments stem from dormant student accounts, NPCI Aadhaar seeding missing at the bank branch, or spelling mismatches between Form-9 and Jan Aadhaar. Run a pre-check report inside School Login well before the district lock deadline.',
          ],
          hi: [
            'अधिकांश भुगतान निष्क्रिय बैंक खाते, NPCI आधार सीडिंग न होने अथवा जन-आधार व प्रपत्र-9 में नाम के अंतर से अटकते हैं। अंतिम तिथि से पहले स्कूल लॉगिन में Pre-Check रिपोर्ट अवश्य देखें।',
          ],
        },
      },
    ],
    table: {
      captionEn: 'Beneficiary Scheme Portal (BSP) — Verification Checklist by Scheme',
      captionHi: 'बेनिफिशियरी पोर्टल (BSP) — योजनावार सत्यापन चेकलिस्ट',
      headersEn: ['Scheme Name', 'Beneficiary Group', 'Mandatory Authentication', 'Approval Chain'],
      headersHi: ['योजना का नाम', 'पात्र वर्ग', 'अनिवार्य सत्यापन', 'अनुमोदन स्तर'],
      rows: [
        ['Lado Protsahan Yojana', 'Eligible Girl Students', 'Jan Aadhaar + Bank Account', 'School → PEEO / CBEO → Directorate'],
        ['CM Free Uniform DBT', 'Classes 1–8 Govt Schools', 'Jan Aadhaar Auth + Attendance', 'School → DDO / Treasury'],
        ['Gargi / Balika Protsahan', '10th/12th Meritorious Girls', 'Board Roll No. + Jan Aadhaar', 'Self / School → BSF Jaipur'],
        ['Transport Voucher', 'Rural Eligible Students', 'Distance Norm + Bank Seed', 'School → PEEO → CBEO'],
        ['Pre-Matric Scholarship', 'SC/ST/OBC/MBC/EWS', 'Caste/Income + Jan Aadhaar', 'School → DDO → Nodal Dept'],
      ],
      sourceNoteEn: 'Keep student Aadhaar-NPCI seeding active at the parent/student bank branch for smooth DBT credit.',
    },
    troubleshooting: [
      {
        issue: { en: 'Scheme Missing in Dropdown Menu', hi: 'डैशबोर्ड पर योजना का नाम नहीं दिख रहा' },
        fix: {
          en: 'Many schemes open only during active district submission windows or require your Principal to update school category/class range.',
          hi: 'कई योजनाएँ केवल निर्धारित आवेदन अवधि में सक्रिय रहती हैं; अन्यथा स्कूल श्रेणी की जाँच करें।',
        },
      },
      {
        issue: { en: 'Student Transferred Out but Still Appears', hi: 'TC कटी हुई फिर भी छात्र सूची में दिख रहा है' },
        fix: {
          en: 'Ensure TC generation is finalized inside School Login and click Sync/Refresh inside the BSP scheme screen.',
          hi: 'स्कूल लॉगिन से TC अंतिम रूप से लॉक होने के बाद BSP स्क्रीन पर Refresh/Sync बटन दबाएँ।',
        },
      },
    ],
    faqs: [
      {
        qEn: 'Can parents log in directly to ShalaDarpan Beneficiary Portal?',
        qHi: 'क्या अभिभावक सीधे बेनिफिशियरी पोर्टल पर लॉगिन कर सकते हैं?',
        aEn: 'Most school-level DBT verifications use School/Office credentials, while select schemes like Gargi Puraskar allow student lookup via roll number/application ID.',
        aHi: 'अधिकांश स्कूल-स्तरीय DBT सत्यापन स्कूल लॉगिन ID से होते हैं, जबकि गार्गी पुरस्कार जैसी योजनाओं में छात्र रोल नंबर या आवेदन संख्या से स्थिति देख सकते हैं।',
      },
    ],
    suggestedSlugs: [
      'shaladarpan-school-login',
      'shaladarpan-staff-login',
      'shaladarpan-student-portal-login',
      'rajasthan-school-search',
    ],
    pairedTools: [
      { href: '/lado-scholarship-auto-script', label: { en: 'Lado Scholarship Verification Tool', hi: 'लाडो छात्रवृत्ति टूल' } },
      { href: '/transport-voucher-forms-uc-maker', label: { en: 'Transport Voucher & UC Maker', hi: 'ट्रांसपोर्ट वाउचर PDF' } },
    ],
  },
  {
    slug: 'rajasthan-school-search',
    iconPortalId: 'citizen-window',
    category: 'shaladarpan',
    shortLabel: { en: 'Rajasthan School Search', hi: 'राजस्थान स्कूल खोजें' },
    seoTitleEn: 'Rajasthan School Search & Citizen Window (NIC-SD ID) | ShalaSahayak',
    seoTitleHi: 'राजस्थान स्कूल खोजें — नागरिक विंडो, NIC-SD ID व रिपोर्ट | शाला सहायक',
    metaDescriptionEn:
      'Search any Rajasthan government school without login using ShalaDarpan Citizen Window. Find School NIC-SD ID, UDISE code, vacancy reports, and enrollment data.',
    metaDescriptionHi:
      'बिना लॉगिन के किसी भी राजस्थान सरकारी विद्यालय की NIC-SD ID, UDISE कोड, नामांकन व रिक्त पद की स्थिति शाला दर्पण नागरिक विंडो पर खोजें।',
    headline: {
      en: 'Rajasthan School Search — Citizen Window, NIC-SD ID & Public Reports',
      hi: 'राजस्थान स्कूल खोजें (Citizen Window) — विद्यालय NIC-SD ID, UDISE व रिक्त पद रिपोर्ट',
    },
    subheadline: {
      en: 'Instant no-login access to ShalaDarpan Citizen Corner to search schools by District, Block, Panchayat, or PIN code and verify official school profiles.',
      hi: 'बिना किसी पासवर्ड के जिला, ब्लॉक, पंचायत या पिन कोड द्वारा किसी भी राजकीय विद्यालय की जानकारी और रिक्त पदों की सार्वजनिक रिपोर्ट देखें।',
    },
    officialUrl: 'https://rajshaladarpan.rajasthan.gov.in/SD4/Home/Public2/CitizenCorner/Default.aspx',
    officialHost: 'rajshaladarpan.rajasthan.gov.in',
    primaryCtaLabel: { en: 'Open School Search', hi: 'स्कूल खोजें (Citizen)' },
    secondaryPortalLabel: { en: 'School Login', hi: 'स्कूल लॉगिन' },
    secondaryPortalUrl: 'https://rajshaladarpan.rajasthan.gov.in/SD4/Home/Public2/OfficeLoginNew.aspx',
    authority: {
      en: 'School Education Department, Govt. of Rajasthan',
      hi: 'स्कूल शिक्षा विभाग, राजस्थान सरकार',
    },
    updatedISO: '2026-12-27',
    readMinutes: 5,
    keywords: [
      'rajasthan school search',
      'shaladarpan citizen window',
      'find school nic sd id',
      'shaladarpan vacancy list',
      'school udise code search rajasthan',
    ],
    directSummary: {
      en: 'Tap "Open School Search" above to launch ShalaDarpan Citizen Window — no login required. Choose "Search School" to locate any school by District/Block/Gram Panchayat, view its 6-digit NIC-SD ID and UDISE code, or check "Staff Reports → Vacancy List" during transfers.',
      hi: 'बिना लॉगिन के ऊपर दिए बटन से नागरिक विंडो खोलें। "Search School" में जिला, ब्लॉक व ग्राम पंचायत चुनकर किसी भी विद्यालय की NIC-SD ID और UDISE कोड प्राप्त करें या रिक्त पदों की सूची देखें।',
    },
    quickAnswers: [
      {
        id: 'qa-search-nic',
        sectionId: 'sec-citizen-steps',
        matchTerms: ['nic', 'udise', 'school code', 'search', 'kaise dekhe', 'स्कूल कोड'],
        question: {
          en: 'How to find a school NIC-SD ID or UDISE code online?',
          hi: 'किसी स्कूल का NIC-SD ID या UDISE कोड कैसे निकालें?',
        },
        directAnswer: {
          en: 'Inside Citizen Window, click "Search School", pick District, Block, and School Category (or type School Name / PIN), enter captcha, and click Go. The result table displays both NIC-SD ID and 11-digit UDISE code.',
          hi: 'नागरिक विंडो में "Search School" चुनें, जिला, ब्लॉक व श्रेणी भरें और कैप्चा दर्ज करें — परिणाम तालिका में NIC-SD ID और 11-अंकीय UDISE कोड दोनों मिल जाते हैं।',
        },
      },
      {
        id: 'qa-vacancy',
        sectionId: 'sec-citizen-reports',
        matchTerms: ['vacancy', 'post', 'empty', 'transfer', 'rikt pad', 'रिक्त पद'],
        question: {
          en: 'Where to check subject-wise vacant teacher posts in Rajasthan?',
          hi: 'राजस्थान विद्यालयों में विषयवार रिक्त पद कहाँ देखें?',
        },
        directAnswer: {
          en: 'Open Citizen Window → Staff Reports → Vacancy Report, select District, Block, Post (L-1/L-2/Sr Teacher/Lecturer), and Subject to view real-time vacant seats.',
          hi: 'नागरिक विंडो → Staff Reports → Vacancy Report में जाकर जिला, ब्लॉक, पद और विषय चुनकर लाइव रिक्त पद देखें।',
        },
      },
    ],
    loginSteps: [
      {
        title: { en: 'Open Citizen Window (No Password Needed)', hi: 'नागरिक विंडो खोलें (लॉगिन आवश्यक नहीं)' },
        detail: {
          en: 'Click "Open School Search" above to access the public transparency dashboard directly.',
          hi: 'ऊपर दिए बटन से सीधे सार्वजनिक नागरिक विंडो पृष्ठ खोलें।',
        },
      },
      {
        title: { en: 'Pick Search Mode (School / Staff / Vacancy)', hi: 'खोज का प्रकार चुनें' },
        detail: {
          en: 'Select Search School for school IDs/UDISE, Know School NIC-SD ID for login lookup, or Vacancy List for transfer checks.',
          hi: 'स्कूल कोड के लिए Search School, स्टाफ संख्या के लिए School Profile या तबादले हेतु Vacancy List चुनें।',
        },
      },
      {
        title: { en: 'Filter District, Block & Captcha', hi: 'जिला, ब्लॉक व कैप्चा भरकर देखें' },
        detail: {
          en: 'Choose location filters cleanly and solve the captcha to export or print official details.',
          hi: 'जिला व ब्लॉक चुनकर कैप्चा हल करें और विद्यालय का आधिकारिक विवरण देखें।',
        },
      },
    ],
    sections: [
      {
        id: 'sec-citizen-steps',
        heading: {
          en: 'Why Citizen Window Is Useful for Teachers & Parents',
          hi: 'शिक्षकों और अभिभावकों के लिए नागरिक विंडो क्यों उपयोगी है?',
        },
        paragraphs: {
          en: [
            'The ShalaDarpan Citizen Window promotes public transparency across over 65,000 government schools in Rajasthan. Teachers use it daily before transfers, counseling, or exam duty orders to verify exact school names, rural/urban classification, and sanctioned vs working staff counts.',
            'Parents and SMC members can inspect school enrollment, medium of instruction, available science/commerce streams, and contact details before admission without calling district offices.',
          ],
          hi: [
            'शाला दर्पण नागरिक विंडो राजस्थान के 65,000 से अधिक राजकीय विद्यालयों की पारदर्शी जानकारी आम नागरिकों व शिक्षकों को उपलब्ध कराती है। स्थानांतरण, काउंसलिंग या परीक्षा ड्यूटी से पहले विद्यालय का सटीक नाम, ग्रामीण/शहरी स्थिति और स्वीकृत पद तुरंत जाँचे जा सकते हैं।',
            'अभिभावक प्रवेश से पहले विद्यालय में उपलब्ध संकाय, माध्यम, नामांकन और स्थान की जानकारी घर बैठे देख सकते हैं।',
          ],
        },
      },
      {
        id: 'sec-citizen-reports',
        heading: {
          en: 'Available Public Reports (No Login Required)',
          hi: 'बिना लॉगिन उपलब्ध प्रमुख सार्वजनिक रिपोर्ट्स',
        },
        paragraphs: {
          en: [
            'All Citizen Window reports refresh periodically from live school submissions on ShalaDarpan. Bookmark this guide or install /portals on your phone to access School Search in one tap during counseling seasons.',
          ],
          hi: [
            'नागरिक विंडो की सभी रिपोर्ट्स विद्यालयों की लाइव प्रविष्टियों से अपडेट होती हैं। काउंसलिंग के समय तेज़ उपयोग के लिए इस पेज को बुकमार्क करें या /portals ऐप फोन में इंस्टॉल रखें।',
          ],
        },
      },
    ],
    table: {
      captionEn: 'ShalaDarpan Citizen Window — Public Lookup Tools Matrix',
      captionHi: 'शाला दर्पण नागरिक विंडो — सार्वजनिक खोज उपकरण तालिका',
      headersEn: ['Citizen Tool', 'Filter Options', 'Output Details', 'Login Needed?'],
      headersHi: ['नागरिक सेवा', 'खोज फ़िल्टर', 'उपलब्ध जानकारी', 'लॉगिन आवश्यक?'],
      rows: [
        ['Search School', 'District, Block, GP, Category', 'School Name, NIC-SD ID, UDISE Code', 'No'],
        ['Vacancy Report', 'District, Block, Post, Subject', 'Sanctioned, Working & Vacant Seats', 'No'],
        ['School Ranking', 'District / Block / Month', 'Academic & Compliance Grade', 'No'],
        ['Know Staff Details', 'District, Block, School, Name', '7-digit Staff NIC-SD ID', 'No'],
        ['MGGS / Model School List', 'District & Block', 'English-medium school list & seats', 'No'],
      ],
      sourceNoteEn: 'Public transparency reports published on rajshaladarpan.rajasthan.gov.in Citizen Corner.',
    },
    troubleshooting: [
      {
        issue: { en: 'School Not Found by Name Search', hi: 'नाम से खोजने पर विद्यालय नहीं मिल रहा' },
        fix: {
          en: 'Avoid typing "Govt." or Hindi prefixes — pick District + Block + Category directly to browse every school in the block.',
          hi: 'पूरा नाम लिखने के बजाय केवल जिला, ब्लॉक व श्रेणी चुनकर पूरी सूची देखें ताकि स्पेलिंग अंतर से दिक्कत न हो।',
        },
      },
    ],
    faqs: [
      {
        qEn: 'Do I need a password to search a Rajasthan school NIC-SD ID?',
        qHi: 'क्या स्कूल की NIC-SD ID खोजने के लिए पासवर्ड चाहिए?',
        aEn: 'No. ShalaDarpan Citizen Window is completely public and requires only captcha verification.',
        aHi: 'नहीं। नागरिक विंडो पूर्णतः सार्वजनिक है और केवल कैप्चा दर्ज करके जानकारी देखी जा सकती है।',
      },
    ],
    suggestedSlugs: [
      'shaladarpan-school-login',
      'shaladarpan-staff-login',
      'udise-plus-login',
      'rajpsp-private-school-login',
    ],
    pairedTools: [
      { href: '/school-data-verification-order', label: { en: 'School Verification Order Maker', hi: 'विद्यालय सत्यापन आदेश' } },
      { href: '/local-data-hub-parser', label: { en: 'ShalaDarpan Data Parser', hi: 'शाला दर्पण डेटा पार्सर' } },
    ],
  },
  {
    slug: 'shaladarpan-student-portal-login',
    iconPortalId: 'student-samvad',
    category: 'shaladarpan',
    shortLabel: { en: 'Shala Samvad & Student', hi: 'शाला संवाद व छात्र पोर्टल' },
    seoTitleEn: 'Shala Samvad Student Portal & 5th/8th Board Result | ShalaSahayak',
    seoTitleHi: 'शाला संवाद छात्र पोर्टल व 5वीं/8वीं बोर्ड रिजल्ट | शाला सहायक',
    metaDescriptionEn:
      'Direct Shala Samvad student portal link (rajshaladarpan.rajasthan.gov.in/shalasamvad) for 5th & 8th Board results, school internships, and career resources.',
    metaDescriptionHi:
      'शाला संवाद विद्यार्थी पोर्टल का सीधा लिंक — कक्षा 5वीं व 8वीं बोर्ड रिजल्ट, बी.एड./डी.एल.एड. इंटर्नशिप आवंटन और छात्र सहायता सेवाएँ।',
    headline: {
      en: 'Shala Samvad Student Portal — 5th/8th Board Result & Internship Guide',
      hi: 'शाला संवाद व विद्यार्थी पोर्टल — 5वीं/8वीं रिजल्ट व इंटर्नशिप गाइड',
    },
    subheadline: {
      en: 'Official gateway for students, parents, and B.Ed./D.El.Ed. teacher-trainees accessing Rajasthan ShalaDarpan student services.',
      hi: 'विद्यार्थियों, अभिभावकों और बी.एड./डी.एल.एड. प्रशिक्षुओं के लिए शाला दर्पण का आधिकारिक शाला संवाद मंच।',
    },
    officialUrl: 'https://rajshaladarpan.rajasthan.gov.in/shalasamvad/Home/Homepage.aspx',
    officialHost: 'rajshaladarpan.rajasthan.gov.in',
    primaryCtaLabel: { en: 'Open Shala Samvad', hi: 'शाला संवाद खोलें' },
    secondaryPortalLabel: { en: 'All Portals App', hi: 'सभी पोर्टल ऐप' },
    secondaryPortalUrl: 'https://rajshaladarpan.rajasthan.gov.in/SD4/Home/Public2/Default.aspx',
    authority: {
      en: 'Elementary & Secondary Education Directorates, Rajasthan',
      hi: 'प्रारंभिक एवं माध्यमिक शिक्षा निदेशालय, राजस्थान',
    },
    updatedISO: '2026-12-27',
    readMinutes: 5,
    keywords: [
      'shala samvad',
      'shaladarpan 5th 8th result',
      'bed internship shaladarpan',
      'student portal rajasthan',
    ],
    directSummary: {
      en: 'Click "Open Shala Samvad" above for official Rajasthan student services, 5th & 8th Board result links, and academic resources. For B.Ed./D.El.Ed. school internship allotment, check the Internship section from the main ShalaDarpan portal menu.',
      hi: 'कक्षा 5वीं व 8वीं बोर्ड परिणाम तथा विद्यार्थी सेवाओं के लिए ऊपर दिए गए बटन से शाला संवाद पोर्टल खोलें। बी.एड./डी.एल.एड. इंटर्नशिप आवंटन हेतु मुख्य शाला दर्पण के Internship सेक्शन का उपयोग करें।',
    },
    quickAnswers: [
      {
        id: 'qa-5th-8th-result',
        sectionId: 'sec-board-results',
        matchTerms: ['5th', '8th', 'result', 'marksheet', 'roll number', '5वीं', '8वीं', 'रिजल्ट'],
        question: {
          en: 'How to check Rajasthan Class 5th and 8th Board Result?',
          hi: 'राजस्थान कक्षा 5वीं और 8वीं बोर्ड का रिजल्ट कैसे देखें?',
        },
        directAnswer: {
          en: 'Open Shala Samvad during result release, select Class (5th or 8th), choose search by Roll Number & District (or DOB), enter captcha, and download the provisional grade sheet.',
          hi: 'रिजल्ट जारी होने पर शाला संवाद पर कक्षा (5वीं/8वीं) चुनें, जिला व रोल नंबर (या जन्मतिथि) और कैप्चा दर्ज कर ग्रेड-शीट डाउनलोड करें।',
        },
      },
      {
        id: 'qa-internship',
        sectionId: 'sec-internship',
        matchTerms: ['bed', 'deled', 'bstc', 'internship', 'allotment', 'इंटर्नशिप'],
        question: {
          en: 'Where to check B.Ed. / D.El.Ed. school internship allotment?',
          hi: 'बी.एड. व डी.एल.एड. स्कूल इंटर्नशिप आवंटन कैसे देखें?',
        },
        directAnswer: {
          en: 'Select the Integrated Internship tile on ShalaDarpan homepage, click "Allotment Status", pick District, Course, Institute, and Session, then enter your name prefix.',
          hi: 'मुख्य शाला दर्पण पोर्टल पर Internship विकल्प खोलें, "Allotment Status" चुनकर जिला, कोर्स व संस्थान भरें और आवंटित स्कूल देखें।',
        },
      },
    ],
    loginSteps: [
      {
        title: { en: 'Open Official Shala Samvad Page', hi: 'आधिकारिक शाला संवाद खोलें' },
        detail: {
          en: 'Tap the 3D button above to open rajshaladarpan.rajasthan.gov.in/shalasamvad safely.',
          hi: 'ऊपर दिए बटन से सुरक्षित .gov.in शाला संवाद पृष्ठ खोलें।',
        },
      },
      {
        title: { en: 'Pick Student Service or Result Tile', hi: 'परिणाम या छात्र सेवा चुनें' },
        detail: {
          en: 'Locate 5th/8th Exam Portal, Learning Resources, or Student Feedback links on the dashboard.',
          hi: 'होम पेज पर 5वीं/8वीं परीक्षा परिणाम, ई-सामग्री या छात्र फीडबैक विकल्प चुनें।',
        },
      },
      {
        title: { en: 'Verify Roll No. & Print Marksheet', hi: 'रोल नंबर भरें व ग्रेड-शीट प्रिंट करें' },
        detail: {
          en: 'Double-check District and Class selection before downloading your official grade card PDF.',
          hi: 'सही कक्षा व जिला चुनकर प्रोविजनल ग्रेड-शीट PDF के रूप में सहेजें।',
        },
      },
    ],
    sections: [
      {
        id: 'sec-board-results',
        heading: {
          en: 'Class 5th & 8th DIET Board Grading & Result Lookup',
          hi: 'कक्षा 5वीं व 8वीं बोर्ड ग्रेडिंग और परिणाम जाँच',
        },
        paragraphs: {
          en: [
            'Unlike RBSE 10th and 12th examinations (which are hosted on rajeduboard.rajasthan.gov.in), Rajasthan primary and upper-primary board exams (Class 5th & 8th) are managed by the Registrar Departmental Examinations Bikaner and published directly on ShalaDarpan.',
            'Results appear in letter grades (A+, A, B, C, D) rather than raw percentages. Students requiring supplementary exam dates can check the same dashboard after result publication.',
          ],
          hi: [
            'जहाँ 10वीं व 12वीं बोर्ड परीक्षाएँ RBSE अजमेर द्वारा आयोजित होती हैं, वहीं राजस्थान की कक्षा 5वीं व 8वीं की परीक्षाएँ पंजीयक शिक्षा विभागीय परीक्षाएँ (बीकानेर) द्वारा संचालित होकर शाला दर्पण पर जारी की जाती हैं।',
            'इनमें अंकों के स्थान पर ग्रेड (A+, A, B, C, D) प्रदान किए जाते हैं। पूरक परीक्षा व पुनर्मूल्यांकन के निर्देश भी इसी पोर्टल पर आते हैं।',
          ],
        },
      },
      {
        id: 'sec-internship',
        heading: {
          en: 'B.Ed. / D.El.Ed. School Internship & Career Resources',
          hi: 'शिक्षक प्रशिक्षण इंटर्नशिप और करियर मार्गदर्शन',
        },
        paragraphs: {
          en: [
            'Trainee teachers enrolled in Rajasthan B.Ed., D.El.Ed., and Integrated B.A./B.Sc.-B.Ed. programs use the ShalaDarpan Internship module for school choice filling, allotment letter downloads, and joining verification by the assigned Principal.',
          ],
          hi: [
            'बी.एड., डी.एल.एड. और इंटीग्रेटेड पाठ्यक्रमों के प्रशिक्षणार्थी शाला दर्पण इंटर्नशिप पोर्टल से स्कूल चॉइस भरते हैं, आवंटन पत्र डाउनलोड करते हैं और विद्यालय में ऑनलाइन जॉइनिंग दर्ज कराते हैं।',
          ],
        },
      },
    ],
    table: {
      captionEn: 'Shala Samvad & Student Services Quick Directory',
      captionHi: 'शाला संवाद एवं विद्यार्थी सेवा संक्षिप्त निर्देशिका',
      headersEn: ['Service', 'Target User', 'Key Identifier', 'Result Format'],
      headersHi: ['सेवा', 'उपयोगकर्ता', 'मुख्य पहचान', 'परिणाम स्वरूप'],
      rows: [
        ['Class 5th Board Result', 'Students & Parents', 'Roll No. + District', 'Grade Sheet (A+ to D)'],
        ['Class 8th Board Result', 'Students & Parents', 'Roll No. + District / DOB', 'Grade Sheet (A+ to D)'],
        ['B.Ed. / D.El.Ed. Internship', 'Teacher Trainees', 'Username + Mobile OTP', 'Allotment Letter PDF'],
        ['Student Scholarship / BSP', 'Eligible Students', 'Jan Aadhaar / School Verification', 'DBT Bank Transfer'],
      ],
      sourceNoteEn: 'For 10th and 12th board exams, visit the dedicated RBSE Board Ajmer portal guide.',
    },
    troubleshooting: [
      {
        issue: { en: 'Result Shows "Record Not Found"', hi: 'रिजल्ट में रिकॉर्ड नहीं मिला दिखा रहा है' },
        fix: {
          en: 'Verify you selected the correct District of your exam center (not home district) and check your 7-digit Roll Number.',
          hi: 'अपने परीक्षा केंद्र के सही जिले और 7-अंकीय रोल नंबर की पुनः पुष्टि करें।',
        },
      },
    ],
    faqs: [
      {
        qEn: 'Where are RBSE 10th and 12th results published?',
        qHi: 'RBSE 10वीं और 12वीं के परिणाम कहाँ जारी होते हैं?',
        aEn: '10th and 12th board results are published on rajeduboard.rajasthan.gov.in / rajresults.nic.in, while 5th and 8th results are on ShalaDarpan.',
        aHi: '10वीं व 12वीं परिणाम RBSE बोर्ड अजमेर की वेबसाइट पर जारी होते हैं, जबकि 5वीं व 8वीं परिणाम शाला दर्पण पर आते हैं।',
      },
    ],
    suggestedSlugs: [
      'rbse-board-login',
      'shaladarpan-school-login',
      'shaladarpan-beneficiary-portal-login',
      'diksha-rajasthan-portal',
    ],
    pairedTools: [
      { href: '/exam-percentage-cce-grade-calculator', label: { en: 'CCE Grade & % Calculator', hi: 'CCE ग्रेड कैलकुलेटर' } },
      { href: '/local-exam-marksheet-register-maker', label: { en: 'Local Exam Marksheet Maker', hi: 'मार्कशीट रजिस्टर मेकर' } },
    ],
  },
  {
    slug: 'rajasthan-sso-login',
    iconPortalId: 'sso-sipf',
    category: 'finance',
    shortLabel: { en: 'Rajasthan SSO Login', hi: 'राजस्थान SSO लॉगिन' },
    seoTitleEn: 'Rajasthan SSO Login (sso.rajasthan.gov.in), SIPF & ID | ShalaSahayak',
    seoTitleHi: 'राजस्थान SSO लॉगिन (RajSSO), SIPF व ID रिकवरी | शाला सहायक',
    metaDescriptionEn:
      'Direct Rajasthan SSO Login (sso.rajasthan.gov.in) guide for Govt Employees & Citizens: create RajSSO ID, open SIPF/IFMS 3.0/RajKaj/RGHS, and recover forgotten SSOID.',
    metaDescriptionHi:
      'राजस्थान SSO लॉगिन (sso.rajasthan.gov.in) का सीधा लिंक — सरकारी कर्मचारी व नागरिक पंजीकरण, SIPF, IFMS 3.0, राजकाज, RGHS व भूली हुई SSOID रिकवरी।',
    headline: {
      en: 'Rajasthan SSO Login (RajSSO) — Direct Portal, SIPF, IFMS 3.0 & ID Recovery',
      hi: 'राजस्थान SSO लॉगिन (RajSSO) — सीधा लिंक, नया पंजीकरण, SIPF व पासवर्ड रिकवरी',
    },
    subheadline: {
      en: 'Single Sign-On gateway connecting Rajasthan employees and citizens to IFMS 3.0, RajKaj, RGHS, SIPF, Recruitment Portal, and e-Mitra services.',
      hi: 'IFMS 3.0, राजकाज, RGHS, SIPF और भर्ती पोर्टल सहित राजस्थान की सभी डिजिटल सेवाओं के लिए एकल लॉगिन मंच।',
    },
    officialUrl: 'https://sso.rajasthan.gov.in',
    officialHost: 'sso.rajasthan.gov.in',
    primaryCtaLabel: { en: 'Open Rajasthan SSO', hi: 'SSO पोर्टल खोलें' },
    secondaryPortalLabel: { en: 'Open IFMS 3.0', hi: 'IFMS 3.0' },
    secondaryPortalUrl: 'https://ifms.rajasthan.gov.in',
    authority: {
      en: 'Department of Information Technology & Communication (DoIT&C), Rajasthan',
      hi: 'सूचना प्रौद्योगिकी एवं संचार विभाग (DoIT&C), राजस्थान सरकार',
    },
    updatedISO: '2026-12-27',
    readMinutes: 6,
    keywords: [
      'rajasthan sso login',
      'sso rajasthan gov in',
      'rajsso registration',
      'forgot sso id password',
      'sipf portal sso login',
    ],
    directSummary: {
      en: 'Tap "Open Rajasthan SSO" above to visit sso.rajasthan.gov.in. Government employees sign in with their RJID (Employee ID) and password to open IFMS 3.0, SIPF New, RajKaj (APAR/IPR), and RGHS. Forgot your ID? Use "I Forgot My Digital Identity (SSOID)" with Jan Aadhaar, SIPF number, or mobile OTP.',
      hi: 'ऊपर दिए बटन से sso.rajasthan.gov.in खोलें। सरकारी कर्मचारी अपनी Employee ID (RJ...) और पासवर्ड से लॉगिन कर IFMS 3.0, SIPF, राजकाज (APAR/IPR) व RGHS खोल सकते हैं। ID भूलने पर जन-आधार या मोबाइल OTP से तुरंत रिकवर करें।',
    },
    quickAnswers: [
      {
        id: 'qa-sso-forgot',
        sectionId: 'sec-sso-recovery',
        matchTerms: ['forgot', 'ssoid', 'password', 'recover', 'bhul gaye', 'पासवर्ड', 'भूल'],
        question: {
          en: 'How to recover a forgotten Rajasthan SSO ID or password?',
          hi: 'भूली हुई राजस्थान SSO ID या पासवर्ड कैसे रिकवर करें?',
        },
        directAnswer: {
          en: 'Click "I Forgot My Digital Identity (SSOID)" below the login button. Choose Citizen (Jan Aadhaar / Google) or Govt Employee (SIPF Number / Employee ID) and verify via SMS OTP.',
          hi: 'लॉगिन बटन के नीचे "I Forgot My Digital Identity (SSOID)" चुनें। कर्मचारी SIPF/Employee ID और नागरिक जन-आधार/Google से OTP द्वारा ID व पासवर्ड प्राप्त कर सकते हैं।',
        },
      },
      {
        id: 'qa-sso-create',
        sectionId: 'sec-sso-register',
        matchTerms: ['register', 'new', 'create', 'citizen', 'govt', 'नया खाता'],
        question: {
          en: 'Which option should I pick when creating a new SSO ID?',
          hi: 'नई SSO ID बनाते समय कौन-सा विकल्प चुनें?',
        },
        directAnswer: {
          en: 'Citizens register using Jan Aadhaar or Google; Rajasthan State Government employees must register under the "Govt. Employee" tab using their SIPF number and password.',
          hi: 'आम नागरिक जन-आधार या Google से पंजीकरण करें; सरकारी कर्मचारी "Govt. Employee" टैब में अपनी SIPF ID द्वारा पंजीकरण करें।',
        },
      },
    ],
    loginSteps: [
      {
        title: { en: 'Open sso.rajasthan.gov.in', hi: 'sso.rajasthan.gov.in खोलें' },
        detail: {
          en: 'Always verify the .rajasthan.gov.in padlock URL before typing credentials.',
          hi: 'लॉगिन से पहले ब्राउज़र में सुरक्षित .rajasthan.gov.in URL जाँच लें।',
        },
      },
      {
        title: { en: 'Enter Digital Identity (SSOID), Password & Captcha', hi: 'SSOID, पासवर्ड व कैप्चा भरें' },
        detail: {
          en: 'Govt employees enter RJID (e.g. RJBP2018...); citizens enter their chosen username.',
          hi: 'सरकारी कर्मचारी अपनी Employee ID और नागरिक अपना चुना गया यूज़रनेम दर्ज करें।',
        },
      },
      {
        title: { en: 'Launch Linked Apps (IFMS 3.0 / SIPF / RajKaj)', hi: 'संबंधित सरकारी ऐप खोलें' },
        detail: {
          en: 'Use the top search box inside RajSSO dashboard to switch between Active Apps and Other Apps.',
          hi: 'डैशबोर्ड पर सर्च बॉक्स से IFMS 3.0, SIPF New, राजकाज या RGHS तुरंत खोलें।',
        },
      },
    ],
    sections: [
      {
        id: 'sec-sso-register',
        heading: {
          en: 'Citizen vs Govt Employee SSO Account Rules',
          hi: 'नागरिक (Citizen) बनाम सरकारी कर्मचारी SSO खाते के नियम',
        },
        paragraphs: {
          en: [
            'Do not create duplicate SSO IDs when joining Rajasthan government service. If you already had a Citizen SSO ID used for recruitment exams, merge your Citizen ID into your official Government Employee (RJID) account inside Profile Settings → Merge Account.',
            'Keeping a single active Employee SSO ID ensures uninterrupted access to SIPF GPF/SI ledgers, IFMS 3.0 salary slips, RGHS health wallet, and RajKaj APAR/IPR portals throughout your career.',
          ],
          hi: [
            'सरकारी सेवा में चयन होने के बाद अलग-अलग दो SSO ID न रखें। यदि भर्ती परीक्षा के समय नागरिक (Citizen) SSO ID बनी थी, तो उसे प्रोफाइल सेटिंग में जाकर नई सरकारी Employee ID (RJ...) के साथ मर्ज (Merge) कर लें।',
            'एक ही सक्रिय कर्मचारी SSO ID होने से SIPF, IFMS 3.0, RGHS और राजकाज (APAR/IPR) की सभी सेवाएँ बिना किसी रुकावट के जुड़ी रहती हैं।',
          ],
        },
      },
      {
        id: 'sec-sso-recovery',
        heading: {
          en: 'How to Fix SSO Login Errors & OTP Delays',
          hi: 'SSO लॉगिन एरर व OTP समस्या का समाधान',
        },
        paragraphs: {
          en: [
            'If your Employee SSO account shows "Inactive", contact your DDO or Treasury office to verify your SIPF mapping. For password lockouts after 5 wrong attempts, wait 15 minutes and use "I Forgot My Password" via registered mobile OTP or recovery email.',
          ],
          hi: [
            'यदि आपका कर्मचारी खाता Inactive दिखाए तो अपने DDO कार्यालय से SIPF मैपिंग सत्यापित कराएँ। गलत पासवर्ड से लॉक होने पर 15 मिनट प्रतीक्षा करें और मोबाइल OTP से नया पासवर्ड रीसेट करें।',
          ],
        },
      },
    ],
    table: {
      captionEn: 'Top Rajasthan Apps Accessed via RajSSO Dashboard',
      captionHi: 'राजस्थान SSO डैशबोर्ड पर उपलब्ध प्रमुख सरकारी सेवाएँ',
      headersEn: ['RajSSO App Name', 'Who Uses It', 'Primary Task', 'Backup Direct URL'],
      headersHi: ['ऐप का नाम', 'उपयोगकर्ता', 'मुख्य उपयोग', 'आधिकारिक वेबसाइट'],
      rows: [
        ['IFMS 3.0', 'Employees & DDOs', 'Salary Slip, GA-55, Tax, Bills', 'ifms.rajasthan.gov.in'],
        ['SIPF New', 'State Employees', 'GPF, SI Policy, GIS/GPA, Loan', 'sipf.rajasthan.gov.in'],
        ['RajKaj (e-Office)', 'Teachers & Officers', 'APAR, IPR Return, NOC, Files', 'rajkaj.rajasthan.gov.in'],
        ['RGHS', 'Employees & Pensioners', 'OPD/IPD Card & Hospital Search', 'rghs.rajasthan.gov.in'],
        ['Recruitment Portal', 'Job Aspirants', 'RPSC / RSSB Exam Forms & OTR', 'recruitment.rajasthan.gov.in'],
      ],
      sourceNoteEn: 'SSO Helpline: 0141-5153222 / 0141-5123717 · Email: helpdesk.sso@rajasthan.gov.in.',
    },
    troubleshooting: [
      {
        issue: { en: 'App Icon Missing on SSO Dashboard', hi: 'डैशबोर्ड पर IFMS या SIPF आइकन नहीं दिख रहा' },
        fix: {
          en: 'Click "Other Apps" (or "Other Active Apps") at the top bar instead of Active Apps, or click "Clear Recent Apps" to refresh icons.',
          hi: 'Active Apps के बजाय "Other Active Apps" टैब पर क्लिक करें और सर्च बॉक्स में ऐप का नाम खोजें।',
        },
      },
    ],
    faqs: [
      {
        qEn: 'How do I merge my old Citizen SSO ID into my Employee SSO ID?',
        qHi: 'पुरानी सिटीजन SSO ID को कर्मचारी SSO ID में कैसे मर्ज करें?',
        aEn: 'Log into your Citizen SSO ID, open Update Profile, click "Merge to Govt Employee SSO", enter your RJID & Employee Password, and confirm via OTP.',
        aHi: 'अपनी पुरानी सिटीजन SSO ID से लॉगिन कर Update Profile खोलें, "Merge" विकल्प चुनें, अपनी RJID दर्ज करें और OTP से पुष्टि करें।',
      },
    ],
    suggestedSlugs: [
      'ifms-3-login',
      'rajkaj-login',
      'rghs-login',
      'paymanager-login',
      'shaladarpan-staff-login',
    ],
    pairedTools: [
      { href: '/blog/rajasthan-govt-employee-ipr-online-2027-rajkaj-sso-guide', label: { en: 'RajKaj IPR Online 2027 Guide', hi: 'राजकाज IPR 2027 गाइड' } },
      { href: '/utility/shala-darpan-sso-photo-signature-resizer', label: { en: 'SSO Photo & Sign Resizer', hi: 'SSO फ़ोटो/हस्ताक्षर रिसाइज़र' } },
    ],
  },
  {
    slug: 'ifms-3-login',
    iconPortalId: 'ifms3',
    category: 'finance',
    shortLabel: { en: 'IFMS 3.0 Login', hi: 'IFMS 3.0 लॉगिन' },
    seoTitleEn: 'IFMS 3.0 Rajasthan Login, Salary Slip & GA-55 Guide | ShalaSahayak',
    seoTitleHi: 'IFMS 3.0 राजस्थान लॉगिन, सैलरी स्लिप व GA-55 डाउनलोड | शाला सहायक',
    metaDescriptionEn:
      'Direct IFMS 3.0 Rajasthan login (ifms.rajasthan.gov.in): download monthly salary slip PDF, check bill status, file FY 2026-27 tax declaration & view GA-55.',
    metaDescriptionHi:
      'IFMS 3.0 राजस्थान (ifms.rajasthan.gov.in) पर लॉगिन कर मासिक सैलरी स्लिप PDF डाउनलोड, वेतन बिल स्थिति, आयकर डिक्लेरेशन व GA-55 देखने की संपूर्ण विधि।',
    headline: {
      en: 'IFMS 3.0 Rajasthan Login — Salary Slip, GA-55, Bill Status & DDO Bills',
      hi: 'IFMS 3.0 राजस्थान लॉगिन — सैलरी स्लिप, GA-55, बिल स्थिति व DDO वेतन गाइड',
    },
    subheadline: {
      en: 'Complete ESS (Employee Self Service) and DDO Maker/Checker guide for Rajasthan government employees accessing payroll on IFMS 3.0.',
      hi: 'राजस्थान राज्य कर्मचारियों व DDO कार्यालयों के लिए IFMS 3.0 ESS सैलरी स्लिप, वेतन वृद्धि, DA एरियर व आयकर घोषणा की सरल गाइड।',
    },
    officialUrl: 'https://ifms.rajasthan.gov.in',
    officialHost: 'ifms.rajasthan.gov.in',
    primaryCtaLabel: { en: 'Open IFMS 3.0', hi: 'IFMS 3.0 खोलें' },
    secondaryPortalLabel: { en: 'Open via SSO', hi: 'SSO से लॉगिन' },
    secondaryPortalUrl: 'https://sso.rajasthan.gov.in',
    authority: {
      en: 'Directorate of Treasuries & Accounts, Finance Dept Rajasthan',
      hi: 'कोष एवं लेखा निदेशालय, वित्त विभाग, राजस्थान सरकार',
    },
    updatedISO: '2026-12-27',
    readMinutes: 7,
    keywords: [
      'ifms 3.0 rajasthan login',
      'ifms 3.0 salary slip download',
      'ifms 3.0 ga-55',
      'ifms 3.0 bill status',
      'ifms income tax declaration',
    ],
    directSummary: {
      en: 'Sign into sso.rajasthan.gov.in and click the IFMS 3.0 tile (or tap "Open IFMS 3.0" above). Choose Employee Self Service (ESS) → Salary Slip to download monthly payslip PDFs, check Treasury bill status, or submit your FY 2026–27 Income Tax regime declaration.',
      hi: 'SSO या ऊपर दिए गए बटन से IFMS 3.0 खोलें। Employee Self Service (ESS) → Salary Slip में जाकर मासिक वेतन पर्ची PDF डाउनलोड करें, बिल पासिंग स्थिति जाँचें और आयकर कटौती व GA-55 विवरण देखें।',
    },
    quickAnswers: [
      {
        id: 'qa-ifms-slip',
        sectionId: 'sec-ifms-slip',
        matchTerms: ['salary slip', 'payslip', 'download', 'pdf', 'वेतन पर्ची', 'सैलरी स्लिप'],
        question: {
          en: 'How to download monthly Salary Slip PDF from IFMS 3.0?',
          hi: 'IFMS 3.0 से मासिक सैलरी स्लिप PDF कैसे डाउनलोड करें?',
        },
        directAnswer: {
          en: 'Go to ESS → Pay Slip / Salary Details, select Financial Year and Month, click Search, and tap Download PDF. Verify Basic Pay, DA (60%/63%), HRA (9%/18%), RGHS, SI, and GPF deductions.',
          hi: 'ESS → Salary Details / Pay Slip खोलें, वित्तीय वर्ष व माह चुनें और PDF डाउनलोड करें। मूल वेतन, DA, HRA व RGHS/GPF कटौती की पुष्टि करें।',
        },
      },
      {
        id: 'qa-ifms-tax',
        sectionId: 'sec-ifms-tax',
        matchTerms: ['tax', 'declaration', 'ga-55', 'ga55', '80c', 'new regime', 'आयकर'],
        question: {
          en: 'How to submit Income Tax Declaration and download GA-55?',
          hi: 'आयकर घोषणा (Tax Declaration) व GA-55 कैसे निकालें?',
        },
        directAnswer: {
          en: 'Inside ESS → Income Tax, choose New or Old Regime for FY 2026–27, declare monthly TDS/80C savings if opting Old Regime, and export your GA-55 annual statement under Reports.',
          hi: 'ESS → Income Tax में New या Old Regime चुनें और वार्षिक आयकर विवरण के लिए Reports से GA-55 PDF डाउनलोड करें।',
        },
      },
    ],
    loginSteps: [
      {
        title: { en: 'Access IFMS 3.0 via RajSSO', hi: 'RajSSO से IFMS 3.0 खोलें' },
        detail: {
          en: 'Log in with your official Employee ID on sso.rajasthan.gov.in and launch the IFMS 3.0 app icon.',
          hi: 'sso.rajasthan.gov.in पर अपनी Employee ID से लॉगिन कर IFMS 3.0 ऐप पर क्लिक करें।',
        },
      },
      {
        title: { en: 'Select Workspace Role (ESS vs DDO)', hi: 'सही कार्यक्षेत्र (ESS या DDO) चुनें' },
        detail: {
          en: 'Teachers use ESS (Employee Self Service) for personal slips/profile; Principals & Clerks use Maker/Checker/Approver for bills.',
          hi: 'शिक्षक व्यक्तिगत पर्ची के लिए ESS और कार्यालय कार्मिक बिल बनाने के लिए DDO Maker/Checker/Approver चुनें।',
        },
      },
      {
        title: { en: 'Download PDF or Verify Bill Status', hi: 'PDF डाउनलोड करें व बिल स्थिति देखें' },
        detail: {
          en: 'Save your monthly Salary Slip, GA-55, or arrear sheet directly to your device and audit deductions.',
          hi: 'मासिक सैलरी स्लिप, GA-55 या एरियर विवरण PDF में डाउनलोड कर मिलान करें।',
        },
      },
    ],
    sections: [
      {
        id: 'sec-ifms-slip',
        heading: {
          en: 'Downloading Payslips, GA-55 & Checking Treasury Bill Status',
          hi: 'वेतन पर्ची, GA-55 डाउनलोड और ट्रेज़री बिल स्थिति की जाँच',
        },
        paragraphs: {
          en: [
            'IFMS 3.0 has replaced most legacy PayManager salary functions across Rajasthan government departments. Employees can view current and historical monthly salary slips, verify annual July 1st increment updates, and confirm whether treasury passed a pending DA arrear or surrender bill.',
            'Before filing Income Tax Returns (ITR), compare your downloaded IFMS 3.0 GA-55 annual earnings statement line-by-line with Form 16 and AIS/26AS on the Income Tax portal.',
          ],
          hi: [
            'राजस्थान में अब वेतन आहरण का मुख्य कार्य पुराने पे-मैनेजर के स्थान पर IFMS 3.0 से संचालित होता है। कर्मचारी अपनी मासिक वेतन पर्ची, जुलाई वार्षिक वेतन वृद्धि, DA एरियर और बिल पासिंग स्थिति यहाँ तुरंत देख सकते हैं।',
            'आयकर रिटर्न (ITR) दाखिल करने से पहले GA-55 का मिलान Form-16 और AIS/26AS से अवश्य करें।',
          ],
        },
      },
      {
        id: 'sec-ifms-tax',
        heading: {
          en: 'DDO Maker / Checker / Approver Monthly Bill Checklist',
          hi: 'DDO कार्यालय हेतु मासिक वेतन बिल जाँच सूची',
        },
        paragraphs: {
          en: [
            'DDO clerks should verify probation completion, new joinee pay fixation, March SI slab revisions, April GIS/GPA premiums, and GA-90 absentee adjustments before auto-salary bill freeze each month.',
          ],
          hi: [
            'DDO कार्यालय को प्रति माह ऑटो-सैलरी बिल फ्रीज होने से पहले परिवीक्षा पूर्ण, नवीन जॉइनिंग, मार्च SI कटौती संशोधन, अप्रैल GIS/GPA प्रीमियम और GA-90 अनुपस्थिति विवरण अवश्य सत्यापित करना चाहिए।',
          ],
        },
      },
    ],
    table: {
      captionEn: 'IFMS 3.0 ESS vs DDO Key Actions & Annual Timeline',
      captionHi: 'IFMS 3.0 प्रमुख कार्य व वार्षिक वेतन कैलेंडर',
      headersEn: ['IFMS 3.0 Task', 'Portal Section', 'When Due', 'Role'],
      headersHi: ['मुख्य कार्य', 'पोर्टल अनुभाग', 'समयसीमा', 'उपयोगकर्ता रोल'],
      rows: [
        ['Monthly Salary Slip PDF', 'ESS → Pay Slip', 'After 1st of every month', 'Employee'],
        ['GA-55 Annual Statement', 'ESS → Reports', 'April–July (ITR Filing)', 'Employee'],
        ['SI Deduction Revision', 'DDO → Employee Deduction', 'March Salary Bill', 'DDO Maker/Checker'],
        ['GIS / GPA Annual Deduction', 'DDO → Group Insurance', 'April Salary Bill', 'DDO Maker/Checker'],
        ['Annual 3% Increment', 'DDO → Increment Process', 'July 1st Every Year', 'DDO Approver'],
      ],
      sourceNoteEn: 'Compare IFMS 3.0 with legacy PayManager using our detailed side-by-side comparison matrix.',
    },
    troubleshooting: [
      {
        issue: { en: 'ESS Profile Shows Wrong Basic Pay or DA', hi: 'ESS प्रोफाइल में मूल वेतन या DA गलत दिख रहा है' },
        fix: {
          en: 'Inform your school DDO office with a copy of your latest fixation/increment order so they correct it inside the DDO Maker module before the next bill freeze.',
          hi: 'अपने नवीनतम वेतन वृद्धि/फिक्सेशन आदेश की प्रति DDO कार्यालय में देकर अगले बिल से पहले संशोधन कराएँ।',
        },
      },
    ],
    faqs: [
      {
        qEn: 'Where do I download salary slips prior to the IFMS 3.0 migration?',
        qHi: 'IFMS 3.0 से पहले के महीनों की सैलरी स्लिप कहाँ से डाउनलोड करें?',
        aEn: 'Old pre-migration slips and historical GA-55 statements remain accessible on legacy PayManager (paymanager.rajasthan.gov.in).',
        aHi: 'पुराने वर्षों के बिल व GA-55 रिकॉर्ड अभी भी पे-मैनेजर (paymanager.rajasthan.gov.in) पर उपलब्ध हैं।',
      },
    ],
    suggestedSlugs: [
      'paymanager-login',
      'rajasthan-sso-login',
      'rghs-login',
      'rajkaj-login',
    ],
    pairedTools: [
      { href: '/compare/ifms-3-vs-paymanager-rajasthan', label: { en: 'IFMS 3.0 vs PayManager', hi: 'IFMS 3.0 बनाम पे-मैनेजर' } },
      { href: '/utility/ifms-3-shala-darpan-monthly-ddo-compliance-guide', label: { en: 'IFMS 3.0 & DDO Compliance Guide', hi: 'IFMS 3.0 व DDO अनुपालन गाइड' } },
      { href: '/utility/da-arrear-calculator-60-to-63', label: { en: 'DA 60→63% Arrear Calculator', hi: 'DA एरियर कैलकुलेटर' } },
      { href: '/utility/ga-55-income-tax-calculator-old-vs-new-regime', label: { en: 'GA-55 Income Tax Calculator', hi: 'GA-55 आयकर कैलकुलेटर' } },
    ],
  },
  {
    slug: 'paymanager-login',
    iconPortalId: 'paymanager',
    category: 'finance',
    shortLabel: { en: 'PayManager Login', hi: 'पे-मैनेजर लॉगिन' },
    seoTitleEn: 'PayManager Rajasthan Login — Legacy Payslip & GA-55 | ShalaSahayak',
    seoTitleHi: 'पे-मैनेजर राजस्थान लॉगिन — पुरानी सैलरी स्लिप व GA-55 | शाला सहायक',
    metaDescriptionEn:
      'Direct PayManager Rajasthan login (paymanager.rajasthan.gov.in) for historical salary slips, pre-2024 GA-55 statements, old bill records, and treasury codes.',
    metaDescriptionHi:
      'पे-मैनेजर राजस्थान (paymanager.rajasthan.gov.in) पर लॉगिन कर पुराने वर्षों की सैलरी स्लिप, GA-55 और वेतन बिल रिकॉर्ड डाउनलोड करने की सरल गाइड।',
    headline: {
      en: 'PayManager Rajasthan Login — Legacy Salary Slips, GA-55 & Bill Records',
      hi: 'पे-मैनेजर राजस्थान लॉगिन — पुरानी सैलरी स्लिप, GA-55 व ट्रेज़री रिकॉर्ड',
    },
    subheadline: {
      en: 'Official portal link for Rajasthan government employees needing pre-IFMS 3.0 salary slips, arrear history, and older DDO voucher records.',
      hi: 'IFMS 3.0 लागू होने से पूर्व के महीनों के वेतन बिल, DA एरियर और GA-55 डाउनलोड करने के लिए आधिकारिक पे-मैनेजर पोर्टल।',
    },
    officialUrl: 'https://paymanager.rajasthan.gov.in',
    officialHost: 'paymanager.rajasthan.gov.in',
    primaryCtaLabel: { en: 'Open PayManager', hi: 'पे-मैनेजर खोलें' },
    secondaryPortalLabel: { en: 'Open IFMS 3.0', hi: 'IFMS 3.0 खोलें' },
    secondaryPortalUrl: 'https://ifms.rajasthan.gov.in',
    authority: {
      en: 'Finance Department & Treasury Directorate, Rajasthan',
      hi: 'वित्त विभाग एवं कोष निदेशालय, राजस्थान सरकार',
    },
    updatedISO: '2026-12-27',
    readMinutes: 5,
    keywords: [
      'paymanager login rajasthan',
      'paymanager salary slip',
      'paymanager ga55 download',
      'paymanager employee login',
    ],
    directSummary: {
      en: 'Tap "Open PayManager" above to visit paymanager.rajasthan.gov.in. Choose the "Employee" radio button, enter your Employee ID (RJID), password, and captcha to download older pre-IFMS 3.0 payslips and GA-55 statements. Current monthly salaries are processed on IFMS 3.0.',
      hi: 'ऊपर दिए बटन से पे-मैनेजर खोलें, "Employee" विकल्प चुनें और अपनी Employee ID व पासवर्ड दर्ज करें। वर्तमान मासिक वेतन IFMS 3.0 पर बनता है, जबकि पुराने वर्षों की सैलरी स्लिप व GA-55 पे-मैनेजर से मिलते हैं।',
    },
    quickAnswers: [
      {
        id: 'qa-pm-vs-ifms',
        sectionId: 'sec-pm-role',
        matchTerms: ['ifms', 'difference', 'which', 'current', 'antr', 'अंतर'],
        question: {
          en: 'Should I use PayManager or IFMS 3.0 for this month salary slip?',
          hi: 'इस महीने की सैलरी स्लिप के लिए पे-मैनेजर खोलें या IFMS 3.0?',
        },
        directAnswer: {
          en: 'Use IFMS 3.0 for all current 2024–2026+ monthly salary slips; use PayManager only for older historical slips, legacy bill numbers, and past GA-55 PDFs.',
          hi: 'वर्तमान मासिक सैलरी स्लिप के लिए हमेशा IFMS 3.0 का उपयोग करें। पे-मैनेजर का उपयोग केवल पुराने वर्षों की स्लिप व ऐतिहासिक बिल रिकॉर्ड हेतु करें।',
        },
        jumpHref: '/compare/ifms-3-vs-paymanager-rajasthan',
        jumpLabel: { en: 'Compare IFMS 3.0 vs PayManager →', hi: 'दोनों की तुलना देखें →' },
      },
    ],
    loginSteps: [
      {
        title: { en: 'Open paymanager.rajasthan.gov.in', hi: 'paymanager.rajasthan.gov.in खोलें' },
        detail: {
          en: 'Click "Open PayManager" above and pick the Employee or DDO login radio toggle.',
          hi: 'ऊपर दिए बटन से पोर्टल खोलें और Employee अथवा DDO विकल्प चुनें।',
        },
      },
      {
        title: { en: 'Use Employee ID & Legacy Password', hi: 'Employee ID व पासवर्ड दर्ज करें' },
        detail: {
          en: 'Default legacy password format uses bank account/DOB rules only if never changed; otherwise enter your custom password.',
          hi: 'अपनी Employee ID और सेट किया हुआ पासवर्ड व कैप्चा भरकर लॉगिन करें।',
        },
      },
      {
        title: { en: 'Open Employee Corner → Reports', hi: 'Employee Corner → Reports में जाएँ' },
        detail: {
          en: 'Select Pay Slip Monthwise or GA-55 Details to download archive PDFs for Section 89(1) / Form 10E tax relief.',
          hi: 'पुराने वर्षों की Form-10E (Section 89(1)) गणना के लिए Pay Slip या GA-55 PDF डाउनलोड करें।',
        },
      },
    ],
    sections: [
      {
        id: 'sec-pm-role',
        heading: {
          en: 'Why Teachers Still Need PayManager Records',
          hi: 'शिक्षकों को आज भी पे-मैनेजर रिकॉर्ड की आवश्यकता क्यों पड़ती है?',
        },
        paragraphs: {
          en: [
            'Even after Rajasthan transitioned monthly payroll execution to IFMS 3.0, PayManager remains indispensable for multi-year arrear calculations, Section 89(1) / Form 10E income tax relief claims, service-book verification, and pension case preparation requiring older drawn pay statements.',
          ],
          hi: [
            'भले ही वर्तमान वेतन बिल IFMS 3.0 पर स्थानांतरित हो चुके हों, परंतु पुराने एरियर की गणना, आयकर Form-10E (धारा 89(1)) राहत, सेवा पुस्तिका सत्यापन और पेंशन प्रकरणों के लिए पे-मैनेजर का ऐतिहासिक डेटा आज भी अत्यंत आवश्यक है।',
          ],
        },
      },
    ],
    table: {
      captionEn: 'PayManager vs IFMS 3.0 Quick Usage Reference',
      captionHi: 'पे-मैनेजर बनाम IFMS 3.0 त्वरित उपयोग तालिका',
      headersEn: ['Document / Task', 'Portal to Use', 'Format', 'Notes'],
      headersHi: ['दस्तावेज़ / कार्य', 'सही पोर्टल', 'फ़ॉर्मेट', 'विशेष टिप्पणी'],
      rows: [
        ['Current Monthly Pay Slip', 'IFMS 3.0 (ESS)', 'PDF', 'Active primary payroll system'],
        ['Pre-2024 Historical Pay Slips', 'PayManager', 'PDF', 'Needed for Form 10E arrears'],
        ['Historical GA-55 Statements', 'PayManager', 'PDF', 'Useful for past ITR verification'],
        ['New DDO Bills / Sanctions', 'IFMS 3.0 (DDO)', 'e-Sign PDF', 'Maker → Checker → Approver'],
      ],
      sourceNoteEn: 'If your PayManager password is forgotten, contact your DDO office to reset employee credentials.',
    },
    troubleshooting: [
      {
        issue: { en: 'PayManager Forgot Password OTP Fails', hi: 'पे-मैनेजर पासवर्ड रीसेट OTP नहीं आ रहा' },
        fix: {
          en: 'Legacy mobile numbers may be outdated; submit a quick password reset request directly to your school DDO operator.',
          hi: 'पुराना मोबाइल नंबर बदला होने पर अपने विद्यालय के DDO ऑपरेटर से पासवर्ड रीसेट करवाएँ।',
        },
      },
    ],
    faqs: [
      {
        qEn: 'Is PayManager closed completely in Rajasthan?',
        qHi: 'क्या राजस्थान में पे-मैनेजर पूरी तरह बंद हो गया है?',
        aEn: 'No. New salary processing runs on IFMS 3.0, while PayManager remains open for archive reports, historical slips, and select legacy bills.',
        aHi: 'नहीं। नए वेतन बिल IFMS 3.0 पर बनते हैं, जबकि पुराने रिकॉर्ड व स्लिप डाउनलोड करने हेतु पे-मैनेजर सक्रिय है।',
      },
    ],
    suggestedSlugs: [
      'ifms-3-login',
      'rajasthan-sso-login',
      'rghs-login',
      'rajkaj-login',
    ],
    pairedTools: [
      { href: '/compare/ifms-3-vs-paymanager-rajasthan', label: { en: 'IFMS 3.0 vs PayManager', hi: 'IFMS 3.0 बनाम पे-मैनेजर' } },
      { href: '/utility/form-10e-income-tax-relief-section-89-1', label: { en: 'Form 10E Relief Calculator', hi: 'Form 10E आयकर कैलकुलेटर' } },
    ],
  },
];
