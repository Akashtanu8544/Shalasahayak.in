import {
  ArrowRight,
  BookOpen,
  Calculator,
  FileSpreadsheet,
  FileText,
  Settings,
  Smartphone,
  Wrench,
} from 'lucide-react';
import { useSchoolData } from '../../context/SchoolDataContext';
import { useUserPrefs } from '../../context/UserPrefsContext';
import { STANDALONE_PORTALS_LIST } from '../../data/portalLinks';
import { ALL_UNIFIED_TOOLS } from '../../data/toolDirectory';
import { triggerHaptic } from '../../utils/haptics';
import { RAJASTHAN_CITY_THEMES } from '../../utils/rajasthanThemes';
import {
  getAppsHref,
  getBlogHref,
  getLocalizedPath,
  getOrdersHref,
  getPortalsHref,
  getProfileHref,
  getSubdomainHref,
  getWorkspaceHref,
  isPlainLeftClick,
} from '../../utils/routes';
import { SOCIAL_PROFILES, TEACHER_WELCOME_IMAGE } from '../../utils/siteConstants';
import { OfficialPortalLogo } from '../OfficialPortalLogo';
import { ProgrammaticSeoLinks } from '../ProgrammaticSeoLinks';
import { SocialBrandIcon } from '../SocialFollowPanel';
import { HomeInlineSearchBox } from './HomeInlineSearchBox';
import { IconToolCard } from './IconToolCard';
import { WriterTelegramBanner } from './WriterTelegramBanner';
import type { HomeViewSharedProps } from './homeData';

const HERO_SOCIAL_TINT: Record<string, string> = {
  youtube: 'bg-white text-red-600 ring-rose-200 dark:bg-slate-900 dark:text-red-400 dark:ring-rose-800/60',
  x: 'bg-white text-slate-900 ring-slate-200 dark:bg-slate-900 dark:text-white dark:ring-slate-700',
  facebook: 'bg-white text-[#1877f2] ring-blue-200 dark:bg-slate-900 dark:text-blue-400 dark:ring-blue-800/60',
  substack: 'bg-white text-[#ff6719] ring-orange-200 dark:bg-slate-900 dark:text-orange-400 dark:ring-orange-800/60',
  reddit: 'bg-white text-[#ff4500] ring-orange-200 dark:bg-slate-900 dark:text-orange-400 dark:ring-orange-800/60',
  instagram: 'bg-white text-[#e1306c] ring-pink-200 dark:bg-slate-900 dark:text-pink-400 dark:ring-pink-800/60',
  medium: 'bg-white text-slate-900 ring-slate-200 dark:bg-slate-900 dark:text-white dark:ring-slate-700',
  telegram: 'bg-[#0088cc] text-white ring-[#0088cc]',
};

