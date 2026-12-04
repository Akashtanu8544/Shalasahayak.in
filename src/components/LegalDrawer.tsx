import { useEffect } from 'react';
import { X } from 'lucide-react';
import { UI_COPY } from '../data/i18n';
import type { Language, LegalSectionId } from '../types/portal';

interface LegalDrawerProps {
  section: LegalSectionId | null;
  lang: Language;
  onSelectSection: (section: LegalSectionId) => void;
  onClose: () => void;
}

const LEGAL_CONTENT: Record<
  LegalSectionId,
  {
    title: { en: string; hi: string };
    paragraphs: { en: string[]; hi: string[] };
  }
> = {
  disclaimer: {
    title: {
      en: 'Unofficial & Independent Platform Notice',
      hi: 'अनाधिकारिक एवं स्वतंत्र मंच सूचना',
    },
    paragraphs: {
      en: [
        'ShalaSahayak (shalasahayak.in) and its associated subdomain desks are maintained as an independent informational and utility platform for Rajasthan school teachers, school heads, PEEOs, and staff.',
        'This portal is NOT affiliated with, endorsed by, or operated by the Government of Rajasthan, the Department of School Education, the Directorate of Secondary/Elementary Education (Bikaner), or NIC.',
        'External links to ShalaDarpan, IFMS 3.0, PayManager, SIPF/SSO, and UDISE+ direct users strictly to the respective official government portals. All calculations and circular summaries are reference aids—please verify final figures against official orders.',
      ],
      hi: [
        'शाला सहायक (shalasahayak.in) और इसके सबडोमेन डेस्क राजस्थान के शिक्षकों, संस्थाप्रधानों, पीईईओ और कार्मिकों की सहायता हेतु एक स्वतंत्र शैक्षणिक उपयोगिता मंच के रूप में संचालित किए जाते हैं।',
        'यह वेबसाइट राजस्थान सरकार, स्कूल शिक्षा विभाग, माध्यमिक/प्रारंभिक शिक्षा निदेशालय (बीकानेर) अथवा एनआईसी से संबद्ध या आधिकारिक रूप से संचालित नहीं है।',
        'शाला दर्पण, IFMS 3.0, पे-मैनेजर, एसआईपीएफ/एसएसओ और यू-डाइस+ के लिंक सीधे संबंधित आधिकारिक सरकारी पोर्टल पर ले जाते हैं। सभी गणनाएँ व सारांश केवल संदर्भ हेतु हैं—अंतिम कार्यवाही हेतु सदैव मूल विभागीय आदेश देखें।',
      ],
    },
  },
  privacy: {
    title: { en: 'Privacy Policy', hi: 'गोपनीयता नीति' },
    paragraphs: {
      en: [
        'ShalaSahayak does not require user registration, ShalaDarpan passwords, SSO IDs, or personal student/employee records. Never enter confidential login credentials on any third-party reference site.',
        'All built-in calculators (MDM, Salary, Age/Retirement, and Exam Grade) run entirely inside your browser. Inputs are never transmitted to or stored on external servers.',
        'Only your chosen interface language (English/Hindi) and display theme (Light/Dark) are stored locally in your browser via localStorage. Standard non-intrusive advertising partners (such as Google AdSense) may use cookies in accordance with their privacy policies once enabled.',
      ],
      hi: [
        'शाला सहायक आपसे कोई लॉगिन, शाला दर्पण पासवर्ड, एसएसओ आईडी अथवा विद्यार्थियों/कार्मिकों का गोपनीय डेटा नहीं माँगता। किसी भी संदर्भ वेबसाइट पर अपने गोपनीय पासवर्ड साझा न करें।',
        'सभी इन-बिल्ट कैलकुलेटर (एमडीएम, वेतन, आयु-सेवानिवृत्ति और परीक्षा ग्रेड) पूर्णतः आपके ब्राउज़र में स्थानीय रूप से कार्य करते हैं; आपका कोई भी डेटा सर्वर पर संग्रहीत नहीं किया जाता।',
        'केवल आपकी चयनित भाषा (अंग्रेज़ी/हिंदी) और थीम (लाइट/डार्क) ब्राउज़र के localStorage में सहेजी जाती है। भविष्य में सक्रिय किए जाने पर मानक विज्ञापन भागीदार (जैसे Google AdSense) अपनी गोपनीयता नीति के अनुसार कुकीज़ का उपयोग कर सकते हैं।',
      ],
    },
  },
  terms: {
    title: { en: 'Terms of Use', hi: 'उपयोग की शर्तें' },
    paragraphs: {
      en: [
        'Content, circular summaries, step-by-step operational guides, and calculators on shalasahayak.in are provided in good faith for educational and administrative convenience.',
        'Government rules, DA percentages, HRA slabs, PM POSHAN cooking cost rates, and portal workflows are updated periodically by competent authorities. Users are responsible for confirming official circulars prior to financial or administrative submission.',
        'You may share direct links to ShalaSahayak guides and subdomain tools freely with colleagues and school groups.',
      ],
      hi: [
        'shalasahayak.in पर उपलब्ध परिपत्र सारांश, चरणबद्ध मार्गदर्शिकाएँ और कैलकुलेटर केवल शैक्षणिक एवं प्रशासनिक सुविधा के लिए सद्भावनापूर्वक प्रदान किए गए हैं।',
        'सरकारी नियम, महंगाई भत्ता दर, एचआरए स्लैब, पीएम पोषण कन्वर्जन लागत और पोर्टल प्रक्रियाएँ समय-समय पर संशोधित होती हैं। वित्तीय या आधिकारिक प्रविष्टि से पूर्व मूल आदेश की पुष्टि करना उपयोगकर्ता का दायित्व है।',
        'आप शाला सहायक के टूल व मार्गदर्शिका लिंक सहकर्मियों और विद्यालय समूहों के साथ निःशुल्क साझा कर सकते हैं।',
      ],
    },
  },
  contact: {
    title: { en: 'Contact & Corrections', hi: 'संपर्क एवं सुधार सुझाव' },
    paragraphs: {
      en: [
        'Spot an outdated rate, broken official link, or a new circular that teachers across Rajasthan need summarized? Send a concise note to our editorial desk.',
        'Email: support@shalasahayak.in · Subject format: [Desk Name] Correction or Suggestion (e.g. [MDM] Rate Update).',
        'Note: We cannot reset ShalaDarpan passwords, unlock UDISE+ profiles, or resolve IFMS 3.0 treasury objections—please contact your concerned PEEO, CBEO, or official department helpdesk for account-specific issues.',
      ],
      hi: [
        'यदि आपको किसी दर में संशोधन, किसी लिंक में त्रुटि या नए विभागीय परिपत्र का सुझाव देना हो, तो कृपया हमारे संपादकीय डेस्क को लिखें।',
        'ईमेल: support@shalasahayak.in · विषय प्रारूप: [डेस्क नाम] सुधार या सुझाव (उदाहरण: [MDM] दर अद्यतन)।',
        'नोट: हम शाला दर्पण पासवर्ड रीसेट, यू-डाइस+ अनलॉक या IFMS 3.0 कोषागार आपत्ति का निस्तारण नहीं कर सकते—खाता-संबंधित समस्याओं के लिए कृपया संबंधित पीईईओ, सीबीईओ या आधिकारिक हेल्पडेस्क से संपर्क करें।',
      ],
    },
  },
};

