import type { Language } from '../types/portal';

export interface UiDictionary {
  brandName: string;
  searchPlaceholder: string;
  searchAriaLabel: string;
  searchEmptyTitle: string;
  searchEmptyHint: string;
  searchResultsHeading: string;
  searchClear: string;
  langSwitchLabel: string;
  langSwitchAria: string;
  themeToDarkAria: string;
  themeToLightAria: string;
  skipToContent: string;

  // Hero Banner
  heroTitle: string;
  heroSubtitle: string;
  heroPrimaryAction: string;

  // Main Sections
  desksAndToolsHeading: string;
  quickPortalsHeading: string;
  externalPortalLabel: string;
  builtinToolLabel: string;
  openExternalAria: string;
  openToolAction: string;
  openDeskAction: string;

  // Circulars & Guides
  circularsHeading: string;
  guidesHeading: string;
  readCircularAction: string;
  readGuideAction: string;
  minReadUnit: string;
  allFilterLabel: string;

  // Subdomain View
  backToMainHub: string;
  relevantCircularsHeading: string;
  relevantGuidesHeading: string;
  noSubdomainItems: string;

  // Ad Slot
  adSlotLabel: string;
  adSlotSubtext: string;

  // Calculators
  calculatorDrawerTitle: string;
  copySummary: string;
  copiedSummary: string;
  resetInputs: string;
  closeLabel: string;
  ruleNoteLabel: string;

  // Reader Drawer
  circularReaderKicker: string;
  guideReaderKicker: string;
  keyHighlightsHeading: string;
  stepByStepHeading: string;
  checklistHeading: string;
  launchPairedTool: string;
  visitOfficialPortal: string;
  updatedLabel: string;

  // Footer
  disclaimerTitle: string;
  disclaimerBody: string;
  footerSubdomainsHeading: string;
  footerLegalHeading: string;
  aboutLink: string;
  privacyLink: string;
  termsLink: string;
  contactLink: string;
  disclaimerLink: string;
  copyrightLine: string;

  // Search Categories
  catSubdomains: string;
  catPortalsAndTools: string;
  catCirculars: string;
  catGuides: string;
}

