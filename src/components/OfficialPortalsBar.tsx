import { useMemo, useState } from 'react';
import { ArrowUpRight, Globe, Smartphone } from 'lucide-react';
import { OFFICIAL_GOVT_PORTALS } from '../data/toolDirectory';
import type { Language } from '../types/portal';
import { getPortalsHref, isPlainLeftClick } from '../utils/routes';
import { OfficialPortalLogo } from './OfficialPortalLogo';

interface OfficialPortalsBarProps {
  lang: Language;
  onNavigatePath?: (path: string) => void;
}

type PortalTabId = 'all' | 'school' | 'finance';

const FINANCE_PORTAL_IDS = new Set(['ifms3', 'paymanager', 'sso-sipf', 'rghs', 'rajkaj']);

/**
 * Full-width, single-row Official Portals bar shown cleanly across every page.
 * Uses expanded container width (up to 1680px) and wider single-line portal tiles
 * with zero multi-row wrapping on desktop or mobile.
 */
export function OfficialPortalsBar({ lang, onNavigatePath }: OfficialPortalsBarProps) {
  const isHi = lang === 'hi';
  const [portalTab, setPortalTab] = useState<PortalTabId>('all');

  const visiblePortals = useMemo(() => {
    if (portalTab === 'all') return OFFICIAL_GOVT_PORTALS;
    if (portalTab === 'finance') {
      return OFFICIAL_GOVT_PORTALS.filter((p) => FINANCE_PORTAL_IDS.has(p.id));
    }
    return OFFICIAL_GOVT_PORTALS.filter((p) => !FINANCE_PORTAL_IDS.has(p.id));
  }, [portalTab]);

  return (
    <section
      aria-label={isHi ? 'आधिकारिक राजकीय पोर्टल' : 'Official Government Portals'}
      className="w-full border-b border-emerald-900/20 bg-gradient-to-r from-[#06281E] via-[#073B2C] to-[#06281E] text-white"
    >
      <div className="mx-auto w-full max-w-[1680px] px-3 py-2 sm:px-5 lg:px-7">
        <div className="flex items-center justify-between gap-2 pb-1.5">
          <div className="flex items-center gap-2">
            <Globe className="h-3.5 w-3.5 text-[var(--banner-title)]" aria-hidden="true" />
            <span className="text-[11px] font-bold tracking-tight text-[var(--banner-title)] sm:text-xs">
              {isHi ? 'आधिकारिक पोर्टल' : 'Official Portals'}
            </span>
            <a
              href={getPortalsHref()}
              onClick={(e) => {
                if (onNavigatePath && isPlainLeftClick(e)) {
                  e.preventDefault();
                  onNavigatePath(getPortalsHref());
                }
              }}
              className="inline-flex items-center gap-1 rounded-md border border-amber-300/35 bg-amber-300/15 px-2 py-0.5 text-[10.5px] font-bold text-amber-200 transition-colors hover:bg-amber-300/25 hover:text-white"
            >
              <Smartphone className="h-3 w-3" aria-hidden="true" />
              <span>{isHi ? 'ऑल पोर्टल्स ऐप' : 'All Portals App'}</span>
            </a>
          </div>

          <div
            role="tablist"
            aria-label={isHi ? 'पोर्टल फ़िल्टर' : 'Portal filter'}
            className="flex items-center gap-0.5 rounded-lg bg-slate-950/35 p-0.5"
          >
            {(
              [
                {
                  id: 'all',
                  hi: `सभी (${OFFICIAL_GOVT_PORTALS.length})`,
                  en: `All (${OFFICIAL_GOVT_PORTALS.length})`,
                },
                { id: 'school', hi: 'शाला दर्पण', en: 'School' },
                { id: 'finance', hi: 'वेतन / वित्त', en: 'Payroll' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={portalTab === tab.id}
                onClick={() => setPortalTab(tab.id)}
                className={`shrink-0 whitespace-nowrap rounded-md px-2 py-0.5 text-[10.5px] font-semibold transition-colors sm:text-[11px] ${
                  portalTab === tab.id
                    ? 'bg-[var(--banner-title)] text-slate-950'
                    : 'text-emerald-100/85 hover:text-white'
                }`}
              >
                {isHi ? tab.hi : tab.en}
              </button>
            ))}
          </div>
        </div>

        {/* Strictly single-line horizontal portal strip (max 10 portals) with wider individual tiles */}
        <nav
          aria-label={isHi ? 'आधिकारिक पोर्टल त्वरित लिंक' : 'Official Portals Quick Links'}
          className="no-scrollbar flex w-full flex-nowrap items-stretch gap-2 overflow-x-auto pb-0.5"
        >
          {visiblePortals.map((portal) => (
            <a
              key={portal.id}
              href={portal.url}
              target="_blank"
              rel="noopener noreferrer"
              title={`${portal.name[lang]} (${portal.hostDisplay})`}
              className="group flex min-w-[132px] shrink-0 items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-3 py-1.5 text-white transition-colors duration-150 hover:border-[var(--banner-title)]/80 hover:bg-white/18 sm:min-w-[144px] xl:min-w-0 xl:flex-1"
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-white p-0.5 shadow-2xs ring-1 ring-white/30">
                <OfficialPortalLogo portalId={portal.id} className="h-5 w-5" />
              </span>
              <span className="truncate text-[11.5px] font-semibold leading-tight text-white/95 sm:text-xs">
                {portal.name[lang]}
              </span>
              <ArrowUpRight
                className="ml-auto h-3 w-3 shrink-0 text-emerald-200/70 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white"
                aria-hidden="true"
              />
            </a>
          ))}
        </nav>
      </div>
    </section>
  );
}