export function MobileHomeView({
  lang,
  top8Tools,
  top6Calculators,
  top6Formats,
  top6Blogs,
  onSelectSubdomain,
  onOpenWorkspace,
  onOpenTool,
  onNavigatePath,
}: HomeViewSharedProps) {
  const isHi = lang === 'hi';
  const city = RAJASTHAN_CITY_THEMES.jaipur;
  const { isPinned, togglePin } = useUserPrefs();
  const { schoolProfile } = useSchoolData();

  const teacherName = (schoolProfile.userName || '').trim();
  const schoolName = (schoolProfile.schoolName || '').trim();
  const isProfileSet = Boolean(teacherName || schoolName);

  const toHref = (p: string) => getLocalizedPath(p, lang);

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (isPlainLeftClick(e)) {
      e.preventDefault();
      triggerHaptic('selection');
      onNavigatePath?.(href);
    }
  };

  return (
    <div className="w-full space-y-6 px-3.5 pt-3.5 pb-8">
      {/* 1. Hero Product Banner (Jaipur Dotted + Big Teacher Name + Icon-First Social) */}
      <section className={`rj-hero-base ${city.heroClass} rounded-3xl px-4 py-6 text-center`}>
        <div className="mx-auto mb-3 h-20 w-20 overflow-hidden rounded-2xl bg-white p-1 shadow-md ring-2 ring-rose-200/80 dark:bg-slate-900 dark:ring-rose-800/60">
          <img
            src={TEACHER_WELCOME_IMAGE}
            alt={isHi ? 'राजस्थानी शिक्षक अभिवादन' : 'Rajasthani teacher greeting'}
            width={80}
            height={80}
            className="h-full w-full rounded-xl object-cover"
          />
        </div>

        <p className={`text-[11px] font-extrabold uppercase tracking-widest ${city.accentText}`}>
          {isHi ? 'खम्मा घणी गुरुजन' : 'Khamma Ghani'}
        </p>

        {isProfileSet ? (
          <>
            <h1 className="mt-1 text-2xl font-extrabold leading-tight tracking-tight text-[#1f1620] dark:text-rose-50">
              {teacherName || schoolName}
            </h1>
            {teacherName && schoolName && (
              <p className="mt-0.5 text-xs font-bold text-rose-800/85 dark:text-rose-200/90">
                {schoolName}
              </p>
            )}
          </>
        ) : (
          <>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#1f1620] dark:text-rose-50">
              {isHi ? 'शाला सहायक' : 'ShalaSahayak'}
            </h1>
            <a
              href={toHref(getProfileHref())}
              onClick={(e) => handleLink(e, toHref(getProfileHref()))}
              className="haptic-tap mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-[#111827] px-4 py-1.5 text-xs font-extrabold text-[#fde68a]"
            >
              <Settings className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isHi ? 'अपना वर्कस्पेस सेट करें' : 'Set Your Workspace'}</span>
            </a>
          </>
        )}

        {/* Icon-First Social Media Instilled in Hero */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          {SOCIAL_PROFILES.map((s) => (
            <a
              key={s.id}
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => triggerHaptic('light')}
              aria-label={s.name}
              className={`haptic-tap flex h-9 w-9 items-center justify-center rounded-xl shadow-xs ring-1 ${HERO_SOCIAL_TINT[s.id]}`}
            >
              <SocialBrandIcon id={s.id} className="h-4 w-4" />
            </a>
          ))}
        </div>
      </section>

      {/* 2. Tight Portal Strip + Minimalistic Search Bar */}
      <section className="relative z-30 space-y-2.5 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 shadow-[var(--tile-shadow)]">
        <div className="flex items-start gap-1 overflow-x-auto pb-0.5">
          <a
            href={toHref(getPortalsHref())}
            onClick={(e) => handleLink(e, toHref(getPortalsHref()))}
            className="haptic-tap flex h-13 w-12 shrink-0 flex-col items-center justify-center rounded-2xl bg-[#111827] text-[10px] font-medium text-[#fde68a] dark:bg-[#fde68a] dark:text-[#111827]"
          >
            <span>{isHi ? 'सभी' : 'All'}</span>
            <span className="tabular-nums">{STANDALONE_PORTALS_LIST.length}</span>
          </a>
          {STANDALONE_PORTALS_LIST.slice(0, 11).map((portal) => (
            <a
              key={portal.id}
              href={portal.guideHref ? toHref(portal.guideHref) : portal.url}
              target={portal.guideHref ? undefined : '_blank'}
              rel={portal.guideHref ? undefined : 'noopener noreferrer'}
              onClick={(e) => {
                if (portal.guideHref && isPlainLeftClick(e)) {
                  e.preventDefault();
                  triggerHaptic('selection');
                  onNavigatePath?.(toHref(portal.guideHref));
                }
              }}
              className="haptic-tap flex w-[72px] shrink-0 flex-col items-center gap-1 rounded-xl px-1 py-1 text-center"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white p-1 ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
                <OfficialPortalLogo portalId={portal.iconPortalId} className="h-5 w-5" />
              </span>
              <span className="w-full text-[9.5px] font-medium leading-tight text-[var(--text-primary)]">
                {portal.name[lang]}
              </span>
            </a>
          ))}
        </div>

        <HomeInlineSearchBox lang={lang} minimal onOpenTool={onOpenTool} onNavigatePath={onNavigatePath} />
      </section>

      {/* 3. Top 8 Tools (Icon-Focused, Centered, Full Text) */}
      <section className="text-center">
        <h2 className="text-lg font-semibold text-[var(--text-primary)]">
          <Wrench className="mr-1.5 inline h-5 w-5 text-rose-600" aria-hidden="true" />
          {isHi ? `प्रमुख टूल्स (${ALL_UNIFIED_TOOLS.length}+)` : `Top Tools (${ALL_UNIFIED_TOOLS.length}+)`}
        </h2>
        <div className="mt-3.5 grid grid-cols-2 gap-3">
          {top8Tools.map((tool) => (
            <IconToolCard
              key={tool.key}
              tool={tool}
              lang={lang}
              pinned={isPinned(tool.key)}
              accentTint="bg-rose-50 ring-rose-200/80 dark:bg-rose-950/50 dark:ring-rose-800/60"
              onTogglePin={togglePin}
              onOpenTool={onOpenTool}
            />
          ))}
        </div>
      </section>

      {/* 4. Calculators */}
      <section className="text-center">
        <h2 className="text-lg font-semibold text-[var(--text-primary)]">
          <Calculator className="mr-1.5 inline h-5 w-5 text-blue-600" aria-hidden="true" />
          {isHi ? 'कैलकुलेटर' : 'Calculators'}
        </h2>
        <div className="mt-3.5 grid grid-cols-2 gap-3">
          {top6Calculators.map((tool) => (
            <IconToolCard
              key={tool.key}
              tool={tool}
              lang={lang}
              pinned={isPinned(tool.key)}
              accentTint="bg-blue-50 ring-blue-200/80 dark:bg-blue-950/50 dark:ring-blue-800/60"
              onTogglePin={togglePin}
              onOpenTool={onOpenTool}
            />
          ))}
        </div>
        <a
          href={toHref(getWorkspaceHref('calculators-hub'))}
          onClick={(e) => {
            if (isPlainLeftClick(e)) {
              e.preventDefault();
              onOpenWorkspace('calculators-hub');
            }
          }}
          className="haptic-tap mt-3.5 inline-flex h-9.5 items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 text-xs font-bold"
        >
          <span>{isHi ? 'सभी कैलकुलेटर' : 'All Calculators'}</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </section>

      {/* 5. Formats & Orders */}
      <section className="text-center">
        <h2 className="text-lg font-semibold text-[var(--text-primary)]">
          <FileSpreadsheet className="mr-1.5 inline h-5 w-5 text-amber-600" aria-hidden="true" />
          {isHi ? 'प्रपत्र व आदेश' : 'Formats & Orders'}
        </h2>
        <div className="mt-3.5 grid grid-cols-2 gap-3">
          {top6Formats.map((tool) => (
            <IconToolCard
              key={tool.key}
              tool={tool}
              lang={lang}
              pinned={isPinned(tool.key)}
              accentTint="bg-amber-50 ring-amber-200/80 dark:bg-amber-950/50 dark:ring-amber-800/60"
              onTogglePin={togglePin}
              onOpenTool={onOpenTool}
            />
          ))}
        </div>
        <a
          href={toHref(getOrdersHref())}
          onClick={(e) => handleLink(e, toHref(getOrdersHref()))}
          className="haptic-tap mt-3.5 inline-flex h-10 items-center gap-1.5 rounded-full bg-amber-600 px-5 text-xs font-bold text-white"
        >
          <FileText className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{isHi ? 'सभी राजकीय आदेश' : 'View Govt. Orders'}</span>
        </a>
      </section>

      {/* 6. Mobile App Card */}
      <section className="rj-hero-base rj-hero-udaipur rounded-3xl p-5 text-center">
        <h2 className="text-lg font-extrabold text-[var(--text-primary)]">
          <Smartphone className="mr-1.5 inline h-5 w-5 text-teal-700" aria-hidden="true" />
          {isHi ? 'ShalaSahayak ऐप (PWA)' : 'ShalaSahayak App (PWA)'}
        </h2>
        <a
          href={toHref(getAppsHref())}
          onClick={(e) => handleLink(e, toHref(getAppsHref()))}
          className="haptic-tap mt-3 inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#111827] px-5 text-xs font-bold text-white dark:bg-[#fde68a] dark:text-[#111827]"
        >
          <span>{isHi ? 'डाउनलोड करें' : 'Download App'}</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </section>

      {/* 7. Blogs */}
      <section className="text-center">
        <h2 className="text-lg font-semibold text-[var(--text-primary)]">
          <BookOpen className="mr-1.5 inline h-5 w-5 text-red-700" aria-hidden="true" />
          {isHi ? 'ब्लॉग व गाइड' : 'Blogs & Guides'}
        </h2>
        <div className="mt-3.5 space-y-2.5">
          {top6Blogs.map((post) => {
            const href = toHref(getBlogHref(post.slug));
            return (
              <a
                key={post.slug}
                href={href}
                onClick={(e) => handleLink(e, href)}
                className="haptic-tap flex flex-col items-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-center shadow-[var(--tile-shadow)]"
              >
                <span className="text-sm font-extrabold leading-snug text-[var(--text-primary)]">
                  {isHi ? post.titleHi : post.titleEn}
                </span>
                <span className="mt-1 text-[11px] font-semibold tabular-nums text-[var(--text-muted)]">
                  {post.readMinutes} min · {post.updatedISO}
                </span>
              </a>
            );
          })}
        </div>
        <a
          href={toHref(getSubdomainHref('blogs'))}
          onClick={(e) => {
            if (isPlainLeftClick(e)) {
              e.preventDefault();
              onSelectSubdomain('blogs');
            }
          }}
          className="haptic-tap mt-3.5 inline-flex h-9.5 items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 text-xs font-bold"
        >
          <span>{isHi ? 'सभी ब्लॉग' : 'All Blogs'}</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </section>

      {/* 8. Writer & Suggestion Telegram Banner */}
      <WriterTelegramBanner lang={lang} onNavigatePath={onNavigatePath} />

      <ProgrammaticSeoLinks lang={lang} onNavigatePath={onNavigatePath} />
    </div>
  );
}
