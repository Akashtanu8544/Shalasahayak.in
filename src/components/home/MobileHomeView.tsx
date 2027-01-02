import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Calculator,
  FileSpreadsheet,
  FileText,
  PlayCircle,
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
  telegram: 'bg-[#0088cc] text-white ring-[#0088cc]',
};

const PORTAL_SHORT_LABELS: Record<string, { en: string; hi: string }> = {
  'shaladarpan-main': { en: 'ShalaDarpan', hi: 'शाला दर्पण' },
  'staff-window': { en: 'Staff Window', hi: 'स्टाफ विंडो' },
  'beneficiary-login': { en: 'Beneficiary', hi: 'लाडो / BSP' },
  'citizen-window': { en: 'Citizen', hi: 'नागरिक' },
  'student-samvad': { en: 'Samvad', hi: 'शाला संवाद' },
  'sso-sipf': { en: 'RajSSO', hi: 'RajSSO' },
  ifms3: { en: 'IFMS 3.0', hi: 'IFMS 3.0' },
  paymanager: { en: 'PayManager', hi: 'पे-मैनेजर' },
  rghs: { en: 'RGHS', hi: 'RGHS' },
  rajkaj: { en: 'RajKaj', hi: 'राजकाज' },
  'udise-plus': { en: 'UDISE+', hi: 'UDISE+' },
  rbse: { en: 'RBSE', hi: 'RBSE बोर्ड' },
  rajpsp: { en: 'RajPSP', hi: 'RajPSP' },
  'pm-poshan': { en: 'MDM', hi: 'PM POSHAN' },
  'gyan-sankalp': { en: 'Gyan Sankalp', hi: 'ज्ञान संकल्प' },
  diksha: { en: 'DIKSHA', hi: 'दीक्षा' },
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

  const totalToolsCount = ALL_UNIFIED_TOOLS.length;
  const totalCalcCount = getCalculatorTools().length;
  const totalFormatCount = getFormatTools().length;

  const quickPortals = STANDALONE_PORTALS_LIST.slice(0, 4);
  const stripPortals = STANDALONE_PORTALS_LIST;

  const toHref = (p: string) => getLocalizedPath(p, lang);

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (isPlainLeftClick(e)) {
      e.preventDefault();
      triggerHaptic('selection');
      onNavigatePath?.(href);
    }
  };

  return (
    <div className="md:hidden w-full space-y-6 px-4 pt-3.5 pb-8">
      {/* 1. Compact Sketch-Matched Hero */}
      <section className={`rj-hero-base ${city.heroClass} rounded-2xl border border-rose-200/80 px-4 py-5 dark:border-rose-900/50`}>
        <div className="flex items-center gap-3.5">
          <div className="h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-white p-1 shadow-sm ring-1 ring-rose-200/80 dark:bg-slate-900 dark:ring-rose-800/60">
            <img
              src={TEACHER_WELCOME_IMAGE}
              alt={isHi ? 'राजस्थानी शिक्षक अभिवादन' : 'Rajasthani teacher greeting'}
              width={80}
              height={96}
              className="h-full w-full rounded-lg object-cover object-top"
            />
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="text-xl font-extrabold leading-snug tracking-tight text-[#1f1620] dark:text-rose-50">
              {isProfileSet
                ? teacherName || schoolName
                : isHi
                  ? 'नमस्ते, शिक्षक साथियों'
                  : 'Namaste, Teachers'}
            </h1>
            <p className="mt-0.5 text-sm font-medium text-[#4a353b] dark:text-rose-200/90">
              {isProfileSet && teacherName && schoolName
                ? schoolName
                : isHi
                  ? 'शाला सहायक आपका स्वागत करता है।'
                  : 'ShalaSahayak welcomes you.'}
            </p>
            <a
              href={toHref(getProfileHref())}
              onClick={(e) => handleLink(e, toHref(getProfileHref()))}
              className="haptic-tap mt-2 inline-flex items-center gap-1 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-[#1f1620] ring-1 ring-rose-200/80 dark:bg-slate-900/80 dark:text-rose-100 dark:ring-rose-800/60"
            >
              <Settings className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {isProfileSet
                  ? isHi
                    ? 'संपादित करें'
                    : 'Edit Workspace'
                  : isHi
                    ? 'वर्कस्पेस सेट करें'
                    : 'Set Workspace'}
              </span>
            </a>
          </div>
        </div>

        {/* Follow us on social row */}
        <div className="mt-4 text-center">
          <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-rose-900/75 dark:text-rose-200/75">
            {isHi ? 'हमसे जुड़ें' : 'Follow us on'}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {SOCIAL_PROFILES.map((s) => (
              <a
                key={s.id}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => triggerHaptic('light')}
                aria-label={s.name}
                className={`haptic-tap flex h-8.5 w-8.5 items-center justify-center rounded-lg shadow-xs ring-1 ${HERO_SOCIAL_TINT[s.id]}`}
              >
                <SocialBrandIcon id={s.id} className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>

        {/* 2×2 Stat Links */}
        <div className="mt-4 grid grid-cols-2 gap-2">
          <a
            href={toHref(getWorkspaceHref('formats-hub'))}
            onClick={(e) => {
              if (isPlainLeftClick(e)) {
                e.preventDefault();
                triggerHaptic('selection');
                onOpenWorkspace('formats-hub');
              }
            }}
            className="haptic-tap flex items-center justify-between rounded-xl border border-rose-200/90 bg-white/95 px-3 py-2 text-xs font-semibold text-[#1f1620] tabular-nums dark:border-rose-800/50 dark:bg-slate-900/85 dark:text-rose-50"
          >
            <span>{totalToolsCount}+ {isHi ? 'टूल्स' : 'Tools'}</span>
            <Wrench className="h-3.5 w-3.5 text-rose-600 dark:text-rose-400" aria-hidden="true" />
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
            className="haptic-tap flex items-center justify-between rounded-xl border border-blue-200/90 bg-white/95 px-3 py-2 text-xs font-semibold text-[#1f1620] tabular-nums dark:border-blue-900/50 dark:bg-slate-900/85 dark:text-rose-50"
          >
            <span>{totalCalcCount}+ {isHi ? 'कैलकुलेटर' : 'Calculators'}</span>
            <Calculator className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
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
            className="haptic-tap flex items-center justify-between rounded-xl border border-amber-200/90 bg-white/95 px-3 py-2 text-xs font-semibold text-[#1f1620] tabular-nums dark:border-amber-900/50 dark:bg-slate-900/85 dark:text-rose-50"
          >
            <span>{totalFormatCount}+ {isHi ? 'प्रपत्र' : 'Formats'}</span>
            <FileSpreadsheet className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
          </a>
          <a
            href={toHref(getOrdersHref())}
            onClick={(e) => handleLink(e, toHref(getOrdersHref()))}
            className="haptic-tap flex items-center justify-between rounded-xl border border-emerald-200/90 bg-white/95 px-3 py-2 text-xs font-semibold text-[#1f1620] dark:border-emerald-900/50 dark:bg-slate-900/85 dark:text-rose-50"
          >
            <span>{isHi ? 'आदेश व PDFs' : 'Orders & PDFs'}</span>
            <FileText className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          </a>
        </div>

        {/* Quick Links to Portals + Telegram */}
        <div className="mt-4">
          <p className="mb-1.5 text-center text-xs font-semibold text-[#1f1620] dark:text-rose-50">
            {isHi ? 'त्वरित पोर्टल लिंक' : 'Quick links to Portals'}
          </p>
          <div className="grid grid-cols-4 gap-2">
            {quickPortals.map((portal) => {
              const shortLabel = PORTAL_SHORT_LABELS[portal.id]?.[lang] || portal.name[lang];
              return (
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
                  aria-label={portal.name[lang]}
                  className="haptic-tap flex flex-col items-center justify-center gap-1 rounded-xl bg-white px-1 py-2 text-center shadow-xs ring-1 ring-rose-200/80 dark:bg-slate-900 dark:ring-slate-700"
                >
                  <OfficialPortalLogo portalId={portal.iconPortalId} className="h-6 w-6 shrink-0" />
                  <span className="w-full text-[9.5px] font-bold leading-tight text-[#1f1620] dark:text-rose-100">
                    {shortLabel}
                  </span>
                </a>
              );
            })}
          </div>

          <div className="mt-2.5 flex justify-center">
            <a
              href={TELEGRAM_GROUP_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => triggerHaptic('light')}
              className="haptic-tap inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-white/95 px-3 py-2 text-xs font-semibold text-sky-800 ring-1 ring-sky-200 dark:bg-slate-900/85 dark:text-sky-200 dark:ring-sky-800/70"
            >
              <Telegram3DIcon className="h-4 w-4 shrink-0" />
              <span>{isHi ? 'Telegram पर जुड़ें' : 'Join us on Telegram'}</span>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0 opacity-70" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      {/* 2. Portal Strip (All Portals with Icon + Name) + Search */}
      <section className="relative z-30 space-y-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 shadow-[var(--tile-shadow)]">
        <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
          <a
            href={toHref(getPortalsHref())}
            onClick={(e) => handleLink(e, toHref(getPortalsHref()))}
            className="haptic-tap shrink-0 pr-1 text-xs font-bold text-[var(--text-primary)]"
          >
            {isHi ? 'पोर्टल्स' : 'Portals'}
          </a>
          {stripPortals.map((portal) => {
            const shortLabel = PORTAL_SHORT_LABELS[portal.id]?.[lang] || portal.name[lang];
            return (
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
                aria-label={portal.name[lang]}
                className="haptic-tap flex shrink-0 flex-col items-center justify-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-white px-2.5 py-1.5 text-center dark:bg-slate-800"
              >
                <OfficialPortalLogo portalId={portal.iconPortalId} className="h-5.5 w-5.5 shrink-0" />
                <span className="whitespace-nowrap text-[9.5px] font-bold leading-none text-[var(--text-primary)]">
                  {shortLabel}
                </span>
              </a>
            );
          })}
        </div>

        <HomeInlineSearchBox lang={lang} minimal onOpenTool={onOpenTool} onNavigatePath={onNavigatePath} />
      </section>

      {/* 3. Tools (8) */}
      <section>
        <div className="mb-3.5 flex justify-center border-b border-[var(--border-subtle)] pb-2 text-center">
          <h2 className="inline-flex items-center gap-1.5 text-xl font-extrabold text-[var(--text-primary)]">
            <Wrench className="h-5 w-5 text-rose-600 dark:text-rose-400" aria-hidden="true" />
            <span>{isHi ? 'प्रमुख टूल्स' : 'Tools'}</span>
          </h2>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {top8Tools.slice(0, 8).map((tool) => (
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
        <div className="mt-4 flex justify-center">
          <a
            href={toHref(getWorkspaceHref('formats-hub'))}
            onClick={(e) => {
              if (isPlainLeftClick(e)) {
                e.preventDefault();
                triggerHaptic('selection');
                onOpenWorkspace('formats-hub');
              }
            }}
            className="haptic-tap inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50/80 px-5 py-2 text-xs font-bold text-rose-700 dark:border-rose-800/60 dark:bg-rose-950/40 dark:text-rose-300"
          >
            <span>{isHi ? 'सभी टूल्स देखें' : 'Explore All Tools'}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </section>

      {/* 4. Calculators (8) */}
      <section>
        <div className="mb-3.5 flex justify-center border-b border-[var(--border-subtle)] pb-2 text-center">
          <h2 className="inline-flex items-center gap-1.5 text-xl font-extrabold text-[var(--text-primary)]">
            <Calculator className="h-5 w-5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
            <span>{isHi ? 'कैलकुलेटर' : 'Calculators'}</span>
          </h2>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {top6Calculators.slice(0, 8).map((tool) => (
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
        <div className="mt-4 flex justify-center">
          <a
            href={toHref(getWorkspaceHref('calculators-hub'))}
            onClick={(e) => {
              if (isPlainLeftClick(e)) {
                e.preventDefault();
                triggerHaptic('selection');
                onOpenWorkspace('calculators-hub');
              }
            }}
            className="haptic-tap inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50/80 px-5 py-2 text-xs font-bold text-blue-700 dark:border-blue-800/60 dark:bg-blue-950/40 dark:text-blue-300"
          >
            <span>{isHi ? 'सभी कैलकुलेटर देखें' : 'Explore All Calculators'}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </section>

      {/* 5. Formats (8) */}
      <section>
        <div className="mb-3.5 flex justify-center border-b border-[var(--border-subtle)] pb-2 text-center">
          <h2 className="inline-flex items-center gap-1.5 text-xl font-extrabold text-[var(--text-primary)]">
            <FileSpreadsheet className="h-5 w-5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
            <span>{isHi ? 'प्रपत्र व फॉर्मेट' : 'Formats'}</span>
          </h2>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {top6Formats.slice(0, 8).map((tool) => (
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
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
          <a
            href={toHref(getWorkspaceHref('formats-hub'))}
            onClick={(e) => {
              if (isPlainLeftClick(e)) {
                e.preventDefault();
                triggerHaptic('selection');
                onOpenWorkspace('formats-hub');
              }
            }}
            className="haptic-tap inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50/80 px-5 py-2 text-xs font-bold text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-300"
          >
            <span>{isHi ? 'सभी प्रपत्र देखें' : 'Explore All Formats'}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
          <a
            href={toHref(getOrdersHref())}
            onClick={(e) => handleLink(e, toHref(getOrdersHref()))}
            className="haptic-tap inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50/80 px-4 py-2 text-xs font-bold text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300"
          >
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isHi ? 'आदेश' : 'Orders'}</span>
          </a>
        </div>
      </section>

      {/* 6. Blogs / Rule Guide / YouTube Videos (8) */}
      <section>
        <div className="mb-3.5 flex justify-center border-b border-[var(--border-subtle)] pb-2 text-center">
          <h2 className="inline-flex items-center gap-1.5 text-lg font-extrabold text-[var(--text-primary)]">
            <BookOpen className="h-5 w-5 text-red-700 dark:text-rose-400" aria-hidden="true" />
            <span>{isHi ? 'ब्लॉग / नियम गाइड / YouTube वीडियो' : 'Blog / Rule Guide / YouTube Videos'}</span>
          </h2>
        </div>
        <div className="space-y-2.5">
          {top6Blogs.slice(0, 8).map((post) => {
            const href = toHref(getBlogHref(post.slug));
            return (
              <a
                key={post.slug}
                href={href}
                onClick={(e) => handleLink(e, href)}
                className="haptic-tap flex items-start gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 shadow-[var(--tile-shadow)]"
              >
                <span className="mt-0.5 flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-700 ring-1 ring-red-200/80 dark:bg-red-950/50 dark:text-rose-300 dark:ring-red-800/60">
                  <BookOpen className="h-6 w-6" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <span className="block text-sm font-bold leading-snug text-[var(--text-primary)]">
                    {isHi ? post.titleHi : post.titleEn}
                  </span>
                  <span className="mt-1 block text-xs tabular-nums text-[var(--text-muted)]">
                    {post.readMinutes} min · {post.updatedISO}
                  </span>
                </div>
              </a>
            );
          })}
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
          <a
            href={toHref(getSubdomainHref('blogs'))}
            onClick={(e) => {
              if (isPlainLeftClick(e)) {
                e.preventDefault();
                triggerHaptic('selection');
                onSelectSubdomain('blogs');
              }
            }}
            className="haptic-tap inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50/80 px-5 py-2 text-xs font-bold text-red-700 dark:border-rose-800/60 dark:bg-red-950/40 dark:text-rose-300"
          >
            <span>{isHi ? 'सभी देखें' : 'Explore All'}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
          <a
            href={toHref(getSubdomainHref('videos'))}
            onClick={(e) => {
              if (isPlainLeftClick(e)) {
                e.preventDefault();
                triggerHaptic('selection');
                onSelectSubdomain('videos');
              }
            }}
            className="haptic-tap inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-red-700 dark:border-slate-700 dark:bg-slate-900 dark:text-rose-300"
          >
            <PlayCircle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isHi ? 'YouTube वीडियो' : 'YouTube Videos'}</span>
          </a>
        </div>
      </section>

      {/* 7. Compact Contributor Banner */}
      <WriterTelegramBanner lang={lang} onNavigatePath={onNavigatePath} />
    </div>
  );
}
