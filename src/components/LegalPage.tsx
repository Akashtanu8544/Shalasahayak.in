import { type FormEvent, useState } from 'react';
import { ArrowLeft, CheckCircle2, ExternalLink, Mail, Send, ShieldCheck } from 'lucide-react';
import { UI_COPY } from '../data/i18n';
import type { Language, LegalSectionId } from '../types/portal';
import { getLegalHref, isPlainLeftClick } from '../utils/routes';

interface LegalPageProps {
  section: LegalSectionId;
  lang: Language;
  onSelectSection: (section: LegalSectionId) => void;
  onNavigatePath: (href: string) => void;
}

interface LegalSectionDoc {
  title: { en: string; hi: string };
  updatedISO: string;
  sections: Array<{
    heading: { en: string; hi: string };
    paragraphs: { en: string[]; hi: string[] };
  }>;
}

const LEGAL_CONTENT: Record<LegalSectionId, LegalSectionDoc> = {
  about: {
    title: {
      en: 'About ShalaSahayak & Editorial Policy',
      hi: 'शाला सहायक के बारे में एवं संपादकीय नीति',
    },
    updatedISO: '2026-12-10',
    sections: [
      {
        heading: { en: 'Who We Are & Our Mission', hi: 'हमारा परिचय एवं उद्देश्य' },
        paragraphs: {
          en: [
            'ShalaSahayak (shalasahayak.in) is an independent bilingual (English and Hindi) educational utility and reference portal built specifically for Rajasthan Government school teachers, Principals, PEEOs, DDOs, Ministerial Staff, and state employees.',
            'Our mission is simple: save hours of repetitive administrative work in Rajasthan schools by providing accurate, zero-cost, privacy-first browser calculators, printable bilingual PDF/DOCX order makers, exam seating planners, and plain-language summaries of departmental workflows.',
          ],
          hi: [
            'शाला सहायक (shalasahayak.in) राजस्थान के राजकीय विद्यालयों के शिक्षकों, प्रधानाचार्यों, पीईईओ (PEEO), डीडीओ (DDO) और राज्य कर्मचारियों के लिए बनाया गया एक स्वतंत्र द्विभाषी (हिंदी व अंग्रेज़ी) शैक्षणिक उपयोगिता मंच है।',
            'हमारा उद्देश्य राजस्थान के विद्यालयों में प्रतिदिन होने वाले प्रशासनिक कार्यों—वेतन व एरियर गणना, समय-सारणी, परीक्षा बैठक व्यवस्था, एमडीएम व विभागीय आदेश—को सरल, सटीक और निःशुल्क ब्राउज़र टूल्स के माध्यम से समय-बचत योग्य बनाना है।',
          ],
        },
      },
      {
        heading: { en: 'Editorial Verification & Statutory Sources', hi: 'संपादकीय सत्यापन एवं विभागीय स्रोत' },
        paragraphs: {
          en: [
            'Every pay matrix table, DA arrear formula (60% to 63%), HRA rule (9%/18%), RGHS/GPF/SI slab, PM POSHAN grain conversion rate, RBSE examination seating format, and Shivira Panchang 2026–27 schedule published on ShalaSahayak is cross-checked by our Rajasthan Education & Payroll Editorial Desk against published circulars from the Finance Department (Rules Division), Government of Rajasthan, Directorate of Secondary Education (Bikaner), Board of Secondary Education Rajasthan (RBSE Ajmer), and Mid-Day Meal Commissionerate.',
            'Each page displays its last-verified date so educators know when formulas and guidance were reviewed. Whenever a new Finance Department DA order or Shivira amendment is issued, we update the affected calculators and circular guides promptly.',
          ],
          hi: [
            'शाला सहायक पर प्रकाशित प्रत्येक पे-मैट्रिक्स, DA एरियर सूत्र (60% से 63%), HRA नियम (9%/18%), RGHS/GPF/SI स्लैब, पीएम पोषण कन्वर्जन लागत, आरबीएसई परीक्षा बैठक व्यवस्था और शिविरा पंचांग 2026-27 का मिलान वित्त विभाग (राजस्थान), माध्यमिक शिक्षा निदेशालय (बीकानेर), आरबीएसई (अजमेर) तथा एमडीएम आयुक्तालय के प्रकाशित परिपत्रों से किया जाता है।',
            'प्रत्येक पृष्ठ पर अंतिम सत्यापन तिथि प्रदर्शित की जाती है और नए विभागीय आदेश जारी होने पर संबंधित कैलकुलेटर व गाइड शीघ्र अद्यतन किए जाते हैं।',
          ],
        },
      },
      {
        heading: { en: '100% Browser-Local Privacy & Independence', hi: '100% ब्राउज़र-लोकल गोपनीयता एवं स्वतंत्रता' },
        paragraphs: {
          en: [
            'ShalaSahayak never asks for ShalaDarpan passwords, SSO credentials, or employee logins. All calculations, CSV/Excel imports, and PDF/DOCX exports happen 100% locally inside your web browser—no student or employee personally identifiable information (PII) is uploaded to external servers.',
            'ShalaSahayak is an independent educational publisher and is not affiliated with or endorsed by the Government of Rajasthan or NIC. To sustain free access for all teachers, the site is supported by non-intrusive Google AdSense advertising.',
          ],
          hi: [
            'शाला सहायक कभी भी शाला दर्पण पासवर्ड, SSO आईडी या लॉगिन नहीं माँगता। सभी गणनाएँ, एक्सेल/CSV आयात और PDF/DOCX निर्यात पूर्णतः आपके ब्राउज़र में स्थानीय रूप से होते हैं—कोई भी विद्यार्थी या कार्मिक डेटा बाहरी सर्वर पर अपलोड नहीं होता।',
            'शाला सहायक एक स्वतंत्र शैक्षणिक प्रकाशक है और राजस्थान सरकार या NIC से संबद्ध नहीं है। सभी शिक्षकों के लिए निःशुल्क सेवा बनाए रखने हेतु वेबसाइट पर Google AdSense के गैर-दखलंदाज़ी विज्ञापन प्रदर्शित किए जाते हैं।',
          ],
        },
      },
    ],
  },
  privacy: {
    title: { en: 'Privacy Policy', hi: 'गोपनीयता नीति' },
    updatedISO: '2026-12-10',
    sections: [
      {
        heading: { en: '1. Zero-Upload Client-Side Architecture', hi: '1. शून्य-अपलोड क्लाइंट-साइड संरचना' },
        paragraphs: {
          en: [
            'ShalaSahayak (https://shalasahayak.in) does not require user registration, ShalaDarpan passwords, SSO IDs, or personal student/employee accounts. Never enter confidential government portal passwords on any third-party reference website.',
            'All built-in calculators, PDF/DOCX order makers, exam seating generators, and the Local Data Hub Excel/CSV parser execute entirely inside your own browser. Uploaded spreadsheets and inputs stay strictly in your device localStorage and are never transmitted to or stored on our servers. You can clear all local data in one click anytime.',
          ],
          hi: [
            'शाला सहायक (https://shalasahayak.in) आपसे कोई लॉगिन, शाला दर्पण पासवर्ड अथवा एसएसओ आईडी नहीं माँगता। किसी भी तृतीय-पक्ष वेबसाइट पर अपने गोपनीय पोर्टल पासवर्ड साझा न करें।',
            'सभी इन-बिल्ट कैलकुलेटर, PDF/DOCX आदेश मेकर, परीक्षा बैठक जनरेटर और लोकल डेटाबेस पार्सर पूर्णतः आपके ब्राउज़र में स्थानीय रूप से कार्य करते हैं। अपलोड की गई फाइलें केवल आपके उपकरण के localStorage में रहती हैं और कभी हमारे सर्वर पर संग्रहीत नहीं होतीं।',
          ],
        },
      },
      {
        heading: {
          en: '2. Google AdSense & Third-Party Advertising Cookies',
          hi: '2. Google AdSense एवं तृतीय-पक्ष विज्ञापन कुकीज़',
        },
        paragraphs: {
          en: [
            'ShalaSahayak uses Google AdSense (Publisher ID: ca-pub-9282190735069880) to display non-intrusive advertisements that keep all school utilities free for educators. Third-party vendors, including Google, use cookies (including Google advertising / DoubleClick cookies) to serve ads based on a user’s prior visits to shalasahayak.in or other websites on the internet.',
            'Google’s use of advertising cookies enables it and its partners to serve ads to our visitors based on their visit to shalasahayak.in and/or other sites on the internet. Users may opt out of personalized advertising at any time by visiting Google Ads Settings (https://adssettings.google.com/) or by opting out of third-party vendor cookies at https://www.aboutads.info/choices/.',
            'You can review how Google uses information from sites that use its services at https://policies.google.com/technologies/partner-sites and our authorized digital sellers record at https://shalasahayak.in/ads.txt.',
          ],
          hi: [
            'शाला सहायक सभी शिक्षकों हेतु निःशुल्क सेवा बनाए रखने के लिए Google AdSense (Publisher ID: ca-pub-9282190735069880) का उपयोग करता है। Google सहित तृतीय-पक्ष विक्रेता आपकी पिछली वेबसाइट विज़िट के आधार पर विज्ञापन दिखाने हेतु मानक विज्ञापन कुकीज़ (DoubleClick/Google कुकीज़) का उपयोग कर सकते हैं।',
            'उपयोगकर्ता किसी भी समय Google विज्ञापन सेटिंग्स (https://adssettings.google.com/) अथवा https://www.aboutads.info/choices/ पर जाकर वैयक्तिकृत विज्ञापन बंद (Opt-Out) कर सकते हैं।',
            'Google अपने पार्टनर साइटों के डेटा का उपयोग कैसे करता है, यह https://policies.google.com/technologies/partner-sites पर देखा जा सकता है तथा हमारी सत्यापित ads.txt फ़ाइल https://shalasahayak.in/ads.txt पर उपलब्ध है।',
          ],
        },
      },
      {
        heading: {
          en: '3. Google Analytics, Browser Storage & Public Comments',
          hi: '3. Google Analytics, ब्राउज़र स्टोरेज एवं सार्वजनिक टिप्पणियाँ',
        },
        paragraphs: {
          en: [
            'We use Google Analytics (Tag ID: G-WCZHVBY8C7) to understand aggregated page visits and improve helpful tools without identifying individual students or teachers. Only your chosen interface language (English/Hindi), display theme (Light/Dark), cookie notice preference, and optional Local Data Hub records reside in your browser localStorage.',
            'If you voluntarily post a public suggestion or question in the Suggestions & Comments section on a page, only the display name, role, district, and message you submit are stored so colleagues can read and reply. Please do not include Aadhaar numbers, PAN, mobile numbers, bank details, or private student records in public comments.',
            'Children’s Privacy: ShalaSahayak is designed exclusively for adult educators, school administrators, and government staff—not children under 13—and does not knowingly collect personal information from children.',
          ],
          hi: [
            'हम वेबसाइट के उपयोगी टूल्स को बेहतर बनाने हेतु समग्र ट्रैफ़िक मापने के लिए Google Analytics (G-WCZHVBY8C7) का उपयोग करते हैं। केवल आपकी भाषा, थीम, कुकी सहमति और वैकल्पिक लोकल डेटाबेस रिकॉर्ड आपके ब्राउज़र के localStorage में सहेजे जाते हैं।',
            'यदि आप किसी पृष्ठ के सुझाव/टिप्पणी अनुभाग में स्वेच्छा से प्रश्न या सुझाव लिखते हैं, तो केवल आपके द्वारा दर्ज नाम, पदनाम, जिला और संदेश ही प्रदर्शित होते हैं। कृपया सार्वजनिक टिप्पणी में आधार, पैन, मोबाइल नंबर या बैंक विवरण न लिखें।',
          ],
        },
      },
      {
        heading: { en: '4. Your Rights & Contact for Privacy Requests', hi: '4. आपके अधिकार एवं गोपनीयता संपर्क' },
        paragraphs: {
          en: [
            'You can disable cookies through your browser settings at any time, clear localStorage in one click, or request removal of any public comment you submitted by emailing support@shalasahayak.in with the page URL and comment details.',
          ],
          hi: [
            'आप किसी भी समय अपने ब्राउज़र की सेटिंग से कुकीज़ बंद कर सकते हैं, localStorage साफ़ कर सकते हैं या अपनी किसी सार्वजनिक टिप्पणी को हटवाने हेतु support@shalasahayak.in पर ईमेल कर सकते हैं।',
          ],
        },
      },
    ],
  },
  terms: {
    title: { en: 'Terms of Use', hi: 'उपयोग की शर्तें' },
    updatedISO: '2026-12-10',
    sections: [
      {
        heading: { en: '1. Educational & Administrative Reference Purpose', hi: '1. शैक्षणिक एवं प्रशासनिक संदर्भ उपयोग' },
        paragraphs: {
          en: [
            'All calculators, pay fixation worksheets, DA arrear calculators, circular summaries, step-by-step operational guides, order makers, and comparison matrices on shalasahayak.in are provided free of charge in good faith for educational and administrative convenience.',
            'By accessing shalasahayak.in, you agree to use these tools responsibly as planning and verification aids rather than as a substitute for official statutory notifications.',
          ],
          hi: [
            'shalasahayak.in पर उपलब्ध सभी कैलकुलेटर, वेतन निर्धारण शीट, DA एरियर कैलकुलेटर, परिपत्र सारांश, चरणबद्ध मार्गदर्शिकाएँ और आदेश मेकर केवल शैक्षणिक एवं प्रशासनिक सुविधा हेतु निःशुल्क प्रदान किए गए हैं।',
            'वेबसाइट का उपयोग करते समय उपयोगकर्ता सहमत होते हैं कि ये टूल्स योजना व मिलान सहायक हैं, आधिकारिक सरकारी अधिसूचना का विकल्प नहीं।',
          ],
        },
      },
      {
        heading: { en: '2. Accuracy & Official Verification Responsibility', hi: '2. सटीकता एवं आधिकारिक सत्यापन का दायित्व' },
        paragraphs: {
          en: [
            'Government rules, DA percentages, HRA city classifications, RGHS/GPF/SI slabs, PM POSHAN cooking cost rates, and IFMS 3.0 / ShalaDarpan portal workflows are revised periodically by competent Rajasthan Government authorities. Users and Drawing & Disbursing Officers (DDOs) remain solely responsible for verifying figures against the latest official circulars before submitting bills or official orders.',
          ],
          hi: [
            'सरकारी नियम, महंगाई भत्ता दरें, एचआरए शहर वर्गीकरण, RGHS/GPF/SI स्लैब, पीएम पोषण दरें और IFMS 3.0 / शाला दर्पण प्रक्रियाएँ समय-समय पर संशोधित होती हैं। बिल या आधिकारिक आदेश प्रस्तुत करने से पूर्व मूल विभागीय परिपत्र से पुष्टि करना उपयोगकर्ता एवं डीडीओ का दायित्व है।',
          ],
        },
      },
      {
        heading: { en: '3. Permitted Sharing & Intellectual Property', hi: '3. अनुमत साझाकरण एवं बौद्धिक संपदा' },
        paragraphs: {
          en: [
            'Teachers, Principals, PEEOs, and school groups are welcome to print generated PDF/DOCX outputs for official school use and share direct links to shalasahayak.in pages freely. Automated scraping, mirroring, or republishing ShalaSahayak tools or original guides under another domain without prior written permission is prohibited.',
          ],
          hi: [
            'शिक्षक, संस्थाप्रधान, पीईईओ और विद्यालय समूह इस मंच से बने PDF/DOCX दस्तावेज़ विद्यालय कार्य में उपयोग कर सकते हैं और shalasahayak.in के लिंक निःशुल्क साझा कर सकते हैं। बिना अनुमति सामग्री की नकल या अन्य वेबसाइट पर पुनः प्रकाशन वर्जित है।',
          ],
        },
      },
    ],
  },
  disclaimer: {
    title: {
      en: 'Unofficial & Independent Platform Disclaimer',
      hi: 'अनाधिकारिक एवं स्वतंत्र मंच अस्वीकरण',
    },
    updatedISO: '2026-12-10',
    sections: [
      {
        heading: { en: 'No Government Affiliation', hi: 'किसी सरकारी संस्था से संबद्धता नहीं' },
        paragraphs: {
          en: [
            'ShalaSahayak (shalasahayak.in) and its associated subdomain desks are operated strictly as an independent informational and educational utility platform for Rajasthan school teachers, school heads, PEEOs, DDOs, and state employees.',
            'This website is NOT affiliated with, endorsed by, sponsored by, or operated by the Government of Rajasthan, the Department of School Education, the Directorate of Secondary or Elementary Education (Bikaner), the Finance Department (Rajasthan), RBSE (Ajmer), or National Informatics Centre (NIC).',
          ],
          hi: [
            'शाला सहायक (shalasahayak.in) और इसके सभी डेस्क राजस्थान के शिक्षकों, संस्थाप्रधानों, पीईईओ, डीडीओ व राज्य कर्मचारियों की सहायता हेतु एक स्वतंत्र शैक्षणिक उपयोगिता मंच के रूप में संचालित किए जाते हैं।',
            'यह वेबसाइट राजस्थान सरकार, स्कूल शिक्षा विभाग, माध्यमिक/प्रारंभिक शिक्षा निदेशालय (बीकानेर), वित्त विभाग (राजस्थान), आरबीएसई (अजमेर) अथवा एनआईसी (NIC) से किसी भी प्रकार संबद्ध या आधिकारिक रूप से संचालित नहीं है।',
          ],
        },
      },
      {
        heading: { en: 'External Official Portals & Reference Calculations', hi: 'बाहरी आधिकारिक पोर्टल एवं संदर्भ गणनाएँ' },
        paragraphs: {
          en: [
            'External portal buttons for ShalaDarpan (rajshaladarpan.nic.in), IFMS 3.0 (ifms.rajasthan.gov.in), PayManager, Rajasthan SSO (sso.rajasthan.gov.in), SIPF, and UDISE+ navigate directly to the respective official government domains. ShalaSahayak has no control over the availability or content of external government websites.',
            'All 7th/8th Pay Commission projections, DA arrear worksheets, income tax comparisons, and circular summaries are reference aids prepared in good faith. In the event of any discrepancy, the official gazette notification or Rajasthan Finance/Education Department order shall always prevail.',
          ],
          hi: [
            'शाला दर्पण, IFMS 3.0, पे-मैनेजर, राजस्थान एसएसओ, एसआईपीएफ और यू-डाइस+ के बाहरी लिंक सीधे संबंधित आधिकारिक सरकारी वेबसाइटों पर ले जाते हैं।',
            'सभी 7वां/8वां वेतन आयोग अनुमान, DA एरियर शीट, आयकर तुलना और परिपत्र सारांश केवल संदर्भ हेतु हैं। किसी भी अंतर की स्थिति में आधिकारिक राजपत्र अधिसूचना या विभागीय आदेश ही अंतिम और मान्य होगा।',
          ],
        },
      },
    ],
  },
  contact: {
    title: { en: 'Contact Us & Editorial Corrections', hi: 'संपर्क एवं संपादकीय सुधार सुझाव' },
    updatedISO: '2026-12-10',
    sections: [
      {
        heading: { en: 'Reach the ShalaSahayak Editorial Desk', hi: 'शाला सहायक संपादकीय डेस्क से संपर्क करें' },
        paragraphs: {
          en: [
            'Spotted an updated Rajasthan Finance Department DA order, a revised PM POSHAN rate, a broken official portal URL, or a school format teachers across Rajasthan need? Reach our editorial desk directly via email or use the feedback form below.',
            'Official Editorial Email: support@shalasahayak.in · Publisher Location: Rajasthan, India · Typical Editorial Response Time: 24–48 working hours.',
            'Important Scope Note: As an independent reference site, we cannot reset ShalaDarpan passwords, unlock UDISE+ school profiles, or resolve IFMS 3.0 treasury objections. Please contact your concerned PEEO, CBEO, DDO, or the official Rajasthan department helpdesk for account-specific matters.',
          ],
          hi: [
            'यदि आपको किसी नए वित्त विभाग DA आदेश, संशोधित पीएम पोषण दर, टूटे हुए लिंक या किसी नए विद्यालय टूल का सुझाव देना हो, तो कृपया सीधे ईमेल करें अथवा नीचे दिए गए संपर्क फॉर्म का उपयोग करें।',
            'आधिकारिक संपादकीय ईमेल: support@shalasahayak.in · स्थान: राजस्थान, भारत · सामान्य उत्तर समय: 24–48 कार्य घंटे।',
            'महत्वपूर्ण सूचना: एक स्वतंत्र संदर्भ मंच होने के कारण हम शाला दर्पण पासवर्ड रीसेट, यू-डाइस+ अनलॉक या IFMS 3.0 कोषागार आपत्ति का निस्तारण नहीं कर सकते—खाता-संबंधित सहायता हेतु अपने पीईईओ, सीबीईओ, डीडीओ या आधिकारिक हेल्पडेस्क से संपर्क करें।',
          ],
        },
      },
    ],
  },
};