export const UI_COPY: Record<Language, UiDictionary> = {
  en: {
    brandName: 'ShalaSahayak',
    searchPlaceholder: 'Search desks, portals, tools, or circulars…',
    searchAriaLabel: 'Search ShalaSahayak portals, tools, circulars, and guides',
    searchEmptyTitle: 'No matching resources found',
    searchEmptyHint: 'Try ShalaDarpan, IFMS, MDM, PayManager, Shivira, or retirement.',
    searchResultsHeading: 'Instant results',
    searchClear: 'Clear',
    langSwitchLabel: 'हिंदी',
    langSwitchAria: 'Switch interface language to Hindi',
    themeToDarkAria: 'Switch to dark mode',
    themeToLightAria: 'Switch to light mode',
    skipToContent: 'Skip to main content',

    heroTitle: 'ShalaSahayak — Rajasthan School Utility Hub',
    heroSubtitle: 'Click any icon below to open a subdomain desk, official portal, or school calculator',
    heroPrimaryAction: 'Calculators',

    desksAndToolsHeading: 'Desks & School Tools',
    quickPortalsHeading: 'Official Portals',
    externalPortalLabel: 'Official Portal',
    builtinToolLabel: 'Tool',
    openExternalAria: 'Opens official portal in a new tab',
    openToolAction: 'Open',
    openDeskAction: 'Open',

    circularsHeading: 'Latest Circulars',
    guidesHeading: 'Step-by-Step Guides',
    readCircularAction: 'Read',
    readGuideAction: 'Guide',
    minReadUnit: 'min',
    allFilterLabel: 'All',

    backToMainHub: 'Main Hub',
    relevantCircularsHeading: 'Related Circulars',
    relevantGuidesHeading: 'Related Guides',
    noSubdomainItems: 'More updates for this desk will appear here soon.',

    adSlotLabel: 'Advertisement',
    adSlotSubtext: 'CLS-safe fixed slot',

    calculatorDrawerTitle: 'School Calculators',
    copySummary: 'Copy summary',
    copiedSummary: 'Copied',
    resetInputs: 'Reset',
    closeLabel: 'Close',
    ruleNoteLabel: 'Basis',

    circularReaderKicker: 'Department Circular',
    guideReaderKicker: 'Step-by-Step Guide',
    keyHighlightsHeading: 'Key Action Points',
    stepByStepHeading: 'Step-by-Step Procedure',
    checklistHeading: 'Before You Submit (Checklist)',
    launchPairedTool: 'Open paired calculator',
    visitOfficialPortal: 'Visit official portal',
    updatedLabel: 'Updated',

    disclaimerTitle: 'Independent Utility Platform',
    disclaimerBody:
      'ShalaSahayak (shalasahayak.in) is an independent educational utility platform and not an official Rajasthan Government website. Always verify final orders on official portals.',
    footerSubdomainsHeading: 'Subdomain Desks',
    footerLegalHeading: 'Trust & Legal',
    aboutLink: 'About Us',
    privacyLink: 'Privacy Policy',
    termsLink: 'Terms',
    contactLink: 'Contact',
    disclaimerLink: 'Disclaimer',
    copyrightLine: '© 2026 ShalaSahayak · Rajasthan School Utility Hub',

    catSubdomains: 'Desks',
    catPortalsAndTools: 'Portals & Tools',
    catCirculars: 'Circulars',
    catGuides: 'Guides',
  },
  hi: {
    brandName: 'शाला सहायक',
    searchPlaceholder: 'डेस्क, पोर्टल, टूल या परिपत्र खोजें…',
    searchAriaLabel: 'शाला सहायक पर पोर्टल, टूल, परिपत्र और गाइड खोजें',
    searchEmptyTitle: 'कोई संबंधित संसाधन नहीं मिला',
    searchEmptyHint: 'शाला दर्पण, IFMS, MDM, PayManager या शिविरा खोजें।',
    searchResultsHeading: 'तुरंत परिणाम',
    searchClear: 'हटाएँ',
    langSwitchLabel: 'English',
    langSwitchAria: 'भाषा अंग्रेज़ी में बदलें',
    themeToDarkAria: 'डार्क मोड चालू करें',
    themeToLightAria: 'लाइट मोड चालू करें',
    skipToContent: 'मुख्य सामग्री पर जाएँ',

    heroTitle: 'शाला सहायक — राजस्थान विद्यालय उपयोगी केंद्र',
    heroSubtitle: 'उपलब्ध सुविधा का चयन करने हेतु नीचे दिए गए आइकॉन पर क्लिक करें',
    heroPrimaryAction: 'कैलकुलेटर',

    desksAndToolsHeading: 'प्रमुख डेस्क एवं टूल्स',
    quickPortalsHeading: 'आधिकारिक पोर्टल',
    externalPortalLabel: 'आधिकारिक पोर्टल',
    builtinToolLabel: 'टूल',
    openExternalAria: 'नए टैब में आधिकारिक पोर्टल खुलेगा',
    openToolAction: 'खोलें',
    openDeskAction: 'खोलें',

    circularsHeading: 'नवीनतम परिपत्र',
    guidesHeading: 'चरणबद्ध मार्गदर्शिकाएँ',
    readCircularAction: 'पढ़ें',
    readGuideAction: 'गाइड',
    minReadUnit: 'मिनट',
    allFilterLabel: 'सभी',

    backToMainHub: 'मुख्य केंद्र',
    relevantCircularsHeading: 'संबंधित परिपत्र',
    relevantGuidesHeading: 'संबंधित मार्गदर्शिकाएँ',
    noSubdomainItems: 'इस डेस्क हेतु नई सामग्री शीघ्र उपलब्ध होगी।',

    adSlotLabel: 'विज्ञापन',
    adSlotSubtext: 'निश्चित ऊँचाई स्थान (CLS-safe)',

    calculatorDrawerTitle: 'विद्यालय कैलकुलेटर',
    copySummary: 'सारांश कॉपी करें',
    copiedSummary: 'कॉपी हो गया',
    resetInputs: 'रीसेट',
    closeLabel: 'बंद करें',
    ruleNoteLabel: 'आधार',

    circularReaderKicker: 'विभागीय परिपत्र',
    guideReaderKicker: 'चरणबद्ध मार्गदर्शिका',
    keyHighlightsHeading: 'मुख्य कार्यवाही बिंदु',
    stepByStepHeading: 'चरणबद्ध प्रक्रिया',
    checklistHeading: 'सबमिट करने से पहले जाँच सूची',
    launchPairedTool: 'संबंधित कैलकुलेटर खोलें',
    visitOfficialPortal: 'आधिकारिक पोर्टल पर जाएँ',
    updatedLabel: 'अद्यतन',

    disclaimerTitle: 'स्वतंत्र उपयोगिता मंच',
    disclaimerBody:
      'शाला सहायक (shalasahayak.in) एक स्वतंत्र शैक्षणिक उपयोगिता मंच है, यह राजस्थान सरकार की आधिकारिक वेबसाइट नहीं है। अंतिम प्रविष्टि हेतु आधिकारिक पोर्टल देखें।',
    footerSubdomainsHeading: 'सबडोमेन डेस्क',
    footerLegalHeading: 'नीतियाँ',
    aboutLink: 'हमारे बारे में',
    privacyLink: 'गोपनीयता नीति',
    termsLink: 'शर्तें',
    contactLink: 'संपर्क',
    disclaimerLink: 'अस्वीकरण',
    copyrightLine: '© 2026 शाला सहायक · राजस्थान विद्यालय उपयोगी केंद्र',

    catSubdomains: 'डेस्क',
    catPortalsAndTools: 'पोर्टल एवं टूल',
    catCirculars: 'परिपत्र',
    catGuides: 'मार्गदर्शिकाएँ',
  },
};

export function formatDateLocalized(isoDate: string, lang: Language): string {
  const date = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat(lang === 'hi' ? 'hi-IN' : 'en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}
