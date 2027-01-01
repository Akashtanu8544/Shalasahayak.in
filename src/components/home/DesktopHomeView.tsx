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

  const toolsGrid = top8Tools.slice(0, 8);
  const calcGrid = top6Calculators.slice(0, 8);
  const formatGrid = top6Formats.slice(0, 8);
  const blogGrid = top6Blogs.slice(0, 8);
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
    <div className="hidden md:block mx-auto w-full max-w-[1440px] space-y-8 px-6 pt-5 pb-8 lg:px-8">
      {/* =================================================================
          1. HOMEPAGE HERO — 4-Column Wireframe Layout (Jaipur Dotted Theme)
         ================================================================= */}
      <section
        aria-label={isHi ? 'शाला सहायक स्वागत बैनर' : 'ShalaSahayak Welcome Hero'}
        className={`rj-hero-base ${city.heroClass} rounded-3xl border border-rose-200/80 px-6 py-6 dark:border-rose-900/50`}
      >
        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
          {/* Col 1: Teacher Portrait */}
          <div className="flex justify-center lg:col-span-2 lg:justify-start">
            <div className="h-40 w-32 overflow-hidden rounded-2xl bg-white p-1 shadow-md ring-1 ring-rose-200/90 dark:bg-slate-900 dark:ring-rose-800/60">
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
            <h1 className="text-2xl font-extrabold tracking-tight text-[#1f1620] xl:text-[2rem] dark:text-rose-50">
              {isProfileSet
                ? teacherName || schoolName
                : isHi
                  ? 'नमस्ते, शिक्षक साथियों'
                  : 'Namaste, Teachers'}
            </h1>
            <p className="mt-1 text-base font-medium text-[#4a353b] dark:text-rose-200/90">
              {isProfileSet && teacherName && schoolName
                ? schoolName
                : isHi
                  ? 'शाला सहायक आपका स्वागत करता है।'
                  : 'ShalaSahayak welcomes you.'}
            </p>

            <div className="mt-2.5 flex items-center justify-center gap-2 lg:justify-start">
              <a
                href={toHref(getProfileHref())}
                onClick={(e) => handleLink(e, toHref(getProfileHref()))}
                className="haptic-tap inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3.5 py-1 text-xs font-semibold text-[#1f1620] ring-1 ring-rose-200/90 transition-colors hover:bg-white dark:bg-slate-900/80 dark:text-rose-100 dark:ring-rose-800/60"
              >
                <Settings className="h-3.5 w-3.5" aria-hidden="true" />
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

            <div className="mt-4">
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-rose-900/80 dark:text-rose-200/80">
                {isHi ? 'हमसे जुड़ें' : 'Follow us on'}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2 lg:justify-start">
                {SOCIAL_PROFILES.map((s) => (
                  <a
                    key={s.id}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => triggerHaptic('light')}
                    title={`${s.name} (${s.handle})`}
                    aria-label={`${s.name} — ${s.handle}`}
                    className={`haptic-tap flex h-9 w-9 items-center justify-center rounded-lg shadow-xs ring-1 transition-transform hover:-translate-y-0.5 ${HERO_SOCIAL_TINT[s.id]}`}
                  >
                    <SocialBrandIcon id={s.id} className="h-4 w-4" />
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Col 3: 4 Stacked Stat Rows (Real Live Counts) */}
          <div className="grid grid-cols-2 gap-2.5 lg:col-span-3 lg:grid-cols-1">
            <a
              href={toHref(getWorkspaceHref('formats-hub'))}
              onClick={(e) => {
                if (isPlainLeftClick(e)) {
                  e.preventDefault();
                  triggerHaptic('selection');
                  onOpenWorkspace('formats-hub');
                }
              }}
              className="haptic-tap flex items-center justify-between rounded-xl border border-rose-200/90 bg-white/95 px-4 py-2 text-sm font-semibold text-[#1f1620] shadow-xs transition-colors hover:border-rose-400 dark:border-rose-800/50 dark:bg-slate-900/85 dark:text-rose-50"
            >
              <span className="inline-flex items-center gap-2">
                <Wrench className="h-4 w-4 text-rose-600 dark:text-rose-400" aria-hidden="true" />
                <span className="tabular-nums">
                  {totalToolsCount}+ {isHi ? 'टूल्स' : 'Tools'}
                </span>
              </span>
              <ArrowRight className="h-4 w-4 text-[var(--text-muted)]" aria-hidden="true" />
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
              className="haptic-tap flex items-center justify-between rounded-xl border border-blue-200/90 bg-white/95 px-4 py-2 text-sm font-semibold text-[#1f1620] shadow-xs transition-colors hover:border-blue-400 dark:border-blue-900/50 dark:bg-slate-900/85 dark:text-rose-50"
            >
              <span className="inline-flex items-center gap-2">
                <Calculator className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                <span className="tabular-nums">
                  {totalCalcCount}+ {isHi ? 'कैलकुलेटर' : 'Calculators'}
                </span>
              </span>
              <ArrowRight className="h-4 w-4 text-[var(--text-muted)]" aria-hidden="true" />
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
              className="haptic-tap flex items-center justify-between rounded-xl border border-amber-200/90 bg-white/95 px-4 py-2 text-sm font-semibold text-[#1f1620] shadow-xs transition-colors hover:border-amber-400 dark:border-amber-900/50 dark:bg-slate-900/85 dark:text-rose-50"
            >
              <span className="inline-flex items-center gap-2">
                <FileSpreadsheet className="h-4 w-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                <span className="tabular-nums">
                  {totalFormatCount}+ {isHi ? 'प्रपत्र' : 'Formats'}
                </span>
              </span>
              <ArrowRight className="h-4 w-4 text-[var(--text-muted)]" aria-hidden="true" />
            </a>

            <a
              href={toHref(getOrdersHref())}
              onClick={(e) => handleLink(e, toHref(getOrdersHref()))}
              className="haptic-tap flex items-center justify-between rounded-xl border border-emerald-200/90 bg-white/95 px-4 py-2 text-sm font-semibold text-[#1f1620] shadow-xs transition-colors hover:border-emerald-400 dark:border-emerald-900/50 dark:bg-slate-900/85 dark:text-rose-50"
            >
              <span className="inline-flex items-center gap-2">
                <FileText className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                <span>{isHi ? 'आदेश व PDFs' : 'Orders & PDFs'}</span>
              </span>
              <ArrowRight className="h-4 w-4 text-[var(--text-muted)]" aria-hidden="true" />
            </a>
          </div>

          {/* Col 4: Quick Links to Portals + Telegram + Give Suggestion */}
          <div className="flex flex-col items-center text-center lg:col-span-3 lg:items-start lg:text-left">
            <p className="text-sm font-bold text-[#1f1620] dark:text-rose-50">
              {isHi ? 'त्वरित पोर्टल लिंक' : 'Quick links to Portals'}
            </p>
            <div className="mt-2.5 grid w-full max-w-[270px] grid-cols-4 gap-2">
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

            <div className="mt-3 flex w-full max-w-[270px] flex-col gap-2">
              <a
                href={TELEGRAM_GROUP_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => triggerHaptic('light')}
                className="haptic-tap inline-flex items-center justify-center gap-2 rounded-xl bg-white/95 px-3.5 py-2 text-xs font-semibold text-sky-800 ring-1 ring-sky-200 transition-colors hover:bg-white lg:justify-start dark:bg-slate-900/85 dark:text-sky-200 dark:ring-sky-800/70"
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
                className="haptic-tap inline-flex items-center justify-center gap-2 rounded-xl bg-white/90 px-3.5 py-2 text-xs font-semibold text-[#1f1620] ring-1 ring-rose-200/80 transition-colors hover:bg-white lg:justify-start dark:bg-slate-900/80 dark:text-rose-100 dark:ring-rose-800/60"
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
        className="relative z-30 grid grid-cols-1 items-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 shadow-[var(--tile-shadow)] lg:grid-cols-12"
      >
        <div className="flex items-center gap-2.5 overflow-x-auto pb-0.5 lg:col-span-8 xl:col-span-9">
          <a
            href={toHref(getPortalsHref())}
            onClick={(e) => handleLink(e, toHref(getPortalsHref()))}
            className="haptic-tap shrink-0 pr-1 text-sm font-bold text-[var(--text-primary)] underline-offset-4 hover:text-[var(--accent-primary)] hover:underline"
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
                className="haptic-tap flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-white p-1.5 transition-colors hover:border-[var(--accent-primary)] dark:bg-slate-800"
              >
                <OfficialPortalLogo portalId={portal.iconPortalId} className="h-6 w-6" />
              </a>
            ))}
            <a
              href={toHref(getPortalsHref())}
              onClick={(e) => handleLink(e, toHref(getPortalsHref()))}
              className="haptic-tap flex h-10 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-subtle)] px-3 text-xs font-semibold text-[var(--text-primary)] hover:text-[var(--accent-primary)] tabular-nums"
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
          3. TOOLS — 8 Cards (Symmetric 4×2 Grid)
         ================================================================= */}
      <section aria-labelledby="home-tools-heading">
        <div className="mb-4 flex items-center justify-between border-b border-[var(--border-subtle)] pb-2">
          <h2
            id="home-tools-heading"
            className="inline-flex items-center gap-2 text-xl font-bold text-[var(--text-primary)]"
          >
            <Wrench className="h-5 w-5 text-rose-600 dark:text-rose-400" aria-hidden="true" />
            <span>{isHi ? 'प्रमुख टूल्स' : 'Tools'}</span>
          </h2>
          <a
            href={toHref(getWorkspaceHref('formats-hub'))}
            onClick={(e) => {
              if (isPlainLeftClick(e)) {
                e.preventDefault();
                triggerHaptic('selection');
                onOpenWorkspace('formats-hub');
              }
            }}
            className="haptic-tap inline-flex items-center gap-1 text-sm font-semibold text-rose-700 hover:underline dark:text-rose-300"
          >
            <span>{isHi ? 'सभी देखें' : 'Explore All'}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {toolsGrid.map((tool) => (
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

      {/* =================================================================
          4. CALCULATORS — 8 Cards (Symmetric 4×2 Grid)
         ================================================================= */}
      <section aria-labelledby="home-calc-heading">
        <div className="mb-4 flex items-center justify-between border-b border-[var(--border-subtle)] pb-2">
          <h2
            id="home-calc-heading"
            className="inline-flex items-center gap-2 text-xl font-bold text-[var(--text-primary)]"
          >
            <Calculator className="h-5 w-5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
            <span>{isHi ? 'वेतन व सेवा कैलकुलेटर' : 'Calculators'}</span>
          </h2>
          <a
            href={toHref(getWorkspaceHref('calculators-hub'))}
            onClick={(e) => {
              if (isPlainLeftClick(e)) {
                e.preventDefault();
                triggerHaptic('selection');
                onOpenWorkspace('calculators-hub');
              }
            }}
            className="haptic-tap inline-flex items-center gap-1 text-sm font-semibold text-blue-700 hover:underline dark:text-blue-300"
          >
            <span>{isHi ? 'सभी देखें' : 'Explore All'}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {calcGrid.map((tool) => (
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
      </section>

      {/* =================================================================
          5. FORMATS — 8 Cards (Symmetric 4×2 Grid)
         ================================================================= */}
      <section aria-labelledby="home-formats-heading">
        <div className="mb-4 flex items-center justify-between border-b border-[var(--border-subtle)] pb-2">
          <h2
            id="home-formats-heading"
            className="inline-flex items-center gap-2 text-xl font-bold text-[var(--text-primary)]"
          >
            <FileSpreadsheet className="h-5 w-5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
            <span>{isHi ? 'सरकारी प्रपत्र व फॉर्मेट' : 'Formats'}</span>
          </h2>
          <div className="flex items-center gap-4">
            <a
              href={toHref(getOrdersHref())}
              onClick={(e) => handleLink(e, toHref(getOrdersHref()))}
              className="haptic-tap inline-flex items-center gap-1 text-sm font-semibold text-emerald-700 hover:underline dark:text-emerald-300"
            >
              <FileText className="h-4 w-4" aria-hidden="true" />
              <span>{isHi ? 'आदेश' : 'Orders'}</span>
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
              className="haptic-tap inline-flex items-center gap-1 text-sm font-semibold text-amber-700 hover:underline dark:text-amber-300"
            >
              <span>{isHi ? 'सभी देखें' : 'Explore All'}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {formatGrid.map((tool) => (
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
      </section>

      {/* =================================================================
          6. BLOGS / RULE GUIDE — 8 Cards (Symmetric 4×2 Grid)
         ================================================================= */}
      <section aria-labelledby="home-blogs-heading">
        <div className="mb-4 flex items-center justify-between border-b border-[var(--border-subtle)] pb-2">
          <h2
            id="home-blogs-heading"
            className="inline-flex items-center gap-2 text-xl font-bold text-[var(--text-primary)]"
          >
            <BookOpen className="h-5 w-5 text-red-700 dark:text-rose-400" aria-hidden="true" />
            <span>{isHi ? 'ब्लॉग / नियम गाइड' : 'Blogs / Rule Guide'}</span>
          </h2>
          <a
            href={toHref(getSubdomainHref('blogs'))}
            onClick={(e) => {
              if (isPlainLeftClick(e)) {
                e.preventDefault();
                triggerHaptic('selection');
                onSelectSubdomain('blogs');
              }
            }}
            className="haptic-tap inline-flex items-center gap-1 text-sm font-semibold text-red-700 hover:underline dark:text-rose-300"
          >
            <span>{isHi ? 'सभी देखें' : 'Explore All'}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {blogGrid.map((post) => {
            const href = toHref(getBlogHref(post.slug));
            return (
              <a
                key={post.slug}
                href={href}
                onClick={(e) => handleLink(e, href)}
                className="haptic-tap group flex h-full flex-col items-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-center shadow-[var(--tile-shadow)] transition-colors hover:border-red-400/70"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-700 ring-1 ring-red-200/80 dark:bg-red-950/50 dark:text-rose-300 dark:ring-red-800/60">
                  <BookOpen className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-3 text-sm font-bold leading-snug text-[var(--text-primary)] group-hover:text-red-700 dark:group-hover:text-rose-300">
                  {isHi ? post.titleHi : post.titleEn}
                </h3>
                <p className="mt-auto pt-2 text-xs tabular-nums text-[var(--text-muted)]">
                  {post.readMinutes} {isHi ? 'मिनट' : 'min read'} · {post.updatedISO}
                </p>
              </a>
            );
          })}
        </div>
      </section>

      {/* =================================================================
          7. COMPACT CONTRIBUTOR BANNER
         ================================================================= */}
      <WriterTelegramBanner lang={lang} onNavigatePath={onNavigatePath} />
    </div>
  );
}