const TABS: LegalSectionId[] = ['about', 'privacy', 'terms', 'disclaimer', 'contact'];

export function LegalPage({
  section,
  lang,
  onSelectSection,
  onNavigatePath,
}: LegalPageProps) {
  const copy = UI_COPY[lang];
  const activeDoc = LEGAL_CONTENT[section];

  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactTopic, setContactTopic] = useState('rate-correction');
  const [contactMessage, setContactMessage] = useState('');
  const [contactSubmitted, setContactSubmitted] = useState(false);

  const handleContactSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactEmail.trim() || contactMessage.trim().length < 10) return;
    setContactSubmitted(true);
  };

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
        <span className="font-semibold text-[var(--text-primary)]">{activeDoc.title[lang]}</span>
      </nav>

      <header className="desk-banner rounded-2xl px-5 py-5 shadow-sm sm:px-7 sm:py-6">
        <h1 className="text-lg font-bold tracking-tight text-[var(--banner-title)] sm:text-2xl">
          {activeDoc.title[lang]}
        </h1>
        <p className="mt-1 text-xs text-[var(--banner-subtitle)] sm:text-sm">
          shalasahayak.in · {lang === 'hi' ? 'अद्यतन:' : 'Last Updated:'}{' '}
          <time dateTime={activeDoc.updatedISO} className="font-mono-tabular">
            {activeDoc.updatedISO}
          </time>
        </p>
      </header>

      {/* Crawlable Policy & Trust Tabs */}
      <div className="mt-5 flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        {TABS.map((tab) => {
          const isSelected = tab === section;
          const label =
            tab === 'about'
              ? copy.aboutLink
              : tab === 'privacy'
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

      <article className="mt-4 space-y-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)] sm:p-8">
        {activeDoc.sections.map((block, blockIdx) => (
          <section
            key={blockIdx}
            id={section === 'about' && blockIdx === 1 ? 'editorial-desk' : undefined}
            className="space-y-3 scroll-mt-20"
          >
            <h2 className="text-base font-bold tracking-tight text-[var(--text-primary)] sm:text-lg">
              {block.heading[lang]}
            </h2>
            <div className="space-y-3 text-[15px] leading-relaxed text-[var(--text-secondary)]">
              {block.paragraphs[lang].map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>
          </section>
        ))}

        {/* Direct AdSense & Privacy Opt-Out Resource Links on Privacy Policy */}
        {section === 'privacy' && (
          <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/55 p-4 dark:border-emerald-900/60 dark:bg-emerald-950/35 sm:p-5">
            <h3 className="flex items-center gap-2 text-sm font-bold text-emerald-900 dark:text-emerald-200">
              <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              {lang === 'hi'
                ? 'विज्ञापन एवं कुकी नियंत्रण लिंक (Google AdSense Opt-Out)'
                : 'Advertising & Cookie Controls (Google AdSense Opt-Out)'}
            </h3>
            <div className="mt-3 flex flex-wrap gap-2.5 text-xs">
              <a
                href="https://adssettings.google.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300/80 bg-white px-3 py-1.5 font-semibold text-emerald-900 hover:border-emerald-600 dark:border-emerald-800 dark:bg-slate-900 dark:text-emerald-200"
              >
                <span>{lang === 'hi' ? 'Google विज्ञापन सेटिंग्स' : 'Google Ads Settings'}</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <a
                href="https://policies.google.com/technologies/partner-sites"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300/80 bg-white px-3 py-1.5 font-semibold text-emerald-900 hover:border-emerald-600 dark:border-emerald-800 dark:bg-slate-900 dark:text-emerald-200"
              >
                <span>
                  {lang === 'hi'
                    ? 'Google पार्टनर साइट गोपनीयता नीति'
                    : 'How Google Uses Partner Site Data'}
                </span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <a
                href="https://www.aboutads.info/choices/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300/80 bg-white px-3 py-1.5 font-semibold text-emerald-900 hover:border-emerald-600 dark:border-emerald-800 dark:bg-slate-900 dark:text-emerald-200"
              >
                <span>{lang === 'hi' ? 'AboutAds ऑप्ट-आउट' : 'AboutAds Opt-Out Choices'}</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <a
                href="/ads.txt"
                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300/80 bg-white px-3 py-1.5 font-mono-tabular font-semibold text-emerald-900 hover:border-emerald-600 dark:border-emerald-800 dark:bg-slate-900 dark:text-emerald-200"
              >
                <span>/ads.txt</span>
              </a>
            </div>
          </div>
        )}

        {/* Interactive Bilingual Contact Form on Contact Us */}
        {section === 'contact' && (
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
              <h3 className="flex items-center gap-2 text-sm font-bold text-[var(--text-primary)]">
                <Mail className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
                {lang === 'hi' ? 'संपादकीय डेस्क को संदेश भेजें' : 'Send a Message to the Editorial Desk'}
              </h3>
              <a
                href="mailto:support@shalasahayak.in?subject=%5BShalaSahayak%5D%20Feedback%20or%20Correction"
                className="text-xs font-semibold text-[var(--accent-primary)] hover:underline"
              >
                support@shalasahayak.in
              </a>
            </div>

            {contactSubmitted ? (
              <div className="mt-4 flex flex-col gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-sm text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200">
                <div className="flex items-center gap-2 font-bold">
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    {lang === 'hi'
                      ? 'संदेश तैयार हो गया — धन्यवाद!'
                      : 'Message Recorded — Thank You!'}
                  </span>
                </div>
                <p className="text-xs leading-relaxed">
                  {lang === 'hi'
                    ? 'त्वरित ईमेल डिलीवरी के लिए आप नीचे दिए गए बटन से सीधे support@shalasahayak.in पर यही संदेश भेज सकते हैं।'
                    : 'For fastest editorial review (24–48 hours), click below to open this pre-filled message in your email client to support@shalasahayak.in.'}
                </p>
                <div className="flex flex-wrap gap-2">
                  <a
                    href={`mailto:support@shalasahayak.in?subject=${encodeURIComponent(
                      `[ShalaSahayak: ${contactTopic}] From ${contactName}`
                    )}&body=${encodeURIComponent(
                      `Name: ${contactName}\nReply Email: ${contactEmail}\nCategory: ${contactTopic}\n\n${contactMessage}`
                    )}`}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-4 text-xs font-bold text-white dark:text-slate-950"
                  >
                    <Send className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{lang === 'hi' ? 'ईमेल क्लाइंट में भेजें' : 'Send via Email'}</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setContactSubmitted(false);
                      setContactMessage('');
                    }}
                    className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 text-xs font-semibold text-[var(--text-primary)]"
                  >
                    {lang === 'hi' ? 'नया संदेश लिखें' : 'Write Another'}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleContactSubmit} className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                    {lang === 'hi' ? 'आपका नाम *' : 'Your Name *'}
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={80}
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder={lang === 'hi' ? 'उदा. राजेश शर्मा (शिक्षक)' : 'e.g. Rajesh Sharma (Teacher)'}
                    className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                    {lang === 'hi' ? 'ईमेल पता *' : 'Email Address *'}
                  </label>
                  <input
                    type="email"
                    required
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                    {lang === 'hi' ? 'विषय श्रेणी' : 'Topic Category'}
                  </label>
                  <select
                    value={contactTopic}
                    onChange={(e) => setContactTopic(e.target.value)}
                    className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                  >
                    <option value="rate-correction">
                      {lang === 'hi' ? 'DA / MDM / वेतन दर सुधार' : 'DA / MDM / Pay Rate Update'}
                    </option>
                    <option value="circular-request">
                      {lang === 'hi' ? 'नया विभागीय परिपत्र या गाइड अनुरोध' : 'New Rajasthan Circular or Guide Request'}
                    </option>
                    <option value="tool-suggestion">
                      {lang === 'hi' ? 'टूल सुझाव या त्रुटि रिपोर्ट' : 'Tool Suggestion or Bug Report'}
                    </option>
                    <option value="privacy-legal">
                      {lang === 'hi' ? 'गोपनीयता / विज्ञापन / कानूनी प्रश्न' : 'Privacy, Advertising, or Legal Inquiry'}
                    </option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                    {lang === 'hi' ? 'विस्तृत संदेश *' : 'Message Details *'}
                  </label>
                  <textarea
                    required
                    minLength={10}
                    maxLength={1000}
                    rows={4}
                    value={contactMessage}
                    onChange={(e) => setContactMessage(e.target.value)}
                    placeholder={
                      lang === 'hi'
                        ? 'संबंधित पृष्ठ, परिपत्र संख्या या सुझाव लिखें (कृपया गोपनीय पासवर्ड या आधार न लिखें)...'
                        : 'Share the page URL, official order number, or feedback (please do not share passwords or personal IDs)...'
                    }
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    className="inline-flex h-10 items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-5 text-xs font-bold text-white transition-opacity hover:opacity-90 dark:text-slate-950"
                  >
                    <Send className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{lang === 'hi' ? 'संदेश तैयार करें' : 'Prepare Editorial Message'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </article>
    </div>
  );
}
