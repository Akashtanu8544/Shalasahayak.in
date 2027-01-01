import { Heart, Sparkles } from 'lucide-react';
import { UI_COPY } from '../../data/i18n';
import { PILLAR_TOPICS } from '../../data/topicalMap';
import { SUBDOMAINS } from '../../data/subdomains';
import type { Language, LegalSectionId, SubdomainId, WorkspaceToolId } from '../../types/portal';
import { triggerHaptic } from '../../utils/haptics';
import {
  getAppsHref,
  getClusterMapHref,
  getLegalHref,
  getLocalizedPath,
  getOrdersHref,
  getPillarHref,
  getPortalsHref,
  getProfileHref,
  getSubdomainHref,
  getTopicalMapHref,
  getWorkspaceHref,
  isPlainLeftClick,
} from '../../utils/routes';
import { APP_UPDATED_DATE, APP_VERSION } from '../../utils/appVersion';
import { BRAND_LOGO_PATH } from '../../utils/siteConstants';
import { SocialFollowPanel } from '../SocialFollowPanel';

export interface FooterProps {
  lang: Language;
  onSelectSubdomain: (id: SubdomainId) => void;
  onOpenWorkspace: (id: WorkspaceToolId) => void;
  onOpenLegal: (section: LegalSectionId) => void;
  onNavigatePath?: (href: string) => void;
  onSwitchLanguage?: (nextLang: Language) => void;
}

