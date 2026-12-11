import { ExternalLink, IdCard, Lightbulb, Sparkles } from 'lucide-react';
import { getToolByKey } from '../data/toolDirectory';
import type { Language } from '../types/portal';
import { isPlainLeftClick, type AppRoute } from '../utils/routes';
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
  url: string;
  accentClass: string;
}

const COMPACT_PORTALS: QuickPortalLink[] = [
  {
    id: 'shaladarpan-school',
    portalLogoId: 'shaladarpan',
    labelHi: 'शालादर्पण स्कूल लॉगिन',
    labelEn: 'ShalaDarpan School',
    url: 'https://rajshaladarpan.rajasthan.gov.in/SD2/Home/Public2/Default.aspx',
    accentClass: 'hover:border-blue-400/70 hover:bg-blue-50/70 dark:hover:bg-blue-950/40',
  },
  {
    id: 'staff-login',
    portalLogoId: 'staff-window',
    labelHi: 'स्टाफ लॉगिन',
    labelEn: 'Staff Login',
    url: 'https://rajshaladarpan.rajasthan.gov.in/SD2/Home/Staff/StaffLogin.aspx',
    accentClass: 'hover:border-teal-400/70 hover:bg-teal-50/70 dark:hover:bg-teal-950/40',
  },
  {
    id: 'beneficiary-login',
    portalLogoId: 'beneficiary-login',
    labelHi: 'बेनिफिशियरी लॉगिन',
    labelEn: 'Beneficiary Login',
    url: 'https://rajshaladarpan.rajasthan.gov.in/SD2/Home/Public2/BeneficiarySchemePortal.aspx',
    accentClass: 'hover:border-violet-400/70 hover:bg-violet-50/70 dark:hover:bg-violet-950/40',
  },
  {
    id: 'udise-plus',
    portalLogoId: 'udise-plus',
    labelHi: 'UDISE+',
    labelEn: 'UDISE+',
    url: 'https://udiseplus.gov.in',
    accentClass: 'hover:border-orange-400/70 hover:bg-orange-50/70 dark:hover:bg-orange-950/40',
  },
  {
    id: 'sso-raj',
    portalLogoId: 'sso-sipf',
    labelHi: 'SSO लॉगिन',
    labelEn: 'SSO Login',
    url: 'https://sso.rajasthan.gov.in',
    accentClass: 'hover:border-emerald-400/70 hover:bg-emerald-50/70 dark:hover:bg-emerald-950/40',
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
    if (tool?.primaryCategory === 'calculators-hub') return true;
  }
  return false;
}

/**
 * Global strips displayed immediately below <Header />:
 * 1. Contributor & Tool-Suggestion Promotional Strip (shown above EVERY page).
 * 2. Small Official Portal Quick-Access Bar (shown on EVERY page EXCEPT calculator tools).
 */
export function GlobalTopStrips({
  route,
  lang,
  onNavigatePath,
}: GlobalTopStripsProps) {
  const isHi = lang === 'hi';
  const showPortalBar = !isCalculatorRoute(route);

  const handleInternalLink = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    if (isPlainLeftClick(e)) {
      e.preventDefault();
      onNavigatePath(href);
    }
  };

  return (
    <div className="w-full">
      {/* 1. Promotional Strip — Shown above EVERY page */}
      <div
        role="region"
        aria-label={isHi ? 'शिक्षक टूल सुझाव एवं योगदानकर्ता आमंत्रण' : 'Teacher tool suggestions and contributor invitation'}
        className="border-b border-amber-300/60 bg-gradient-to-r from-[#093c34] via-[#0d4f44] to-[#093c34] text-white dark:border-amber-500/30"
      >
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-7 lg:px-10">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#f6c445] text-slate-950 shadow-xs">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <p className="text-xs font-medium leading-snug text-emerald-50 sm:text-[13px]">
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
              href="/suggestions#suggest-tool"
              onClick={(e) => handleInternalLink(e, '/suggestions#suggest-tool')}
              className="inline-flex h-7 items-center gap-1 rounded-lg bg-[#f6c445] px-2.5 text-[11px] font-bold text-slate-950 shadow-xs transition-opacity hover:opacity-90 sm:text-xs"
            >
              <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isHi ? 'सुझाव दें / टूल माँगें' : 'Suggest a Tool'}</span>
            </a>
            <a
              href="/suggestions#contributors"
              onClick={(e) => handleInternalLink(e, '/suggestions#contributors')}
              className="inline-flex h-7 items-center gap-1 rounded-lg border border-white/25 bg-white/10 px-2.5 text-[11px] font-semibold text-white transition-colors hover:bg-white/20 sm:text-xs"
            >
              <IdCard className="h-3.5 w-3.5 text-[#f6c445]" aria-hidden="true" />
              <span>{isHi ? 'योगदानकर्ता शिक्षक' : 'Contributors'}</span>
            </a>
          </div>
        </div>
      </div>

      {/* 2. Small Official Portal Quick-Access Bar — Every page EXCEPT calculator tools */}
      {showPortalBar && (
        <nav
          aria-label={isHi ? 'त्वरित राजकीय पोर्टल लॉगिन' : 'Quick Official Portal Logins'}
          className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/95"
        >
          <div className="mx-auto flex max-w-[1440px] items-center gap-2 overflow-x-auto px-4 py-1.5 no-scrollbar sm:px-7 lg:px-10">
            <span className="hidden shrink-0 text-[11px] font-bold tracking-wide text-[var(--text-muted)] md:inline">
              {isHi ? 'त्वरित पोर्टल:' : 'Quick Portals:'}
            </span>
            <div className="flex items-center gap-1.5 sm:gap-2">
              {COMPACT_PORTALS.map((portal) => (
                <a
                  key={portal.id}
                  href={portal.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`group inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-2.5 py-1 text-[11.5px] font-semibold text-[var(--text-primary)] transition-all sm:text-xs ${portal.accentClass}`}
                >
                  <OfficialPortalLogo
                    portalId={portal.portalLogoId}
                    className="h-5 w-5 shrink-0 transition-transform group-hover:scale-105"
                  />
                  <span className="whitespace-nowrap">
                    {isHi ? portal.labelHi : portal.labelEn}
                  </span>
                  <ExternalLink
                    className="h-2.5 w-2.5 shrink-0 text-[var(--text-muted)] opacity-60 transition-opacity group-hover:opacity-100"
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
