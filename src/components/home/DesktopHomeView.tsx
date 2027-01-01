import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Calculator,
  FileSpreadsheet,
  FileText,
  MessageSquarePlus,
  Settings,
  Wrench,
} from 'lucide-react';
import { useSchoolData } from '../../context/SchoolDataContext';
import { useUserPrefs } from '../../context/UserPrefsContext';
import { STANDALONE_PORTALS_LIST } from '../../data/portalLinks';
import {
  ALL_UNIFIED_TOOLS,
  getCalculatorTools,
  getFormatTools,
} from '../../data/toolDirectory';
import { triggerHaptic } from '../../utils/haptics';
import { RAJASTHAN_CITY_THEMES } from '../../utils/rajasthanThemes';
import {
  getBlogHref,
  getLocalizedPath,
  getOrdersHref,
  getPortalsHref,
  getProfileHref,
  getSubdomainHref,
  getWorkspaceHref,
  isPlainLeftClick,
} from '../../utils/routes';
import { SOCIAL_PROFILES, TEACHER_WELCOME_IMAGE, TELEGRAM_GROUP_URL } from '../../utils/siteConstants';
import { OfficialPortalLogo } from '../OfficialPortalLogo';
import { ProgrammaticSeoLinks } from '../ProgrammaticSeoLinks';
import { SocialBrandIcon } from '../SocialFollowPanel';
import { Telegram3DIcon } from '../SocialShareBar';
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

