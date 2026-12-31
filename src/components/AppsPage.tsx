import { useEffect, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Calculator,
  Calendar,
  CheckCircle2,
  ChevronDown,
  CloudOff,
  DatabaseBackup,
  Download,
  FileSpreadsheet,
  Lock,
  Share2,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Utensils,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';
import type { Language } from '../types/portal';
import {
  getPortalsHref,
  getSubdomainHref,
  getWorkspaceHref,
  isPlainLeftClick,
} from '../utils/routes';
import {
  BRAND_LOGO_PATH,
  DEFAULT_SITE_ORIGIN,
  TELEGRAM_GROUP_URL,
} from '../utils/siteConstants';
import { Telegram3DIcon } from './SocialShareBar';

interface AppsPageProps {
  lang: Language;
  onNavigatePath: (href: string) => void;
  onOpenBackupModal?: () => void;
}

const WAITLIST_STORAGE_KEY = 'shalasahayak_playstore_waitlist_v1';

export function AppsPage({ lang, onNavigatePath, onOpenBackupModal }: AppsPageProps) {
  const isHi = lang === 'hi';
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const isOnline = useOnlineStatus();

  const [showGuideModal, setShowGuideModal] = useState(false);
  const [phoneTab, setPhoneTab] = useState<'mdm' | 'salary' | 'shivira'>('mdm');
  const [notifyInput, setNotifyInput] = useState('');
  const [notifyError, setNotifyError] = useState('');
  const [notifySaved, setNotifySaved] = useState(() => {
    try {
      return Boolean(localStorage.getItem(WAITLIST_STORAGE_KEY));
    } catch {
      return false;
    }
  });

  // Sync MobileApplication JSON-LD for Google Search & App Rich Results
  useEffect(() => {
    const schema = {
      '@context': 'https://schema.org',
      '@type': 'MobileApplication',
      '@id': `${DEFAULT_SITE_ORIGIN}/apps#mobileapp`,
      name: 'ShalaSahayak — Rajasthan School & MDM Mobile App (PWA)',
      operatingSystem: 'Android, iOS, Windows, ChromeOS',
      applicationCategory: 'EducationalApplication',
      url: `${DEFAULT_SITE_ORIGIN}/apps`,
      image: `${DEFAULT_SITE_ORIGIN}/assets/icon-512.png`,
      inLanguage: ['en-IN', 'hi-IN'],
      description:
        'Offline-first mobile web app (PWA) for Rajasthan government teachers: daily 4-number MDM & Bal Gopal entry, stock register, monthly UC/bills, DA 60–63% & GA-55 calculators, Shivira calendar, and local private backups.',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'INR',
      },
      publisher: {
        '@type': 'Organization',
        name: 'ShalaSahayak',
        url: DEFAULT_SITE_ORIGIN,
      },
    };
    let el = document.getElementById('ld-mobile-app') as HTMLScriptElement | null;
    if (!el) {
      el = document.createElement('script');
      el.type = 'application/ld+json';
      el.id = 'ld-mobile-app';
      document.head.appendChild(el);
    }
    el.textContent = JSON.stringify(schema);
    return () => {
      document.getElementById('ld-mobile-app')?.remove();
    };
  }, []);

  const handleNav = (href: string) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (isPlainLeftClick(e)) {
      e.preventDefault();
      onNavigatePath(href);
    }
  };

  const handleInstallClick = async () => {
    if (isInstallable) {
      const outcome = await install();
      if (outcome === 'unavailable') setShowGuideModal(true);
    } else {
      setShowGuideModal(true);
    }
  };

  const handleNotifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = notifyInput.trim();
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned);
    const isPhone = /^[6-9]\d{9}$/.test(cleaned.replace(/\D/g, ''));
    if (!isEmail && !isPhone) {
      setNotifyError(
        isHi
          ? 'कृपया सही ईमेल या 10 अंकों का मोबाइल नंबर लिखें।'
          : 'Please enter a valid email address or 10-digit mobile number.'
      );
      return;
    }
    setNotifyError('');
    try {
      localStorage.setItem(
        WAITLIST_STORAGE_KEY,
        JSON.stringify({ contact: cleaned, savedAt: new Date().toISOString() })
      );
    } catch {
      // Ignore storage error
    }
    setNotifySaved(true);
    setNotifyInput('');
  };

  const features = [
    {
      icon: <Utensils className="h-5 w-5" aria-hidden="true" />,
      bg: 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300',
      titleEn: 'Daily 4-Number MDM & Bal Gopal Entry',
      titleHi: 'रोज़ बस 4 संख्याएँ — MDM व बाल गोपाल गणना',
      descEn:
        'Enter class-wise student attendance and beneficiary counts once. Automatically computes wheat/rice grams, cooking cost, spices, and Bal Gopal milk powder.',
      descHi:
        'दैनिक उपस्थिति दर्ज करते ही गेहूँ/चावल, कुकिंग कॉस्ट, मसाले व बाल गोपाल दूध पाउडर की सटीक गणना स्वतः तैयार होती है।',
    },
    {
      icon: <FileSpreadsheet className="h-5 w-5" aria-hidden="true" />,
      bg: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
      titleEn: 'Auto Stock Register, Monthly Bills & UC',
      titleHi: 'स्वतः स्टॉक रजिस्टर, मासिक बिल व UC PDF',
      descEn:
        'Tracks opening/closing inventory balances, generates monthly PM POSHAN summaries, expenditure bills, and print-ready Utilization Certificates (UC).',
      descHi:
        'प्रारंभिक व शेष स्टॉक अपने आप अपडेट होता है। महीने के अंत में 1 टैप में बिल व उपयोगिता प्रमाण-पत्र (UC) PDF तैयार करें।',
    },
    {
      icon: <CloudOff className="h-5 w-5" aria-hidden="true" />,
      bg: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300',
      titleEn: '100% Offline Ready for Rural Schools',
      titleHi: 'इंटरनेट बिना भी काम करे (ऑफ़लाइन सपोर्ट)',
      descEn:
        'Works reliably inside remote villages with low network. Installed app shell and saved records stay accessible without constant mobile data.',
      descHi:
        'कम नेटवर्क वाले ग्रामीण विद्यालयों में भी बिना रुकावट चले। मुख्य टूल और आपका सहेजा डेटा ऑफ़लाइन उपलब्ध रहता है।',
    },
    {
      icon: <Lock className="h-5 w-5" aria-hidden="true" />,
      bg: 'bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300',
      titleEn: 'Private Local Storage — Zero Server Upload',
      titleHi: 'पूर्ण गोपनीयता — डेटा केवल आपके फ़ोन में',
      descEn:
        'No login or password needed. Every school register, salary calculation, and stock sheet stays strictly inside your device storage with zero server PII.',
      descHi:
        'कोई लॉगिन या पासवर्ड नहीं। आपके विद्यालय का रिकॉर्ड केवल आपके मोबाइल में सुरक्षित रहता है, किसी बाहरी सर्वर पर अपलोड नहीं होता।',
    },
    {
      icon: <DatabaseBackup className="h-5 w-5" aria-hidden="true" />,
      bg: 'bg-violet-50 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300',
      titleEn: '1-Tap Backup to WhatsApp or Google Drive',
      titleHi: 'WhatsApp / Google Drive पर 1-टैप बैकअप',
      descEn:
        'Export a single JSON Master Backup anytime and share it to your own WhatsApp Saved Messages or Google Drive before changing phones.',
      descHi:
        'फ़ोन बदलने से पहले मास्टर बैकअप फ़ाइल डाउनलोड कर अपने WhatsApp या Google Drive में सुरक्षित सहेज सकते हैं।',
    },
    {
      icon: <Calculator className="h-5 w-5" aria-hidden="true" />,
      bg: 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300',
      titleEn: 'All Calculators, Forms & Portals Inside',
      titleHi: 'सभी कैलकुलेटर, प्रपत्र व पोर्टल एक ऐप में',
      descEn:
        'Instant access to DA 60%–63% arrears, 8th CPC, MACP 9-18-27, GA-55 income tax, Timetable Maker, Shivira 2026-27, and 11 official portals.',
      descHi:
        'DA एरियर, 8वां वेतन, MACP 9-18-27, आयकर GA-55, टाइम टेबल, शिविरा पंचांग और सभी 11 आधिकारिक पोर्टल एक ही होम-स्क्रीन आइकन में।',
    },
  ];

  const faqs = [
    {
      qEn: 'Is ShalaSahayak PWA free and safe to install on Android & iPhone?',
      qHi: 'क्या शाला सहायक मोबाइल ऐप (PWA) निःशुल्क व सुरक्षित है?',
      aEn: 'Yes. It is 100% free, requires less than 2 MB of storage, asks for zero invasive permissions, and runs directly inside Chrome/Safari sandbox security.',
      aHi: 'हाँ। यह पूरी तरह निःशुल्क है, केवल 1–2 MB जगह लेता है, कोई अनावश्यक अनुमति नहीं माँगता और आपके ब्राउज़र की सुरक्षा में चलता है।',
    },
    {
      qEn: 'How is the PWA different from the upcoming Google Play Store App?',
      qHi: 'PWA ऐप और आने वाले Play Store Android ऐप में क्या अंतर है?',
      aEn: 'The PWA works right now on Android, iPhone, and Desktop with offline caching and local storage. The upcoming native Google Play Store APK will add push notifications for new DA/Shivira orders, PDF vault reminders, and automated local backup scheduling.',
      aHi: 'PWA ऐप अभी Android, iPhone और कंप्यूटर पर तुरंत इंस्टॉल कर सकते हैं। आने वाले Play Store ऐप में नए DA/शिविरा आदेश की पुश सूचना, PDF वॉल्ट और ऑटो-बैकअप जैसी सुविधाएँ जुड़ेंगी।',
    },
    {
      qEn: 'Where is my MDM stock and school register data stored?',
      qHi: 'मेरा MDM स्टॉक और स्कूल रिकॉर्ड डेटा कहाँ सेव होता है?',
      aEn: 'All records stay strictly on your own phone inside browser local storage. We recommend taking a weekly Master Backup file and storing it in your own Google Drive or WhatsApp.',
      aHi: 'सारा डेटा केवल आपके मोबाइल के लोकल स्टोरेज में सुरक्षित रहता है। सुरक्षा हेतु हर सप्ताह मास्टर बैकअप लेकर अपने Google Drive या WhatsApp में रखें।',
    },
    {
      qEn: 'Is ShalaSahayak an official Rajasthan Government app?',
      qHi: 'क्या शाला सहायक कोई सरकारी पोर्टल/ऐप है?',
      aEn: 'No. ShalaSahayak is an independent educator-built utility platform. Always cross-check final bills, UCs, and calculations against official Finance Department & Education Department circulars before submission.',
      aHi: 'नहीं। शाला सहायक शिक्षकों की सहायता हेतु एक स्वतंत्र डिजिटल प्लेटफ़ॉर्म है। अंतिम बिल व UC जमा करने से पहले विभागीय परिपत्र से अवश्य मिलान करें।',
    },
  ];

  return (
    <div className="mx-auto w-full max-w-full px-4 pb-12 pt-5 sm:px-7 lg:px-10">
      {/* 1. HERO: ShalaSahayak Mobile App & PWA Showcase */}
      <section className="welcome-pastel-card overflow-hidden rounded-3xl p-6 sm:p-8 lg:p-10">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="mb-3 flex flex-wrap items-center gap-2.5 text-xs font-semibold text-[#334155] dark:text-blue-200/85">
              <img
                src={BRAND_LOGO_PATH}
                alt="ShalaSahayak"
                width={26}
                height={26}
                className="h-6.5 w-6.5 rounded-lg bg-white object-contain shadow-xs"
              />
              <span>{isHi ? 'शाला सहायक मोबाइल ऐप · ऑफ़लाइन PWA' : 'ShalaSahayak Mobile App · Offline PWA'}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                {isOnline ? (
                  <>
                    <Wifi className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                    <span>{isHi ? 'ऑनलाइन' : 'Online'}</span>
                  </>
                ) : (
                  <>
                    <WifiOff className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                    <span>{isHi ? 'ऑफ़लाइन मोड' : 'Offline Mode'}</span>
                  </>
                )}
              </span>
            </div>

            <h1 className="text-balance text-[28px] font-bold leading-[1.16] tracking-tight text-[#111827] sm:text-[38px] lg:text-[42px] dark:text-white">
              {isHi
                ? 'आपके विद्यालय का पूरा कार्यालय अब आपकी जेब में — निःशुल्क मोबाइल ऐप'
                : 'Your entire Rajasthan school office in your pocket — install free'}
            </h1>
            <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-[#334155] sm:text-base dark:text-slate-300">
              {isHi
                ? 'रोज़ बस 4 संख्याएँ भरकर MDM व बाल गोपाल गणना, स्वतः स्टॉक रजिस्टर, मासिक बिल/UC, DA एरियर, GA-55 आयकर व शिविरा पंचांग — बिना इंटरनेट भी चले और डेटा केवल आपके फ़ोन में सुरक्षित रहे।'
                : 'Offline-first mobile app for Rajasthan teachers & Poshahar Prabhari: daily 4-number MDM & Bal Gopal entry, auto stock register, monthly bills/UC, DA arrears, GA-55 tax, and Shivira 2026-27 — 100% private on your phone.'}
            </p>

            {/* Primary Install Actions: PWA Download + Play Store Coming Soon */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              {isInstalled ? (
                <div className="inline-flex h-12 items-center gap-2 rounded-full bg-emerald-600 px-6 text-sm font-bold text-white shadow-sm">
                  <CheckCircle2 className="h-4.5 w-4.5" aria-hidden="true" />
                  <span>{isHi ? 'ऐप पहले से इंस्टॉल है' : 'App Installed on Device'}</span>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleInstallClick}
                  className="inline-flex h-12 items-center gap-2.5 rounded-full bg-[#111827] px-6 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#1e293b] dark:bg-[#fde785] dark:text-[#111827] dark:hover:bg-[#fce064]"
                >
                  <Download className="h-4.5 w-4.5" aria-hidden="true" />
                  <span>
                    {isInstallable
                      ? isHi
                        ? 'PWA ऐप अभी इंस्टॉल करें'
                        : 'Install PWA App Now'
                      : isIOS
                        ? isHi
                          ? 'iPhone पर जोड़ें (गाइड)'
                          : 'Add to iPhone Home Screen'
                        : isHi
                          ? 'मोबाइल ऐप इंस्टॉल करें (PWA)'
                          : 'Download / Install PWA App'}
                  </span>
                </button>
              )}

              <a
                href="#play-store-coming-soon"
                className="inline-flex h-12 items-center gap-2.5 rounded-full border border-[#111827]/20 bg-white px-5 text-sm font-semibold text-[#111827] transition-colors hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-900 dark:text-white dark:hover:bg-slate-800"
              >
                <Smartphone className="h-4.5 w-4.5 text-[var(--accent-primary)]" aria-hidden="true" />
                <span>{isHi ? 'Google Play Store — जल्द आ रहा है' : 'Play Store App — Coming Soon'}</span>
              </a>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-[#475569] dark:text-slate-300">
              <span>{isHi ? 'साइज़: < 2 MB' : 'Size: < 2 MB'}</span>
              <span aria-hidden="true">·</span>
              <span>{isHi ? '100% विज्ञापन-मुक्त डेटा सुरक्षा' : 'Zero Server PII'}</span>
              <span aria-hidden="true">·</span>
              <span>{isHi ? 'Android, iPhone व Desktop' : 'Android, iOS & Desktop'}</span>
              <span aria-hidden="true">·</span>
              <span>{isHi ? 'द्विभाषी हिंदी / English' : 'Bilingual HI / EN'}</span>
            </div>
          </div>

          {/* Right: Interactive Dual-Screen Phone UI Preview (Authentic ShalaSahayak Screens) */}
          <div className="lg:col-span-5">
            <div className="mx-auto max-w-sm rounded-[2.25rem] border-[6px] border-[#0f172a] bg-white p-3 shadow-2xl dark:border-slate-700 dark:bg-slate-900">
              {/* Phone Top Notch */}
              <div className="mx-auto mb-2.5 h-1.5 w-16 rounded-full bg-slate-200 dark:bg-slate-700" />

              {/* Mini Brand Bar */}
              <div className="flex items-center justify-between rounded-2xl bg-[#f4f6fc] px-3 py-2 dark:bg-slate-800">
                <div className="flex items-center gap-2">
                  <img
                    src={BRAND_LOGO_PATH}
                    alt="ShalaSahayak App"
                    width={24}
                    height={24}
                    className="h-6 w-6 rounded-lg bg-white object-contain"
                  />
                  <div>
                    <p className="text-xs font-bold leading-none text-[#111827] dark:text-white">
                      ShalaSahayak
                    </p>
                    <p className="mt-0.5 text-[10px] text-slate-500 dark:text-slate-400">
                      {isHi ? 'ऑफ़लाइन स्कूल ऐप' : 'Offline School App'}
                    </p>
                  </div>
                </div>
                <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                  {isHi ? 'सुरक्षित' : 'Local'}
                </span>
              </div>

              {/* Interactive Screen Switcher Tabs */}
              <div className="mt-2.5 grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
                {(
                  [
                    { id: 'mdm', en: 'MDM Entry', hi: 'MDM प्रविष्टि' },
                    { id: 'salary', en: 'DA / Pay', hi: 'DA / वेतन' },
                    { id: 'shivira', en: 'Shivira', hi: 'शिविरा' },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setPhoneTab(t.id)}
                    className={`rounded-lg py-1.5 text-[10.5px] font-bold transition-colors ${
                      phoneTab === t.id
                        ? 'bg-white text-[var(--accent-primary)] shadow-2xs dark:bg-slate-900'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {isHi ? t.hi : t.en}
                  </button>
                ))}
              </div>

              {/* Active Screen Content */}
              <div className="mt-3 min-h-[210px] space-y-2.5 rounded-2xl border border-slate-100 bg-slate-50/70 p-3 dark:border-slate-700/70 dark:bg-slate-800/50">
                {phoneTab === 'mdm' && (
                  <>
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-bold text-[#111827] dark:text-white">
                        {isHi ? 'दैनिक पोषाहार (4 संख्याएँ)' : 'Daily PM POSHAN (4 Inputs)'}
                      </p>
                      <Utensils className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-[11px]">
                      <div className="rounded-xl bg-white p-2 dark:bg-slate-900">
                        <span className="block text-[10px] text-slate-500">{isHi ? 'कक्षा 1–5' : 'Class 1–5'}</span>
                        <span className="font-mono-tabular text-sm font-bold text-[#111827] dark:text-white">68</span>
                      </div>
                      <div className="rounded-xl bg-white p-2 dark:bg-slate-900">
                        <span className="block text-[10px] text-slate-500">{isHi ? 'कक्षा 6–8' : 'Class 6–8'}</span>
                        <span className="font-mono-tabular text-sm font-bold text-[#111827] dark:text-white">54</span>
                      </div>
                    </div>
                    <div className="space-y-1.5 rounded-xl bg-white p-2.5 text-[11px] dark:bg-slate-900">
                      <div className="flex justify-between">
                        <span className="text-slate-600 dark:text-slate-300">{isHi ? 'गेहूँ/चावल खपत' : 'Grain Required'}</span>
                        <span className="font-mono-tabular font-bold text-emerald-700 dark:text-emerald-400">14.90 kg</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600 dark:text-slate-300">{isHi ? 'बाल गोपाल दूध पाउडर' : 'Milk Powder'}</span>
                        <span className="font-mono-tabular font-bold text-indigo-700 dark:text-indigo-300">2.11 kg</span>
                      </div>
                    </div>
                    <a
                      href="/mdm-pm-poshan-calculator"
                      onClick={handleNav('/mdm-pm-poshan-calculator')}
                      className="flex h-8 w-full items-center justify-center rounded-xl bg-[#111827] text-[11px] font-bold text-white dark:bg-[#fde785] dark:text-[#111827]"
                    >
                      {isHi ? 'MDM कैलकुलेटर खोलें →' : 'Open MDM Calculator →'}
                    </a>
                  </>
                )}

                {phoneTab === 'salary' && (
                  <>
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-bold text-[#111827] dark:text-white">
                        {isHi ? 'DA 60% → 63% एरियर' : 'DA 60% → 63% Arrear'}
                      </p>
                      <Calculator className="h-3.5 w-3.5 text-indigo-600" aria-hidden="true" />
                    </div>
                    <div className="space-y-1.5 rounded-xl bg-white p-2.5 text-[11px] dark:bg-slate-900">
                      <div className="flex justify-between">
                        <span className="text-slate-600 dark:text-slate-300">{isHi ? 'मूल वेतन (L-10)' : 'Basic Pay (L-10)'}</span>
                        <span className="font-mono-tabular font-bold text-[#111827] dark:text-white">₹42,600</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600 dark:text-slate-300">{isHi ? 'अंतर (+3% DA/माह)' : 'Diff (+3% DA/mo)'}</span>
                        <span className="font-mono-tabular font-bold text-emerald-700 dark:text-emerald-400">₹1,278</span>
                      </div>
                      <div className="flex justify-between border-t border-slate-100 pt-1.5 dark:border-slate-800">
                        <span className="font-semibold text-slate-700 dark:text-slate-200">{isHi ? 'GA-55 व IFMS रेडी' : 'GA-55 & IFMS Ready'}</span>
                        <span className="font-bold text-indigo-600 dark:text-indigo-400">PDF</span>
                      </div>
                    </div>
                    <a
                      href={getWorkspaceHref('calculators-hub')}
                      onClick={handleNav(getWorkspaceHref('calculators-hub'))}
                      className="flex h-8 w-full items-center justify-center rounded-xl bg-[#111827] text-[11px] font-bold text-white dark:bg-[#fde785] dark:text-[#111827]"
                    >
                      {isHi ? 'सभी कैलकुलेटर →' : 'All Calculators →'}
                    </a>
                  </>
                )}

                {phoneTab === 'shivira' && (
                  <>
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-bold text-[#111827] dark:text-white">
                        {isHi ? 'शिविरा पंचांग 2026-27' : 'Shivira Panchang 2026-27'}
                      </p>
                      <Calendar className="h-3.5 w-3.5 text-teal-600" aria-hidden="true" />
                    </div>
                    <div className="space-y-1.5 rounded-xl bg-white p-2.5 text-[11px] dark:bg-slate-900">
                      <div className="flex justify-between">
                        <span className="text-slate-600 dark:text-slate-300">{isHi ? 'कुल कार्य दिवस' : 'Working Days'}</span>
                        <span className="font-mono-tabular font-bold text-[#111827] dark:text-white">220+</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600 dark:text-slate-300">{isHi ? 'नो बैग डे (शनिवार)' : 'No Bag Day'}</span>
                        <span className="font-bold text-teal-700 dark:text-teal-400">{isHi ? 'साप्ताहिक' : 'Weekly'}</span>
                      </div>
                    </div>
                    <a
                      href={getSubdomainHref('shivira')}
                      onClick={handleNav(getSubdomainHref('shivira'))}
                      className="flex h-8 w-full items-center justify-center rounded-xl bg-[#111827] text-[11px] font-bold text-white dark:bg-[#fde785] dark:text-[#111827]"
                    >
                      {isHi ? 'शिविरा पंचांग खोलें →' : 'Open Shivira →'}
                    </a>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. KEY FEATURES (Inspired by best offline Rajasthan MDM & school apps, built in ShalaSahayak UI) */}
      <section aria-labelledby="app-features-heading" className="mt-10">
        <div className="mb-5 border-b border-[var(--border-subtle)] pb-3">
          <h2 id="app-features-heading" className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            {isHi
              ? 'शिक्षकों व पोषाहार प्रभारियों के लिए विशेष सुविधाएँ'
              : 'Built for Daily Rajasthan School & MDM Workflows'}
          </h2>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            {isHi
              ? 'ग्रामीण विद्यालयों की वास्तविक आवश्यकताओं के अनुसार सरल, ऑफ़लाइन-सक्षम और सुरक्षित डिज़ाइन।'
              : 'Simple, fast, offline-capable tools designed around real school registers, stock records, and monthly billing.'}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <div
              key={f.titleEn}
              className="flex flex-col rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)]"
            >
              <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${f.bg}`}>
                {f.icon}
              </span>
              <h3 className="mt-4 text-base font-bold text-[var(--text-primary)]">
                {isHi ? f.titleHi : f.titleEn}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                {isHi ? f.descHi : f.descEn}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. PWA vs UPCOMING PLAY STORE APP COMPARISON TABLE */}
      <section aria-labelledby="app-compare-heading" className="mt-10 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)] sm:p-7">
        <h2 id="app-compare-heading" className="mb-4 text-xl font-bold tracking-tight text-[var(--text-primary)]">
          {isHi ? 'PWA मोबाइल ऐप बनाम Play Store Android ऐप' : 'Installable PWA vs Upcoming Google Play Store App'}
        </h2>
        <div className="ss-blog-table-wrap">
          <table className="ss-blog-table">
            <thead>
              <tr>
                <th>{isHi ? 'सुविधा' : 'Feature'}</th>
                <th>{isHi ? 'ShalaSahayak PWA (अभी उपलब्ध)' : 'ShalaSahayak PWA (Available Now)'}</th>
                <th>{isHi ? 'Play Store Android ऐप (जल्द)' : 'Play Store App (Coming Soon)'}</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>{isHi ? 'उपलब्धता' : 'Availability'}</td>
                <td className="font-semibold text-emerald-700 dark:text-emerald-400">
                  {isHi ? 'तुरंत इंस्टॉल करें (Android / iOS / PC)' : 'Install Now (Android / iOS / PC)'}
                </td>
                <td>{isHi ? 'विकास एवं परीक्षण चरण में' : 'In Development & Testing'}</td>
              </tr>
              <tr>
                <td>{isHi ? 'स्टोरेज साइज़' : 'Storage Footprint'}</td>
                <td>{isHi ? '< 2 MB (हल्का व तेज़)' : '< 2 MB (Ultra-light)'}</td>
                <td>{isHi ? '~15–20 MB (नेटिव APK)' : '~15–20 MB (Native APK)'}</td>
              </tr>
              <tr>
                <td>{isHi ? 'ऑफ़लाइन उपयोग' : 'Offline Access'}</td>
                <td>{isHi ? 'हाँ (मुख्य टूल्स व सहेजा डेटा)' : 'Yes (Cached shell & local data)'}</td>
                <td>{isHi ? 'हाँ (पूर्ण ऑफ़लाइन SQLite)' : 'Yes (Full offline database)'}</td>
              </tr>
              <tr>
                <td>{isHi ? 'डेटा गोपनीयता' : 'Data Privacy'}</td>
                <td>{isHi ? '100% आपके फ़ोन पर सुरक्षित' : '100% Local on your device'}</td>
                <td>{isHi ? '100% लोकल + वैकल्पिक Drive बैकअप' : '100% Local + optional Drive backup'}</td>
              </tr>
              <tr>
                <td>{isHi ? 'नए DA / शिविरा नोटिफिकेशन' : 'Push Order Alerts'}</td>
                <td>{isHi ? 'Telegram चैनल द्वारा' : 'Via Telegram Channel'}</td>
                <td>{isHi ? 'सीधे मोबाइल पुश नोटिफिकेशन' : 'Native push notifications'}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* 4. GOOGLE PLAY STORE COMING SOON & EARLY ACCESS CARD */}
      <section
        id="play-store-coming-soon"
        aria-labelledby="playstore-heading"
        className="mt-10 rounded-3xl border border-[#fde68a] bg-[#fffbeb] p-6 sm:p-8 dark:border-amber-700/60 dark:bg-amber-950/25"
      >
        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#92400e] dark:text-amber-300">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>{isHi ? 'जल्द आ रहा है · Google Play Store' : 'Coming Soon · Google Play Store'}</span>
            </div>
            <h2 id="playstore-heading" className="mt-2 text-2xl font-bold tracking-tight text-[#111827] dark:text-amber-100">
              {isHi
                ? 'ShalaSahayak फुल-फ़्लेज्ड Android ऐप (Play Store) — लॉन्च सूचना पाएँ'
                : 'Full-Fledged ShalaSahayak Android App on Google Play Store'}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#451a03] dark:text-amber-100/85">
              {isHi
                ? 'आने वाले Play Store संस्करण में पूर्ण ऑफ़लाइन MDM/बाल गोपाल रजिस्टर, वार्षिक रिपोर्ट एक-टैप PDF, ऑटो Google Drive बैकअप और तुरंत DA/आदेश नोटिफिकेशन मिलेंगे। तब तक ऊपर से PWA ऐप इंस्टॉल करके सभी टूल्स का तुरंत उपयोग करें।'
                : 'The full native Android release on Google Play will bring offline MDM & Bal Gopal stock registers, 1-tap annual reports, scheduled backups, and instant order alerts. Use the free PWA above right now while we finalize Play Store review.'}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <a
                href={TELEGRAM_GROUP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center gap-2 rounded-full bg-[#111827] px-5 text-xs font-bold text-white transition-colors hover:bg-[#1e293b] dark:bg-[#fde785] dark:text-[#111827]"
              >
                <Telegram3DIcon className="h-4 w-4" />
                <span>{isHi ? 'लॉन्च अपडेट के लिए Telegram जुड़ें' : 'Join Telegram for Launch Alert'}</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              {onOpenBackupModal && (
                <button
                  type="button"
                  onClick={onOpenBackupModal}
                  className="inline-flex h-10 items-center gap-2 rounded-full border border-[#111827]/20 bg-white px-4 text-xs font-semibold text-[#111827] hover:bg-slate-50 dark:border-amber-500/40 dark:bg-slate-900 dark:text-amber-100"
                >
                  <DatabaseBackup className="h-4 w-4" aria-hidden="true" />
                  <span>{isHi ? 'मास्टर बैकअप खोलें' : 'Open Master Backup'}</span>
                </button>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-[#fde68a] bg-white p-5 shadow-xs lg:col-span-5 dark:border-amber-800/60 dark:bg-slate-900">
            <h3 className="text-sm font-bold text-[var(--text-primary)]">
              {isHi ? 'Play Store लॉन्च रिमाइंडर सेव करें' : 'Save Your Early-Access Reminder'}
            </h3>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              {isHi
                ? 'आपके डिवाइस पर सहेजा जाएगा ताकि आप रिलीज़ अपडेट न चूकें।'
                : 'Saved locally on your device — zero spam, zero server tracking.'}
            </p>
            {notifySaved ? (
              <div className="mt-4 flex items-start gap-2 rounded-xl bg-emerald-50 p-3 text-xs font-semibold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  {isHi
                    ? 'धन्यवाद! आपकी प्राथमिकता सहेजी गई है। Play Store लिंक सबसे पहले Telegram चैनल (@shalasahayakin) पर साझा किया जाएगा।'
                    : 'Saved! We will announce the official Google Play Store link first on our Telegram channel (@shalasahayakin).'}
                </span>
              </div>
            ) : (
              <form onSubmit={handleNotifySubmit} className="mt-3 space-y-2.5">
                <input
                  type="text"
                  value={notifyInput}
                  onChange={(e) => setNotifyInput(e.target.value)}
                  placeholder={isHi ? 'ईमेल या 10-अंकीय मोबाइल नंबर' : 'Email or 10-digit mobile number'}
                  aria-label={isHi ? 'संपर्क ईमेल या मोबाइल' : 'Email or mobile number'}
                  className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                />
                {notifyError && <p className="text-xs font-medium text-red-600">{notifyError}</p>}
                <button
                  type="submit"
                  className="h-10 w-full rounded-xl bg-[var(--accent-primary)] text-xs font-bold text-white transition-colors hover:opacity-95"
                >
                  {isHi ? 'मुझे सूचित करें' : 'Notify Me on Launch'}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* 5. QUICK INSTALL STEPS + LINKS */}
      <section className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--tile-shadow)]">
          <h2 className="text-lg font-bold text-[var(--text-primary)]">
            {isHi ? 'Android (Chrome) में इंस्टॉल करने के 3 चरण' : 'How to Install on Android (Chrome)'}
          </h2>
          <ol className="mt-3 space-y-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
            <li>
              <strong className="text-[var(--text-primary)]">{isHi ? 'चरण 1:' : 'Step 1:'}</strong>{' '}
              {isHi
                ? 'ऊपर दिए गए "PWA ऐप इंस्टॉल करें" बटन पर टैप करें।'
                : 'Tap the "Install PWA App" button above.'}
            </li>
            <li>
              <strong className="text-[var(--text-primary)]">{isHi ? 'चरण 2:' : 'Step 2:'}</strong>{' '}
              {isHi
                ? 'बटन न दिखे तो Chrome के दाएँ कोने में ⋮ (तीन बिंदु) खोलें।'
                : 'Or open the ⋮ menu in the top-right corner of Chrome.'}
            </li>
            <li>
              <strong className="text-[var(--text-primary)]">{isHi ? 'चरण 3:' : 'Step 3:'}</strong>{' '}
              {isHi
                ? '"Install app" या "Add to Home screen" चुनें।'
                : 'Select "Install app" or "Add to Home screen".'}
            </li>
          </ol>
        </div>

        <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--tile-shadow)]">
          <h2 className="text-lg font-bold text-[var(--text-primary)]">
            {isHi ? 'iPhone / iPad (Safari) में इंस्टॉल करने के 3 चरण' : 'How to Install on iPhone / iPad (Safari)'}
          </h2>
          <ol className="mt-3 space-y-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
            <li>
              <strong className="text-[var(--text-primary)]">{isHi ? 'चरण 1:' : 'Step 1:'}</strong>{' '}
              {isHi
                ? 'Safari ब्राउज़र में shalasahayak.in/apps खोलें।'
                : 'Open shalasahayak.in/apps inside Safari.'}
            </li>
            <li>
              <strong className="text-[var(--text-primary)]">{isHi ? 'चरण 2:' : 'Step 2:'}</strong>{' '}
              {isHi
                ? 'नीचे दिए गए Share (तीर वाले) आइकन पर टैप करें।'
                : 'Tap the Share icon at the bottom of Safari.'}
            </li>
            <li>
              <strong className="text-[var(--text-primary)]">{isHi ? 'चरण 3:' : 'Step 3:'}</strong>{' '}
              {isHi
                ? 'नीचे स्क्रॉल करके "Add to Home Screen" चुनें।'
                : 'Scroll down and tap "Add to Home Screen".'}
            </li>
          </ol>
        </div>
      </section>

      {/* 6. COLLAPSIBLE BILINGUAL FAQ */}
      <section aria-labelledby="apps-faq-heading" className="mt-10 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)] sm:p-7">
        <h2 id="apps-faq-heading" className="mb-4 text-xl font-bold tracking-tight text-[var(--text-primary)]">
          {isHi ? 'अक्सर पूछे जाने वाले प्रश्न (FAQ)' : 'Frequently Asked Questions'}
        </h2>
        <div className="space-y-2.5">
          {faqs.map((faq) => (
            <details
              key={faq.qEn}
              className="group rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/50 px-4 py-3"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-bold text-[var(--text-primary)]">
                <span>{isHi ? faq.qHi : faq.qEn}</span>
                <ChevronDown className="h-4 w-4 shrink-0 text-[var(--text-muted)] transition-transform group-open:rotate-180" aria-hidden="true" />
              </summary>
              <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                {isHi ? faq.aHi : faq.aEn}
              </p>
            </details>
          ))}
        </div>
      </section>

      {/* 7. EXPLORE MORE LINKS */}
      <section className="mt-8 flex flex-wrap items-center gap-3">
        <a
          href="/mdm-pm-poshan-calculator"
          onClick={handleNav('/mdm-pm-poshan-calculator')}
          className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
        >
          <span>{isHi ? 'MDM पोषाहार कैलकुलेटर' : 'MDM Calculator'}</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
        <a
          href={getPortalsHref()}
          onClick={handleNav(getPortalsHref())}
          className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
        >
          <span>{isHi ? 'राज पोर्टल लॉन्चर' : 'Raj Portals Launcher'}</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
        <a
          href={getWorkspaceHref('calculators-hub')}
          onClick={handleNav(getWorkspaceHref('calculators-hub'))}
          className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
        >
          <span>{isHi ? 'सभी कैलकुलेटर' : 'All Calculators'}</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
        <a
          href={getWorkspaceHref('formats-hub')}
          onClick={handleNav(getWorkspaceHref('formats-hub'))}
          className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
        >
          <span>{isHi ? 'सभी प्रपत्र व फॉर्मेट' : 'All Official Formats'}</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </section>

      {/* Independent Disclaimer */}
      <p className="mt-6 flex items-start gap-2 text-xs text-[var(--text-muted)]">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
        <span>
          {isHi
            ? 'अस्वीकरण: शाला सहायक एक स्वतंत्र शैक्षिक यूटिलिटी प्लेटफ़ॉर्म है। यह किसी सरकारी विभाग का आधिकारिक ऐप नहीं है। अंतिम बिल व UC जमा करने से पूर्व विभागीय आदेशों से मिलान करें।'
            : 'Disclaimer: ShalaSahayak is an independent educator utility platform and is not an official government app. Always verify totals and formats against official department circulars before submission.'}
        </span>
      </p>

      {/* Guided Manual Install Modal (when browser blocks automatic prompt or on iOS) */}
      {showGuideModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="w-full max-w-md rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-[var(--text-primary)]">
                  {isHi ? 'होम स्क्रीन पर ऐप कैसे जोड़ें' : 'Add ShalaSahayak to Home Screen'}
                </h3>
                <p className="mt-1 text-xs text-[var(--text-muted)]">
                  {isHi ? 'केवल 10 सेकंड में ऐप की तरह उपयोग करें' : 'Use ShalaSahayak full-screen like a native app'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                aria-label={isHi ? 'बंद करें' : 'Close'}
                className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-[var(--bg-subtle)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-sm text-[var(--text-secondary)]">
              <div className="rounded-2xl bg-[var(--bg-canvas)] p-3.5">
                <p className="font-bold text-[var(--text-primary)]">
                  {isIOS ? 'iPhone / iPad (Safari):' : 'Android / Desktop (Chrome / Edge):'}
                </p>
                {isIOS ? (
                  <p className="mt-1.5 inline-flex flex-wrap items-center gap-1 leading-relaxed">
                    <span>{isHi ? '1. नीचे Share आइकन' : '1. Tap Share'}</span>
                    <Share2 className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
                    <span>{isHi ? 'दबाएँ → 2. "Add to Home Screen" चुनें → 3. "Add" पर टैप करें।' : '→ 2. Scroll to "Add to Home Screen" → 3. Tap "Add".'}</span>
                  </p>
                ) : (
                  <p className="mt-1.5 leading-relaxed">
                    {isHi
                      ? '1. ब्राउज़र के ऊपर दाएँ कोने में ⋮ मेनू खोलें → 2. "Install app" या "Add to Home screen" चुनें → 3. Confirm करें।'
                      : '1. Open the browser menu (⋮) in the top right → 2. Select "Install app" or "Add to Home screen" → 3. Confirm.'}
                  </p>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowGuideModal(false)}
              className="mt-5 h-10 w-full rounded-full bg-[#111827] text-sm font-bold text-white dark:bg-[#fde785] dark:text-[#111827]"
            >
              {isHi ? 'समझ गया' : 'Got It'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
