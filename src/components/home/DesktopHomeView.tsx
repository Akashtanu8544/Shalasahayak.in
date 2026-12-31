import { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Calculator,
  Check,
  ChevronRight,
  DatabaseBackup,
  ExternalLink,
  Globe,
  Pencil,
  Pin,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react';
import { getPortalPageHref } from '../../data/portalPages';
import {
  getBlogHref,
  getCircularHref,
  getPortalsHref,
  getSubdomainHref,
  getWorkspaceHref,
  isPlainLeftClick,
} from '../../utils/routes';
import { CIRCULAR_INDEX } from '../../data/contentIndex';
import { TELEGRAM_GROUP_URL } from '../../utils/siteConstants';
import { OfficialPortalLogo } from '../OfficialPortalLogo';
import { RichTileSvg } from '../RichColorIcons';
import { Telegram3DIcon } from '../SocialShareBar';
import { MOST_USED_PORTAL_STRIP, type HomeViewSharedProps } from './homeData';

/**
 * Distinct Executive Desktop Home Screen (`hidden md:block`):
 * - Clean Hero WITHOUT Search (per user brief — Search removed from Desktop Header & Hero)
 * - Complete Most-Used Official Portal Strip (all 11 required portals with logos)
 * - Buttercup Contributor Invitation Banner (exact Hindi text -> /contributor#apply-form)
 * - 4 Dedicated Sections showing STRICTLY the 5 Most Viewed items each:
 *   1. Tools (Top 5 -> /formats)
 *   2. Calculators (Top 5 -> /calculators)
 *   3. Blogs & Guides (Top 5 -> /blogs)
 *   4. Official Portals (Top 5 -> /portals)
 */
export function DesktopHomeView({
  lang,
  teacherName,
  displayTeacherName,
  onSaveTeacherName,
  totalToolsCount,
  totalCalcsCount,
  totalFormatsCount,
  totalBlogsCount,
  totalPortalsCount,
  top5Tools,
  top5Calculators,
  top5Blogs,
  top5Portals,
  isPinned,
  onTogglePin,
  onOpenTool,
  onSelectSubdomain,
  onOpenWorkspace,
  onNavigatePath,
  onOpenBackupModal,
}: HomeViewSharedProps) {
  const isHi = lang === 'hi';
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState('');
  const latestCircular = CIRCULAR_INDEX[0];

  const handleLinkNav = (href: string, fallback?: () => void) => (e: React.MouseEvent) => {
    if (isPlainLeftClick(e)) {
      e.preventDefault();
      if (fallback) fallback();
      else onNavigatePath?.(href);
    }
  };

  const quickDesks: Array<{
    id: string;
    labelEn: string;
    labelHi: string;
    href: string;
    onClick: () => void;
  }> = [
    { id: 'peeo', labelEn: 'PEEO / Principal', labelHi: 'PEEO / प्रधानाचार्य', href: getSubdomainHref('peeo'), onClick: () => onSelectSubdomain('peeo') },
    { id: 'office', labelEn: 'Office / DDO', labelHi: 'कार्यालय / DDO', href: getSubdomainHref('office'), onClick: () => onSelectSubdomain('office') },
    { id: 'teacher', labelEn: 'Teacher Desk', labelHi: 'शिक्षक डेस्क', href: getSubdomainHref('teacher'), onClick: () => onSelectSubdomain('teacher') },
    { id: 'exam', labelEn: 'Exam Desk', labelHi: 'परीक्षा डेस्क', href: getSubdomainHref('exam'), onClick: () => onSelectSubdomain('exam') },
    { id: 'shivira', labelEn: 'Shivira Panchang', labelHi: 'शिविरा पंचांग', href: getSubdomainHref('shivira'), onClick: () => onSelectSubdomain('shivira') },
    { id: 'mdm', labelEn: 'MDM / PM POSHAN', labelHi: 'MDM / पोषाहार', href: getSubdomainHref('mdm'), onClick: () => onSelectSubdomain('mdm') },
    { id: 'incharge', labelEn: 'Incharge', labelHi: 'कार्य प्रभारी', href: getSubdomainHref('incharge'), onClick: () => onSelectSubdomain('incharge') },
    { id: 'data-hub', labelEn: 'School Settings', labelHi: 'विद्यालय सेटिंग', href: getWorkspaceHref('data-hub'), onClick: () => onOpenWorkspace('data-hub') },
    { id: 'suggestions', labelEn: 'Suggestions', labelHi: 'सुझाव व योगदानकर्ता', href: getWorkspaceHref('suggestions-hub'), onClick: () => onOpenWorkspace('suggestions-hub') },
  ];

  return (
    <div className="mx-auto hidden w-full max-w-[1440px] px-7 pb-10 pt-6 md:block lg:px-10">
      {/* 1. CLEAN EXECUTIVE HERO (Zero search box, serene balanced hierarchy) */}
      <section
        aria-label={isHi ? 'मुख्य परिचय' : 'Overview'}
        className="welcome-pastel-card rounded-3xl p-7 lg:p-9"
      >
        <div className="flex items-stretch justify-between gap-8">
          <div className="min-w-0 max-w-2xl flex-1">
            {editingName ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  onSaveTeacherName(nameDraft);
                  setEditingName(false);
                }}
                className="mb-3 flex max-w-md items-center gap-2"
              >
                <input
                  type="text"
                  value={nameDraft}
                  onChange={(e) => setNameDraft(e.target.value)}
                  maxLength={50}
                  autoFocus
                  placeholder={isHi ? 'अपना नाम लिखें...' : 'Enter your name...'}
                  aria-label={isHi ? 'अपना नाम दर्ज करें' : 'Enter your name'}
                  className="h-9 flex-1 rounded-xl border border-indigo-300 bg-white px-3 text-sm font-semibold text-[#111827] focus:border-[#3b5bdb] focus:outline-none dark:bg-slate-900 dark:text-white"
                />
                <button
                  type="submit"
                  aria-label={isHi ? 'सहेजें' : 'Save'}
                  className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#111827] text-white"
                >
                  <Check className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setEditingName(false)}
                  aria-label={isHi ? 'रद्द करें' : 'Cancel'}
                  className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/80 text-slate-700"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </form>
            ) : (
              <div className="mb-2 flex items-center gap-3 text-xs font-semibold text-[#334155] dark:text-blue-200/85">
                <span>
                  {displayTeacherName
                    ? isHi
                      ? `नमस्कार ${displayTeacherName}`
                      : `Welcome back, ${displayTeacherName}`
                    : isHi
                      ? 'राजस्थान शिक्षक एवं कार्यालय डिजिटल पोर्टल'
                      : 'Rajasthan Teachers & School Office Hub'}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setNameDraft(teacherName);
                    setEditingName(true);
                  }}
                  className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#3b5bdb] underline-offset-2 hover:underline dark:text-blue-300"
                >
                  <Pencil className="h-3 w-3" aria-hidden="true" />
                  <span>{teacherName ? (isHi ? 'नाम बदलें' : 'Edit name') : isHi ? 'नाम जोड़ें' : 'Personalize'}</span>
                </button>
              </div>
            )}

            <h1 className="text-[32px] font-bold leading-[1.16] tracking-tight text-[#111827] lg:text-[40px] dark:text-white">
              {isHi
                ? 'सरल, सटीक एवं प्रिंट-तैयार विद्यालय कार्य प्रणाली'
                : 'Fast, accurate Rajasthan school tools & official forms'}
            </h1>
            <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-[#334155] dark:text-slate-300">
              {isHi
                ? 'शालादर्पण, IFMS 3.0, DA एरियर, आयकर GA-55, शिविरा पंचांग और सभी 19 राजकीय प्रपत्र — बिना लॉगिन, सीधे आपके ब्राउज़र में सुरक्षित।'
                : 'ShalaDarpan, IFMS 3.0, DA arrears, GA-55 income tax, Shivira calendar, and all 19 official Rajasthan govt PDF forms — private and instant.'}
            </p>

            <div className="mt-6 flex items-center gap-3">
              <a
                href={getWorkspaceHref('calculators-hub')}
                onClick={handleLinkNav(getWorkspaceHref('calculators-hub'), () => onOpenWorkspace('calculators-hub'))}
                className="inline-flex h-11 items-center gap-2 rounded-full bg-[#111827] px-6 text-sm font-bold text-white transition-colors hover:bg-[#1e293b] dark:bg-[#f8fafc] dark:text-[#0f172a] dark:hover:bg-slate-200"
              >
                <Calculator className="h-4 w-4" aria-hidden="true" />
                <span>{isHi ? 'कैलकुलेटर खोलें' : 'Open Calculators'}</span>
              </a>
              <a
                href={TELEGRAM_GROUP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-2 rounded-full border border-[#111827]/15 bg-white px-5 text-sm font-semibold text-[#111827] transition-colors hover:bg-[#f8fafc] dark:border-slate-600 dark:bg-slate-900 dark:text-white dark:hover:bg-slate-800"
              >
                <Telegram3DIcon className="h-5 w-5 shrink-0" />
                <span>{isHi ? 'टेलीग्राम चैनल' : 'Telegram Channel'}</span>
                <ArrowUpRight className="h-3.5 w-3.5 opacity-65" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Right Quiet Tabular Summary Column */}
          <div className="flex w-72 shrink-0 flex-col justify-between gap-4 border-l border-[#111827]/10 pl-7 lg:w-80 dark:border-blue-200/15">
            <div className="grid grid-cols-2 gap-x-6 gap-y-5">
              <div>
                <span className="block font-mono-tabular text-2xl font-bold leading-none text-[#111827] dark:text-white">
                  {totalToolsCount}
                </span>
                <span className="mt-1.5 block text-xs font-medium text-[#334155] dark:text-blue-200/80">
                  {isHi ? 'कुल सक्रिय टूल्स' : 'Active Tools'}
                </span>
              </div>
              <div>
                <span className="block font-mono-tabular text-2xl font-bold leading-none text-[#111827] dark:text-white">
                  {totalCalcsCount}
                </span>
                <span className="mt-1.5 block text-xs font-medium text-[#334155] dark:text-blue-200/80">
                  {isHi ? 'कैलकुलेटर' : 'Calculators'}
                </span>
              </div>
              <div>
                <span className="block font-mono-tabular text-2xl font-bold leading-none text-[#111827] dark:text-white">
                  {totalFormatsCount}
                </span>
                <span className="mt-1.5 block text-xs font-medium text-[#334155] dark:text-blue-200/80">
                  {isHi ? 'आधिकारिक प्रपत्र' : 'Official Forms'}
                </span>
              </div>
              <div>
                <span className="block font-mono-tabular text-2xl font-bold leading-none text-[#111827] dark:text-white">
                  {totalPortalsCount}
                </span>
                <span className="mt-1.5 block text-xs font-medium text-[#334155] dark:text-blue-200/80">
                  {isHi ? 'पोर्टल गाइड' : 'Portal Guides'}
                </span>
              </div>
            </div>

            {latestCircular && (
              <a
                href={getCircularHref(latestCircular.id)}
                onClick={handleLinkNav(getCircularHref(latestCircular.id))}
                className="group border-t border-[#111827]/10 pt-3.5 text-xs dark:border-blue-200/15"
              >
                <span className="font-semibold text-[#3b5bdb] dark:text-blue-300">
                  {isHi ? 'ताज़ा परिपत्र' : 'Latest Circular'}
                </span>
                <p className="mt-1 line-clamp-2 font-medium leading-snug text-[#111827] group-hover:underline dark:text-slate-100">
                  {latestCircular.title[lang]}
                </p>
              </a>
            )}
          </div>
        </div>
      </section>

      {/* 2. MOST-USED OFFICIAL PORTAL STRIP (All required/most-searched portal links) */}
      <section aria-labelledby="desktop-portal-strip-heading" className="mt-6">
        <div className="mb-2.5 flex items-baseline justify-between gap-4">
          <h2 id="desktop-portal-strip-heading" className="text-sm font-bold tracking-tight text-[var(--text-primary)]">
            {isHi ? 'सर्वाधिक प्रयुक्त आधिकारिक पोर्टल' : 'Most-Used Official Portals'}
          </h2>
          <a
            href={getPortalsHref()}
            onClick={handleLinkNav(getPortalsHref())}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-primary)] hover:underline"
          >
            <span>{isHi ? 'सभी पोर्टल गाइड' : 'All Portal Guides'}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>

        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 shadow-[var(--tile-shadow)]">
          <div className="grid grid-cols-4 gap-2 lg:grid-cols-6 xl:grid-cols-11">
            {MOST_USED_PORTAL_STRIP.map((portal) => (
              <a
                key={portal.id}
                href={portal.url}
                target="_blank"
                rel="noopener noreferrer"
                title={portal.host}
                className="group flex min-w-0 flex-col items-center gap-2 rounded-xl px-1.5 py-2.5 text-center transition-colors hover:bg-[var(--bg-subtle)]"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white p-1 shadow-2xs ring-1 ring-[#e7eaf1] transition-transform duration-150 group-hover:-translate-y-0.5 dark:ring-slate-700">
                  <OfficialPortalLogo portalId={portal.portalLogoId} className="h-7 w-7" />
                </span>
                <span className="line-clamp-2 flex items-center gap-0.5 text-[11px] font-semibold leading-tight text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
                  <span>{isHi ? portal.shortHi : portal.shortEn}</span>
                  <ExternalLink className="h-2.5 w-2.5 shrink-0 opacity-0 transition-opacity group-hover:opacity-70" aria-hidden="true" />
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* 3. TOP 5 TOOLS */}
      <section aria-labelledby="desktop-top-tools-heading" className="mt-9">
        <div className="mb-3.5 flex items-baseline justify-between gap-4 border-b border-[var(--border-subtle)] pb-2.5">
          <div className="flex items-baseline gap-2.5">
            <Wrench className="h-4 w-4 self-center text-[var(--accent-primary)]" aria-hidden="true" />
            <h2 id="desktop-top-tools-heading" className="text-xl font-bold tracking-tight text-[var(--text-primary)]">
              {isHi ? 'प्रमुख 5 टूल्स एवं प्रपत्र' : 'Top 5 Tools & Forms'}
            </h2>
            <span className="text-xs text-[var(--text-muted)]">
              {isHi ? `कुल ${totalFormatsCount}+ प्रपत्र` : `${totalFormatsCount}+ forms`}
            </span>
          </div>
          <a
            href={getWorkspaceHref('formats-hub')}
            onClick={handleLinkNav(getWorkspaceHref('formats-hub'), () => onOpenWorkspace('formats-hub'))}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-primary)] hover:underline whitespace-nowrap shrink-0"
          >
            <span>{isHi ? 'सभी टूल्स देखें' : 'View All Tools'}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>

        <div className="grid grid-cols-5 gap-4">
          {top5Tools.map((tool) => {
            const pinned = isPinned(tool.key);
            return (
              <div
                key={tool.key}
                className="interactive-card-lift group relative flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--tile-shadow)] hover:border-[var(--border-strong)]"
              >
                <button
                  type="button"
                  onClick={() => onTogglePin(tool.key)}
                  aria-label={pinned ? (isHi ? 'अनपिन करें' : 'Unpin') : isHi ? 'पिन करें' : 'Pin'}
                  className={`absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-lg transition-colors ${
                    pinned
                      ? 'text-[var(--accent-primary)]'
                      : 'text-[var(--text-muted)] opacity-0 group-hover:opacity-100 hover:bg-[var(--bg-subtle)]'
                  }`}
                >
                  <Pin className={`h-3.5 w-3.5 ${pinned ? 'fill-current' : ''}`} aria-hidden="true" />
                </button>
                <a
                  href={tool.href}
                  onClick={handleLinkNav(tool.href, () => onOpenTool(tool))}
                  className="flex flex-1 flex-col"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--bg-subtle)]">
                    <RichTileSvg icon={tool.icon} className="h-6.5 w-6.5" />
                  </span>
                  <h3 className="mt-3.5 line-clamp-2 text-[14px] font-semibold leading-snug text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
                    {tool.shortTitle[lang]}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--text-muted)]">
                    {tool.title[lang]}
                  </p>
                </a>
                <a
                  href={tool.href}
                  onClick={handleLinkNav(tool.href, () => onOpenTool(tool))}
                  className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-primary)]"
                >
                  <span>{isHi ? 'खोलें' : 'Open'}</span>
                  <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </a>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. TOP 5 CALCULATORS */}
      <section aria-labelledby="desktop-top-calcs-heading" className="mt-9">
        <div className="mb-3.5 flex items-baseline justify-between gap-4 border-b border-[var(--border-subtle)] pb-2.5">
          <div className="flex items-baseline gap-2.5">
            <Calculator className="h-4 w-4 self-center text-[var(--accent-primary)]" aria-hidden="true" />
            <h2 id="desktop-top-calcs-heading" className="text-xl font-bold tracking-tight text-[var(--text-primary)]">
              {isHi ? 'प्रमुख 5 कैलकुलेटर' : 'Top 5 Calculators'}
            </h2>
            <span className="text-xs text-[var(--text-muted)]">
              {isHi ? `कुल ${totalCalcsCount} कैलकुलेटर` : `${totalCalcsCount} calculators`}
            </span>
          </div>
          <a
            href={getWorkspaceHref('calculators-hub')}
            onClick={handleLinkNav(getWorkspaceHref('calculators-hub'), () => onOpenWorkspace('calculators-hub'))}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-primary)] hover:underline whitespace-nowrap shrink-0"
          >
            <span>{isHi ? 'सभी कैलकुलेटर देखें' : 'View All Calculators'}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>

        <div className="grid grid-cols-5 gap-4">
          {top5Calculators.map((calc) => (
            <a
              key={calc.key}
              href={calc.href}
              onClick={handleLinkNav(calc.href, () => onOpenTool(calc))}
              className="interactive-card-lift group flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--tile-shadow)] hover:border-[var(--border-strong)]"
            >
              <div>
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#eef2ff] dark:bg-indigo-950/60">
                  <RichTileSvg icon={calc.icon} className="h-6.5 w-6.5" />
                </span>
                <h3 className="mt-3.5 line-clamp-2 text-[14px] font-semibold leading-snug text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
                  {calc.shortTitle[lang]}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--text-muted)]">
                  {calc.title[lang]}
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-primary)]">
                <span>{isHi ? 'गणना करें' : 'Calculate'}</span>
                <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </span>
            </a>
          ))}
        </div>
      </section>

      {/* 5. BUTTERCUP CONTRIBUTOR INVITATION BANNER (exact Hindi text -> /contributor#apply-form) */}
      <section aria-label={isHi ? 'योगदानकर्ता आमंत्रण बैनर' : 'Contributor Invitation Banner'} className="mt-9">
        <a
          href="/contributor#apply-form"
          className="buttercup-highlight-card group flex items-center justify-between gap-6 rounded-3xl p-5 transition-all duration-200 hover:-translate-y-0.5 lg:px-7"
        >
          <div className="w-28 shrink-0 overflow-hidden rounded-2xl border-2 border-white bg-white shadow-sm lg:w-32">
            <img
              src="/assets/contributor-banner-400.webp"
              alt={isHi ? 'शिक्षक बनें Contributor — 100% आजीवन कमाई | shalasahayak.in' : 'Become a ShalaSahayak Contributor — 100% Lifetime Earning'}
              width={400}
              height={400}
              loading="lazy"
              decoding="async"
              className="aspect-square h-full w-full object-cover"
            />
          </div>
          <div className="min-w-0 flex-1 space-y-1.5">
            <p className="text-xs font-semibold text-[#78350f] dark:text-amber-300">
              {isHi ? 'विशेष आमंत्रण · 100% आजीवन कमाई · Special Mention बैज' : 'Special Invite · 100% Lifetime Earning · Special Mention Badge'}
            </p>
            <h2 className="text-xl font-bold leading-snug tracking-tight text-[#111827] dark:text-[#fef3c7]">
              {isHi
                ? 'आदरणीय गुरुजन, मौका है आपके पास… shalasahayak.in पर Contributor बनें!'
                : 'Respected Educators, Here is Your Chance… Become a Contributor on shalasahayak.in!'}
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-[#27200a] dark:text-amber-100/85">
              {isHi
                ? 'हमें रोज़मर्रा के काम में आने वाले टूल्स के सुझाव दें और पाएँ अपने सुझाए गए टूल्स से Lifetime Earning (100% आपकी)। अप्लाई करें!'
                : 'Suggest practical tools that help in daily school work and earn Lifetime Earnings from your suggested tools (100% yours). Apply now!'}
            </p>
          </div>
          <div className="shrink-0 text-right">
            <span className="inline-flex h-11 items-center gap-2 rounded-full bg-[#111827] px-6 text-sm font-bold text-white transition-colors group-hover:bg-[#1f2937] dark:bg-[#fde785] dark:text-[#111827]">
              <span>{isHi ? 'अप्लाई करें' : 'Apply Now'}</span>
              <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </span>
          </div>
        </a>
      </section>

      {/* 6. TOP 5 BLOGS & GUIDES */}
      <section aria-labelledby="desktop-top-blogs-heading" className="mt-9">
        <div className="mb-3.5 flex items-baseline justify-between gap-4 border-b border-[var(--border-subtle)] pb-2.5">
          <div className="flex items-baseline gap-2.5">
            <BookOpen className="h-4 w-4 self-center text-[var(--accent-primary)]" aria-hidden="true" />
            <h2 id="desktop-top-blogs-heading" className="text-xl font-bold tracking-tight text-[var(--text-primary)]">
              {isHi ? 'प्रमुख 5 ब्लॉग एवं गाइड' : 'Top 5 Blogs & Guides'}
            </h2>
            <span className="text-xs text-[var(--text-muted)]">
              {isHi ? `कुल ${totalBlogsCount} लेख` : `${totalBlogsCount} articles`}
            </span>
          </div>
          <a
            href={getSubdomainHref('blogs')}
            onClick={handleLinkNav(getSubdomainHref('blogs'), () => onSelectSubdomain('blogs'))}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-primary)] hover:underline whitespace-nowrap shrink-0"
          >
            <span>{isHi ? 'सभी ब्लॉग देखें' : 'View All Blogs'}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>

        <div className="grid grid-cols-5 gap-4">
          {top5Blogs.map((post) => {
            const href = getBlogHref(post.slug);
            return (
              <a
                key={post.slug}
                href={href}
                onClick={handleLinkNav(href)}
                className="interactive-card-lift group flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--tile-shadow)] hover:border-[var(--border-strong)]"
              >
                <div>
                  <p className="text-[11.5px] font-medium text-[var(--text-muted)]">
                    <span className="font-mono-tabular">{post.readMinutes} {isHi ? 'मिनट' : 'min read'}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{post.updatedISO}</span>
                  </p>
                  <h3 className="mt-2 line-clamp-3 text-[13.5px] font-semibold leading-snug text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
                    {isHi ? post.titleHi : post.titleEn}
                  </h3>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-primary)]">
                  <span>{isHi ? 'पढ़ें' : 'Read Guide'}</span>
                  <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </a>
            );
          })}
        </div>
      </section>

      {/* 7. TOP 5 OFFICIAL PORTALS */}
      <section aria-labelledby="desktop-top-portals-heading" className="mt-9">
        <div className="mb-3.5 flex items-baseline justify-between gap-4 border-b border-[var(--border-subtle)] pb-2.5">
          <div className="flex items-baseline gap-2.5">
            <Globe className="h-4 w-4 self-center text-[var(--accent-primary)]" aria-hidden="true" />
            <h2 id="desktop-top-portals-heading" className="text-xl font-bold tracking-tight text-[var(--text-primary)]">
              {isHi ? 'प्रमुख 5 पोर्टल गाइड' : 'Top 5 Official Portals'}
            </h2>
            <span className="text-xs text-[var(--text-muted)]">
              {isHi ? `कुल ${totalPortalsCount} पोर्टल` : `${totalPortalsCount} portals`}
            </span>
          </div>
          <a
            href={getPortalsHref()}
            onClick={handleLinkNav(getPortalsHref())}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-primary)] hover:underline whitespace-nowrap shrink-0"
          >
            <span>{isHi ? 'सभी पोर्टल देखें' : 'View All Portals'}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>

        <div className="grid grid-cols-5 gap-4">
          {top5Portals.map((portal) => {
            const href = getPortalPageHref(portal.slug);
            return (
              <a
                key={portal.slug}
                href={href}
                onClick={handleLinkNav(href)}
                className="interactive-card-lift group flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--tile-shadow)] hover:border-[var(--border-strong)]"
              >
                <div>
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white p-1 shadow-2xs ring-1 ring-[#e7eaf1] dark:ring-slate-700">
                    <OfficialPortalLogo portalId={portal.iconPortalId} className="h-8 w-8" />
                  </span>
                  <h3 className="mt-3.5 line-clamp-1 text-[14px] font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
                    {portal.shortLabel[lang]}
                  </h3>
                  <p className="mt-1 truncate font-mono-tabular text-[11px] text-[var(--text-muted)]">
                    {portal.officialHost}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-primary)]">
                  <span>{isHi ? 'लॉगिन गाइड' : 'Open Guide'}</span>
                  <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </a>
            );
          })}
        </div>
      </section>

      {/* 8. QUIET DEPARTMENT DESKS & DATA BACKUP STRIP */}
      <section aria-label={isHi ? 'अन्य अनुभाग' : 'Other Desks'} className="mt-10 border-t border-[var(--border-subtle)] pt-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-[var(--text-secondary)]">
            <span className="inline-flex items-center gap-1.5 text-[var(--text-muted)]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isHi ? 'अन्य डेस्क:' : 'More desks:'}</span>
            </span>
            {quickDesks.map((d) => (
              <a
                key={d.id}
                href={d.href}
                onClick={handleLinkNav(d.href, d.onClick)}
                className="transition-colors hover:text-[var(--accent-primary)] hover:underline whitespace-nowrap"
              >
                {isHi ? d.labelHi : d.labelEn}
              </a>
            ))}
          </div>
          {onOpenBackupModal && (
            <button
              type="button"
              onClick={onOpenBackupModal}
              className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
            >
              <DatabaseBackup className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isHi ? 'मास्टर बैकअप' : 'Master Backup'}</span>
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
