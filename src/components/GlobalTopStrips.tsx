import { ExternalLink, IdCard, Lightbulb, Sparkles } from 'lucide-react';
import { getToolByKey } from '../data/toolDirectory';
import type { Language } from '../types/portal';
import { type AppRoute } from '../utils/routes';
import { OfficialPortalLogo } from './OfficialPortalLogo';

export interface GlobalTopStripsProps {
  route: AppRoute;
  lang: Language;
  onNavigatePath: (path: string) => void;
}

interface QuickPortalLink {
  id: string;
  portalLogoId: string;
  labelHi: string;
  labelEn: string;
  shortHi: string;
  shortEn: string;
  url: string;
  accentClass: string;
}

const COMPACT_PORTALS: QuickPortalLink[] = [
  {
    id: 'shaladarpan-school',
    portalLogoId: 'shaladarpan',
    labelHi: 'शालादर्पण स्कूल लॉगिन',
    labelEn: 'ShalaDarpan School',
    shortHi: 'शालादर्पण',
    shortEn: 'ShalaDarpan',
    url: 'https://rajshaladarpan.rajasthan.gov.in/SD4/Home/Public2/Default.aspx',
    accentClass: 'hover:border-blue-400/70 hover:bg-blue-50/70 dark:hover:bg-blue-950/40',
  },
  {
    id: 'staff-login',
    portalLogoId: 'staff-window',
    labelHi: 'स्टाफ लॉगिन',
    labelEn: 'Staff Login',
    shortHi: 'स्टाफ',
    shortEn: 'Staff',
    url: 'https://rajshaladarpan.rajasthan.gov.in/SD4/Home/Staff/StaffLogin.aspx',
    accentClass: 'hover:border-teal-400/70 hover:bg-teal-50/70 dark:hover:bg-teal-950/40',
  },
  {
    id: 'beneficiary-login',
    portalLogoId: 'beneficiary-login',
    labelHi: 'बेनिफिशियरी लॉगिन',
    labelEn: 'Beneficiary Login',
    shortHi: 'बेनिफिशियरी',
    shortEn: 'Beneficiary',
    url: 'https://rajshaladarpan.rajasthan.gov.in/SD4/BSP/Home/DBT_CommonLogin.aspx',
    accentClass: 'hover:border-violet-400/70 hover:bg-violet-50/70 dark:hover:bg-violet-950/40',
  },
  {
    id: 'udise-plus',
    portalLogoId: 'udise-plus',
    labelHi: 'UDISE+',
    labelEn: 'UDISE+',
    shortHi: 'UDISE+',
    shortEn: 'UDISE+',
    url: 'https://udiseplus.gov.in',
    accentClass: 'hover:border-orange-400/70 hover:bg-orange-50/70 dark:hover:bg-orange-950/40',
  },
  {
    id: 'sso-raj',
    portalLogoId: 'sso-sipf',
    labelHi: 'SSO लॉगिन',
    labelEn: 'SSO Login',
    shortHi: 'SSO',
    shortEn: 'SSO',
    url: 'https://sso.rajasthan.gov.in',
    accentClass: 'hover:border-emerald-400/70 hover:bg-emerald-50/70 dark:hover:bg-emerald-950/40',
  },
  {
    id: 'ifms-3',
    portalLogoId: 'ifms3',
    labelHi: 'IFMS 3.0',
    labelEn: 'IFMS 3.0',
    shortHi: 'IFMS',
    shortEn: 'IFMS',
    url: 'https://ifms.rajasthan.gov.in',
    accentClass: 'hover:border-indigo-400/70 hover:bg-indigo-50/70 dark:hover:bg-indigo-950/40',
  },
  {
    id: 'paymanager',
    portalLogoId: 'paymanager',
    labelHi: 'पे-मैनेजर',
    labelEn: 'PayManager',
    shortHi: 'PayMgr',
    shortEn: 'PayMgr',
    url: 'https://paymanager.rajasthan.gov.in',
    accentClass: 'hover:border-amber-400/70 hover:bg-amber-50/70 dark:hover:bg-amber-950/40',
  },
  {
    id: 'rghs',
    portalLogoId: 'rghs',
    labelHi: 'RGHS',
    labelEn: 'RGHS',
    shortHi: 'RGHS',
    shortEn: 'RGHS',
    url: 'https://rghs.rajasthan.gov.in',
    accentClass: 'hover:border-rose-400/70 hover:bg-rose-50/70 dark:hover:bg-rose-950/40',
  },
  {
    id: 'rbse',
    portalLogoId: 'rbse',
    labelHi: 'RBSE बोर्ड',
    labelEn: 'RBSE Board',
    shortHi: 'RBSE',
    shortEn: 'RBSE',
    url: 'https://rajeduboard.rajasthan.gov.in',
    accentClass: 'hover:border-amber-400/70 hover:bg-amber-50/70 dark:hover:bg-amber-950/40',
  },
  {
    id: 'pm-poshan',
    portalLogoId: 'pm-poshan',
    labelHi: 'PM पोषण / MDM',
    labelEn: 'PM POSHAN',
    shortHi: 'MDM',
    shortEn: 'MDM',
    url: 'https://pmposhan.education.gov.in',
    accentClass: 'hover:border-orange-400/70 hover:bg-orange-50/70 dark:hover:bg-orange-950/40',
  },
  {
    id: 'rajkaj',
    portalLogoId: 'rajkaj',
    labelHi: 'राजकाज',
    labelEn: 'RajKaj',
    shortHi: 'RajKaj',
    shortEn: 'RajKaj',
    url: 'https://rajkaj.rajasthan.gov.in',
    accentClass: 'hover:border-indigo-400/70 hover:bg-indigo-50/70 dark:hover:bg-indigo-950/40',
  },
];

