import {
  ArrowRight,
  ArrowUpRight,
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
import {
  ALL_UNIFIED_TOOLS,
  getCalculatorTools,
  getFormatTools,
} from '../../data/toolDirectory';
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

  const toHref = (p: string) => getLocalizedPath(p, lang);

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (isPlainLeftClick(e)) {
      e.preventDefault();
      triggerHaptic('selection');
      onNavigatePath?.(href);
    }
  };

  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-8 px-6 pt-5 pb-10 lg:px-8">
      {/* =================================================================
          1. HERO PRODUCT BANNER ABOVE (Jaipur Pink City Dotted Theme)
             - Big Teacher Name OR "Set Your Workspace" prompt until updated
             - Icon-First Social Media Row instilled inside Hero
         ================================================================= */}
      <section
        aria-label={isHi ? 'शाला सहायक स्वागत बैनर' : 'ShalaSahayak Welcome Hero'}
        className={`rj-hero-base ${city.heroClass} rounded-3xl px-8 py-8`}
      >
        <div className="flex items-center justify-between gap-8">
          <div className="flex-1 text-center">
            <p className={`text-xs font-extrabold uppercase tracking-[0.14em] ${city.accentText}`}>
              {isHi ? 'खम्मा घणी · जयपुर गुलाबी नगरी थीम' : 'Khamma Ghani · Rajasthan Digital School Workspace'}
            </p>

            {/* Big Teacher Name OR Set Your Workspace Prompt */}
            {isProfileSet ? (
              <>
                <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-[#1f1620] xl:text-[3.1rem] dark:text-rose-50">
                  {teacherName || schoolName}
                </h1>
                {teacherName && schoolName && (
                  <p className="mt-1 text-base font-bold text-rose-800/85 dark:text-rose-200/90">
                    {schoolName}
                  </p>
                )}
              </>
            ) : (
              <>
                <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-[#1f1620] xl:text-[3.1rem] dark:text-rose-50">
                  {isHi ? 'नमस्ते गुरुजन!' : 'Namaste, Teacher!'}
                </h1>
                <div className="mt-3 flex justify-center">
                  <a
                    href={toHref(getProfileHref())}
                    onClick={(e) => handleLink(e, toHref(getProfileHref()))}
                    className="haptic-tap inline-flex items-center gap-2 rounded-full bg-[#111827] px-5 py-2 text-sm font-extrabold text-[#fde68a] shadow-md hover:bg-[#1e293b]"
                  >
                    <Settings className="h-4 w-4" aria-hidden="true" />
                    <span>{isHi ? 'अपना वर्कस्पेस सेट करें (नाम व विद्यालय जोड़ें)' : 'Set Your Workspace — Add Name & School'}</span>
                  </a>
                </div>
              </>
            )}

            {/* Concise Metric Row */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-sm font-bold text-[#4a353b] tabular-nums dark:text-rose-200/85">
              <span>{totalToolsCount}+ {isHi ? 'टूल्स' : 'Tools'}</span>
              <span aria-hidden="true">·</span>
              <span>{totalCalcCount} {isHi ? 'कैलकुलेटर' : 'Calculators'}</span>
              <span aria-hidden="true">·</span>
              <span>{totalFormatCount} {isHi ? 'प्रपत्र' : 'Formats'}</span>
              <span aria-hidden="true">·</span>
              <a
                href={toHref(getOrdersHref())}
                onClick={(e) => handleLink(e, toHref(getOrdersHref()))}
                className="underline decoration-rose-400 underline-offset-4 hover:text-rose-700 dark:hover:text-white"
              >
                {isHi ? 'आदेश व परिपत्र' : 'Orders & PDFs'}
              </a>
            </div>

            {/* Icon-First Social Media Instilled inside Hero Banner */}
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              {SOCIAL_PROFILES.map((s) => (
                <a
                  key={s.id}
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => triggerHaptic('light')}
                  title={`${s.name} (${s.handle})`}
                  aria-label={`${s.name} — ${s.handle}`}
                  className={`haptic-tap flex h-10 w-10 items-center justify-center rounded-xl shadow-xs ring-1 transition-transform hover:-translate-y-0.5 ${HERO_SOCIAL_TINT[s.id]}`}
                >
                  <SocialBrandIcon id={s.id} className="h-4.5 w-4.5" />
                </a>
              ))}
              {isProfileSet && (
                <a
                  href={toHref(getProfileHref())}
                  onClick={(e) => handleLink(e, toHref(getProfileHref()))}
                  className="haptic-tap inline-flex h-10 items-center gap-1.5 rounded-xl bg-white/85 px-3.5 text-xs font-bold text-[#1f1620] ring-1 ring-rose-200 hover:bg-white dark:bg-slate-900/80 dark:text-rose-100 dark:ring-rose-800/60"
                >
                  <Settings className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isHi ? 'वर्कस्पेस संपादित' : 'Edit Workspace'}</span>
                </a>
              )}
            </div>
          </div>

          {/* 3D Rajasthani Teacher Icon */}
          <div className="hidden shrink-0 lg:block">
            <div className="h-40 w-40 overflow-hidden rounded-3xl bg-white p-1.5 shadow-xl ring-2 ring-rose-200/80 xl:h-44 xl:w-44 dark:bg-slate-900 dark:ring-rose-800/50">
              <img
                src={TEACHER_WELCOME_IMAGE}
                alt={isHi ? 'राजस्थानी शिक्षक अभिवादन' : 'Rajasthani teacher welcoming you'}
                width={176}
                height={176}
                className="h-full w-full rounded-2xl object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          2. PORTAL STRIP (Tight spacing!) + MINIMALISTIC SEARCH BAR TO SIDE
         ================================================================= */}
      <section
        aria-label={isHi ? 'त्वरित पोर्टल्स एवं खोज' : 'Quick Portals & Search'}
        className="grid grid-cols-1 items-center gap-4 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 shadow-[var(--tile-shadow)] lg:grid-cols-12"
      >
        {/* Tightly Spaced Portal Strip */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 lg:col-span-8">
          <a
            href={toHref(getPortalsHref())}
            onClick={(e) => handleLink(e, toHref(getPortalsHref()))}
            className="haptic-tap flex shrink-0 flex-col items-center justify-center rounded-2xl bg-[#111827] px-3 py-2 text-center text-[11px] font-extrabold text-[#fde68a] dark:bg-[#fde68a] dark:text-[#111827]"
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
              title={portal.name[lang]}
              className="haptic-tap group flex w-[84px] shrink-0 flex-col items-center gap-1 rounded-2xl border border-transparent px-1.5 py-2 text-center transition-colors hover:border-[var(--accent-primary)]/40 hover:bg-[var(--bg-canvas)]"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white p-1 shadow-xs ring-1 ring-slate-200/80 dark:bg-slate-800 dark:ring-slate-700">
                <OfficialPortalLogo portalId={portal.iconPortalId} className="h-6 w-6" />
              </span>
              <span className="w-full truncate text-[10.5px] font-bold leading-tight text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
                {portal.name[lang]}
              </span>
            </a>
          ))}
        </div>

        {/* Minimalistic Search Bar to its Side */}
        <div className="lg:col-span-4">
          <HomeInlineSearchBox lang={lang} minimal onOpenTool={onOpenTool} onNavigatePath={onNavigatePath} />
        </div>
      </section>

      {/* =================================================================
          3. TOP 8 TOOLS (Icon-Focused, Centered, FULL Headline Text!)
         ================================================================= */}
      <section aria-labelledby="home-tools-heading" className="text-center">
        <div className="mb-5">
          <h2 id="home-tools-heading" className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-3xl">
            <Wrench className="mr-2 inline h-6 w-6 text-rose-600 dark:text-rose-400" aria-hidden="true" />
            {isHi ? 'प्रमुख शिक्षक टूल्स' : 'Top Teacher Tools'}
          </h2>
          <p className="mt-1 text-sm font-bold text-[var(--text-secondary)] tabular-nums">
            {totalToolsCount}+ {isHi ? 'निःशुल्क ऑनलाइन टूल्स उपलब्ध' : 'free online tools ready to use'}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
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

        <div className="mt-5">
          <a
            href={toHref(getWorkspaceHref('formats-hub'))}
            onClick={(e) => {
              if (isPlainLeftClick(e)) {
                e.preventDefault();
                triggerHaptic('selection');
                onOpenWorkspace('formats-hub');
              }
            }}
            className="haptic-tap inline-flex h-10 items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 text-sm font-bold text-[var(--text-primary)] shadow-xs hover:border-[var(--accent-primary)]"
          >
            <span>{isHi ? `सभी ${totalToolsCount}+ टूल्स देखें` : `Explore All ${totalToolsCount}+ Tools`}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </section>

      {/* =================================================================
          4. CALCULATORS (Icon-Focused, Centered, Jodhpur Blue Accent)
         ================================================================= */}
      <section aria-labelledby="home-calc-heading" className="text-center">
        <div className="mb-5">
          <h2 id="home-calc-heading" className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-3xl">
            <Calculator className="mr-2 inline h-6 w-6 text-blue-600 dark:text-blue-400" aria-hidden="true" />
            {isHi ? 'वेतन एवं सेवा कैलकुलेटर' : 'Salary & Service Calculators'}
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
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

        <div className="mt-5">
          <a
            href={toHref(getWorkspaceHref('calculators-hub'))}
            onClick={(e) => {
              if (isPlainLeftClick(e)) {
                e.preventDefault();
                triggerHaptic('selection');
                onOpenWorkspace('calculators-hub');
              }
            }}
            className="haptic-tap inline-flex h-10 items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 text-sm font-bold text-[var(--text-primary)] shadow-xs hover:border-blue-500"
          >
            <span>{isHi ? 'सभी कैलकुलेटर देखें' : 'All Calculators'}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </section>

      {/* =================================================================
          5. FORMATS (Icon-Focused, Centered, Jaisalmer Gold Accent)
         ================================================================= */}
      <section aria-labelledby="home-formats-heading" className="text-center">
        <div className="mb-5">
          <h2 id="home-formats-heading" className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-3xl">
            <FileSpreadsheet className="mr-2 inline h-6 w-6 text-amber-600 dark:text-amber-400" aria-hidden="true" />
            {isHi ? 'सरकारी प्रपत्र व फॉर्मेट' : 'Official Forms & Formats'}
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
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

        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <a
            href={toHref(getWorkspaceHref('formats-hub'))}
            onClick={(e) => {
              if (isPlainLeftClick(e)) {
                e.preventDefault();
                triggerHaptic('selection');
                onOpenWorkspace('formats-hub');
              }
            }}
            className="haptic-tap inline-flex h-10 items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 text-sm font-bold text-[var(--text-primary)] shadow-xs hover:border-amber-500"
          >
            <span>{isHi ? 'सभी प्रपत्र' : 'All Formats'}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
          <a
            href={toHref(getOrdersHref())}
            onClick={(e) => handleLink(e, toHref(getOrdersHref()))}
            className="haptic-tap inline-flex h-10 items-center gap-1.5 rounded-full bg-amber-600 px-5 text-sm font-bold text-white shadow-xs hover:bg-amber-700"
          >
            <FileText className="h-4 w-4" aria-hidden="true" />
            <span>{isHi ? 'आदेश व परिपत्र देखें' : 'View Govt. Orders'}</span>
          </a>
        </div>
      </section>

      {/* =================================================================
          6. MOBILE APP (PWA) SPOTLIGHT + TELEGRAM
         ================================================================= */}
      <section className="rj-hero-base rj-hero-udaipur rounded-3xl px-8 py-7 text-center">
        <span className="mx-auto flex h-13 w-13 items-center justify-center rounded-2xl bg-teal-600 text-white shadow-md">
          <Smartphone className="h-6.5 w-6.5" aria-hidden="true" />
        </span>
        <h2 className="mt-3 text-2xl font-extrabold text-[var(--text-primary)]">
          {isHi ? 'ShalaSahayak मोबाइल ऐप (PWA)' : 'ShalaSahayak Mobile App (PWA)'}
        </h2>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          <a
            href={toHref(getAppsHref())}
            onClick={(e) => handleLink(e, toHref(getAppsHref()))}
            className="haptic-tap inline-flex h-11 items-center gap-2 rounded-2xl bg-[#111827] px-6 text-sm font-bold text-white hover:bg-[#1e293b] dark:bg-[#fde68a] dark:text-[#111827]"
          >
            <Smartphone className="h-4 w-4" aria-hidden="true" />
            <span>{isHi ? 'ऐप डाउनलोड करें' : 'Download App'}</span>
          </a>
          <a
            href={TELEGRAM_GROUP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="haptic-tap inline-flex h-11 items-center gap-2 rounded-2xl border border-sky-300 bg-white/90 px-5 text-sm font-bold text-sky-800 hover:bg-white dark:border-sky-700 dark:bg-slate-900/80 dark:text-sky-200"
          >
            <Telegram3DIcon className="h-5 w-5" />
            <span>t.me/shalasahayakin</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </section>

      {/* =================================================================
          7. BLOGS (Icon-Focused, Centered, Bikaner Accent, Full Titles)
         ================================================================= */}
      <section aria-labelledby="home-blogs-heading" className="text-center">
        <div className="mb-5">
          <h2 id="home-blogs-heading" className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-3xl">
            <BookOpen className="mr-2 inline h-6 w-6 text-red-700 dark:text-rose-400" aria-hidden="true" />
            {isHi ? 'प्रमुख ब्लॉग एवं नियम गाइड' : 'Latest Blogs & Rule Guides'}
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {top6Blogs.map((post) => {
            const href = toHref(getBlogHref(post.slug));
            return (
              <a
                key={post.slug}
                href={href}
                onClick={(e) => handleLink(e, href)}
                className="haptic-tap group flex h-full flex-col items-center rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 text-center shadow-[var(--tile-shadow)] transition-colors hover:border-red-500/60"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-700 ring-1 ring-red-200/80 dark:bg-red-950/50 dark:text-rose-300 dark:ring-red-800/60">
                  <BookOpen className="h-6 w-6" aria-hidden="true" />
                </span>
                <h3 className="mt-3 text-[15px] font-extrabold leading-snug text-[var(--text-primary)] group-hover:text-red-700 dark:group-hover:text-rose-300">
                  {isHi ? post.titleHi : post.titleEn}
                </h3>
                <p className="mt-auto pt-3 text-xs font-semibold tabular-nums text-[var(--text-muted)]">
                  {post.readMinutes} {isHi ? 'मिनट पढ़ें' : 'min read'} · {post.updatedISO}
                </p>
              </a>
            );
          })}
        </div>

        <div className="mt-5">
          <a
            href={toHref(getSubdomainHref('blogs'))}
            onClick={(e) => {
              if (isPlainLeftClick(e)) {
                e.preventDefault();
                triggerHaptic('selection');
                onSelectSubdomain('blogs');
              }
            }}
            className="haptic-tap inline-flex h-10 items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 text-sm font-bold text-[var(--text-primary)] shadow-xs hover:border-red-500"
          >
            <span>{isHi ? 'सभी ब्लॉग पढ़ें' : 'View All Blogs'}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </section>

      {/* =================================================================
          8. WRITER & SUGGESTION TELEGRAM BANNER (Generated Image!)
         ================================================================= */}
      <WriterTelegramBanner lang={lang} onNavigatePath={onNavigatePath} />

      {/* =================================================================
          9. PROGRAMMATIC INTERNAL SEO DIRECTORY
         ================================================================= */}
      <ProgrammaticSeoLinks lang={lang} onNavigatePath={onNavigatePath} />
    </div>
  );
}
