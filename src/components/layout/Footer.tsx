import { ArrowUpRight, FileDown, Heart, Languages, Sparkles } from 'lucide-react';
import { UI_COPY } from '../../data/i18n';
import { OFFICIAL_GOVT_PORTALS } from '../../data/toolDirectory';
import { PILLAR_TOPICS } from '../../data/topicalMap';
import { SUBDOMAINS } from '../../data/subdomains';
import type { Language, LegalSectionId, SubdomainId, WorkspaceToolId } from '../../types/portal';
import {
  getAppsHref,
  getClusterMapHref,
  getExplicitLocalePath,
  getLegalHref,
  getLocalizedPath,
  getPillarHref,
  getPortalsHref,
  getSubdomainHref,
  getTopicalMapHref,
  getWorkspaceHref,
  isPlainLeftClick,
} from '../../utils/routes';
import { APP_UPDATED_DATE, APP_VERSION } from '../../utils/appVersion';
import { BRAND_LOGO_PATH, TELEGRAM_GROUP_URL } from '../../utils/siteConstants';
import { SocialFollowPanel } from '../SocialFollowPanel';
import { Telegram3DIcon } from '../SocialShareBar';

export interface FooterProps {
  lang: Language;
  onSelectSubdomain: (id: SubdomainId) => void;
  onOpenWorkspace: (id: WorkspaceToolId) => void;
  onOpenLegal: (section: LegalSectionId) => void;
  onNavigatePath?: (href: string) => void;
  onSwitchLanguage?: (nextLang: Language) => void;
}

const FEATURED_TOOL_LINKS: Array<{
  id: WorkspaceToolId;
  en: string;
  hi: string;
}> = [
  { id: 'eighth-cpc', en: '8th CPC Salary Calculator', hi: '8वां वेतन कैलकुलेटर' },
  { id: 'da-orders-ifms', en: 'DA 60–63% & IFMS 3.0', hi: 'DA 60–63% व IFMS 3.0' },
  { id: 'formats-hub', en: '19 Official Rajasthan Forms', hi: '19 राजकीय PDF प्रपत्र' },
  { id: 'timetable', en: 'School Timetable Maker', hi: 'विद्यालय समय-सारणी मेकर' },
  { id: 'fixation', en: 'Salary Arrear & Fixation PDF', hi: 'वेतन एरियर व स्थिरीकरण PDF' },
  { id: 'ddo-budget-tracker', en: 'DDO Budget & Grant Tracker', hi: 'डीडीओ बजट एवं व्यय ट्रैकर' },
];

/**
 * Modern Architectural Footer:
 * - Clean slate-indigo layered surface matching the redesigned royal-indigo design system.
 * - Includes Join Telegram Group 3D CTA, explicit /en & /hi bilingual switcher,
 *   all 7 Authority Pillars, Popular Tools, Official Portals, Directory PDF, and clean legal/SEO links.
 */
