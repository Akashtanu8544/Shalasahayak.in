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
 * Full-width, single-row Official Portals bar styled in the unified
 * airy ice-white + royal-indigo ShalaSahayak design language.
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
      className="w-full border-b border-[var(--border-subtle)] bg-white/85 backdrop-blur-md dark:bg-[#0f162c]/90"
    >
      <div className="mx-auto w-full max-w-[1680px] px-3 py-2 sm:px-5 lg:px-7">
        <div className="flex items-center justify-between gap-2 pb-1.5">
          <div className="flex items-center gap-2">
            <Globe className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
            <span className="text-[11px] font-bold tracking-tight text-[var(--text-primary)] sm:text-xs">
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
              className="inline-flex items-center gap-1 rounded-lg border border-indigo-200/80 bg-indigo-50 px-2 py-0.5 text-[10.5px] font-bold text-indigo-700 transition-colors hover:bg-indigo-100 dark:border-indigo-500/35 dark:bg-indigo-950/60 dark:text-indigo-200 dark:hover:bg-indigo-900/60"
            >
              <Smartphone className="h-3 w-3" aria-hidden="true" />
              <span>{isHi ? 'ऑल पोर्टल्स ऐप' : 'All Portals App'}</span>
            </a>
          </div>

          <div
            role="tablist"
            aria-label={isHi ? 'पोर्टल फ़िल्टर' : 'Portal filter'}
            className="flex items-center gap-0.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-0.5"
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
                className={`shrink-0 whitespace-nowrap rounded-md px-2 py-0.5 text-[10.5px] font-semibold transition-all sm:text-[11px] ${
                  portalTab === tab.id
                    ? 'nav-pill-active text-white'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {isHi ? tab.hi : tab.en}
              </button>
            ))}
          </div>
        </div>

        {/* Strictly single-line horizontal portal strip */}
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
              className="group flex min-w-[132px] shrink-0 items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-[var(--text-primary)] shadow-2xs transition-all duration-150 hover:border-indigo-300 hover:bg-indigo-50/60 sm:min-w-[144px] xl:min-w-0 xl:flex-1 dark:hover:border-indigo-500/50 dark:hover:bg-indigo-950/40"
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-white p-0.5 shadow-2xs ring-1 ring-slate-200/80 dark:ring-slate-700">
                <OfficialPortalLogo portalId={portal.id} className="h-5 w-5" />
              </span>
              <span className="truncate text-[11.5px] font-semibold leading-tight text-[var(--text-primary)] sm:text-xs">
                {portal.name[lang]}
              </span>
              <ArrowUpRight
                className="ml-auto h-3 w-3 shrink-0 text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent-primary)]"
                aria-hidden="true"
              />
            </a>
          ))}
        </nav>
      </div>
    </section>
  );
}
