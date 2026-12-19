import { ArrowUpRight, FileDown, Heart } from 'lucide-react';
import { UI_COPY } from '../../data/i18n';
import { OFFICIAL_GOVT_PORTALS } from '../../data/toolDirectory';
import { SUBDOMAINS } from '../../data/subdomains';
import type { Language, LegalSectionId, SubdomainId, WorkspaceToolId } from '../../types/portal';
import {
  getClusterMapHref,
  getLegalHref,
  getPortalsHref,
  getSubdomainHref,
  getTopicalMapHref,
  getWorkspaceHref,
  isPlainLeftClick,
} from '../../utils/routes';
import { APP_UPDATED_DATE, APP_VERSION } from '../../utils/appVersion';
import { BRAND_LOGO_PATH } from '../../utils/siteConstants';
import { FooterAnalytics } from '../FooterAnalytics';

export interface FooterProps {
  lang: Language;
  onSelectSubdomain: (id: SubdomainId) => void;
  onOpenWorkspace: (id: WorkspaceToolId) => void;
  onOpenLegal: (section: LegalSectionId) => void;
  onNavigatePath?: (href: string) => void;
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
 * Shared modular Footer:
 * - Mobile (< md): Hides the full footer and renders only a quiet "Made with love for Rajasthan teachers" tribute.
 * - Desktop (md+): Refined, architectural dark emerald-slate institutional footer with restored ShalaSahayak logo.
 */
export function Footer({
  lang,
  onSelectSubdomain,
  onOpenWorkspace,
  onOpenLegal,
  onNavigatePath,
}: FooterProps) {
  const isHi = lang === 'hi';
  const copy = UI_COPY[lang];
  const primaryDesks = SUBDOMAINS.filter((s) => s.id !== 'main');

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
    <footer className="mt-8 border-t border-[var(--border-subtle)] md:mt-12 md:border-emerald-950/80 md:bg-[#071512] md:text-slate-300">
      {/* MOBILE VIEW: Minimalist tribute + version + live visit count */}
      <div className="flex flex-col items-center justify-center gap-2 px-4 py-5 text-center md:hidden">
        <div className="flex items-center justify-center gap-1.5 text-xs font-medium text-[var(--text-muted)]">
          <span>{isHi ? 'राजस्थान के शिक्षकों के लिए' : 'Made with'}</span>
          <Heart className="h-3.5 w-3.5 shrink-0 fill-rose-500 text-rose-500" aria-hidden="true" />
          <span>{isHi ? 'के साथ निर्मित' : 'for Rajasthan Teachers'}</span>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <FooterAnalytics lang={lang} variant="mobile" />
          <span
            className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono-tabular text-[10.5px] font-semibold text-[var(--text-secondary)]"
            title={isHi ? `अपडेट दिनांक: ${APP_UPDATED_DATE}` : `Updated: ${APP_UPDATED_DATE}`}
          >
            {APP_VERSION}
          </span>
        </div>
      </div>

      {/* DESKTOP VIEW: Redesigned architectural institutional footer */}
      <div className="hidden md:block">
        <div className="mx-auto w-full max-w-[1440px] px-7 py-11 lg:px-10">
          <div className="grid grid-cols-12 gap-8 lg:gap-10">
            {/* Brand Column */}
            <div className="col-span-4 flex flex-col justify-between pr-4">
              <div>
                <a
                  href="/"
                  onClick={(e) => {
                    if (isPlainLeftClick(e)) {
                      e.preventDefault();
                      onSelectSubdomain('main');
                    }
                  }}
                  className="inline-flex items-center gap-3 transition-opacity hover:opacity-90"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white p-0.5 shadow-sm ring-1 ring-white/15">
                    <img
                      src={BRAND_LOGO_PATH}
                      alt={copy.brandName}
                      width={40}
                      height={40}
                      decoding="async"
                      className="h-full w-full object-contain"
                    />
                  </span>
                  <div className="text-left">
                    <span className="block text-base font-bold tracking-tight text-white">
                      {copy.brandName}
                    </span>
                    <span className="block text-xs text-emerald-300/80">
                      {isHi ? 'राजस्थान विद्यालय सहायक पोर्टल' : 'Rajasthan School Assistant'}
                    </span>
                  </div>
                </a>

                <p className="mt-4 max-w-sm text-xs leading-relaxed text-slate-400">
                  {copy.disclaimerBody}
                </p>
              </div>

              <div className="mt-6 flex items-center gap-1.5 text-xs font-medium text-emerald-200/90">
                <span>{isHi ? 'राजस्थान के शिक्षकों के लिए' : 'Made with'}</span>
                <Heart className="h-3.5 w-3.5 shrink-0 fill-rose-500 text-rose-500" aria-hidden="true" />
                <span>{isHi ? 'के साथ निर्मित' : 'for Rajasthan Teachers'}</span>
              </div>
            </div>

            {/* Desks & Modules */}
            <div className="col-span-3">
              <h2 className="text-xs font-semibold tracking-wide text-white">
                {copy.footerSubdomainsHeading}
              </h2>
              <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs">
                {primaryDesks.map((desk) => (
                  <li key={desk.id}>
                    <a
                      href={getSubdomainHref(desk.id)}
                      onClick={(e) => {
                        if (isPlainLeftClick(e)) {
                          e.preventDefault();
                          onSelectSubdomain(desk.id);
                        }
                      }}
                      className="block truncate text-slate-400 transition-colors hover:text-emerald-300"
                    >
                      {desk.navLabel[lang]}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Featured Tools & Forms */}
            <div className="col-span-3">
              <h2 className="text-xs font-semibold tracking-wide text-white">
                {isHi ? 'प्रमुख टूल्स एवं प्रपत्र' : 'Popular Tools & Forms'}
              </h2>
              <ul className="mt-4 space-y-2.5 text-xs">
                {FEATURED_TOOL_LINKS.map((item) => (
                  <li key={item.id}>
                    <a
                      href={getWorkspaceHref(item.id)}
                      onClick={(e) => {
                        if (isPlainLeftClick(e)) {
                          e.preventDefault();
                          onOpenWorkspace(item.id);
                        }
                      }}
                      className="block truncate text-slate-400 transition-colors hover:text-emerald-300"
                    >
                      {isHi ? item.hi : item.en}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Quick Actions & Top Portals */}
            <div className="col-span-2 flex flex-col justify-between">
              <div>
                <h2 className="text-xs font-semibold tracking-wide text-white">
                  {isHi ? 'आधिकारिक लिंक' : 'Official Links'}
                </h2>
                <ul className="mt-4 space-y-2.5 text-xs">
                  {OFFICIAL_GOVT_PORTALS.slice(0, 4).map((p) => (
                    <li key={p.id}>
                      <a
                        href={p.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-slate-400 transition-colors hover:text-amber-300"
                      >
                        <span className="truncate">{p.name[lang]}</span>
                        <ArrowUpRight className="h-3 w-3 shrink-0 opacity-70" aria-hidden="true" />
                      </a>
                    </li>
                  ))}
                  <li>
                    <a
                      href={getPortalsHref()}
                      onClick={(e) => {
                        if (onNavigatePath && isPlainLeftClick(e)) {
                          e.preventDefault();
                          onNavigatePath(getPortalsHref());
                        }
                      }}
                      className="inline-flex items-center gap-1 font-semibold text-amber-300 transition-colors hover:text-amber-200"
                    >
                      <span className="truncate">{isHi ? 'ऑल पोर्टल्स ऐप (/portals)' : 'All Portals App (/portals)'}</span>
                    </a>
                  </li>
                </ul>
              </div>

              <div className="mt-5">
                <button
                  type="button"
                  onClick={handleExportDirectoryPdf}
                  className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg border border-emerald-500/35 bg-emerald-500/15 px-3 text-xs font-semibold text-emerald-200 transition-colors hover:border-emerald-400/60 hover:bg-emerald-500/25 hover:text-white"
                >
                  <FileDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">{isHi ? 'निर्देशिका PDF' : 'Portal Directory PDF'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Bottom Hairline Legal, Version, Live Analytics & Discovery Bar */}
          <div className="mt-9 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5 text-xs text-slate-400">
            <div className="flex flex-wrap items-center gap-3">
              <p className="shrink-0">{copy.copyrightLine}</p>
              <span
                className="rounded-md border border-emerald-400/25 bg-emerald-400/10 px-2 py-0.5 font-mono-tabular text-[11px] font-semibold text-emerald-200"
                title={isHi ? `अंतिम अपडेट: ${APP_UPDATED_DATE}` : `Last updated: ${APP_UPDATED_DATE}`}
              >
                {APP_VERSION}
              </span>
              <FooterAnalytics lang={lang} variant="desktop" />
            </div>

            <nav
              aria-label={isHi ? 'फ़ुटर नीति व साइटमैप लिंक' : 'Footer Policy and Sitemap Links'}
              className="flex flex-wrap items-center justify-end gap-x-5 gap-y-1.5"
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
                  href={getLegalHref(item.id)}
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
                href={getTopicalMapHref()}
                onClick={(e) => {
                  if (onNavigatePath && isPlainLeftClick(e)) {
                    e.preventDefault();
                    onNavigatePath(getTopicalMapHref());
                  }
                }}
                className="whitespace-nowrap transition-colors hover:text-emerald-300"
              >
                {isHi ? 'टॉपिकल मैप' : 'Topical Map'}
              </a>
              <a
                href={getClusterMapHref()}
                onClick={(e) => {
                  if (onNavigatePath && isPlainLeftClick(e)) {
                    e.preventDefault();
                    onNavigatePath(getClusterMapHref());
                  }
                }}
                className="whitespace-nowrap transition-colors hover:text-emerald-300"
              >
                {isHi ? 'क्लस्टर मैप' : 'Cluster Map'}
              </a>
              <a href="/sitemap.xml" className="whitespace-nowrap transition-colors hover:text-emerald-300">
                Sitemap
              </a>
              <a href="/llms.txt" className="whitespace-nowrap transition-colors hover:text-emerald-300">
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
