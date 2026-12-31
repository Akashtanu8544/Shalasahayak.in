import { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calculator,
  Calendar,
  ChevronRight,
  DatabaseBackup,
  Globe,
  MessageCircle,
  Search,
  Utensils,
  Wrench,
} from 'lucide-react';
import { getPortalPageHref } from '../../data/portalPages';
import {
  getBlogHref,
  getPortalsHref,
  getSubdomainHref,
  getWorkspaceHref,
  isPlainLeftClick,
} from '../../utils/routes';
import { TELEGRAM_GROUP_URL } from '../../utils/siteConstants';
import { OfficialPortalLogo } from '../OfficialPortalLogo';
import { RichTileSvg } from '../RichColorIcons';
import { MOST_USED_PORTAL_STRIP, type HomeViewSharedProps } from './homeData';

type MobileTabId = 'tools' | 'calculators' | 'blogs' | 'portals';

/**
 * Distinct Mobile-App-First Home Screen (`md:hidden`):
 * - Compact personalized greeting + thumb-friendly Search shortcut
 * - Horizontal snap-scroll Most-Used Official Portals Strip (all 11 portals)
 * - 4x2 Matte Pastel Circular App-Icon Quick Grid
 * - Compact Buttercup Contributor Banner (exact Hindi text -> /contributor#apply-form)
 * - Segmented Pill Tabs (`Tools | Calculators | Blogs | Portals`) displaying STRICTLY 5 touch rows + View All CTA
 */
