import { ArrowUpRight, Bot, FileDown, Globe, Info, Layers, Mail, Network, Rss, Scale, ShieldAlert, ShieldCheck } from 'lucide-react';
import { UI_COPY } from '../../data/i18n';
import { QUICK_PORTALS } from '../../data/portalsAndTools';
import { SUBDOMAINS } from '../../data/subdomains';
import type { Language, LegalSectionId, SubdomainId, WorkspaceToolId } from '../../types/portal';
import {
  getClusterMapHref,
  getLegalHref,
  getSubdomainHref,
  getTopicalMapHref,
  getWorkspaceHref,
  isPlainLeftClick,
} from '../../utils/routes';
import { BRAND_LOGO_PATH } from '../../utils/siteConstants';

export interface FooterProps {
  lang: Language;
  onSelectSubdomain: (id: SubdomainId) => void;
  onOpenWorkspace: (id: WorkspaceToolId) => void;
  onOpenLegal: (section: LegalSectionId) => void;
  onNavigatePath?: (href: string) => void;
}

/**
 * Shared modular Footer component designed to be imported across the main portal
 * and all future ShalaSahayak subdomains (peeo, exam, office, teacher, tools, etc.).
 */
export function Footer({
  lang,
  onSelectSubdomain,
  onOpenWorkspace,
  onOpenLegal,
  onNavigatePath,
}: FooterProps) {
  const copy = UI_COPY[lang];
  const officialPortals = QUICK_PORTALS.filter((p) => p.type === 'external' && p.url);

  const handleExportDirectoryPdf = async () => {
    const { exportTablePdf } = await import('../../utils/pdfExport');
    exportTablePdf({
      lang,
      title:
        lang === 'hi'
          ? 'शाला सहायक — राजस्थान विद्यालय पोर्टल एवं सबडोमेन निर्देशिका'
          : 'ShalaSahayak.in — Rajasthan School Portal & Subdomain Directory',
      subtitle:
        lang === 'hi'
          ? 'शिक्षकों, संस्थाप्रधानों व पीईईओ कार्यालयों हेतु त्वरित संदर्भ सूची'
          : 'Quick Reference Sheet for Teachers, Principals & PEEO Offices',
      columns:
        lang === 'hi'
          ? ['डेस्क / पोर्टल', 'यूआरएल / वेब पता', 'श्रेणी']
          : ['Desk / Portal', 'URL / Host', 'Category'],
      rows: [
        ...officialPortals.map((p) => [
          p.name[lang],
          p.url ?? p.hostDisplay,
          lang === 'hi' ? 'आधिकारिक सरकारी पोर्टल' : 'Official Govt Portal',
        ]),
        ...SUBDOMAINS.filter((s) => s.id !== 'main').map((s) => [
          s.title[lang],
          s.host,
          lang === 'hi' ? 'शाला सहायक डेस्क' : 'ShalaSahayak Desk',
        ]),
      ],
      notes: [
        lang === 'hi'
          ? 'यह स्वतंत्र शैक्षणिक संदर्भ मंच है (आधिकारिक राजस्थान सरकार की वेबसाइट नहीं)। अंतिम प्रविष्टि आधिकारिक पोर्टल पर सत्यापित करें।'
          : 'Independent reference hub (not an official Rajasthan Government website). Verify submissions on official portals.',
      ],
      signatures: [],
      orientation: 'portrait',
      fileName: 'shalasahayak-portal-directory.pdf',
    });
  };

  return (
    <footer className="mt-8 border-t border-slate-800 bg-[#060d1a] text-slate-300 sm:mt-10">
      <div className="mx-auto w-full max-w-[1440px] px-3 py-7 sm:px-7 sm:py-10 lg:px-10">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-12 md:gap-8">
          {/* Brand Logo & Disclaimer */}
          <div className="md:col-span-4">
            <a
              href="/"
              onClick={(e) => {
                if (isPlainLeftClick(e)) {
                  e.preventDefault();
                  onSelectSubdomain('main');
                }
              }}
              className="inline-flex items-center gap-2.5 rounded-2xl border border-slate-800 bg-slate-900/90 px-3 py-2 transition-colors hover:border-emerald-500/40 sm:gap-3 sm:px-3.5 sm:py-2.5"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white p-0.5 shadow-sm sm:h-10 sm:w-10">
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
                <span className="block text-sm font-bold tracking-tight text-white sm:text-base">
                  {copy.brandName}
                </span>
                <span className="block text-[10px] font-semibold tracking-wider text-emerald-300/90 uppercase">
                  {lang === 'hi' ? 'विद्यालय सहायक पोर्टल' : 'School Assistant'}
                </span>
              </div>
            </a>
            <p className="mt-3 hidden text-xs leading-relaxed text-slate-400 sm:block">{copy.disclaimerBody}</p>
          </div>

          {/* Core Modules & Subdomains */}
          <div className="md:col-span-3">
            <h2 className="text-xs font-bold text-white">{copy.footerSubdomainsHeading}</h2>
            <ul className="mt-2.5 grid grid-cols-3 gap-x-2.5 gap-y-2 text-xs sm:mt-3 sm:grid-cols-2 sm:gap-x-3">
              {SUBDOMAINS.map((desk) => (
                <li key={desk.id}>
                  <a
                    href={getSubdomainHref(desk.id)}
                    onClick={(e) => {
                      if (isPlainLeftClick(e)) {
                        e.preventDefault();
                        onSelectSubdomain(desk.id);
                      }
                    }}
                    className="block truncate text-left text-slate-400 transition-colors hover:text-emerald-300"
                  >
                    {desk.navLabel[lang]}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Official Department Links (Desktop / Tablet — mobile already has Quick Portals & Hub grid) */}
          <div className="hidden md:col-span-3 md:block">
            <h2 className="text-xs font-bold text-white">{copy.quickPortalsHeading}</h2>
            <ul className="mt-3 space-y-2 text-xs">
              {officialPortals.slice(0, 4).map((p) => (
                <li key={p.id}>
                  <a
                    href={p.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-slate-400 transition-colors hover:text-amber-300"
                  >
                    <span>{p.name[lang]}</span>
                    <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick Utility Actions (Desktop / Tablet) */}
          <div className="hidden md:col-span-2 md:block">
            <h2 className="text-xs font-bold text-white">
              {lang === 'hi' ? 'PDF एवं टूल्स' : 'PDF & Tools'}
            </h2>
            <div className="mt-3 flex flex-col gap-2">
              <button
                type="button"
                onClick={handleExportDirectoryPdf}
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-amber-400 px-3 text-xs font-bold text-slate-950 transition-opacity hover:opacity-90"
              >
                <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{lang === 'hi' ? 'निर्देशिका PDF' : 'Directory PDF'}</span>
              </button>
              <a
                href={getWorkspaceHref('fixation')}
                onClick={(e) => {
                  if (isPlainLeftClick(e)) {
                    e.preventDefault();
                    onOpenWorkspace('fixation');
                  }
                }}
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 text-xs font-semibold text-emerald-300 hover:border-emerald-500/50"
              >
                {lang === 'hi' ? 'एरियर शीट' : 'Arrear PDF'}
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Legal & Crawler Discovery Bar */}
        <div className="mt-6 flex flex-col items-start justify-between gap-3 border-t border-slate-800/90 pt-4 text-xs text-slate-400 sm:mt-8 sm:flex-row sm:items-center sm:pt-5">
          <p className="text-[11.5px] sm:text-xs">{copy.copyrightLine}</p>
          <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2 sm:gap-4">
            <a
              href={getLegalHref('about')}
              onClick={(e) => {
                if (isPlainLeftClick(e)) {
                  e.preventDefault();
                  onOpenLegal('about');
                }
              }}
              className="inline-flex items-center gap-1 hover:text-white"
            >
              <Info className="h-3.5 w-3.5" aria-hidden="true" />
              {copy.aboutLink}
            </a>
            <a
              href={getLegalHref('privacy')}
              onClick={(e) => {
                if (isPlainLeftClick(e)) {
                  e.preventDefault();
                  onOpenLegal('privacy');
                }
              }}
              className="inline-flex items-center gap-1 hover:text-white"
            >
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              {copy.privacyLink}
            </a>
            <a
              href={getLegalHref('terms')}
              onClick={(e) => {
                if (isPlainLeftClick(e)) {
                  e.preventDefault();
                  onOpenLegal('terms');
                }
              }}
              className="inline-flex items-center gap-1 hover:text-white"
            >
              <Scale className="h-3.5 w-3.5" aria-hidden="true" />
              {copy.termsLink}
            </a>
            <a
              href={getLegalHref('disclaimer')}
              onClick={(e) => {
                if (isPlainLeftClick(e)) {
                  e.preventDefault();
                  onOpenLegal('disclaimer');
                }
              }}
              className="inline-flex items-center gap-1 hover:text-white"
            >
              <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
              {copy.disclaimerLink}
            </a>
            <a
              href={getLegalHref('contact')}
              onClick={(e) => {
                if (isPlainLeftClick(e)) {
                  e.preventDefault();
                  onOpenLegal('contact');
                }
              }}
              className="inline-flex items-center gap-1 hover:text-white"
            >
              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
              {copy.contactLink}
            </a>
            {/* Crawler & technical discovery links — kept in DOM for SEO, hidden on small mobile screens */}
            <a
              href={getTopicalMapHref()}
              onClick={(e) => {
                if (onNavigatePath && isPlainLeftClick(e)) {
                  e.preventDefault();
                  onNavigatePath(getTopicalMapHref());
                }
              }}
              className="hidden items-center gap-1 hover:text-emerald-300 sm:inline-flex"
            >
              <Network className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{lang === 'hi' ? 'टॉपिकल मैप' : 'Topical Map'}</span>
            </a>
            <a
              href={getClusterMapHref()}
              onClick={(e) => {
                if (onNavigatePath && isPlainLeftClick(e)) {
                  e.preventDefault();
                  onNavigatePath(getClusterMapHref());
                }
              }}
              className="hidden items-center gap-1 hover:text-emerald-300 sm:inline-flex"
            >
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{lang === 'hi' ? 'क्लस्टर मैप' : 'Cluster Map'}</span>
            </a>
            <a
              href="/sitemap.xml"
              className="hidden items-center gap-1 hover:text-emerald-300 sm:inline-flex"
            >
              <Globe className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sitemap</span>
            </a>
            <a
              href="/llms.txt"
              className="hidden items-center gap-1 hover:text-emerald-300 sm:inline-flex"
            >
              <Bot className="h-3.5 w-3.5" aria-hidden="true" />
              <span>LLMs.txt</span>
            </a>
            <a
              href="/robots.txt"
              className="hidden items-center gap-1 hover:text-emerald-300 sm:inline-flex"
            >
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Robots</span>
            </a>
            <a
              href="/rss.xml"
              className="hidden items-center gap-1 hover:text-amber-300 sm:inline-flex"
            >
              <Rss className="h-3.5 w-3.5" aria-hidden="true" />
              <span>RSS</span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