/**
 * Centered Modern Architectural Footer
 * - Centered ShalaSahayak Logo + Brand Name + Sub-text
 * - Centered Social Media Icons strip right below
 * - Organized centered grid: Pillars · Subdomain Desks · Quick Hubs · All Policies & Rules
 * - Centered attribution line: "Design by @shalasahayak for Rajasthan Teachers"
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

  const toHref = (path: string) => getLocalizedPath(path, lang);

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (onNavigatePath && isPlainLeftClick(e)) {
      e.preventDefault();
      triggerHaptic('selection');
      onNavigatePath(href);
    }
  };

  return (
    <footer className="relative mt-10 overflow-hidden border-t border-slate-800/80 bg-gradient-to-b from-[#111827] via-[#0e1523] to-[#090e1a] text-center text-slate-300">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#fde68a]/50 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-52 w-[560px] -translate-x-1/2 rounded-full bg-[#3b5bdb]/14 blur-3xl"
      />

      <div className="relative mx-auto w-full max-w-[1440px] px-4 py-10 sm:px-6 lg:px-8">
        {/* 1. Centered Logo + Brand + Sub-text */}
        <a
          href={toHref('/')}
          onClick={(e) => {
            if (isPlainLeftClick(e)) {
              e.preventDefault();
              triggerHaptic('selection');
              onSelectSubdomain('main');
            }
          }}
          className="haptic-tap inline-flex flex-col items-center gap-2.5"
        >
          <span className="flex h-13 w-13 items-center justify-center overflow-hidden rounded-2xl bg-white p-1 shadow-lg ring-1 ring-[#fde68a]/40">
            <img
              src={BRAND_LOGO_PATH}
              alt={copy.brandName}
              width={52}
              height={52}
              decoding="async"
              className="h-full w-full object-contain"
            />
          </span>
          <span className="text-lg font-semibold tracking-tight text-white">
            {isHi ? 'शाला सहायक (ShalaSahayak.in)' : 'ShalaSahayak.in'}
          </span>
          <span className="max-w-lg text-xs leading-relaxed text-indigo-200/80">
            {isHi
              ? 'राजस्थान के शिक्षकों, संस्थाप्रधानों व DDO कार्यालयों हेतु 100% निःशुल्क, सुरक्षित एवं द्विभाषी डिजिटल मंच।'
              : 'Free, private & bilingual digital workspace for Rajasthan teachers, Principals & DDO offices.'}
          </span>
        </a>

        {/* 2. Centered Social Media Icons */}
        <div className="mt-4 flex justify-center">
          <SocialFollowPanel lang={lang} compact />
        </div>

        {/* 3. Pillars, Subdomain Desks, Tools & Policies */}
        <div className="mt-7 grid grid-cols-1 gap-7 border-t border-white/10 pt-7 sm:grid-cols-2 lg:grid-cols-4">
          {/* Pillars */}
          <div>
            <h2 className="text-[11px] font-semibold uppercase tracking-wider text-[#fde68a]">
              {isHi ? 'प्रमुख शिक्षा पिलर' : 'Education Pillars'}
            </h2>
            <ul className="mt-3 space-y-1.5 text-xs">
              {PILLAR_TOPICS.map((pillar) => (
                <li key={pillar.slug}>
                  <a
                    href={toHref(getPillarHref(pillar.slug))}
                    onClick={(e) => handleLink(e, toHref(getPillarHref(pillar.slug)))}
                    className="text-slate-300 transition-colors hover:text-white"
                  >
                    {pillar.shortTitle[lang]}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Subdomain Desks */}
          <div>
            <h2 className="text-[11px] font-semibold uppercase tracking-wider text-[#fde68a]">
              {copy.footerSubdomainsHeading}
            </h2>
            <ul className="mt-3 space-y-1.5 text-xs">
              {primaryDesks.map((desk) => (
                <li key={desk.id}>
                  <a
                    href={toHref(getSubdomainHref(desk.id))}
                    onClick={(e) => {
                      if (isPlainLeftClick(e)) {
                        e.preventDefault();
                        triggerHaptic('selection');
                        onSelectSubdomain(desk.id);
                      }
                    }}
                    className="text-slate-300 transition-colors hover:text-white"
                  >
                    {desk.navLabel[lang]}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Main Hubs */}
          <div>
            <h2 className="text-[11px] font-semibold uppercase tracking-wider text-[#fde68a]">
              {isHi ? 'त्वरित अनुभाग' : 'Quick Hubs'}
            </h2>
            <ul className="mt-3 space-y-1.5 text-xs">
              <li>
                <a href={toHref(getPortalsHref())} onClick={(e) => handleLink(e, toHref(getPortalsHref()))} className="hover:text-white">
                  {isHi ? 'सभी सरकारी पोर्टल्स' : 'All Official Portals'}
                </a>
              </li>
              <li>
                <a
                  href={toHref(getWorkspaceHref('calculators-hub'))}
                  onClick={(e) => {
                    if (isPlainLeftClick(e)) {
                      e.preventDefault();
                      onOpenWorkspace('calculators-hub');
                    }
                  }}
                  className="hover:text-white"
                >
                  {isHi ? 'कैलकुलेटर हब' : 'Calculators Hub'}
                </a>
              </li>
              <li>
                <a
                  href={toHref(getWorkspaceHref('formats-hub'))}
                  onClick={(e) => {
                    if (isPlainLeftClick(e)) {
                      e.preventDefault();
                      onOpenWorkspace('formats-hub');
                    }
                  }}
                  className="hover:text-white"
                >
                  {isHi ? 'सभी टूल्स व प्रपत्र' : 'Tools & Formats'}
                </a>
              </li>
              <li>
                <a href={toHref(getOrdersHref())} onClick={(e) => handleLink(e, toHref(getOrdersHref()))} className="hover:text-white">
                  {isHi ? 'राजकीय आदेश व परिपत्र' : 'Orders & Circulars'}
                </a>
              </li>
              <li>
                <a href={toHref(getAppsHref())} onClick={(e) => handleLink(e, toHref(getAppsHref()))} className="hover:text-white">
                  {isHi ? 'मोबाइल ऐप (PWA)' : 'Mobile App (PWA)'}
                </a>
              </li>
              <li>
                <a href={toHref(getProfileHref())} onClick={(e) => handleLink(e, toHref(getProfileHref()))} className="hover:text-white">
                  {isHi ? 'मेरा वर्कस्पेस / प्रोफ़ाइल' : 'My Workspace & Profile'}
                </a>
              </li>
              <li>
                <a href="/contributor" className="font-semibold text-[#fde68a] hover:text-white">
                  {isHi ? 'योगदानकर्ता पोर्टल' : 'Contributor Portal'}
                </a>
              </li>
            </ul>
          </div>

          {/* Policies, Rules & Sitemaps */}
          <div>
            <h2 className="text-[11px] font-semibold uppercase tracking-wider text-[#fde68a]">
              {isHi ? 'नीतियाँ, नियम व मैप' : 'Policies, Rules & Maps'}
            </h2>
            <ul className="mt-3 space-y-1.5 text-xs">
              {(
                [
                  { id: 'about', label: copy.aboutLink },
                  { id: 'privacy', label: copy.privacyLink },
                  { id: 'terms', label: copy.termsLink },
                  { id: 'disclaimer', label: copy.disclaimerLink },
                  { id: 'contact', label: copy.contactLink },
                ] as const
              ).map((item) => (
                <li key={item.id}>
                  <a
                    href={toHref(getLegalHref(item.id))}
                    onClick={(e) => {
                      if (isPlainLeftClick(e)) {
                        e.preventDefault();
                        triggerHaptic('selection');
                        onOpenLegal(item.id);
                      }
                    }}
                    className="hover:text-white"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
              <li className="pt-1 text-xs text-slate-400">
                <a href={toHref(getTopicalMapHref())} onClick={(e) => handleLink(e, toHref(getTopicalMapHref()))} className="hover:text-white">
                  Topical Map
                </a>
                {' · '}
                <a href={toHref(getClusterMapHref())} onClick={(e) => handleLink(e, toHref(getClusterMapHref()))} className="inline-flex items-center gap-1 hover:text-white">
                  <Sparkles className="h-3 w-3 text-indigo-300" aria-hidden="true" />
                  Clusters
                </a>
                {' · '}
                <a href="/sitemap.xml" className="hover:text-white">Sitemap</a>
                {' · '}
                <a href="/llms.txt" className="hover:text-white">LLMs.txt</a>
              </li>
            </ul>
          </div>
        </div>

        {/* Disclaimer */}
        <p className="mx-auto mt-8 max-w-4xl border-t border-white/10 pt-5 text-xs leading-relaxed text-slate-400">
          {copy.disclaimerBody}
        </p>

        {/* Bottom Centered Attribution */}
        <div className="mt-4 flex flex-col items-center justify-center gap-1.5 border-t border-white/10 pt-4">
          <p className="flex flex-wrap items-center justify-center gap-1.5 text-xs font-medium text-white">
            <span>Design by</span>
            <span className="text-[#fde68a]">@shalasahayak</span>
            <span>for Rajasthan Teachers</span>
            <Heart className="h-3.5 w-3.5 fill-rose-500 text-rose-500" aria-hidden="true" />
          </p>
          <p className="text-[11px] text-slate-400 tabular-nums">
            {copy.copyrightLine} · {APP_VERSION} ({APP_UPDATED_DATE})
          </p>
        </div>
      </div>
    </footer>
  );
}
