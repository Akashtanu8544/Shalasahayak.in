import { ArrowLeft } from 'lucide-react';
import { UI_COPY } from '../data/i18n';
import type { Language, LegalSectionId } from '../types/portal';
import { getLegalHref, isPlainLeftClick } from '../utils/routes';

interface LegalPageProps {
  section: LegalSectionId;
  lang: Language;
  onSelectSection: (section: LegalSectionId) => void;
  onNavigatePath: (href: string) => void;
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
        'ShalaSahayak does not require user registration, ShalaDarpan passwords, SSO IDs, or personal student/employee accounts. Never enter confidential login credentials on any third-party reference site.',
        'All built-in calculators, order makers, and the Local Data Hub Excel/CSV parser run entirely inside your browser. Uploaded spreadsheets and inputs are stored strictly in your device localStorage and are never transmitted to external servers.',
        'Only your chosen interface language (English/Hindi), display theme (Light/Dark), optional Local Data Hub records, and comments saved on your device reside in browser localStorage. Standard non-intrusive advertising partners (such as Google AdSense) may use cookies in accordance with Google advertising privacy policies.',
      ],
      hi: [
        'शाला सहायक आपसे कोई लॉगिन, शाला दर्पण पासवर्ड अथवा एसएसओ आईडी नहीं माँगता। किसी भी संदर्भ वेबसाइट पर अपने गोपनीय पासवर्ड साझा न करें।',
        'सभी इन-बिल्ट कैलकुलेटर, आदेश मेकर और लोकल डेटाबेस पार्सर पूर्णतः आपके ब्राउज़र में स्थानीय रूप से कार्य करते हैं; आपका कोई भी डेटा बाहरी सर्वर पर संग्रहीत नहीं किया जाता।',
        'केवल आपकी चयनित भाषा (अंग्रेज़ी/हिंदी), थीम (लाइट/डार्क) और लोकल डेटा आपके ब्राउज़र के localStorage में सहेजा जाता है। मानक विज्ञापन भागीदार (जैसे Google AdSense) अपनी गोपनीयता नीति के अनुसार कुकीज़ का उपयोग कर सकते हैं।',
      ],
    },
  },
  terms: {
    title: { en: 'Terms of Use', hi: 'उपयोग की शर्तें' },
    paragraphs: {
      en: [
        'Content, circular summaries, step-by-step operational guides, order makers, and calculators on shalasahayak.in are provided in good faith for educational and administrative convenience.',
        'Government rules, DA percentages, HRA slabs, PM POSHAN cooking cost rates, and portal workflows are updated periodically by competent authorities. Users are responsible for confirming official circulars prior to financial or administrative submission.',
        'You may share direct .html links to ShalaSahayak guides, tools, and subdomain desks freely with colleagues and school groups.',
      ],
      hi: [
        'shalasahayak.in पर उपलब्ध परिपत्र सारांश, चरणबद्ध मार्गदर्शिकाएँ, आदेश मेकर और कैलकुलेटर केवल शैक्षणिक एवं प्रशासनिक सुविधा के लिए सद्भावनापूर्वक प्रदान किए गए हैं।',
        'सरकारी नियम, महंगाई भत्ता दर, एचआरए स्लैब, पीएम पोषण कन्वर्जन लागत और पोर्टल प्रक्रियाएँ समय-समय पर संशोधित होती हैं। वित्तीय या आधिकारिक प्रविष्टि से पूर्व मूल आदेश की पुष्टि करना उपयोगकर्ता का दायित्व है।',
        'आप शाला सहायक के टूल व मार्गदर्शिका के सीधे .html लिंक सहकर्मियों और विद्यालय समूहों के साथ निःशुल्क साझा कर सकते हैं।',
      ],
    },
  },
  contact: {
    title: { en: 'Contact & Corrections', hi: 'संपर्क एवं सुधार सुझाव' },
    paragraphs: {
      en: [
        'Spot an outdated rate, broken official link, or a new Rajasthan Education circular that teachers across Rajasthan need summarized? Send a concise note to our editorial desk or leave a message in the Suggestions section below.',
        'Email: support@shalasahayak.in · Subject format: [Desk Name] Correction or Suggestion (e.g. [MDM] Rate Update or [PEEO] Increment Column).',
        'Note: We cannot reset ShalaDarpan passwords, unlock UDISE+ profiles, or resolve IFMS 3.0 treasury objections—please contact your concerned PEEO, CBEO, or official department helpdesk for account-specific issues.',
      ],
      hi: [
        'यदि आपको किसी दर में संशोधन, किसी लिंक में त्रुटि या नए विभागीय परिपत्र का सुझाव देना हो, तो कृपया हमारे संपादकीय डेस्क को लिखें अथवा नीचे सुझाव अनुभाग में टिप्पणी करें।',
        'ईमेल: support@shalasahayak.in · विषय प्रारूप: [डेस्क नाम] सुधार या सुझाव (उदाहरण: [MDM] दर अद्यतन)।',
        'नोट: हम शाला दर्पण पासवर्ड रीसेट, यू-डाइस+ अनलॉक या IFMS 3.0 कोषागार आपत्ति का निस्तारण नहीं कर सकते—खाता-संबंधित समस्याओं के लिए कृपया संबंधित पीईईओ, सीबीईओ या आधिकारिक हेल्पडेस्क से संपर्क करें।',
      ],
    },
  },
};