export function MobileHomeView({
  lang,
  displayTeacherName,
  top5Tools,
  top5Calculators,
  top5Blogs,
  top5Portals,
  onOpenTool,
  onSelectSubdomain,
  onOpenWorkspace,
  onNavigatePath,
  onOpenBackupModal,
}: HomeViewSharedProps) {
  const isHi = lang === 'hi';
  const [activeTab, setActiveTab] = useState<MobileTabId>('tools');

  const handleLinkNav = (href: string, fallback?: () => void) => (e: React.MouseEvent) => {
    if (isPlainLeftClick(e)) {
      e.preventDefault();
      if (fallback) fallback();
      else onNavigatePath?.(href);
    }
  };

  const quickApps: Array<{
    id: string;
    labelEn: string;
    labelHi: string;
    bgClass: string;
    icon: React.ReactNode;
    href?: string;
    external?: boolean;
    onClick?: () => void;
  }> = [
    {
      id: 'tools',
      labelEn: 'Tools',
      labelHi: 'टूल्स',
      bgClass: 'bg-[#dbeafe] text-[#1e3a8a] dark:bg-blue-950/70 dark:text-blue-200',
      icon: <Wrench className="h-5 w-5" aria-hidden="true" />,
      href: getWorkspaceHref('formats-hub'),
      onClick: () => onOpenWorkspace('formats-hub'),
    },
    {
      id: 'calcs',
      labelEn: 'Calcs',
      labelHi: 'कैलकुलेटर',
      bgClass: 'bg-[#e0e7ff] text-[#312e81] dark:bg-indigo-950/70 dark:text-indigo-200',
      icon: <Calculator className="h-5 w-5" aria-hidden="true" />,
      href: getWorkspaceHref('calculators-hub'),
      onClick: () => onOpenWorkspace('calculators-hub'),
    },
    {
      id: 'shivira',
      labelEn: 'Shivira',
      labelHi: 'शिविरा',
      bgClass: 'bg-[#fef3c7] text-[#92400e] dark:bg-amber-950/70 dark:text-amber-200',
      icon: <Calendar className="h-5 w-5" aria-hidden="true" />,
      href: getSubdomainHref('shivira'),
      onClick: () => onSelectSubdomain('shivira'),
    },
    {
      id: 'mdm',
      labelEn: 'MDM',
      labelHi: 'MDM',
      bgClass: 'bg-[#d1fae5] text-[#065f46] dark:bg-emerald-950/70 dark:text-emerald-200',
      icon: <Utensils className="h-5 w-5" aria-hidden="true" />,
      href: getSubdomainHref('mdm'),
      onClick: () => onSelectSubdomain('mdm'),
    },
    {
      id: 'blogs',
      labelEn: 'Blogs',
      labelHi: 'ब्लॉग्स',
      bgClass: 'bg-[#e0f2fe] text-[#075985] dark:bg-sky-950/70 dark:text-sky-200',
      icon: <BookOpen className="h-5 w-5" aria-hidden="true" />,
      href: getSubdomainHref('blogs'),
      onClick: () => onSelectSubdomain('blogs'),
    },
    {
      id: 'portals',
      labelEn: 'Portals',
      labelHi: 'पोर्टल्स',
      bgClass: 'bg-[#ede9fe] text-[#5b21b6] dark:bg-violet-950/70 dark:text-violet-200',
      icon: <Globe className="h-5 w-5" aria-hidden="true" />,
      href: getPortalsHref(),
      onClick: () => onNavigatePath?.(getPortalsHref()),
    },
    {
      id: 'backup',
      labelEn: 'Backup',
      labelHi: 'बैकअप',
      bgClass: 'bg-[#f1f5f9] text-[#1e293b] dark:bg-slate-800 dark:text-slate-200',
      icon: <DatabaseBackup className="h-5 w-5" aria-hidden="true" />,
      onClick: () => onOpenBackupModal?.(),
    },
    {
      id: 'telegram',
      labelEn: 'Telegram',
      labelHi: 'टेलीग्राम',
      bgClass: 'bg-[#e0f2fe] text-[#0369a1] dark:bg-sky-950/70 dark:text-sky-200',
      icon: <MessageCircle className="h-5 w-5" aria-hidden="true" />,
      href: TELEGRAM_GROUP_URL,
      external: true,
    },
  ];

  const triggerMobileHeaderSearch = () => {
    const headerSearchBtn = document.querySelector<HTMLButtonElement>(
      'header button[aria-label*="search" i], header button[aria-label*="खोजें"]'
    );
    headerSearchBtn?.click();
  };

  const tabMeta: Record<MobileTabId, { labelHi: string; labelEn: string; allHref: string; allLabelHi: string; allLabelEn: string; onAll: () => void }> = {
    tools: {
      labelHi: 'टूल्स',
      labelEn: 'Tools',
      allHref: getWorkspaceHref('formats-hub'),
      allLabelHi: 'सभी टूल्स देखें',
      allLabelEn: 'View All Tools',
      onAll: () => onOpenWorkspace('formats-hub'),
    },
    calculators: {
      labelHi: 'कैलकुलेटर',
      labelEn: 'Calcs',
      allHref: getWorkspaceHref('calculators-hub'),
      allLabelHi: 'सभी कैलकुलेटर देखें',
      allLabelEn: 'View All Calculators',
      onAll: () => onOpenWorkspace('calculators-hub'),
    },
    blogs: {
      labelHi: 'ब्लॉग्स',
      labelEn: 'Blogs',
      allHref: getSubdomainHref('blogs'),
      allLabelHi: 'सभी ब्लॉग देखें',
      allLabelEn: 'View All Blogs',
      onAll: () => onSelectSubdomain('blogs'),
    },
    portals: {
      labelHi: 'पोर्टल्स',
      labelEn: 'Portals',
      allHref: getPortalsHref(),
      allLabelHi: 'सभी पोर्टल देखें',
      allLabelEn: 'View All Portals',
      onAll: () => onNavigatePath?.(getPortalsHref()),
    },
  };

  const currentTab = tabMeta[activeTab];

  return (
    <div className="mx-auto w-full space-y-5 px-3.5 pb-8 pt-4 md:hidden">
      {/* 1. Compact App Greeting + Thumb-Friendly Search Trigger */}
      <section aria-label={isHi ? 'त्वरित स्वागत' : 'Quick Greeting'} className="space-y-3">
        <div>
          <p className="text-xs font-medium text-[var(--text-muted)]">
            {isHi ? 'शाला सहायक · राजस्थान शिक्षक ऐप' : 'ShalaSahayak · Rajasthan School App'}
          </p>
          <h1 className="mt-0.5 text-[22px] font-bold tracking-tight text-[var(--text-primary)]">
            {displayTeacherName
              ? isHi
                ? `नमस्कार ${displayTeacherName}`
                : `Welcome, ${displayTeacherName}`
              : isHi
                ? 'नमस्कार गुरुजन!'
                : 'Welcome Teachers!'}
          </h1>
        </div>

        <button
          type="button"
          onClick={triggerMobileHeaderSearch}
          className="flex h-11 w-full items-center gap-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 text-left text-sm text-[var(--text-muted)] shadow-[var(--tile-shadow)] active:scale-[0.99]"
        >
          <Search className="h-4 w-4 shrink-0 text-[var(--accent-primary)]" aria-hidden="true" />
          <span className="truncate">
            {isHi ? 'टूल, प्रपत्र, DA या परिपत्र खोजें...' : 'Search tools, forms, DA or circulars...'}
          </span>
        </button>
      </section>

      {/* 2. Horizontal Snap-Scroll Most-Used Official Portals Strip */}
      <section aria-label={isHi ? 'आधिकारिक पोर्टल्स' : 'Official Portals'}>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-xs font-bold text-[var(--text-primary)]">
            {isHi ? 'प्रमुख पोर्टल्स (सीधा लॉगिन)' : 'Quick Official Portals'}
          </h2>
          <a
            href={getPortalsHref()}
            onClick={handleLinkNav(getPortalsHref())}
            className="text-[11.5px] font-semibold text-[var(--accent-primary)]"
          >
            {isHi ? 'सभी →' : 'All →'}
          </a>
        </div>
        <div className="no-scrollbar -mx-3.5 flex gap-3 overflow-x-auto px-3.5 pb-1">
          {MOST_USED_PORTAL_STRIP.map((portal) => (
            <a
              key={portal.id}
              href={portal.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-[64px] shrink-0 flex-col items-center gap-1.5 text-center active:scale-95"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[var(--border-subtle)] bg-white p-1.5 shadow-2xs dark:bg-slate-800">
                <OfficialPortalLogo portalId={portal.portalLogoId} className="h-8 w-8" />
              </span>
              <span className="w-full truncate text-[10.5px] font-semibold text-[var(--text-secondary)]">
                {isHi ? portal.shortHi : portal.shortEn}
              </span>
            </a>
          ))}
        </div>
      </section>

      {/* 3. 4x2 Matte Pastel Circular App-Icon Quick Grid */}
      <section
        aria-label={isHi ? 'त्वरित अनुभाग' : 'Quick Apps'}
        className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--tile-shadow)]"
      >
        <div className="grid grid-cols-4 gap-x-2 gap-y-4">
          {quickApps.map((app) => {
            const content = (
              <>
                <span className={`flex h-12 w-12 items-center justify-center rounded-full ${app.bgClass}`}>
                  {app.icon}
                </span>
                <span className="text-[11px] font-semibold text-[var(--text-primary)] whitespace-nowrap">
                  {isHi ? app.labelHi : app.labelEn}
                </span>
              </>
            );
            if (!app.href) {
              return (
                <button
                  key={app.id}
                  type="button"
                  onClick={app.onClick}
                  className="flex min-h-[68px] flex-col items-center justify-center gap-1.5 active:scale-95"
                >
                  {content}
                </button>
              );
            }
            if (app.external) {
              return (
                <a
                  key={app.id}
                  href={app.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-[68px] flex-col items-center justify-center gap-1.5 active:scale-95"
                >
                  {content}
                </a>
              );
            }
            return (
              <a
                key={app.id}
                href={app.href}
                onClick={handleLinkNav(app.href, app.onClick)}
                className="flex min-h-[68px] flex-col items-center justify-center gap-1.5 active:scale-95"
              >
                {content}
              </a>
            );
          })}
        </div>
      </section>

      {/* 4. Compact Buttercup Contributor Banner (exact Hindi invite -> /contributor#apply-form) */}
      <a
        href="/contributor#apply-form"
        className="buttercup-highlight-card flex items-center gap-3.5 rounded-2xl p-3.5 active:scale-[0.99]"
      >
        <img
          src="/assets/contributor-banner-400.webp"
          alt={isHi ? 'शिक्षक बनें Contributor — shalasahayak.in' : 'Become a ShalaSahayak Contributor'}
          width={400}
          height={400}
          loading="lazy"
          decoding="async"
          className="h-16 w-16 shrink-0 rounded-xl border border-white bg-white object-cover shadow-xs"
        />
        <div className="min-w-0 flex-1">
          <p className="text-[12.5px] font-bold leading-snug text-[#111827] dark:text-[#fef3c7]">
            {isHi
              ? 'आदरणीय गुरुजन, मौका है आपके पास… Contributor बनें!'
              : 'Respected Educators, Become a Contributor!'}
          </p>
          <p className="mt-0.5 line-clamp-2 text-[11px] font-medium text-[#27200a] dark:text-amber-100/80">
            {isHi ? '100% Lifetime Earning · Google Form + Telegram' : '100% Lifetime Earning · Apply Now'}
          </p>
        </div>
        <ChevronRight className="h-5 w-5 shrink-0 text-[#111827] dark:text-amber-200" aria-hidden="true" />
      </a>

      {/* 5. Segmented Pill Tabs — STRICTLY 5 Touch Rows per Category */}
      <section aria-label={isHi ? 'शीर्ष 5 सूची' : 'Top 5 Lists'} className="space-y-3">
        <div
          role="tablist"
          aria-label={isHi ? 'श्रेणी चुनें' : 'Select category'}
          className="grid grid-cols-4 gap-1 rounded-2xl bg-[var(--bg-subtle)] p-1"
        >
          {(['tools', 'calculators', 'blogs', 'portals'] as MobileTabId[]).map((id) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(id)}
                className={`min-h-[40px] rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                    : 'text-[var(--text-muted)]'
                }`}
              >
                {isHi ? tabMeta[id].labelHi : tabMeta[id].labelEn}
              </button>
            );
          })}
        </div>

        <div className="divide-y divide-[var(--border-subtle)] overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--tile-shadow)]">
          {activeTab === 'tools' &&
            top5Tools.map((tool) => (
              <a
                key={tool.key}
                href={tool.href}
                onClick={handleLinkNav(tool.href, () => onOpenTool(tool))}
                className="flex min-h-[60px] items-center gap-3 px-3.5 py-2.5 active:bg-[var(--bg-subtle)]"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-subtle)]">
                  <RichTileSvg icon={tool.icon} className="h-6 w-6" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13.5px] font-semibold text-[var(--text-primary)]">
                    {tool.shortTitle[lang]}
                  </p>
                  <p className="truncate text-[11.5px] text-[var(--text-muted)]">
                    {tool.title[lang]}
                  </p>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
              </a>
            ))}

          {activeTab === 'calculators' &&
            top5Calculators.map((calc) => (
              <a
                key={calc.key}
                href={calc.href}
                onClick={handleLinkNav(calc.href, () => onOpenTool(calc))}
                className="flex min-h-[60px] items-center gap-3 px-3.5 py-2.5 active:bg-[var(--bg-subtle)]"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#eef2ff] dark:bg-indigo-950/60">
                  <RichTileSvg icon={calc.icon} className="h-6 w-6" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13.5px] font-semibold text-[var(--text-primary)]">
                    {calc.shortTitle[lang]}
                  </p>
                  <p className="truncate text-[11.5px] text-[var(--text-muted)]">
                    {calc.title[lang]}
                  </p>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
              </a>
            ))}

          {activeTab === 'blogs' &&
            top5Blogs.map((post) => {
              const href = getBlogHref(post.slug);
              return (
                <a
                  key={post.slug}
                  href={href}
                  onClick={handleLinkNav(href)}
                  className="flex min-h-[60px] items-center gap-3 px-3.5 py-2.5 active:bg-[var(--bg-subtle)]"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#e0f2fe] text-[#0369a1] dark:bg-sky-950/60 dark:text-sky-300">
                    <BookOpen className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-1 text-[13.5px] font-semibold text-[var(--text-primary)]">
                      {isHi ? post.titleHi : post.titleEn}
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      <span className="font-mono-tabular">{post.readMinutes} {isHi ? 'मिनट' : 'min'}</span>
                      <span aria-hidden="true"> · </span>
                      <span>{post.updatedISO}</span>
                    </p>
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
                </a>
              );
            })}

          {activeTab === 'portals' &&
            top5Portals.map((portal) => {
              const href = getPortalPageHref(portal.slug);
              return (
                <a
                  key={portal.slug}
                  href={href}
                  onClick={handleLinkNav(href)}
                  className="flex min-h-[60px] items-center gap-3 px-3.5 py-2.5 active:bg-[var(--bg-subtle)]"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white p-1 ring-1 ring-[#e7eaf1] dark:bg-slate-800 dark:ring-slate-700">
                    <OfficialPortalLogo portalId={portal.iconPortalId} className="h-7 w-7" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13.5px] font-semibold text-[var(--text-primary)]">
                      {portal.shortLabel[lang]}
                    </p>
                    <p className="truncate font-mono-tabular text-[11px] text-[var(--text-muted)]">
                      {portal.officialHost}
                    </p>
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
                </a>
              );
            })}
        </div>

        <a
          href={currentTab.allHref}
          onClick={handleLinkNav(currentTab.allHref, currentTab.onAll)}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-2xl bg-[#111827] text-sm font-bold text-white active:scale-[0.99] dark:bg-[#f8fafc] dark:text-[#0f172a]"
        >
          <span>{isHi ? currentTab.allLabelHi : currentTab.allLabelEn}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </a>
      </section>
    </div>
  );
}