export function DesktopHomeView({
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

  const totalToolsCount = ALL_UNIFIED_TOOLS.length;
  const totalCalcCount = getCalculatorTools().length;
  const totalFormatCount = getFormatTools().length;

  const toolsPreview = top8Tools.slice(0, 4);
  const calcPreview = top6Calculators.slice(0, 4);
  const formatPreview = top6Formats.slice(0, 4);
  const blogPreview = top6Blogs.slice(0, 4);
  const quickPortals = STANDALONE_PORTALS_LIST.slice(0, 4);
  const stripPortals = STANDALONE_PORTALS_LIST.slice(0, 10);

  const toHref = (p: string) => getLocalizedPath(p, lang);

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (isPlainLeftClick(e)) {
      e.preventDefault();
      triggerHaptic('selection');
      onNavigatePath?.(href);
    }
  };

  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-6 px-5 pt-4 pb-10 lg:px-7">
      {/* =================================================================
          1. HOMEPAGE HERO — 4-Column Wireframe Layout (Jaipur Dotted Theme)
             [Photo] | Greeting + Social Icons | 4 Stat Links | Quick Portals + CTAs
         ================================================================= */}
      <section
        aria-label={isHi ? 'शाला सहायक स्वागत बैनर' : 'ShalaSahayak Welcome Hero'}
        className={`rj-hero-base ${city.heroClass} rounded-3xl border border-rose-200/80 px-5 py-5 dark:border-rose-900/50 lg:px-6 lg:py-6`}
      >
        <div className="grid grid-cols-1 items-center gap-5 lg:grid-cols-12">
          {/* Col 1: Teacher Portrait */}
          <div className="flex justify-center lg:col-span-2 lg:justify-start">
            <div className="h-36 w-28 overflow-hidden rounded-2xl bg-white p-1 shadow-md ring-1 ring-rose-200/90 xl:h-40 xl:w-32 dark:bg-slate-900 dark:ring-rose-800/60">
              <img
                src={TEACHER_WELCOME_IMAGE}
                alt={isHi ? 'राजस्थानी शिक्षक अभिवादन' : 'Rajasthani teacher welcoming you'}
                width={128}
                height={160}
                className="h-full w-full rounded-xl object-cover object-top"
              />
            </div>
          </div>

          {/* Col 2: Greeting + Welcome + Follow Us On Social Row */}
          <div className="text-center lg:col-span-4 lg:text-left">
            <h1 className="text-xl font-semibold tracking-tight text-[#1f1620] xl:text-2xl dark:text-rose-50">
              {isProfileSet
                ? teacherName || schoolName
                : isHi
                  ? 'नमस्ते, शिक्षक साथियों'
                  : 'Namaste, Teachers'}
            </h1>
            <p className="mt-1 text-sm text-[#4a353b] dark:text-rose-200/90">
              {isProfileSet && teacherName && schoolName
                ? schoolName
                : isHi
                  ? 'शाला सहायक आपका स्वागत करता है।'
                  : 'ShalaSahayak welcomes you.'}
            </p>

            <div className="mt-2 flex items-center justify-center gap-2 lg:justify-start">
              <a
                href={toHref(getProfileHref())}
                onClick={(e) => handleLink(e, toHref(getProfileHref()))}
                className="haptic-tap inline-flex items-center gap-1.5 rounded-full bg-white/85 px-3 py-1 text-[11px] font-medium text-[#1f1620] ring-1 ring-rose-200/90 transition-colors hover:bg-white dark:bg-slate-900/80 dark:text-rose-100 dark:ring-rose-800/60"
              >
                <Settings className="h-3 w-3" aria-hidden="true" />
                <span>
                  {isProfileSet
                    ? isHi
                      ? 'वर्कस्पेस संपादित करें'
                      : 'Edit Workspace'
                    : isHi
                      ? 'अपना वर्कस्पेस सेट करें'
                      : 'Set Your Workspace'}
                </span>
              </a>
            </div>

            <div className="mt-3.5">
              <p className="mb-1.5 text-[11px] font-medium uppercase tracking-wider text-rose-900/80 dark:text-rose-200/80">
                {isHi ? 'हमसे जुड़ें' : 'Follow us on'}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-1.5 lg:justify-start">
                {SOCIAL_PROFILES.map((s) => (
                  <a
                    key={s.id}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => triggerHaptic('light')}
                    title={`${s.name} (${s.handle})`}
                    aria-label={`${s.name} — ${s.handle}`}
                    className={`haptic-tap flex h-8 w-8 items-center justify-center rounded-lg shadow-xs ring-1 transition-transform hover:-translate-y-0.5 ${HERO_SOCIAL_TINT[s.id]}`}
                  >
                    <SocialBrandIcon id={s.id} className="h-3.5 w-3.5" />
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Col 3: 4 Stacked Stat Rows (Real Live Counts) */}
          <div className="grid grid-cols-2 gap-2 lg:col-span-3 lg:grid-cols-1">
            <a
              href={toHref(getWorkspaceHref('formats-hub'))}
              onClick={(e) => {
                if (isPlainLeftClick(e)) {
                  e.preventDefault();
                  triggerHaptic('selection');
                  onOpenWorkspace('formats-hub');
                }
              }}
              className="haptic-tap flex items-center justify-between rounded-xl border border-rose-200/90 bg-white/90 px-3.5 py-2 text-xs font-medium text-[#1f1620] shadow-xs transition-colors hover:border-rose-400 hover:bg-white dark:border-rose-800/50 dark:bg-slate-900/85 dark:text-rose-50"
            >
              <span className="inline-flex items-center gap-2">
                <Wrench className="h-3.5 w-3.5 text-rose-600 dark:text-rose-400" aria-hidden="true" />
                <span className="tabular-nums">
                  {totalToolsCount}+ {isHi ? 'टूल्स' : 'Tools'}
                </span>
              </span>
              <ArrowRight className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
            </a>

            <a
              href={toHref(getWorkspaceHref('calculators-hub'))}
              onClick={(e) => {
                if (isPlainLeftClick(e)) {
                  e.preventDefault();
                  triggerHaptic('selection');
                  onOpenWorkspace('calculators-hub');
                }
              }}
              className="haptic-tap flex items-center justify-between rounded-xl border border-blue-200/90 bg-white/90 px-3.5 py-2 text-xs font-medium text-[#1f1620] shadow-xs transition-colors hover:border-blue-400 hover:bg-white dark:border-blue-900/50 dark:bg-slate-900/85 dark:text-rose-50"
            >
              <span className="inline-flex items-center gap-2">
                <Calculator className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                <span className="tabular-nums">
                  {totalCalcCount}+ {isHi ? 'कैलकुलेटर' : 'Calculators'}
                </span>
              </span>
              <ArrowRight className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
            </a>

            <a
              href={toHref(getWorkspaceHref('formats-hub'))}
              onClick={(e) => {
                if (isPlainLeftClick(e)) {
                  e.preventDefault();
                  triggerHaptic('selection');
                  onOpenWorkspace('formats-hub');
                }
              }}
              className="haptic-tap flex items-center justify-between rounded-xl border border-amber-200/90 bg-white/90 px-3.5 py-2 text-xs font-medium text-[#1f1620] shadow-xs transition-colors hover:border-amber-400 hover:bg-white dark:border-amber-900/50 dark:bg-slate-900/85 dark:text-rose-50"
            >
              <span className="inline-flex items-center gap-2">
                <FileSpreadsheet className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                <span className="tabular-nums">
                  {totalFormatCount}+ {isHi ? 'प्रपत्र' : 'Formats'}
                </span>
              </span>
              <ArrowRight className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
            </a>

            <a
              href={toHref(getOrdersHref())}
              onClick={(e) => handleLink(e, toHref(getOrdersHref()))}
              className="haptic-tap flex items-center justify-between rounded-xl border border-emerald-200/90 bg-white/90 px-3.5 py-2 text-xs font-medium text-[#1f1620] shadow-xs transition-colors hover:border-emerald-400 hover:bg-white dark:border-emerald-900/50 dark:bg-slate-900/85 dark:text-rose-50"
            >
              <span className="inline-flex items-center gap-2">
                <FileText className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                <span>{isHi ? 'आदेश व PDFs' : 'Orders & PDFs'}</span>
              </span>
              <ArrowRight className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
            </a>
          </div>

          {/* Col 4: Quick Links to Portals (4 Icon Squares) + Telegram + Give Suggestion */}
          <div className="flex flex-col items-center text-center lg:col-span-3 lg:items-start lg:text-left">
            <p className="text-xs font-semibold text-[#1f1620] dark:text-rose-50">
              {isHi ? 'त्वरित पोर्टल लिंक' : 'Quick links to Portals'}
            </p>
            <div className="mt-2.5 grid w-full max-w-[260px] grid-cols-4 gap-2">
              {quickPortals.map((portal) => (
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
                  title={portal.name[lang]}
                  aria-label={portal.name[lang]}
                  className="haptic-tap flex h-12 w-full items-center justify-center rounded-xl bg-white p-1.5 shadow-xs ring-1 ring-rose-200/80 transition-transform hover:-translate-y-0.5 hover:ring-[var(--accent-primary)] dark:bg-slate-900 dark:ring-slate-700"
                >
                  <OfficialPortalLogo portalId={portal.iconPortalId} className="h-7 w-7" />
                </a>
              ))}
            </div>

            <div className="mt-3 flex w-full max-w-[260px] flex-col gap-1.5">
              <a
                href={TELEGRAM_GROUP_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => triggerHaptic('light')}
                className="haptic-tap inline-flex items-center justify-center gap-2 rounded-xl bg-white/90 px-3 py-1.5 text-xs font-medium text-sky-800 ring-1 ring-sky-200 transition-colors hover:bg-white lg:justify-start dark:bg-slate-900/85 dark:text-sky-200 dark:ring-sky-800/70"
              >
                <Telegram3DIcon className="h-4 w-4 shrink-0" />
                <span>{isHi ? 'Telegram पर जुड़ें' : 'Join us on Telegram'}</span>
                <ArrowUpRight className="ml-auto h-3.5 w-3.5 shrink-0 opacity-70" aria-hidden="true" />
              </a>
              <a
                href={toHref(getWorkspaceHref('suggestions-hub'))}
                onClick={(e) => {
                  if (isPlainLeftClick(e)) {
                    e.preventDefault();
                    triggerHaptic('selection');
                    onOpenWorkspace('suggestions-hub');
                  }
                }}
                className="haptic-tap inline-flex items-center justify-center gap-2 rounded-xl bg-white/85 px-3 py-1.5 text-xs font-medium text-[#1f1620] ring-1 ring-rose-200/80 transition-colors hover:bg-white lg:justify-start dark:bg-slate-900/80 dark:text-rose-100 dark:ring-rose-800/60"
              >
                <MessageSquarePlus className="h-3.5 w-3.5 shrink-0 text-rose-600 dark:text-rose-400" aria-hidden="true" />
                <span>{isHi ? 'सुझाव दें' : 'Give suggestion'}</span>
                <ArrowRight className="ml-auto h-3.5 w-3.5 shrink-0 opacity-60" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          2. PORTALS STRIP (Tightly-Spaced Icon Squares) + MINIMAL SEARCH BAR
         ================================================================= */}
      <section
        aria-label={isHi ? 'पोर्टल्स एवं खोज' : 'Portals & Search'}
        className="relative z-30 grid grid-cols-1 items-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 shadow-[var(--tile-shadow)] lg:grid-cols-12"
      >
        <div className="flex items-center gap-2 overflow-x-auto pb-0.5 lg:col-span-8 xl:col-span-9">
          <a
            href={toHref(getPortalsHref())}
            onClick={(e) => handleLink(e, toHref(getPortalsHref()))}
            className="haptic-tap shrink-0 pr-1.5 text-xs font-semibold text-[var(--text-primary)] underline-offset-4 hover:text-[var(--accent-primary)] hover:underline"
          >
            {isHi ? 'पोर्टल्स' : 'Portals'}
          </a>
          <div className="flex items-center gap-1.5">
            {stripPortals.map((portal) => (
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
                title={portal.name[lang]}
                aria-label={portal.name[lang]}
                className="haptic-tap group flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-white p-1.5 transition-colors hover:border-[var(--accent-primary)] dark:bg-slate-800"
              >
                <OfficialPortalLogo portalId={portal.iconPortalId} className="h-6 w-6" />
              </a>
            ))}
            <a
              href={toHref(getPortalsHref())}
              onClick={(e) => handleLink(e, toHref(getPortalsHref()))}
              className="haptic-tap flex h-10 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-subtle)] px-2.5 text-[11px] font-medium text-[var(--text-primary)] hover:text-[var(--accent-primary)] tabular-nums"
            >
              +{Math.max(0, STANDALONE_PORTALS_LIST.length - stripPortals.length)}
            </a>
          </div>
        </div>

        <div className="lg:col-span-4 xl:col-span-3">
          <HomeInlineSearchBox lang={lang} minimal onOpenTool={onOpenTool} onNavigatePath={onNavigatePath} />
        </div>
      </section>

      {/* =================================================================
          3. TWO-COLUMN SPLIT: TOOLS (Left) | CALCULATORS (Right)
         ================================================================= */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Left: Tools */}
        <section aria-labelledby="home-tools-heading" className="flex flex-col">
          <div className="mb-3 flex items-center justify-between border-b border-[var(--border-subtle)] pb-2">
            <h2
              id="home-tools-heading"
              className="inline-flex items-center gap-2 text-base font-semibold text-[var(--text-primary)]"
            >
              <Wrench className="h-4.5 w-4.5 text-rose-600 dark:text-rose-400" aria-hidden="true" />
              <span>{isHi ? 'टूल्स' : 'Tools'}</span>
            </h2>
            <span className="text-[11px] font-normal tabular-nums text-[var(--text-muted)]">
              {totalToolsCount}+
            </span>
          </div>

          <div className="grid flex-1 grid-cols-2 gap-3 xl:grid-cols-4">
            {toolsPreview.map((tool) => (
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

          <div className="mt-3 text-center">
            <a
              href={toHref(getWorkspaceHref('formats-hub'))}
              onClick={(e) => {
                if (isPlainLeftClick(e)) {
                  e.preventDefault();
                  triggerHaptic('selection');
                  onOpenWorkspace('formats-hub');
                }
              }}
              className="haptic-tap inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-rose-400 hover:text-rose-700 dark:hover:text-rose-300"
            >
              <span>{isHi ? 'सभी देखें' : 'Explore All'}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </section>

        {/* Right: Calculators */}
        <section aria-labelledby="home-calc-heading" className="flex flex-col">
          <div className="mb-3 flex items-center justify-between border-b border-[var(--border-subtle)] pb-2">
            <h2
              id="home-calc-heading"
              className="inline-flex items-center gap-2 text-base font-semibold text-[var(--text-primary)]"
            >
              <Calculator className="h-4.5 w-4.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
              <span>{isHi ? 'कैलकुलेटर' : 'Calculators'}</span>
            </h2>
            <span className="text-[11px] font-normal tabular-nums text-[var(--text-muted)]">
              {totalCalcCount}+
            </span>
          </div>

          <div className="grid flex-1 grid-cols-2 gap-3 xl:grid-cols-4">
            {calcPreview.map((tool) => (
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

          <div className="mt-3 text-center">
            <a
              href={toHref(getWorkspaceHref('calculators-hub'))}
              onClick={(e) => {
                if (isPlainLeftClick(e)) {
                  e.preventDefault();
                  triggerHaptic('selection');
                  onOpenWorkspace('calculators-hub');
                }
              }}
              className="haptic-tap inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-blue-400 hover:text-blue-700 dark:hover:text-blue-300"
            >
              <span>{isHi ? 'सभी देखें' : 'Explore All'}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </section>
      </div>

      {/* =================================================================
          4. TWO-COLUMN SPLIT: FORMATS (Left) | BLOGS / RULE GUIDE (Right)
         ================================================================= */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Left: Formats */}
        <section aria-labelledby="home-formats-heading" className="flex flex-col">
          <div className="mb-3 flex items-center justify-between border-b border-[var(--border-subtle)] pb-2">
            <h2
              id="home-formats-heading"
              className="inline-flex items-center gap-2 text-base font-semibold text-[var(--text-primary)]"
            >
              <FileSpreadsheet className="h-4.5 w-4.5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
              <span>{isHi ? 'प्रपत्र व फॉर्मेट' : 'Formats'}</span>
            </h2>
            <span className="text-[11px] font-normal tabular-nums text-[var(--text-muted)]">
              {totalFormatCount}+
            </span>
          </div>

          <div className="grid flex-1 grid-cols-2 gap-3 xl:grid-cols-4">
            {formatPreview.map((tool) => (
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

          <div className="mt-3 flex flex-wrap items-center justify-center gap-2.5">
            <a
              href={toHref(getWorkspaceHref('formats-hub'))}
              onClick={(e) => {
                if (isPlainLeftClick(e)) {
                  e.preventDefault();
                  triggerHaptic('selection');
                  onOpenWorkspace('formats-hub');
                }
              }}
              className="haptic-tap inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-amber-400 hover:text-amber-700 dark:hover:text-amber-300"
            >
              <span>{isHi ? 'सभी देखें' : 'Explore All'}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <a
              href={toHref(getOrdersHref())}
              onClick={(e) => handleLink(e, toHref(getOrdersHref()))}
              className="haptic-tap inline-flex items-center gap-1.5 rounded-full bg-amber-600 px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-amber-700"
            >
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isHi ? 'आदेश' : 'Orders'}</span>
            </a>
          </div>
        </section>

        {/* Right: Blogs / Rule Guide */}
        <section aria-labelledby="home-blogs-heading" className="flex flex-col">
          <div className="mb-3 flex items-center justify-between border-b border-[var(--border-subtle)] pb-2">
            <h2
              id="home-blogs-heading"
              className="inline-flex items-center gap-2 text-base font-semibold text-[var(--text-primary)]"
            >
              <BookOpen className="h-4.5 w-4.5 text-red-700 dark:text-rose-400" aria-hidden="true" />
              <span>{isHi ? 'ब्लॉग / नियम गाइड' : 'Blogs / Rule Guide'}</span>
            </h2>
          </div>

          <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2">
            {blogPreview.map((post) => {
              const href = toHref(getBlogHref(post.slug));
              return (
                <a
                  key={post.slug}
                  href={href}
                  onClick={(e) => handleLink(e, href)}
                  className="haptic-tap group flex h-full items-start gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 shadow-[var(--tile-shadow)] transition-colors hover:border-red-400/70"
                >
                  <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-700 ring-1 ring-red-200/80 dark:bg-red-950/50 dark:text-rose-300 dark:ring-red-800/60">
                    <BookOpen className="h-4.5 w-4.5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-[13px] font-semibold leading-snug text-[var(--text-primary)] group-hover:text-red-700 dark:group-hover:text-rose-300">
                      {isHi ? post.titleHi : post.titleEn}
                    </h3>
                    <p className="mt-1.5 text-[11px] font-normal tabular-nums text-[var(--text-muted)]">
                      {post.readMinutes} {isHi ? 'मिनट' : 'min read'} · {post.updatedISO}
                    </p>
                  </div>
                </a>
              );
            })}
          </div>

          <div className="mt-3 text-center">
            <a
              href={toHref(getSubdomainHref('blogs'))}
              onClick={(e) => {
                if (isPlainLeftClick(e)) {
                  e.preventDefault();
                  triggerHaptic('selection');
                  onSelectSubdomain('blogs');
                }
              }}
              className="haptic-tap inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-red-400 hover:text-red-700 dark:hover:text-rose-300"
            >
              <span>{isHi ? 'सभी देखें' : 'Explore All'}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </section>
      </div>

      {/* =================================================================
          5. CONTRIBUTORS BANNER
         ================================================================= */}
      <WriterTelegramBanner lang={lang} onNavigatePath={onNavigatePath} />

      {/* =================================================================
          6. COMPLETE DIRECTORY
         ================================================================= */}
      <ProgrammaticSeoLinks lang={lang} onNavigatePath={onNavigatePath} />
    </div>
  );
}