const TABS: LegalSectionId[] = ['privacy', 'terms', 'disclaimer', 'contact'];

export function LegalPage({
  section,
  lang,
  onSelectSection,
  onNavigatePath,
}: LegalPageProps) {
  const copy = UI_COPY[lang];
  const activeContent = LEGAL_CONTENT[section];

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 pt-6 sm:px-7 sm:pt-8 lg:px-10">
      <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-2 text-xs text-[var(--text-muted)]">
        <a
          href="/"
          onClick={(e) => {
            if (isPlainLeftClick(e)) {
              e.preventDefault();
              onNavigatePath('/');
            }
          }}
          className="inline-flex items-center gap-1 font-medium text-[var(--text-secondary)] hover:text-[var(--accent-primary)] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          {copy.backToMainHub}
        </a>
        <span aria-hidden="true">/</span>
        <span className="font-semibold text-[var(--text-primary)]">{activeContent.title[lang]}</span>
      </nav>

      <header className="desk-banner rounded-2xl px-5 py-5 shadow-sm sm:px-7 sm:py-6">
        <h1 className="text-lg font-bold tracking-tight text-[var(--banner-title)] sm:text-2xl">
          {activeContent.title[lang]}
        </h1>
        <p className="mt-1 text-xs text-[var(--banner-subtitle)] sm:text-sm">
          shalasahayak.in · {lang === 'hi' ? 'पारदर्शी नीतियाँ एवं संपर्क विवरण' : 'Transparent Policies & Contact Details'}
        </p>
      </header>

      {/* Crawlable Policy Tabs */}
      <div className="mt-5 flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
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
          const href = getLegalHref(tab);
          return (
            <a
              key={tab}
              href={href}
              onClick={(e) => {
                if (isPlainLeftClick(e)) {
                  e.preventDefault();
                  onSelectSection(tab);
                }
              }}
              aria-current={isSelected ? 'page' : undefined}
              className={`rounded-xl border px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                isSelected
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white dark:text-slate-950'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {label}
            </a>
          );
        })}
      </div>

      <article className="mt-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)] sm:p-8">
        <div className="space-y-4 text-[15px] leading-relaxed text-[var(--text-secondary)]">
          {activeContent.paragraphs[lang].map((para, idx) => (
            <p key={idx}>{para}</p>
          ))}
        </div>
      </article>
    </div>
  );
}