const TABS: LegalSectionId[] = ['disclaimer', 'privacy', 'terms', 'contact'];

export function LegalDrawer({ section, lang, onSelectSection, onClose }: LegalDrawerProps) {
  const copy = UI_COPY[lang];

  useEffect(() => {
    if (!section) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [section, onClose]);

  if (!section) return null;

  const activeContent = LEGAL_CONTENT[section];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-drawer-heading"
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/45 backdrop-blur-[1px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex h-full w-full max-w-xl flex-col border-l border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-xl">
        <div className="flex items-center justify-between gap-4 border-b border-[var(--border-subtle)] px-5 py-4 sm:px-6">
          <h2
            id="legal-drawer-heading"
            className="text-base font-semibold text-[var(--text-primary)] sm:text-lg"
          >
            {activeContent.title[lang]}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.closeLabel}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-control)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-5 py-2.5 sm:px-6">
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto">
            {TABS.map((tab) => {
              const isSelected = tab === section;
              const label =
                tab === 'privacy'
                  ? copy.privacyLink
                  : tab === 'terms'
                    ? copy.termsLink
                    : tab === 'contact'
                      ? copy.contactLink
                      : copy.disclaimerLink;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => onSelectSection(tab)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    isSelected
                      ? 'bg-[var(--accent-primary)] text-white dark:text-slate-950'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-6">
          <div className="max-w-prose space-y-4 text-[15px] leading-relaxed text-[var(--text-secondary)]">
            {activeContent.paragraphs[lang].map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