const CALCULATOR_WORKSPACE_IDS = new Set([
  'calculators-hub',
  'eighth-cpc',
  'fixation',
]);

/**
 * Returns true if the current route is any Calculator page or Calculator tool,
 * where the small quick-portal strip should stay hidden.
 */
export function isCalculatorRoute(route: AppRoute): boolean {
  if (route.kind === 'calculator') return true;
  if (route.kind === 'workspace' && CALCULATOR_WORKSPACE_IDS.has(route.id)) {
    return true;
  }
  if (route.kind === 'suite-tool') {
    const tool = getToolByKey(`suite:${route.slug}`);
    if (tool?.isCalculator || tool?.primaryCategory === 'calculators-hub') return true;
  }
  return false;
}

/**
 * Global strips displayed immediately below <Header />:
 * 1. Contributor & Tool-Suggestion Promotional Strip (shown above EVERY page, compact single-row on mobile).
 * 2. Quick Official Portal Access Bar (shown on inner non-calculator pages; hidden on Home where the dedicated full Most-Used Portal Strip lives).
 */
export function GlobalTopStrips({
  route,
  lang,
}: GlobalTopStripsProps) {
  const isHi = lang === 'hi';
  const isHub = route.kind === 'hub';
  const showPortalBar = !isCalculatorRoute(route) && !isHub;

  return (
    <div className="w-full">
      {/* 1. Promotional Strip — Shown above EVERY page (single-row compact on mobile) */}
      <div
        role="region"
        aria-label={isHi ? 'शिक्षक टूल सुझाव एवं योगदानकर्ता आमंत्रण' : 'Teacher tool suggestions and contributor invitation'}
        className="border-b border-indigo-400/40 bg-gradient-to-r from-[#3730a3] via-[#4f46e5] to-[#3730a3] text-white dark:border-indigo-500/30"
      >
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-2 px-3 py-1.5 sm:flex-wrap sm:px-7 sm:py-2 lg:px-10">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#f6c445] text-slate-950 shadow-xs">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            {/* Concise single-line mobile invite */}
            <p className="truncate text-[11.5px] font-medium text-emerald-50 sm:hidden">
              {isHi ? (
                <>
                  <strong className="font-bold text-[#f6c445]">टूल सुझाव दें</strong> — अपने नाम व प्रोफ़ाइल सहित बनवाएँ!
                </>
              ) : (
                <>
                  <strong className="font-bold text-[#f6c445]">Suggest a Tool</strong> — get credited with your name!
                </>
              )}
            </p>
            {/* Full desktop invite */}
            <p className="hidden text-xs font-medium leading-snug text-emerald-50 sm:block sm:text-[13px]">
              {isHi ? (
                <>
                  <strong className="font-bold text-[#f6c445]">शिक्षक साथियों से आमंत्रण:</strong>{' '}
                  अपने विद्यालय/कार्यालय की समस्या या ज़रूरी टूल का सुझाव दें —{' '}
                  <span className="font-semibold text-white underline decoration-[#f6c445]/70 underline-offset-2">
                    आपके नाम व शिक्षक प्रोफ़ाइल के साथ
                  </span>{' '}
                  नया टूल बनवाएँ!
                </>
              ) : (
                <>
                  <strong className="font-bold text-[#f6c445]">Invite for Rajasthan Teachers:</strong>{' '}
                  Share your school/office problem or suggest a needed tool &mdash; get it built{' '}
                  <span className="font-semibold text-white underline decoration-[#f6c445]/70 underline-offset-2">
                    credited with your Name &amp; Teacher Profile
                  </span>
                  !
                </>
              )}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <a
              href="/contributor#apply-form"
              className="inline-flex h-7 items-center gap-1 rounded-lg bg-[#f6c445] px-2.5 text-[11px] font-bold text-slate-950 whitespace-nowrap shadow-xs transition-opacity hover:opacity-90 sm:text-xs"
            >
              <Lightbulb className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="sm:hidden">{isHi ? 'सुझाव दें' : 'Suggest'}</span>
              <span className="hidden sm:inline">{isHi ? 'सुझाव दें / टूल माँगें' : 'Suggest a Tool'}</span>
            </a>
            <a
              href="/contributor#apply-form"
              className="hidden h-7 items-center gap-1 rounded-lg border border-white/25 bg-white/10 px-2.5 text-[11px] font-semibold text-white whitespace-nowrap transition-colors hover:bg-white/20 sm:inline-flex sm:text-xs"
            >
              <IdCard className="h-3.5 w-3.5 shrink-0 text-[#f6c445]" aria-hidden="true" />
              <span>{isHi ? 'योगदानकर्ता बनें' : 'Become Contributor'}</span>
            </a>
          </div>
        </div>
      </div>

      {/* 2. Small Official Portal Quick-Access Bar — Every page EXCEPT calculator tools (hidden on mobile Hub since full portals grid is directly below) */}
      {showPortalBar && (
        <nav
          aria-label={isHi ? 'त्वरित राजकीय पोर्टल लॉगिन' : 'Quick Official Portal Logins'}
          className={`border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 ${
            isHub ? 'hidden sm:block' : 'block'
          }`}
        >
          <div className="mx-auto flex max-w-[1440px] items-center gap-2 overflow-x-auto px-3 py-1 no-scrollbar sm:px-7 lg:px-10">
            <span className="hidden shrink-0 text-[11px] font-semibold text-[var(--text-muted)] md:inline">
              {isHi ? 'त्वरित पोर्टल:' : 'Quick Portals:'}
            </span>
            <div className="flex flex-nowrap items-center gap-1.5">
              {COMPACT_PORTALS.map((portal) => (
                <a
                  key={portal.id}
                  href={portal.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`group inline-flex h-7 shrink-0 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-[11px] font-semibold leading-none text-[var(--text-primary)] transition-colors sm:px-2.5 sm:text-xs ${portal.accentClass}`}
                >
                  <OfficialPortalLogo
                    portalId={portal.portalLogoId}
                    className="h-4 w-4 shrink-0"
                  />
                  <span className="whitespace-nowrap sm:hidden">
                    {isHi ? portal.shortHi : portal.shortEn}
                  </span>
                  <span className="hidden whitespace-nowrap sm:inline">
                    {isHi ? portal.labelHi : portal.labelEn}
                  </span>
                  <ExternalLink
                    className="hidden h-2.5 w-2.5 shrink-0 text-[var(--text-muted)] opacity-55 transition-opacity group-hover:opacity-100 sm:inline-block"
                    aria-hidden="true"
                  />
                </a>
              ))}
            </div>
          </div>
        </nav>
      )}
    </div>
  );
}