export function Footer({
  lang,
  onSelectSubdomain,
  onOpenWorkspace,
  onOpenLegal,
  onNavigatePath,
  onSwitchLanguage,
}: FooterProps) {
  const isHi = lang === 'hi';
  const copy = UI_COPY[lang];
  const primaryDesks = SUBDOMAINS.filter((s) => s.id !== 'main');

  const toHref = (path: string) => getLocalizedPath(path, lang);

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (onNavigatePath && isPlainLeftClick(e)) {
      e.preventDefault();
      onNavigatePath(href);
    }
  };

  const handleExportDirectoryPdf = async () => {
    const { exportTablePdf } = await import('../../utils/pdfExport');
    exportTablePdf({
      lang,
      title: isHi
        ? 'शाला सहायक — राजस्थान विद्यालय पोर्टल एवं सबडोमेन निर्देशिका'
        : 'ShalaSahayak.in — Rajasthan School Portal & Subdomain Directory',
      subtitle: isHi
        ? 'शिक्षकों, संस्थाप्रधानों व पीईईओ कार्यालयों हेतु त्वरित संदर्भ सूची'
        : 'Quick Reference Sheet for Teachers, Principals & PEEO Offices',
      columns: isHi
        ? ['डेस्क / पोर्टल', 'यूआरएल / वेब पता', 'श्रेणी']
        : ['Desk / Portal', 'URL / Host', 'Category'],
      rows: [
        ...OFFICIAL_GOVT_PORTALS.map((p) => [
          p.name[lang],
          p.url,
          isHi ? 'आधिकारिक सरकारी पोर्टल' : 'Official Govt Portal',
        ]),
        ...primaryDesks.map((s) => [
          s.title[lang],
          s.host,
          isHi ? 'शाला सहायक डेस्क' : 'ShalaSahayak Desk',
        ]),
      ],
      notes: [
        isHi
          ? 'यह स्वतंत्र शैक्षणिक संदर्भ मंच है (आधिकारिक राजस्थान सरकार की वेबसाइट नहीं)। अंतिम प्रविष्टि आधिकारिक पोर्टल पर सत्यापित करें।'
          : 'Independent reference hub (not an official Rajasthan Government website). Verify submissions on official portals.',
      ],
      signatures: [],
      orientation: 'portrait',
      fileName: 'shalasahayak-portal-directory.pdf',
    });
  };

  return (
    <footer className="relative mt-8 overflow-hidden border-t border-slate-800/80 bg-gradient-to-b from-[#111827] via-[#0e1523] to-[#090e1a] text-slate-300 md:mt-10">
      {/* Subtle Top Hairline Accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#d5e3ff]/45 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 left-1/2 h-56 w-[640px] -translate-x-1/2 rounded-full bg-[#3b5bdb]/12 blur-3xl"
      />

      {/* MOBILE FOOTER: Compact Modern Card with Telegram CTA, Language Switch, Tribute & Version */}
      <div className="relative px-4 py-6 text-center md:hidden">
        <a
          href={TELEGRAM_GROUP_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-10 w-full max-w-xs items-center justify-center gap-2 rounded-xl border border-sky-400/35 bg-sky-500/15 px-4 text-xs font-bold text-white shadow-sm transition-colors hover:bg-sky-500/25"
        >
          <Telegram3DIcon className="h-5 w-5 shrink-0" />
          <span>{isHi ? 'टेलीग्राम ग्रुप से जुड़ें' : 'Join Telegram Group'}</span>
          <ArrowUpRight className="h-3.5 w-3.5 opacity-80" aria-hidden="true" />
        </a>

        <div className="mt-4 flex justify-center">
          <SocialFollowPanel lang={lang} compact />
        </div>

        <div className="mt-4 flex items-center justify-center gap-2">
          <a
            href={getExplicitLocalePath('/', 'en')}
            onClick={(e) => {
              if (onSwitchLanguage && isPlainLeftClick(e)) {
                e.preventDefault();
                onSwitchLanguage('en');
              }
            }}
            className={`rounded-full px-3 py-1 text-[11px] font-bold transition-colors ${
              !isHi
                ? 'bg-[#fde785] text-[#111827]'
                : 'border border-white/15 bg-white/5 text-slate-300'
            }`}
          >
            English (/en)
          </a>
          <a
            href={getExplicitLocalePath('/', 'hi')}
            onClick={(e) => {
              if (onSwitchLanguage && isPlainLeftClick(e)) {
                e.preventDefault();
                onSwitchLanguage('hi');
              }
            }}
            className={`rounded-full px-3 py-1 text-[11px] font-bold transition-colors ${
              isHi
                ? 'bg-[#fde785] text-[#111827]'
                : 'border border-white/15 bg-white/5 text-slate-300'
            }`}
          >
            हिंदी (/hi)
          </a>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-[11px] text-slate-400">
          {(
            [
              { id: 'about', label: copy.aboutLink },
              { id: 'privacy', label: copy.privacyLink },
              { id: 'terms', label: copy.termsLink },
              { id: 'contact', label: copy.contactLink },
            ] as const
          ).map((item) => (
            <a
              key={item.id}
              href={toHref(getLegalHref(item.id))}
              onClick={(e) => {
                if (isPlainLeftClick(e)) {
                  e.preventDefault();
                  onOpenLegal(item.id);
                }
              }}
              className="hover:text-white"
            >
              {item.label}
            </a>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-2 border-t border-white/10 pt-4">
          <div className="flex items-center justify-center gap-1.5 text-xs font-medium text-indigo-200/90">
            <span>{isHi ? 'राजस्थान के शिक्षकों के लिए' : 'Made with'}</span>
            <Heart className="h-3.5 w-3.5 shrink-0 fill-rose-500 text-rose-500" aria-hidden="true" />
            <span>{isHi ? 'के साथ निर्मित' : 'for Rajasthan Teachers'}</span>
          </div>
          <span
            className="rounded-md border border-indigo-400/30 bg-indigo-500/15 px-1.5 py-0.5 font-mono-tabular text-[10.5px] font-semibold text-indigo-200"
            title={isHi ? `अपडेट दिनांक: ${APP_UPDATED_DATE}` : `Updated: ${APP_UPDATED_DATE}`}
          >
            {APP_VERSION}
          </span>
        </div>
      </div>

      {/* DESKTOP MODERN FOOTER */}
      <div className="relative hidden md:block">
        <div className="mx-auto w-full max-w-full px-7 py-11 lg:px-10">
          {/* Top Feature Strip: Brand + Telegram Group + Bilingual /en & /hi Switch */}
          <div className="mb-9 flex flex-wrap items-center justify-between gap-5 rounded-2xl border border-white/10 bg-white/[0.04] px-6 py-4.5 backdrop-blur-xs">
            <a
              href={toHref('/')}
              onClick={(e) => {
                if (isPlainLeftClick(e)) {
                  e.preventDefault();
                  onSelectSubdomain('main');
                }
              }}
              className="inline-flex items-center gap-3.5 transition-opacity hover:opacity-90"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white p-0.5 shadow-md ring-2 ring-indigo-300/35">
                <img
                  src={BRAND_LOGO_PATH}
                  alt={copy.brandName}
                  width={44}
                  height={44}
                  decoding="async"
                  className="h-full w-full object-contain"
                />
              </span>
              <div>
                <span className="block text-base font-extrabold tracking-tight text-white">
                  {copy.brandName}
                </span>
                <span className="block text-xs text-indigo-200/80">
                  {isHi
                    ? 'राजस्थान शिक्षक, शालादर्पण एवं IFMS 3.0 डिजिटल केंद्र'
                    : 'Rajasthan Teacher, ShalaDarpan & IFMS 3.0 Hub'}
                </span>
              </div>
            </a>

            <div className="flex flex-wrap items-center gap-3">
              {/* Explicit /en & /hi SEO Language Selector */}
              <div className="inline-flex items-center gap-1 rounded-xl border border-white/12 bg-slate-900/60 p-1">
                <Languages className="ml-1.5 mr-0.5 h-3.5 w-3.5 text-indigo-300" aria-hidden="true" />
                <a
                  href={getExplicitLocalePath('/', 'en')}
                  onClick={(e) => {
                    if (onSwitchLanguage && isPlainLeftClick(e)) {
                      e.preventDefault();
                      onSwitchLanguage('en');
                    }
                  }}
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-all ${
                    !isHi
                      ? 'bg-[#fde785] text-[#111827] shadow-sm'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  EN
                </a>
                <a
                  href={getExplicitLocalePath('/', 'hi')}
                  onClick={(e) => {
                    if (onSwitchLanguage && isPlainLeftClick(e)) {
                      e.preventDefault();
                      onSwitchLanguage('hi');
                    }
                  }}
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-all ${
                    isHi
                      ? 'bg-[#fde785] text-[#111827] shadow-sm'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  हिंदी
                </a>
              </div>

              <a
                href={TELEGRAM_GROUP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex h-10 items-center gap-2 rounded-xl border border-sky-400/40 bg-gradient-to-r from-sky-500/20 to-indigo-500/20 px-4 text-xs font-bold text-white shadow-sm transition-all hover:border-sky-300/70 hover:from-sky-500/30 hover:to-indigo-500/30"
              >
                <Telegram3DIcon className="h-5 w-5 shrink-0 transition-transform group-hover:scale-105" />
                <span>{isHi ? 'टेलीग्राम ग्रुप से जुड़ें' : 'Join Telegram Group'}</span>
                <ArrowUpRight className="h-3.5 w-3.5 opacity-80" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* 4-Column Structured Link Grid */}
          <div className="grid grid-cols-12 gap-8 lg:gap-10">
            {/* Column 1: 7 Authority Pillars */}
            <div className="col-span-4">
              <h2 className="text-xs font-bold uppercase tracking-wider text-indigo-300">
                {isHi ? '7 प्रमुख शिक्षा पिलर' : '7 Education Pillars'}
              </h2>
              <ul className="mt-4 space-y-2.5 text-xs">
                {PILLAR_TOPICS.map((pillar) => (
                  <li key={pillar.slug}>
                    <a
                      href={toHref(getPillarHref(pillar.slug))}
                      onClick={(e) => handleLink(e, toHref(getPillarHref(pillar.slug)))}
                      className="inline-flex items-center gap-2 text-slate-300 transition-colors hover:text-white"
                    >
                      <span className="font-mono-tabular text-[10px] font-bold text-indigo-400">
                        0{pillar.number}
                      </span>
                      <span className="truncate">{pillar.shortTitle[lang]}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 2: Desks & Sections */}
            <div className="col-span-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-indigo-300">
                {copy.footerSubdomainsHeading}
              </h2>
              <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs">
                {primaryDesks.map((desk) => (
                  <li key={desk.id}>
                    <a
                      href={toHref(getSubdomainHref(desk.id))}
                      onClick={(e) => {
                        if (isPlainLeftClick(e)) {
                          e.preventDefault();
                          onSelectSubdomain(desk.id);
                        }
                      }}
                      className="block truncate text-slate-300 transition-colors hover:text-white"
                    >
                      {desk.navLabel[lang]}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 3: Popular Tools & Forms */}
            <div className="col-span-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-indigo-300">
                {isHi ? 'प्रमुख टूल्स एवं प्रपत्र' : 'Popular Tools & Forms'}
              </h2>
              <ul className="mt-4 space-y-2.5 text-xs">
                {FEATURED_TOOL_LINKS.map((item) => (
                  <li key={item.id}>
                    <a
                      href={toHref(getWorkspaceHref(item.id))}
                      onClick={(e) => {
                        if (isPlainLeftClick(e)) {
                          e.preventDefault();
                          onOpenWorkspace(item.id);
                        }
                      }}
                      className="block truncate text-slate-300 transition-colors hover:text-white"
                    >
                      {isHi ? item.hi : item.en}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 4: Official Portals & Directory PDF */}
            <div className="col-span-2 flex flex-col justify-between">
              <div>
                <h2 className="text-xs font-bold uppercase tracking-wider text-indigo-300">
                  {isHi ? 'आधिकारिक पोर्टल' : 'Official Portals'}
                </h2>
                <ul className="mt-4 space-y-2.5 text-xs">
                  {OFFICIAL_GOVT_PORTALS.slice(0, 4).map((p) => (
                    <li key={p.id}>
                      <a
                        href={p.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-slate-300 transition-colors hover:text-amber-300"
                      >
                        <span className="truncate">{p.name[lang]}</span>
                        <ArrowUpRight className="h-3 w-3 shrink-0 opacity-70" aria-hidden="true" />
                      </a>
                    </li>
                  ))}
                  <li>
                    <a
                      href={toHref(getPortalsHref())}
                      onClick={(e) => handleLink(e, toHref(getPortalsHref()))}
                      className="inline-flex items-center gap-1 font-semibold text-indigo-300 transition-colors hover:text-white"
                    >
                      <span className="truncate">
                        {isHi ? 'ऑल पोर्टल्स ऐप' : 'All Portals App'}
                      </span>
                    </a>
                  </li>
                  <li>
                    <a
                      href={toHref(getAppsHref())}
                      onClick={(e) => handleLink(e, toHref(getAppsHref()))}
                      className="inline-flex items-center gap-1 font-semibold text-amber-300 transition-colors hover:text-white"
                    >
                      <span className="truncate">
                        {isHi ? 'मोबाइल ऐप (PWA)' : 'Mobile App (PWA)'}
                      </span>
                    </a>
                  </li>
                </ul>
              </div>

              <button
                type="button"
                onClick={handleExportDirectoryPdf}
                className="mt-5 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-xl border border-indigo-400/35 bg-indigo-500/15 px-3 text-xs font-semibold text-indigo-100 transition-colors hover:border-indigo-300/60 hover:bg-indigo-500/25 hover:text-white"
              >
                <FileDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{isHi ? 'निर्देशिका PDF' : 'Directory PDF'}</span>
              </button>
            </div>
          </div>

          {/* Social Channels Bar */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/10 bg-white/[0.03] px-5 py-3.5">
            <span className="text-xs font-semibold text-indigo-200">
              {isHi ? 'आधिकारिक सोशल चैनल:' : 'Follow ShalaSahayak.in:'}
            </span>
            <SocialFollowPanel lang={lang} compact />
          </div>

          {/* Disclaimer Line */}
          <p className="mt-5 border-t border-white/10 pt-5 text-[11.5px] leading-relaxed text-slate-400">
            {copy.disclaimerBody}
          </p>

          {/* Bottom Hairline Legal, Version & Discovery Bar */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-4 text-xs text-slate-400">
            <div className="flex flex-wrap items-center gap-3">
              <p className="shrink-0 text-slate-300">{copy.copyrightLine}</p>
              <span className="inline-flex items-center gap-1 text-indigo-200/85">
                <Heart className="h-3 w-3 fill-rose-500 text-rose-500" aria-hidden="true" />
                <span>{isHi ? 'राजस्थान के शिक्षकों हेतु' : 'Rajasthan Teachers'}</span>
              </span>
              <span
                className="rounded-md border border-[#d5e3ff]/25 bg-[#d5e3ff]/10 px-2 py-0.5 font-mono-tabular text-[11px] font-semibold text-[#dbeafe]"
                title={isHi ? `अंतिम अपडेट: ${APP_UPDATED_DATE}` : `Last updated: ${APP_UPDATED_DATE}`}
              >
                {APP_VERSION}
              </span>
            </div>

            <nav
              aria-label={isHi ? 'फ़ुटर नीति व साइटमैप लिंक' : 'Footer Policy and Sitemap Links'}
              className="flex flex-wrap items-center justify-end gap-x-4 gap-y-1.5"
            >
              {(
                [
                  { id: 'about', label: copy.aboutLink },
                  { id: 'privacy', label: copy.privacyLink },
                  { id: 'terms', label: copy.termsLink },
                  { id: 'disclaimer', label: copy.disclaimerLink },
                  { id: 'contact', label: copy.contactLink },
                ] as const
              ).map((item) => (
                <a
                  key={item.id}
                  href={toHref(getLegalHref(item.id))}
                  onClick={(e) => {
                    if (isPlainLeftClick(e)) {
                      e.preventDefault();
                      onOpenLegal(item.id);
                    }
                  }}
                  className="whitespace-nowrap transition-colors hover:text-white"
                >
                  {item.label}
                </a>
              ))}

              <span className="text-white/20" aria-hidden="true">
                ·
              </span>

              <a
                href="/contributor"
                className="whitespace-nowrap font-semibold text-[#fde785] transition-colors hover:text-white"
              >
                {isHi ? 'योगदानकर्ता पोर्टल' : 'Contributor Portal'}
              </a>
              <a
                href={toHref(getTopicalMapHref())}
                onClick={(e) => handleLink(e, toHref(getTopicalMapHref()))}
                className="whitespace-nowrap transition-colors hover:text-indigo-200"
              >
                {isHi ? 'टॉपिकल मैप' : 'Topical Map'}
              </a>
              <a
                href={toHref(getClusterMapHref())}
                onClick={(e) => handleLink(e, toHref(getClusterMapHref()))}
                className="inline-flex items-center gap-1 whitespace-nowrap transition-colors hover:text-indigo-200"
              >
                <Sparkles className="h-3 w-3 text-indigo-400" aria-hidden="true" />
                <span>{isHi ? 'कीवर्ड ऑटो-टूल' : 'Keyword Auto-Tool'}</span>
              </a>
              <a href="/sitemap.xml" className="whitespace-nowrap transition-colors hover:text-indigo-200">
                Sitemap
              </a>
              <a href="/llms.txt" className="whitespace-nowrap transition-colors hover:text-indigo-200">
                LLMs.txt
              </a>
              <a href="/rss.xml" className="whitespace-nowrap transition-colors hover:text-amber-300">
                RSS
              </a>
            </nav>
          </div>
        </div>
      </div>
    </footer>
  );
}
