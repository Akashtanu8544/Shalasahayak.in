import type { PortalGuidePage } from './portalPagesCore';

export const PORTAL_PAGES_MORE: PortalGuidePage[] = [
  {
    slug: 'udise-plus-login',
    iconPortalId: 'udise-plus',
    category: 'education',
    shortLabel: { en: 'UDISE+ Login (SDMS)', hi: 'UDISE+ लॉगिन (SDMS)' },
    seoTitleEn: 'UDISE+ Login (SDMS), Student Progression & APAAR ID | ShalaSahayak',
    seoTitleHi: 'यू-डाइस+ लॉगिन (SDMS), प्रोग्रेशन, PEN व APAAR ID | शाला सहायक',
    metaDescriptionEn:
      'Direct UDISE+ portal login (udiseplus.gov.in) for Student Module (SDMS), Dropbox import, PEN number lookup, APAAR ID generation, and school certification.',
    metaDescriptionHi:
      'यू-डाइस+ (udiseplus.gov.in) का सीधा लॉगिन लिंक — SDMS स्टूडेंट प्रोग्रेशन, ड्रॉपबॉक्स इम्पोर्ट, PEN नंबर, APAAR ID निर्माण व प्रोफाइल सर्टिफिकेशन गाइड।',
    headline: {
      en: 'UDISE+ Portal Login (SDMS) — Progression, PEN Number & APAAR ID Guide',
      hi: 'यू-डाइस+ पोर्टल लॉगिन (SDMS) — प्रोग्रेशन, PEN नंबर व APAAR ID संपूर्ण गाइड',
    },
    subheadline: {
      en: 'Ministry of Education unified school database guide covering Student Profile, Teacher Module, Facility Certification, and ShalaDarpan data reconciliation.',
      hi: 'शिक्षा मंत्रालय के UDISE+ पोर्टल पर छात्र प्रोग्रेशन, शिक्षक डेटा, ड्रॉपबॉक्स इम्पोर्ट और शाला दर्पण से डेटा मिलान की सरल प्रक्रिया।',
    },
    officialUrl: 'https://udiseplus.gov.in',
    officialHost: 'udiseplus.gov.in',
    primaryCtaLabel: { en: 'Open UDISE+ Portal', hi: 'UDISE+ पोर्टल खोलें' },
    secondaryPortalLabel: { en: 'SDMS Student Module', hi: 'SDMS छात्र मॉड्यूल' },
    secondaryPortalUrl: 'https://sdms.udiseplus.gov.in',
    authority: {
      en: 'Ministry of Education, Govt. of India (Rajasthan State Project Office)',
      hi: 'शिक्षा मंत्रालय, भारत सरकार (समग्र शिक्षा राजस्थान)',
    },
    updatedISO: '2026-12-27',
    readMinutes: 6,
    keywords: [
      'udise plus login',
      'sdms udiseplus',
      'student progression udise',
      'apaar id generation',
      'pen number search udise',
    ],
    directSummary: {
      en: 'Click "Open UDISE+ Portal" above, choose "Login for All Modules", select your state (Rajasthan), and log into SDMS (Student), Teacher Module, or School Profile using your 11-digit UDISE Code and password.',
      hi: 'ऊपर दिए बटन से udiseplus.gov.in खोलें, "Login for All Modules" चुनें और राजस्थान राज्य चुनकर अपने 11-अंकीय UDISE कोड व पासवर्ड से SDMS, Teacher या Profile मॉड्यूल में लॉगिन करें।',
    },
    quickAnswers: [
      {
        id: 'qa-apaar',
        sectionId: 'sec-udise-apaar',
        matchTerms: ['apaar', 'one nation one student', 'pen', 'aadhaar', 'अपार', 'पेन'],
        question: {
          en: 'How to generate APAAR ID inside UDISE+ SDMS?',
          hi: 'UDISE+ SDMS से छात्र की APAAR ID कैसे बनाएँ?',
        },
        directAnswer: {
          en: 'Ensure parent consent form is signed and student Name, DOB, Gender match Aadhaar exactly. Inside SDMS → APAAR Module, click "Generate APAAR" per verified student row.',
          hi: 'अभिभावक सहमति प्रपत्र लेने के बाद SDMS में छात्र का नाम, जन्मतिथि व लिंग आधार से मिलान करें और APAAR मॉड्यूल से "Generate APAAR" पर क्लिक करें।',
        },
      },
      {
        id: 'qa-dropbox',
        sectionId: 'sec-udise-progression',
        matchTerms: ['dropbox', 'import', 'progression', 'tc', 'ड्रॉपबॉक्स', 'इम्पोर्ट'],
        question: {
          en: 'How to import a new student from UDISE+ Dropbox?',
          hi: 'UDISE+ ड्रॉपबॉक्स से नए छात्र को कैसे इम्पोर्ट करें?',
        },
        directAnswer: {
          en: 'Open SDMS → Progression Activity → Import Module. Enter the student National Code (PEN) and Year of Birth to pull their record straight from their previous school.',
          hi: 'SDMS → Progression Activity → Import Module खोलें और छात्र का PEN नंबर व जन्म वर्ष भरकर पूर्व विद्यालय से डेटा इम्पोर्ट करें।',
        },
      },
    ],
    loginSteps: [
      {
        title: { en: 'Open udiseplus.gov.in', hi: 'udiseplus.gov.in खोलें' },
        detail: {
          en: 'Select "Login for All Modules" at the top right corner of the homepage.',
          hi: 'होम पेज के दाईं ओर "Login for All Modules" विकल्प पर क्लिक करें।',
        },
      },
      {
        title: { en: 'Choose Rajasthan & Target Module', hi: 'राजस्थान व आवश्यक मॉड्यूल चुनें' },
        detail: {
          en: 'Pick Student Module (SDMS) for progression/APAAR, Teacher Module for staff profile, or School Profile & Facilities.',
          hi: 'छात्र प्रोग्रेशन के लिए SDMS, स्टाफ के लिए Teacher और सुविधाओं हेतु School Profile चुनें।',
        },
      },
      {
        title: { en: 'Enter 11-Digit UDISE Code & Password', hi: '11-अंकीय UDISE कोड व पासवर्ड भरें' },
        detail: {
          en: 'Use your block-issued school credentials; contact CBEO MIS incharge if locked.',
          hi: 'विद्यालय का UDISE कोड व पासवर्ड दर्ज करें; लॉक होने पर CBEO MIS प्रभारी से संपर्क करें।',
        },
      },
    ],
    sections: [
      {
        id: 'sec-udise-progression',
        heading: {
          en: 'Annual Student Progression & Dropbox Cleanup',
          hi: 'वार्षिक स्टूडेंट प्रोग्रेशन व ड्रॉपबॉक्स सफाई नियम',
        },
        paragraphs: {
          en: [
            'Before adding fresh admissions in a new session, schools must finish Progression Activity for every continuing student (Promoted, Not Passed, or Left School with TC). Marking departing students accurately moves them to the national Dropbox so their next school can import them cleanly with the same PEN number.',
          ],
          hi: [
            'नए सत्र के प्रवेश जोड़ने से पहले पिछले सत्र के सभी विद्यार्थियों का प्रोग्रेशन पूर्ण करना अनिवार्य है। उत्तीर्ण या TC प्राप्त छात्रों को सही श्रेणी में लॉक करने से उनका डेटा राष्ट्रीय ड्रॉपबॉक्स में चला जाता है और अगला विद्यालय उसी PEN से उन्हें इम्पोर्ट कर सकता है।',
          ],
        },
      },
      {
        id: 'sec-udise-apaar',
        heading: {
          en: 'Reconciling ShalaDarpan with UDISE+ APAAR/PEN',
          hi: 'शाला दर्पण और UDISE+ APAAR/PEN डेटा का मिलान',
        },
        paragraphs: {
          en: [
            'Rajasthan requires exact parity between ShalaDarpan Form-9 enrollment and UDISE+ SDMS enrollment. Check DOB and spelling discrepancies early in the session to prevent APAAR generation failures and block audit queries.',
          ],
          hi: [
            'शाला दर्पण प्रपत्र-9 और UDISE+ SDMS नामांकन में शत-प्रतिशत समानता आवश्यक है। सत्र की शुरुआत में ही नाम व जन्मतिथि का अंतर सुधार लेने से APAAR ID आसानी से बन जाती है।',
          ],
        },
      },
    ],
    table: {
      captionEn: 'UDISE+ Core Modules & Annual Verification Milestones',
      captionHi: 'UDISE+ के प्रमुख मॉड्यूल एवं वार्षिक सत्यापन चरण',
      headersEn: ['Module', 'Key Data Entered', 'Who Verifies', 'Common Error'],
      headersHi: ['मॉड्यूल', 'दर्ज की जाने वाली जानकारी', 'सत्यापनकर्ता', 'सामान्य त्रुटि'],
      rows: [
        ['Profile & Facility', 'Rooms, Toilets, ICT, Drinking Water', 'Principal / HM', 'Mismatch with ShalaDarpan infra'],
        ['Teacher Module', 'Qualification, Joining, Aadhaar Status', 'Principal → CBEO', 'Missing transferred-out staff'],
        ['Student (SDMS)', 'GP / EP / FP Forms, PEN & Progression', 'Class Teacher → HM', 'Pending Dropbox clearance'],
        ['APAAR Module', 'Parent Consent + Automated Academic ID', 'HM + District MIS', 'Aadhaar name/DOB mismatch'],
      ],
      sourceNoteEn: 'National UDISE+ portal operated by MoE, Govt. of India; block support handled by CBEO MIS.',
    },
    troubleshooting: [
      {
        issue: { en: 'Student Already Enrolled in Another School', hi: 'छात्र अन्य विद्यालय में दर्ज दिखा रहा है' },
        fix: {
          en: 'Contact the previous school Headmaster or raise a Dropbox release request via your CBEO MIS coordinator with the signed TC copy.',
          hi: 'पूर्व विद्यालय से संपर्क करें अथवा TC प्रति के साथ CBEO MIS समन्वयक से ड्रॉपबॉक्स रिलीज अनुरोध कराएँ।',
        },
      },
    ],
    faqs: [
      {
        qEn: 'Is APAAR ID mandatory without parent consent?',
        qHi: 'क्या बिना अभिभावक सहमति के APAAR ID बनाई जा सकती है?',
        aEn: 'No. Written parent/guardian consent must be collected and retained at the school level prior to initiating APAAR generation.',
        aHi: 'नहीं। APAAR ID जनरेट करने से पहले अभिभावक का हस्ताक्षरित सहमति प्रपत्र विद्यालय में संधारित करना आवश्यक है।',
      },
    ],
    suggestedSlugs: [
      'shaladarpan-school-login',
      'rajasthan-school-search',
      'rajpsp-private-school-login',
      'pm-poshan-mdm-portal',
    ],
    pairedTools: [
      { href: '/udise-pen-transport-voucher', label: { en: 'UDISE+ PEN & Transport Tool', hi: 'UDISE+ PEN टूल' } },
      { href: '/blog/shaladarpan-udise-plus-apaar-pen-krutidev-unicode-workflow', label: { en: 'APAAR/PEN Sync Blog Guide', hi: 'APAAR/PEN मिलान ब्लॉग' } },
    ],
  },
  {
    slug: 'pm-poshan-mdm-portal',
    iconPortalId: 'pm-poshan',
    category: 'education',
    shortLabel: { en: 'PM POSHAN / MDM Portal', hi: 'PM POSHAN / MDM पोर्टल' },
    seoTitleEn: 'PM POSHAN (MDM) Portal Login & Daily/Monthly Entry | ShalaSahayak',
    seoTitleHi: 'PM POSHAN (MDM) पोर्टल लॉगिन — दैनिक व मासिक प्रविष्टि | शाला सहायक',
    metaDescriptionEn:
      'Direct PM POSHAN / Mid-Day Meal portal link (pmposhan.education.gov.in) with Rajasthan MDM foodgrain norms (100g/150g), cooking cost, and cook salary guide.',
    metaDescriptionHi:
      'PM POSHAN / मिड-डे मील (MDM) पोर्टल का सीधा लिंक — दैनिक व मासिक पोषाहार प्रविष्टि, खाद्यान्न मानक (100g/150g), कुकिंग कॉस्ट व कुक मानदेय गाइड।',
    headline: {
      en: 'PM POSHAN (MDM) Portal — Daily Entry, Monthly MIS & Rajasthan Norms',
      hi: 'PM POSHAN (MDM) पोर्टल — दैनिक पोषाहार, मासिक रिपोर्ट व राजस्थान मानक',
    },
    subheadline: {
      en: 'Official Mid-Day Meal MIS gateway plus Rajasthan conversion cost, foodgrain calculation, and Bal Gopal milk distribution guidelines.',
      hi: 'मध्याह्न भोजन (पोषाहार) की दैनिक प्रविष्टि, खाद्यान्न गणना, बाल गोपाल दूध व कुक-कम-हेल्पर मानदेय की व्यावहारिक मार्गदर्शिका।',
    },
    officialUrl: 'https://pmposhan.education.gov.in',
    officialHost: 'pmposhan.education.gov.in',
    primaryCtaLabel: { en: 'Open PM POSHAN Portal', hi: 'PM POSHAN खोलें' },
    secondaryPortalLabel: { en: 'Open MDM Calculator', hi: 'MDM कैलकुलेटर' },
    secondaryPortalUrl: 'https://rajshaladarpan.rajasthan.gov.in/SD4/Home/Public2/OfficeLoginNew.aspx',
    authority: {
      en: 'Mid-Day Meal Commissionerate, Rajasthan & MoE India',
      hi: 'मिड-डे मील आयुक्तालय, राजस्थान एवं शिक्षा मंत्रालय',
    },
    updatedISO: '2026-12-27',
    readMinutes: 5,
    keywords: [
      'pm poshan portal login',
      'mdm rajasthan entry',
      'mid day meal calculator rajasthan',
      'bal gopal milk yojana',
      'mdm cook salary 2026',
    ],
    directSummary: {
      en: 'Rajasthan schools submit daily MDM meal counts through ShalaDarpan (MDM tab) or authorized MIS feeds that sync with pmposhan.education.gov.in. Primary students (Classes 1–5) are allotted 100g foodgrain/day and Upper Primary (Classes 6–8) 150g/day.',
      hi: 'राजस्थान में दैनिक MDM प्रविष्टि शाला दर्पण के MDM मॉड्यूल एवं PM POSHAN MIS के माध्यम से होती है। कक्षा 1–5 के लिए 100 ग्राम तथा कक्षा 6–8 के लिए 150 ग्राम खाद्यान्न प्रति छात्र प्रति दिन निर्धारित है।',
    },
    quickAnswers: [
      {
        id: 'qa-mdm-grams',
        sectionId: 'sec-mdm-norms',
        matchTerms: ['gram', 'grain', 'wheat', 'rice', '100', '150', 'खाद्यान्न', 'मात्रा'],
        question: {
          en: 'What is the daily MDM foodgrain norm per student?',
          hi: 'MDM में प्रति छात्र दैनिक गेहूँ/चावल का मानक क्या है?',
        },
        directAnswer: {
          en: 'Primary (Classes 1–5): 100g foodgrain, 20g pulses, 50g vegetables, 5g oil. Upper Primary (Classes 6–8): 150g foodgrain, 30g pulses, 75g vegetables, 7.5g oil.',
          hi: 'प्राथमिक (1–5): 100g खाद्यान्न, 20g दाल, 50g सब्ज़ी, 5g तेल। उच्च प्राथमिक (6–8): 150g खाद्यान्न, 30g दाल, 75g सब्ज़ी, 7.5g तेल।',
        },
        jumpHref: '/mdm-pm-poshan-calculator',
        jumpLabel: { en: 'Open Live MDM Calculator →', hi: 'MDM कैलकुलेटर खोलें →' },
      },
    ],
    loginSteps: [
      {
        title: { en: 'Verify Daily Student Meal Count', hi: 'दैनिक लाभार्थी छात्र संख्या सत्यापित करें' },
        detail: {
          en: 'Count actual attending students receiving hot cooked meal before locking the daily attendance register.',
          hi: 'रजिस्टर में भोजन करने वाले वास्तविक छात्रों की संख्या कक्षावार दर्ज करें।',
        },
      },
      {
        title: { en: 'Enter Daily / Monthly Data on ShalaDarpan & MIS', hi: 'शाला दर्पण व MIS पर प्रविष्टि करें' },
        detail: {
          en: 'Submit daily counts, stock received, and opening/closing balance to keep block UC reports clean.',
          hi: 'दैनिक संख्या, प्राप्त खाद्यान्न व शेष स्टॉक को समय पर लॉक करें।',
        },
      },
      {
        title: { en: 'Prepare Monthly UC & Cook Honorarium Bill', hi: 'मासिक UC व कुक मानदेय बिल तैयार करें' },
        detail: {
          en: 'Reconcile cash conversion cost with bank passbook entries before forwarding to PEEO/CBEO.',
          hi: 'मासिक उपयोगिता प्रमाण पत्र (UC) का बैंक पासबुक से मिलान कर CBEO को प्रेषित करें।',
        },
      },
    ],
    sections: [
      {
        id: 'sec-mdm-norms',
        heading: {
          en: 'Standard Foodgrain, Conversion Cost & Milk Norms',
          hi: 'मानक खाद्यान्न, कुकिंग कॉस्ट व बाल गोपाल दूध नियम',
        },
        paragraphs: {
          en: [
            'Accurate stock accounting avoids audit recoveries during CBEO and departmental inspections. Keep the daily tasting register signed by one teacher and SMC parent representative, and update the wheat/rice opening balance on the 1st working day of every month.',
          ],
          hi: [
            'सही स्टॉक रखरखाव से निरीक्षण व ऑडिट आपत्तियों से बचाव होता है। प्रतिदिन भोजन चखने का रजिस्टर (Tasting Register) हस्ताक्षरित रखें और माह के प्रथम कार्यदिवस पर प्रारंभिक शेष अपडेट करें।',
          ],
        },
      },
    ],
    table: {
      captionEn: 'PM POSHAN (MDM) Daily Nutritional & Stock Norm Table',
      captionHi: 'PM POSHAN (MDM) दैनिक पोषण व खाद्यान्न मानक तालिका',
      headersEn: ['Ingredient', 'Primary (Class 1–5)', 'Upper Primary (Class 6–8)', 'Register Tracked'],
      headersHi: ['सामग्री', 'प्राथमिक (1–5)', 'उच्च प्राथमिक (6–8)', 'रजिस्टर'],
      rows: [
        ['Foodgrain (Wheat / Rice)', '100 g / student', '150 g / student', 'Stock Issue Register'],
        ['Pulses (Dal)', '20 g / student', '30 g / student', 'Conversion Cash Book'],
        ['Vegetables', '50 g / student', '75 g / student', 'Daily Voucher File'],
        ['Oil & Fat', '5 g / student', '7.5 g / student', 'Daily Voucher File'],
        ['Milk Powder (Bal Gopal)', 'As per latest govt norm', 'As per latest govt norm', 'Milk Distribution Log'],
      ],
      sourceNoteEn: 'Cross-check revised conversion cost circulars issued by the Rajasthan MDM Commissionerate.',
    },
    troubleshooting: [
      {
        issue: { en: 'Opening Balance Mismatch in Monthly MIS', hi: 'मासिक MIS में प्रारंभिक शेष मेल नहीं खा रहा' },
        fix: {
          en: 'Verify previous month closing balance after adjusting any extra grain received during mid-month supply.',
          hi: 'पिछले माह के अंतिम शेष और बीच में प्राप्त खाद्यान्न की रसीद का योग मिलान करें।',
        },
      },
    ],
    faqs: [
      {
        qEn: 'Where should Rajasthan schools enter daily MDM figures?',
        qHi: 'राजस्थान के स्कूल दैनिक MDM डेटा कहाँ दर्ज करें?',
        aEn: 'Schools record daily attendance and MDM figures inside ShalaDarpan (School Login) and submit monthly reconciled UCs to their PEEO/CBEO.',
        aHi: 'विद्यालय शाला दर्पण स्कूल लॉगिन के MDM अनुभाग में दैनिक प्रविष्टि करते हैं और मासिक UC पीईईओ/सीबीईओ को भेजते हैं।',
      },
    ],
    suggestedSlugs: [
      'shaladarpan-school-login',
      'udise-plus-login',
      'gyan-sankalp-portal',
      'shaladarpan-beneficiary-portal-login',
    ],
    pairedTools: [
      { href: '/mdm-pm-poshan-calculator', label: { en: 'PM POSHAN Calculator', hi: 'MDM कैलकुलेटर' } },
      { href: '/mdm-cook-salary-shaladarpan-staff-hub', label: { en: 'MDM Cook Salary Hub', hi: 'कुक मानदेय हब' } },
    ],
  },
  {
    slug: 'rajpsp-private-school-login',
    iconPortalId: 'rajpsp',
    category: 'education',
    shortLabel: { en: 'RajPSP Private Portal', hi: 'RajPSP प्राइवेट पोर्टल' },
    seoTitleEn: 'RajPSP Private School Portal Login & RTE 25% Guide | ShalaSahayak',
    seoTitleHi: 'RajPSP प्राइवेट स्कूल पोर्टल लॉगिन व RTE 25% प्रवेश | शाला सहायक',
    metaDescriptionEn:
      'Direct Rajasthan Private School Portal (rajpsp.rajasthan.gov.in) login link for RTE 25% free admissions, lottery status, recognition, and reimbursement bills.',
    metaDescriptionHi:
      'राजस्थान प्राइवेट स्कूल पोर्टल (rajpsp.rajasthan.gov.in) का सीधा लॉगिन लिंक — RTE 25% निःशुल्क प्रवेश, लॉटरी परिणाम, मान्यता व फीस पुनर्भरण गाइड।',
    headline: {
      en: 'RajPSP Private School Portal Login — RTE 25% Admission & Reimbursement',
      hi: 'RajPSP प्राइवेट स्कूल पोर्टल लॉगिन — RTE 25% प्रवेश, लॉटरी व पुनर्भरण गाइड',
    },
    subheadline: {
      en: 'Official portal for recognized private schools and parents applying under Right to Education (RTE) 25% free seats across Rajasthan.',
      hi: 'राजस्थान में निजी विद्यालयों के पंजीकरण, RTE 25% निःशुल्क प्रवेश आवेदन, लॉटरी व फीस पुनर्भरण हेतु आधिकारिक पोर्टल।',
    },
    officialUrl: 'https://rajpsp.rajasthan.gov.in',
    officialHost: 'rajpsp.rajasthan.gov.in',
    primaryCtaLabel: { en: 'Open RajPSP Portal', hi: 'RajPSP पोर्टल खोलें' },
    authority: {
      en: 'Department of Elementary Education, Govt. of Rajasthan',
      hi: 'प्रारंभिक शिक्षा विभाग, राजस्थान सरकार',
    },
    updatedISO: '2026-12-27',
    readMinutes: 5,
    keywords: [
      'rajpsp login',
      'rajasthan private school portal',
      'rte 25 admission rajasthan',
      'rte lottery result rajasthan',
    ],
    directSummary: {
      en: 'Open rajpsp.rajasthan.gov.in above for Private School Login (recognition, RTE student attendance, fee reimbursement) and Parent Services (RTE 25% admission forms, priority sequence, and lottery allotment status).',
      hi: 'ऊपर दिए बटन से rajpsp.rajasthan.gov.in खोलें। निजी विद्यालय लॉगिन से मान्यता, RTE छात्र उपस्थिति व पुनर्भरण बिल और अभिभावक RTE 25% प्रवेश फॉर्म व लॉटरी परिणाम देख सकते हैं।',
    },
    quickAnswers: [
      {
        id: 'qa-rte-age',
        sectionId: 'sec-rajpsp-rte',
        matchTerms: ['rte', 'age', 'limit', 'lottery', 'admission', 'आयु', 'प्रवेश'],
        question: {
          en: 'How to check eligibility & age limit for Rajasthan RTE 25% admission?',
          hi: 'राजस्थान RTE 25% प्रवेश की आयु सीमा व पात्रता कैसे जाँचें?',
        },
        directAnswer: {
          en: 'Use our instant RTE Age Calculator to verify Pre-Primary (PP3+/PP4+/PP5+) and Class 1 age cutoffs per the active academic session notification.',
          hi: 'सत्र 2026–27 की नवीनतम विज्ञप्ति के अनुसार प्री-प्राइमरी व कक्षा 1 आयु सीमा की पुष्टि हेतु हमारे RTE आयु कैलकुलेटर का उपयोग करें।',
        },
        jumpHref: '/rte-admission-age-calculator',
        jumpLabel: { en: 'Open RTE Age Calculator →', hi: 'RTE आयु कैलकुलेटर खोलें →' },
      },
    ],
    loginSteps: [
      {
        title: { en: 'Open rajpsp.rajasthan.gov.in', hi: 'rajpsp.rajasthan.gov.in खोलें' },
        detail: {
          en: 'Use the 3D button above to visit the official Rajasthan Private School Portal.',
          hi: 'ऊपर दिए बटन से आधिकारिक निजी विद्यालय पोर्टल खोलें।',
        },
      },
      {
        title: { en: 'Select School Login or Student Online Application', hi: 'स्कूल लॉगिन या छात्र आवेदन चुनें' },
        detail: {
          en: 'Schools click School Login with PSP code & password; parents select "छात्र ऑनलाइन आवेदन" under RTE.',
          hi: 'स्कूल संचालक PSP कोड से लॉगिन करें और अभिभावक RTE छात्र ऑनलाइन आवेदन खोलें।',
        },
      },
      {
        title: { en: 'Upload Required Proofs & Track Verification', hi: 'दस्तावेज़ अपलोड करें व सत्यापन स्थिति देखें' },
        detail: {
          en: 'Submit valid income, caste/BPL, age, and ward residence documents within the announced portal dates.',
          hi: 'निर्धारित अवधि में आय, जाति/BPL, आयु व निवास प्रमाण पत्र अपलोड कर सत्यापन स्थिति जाँचें।',
        },
      },
    ],
    sections: [
      {
        id: 'sec-rajpsp-rte',
        heading: {
          en: 'RTE 25% Admissions & School Fee Reimbursement Rules',
          hi: 'RTE 25% निःशुल्क प्रवेश व विद्यालय पुनर्भरण प्रक्रिया',
        },
        paragraphs: {
          en: [
            'Private recognized schools reserve 25% of entry-level seats under RTE Rajasthan for eligible disadvantaged and weaker-section children. Schools must keep their annual fee structure, teacher roster, and UDISE/PSP profile updated on RajPSP to claim timely government fee reimbursement bills.',
          ],
          hi: [
            'मान्यता प्राप्त निजी विद्यालयों को प्रारंभिक कक्षा की 25% सीटें RTE के अंतर्गत आरक्षित रखनी होती हैं। समय पर फीस पुनर्भरण के लिए विद्यालय को अपना वार्षिक शुल्क विवरण, शिक्षक प्रोफाइल व उपस्थिति नियमित अपडेट रखनी चाहिए।',
          ],
        },
      },
    ],
    table: {
      captionEn: 'RajPSP Private School Portal — Key Workflows',
      captionHi: 'RajPSP पोर्टल के प्रमुख कार्य व आवश्यक दस्तावेज़',
      headersEn: ['Workflow', 'User Role', 'Key Documents / Input', 'Status Outcome'],
      headersHi: ['प्रक्रिया', 'उपयोगकर्ता', 'मुख्य दस्तावेज़ / जानकारी', 'परिणाम'],
      rows: [
        ['RTE 25% Admission Form', 'Parents', 'Age proof, Income/BPL, Address', 'Online Priority & Lottery'],
        ['Reporting & School Choice', 'Selected Parents', 'Allotment Slip + Originals', 'Confirmed RTE Admission'],
        ['School Recognition', 'Private Schools', 'Building, Fire & Land Records', 'Approved PSP Code'],
        ['Fee Reimbursement Claim', 'Private Schools', 'Attendance + CBEO Verification', 'Treasury DBT Credit'],
      ],
      sourceNoteEn: 'Official RTE 25% calendar and age cutoffs are published annually on rajpsp.rajasthan.gov.in.',
    },
    troubleshooting: [
      {
        issue: { en: 'School Not Appearing in Parent Locality List', hi: 'अभिभावक सूची में पसंदीदा स्कूल नहीं दिख रहा' },
        fix: {
          en: 'Verify you entered the exact Gram Panchayat or Municipal Ward matching the child residence document.',
          hi: 'बच्चे के निवास प्रमाण पत्र के अनुसार सही ग्राम पंचायत या नगरपालिका वार्ड चुनकर पुनः खोजें।',
        },
      },
    ],
    faqs: [
      {
        qEn: 'Is RajPSP the same as ShalaDarpan?',
        qHi: 'क्या RajPSP और शाला दर्पण एक ही पोर्टल हैं?',
        aEn: 'ShalaDarpan is primarily for Rajasthan government schools, whereas RajPSP (Private School Portal) manages recognized private schools and RTE 25% admissions.',
        aHi: 'शाला दर्पण सरकारी विद्यालयों के लिए है, जबकि RajPSP राजस्थान के निजी विद्यालयों और RTE 25% प्रवेश के लिए समर्पित है।',
      },
    ],
    suggestedSlugs: [
      'rajasthan-school-search',
      'udise-plus-login',
      'rbse-board-login',
      'shaladarpan-school-login',
    ],
    pairedTools: [
      { href: '/rte-admission-age-calculator', label: { en: 'RTE 25% Age Calculator', hi: 'RTE आयु कैलकुलेटर' } },
      { href: '/blog/rajasthan-rte-admission-2026-27-age-limit-documents-guide', label: { en: 'RTE Admission 2026-27 Guide', hi: 'RTE 2026-27 विस्तृत गाइड' } },
    ],
  },
  {
    slug: 'rbse-board-login',
    iconPortalId: 'rbse',
    category: 'education',
    shortLabel: { en: 'RBSE Board Ajmer', hi: 'RBSE बोर्ड अजमेर' },
    seoTitleEn: 'RBSE Board Ajmer School Login, Exam Forms & Results | ShalaSahayak',
    seoTitleHi: 'RBSE बोर्ड अजमेर स्कूल लॉगिन, परीक्षा फॉर्म व रिजल्ट | शाला सहायक',
    metaDescriptionEn:
      'Direct RBSE Ajmer portal link (rajeduboard.rajasthan.gov.in) for 10th/12th Board Exam school login, admit cards, practical marks, and official results.',
    metaDescriptionHi:
      'माध्यमिक शिक्षा बोर्ड राजस्थान (RBSE अजमेर) का सीधा लिंक — कक्षा 10वीं/12वीं परीक्षा फॉर्म, स्कूल लॉगिन, प्रवेश पत्र, प्रायोगिक अंक व रिजल्ट।',
    headline: {
      en: 'RBSE Board Ajmer Login — 10th/12th Forms, Admit Cards & Official Results',
      hi: 'RBSE बोर्ड अजमेर लॉगिन — 10वीं/12वीं परीक्षा फॉर्म, प्रवेश पत्र व रिजल्ट',
    },
    subheadline: {
      en: 'Official rajeduboard.rajasthan.gov.in gateway for schools submitting board exam applications, sessional marks, and exam center seating plans.',
      hi: 'राजस्थान माध्यमिक शिक्षा बोर्ड अजमेर द्वारा संचालित 10वीं व 12वीं परीक्षाओं के फॉर्म, सत्रांक, प्रायोगिक अंक व टाइम-टेबल हेतु आधिकारिक पोर्टल।',
    },
    officialUrl: 'https://rajeduboard.rajasthan.gov.in',
    officialHost: 'rajeduboard.rajasthan.gov.in',
    primaryCtaLabel: { en: 'Open RBSE Portal', hi: 'RBSE पोर्टल खोलें' },
    authority: {
      en: 'Board of Secondary Education, Rajasthan (Ajmer)',
      hi: 'माध्यमिक शिक्षा बोर्ड, राजस्थान (अजमेर)',
    },
    updatedISO: '2026-12-27',
    readMinutes: 5,
    keywords: [
      'rbse board login',
      'rajeduboard rajasthan gov in',
      'rbse 10th 12th school login',
      'rbse exam form admit card',
    ],
    directSummary: {
      en: 'Click "Open RBSE Portal" above to reach rajeduboard.rajasthan.gov.in. Affiliated schools select "Board Main Exam" using their RBSE School Code and Password to lock student forms, download admit cards, and upload sessional/practical marks.',
      hi: 'ऊपर दिए बटन से rajeduboard.rajasthan.gov.in खोलें। विद्यालय अपने RBSE स्कूल कोड व पासवर्ड से 10वीं/12वीं के परीक्षा फॉर्म, प्रवेश पत्र व सत्रांक अपलोड कर सकते हैं।',
    },
    quickAnswers: [
      {
        id: 'qa-rbse-seating',
        sectionId: 'sec-rbse-exams',
        matchTerms: ['seating', 'room', 'plan', 'duty', 'बैठक व्यवस्था', 'ड्यूटी'],
        question: {
          en: 'How to quickly generate RBSE Board exam room seating plans?',
          hi: 'RBSE बोर्ड परीक्षा के लिए बैठक व्यवस्था (Seating Plan) कैसे बनाएँ?',
        },
        directAnswer: {
          en: 'Use ShalaSahayak free Zig-Zag Board Seating Maker to auto-place roll numbers across rooms and export ready-to-print door slips and summary sheets.',
          hi: 'हमारे निःशुल्क बोर्ड बैठक व्यवस्था टूल से रोल नंबरों को कक्षवार जिग-जैग क्रम में जमाकर सीधे A4 प्रिंट निकालें।',
        },
        jumpHref: '/board-exam-seating-arrangement',
        jumpLabel: { en: 'Open Board Seating Maker →', hi: 'बोर्ड बैठक व्यवस्था टूल →' },
      },
    ],
    loginSteps: [
      {
        title: { en: 'Open rajeduboard.rajasthan.gov.in', hi: 'rajeduboard.rajasthan.gov.in खोलें' },
        detail: {
          en: 'Tap the 3D button above and verify the Ajmer Board homepage loads cleanly.',
          hi: 'ऊपर दिए बटन से आधिकारिक RBSE अजमेर पोर्टल खोलें।',
        },
      },
      {
        title: { en: 'Select "Board Main Exam" / Center Portal', hi: 'Board Main Exam विकल्प चुनें' },
        detail: {
          en: 'Enter your 7-digit RBSE Affiliation Code and school password (different from ShalaDarpan ID).',
          hi: 'अपना RBSE बोर्ड कोड व पासवर्ड दर्ज करें (यह शाला दर्पण पासवर्ड से अलग होता है)।',
        },
      },
      {
        title: { en: 'Verify Checklist, Fee Challan & Lock', hi: 'चेकलिस्ट, चालान व फॉर्म लॉक करें' },
        detail: {
          en: 'Re-check student name, mother/father name, subjects, and photo before generating the final e-challan.',
          hi: 'छात्र विवरण, विषय व फ़ोटो की पुष्टि के बाद ही अंतिम शुल्क चालान लॉक करें।',
        },
      },
    ],
    sections: [
      {
        id: 'sec-rbse-exams',
        heading: {
          en: 'RBSE Center Administration, Seating & Practical Compliance',
          hi: 'बोर्ड परीक्षा केंद्र संचालन व प्रायोगिक अंक प्रविष्टि',
        },
        paragraphs: {
          en: [
            'During annual board examinations, center superintendents should reconcile the nominal roll downloaded from RBSE with room capacities well before exam day, keeping invigilator duty rosters fair and confidential until morning briefing.',
          ],
          hi: [
            'वार्षिक परीक्षा से पूर्व RBSE नॉमिनल रोल का कक्ष क्षमता से मिलान कर लें। वीक्षक ड्यूटी रोस्टर एवं कक्षवार उपस्थिति पत्रक तैयार रखकर परीक्षा संचालन को सुचारु बनाएँ।',
          ],
        },
      },
    ],
    table: {
      captionEn: 'RBSE Board Ajmer — Annual School Activity Schedule',
      captionHi: 'RBSE अजमेर — विद्यालय स्तरीय प्रमुख वार्षिक गतिविधियाँ',
      headersEn: ['Board Task', 'Portal Link / Section', 'Who Executes', 'Key Requirement'],
      headersHi: ['बोर्ड कार्य', 'पोर्टल अनुभाग', 'जिम्मेदार', 'प्रमुख आवश्यकता'],
      rows: [
        ['10th / 12th Exam Forms', 'Board Main Exam Login', 'School Admin', 'RBSE Code + Fee Challan'],
        ['Practical Marks Upload', 'Practical Exam Portal', 'External Examiner + HM', 'Roll No. Wise Lock'],
        ['Sessional Marks (20%)', 'Sessional Entry Tab', 'Subject Teacher + HM', 'Verify Attendance & Tests'],
        ['Admit Cards & Nominal Roll', 'School Center Login', 'Principal / Superintendent', 'Student Photo & Sign Check'],
        ['10th / 12th Results', 'Examination Results Link', 'Students / Schools', 'Roll Number'],
      ],
      sourceNoteEn: 'For Class 5th & 8th board results, visit the Shala Samvad Student Portal guide.',
    },
    troubleshooting: [
      {
        issue: { en: 'RBSE Portal Busy on Last Form Date', hi: 'अंतिम तिथि पर RBSE पोर्टल धीमा चलना' },
        fix: {
          en: 'Complete student checklists early morning (before 9 AM) or evening (after 7 PM) and lock fee challans at least 48 hours prior to deadline.',
          hi: 'अंतिम तिथि से 48 घंटे पहले सुबह या शाम को चालान जनरेट कर सुरक्षित कर लें।',
        },
      },
    ],
    faqs: [
      {
        qEn: 'Is ShalaDarpan login ID valid on RBSE Ajmer?',
        qHi: 'क्या शाला दर्पण की ID से RBSE पोर्टल पर लॉगिन होता है?',
        aEn: 'No. RBSE issues a separate affiliation/center code and password for affiliated secondary and senior secondary schools.',
        aHi: 'नहीं। RBSE अजमेर प्रत्येक संबद्ध विद्यालय को अलग बोर्ड कोड व पासवर्ड जारी करता है।',
      },
    ],
    suggestedSlugs: [
      'shaladarpan-student-portal-login',
      'shaladarpan-school-login',
      'rajpsp-private-school-login',
      'udise-plus-login',
    ],
    pairedTools: [
      { href: '/board-exam-seating-arrangement', label: { en: 'Board Seating Plan Maker', hi: 'बोर्ड बैठक व्यवस्था टूल' } },
      { href: '/exam-duty-roster-maker', label: { en: 'Exam Duty Roster Maker', hi: 'परीक्षा ड्यूटी रोस्टर' } },
    ],
  },
  {
    slug: 'rghs-login',
    iconPortalId: 'rghs',
    category: 'finance',
    shortLabel: { en: 'RGHS Health Portal', hi: 'RGHS स्वास्थ्य पोर्टल' },
    seoTitleEn: 'RGHS Login, e-Card Download, OPD/IPD Limit & Hospitals | ShalaSahayak',
    seoTitleHi: 'RGHS लॉगिन, ई-कार्ड डाउनलोड, OPD/IPD लिमिट व अस्पताल | शाला सहायक',
    metaDescriptionEn:
      'Direct RGHS Rajasthan portal login (rghs.rajasthan.gov.in): download RGHS health card via SSO, check ₹20,000 OPD wallet, and search empanelled hospitals.',
    metaDescriptionHi:
      'RGHS राजस्थान स्वास्थ्य योजना (rghs.rajasthan.gov.in) लॉगिन — ई-कार्ड डाउनलोड, OPD/IPD वॉलेट लिमिट, अनुबंधित अस्पताल सूची व कटौती स्लैब।',
    headline: {
      en: 'RGHS Portal Login — Health Card, OPD/IPD Limit & Empanelled Hospitals',
      hi: 'RGHS स्वास्थ्य पोर्टल लॉगिन — ई-कार्ड, OPD/IPD लिमिट व अनुबंधित अस्पताल',
    },
    subheadline: {
      en: 'Cashless healthcare access guide for Rajasthan government employees, pensioners, and their dependent family members via RajSSO.',
      hi: 'राजस्थान के कर्मचारियों व पेंशनरों के लिए कैशलेस चिकित्सा कार्ड, दवाई वॉलेट, TID जनरेशन और अनुबंधित अस्पतालों की पूरी जानकारी।',
    },
    officialUrl: 'https://rghs.rajasthan.gov.in',
    officialHost: 'rghs.rajasthan.gov.in',
    primaryCtaLabel: { en: 'Open RGHS Portal', hi: 'RGHS पोर्टल खोलें' },
    secondaryPortalLabel: { en: 'Login via SSO', hi: 'SSO से लॉगिन' },
    secondaryPortalUrl: 'https://sso.rajasthan.gov.in',
    authority: {
      en: 'Finance Department & RGHS Cell, Govt. of Rajasthan',
      hi: 'वित्त विभाग एवं RGHS प्रकोष्ठ, राजस्थान सरकार',
    },
    updatedISO: '2026-12-27',
    readMinutes: 5,
    keywords: [
      'rghs login rajasthan',
      'rghs card download',
      'rghs opd limit 20000',
      'rghs empanelled hospital list',
    ],
    directSummary: {
      en: 'Log into sso.rajasthan.gov.in and open the RGHS app (or click "Open RGHS Portal" above for public hospital lists). Download your RGHS e-Card, track remaining ₹20,000 annual OPD wallet balance, generate pharmacy TIDs, and verify Jan Aadhaar family member eligibility.',
      hi: 'SSO से RGHS ऐप खोलकर अपना ई-कार्ड डाउनलोड करें, ₹20,000 वार्षिक OPD लिमिट देखें और कैशलेस दवाइयों के लिए TID जनरेट करें। अस्पताल सूची बिना लॉगिन rghs.rajasthan.gov.in पर उपलब्ध है।',
    },
    quickAnswers: [
      {
        id: 'qa-rghs-slab',
        sectionId: 'sec-rghs-slabs',
        matchTerms: ['slab', 'deduction', 'cut', 'limit', 'opd', 'ipd', 'कटौती', 'स्लैब', 'लिमिट'],
        question: {
          en: 'What are the monthly RGHS subscription slabs and OPD/IPD limits?',
          hi: 'RGHS की मासिक कटौती स्लैब और OPD/IPD लिमिट कितनी है?',
        },
        directAnswer: {
          en: 'Monthly contribution ranges from ₹265 to ₹875 by Basic Pay slab; annual cashless OPD is ₹20,000 (special extension possible) and cashless IPD is ₹5 Lakh + ₹5 Lakh critical illness.',
          hi: 'मूल वेतन के अनुसार मासिक कटौती ₹265 से ₹875 तक होती है। वार्षिक OPD ₹20,000 तथा IPD कवर ₹5 लाख (+₹5 लाख गंभीर बीमारी) है।',
        },
        jumpHref: '/guide/rghs-slab-opd-ipd-limit-form-probation-rules-rajasthan',
        jumpLabel: { en: 'View Full RGHS Slab Rules →', hi: 'RGHS स्लैब नियम देखें →' },
      },
    ],
    loginSteps: [
      {
        title: { en: 'Sign In via RajSSO', hi: 'RajSSO से लॉगिन करें' },
        detail: {
          en: 'Enter your Employee SSO ID on sso.rajasthan.gov.in and click the RGHS red-cross tile.',
          hi: 'sso.rajasthan.gov.in पर लॉगिन कर RGHS ऐप आइकन पर क्लिक करें।',
        },
      },
      {
        title: { en: 'Download e-Card & Check Wallet', hi: 'ई-कार्ड डाउनलोड करें व वॉलेट देखें' },
        detail: {
          en: 'Tap "Download RGHS e-Card" to verify active dependent parents/children linked from Jan Aadhaar.',
          hi: 'ई-कार्ड में जन-आधार से जुड़े पात्र परिजनों और शेष OPD/IPD राशि की जाँच करें।',
        },
      },
      {
        title: { en: 'Search Empanelled Hospital or Pharmacy', hi: 'अनुबंधित अस्पताल व दवा केंद्र खोजें' },
        detail: {
          en: 'Filter by District and Specialty on rghs.rajasthan.gov.in before visiting for cashless treatment.',
          hi: 'उपचार से पूर्व जिला व विशेषज्ञता के आधार पर अनुबंधित अस्पताल की पुष्टि कर लें।',
        },
      },
    ],
    sections: [
      {
        id: 'sec-rghs-slabs',
        heading: {
          en: 'Jan Aadhaar Mapping & Avoiding Claim Blocks',
          hi: 'जन-आधार मैपिंग और कैशलेस इलाज हेतु सावधानियाँ',
        },
        paragraphs: {
          en: [
            'Keep dependent family member income certificates and marriage/birth updates current inside Jan Aadhaar so your RGHS e-Card never declines during hospital admission. Verify that your monthly RGHS subscription deduction matches your current Basic Pay slab on IFMS 3.0.',
          ],
          hi: [
            'अस्पताल में कैशलेस भर्ती के दौरान किसी असुविधा से बचने हेतु जन-आधार में परिजनों की जानकारी व आय घोषणा अद्यतन रखें। IFMS 3.0 वेतन पर्ची पर अपनी सही RGHS कटौती स्लैब अवश्य जाँचते रहें।',
          ],
        },
      },
    ],
    table: {
      captionEn: 'RGHS Monthly Contribution & Benefit Summary (2026–27)',
      captionHi: 'RGHS मासिक कटौती एवं लाभ संक्षिप्त तालिका',
      headersEn: ['Basic Pay Band', 'Monthly Deduction', 'OPD Wallet / Yr', 'IPD Floater'],
      headersHi: ['मूल वेतन सीमा', 'मासिक कटौती', 'OPD लिमिट / वर्ष', 'IPD कवर'],
      rows: [
        ['Up to ₹18,000', '₹265 / month', '₹20,000', '₹5L + ₹5L Critical'],
        ['₹18,001 – ₹33,500', '₹440 / month', '₹20,000', '₹5L + ₹5L Critical'],
        ['₹33,501 – ₹54,000', '₹658 / month', '₹20,000', '₹5L + ₹5L Critical'],
        ['₹54,001 – ₹78,000', '₹658 / month', '₹20,000', '₹5L + ₹5L Critical'],
        ['Above ₹78,000', '₹875 / month', '₹20,000', '₹5L + ₹5L Critical'],
      ],
      sourceNoteEn: 'Verify active empanelled hospitals and TID pharmacy rules directly on rghs.rajasthan.gov.in.',
    },
    troubleshooting: [
      {
        issue: { en: 'Dependent Member Missing on RGHS Card', hi: 'RGHS कार्ड में परिजन का नाम नहीं दिख रहा' },
        fix: {
          en: 'Update relation/income fields in Jan Aadhaar first, wait for sync, and refresh via Edit Beneficiary inside RGHS.',
          hi: 'पहले जन-आधार में सदस्य विवरण व आय अपडेट करें और फिर RGHS में Edit Beneficiary से सिंक करें।',
        },
      },
    ],
    faqs: [
      {
        qEn: 'Can probation trainees access RGHS benefits?',
        qHi: 'क्या परिवीक्षाधीन (Probation) कर्मचारी RGHS का लाभ ले सकते हैं?',
        aEn: 'Yes. Probation employees contribute as per notified pay level slabs and receive active RGHS e-Cards upon Jan Aadhaar registration.',
        aHi: 'हाँ। निर्धारित कटौती व जन-आधार पंजीकरण के उपरांत परिवीक्षाधीन कार्मिकों को RGHS लाभ मिलता है।',
      },
    ],
    suggestedSlugs: [
      'rajasthan-sso-login',
      'ifms-3-login',
      'paymanager-login',
      'rajkaj-login',
    ],
    pairedTools: [
      { href: '/guide/rghs-slab-opd-ipd-limit-form-probation-rules-rajasthan', label: { en: 'RGHS Slab & Form Guide', hi: 'RGHS स्लैब व लिमिट फॉर्म' } },
      { href: '/utility/rghs-opd-ipd-limits-empanelled-hospitals-guide', label: { en: 'RGHS Hospital & Limit Guide', hi: 'अस्पताल व लिमिट गाइड' } },
    ],
  },
  {
    slug: 'rajkaj-login',
    iconPortalId: 'rajkaj',
    category: 'finance',
    shortLabel: { en: 'RajKaj (APAR & IPR)', hi: 'राजकाज (APAR व IPR)' },
    seoTitleEn: 'RajKaj Login via SSO — APAR, IPR 2027 & e-Office Guide | ShalaSahayak',
    seoTitleHi: 'राजकाज लॉगिन (RajKaj) — APAR, IPR 2027 व ई-ऑफिस गाइड | शाला सहायक',
    metaDescriptionEn:
      'Direct RajKaj Rajasthan portal link (rajkaj.rajasthan.gov.in): file online IPR property return (Jan 1–31), submit APAR, apply for NOC, and track e-Files.',
    metaDescriptionHi:
      'राजकाज पोर्टल (rajkaj.rajasthan.gov.in) पर SSO से लॉगिन कर वार्षिक IPR संपत्ति विवरण, APAR, NOC आवेदन व ई-फाइल ट्रैक करने की संपूर्ण गाइड।',
    headline: {
      en: 'RajKaj Portal Login — Annual IPR, APAR & e-File Guide via SSO',
      hi: 'राजकाज पोर्टल लॉगिन — ऑनलाइन IPR संपत्ति विवरण, APAR व ई-फाइल गाइड',
    },
    subheadline: {
      en: 'Integrated Rajasthan e-Office workspace for filing Immovable Property Return (IPR), tracking employee APARs, and processing official sanctions.',
      hi: 'अचल संपत्ति विवरण (IPR), वार्षिक कार्य मूल्यांकन (APAR), NOC व सरकारी ई-फ़ाइलों के ऑनलाइन निस्तारण हेतु आधिकारिक राजकाज मंच।',
    },
    officialUrl: 'https://rajkaj.rajasthan.gov.in',
    officialHost: 'rajkaj.rajasthan.gov.in',
    primaryCtaLabel: { en: 'Open RajKaj Portal', hi: 'राजकाज पोर्टल खोलें' },
    secondaryPortalLabel: { en: 'Login via SSO', hi: 'SSO से लॉगिन' },
    secondaryPortalUrl: 'https://sso.rajasthan.gov.in',
    authority: {
      en: 'Department of Personnel (DoP) & DoIT&C, Rajasthan',
      hi: 'कार्मिक विभाग एवं सूचना प्रौद्योगिकी विभाग, राजस्थान सरकार',
    },
    updatedISO: '2026-12-27',
    readMinutes: 5,
    keywords: [
      'rajkaj login',
      'ipr online rajasthan 2027',
      'rajkaj ipr nil return',
      'rajkaj apar eoffice',
    ],
    directSummary: {
      en: 'Sign into sso.rajasthan.gov.in and launch the RajKaj app (RajKaj Ref / RajKaj IPR). Employees must submit their annual Immovable Property Return (IPR) — including NIL return if no property is owned — between 1 January and 31 January every year with Aadhaar e-Sign.',
      hi: 'sso.rajasthan.gov.in में लॉगिन कर राजकाज ऐप खोलें। प्रत्येक राज्य कर्मचारी को प्रति वर्ष 1 से 31 जनवरी तक अचल संपत्ति विवरण (IPR) — संपत्ति न होने पर भी NIL रिटर्न — आधार ई-साइन सहित सबमिट करना अनिवार्य है।',
    },
    quickAnswers: [
      {
        id: 'qa-ipr-nil',
        sectionId: 'sec-rajkaj-ipr',
        matchTerms: ['ipr', 'nil', 'property', 'last date', 'january', 'संपत्ति', 'आखिरी तारीख'],
        question: {
          en: 'How to file NIL IPR on RajKaj between Jan 1 and Jan 31?',
          hi: 'राजकाज पर 1 से 31 जनवरी तक NIL IPR कैसे भरें?',
        },
        directAnswer: {
          en: 'Open RajKaj → IPR → "Please check to fill IPR with no property return", verify profile & basic pay, and click Submit with Aadhaar OTP e-Sign.',
          hi: 'राजकाज → IPR खोलें, "No Property Return" चेकबॉक्स पर टिक करें, मूल वेतन जाँचें और आधार OTP से ई-साइन कर सबमिट करें।',
        },
        jumpHref: '/blog/rajasthan-govt-employee-ipr-online-2027-rajkaj-sso-guide',
        jumpLabel: { en: 'Full IPR 2027 Guide →', hi: 'विस्तृत IPR 2027 गाइड →' },
      },
    ],
    loginSteps: [
      {
        title: { en: 'Log Into RajSSO First', hi: 'पहले RajSSO में लॉगिन करें' },
        detail: {
          en: 'RajKaj uses SSO authentication; use your Government Employee RJID.',
          hi: 'राजकाज SSO से जुड़ा है, अतः अपनी सरकारी Employee ID से लॉगिन करें।',
        },
      },
      {
        title: { en: 'Open RajKaj / RajKaj IPR Tile', hi: 'RajKaj या RajKaj IPR आइकन खोलें' },
        detail: {
          en: 'Verify current posting, department, and Pay Level inside Update Profile before filing.',
          hi: 'आवेदन से पहले अपनी वर्तमान पोस्टिंग, विभाग व पे-लेवल की पुष्टि कर लें।',
        },
      },
      {
        title: { en: 'Submit & Verify with Aadhaar e-Sign', hi: 'आधार ई-साइन से सबमिट व सत्यापित करें' },
        detail: {
          en: 'Save the signed acknowledgment PDF with timestamp for your personal service file.',
          hi: 'सबमिट होने के बाद हस्ताक्षरित रसीद PDF डाउनलोड कर सुरक्षित रखें।',
        },
      },
    ],
    sections: [
      {
        id: 'sec-rajkaj-ipr',
        heading: {
          en: 'Why Timely IPR & APAR Filing Matters',
          hi: 'समय पर IPR व APAR दाखिल करना क्यों अनिवार्य है?',
        },
        paragraphs: {
          en: [
            'Failure to submit the annual Immovable Property Return by 31 January can result in withholding of the July 1st annual increment and vigilance clearance delays during DPC promotions or foreign/study leave NOC requests.',
          ],
          hi: [
            '31 जनवरी तक वार्षिक IPR सबमिट न करने पर 1 जुलाई की वार्षिक वेतन वृद्धि रुक सकती है और पदोन्नति (DPC) अथवा NOC के दौरान विजिलेंस क्लीयरेंस में बाधा आ सकती है।',
          ],
        },
      },
    ],
    table: {
      captionEn: 'RajKaj Portal — Essential Annual Employee Filings',
      captionHi: 'राजकाज पोर्टल — कर्मचारियों के आवश्यक वार्षिक कार्य',
      headersEn: ['RajKaj Module', 'Window / Timing', 'Signature Mode', 'Impact if Missed'],
      headersHi: ['राजकाज मॉड्यूल', 'निर्धारित समय', 'सत्यापन', 'चूकने पर प्रभाव'],
      rows: [
        ['Annual IPR Return', '1 Jan – 31 Jan every year', 'Aadhaar OTP e-Sign', 'Increment / DPC Hold'],
        ['APAR (Education Dept)', 'Per annual DSE calendar', 'e-Sign / SSO Submit', 'Promotion Eligibility Delay'],
        ['Higher Study / Exam NOC', 'Before applying to exam', 'DDO → Directorate', 'Service Record Objection'],
        ['e-File Tracking', 'Year-round', 'Digital Signature', 'File Processing Audit Trail'],
      ],
      sourceNoteEn: 'Most school teachers file APAR on ShalaDarpan Staff Window while gazetted officers & IPR use RajKaj.',
    },
    troubleshooting: [
      {
        issue: { en: 'Aadhaar e-Sign OTP Not Reaching Phone', hi: 'आधार ई-साइन का OTP नहीं आ रहा' },
        fix: {
          en: 'Check Aadhaar-linked mobile number, try Firefox/Chrome incognito, or re-attempt after clearing cookies.',
          hi: 'जाँचें कि आधार में वही मोबाइल नंबर जुड़ा है और इनकॉग्निटो टैब में पुनः प्रयास करें।',
        },
      },
    ],
    faqs: [
      {
        qEn: 'Is IPR required if I own zero land or property?',
        qHi: 'यदि मेरे नाम कोई संपत्ति नहीं है, तो भी क्या IPR भरना जरूरी है?',
        aEn: 'Yes. Employees with no immovable property must file a "NIL" property return online before 31 January.',
        aHi: 'हाँ। कोई संपत्ति न होने पर भी 31 जनवरी से पहले ऑनलाइन NIL IPR रिटर्न भरना अनिवार्य है।',
      },
    ],
    suggestedSlugs: [
      'rajasthan-sso-login',
      'ifms-3-login',
      'shaladarpan-staff-login',
      'rghs-login',
    ],
    pairedTools: [
      { href: '/blog/rajasthan-govt-employee-ipr-online-2027-rajkaj-sso-guide', label: { en: 'RajKaj IPR 2027 Guide', hi: 'राजकाज IPR 2027 गाइड' } },
      { href: '/blog/rajasthan-teacher-apar-online-rajkaj-channel-list-2026', label: { en: 'Teacher APAR Channel List', hi: 'APAR चैनल लिस्ट गाइड' } },
    ],
  },
  {
    slug: 'gyan-sankalp-portal',
    iconPortalId: 'gyan-sankalp',
    category: 'education',
    shortLabel: { en: 'Gyan Sankalp Portal', hi: 'ज्ञान संकल्प पोर्टल' },
    seoTitleEn: 'Gyan Sankalp Portal Login — Bhamashah School Donation | ShalaSahayak',
    seoTitleHi: 'ज्ञान संकल्प पोर्टल लॉगिन — भामाशाह विद्यालय दान व CSR | शाला सहायक',
    metaDescriptionEn:
      'Direct Gyan Sankalp Portal Rajasthan link (gyansankalp.rajasthan.gov.in) for Bhamashah donations, 80G tax-exempt receipts, CSR projects, and school funding.',
    metaDescriptionHi:
      'ज्ञान संकल्प पोर्टल राजस्थान (gyansankalp.rajasthan.gov.in) का सीधा लिंक — भामाशाह दान, CSR सहयोग, विद्यालय प्रोजेक्ट्स व 80G आयकर छूट रसीद।',
    headline: {
      en: 'Gyan Sankalp Portal Rajasthan — Bhamashah Donation & CSR Guide',
      hi: 'ज्ञान संकल्प पोर्टल राजस्थान — भामाशाह विद्यालय सहयोग, CSR व 80G रसीद',
    },
    subheadline: {
      en: 'Official School Education crowdfunding platform connecting donors, alumni, and CSR partners directly with Rajasthan government schools.',
      hi: 'भामाशाहों, पूर्व विद्यार्थियों और कंपनियों को राजकीय विद्यालयों के विकास से जोड़ने वाला आधिकारिक राजस्थान दान मंच।',
    },
    officialUrl: 'https://gyansankalp.rajasthan.gov.in/Home/HomePage.aspx',
    officialHost: 'gyansankalp.rajasthan.gov.in',
    primaryCtaLabel: { en: 'Open Gyan Sankalp', hi: 'ज्ञान संकल्प खोलें' },
    authority: {
      en: 'Rajasthan Council of School Education (RCScE)',
      hi: 'राजस्थान स्कूल शिक्षा परिषद (RCScE)',
    },
    updatedISO: '2026-12-27',
    readMinutes: 4,
    keywords: [
      'gyan sankalp portal',
      'bhamashah school donation rajasthan',
      'gyan sankalp 80g receipt',
      'mukhyamantri vidyadaan kosh',
    ],
    directSummary: {
      en: 'Tap "Open Gyan Sankalp" above to donate to any Rajasthan government school, propose infrastructure projects (smart boards, drinking water, rooms) via School Login, and download instant 80G Income Tax exemption receipts.',
      hi: 'ऊपर दिए बटन से ज्ञान संकल्प पोर्टल खोलकर किसी भी सरकारी विद्यालय को ऑनलाइन सहयोग करें, विद्यालय विकास प्रोजेक्ट बनाएं और आयकर की धारा 80G रसीद तुरंत प्राप्त करें।',
    },
    quickAnswers: [
      {
        id: 'qa-gs-80g',
        sectionId: 'sec-gs-donate',
        matchTerms: ['80g', 'tax', 'receipt', 'donate', 'bhamashah', 'दान', 'रसीद'],
        question: {
          en: 'Does donating on Gyan Sankalp provide 80G tax exemption?',
          hi: 'क्या ज्ञान संकल्प पर किए गए दान पर आयकर की धारा 80G की छूट मिलती है?',
        },
        directAnswer: {
          en: 'Yes. Donations processed online to the Chief Minister Vidyadaan Kosh or school projects generate verifiable receipts eligible under Section 80G as per portal terms.',
          hi: 'हाँ। पोर्टल के माध्यम से ऑनलाइन किए गए दान की रसीद नियमानुसार आयकर की धारा 80G में छूट हेतु मान्य होती है।',
        },
      },
    ],
    loginSteps: [
      {
        title: { en: 'Open Gyan Sankalp Homepage', hi: 'ज्ञान संकल्प मुख्य पृष्ठ खोलें' },
        detail: {
          en: 'Use the 3D button above to visit gyansankalp.rajasthan.gov.in directly.',
          hi: 'ऊपर दिए बटन से आधिकारिक ज्ञान संकल्प पोर्टल खोलें।',
        },
      },
      {
        title: { en: 'Choose Donor or School Login', hi: 'दाता (Donor) या स्कूल लॉगिन चुनें' },
        detail: {
          en: 'Donors browse schools by District/Block; Principals upload infrastructure requirements via ShalaDarpan-linked profile.',
          hi: 'भामाशाह जिला/ब्लॉक से स्कूल खोजें और संस्था प्रधान विकास कार्यों की मांग ऑनलाइन अपलोड करें।',
        },
      },
      {
        title: { en: 'Complete Online Payment & Save 80G Receipt', hi: 'ऑनलाइन भुगतान कर 80G रसीद सहेजें' },
        detail: {
          en: 'Keep the transaction ID and downloadable tax receipt for annual ITR filings and school donor boards.',
          hi: 'भुगतान के उपरांत डाउनलोड रसीद को ITR व विद्यालय भामाशाह पट्टिका हेतु सुरक्षित रखें।',
        },
      },
    ],
    sections: [
      {
        id: 'sec-gs-donate',
        heading: {
          en: 'Transparent School Adoption & Infrastructure Funding',
          hi: 'विद्यालय गोद लेने व पारदर्शी विकास सहयोग की विधि',
        },
        paragraphs: {
          en: [
            'Gyan Sankalp empowers communities and alumni to directly support digital classrooms, RO water coolers, boundary walls, libraries, and furniture without informal cash collection. Every contribution is tracked publicly by school and project status.',
          ],
          hi: [
            'ज्ञान संकल्प के माध्यम से स्मार्ट क्लास, RO वाटर कूलर, पुस्तकालय व फर्नीचर जैसे कार्यों हेतु पारदर्शी ऑनलाइन सहयोग किया जा सकता है। प्रत्येक दान की स्थिति पोर्टल पर सार्वजनिक रूप से ट्रैक होती है।',
          ],
        },
      },
    ],
    table: {
      captionEn: 'Gyan Sankalp Portal — Contribution Options',
      captionHi: 'ज्ञान संकल्प पोर्टल — सहयोग विकल्प तालिका',
      headersEn: ['Option', 'Ideal For', 'Tax Benefit', 'Receipt Type'],
      headersHi: ['विकल्प', 'उपयोगी', 'आयकर लाभ', 'रसीद'],
      rows: [
        ['Donate to School', 'Alumni & Local Citizens', 'Section 80G', 'Instant Digital Receipt'],
        ['CM Vidyadaan Kosh', 'General Public Donors', 'Section 80G', 'Instant Digital Receipt'],
        ['CSR Projects', 'Companies & Trusts', 'CSR Compliance', 'MOU & Utilization Cert'],
      ],
      sourceNoteEn: 'Verify active 80G details and bank gateway status directly on gyansankalp.rajasthan.gov.in.',
    },
    troubleshooting: [
      {
        issue: { en: 'Payment Debited but Receipt Pending', hi: 'राशि कट गई लेकिन रसीद नहीं आई' },
        fix: {
          en: 'Wait 24–48 hours for bank reconciliation and check "Verify Payment Status" inside Donor Login with your Transaction ID.',
          hi: '24–48 घंटे प्रतीक्षा करें और ट्रांजेक्शन ID से Donor लॉगिन में भुगतान स्थिति पुनः जाँचें।',
        },
      },
    ],
    faqs: [
      {
        qEn: 'Can teachers donate or list school needs on Gyan Sankalp?',
        qHi: 'क्या शिक्षक या संस्था प्रधान स्कूल की आवश्यकताएँ पोर्टल पर डाल सकते हैं?',
        aEn: 'Yes. Principals/HM can register infrastructure proposals through School Login so donors can fund specific classroom or equipment needs.',
        aHi: 'हाँ। संस्था प्रधान स्कूल लॉगिन से कक्ष, फर्नीचर या डिजिटल उपकरणों की आवश्यकता सूचीबद्ध कर सकते हैं।',
      },
    ],
    suggestedSlugs: [
      'shaladarpan-school-login',
      'rajasthan-school-search',
      'pm-poshan-mdm-portal',
      'diksha-rajasthan-portal',
    ],
    pairedTools: [
      { href: '/samagra-shiksha-uc-register-maker', label: { en: 'Samagra Shiksha UC Maker', hi: 'समग्र शिक्षा UC मेकर' } },
      { href: '/school-invitation-card-maker', label: { en: 'School Invitation Card Maker', hi: 'विद्यालय निमंत्रण पत्र' } },
    ],
  },
  {
    slug: 'diksha-rajasthan-portal',
    iconPortalId: 'diksha',
    category: 'education',
    shortLabel: { en: 'DIKSHA / NISHTHA', hi: 'दीक्षा / निष्ठा पोर्टल' },
    seoTitleEn: 'DIKSHA Rajasthan Portal Login — Teacher Training & Certificates | ShalaSahayak',
    seoTitleHi: 'दीक्षा राजस्थान पोर्टल लॉगिन — NISHTHA प्रशिक्षण व सर्टिफिकेट | शाला सहायक',
    metaDescriptionEn:
      'Direct DIKSHA Rajasthan portal link (diksha.gov.in/rj) for teacher NISHTHA online courses, SSO state system login, QR textbooks, and certificate downloads.',
    metaDescriptionHi:
      'दीक्षा राजस्थान पोर्टल (diksha.gov.in/rj) का सीधा लिंक — निष्ठा (NISHTHA) शिक्षक ऑनलाइन प्रशिक्षण, स्टेट सिस्टम लॉगिन व डिजिटल प्रमाण पत्र डाउनलोड।',
    headline: {
      en: 'DIKSHA Rajasthan Portal Login — NISHTHA Courses & Certificate Download',
      hi: 'दीक्षा राजस्थान पोर्टल लॉगिन — निष्ठा ऑनलाइन प्रशिक्षण व प्रमाण पत्र डाउनलोड',
    },
    subheadline: {
      en: 'Official digital learning platform for Rajasthan teachers and students offering CPD trainings, e-textbooks, and verifiable digital certificates.',
      hi: 'राजस्थान के शिक्षकों के ऑनलाइन प्रशिक्षण, ई-पाठ्यपुस्तकों और सत्यापित डिजिटल सर्टिफिकेट के लिए आधिकारिक दीक्षा पोर्टल।',
    },
    officialUrl: 'https://diksha.gov.in/rj/',
    officialHost: 'diksha.gov.in',
    primaryCtaLabel: { en: 'Open DIKSHA Rajasthan', hi: 'दीक्षा राजस्थान खोलें' },
    authority: {
      en: 'RSCERT Udaipur & Ministry of Education, Govt. of India',
      hi: 'RSCERT उदयपुर एवं शिक्षा मंत्रालय, भारत सरकार',
    },
    updatedISO: '2026-12-27',
    readMinutes: 4,
    keywords: [
      'diksha rajasthan login',
      'nishtha training certificate download',
      'diksha login with state system',
      'rscert online teacher course',
    ],
    directSummary: {
      en: 'Tap "Open DIKSHA Rajasthan" above, click "Login with State System", choose Rajasthan, and sign in with your ShalaDarpan Staff ID & password so completed NISHTHA/FLN training certificates stay permanently linked to your teacher profile.',
      hi: 'ऊपर दिए बटन से diksha.gov.in/rj खोलें, "Login with State System" चुनें और राजस्थान का चयन कर अपनी शाला दर्पण स्टाफ ID से लॉगिन करें ताकि प्रशिक्षण प्रमाण पत्र आपकी प्रोफाइल से सुरक्षित जुड़ सकें।',
    },
    quickAnswers: [
      {
        id: 'qa-diksha-cert',
        sectionId: 'sec-diksha-login',
        matchTerms: ['certificate', 'download', 'state system', 'nishtha', 'प्रमाण पत्र', 'सर्टिफिकेट'],
        question: {
          en: 'How to download a completed DIKSHA training certificate?',
          hi: 'पूर्ण हुए दीक्षा / निष्ठा प्रशिक्षण का प्रमाण पत्र कैसे डाउनलोड करें?',
        },
        directAnswer: {
          en: 'Open Profile tab inside DIKSHA after completing 100% of the course and quiz, wait 24–72 hours for generation, then click the Download icon under "My Learnings / Passbook".',
          hi: 'कोर्स 100% पूर्ण करने के बाद 24–72 घंटे में Profile → My Learnings / Passbook से डिजिटल प्रमाण पत्र PDF डाउनलोड करें।',
        },
      },
    ],
    loginSteps: [
      {
        title: { en: 'Open diksha.gov.in/rj', hi: 'diksha.gov.in/rj खोलें' },
        detail: {
          en: 'Click the 3D button above to open the Rajasthan state workspace directly.',
          hi: 'ऊपर दिए बटन से सीधे राजस्थान दीक्षा पृष्ठ खोलें।',
        },
      },
      {
        title: { en: 'Select "Login with State System"', hi: '"Login with State System" चुनें' },
        detail: {
          en: 'Always avoid plain Google login for departmental courses — State System syncs directly with ShalaDarpan Staff ID.',
          hi: 'विभागीय प्रशिक्षणों के लिए सामान्य ईमेल के बजाय State System (शाला दर्पण स्टाफ ID) से ही लॉगिन करें।',
        },
      },
      {
        title: { en: 'Complete Modules & Save Certificate PDF', hi: 'मॉड्यूल पूर्ण करें व सर्टिफिकेट सहेजें' },
        detail: {
          en: 'Score the required passing threshold in the final assessment quiz to trigger your verifiable QR certificate.',
          hi: 'अंतिम प्रश्नोत्तरी उत्तीर्ण कर QR-सत्यापित प्रमाण पत्र डाउनलोड करें।',
        },
      },
    ],
    sections: [
      {
        id: 'sec-diksha-login',
        heading: {
          en: 'Linking DIKSHA Courses with ShalaDarpan Teacher Records',
          hi: 'दीक्षा प्रशिक्षण को शाला दर्पण रिकॉर्ड से कैसे जोड़ें?',
        },
        paragraphs: {
          en: [
            'Logging in via "Login with State System" links your DIKSHA profile straight to your NIC-SD Staff ID. Ensure your full name spelling matches ShalaDarpan Form-10 before starting any mandated RSCERT Udaipur course so printed certificates require no corrections later.',
          ],
          hi: [
            'State System से लॉगिन करने पर आपके पूर्ण प्रशिक्षण सीधे आपकी NIC-SD स्टाफ ID से जुड़ जाते हैं। कोर्स शुरू करने से पहले नाम की स्पेलिंग प्रपत्र-10 से मिलान अवश्य कर लें।',
          ],
        },
      },
    ],
    table: {
      captionEn: 'DIKSHA Rajasthan — Login Options & Best Use',
      captionHi: 'दीक्षा राजस्थान — लॉगिन प्रकार एवं उपयोगिता',
      headersEn: ['Login Option', 'Recommended For', 'Syncs to ShalaDarpan?', 'Certificate Validity'],
      headersHi: ['लॉगिन प्रकार', 'उपयुक्त', 'शाला दर्पण सिंक?', 'सर्टिफिकेट'],
      rows: [
        ['Login with State System', 'Govt School Teachers', 'Yes (via Staff ID)', 'Official RSCERT / CPD Record'],
        ['Google / Email', 'Students & Parents', 'No', 'Self-learning only'],
      ],
      sourceNoteEn: 'Keep the latest DIKSHA app updated if completing quizzes on Android phones.',
    },
    troubleshooting: [
      {
        issue: { en: 'Course Shows 100% but Certificate Not Generated', hi: 'कोर्स 100% पूर्ण है फिर भी सर्टिफिकेट नहीं आया' },
        fix: {
          en: 'Check if you attempted the final quiz within valid batch dates and wait up to 7 business days; refresh Profile passbook.',
          hi: 'सुनिश्चित करें कि अंतिम क्विज़ निर्धारित तिथि में दिया गया था और 7 कार्यदिवस तक Profile रिफ्रेश करके देखें।',
        },
      },
    ],
    faqs: [
      {
        qEn: 'Which ID is used for DIKSHA State System login in Rajasthan?',
        qHi: 'राजस्थान में दीक्षा State System लॉगिन में कौन-सी ID लगती है?',
        aEn: 'Your ShalaDarpan Staff Window NIC-SD ID and password are used to authenticate Rajasthan State System login.',
        aHi: 'राजस्थान State System लॉगिन के लिए आपकी शाला दर्पण स्टाफ विंडो की NIC-SD ID और पासवर्ड का उपयोग होता है।',
      },
    ],
    suggestedSlugs: [
      'shaladarpan-staff-login',
      'shaladarpan-student-portal-login',
      'shaladarpan-school-login',
      'gyan-sankalp-portal',
    ],
    pairedTools: [
      { href: '/lesson-plan-maker', label: { en: 'Daily Lesson Plan Maker', hi: 'दैनिक पाठ योजना मेकर' } },
      { href: '/shivira-annual-holidays-pdf', label: { en: 'Shivira Calendar 2026-27', hi: 'शिविरा पंचांग 2026-27' } },
    ],
  },
];
