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
 * Compact, Mirror-Symmetric 5-Column Footer
 * - Single-row social icons in center column (never wraps)
 * - Separate single horizontal row for Topical Map, Clusters, Sitemap, LLMs.txt (no extra height)
 * - Ends cleanly with "Design by @shalasahayak for Rajasthan Teachers" (bottom copyright/version line removed)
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
  const coreDeskIds: SubdomainId[] = ['peeo', 'office', 'teacher', 'exam', 'shivira', 'tools'];
  const symmetricDesks = coreDeskIds
    .map((id) => SUBDOMAINS.find((s) => s.id === id))
    .filter((s): s is (typeof SUBDOMAINS)[number] => Boolean(s));

  const toHref = (path: string) => getLocalizedPath(path, lang);

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (onNavigatePath && isPlainLeftClick(e)) {
      e.preventDefault();
      triggerHaptic('selection');
      onNavigatePath(href);
    }
  };

  return (
    <footer className="relative mt-8 overflow-hidden border-t border-slate-800/80 bg-gradient-to-b from-[#111827] via-[#0e1523] to-[#090e1a] text-center text-slate-300">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#fde68a]/50 to-transparent"
      />

      <div className="relative mx-auto w-full max-w-[1440px] px-4 py-7 sm:px-6 lg:px-8">
        {/* Balanced Mirror-Symmetric 5-Column Grid (6 links per outer column, wider center for 1-row social) */}
        <div className="grid grid-cols-2 items-start gap-x-4 gap-y-6 text-center lg:grid-cols-[1fr_1fr_1.7fr_1fr_1fr] lg:items-center lg:gap-x-5">
          {/* Col 1: Pillar (6 links) */}
          <div className="flex flex-col items-center">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#fde68a]">
              {isHi ? 'पिलर' : 'Pillar'}
            </h2>
            <ul className="mt-2.5 space-y-1.5 text-[13px] leading-snug">
              {PILLAR_TOPICS.slice(0, 6).map((pillar) => (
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

          {/* Col 2: Subdomain (6 links) */}
          <div className="flex flex-col items-center">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#fde68a]">
              {isHi ? 'सबडोमेन' : 'Subdomain'}
            </h2>
            <ul className="mt-2.5 space-y-1.5 text-[13px] leading-snug">
              {symmetricDesks.map((desk) => (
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

          {/* Col 3 (CENTER): Logo + Brand + Single-Row Social Icons */}
          <div className="order-first col-span-2 flex flex-col items-center justify-center lg:order-none lg:col-span-1 lg:border-x lg:border-white/10 lg:px-4">
            <a
              href={toHref('/')}
              onClick={(e) => {
                if (isPlainLeftClick(e)) {
                  e.preventDefault();
                  triggerHaptic('selection');
                  onSelectSubdomain('main');
                }
              }}
              className="haptic-tap inline-flex flex-col items-center gap-2"
            >
              <span className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-2xl bg-white p-1 shadow-lg ring-1 ring-[#fde68a]/40">
                <img
                  src={BRAND_LOGO_PATH}
                  alt={copy.brandName}
                  width={48}
                  height={48}
                  decoding="async"
                  className="h-full w-full object-contain"
                />
              </span>
              <span className="text-base font-bold tracking-tight text-white">
                {isHi ? 'शाला सहायक' : 'ShalaSahayak.in'}
              </span>
              <span className="max-w-[270px] text-[11px] leading-snug text-indigo-200/80">
                {isHi
                  ? 'राजस्थान के शिक्षकों व DDO कार्यालयों हेतु निःशुल्क एवं सुरक्षित डिजिटल मंच।'
                  : 'Free & private digital workspace for Rajasthan teachers & DDO offices.'}
              </span>
            </a>

            <div className="mt-3 flex w-full justify-center">
              <SocialFollowPanel lang={lang} compact singleRow />
            </div>
          </div>

          {/* Col 4: Quick Hubs (6 links) */}
          <div className="flex flex-col items-center">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#fde68a]">
              {isHi ? 'क्विक हब' : 'Quick Hubs'}
            </h2>
            <ul className="mt-2.5 space-y-1.5 text-[13px] leading-snug">
              <li>
                <a href={toHref(getPortalsHref())} onClick={(e) => handleLink(e, toHref(getPortalsHref()))} className="text-slate-300 transition-colors hover:text-white">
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
                  className="text-slate-300 transition-colors hover:text-white"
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
                  className="text-slate-300 transition-colors hover:text-white"
                >
                  {isHi ? 'सभी टूल्स व प्रपत्र' : 'Tools & Formats'}
                </a>
              </li>
              <li>
                <a href={toHref(getOrdersHref())} onClick={(e) => handleLink(e, toHref(getOrdersHref()))} className="text-slate-300 transition-colors hover:text-white">
                  {isHi ? 'राजकीय आदेश व परिपत्र' : 'Orders & Circulars'}
                </a>
              </li>
              <li>
                <a href={toHref(getAppsHref())} onClick={(e) => handleLink(e, toHref(getAppsHref()))} className="text-slate-300 transition-colors hover:text-white">
                  {isHi ? 'मोबाइल ऐप (PWA)' : 'Mobile App (PWA)'}
                </a>
              </li>
              <li>
                <a href={toHref(getProfileHref())} onClick={(e) => handleLink(e, toHref(getProfileHref()))} className="text-slate-300 transition-colors hover:text-white">
                  {isHi ? 'मेरा वर्कस्पेस / प्रोफ़ाइल' : 'My Workspace & Profile'}
                </a>
              </li>
            </ul>
          </div>

          {/* Col 5: Policies / Rules (6 links — maps/sitemap pulled out below!) */}
          <div className="flex flex-col items-center">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#fde68a]">
              {isHi ? 'नीतियाँ / नियम' : 'Policies / Rules'}
            </h2>
            <ul className="mt-2.5 space-y-1.5 text-[13px] leading-snug">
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
                    className="text-slate-300 transition-colors hover:text-white"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
              <li>
                <a href="/contributor" className="font-semibold text-[#fde68a] transition-colors hover:text-white">
                  {isHi ? 'योगदानकर्ता पोर्टल' : 'Contributor Portal'}
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Separate compact single row for Index / Cluster / Sitemap + Disclaimer */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 border-t border-white/10 pt-3.5 text-xs text-slate-400">
          <a href={toHref(getTopicalMapHref())} onClick={(e) => handleLink(e, toHref(getTopicalMapHref()))} className="hover:text-white">
            Topical Map
          </a>
          <span aria-hidden="true">·</span>
          <a href={toHref(getClusterMapHref())} onClick={(e) => handleLink(e, toHref(getClusterMapHref()))} className="inline-flex items-center gap-1 hover:text-white">
            <Sparkles className="h-3 w-3 text-indigo-300" aria-hidden="true" />
            <span>Clusters</span>
          </a>
          <span aria-hidden="true">·</span>
          <a href="/sitemap.xml" className="hover:text-white">
            Sitemap
          </a>
          <span aria-hidden="true">·</span>
          <a href="/llms.txt" className="hover:text-white">
            LLMs.txt
          </a>
          <span aria-hidden="true" className="hidden md:inline">|</span>
          <span className="max-w-xl text-[11px] leading-snug text-slate-400/90">
            {copy.disclaimerBody}
          </span>
        </div>

        {/* Clean Final Attribution Line (bottom copyright/version line removed!) */}
        <div className="mt-3 border-t border-white/10 pt-3">
          <p className="flex flex-wrap items-center justify-center gap-1.5 text-sm font-semibold text-white">
            <span>Design by</span>
            <span className="text-[#fde68a]">@shalasahayak</span>
            <span>for Rajasthan Teachers</span>
            <Heart className="h-4 w-4 fill-rose-500 text-rose-500" aria-hidden="true" />
          </p>
        </div>
      </div>
    </footer>
  );
}
