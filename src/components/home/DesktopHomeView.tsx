import { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Calculator,
  Check,
  ChevronRight,
  DatabaseBackup,
  Download,
  ExternalLink,
  FileText,
  Pencil,
  Smartphone,
  Wrench,
  X,
} from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import {
  getAppsHref,
  getBlogHref,
  getPortalsHref,
  getSubdomainHref,
  getWorkspaceHref,
  isPlainLeftClick,
} from '../../utils/routes';
import {
  TEACHER_WELCOME_IMAGE,
  TELEGRAM_GROUP_URL,
  TOOLS_BANNER_IMAGE,
} from '../../utils/siteConstants';
import { OfficialPortalLogo } from '../OfficialPortalLogo';
import { ProgrammaticSeoLinks } from '../ProgrammaticSeoLinks';
import { SocialFollowPanel } from '../SocialFollowPanel';
import { Telegram3DIcon } from '../SocialShareBar';
import { HomeInlineSearchBox } from './HomeInlineSearchBox';
import { MOST_USED_PORTAL_STRIP, type HomeViewSharedProps } from './homeData';
import { ToolGraphicCard } from './ToolGraphicCard';

/**
 * Redesigned Executive Desktop Home Screen (`hidden md:block`):
 * Exact flow:
 * 1. Portal Strip right below header (all 11 required portals)
 * 2. Welcome Infographic Hero with 3D Rajasthani Teacher Namaste + all-tools details + Telegram CTA
 * 3. Split Row: Social Media Follow Box (Left) + Live Bilingual Search (Right)
 * 4. Top 8 Tools with bold total tools info + high-quality graphics + FULL text below (no hiding!)
 * 5. Calculators (6 cards, graphics + full text)
 * 6. Formats (6 cards, graphics + full text)
 * 7. Apps Showcase (Mobile PWA + Play Store Coming Soon -> /apps)
 * 8. Blogs (6 latest guides including IPR 2027)
 * 9. Buttercup Contributor Banner -> /contributor#apply-form
 * 10. Programmatic SEO Internal Link Directory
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
  top8Tools,
  top6Calculators,
  top6Formats,
  top6Blogs,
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
  const [teacherImgFailed, setTeacherImgFailed] = useState(false);
  const [ecosystemImgFailed, setEcosystemImgFailed] = useState(false);
  const { isInstallable, isInstalled, install } = usePWAInstall();

  const handleLinkNav = (href: string, fallback?: () => void) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (isPlainLeftClick(e)) {
      e.preventDefault();
      if (fallback) fallback();
      else onNavigatePath?.(href);
    }
  };

  return (
    <div className="mx-auto hidden w-full max-w-full px-6 pb-10 pt-4 md:block lg:px-10">
      {/* 1. PORTAL STRIP ON TOP JUST BELOW HEADER */}
      <section aria-labelledby="desktop-portal-strip-heading">
        <div className="mb-2 flex items-baseline justify-between gap-4">
          <h2 id="desktop-portal-strip-heading" className="text-xs font-bold tracking-wide text-[var(--text-secondary)]">
            {isHi ? 'प्रमुख आधिकारिक राजस्थान पोर्टल्स — सीधा एक-क्लिक लॉगिन' : 'Official Rajasthan Education & Finance Portals — Direct Access'}
          </h2>
          <a
            href={getPortalsHref()}
            onClick={handleLinkNav(getPortalsHref())}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-primary)] hover:underline whitespace-nowrap shrink-0"
          >
            <span>{isHi ? `सभी ${totalPortalsCount}+ पोर्टल गाइड` : `All ${totalPortalsCount}+ Portal Guides`}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>

        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 shadow-[var(--tile-shadow)]">
          <div className="grid grid-cols-6 gap-2 xl:grid-cols-11">
            {MOST_USED_PORTAL_STRIP.map((portal) => (
              <a
                key={portal.id}
                href={portal.url}
                target="_blank"
                rel="noopener noreferrer"
                title={portal.host}
                className="group flex min-w-0 flex-col items-center gap-1.5 rounded-xl px-1.5 py-2 text-center transition-colors hover:bg-[var(--bg-subtle)]"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white p-1 shadow-2xs ring-1 ring-[#e7eaf1] transition-transform duration-150 group-hover:-translate-y-0.5 dark:ring-slate-700">
                  <OfficialPortalLogo portalId={portal.portalLogoId} className="h-7 w-7" />
                </span>
                <span className="flex items-center gap-0.5 text-[11px] font-semibold leading-tight text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
                  <span>{isHi ? portal.shortHi : portal.shortEn}</span>
                  <ExternalLink className="h-2.5 w-2.5 shrink-0 opacity-0 transition-opacity group-hover:opacity-70" aria-hidden="true" />
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* 2. WELCOME INFOGRAPHIC HERO WITH 3D RAJASTHANI TEACHER + ALL TOOLS INFO + TELEGRAM */}
      <section
        aria-label={isHi ? 'शिक्षक स्वागत बैनर' : 'Welcome Teachers'}
        className="welcome-pastel-card mt-5 overflow-hidden rounded-3xl p-6 lg:p-8"
      >
        <div className="grid grid-cols-12 items-stretch gap-7">
          {/* Left: 3D Rajasthani Teacher Namaste Greeting */}
          <div className="col-span-4 flex flex-col justify-center xl:col-span-3">
            <div className="overflow-hidden rounded-3xl border-2 border-white/80 bg-[#f6f1e7] shadow-lg dark:border-slate-700 dark:bg-slate-800">
              {!teacherImgFailed ? (
                <img
                  src={TEACHER_WELCOME_IMAGE}
                  alt={
                    isHi
                      ? 'खम्मा घणी गुरुजन — शाला सहायक में राजस्थानी शिक्षक का हार्दिक स्वागत'
                      : 'Khamma Ghani — Friendly 3D Rajasthan teacher welcoming educators to ShalaSahayak'
                  }
                  width={1024}
                  height={1024}
                  loading="eager"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onError={() => setTeacherImgFailed(true)}
                  className="aspect-square h-full w-full object-cover object-top"
                />
              ) : (
                <div className="flex aspect-square items-center justify-center p-6 text-center text-sm font-bold text-[#111827] dark:text-white">
                  {isHi ? 'खम्मा घणी गुरुजन!' : 'Khamma Ghani!'}
                </div>
              )}
            </div>
          </div>

          {/* Right: Welcome Headline + Details of ALL Tools + Telegram CTA */}
          <div className="col-span-8 flex flex-col justify-between xl:col-span-9">
            <div>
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
                <div className="mb-2 flex flex-wrap items-center gap-3 text-xs font-bold text-[#92400e] dark:text-amber-300">
                  <span>
                    {displayTeacherName
                      ? isHi
                        ? `खम्मा घणी एवं सादर नमस्कार, ${displayTeacherName} जी`
                        : `Khamma Ghani & Warm Welcome, ${displayTeacherName}`
                      : isHi
                        ? 'खम्मा घणी गुरुजन · राजस्थान शिक्षक परिवार में आपका हार्दिक स्वागत'
                        : 'Khamma Ghani · Warm Welcome to Rajasthan Educators'}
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

              <h1 className="text-balance text-[30px] font-bold leading-[1.16] tracking-tight text-[#111827] lg:text-[38px] dark:text-white">
                {isHi
                  ? 'राजस्थान विद्यालयों के लिए सभी डिजिटल टूल्स, कैलकुलेटर और सरकारी प्रपत्र एक ही छत के नीचे'
                  : 'All Rajasthan School Tools, Calculators & Official Formats in One Free Portal'}
              </h1>

              <p className="mt-3 max-w-3xl text-[15px] leading-relaxed text-[#334155] dark:text-slate-300">
                {isHi
                  ? `शाला सहायक पर आपको मिलते हैं ${totalToolsCount}+ निःशुल्क द्विभाषी टूल्स — जिनमें ${totalCalcsCount}+ वेतन/DA 60-63%/8वां वेतन/MACP/GA-55/MDM कैलकुलेटर, ${totalFormatsCount}+ प्रिंट-तैयार सरकारी प्रपत्र (PDF/DOCX), ${totalPortalsCount}+ शालादर्पण व IFMS 3.0 पोर्टल गाइड, शिविरा पंचांग 2026-27, टाइम टेबल मेकर और ${totalBlogsCount}+ विस्तृत नियम लेख शामिल हैं। 100% सुरक्षित व बिना लॉगिन।`
                  : `ShalaSahayak brings together ${totalToolsCount}+ free bilingual tools: ${totalCalcsCount}+ salary, DA 60–63% arrear, 8th CPC, MACP, GA-55 tax & MDM calculators, ${totalFormatsCount}+ print-ready Rajasthan official formats (PDF/DOCX), ${totalPortalsCount}+ portal guides, Shivira Panchang 2026-27, Timetable Maker, and ${totalBlogsCount}+ verified rule blogs — private, fast & zero login.`}
              </p>

              {/* Category Summary Strip (Tabular Numbers, zero candy pills) */}
              <div className="mt-5 grid grid-cols-5 gap-4 border-y border-[#111827]/10 py-3.5 dark:border-blue-200/15">
                <div>
                  <span className="block font-mono-tabular text-2xl font-bold leading-none text-[#111827] dark:text-white">
                    {totalToolsCount}+
                  </span>
                  <span className="mt-1 block text-xs font-medium text-[#475569] dark:text-slate-300">
                    {isHi ? 'कुल सक्रिय टूल्स' : 'Active Tools'}
                  </span>
                </div>
                <div>
                  <span className="block font-mono-tabular text-2xl font-bold leading-none text-[#111827] dark:text-white">
                    {totalCalcsCount}+
                  </span>
                  <span className="mt-1 block text-xs font-medium text-[#475569] dark:text-slate-300">
                    {isHi ? 'कैलकुलेटर' : 'Calculators'}
                  </span>
                </div>
                <div>
                  <span className="block font-mono-tabular text-2xl font-bold leading-none text-[#111827] dark:text-white">
                    {totalFormatsCount}+
                  </span>
                  <span className="mt-1 block text-xs font-medium text-[#475569] dark:text-slate-300">
                    {isHi ? 'राजकीय प्रपत्र' : 'Official Forms'}
                  </span>
                </div>
                <div>
                  <span className="block font-mono-tabular text-2xl font-bold leading-none text-[#111827] dark:text-white">
                    {totalBlogsCount}+
                  </span>
                  <span className="mt-1 block text-xs font-medium text-[#475569] dark:text-slate-300">
                    {isHi ? 'ब्लॉग व गाइड' : 'Rule Guides'}
                  </span>
                </div>
                <div>
                  <span className="block font-mono-tabular text-2xl font-bold leading-none text-[#111827] dark:text-white">
                    {totalPortalsCount}+
                  </span>
                  <span className="mt-1 block text-xs font-medium text-[#475569] dark:text-slate-300">
                    {isHi ? 'पोर्टल गाइड' : 'Portal Guides'}
                  </span>
                </div>
              </div>
            </div>

            {/* Action Buttons: Telegram Channel + Apps + All Tools */}
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <a
                href={TELEGRAM_GROUP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-2.5 rounded-full bg-[#0088cc] px-6 text-sm font-bold text-white shadow-xs transition-colors hover:bg-[#0073ad]"
              >
                <Telegram3DIcon className="h-5 w-5 shrink-0" />
                <span>{isHi ? 'Telegram चैनल जुड़ें (@shalasahayakin)' : 'Join Telegram Channel (@shalasahayakin)'}</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href={getAppsHref()}
                onClick={handleLinkNav(getAppsHref())}
                className="inline-flex h-11 items-center gap-2 rounded-full bg-[#111827] px-5 text-sm font-bold text-white transition-colors hover:bg-[#1e293b] dark:bg-[#fde785] dark:text-[#111827]"
              >
                <Smartphone className="h-4 w-4" aria-hidden="true" />
                <span>{isHi ? 'मोबाइल ऐप (PWA)' : 'Mobile App (PWA)'}</span>
              </a>
              <a
                href={getWorkspaceHref('formats-hub')}
                onClick={handleLinkNav(getWorkspaceHref('formats-hub'), () => onOpenWorkspace('formats-hub'))}
                className="inline-flex h-11 items-center gap-2 rounded-full border border-[#111827]/15 bg-white px-5 text-sm font-semibold text-[#111827] transition-colors hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-900 dark:text-white"
              >
                <Wrench className="h-4 w-4" aria-hidden="true" />
                <span>{isHi ? 'सभी टूल्स देखें' : 'Browse All Tools'}</span>
              </a>
              {onOpenBackupModal && (
                <button
                  type="button"
                  onClick={onOpenBackupModal}
                  className="inline-flex h-11 items-center gap-1.5 rounded-full border border-[#111827]/15 bg-white/80 px-4 text-xs font-semibold text-[#111827] transition-colors hover:bg-white dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                >
                  <DatabaseBackup className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isHi ? 'बैकअप' : 'Backup'}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 3. SPLIT ROW: SOCIAL MEDIA FOLLOW BOX (LEFT) + LIVE BILINGUAL SEARCH (RIGHT) */}
      <section aria-label={isHi ? 'सोशल मीडिया एवं खोज' : 'Social Media and Search'} className="mt-6 grid grid-cols-12 items-stretch gap-5">
        <div className="col-span-12 lg:col-span-6">
          <SocialFollowPanel lang={lang} />
        </div>
        <div className="col-span-12 lg:col-span-6">
          <HomeInlineSearchBox lang={lang} onOpenTool={onOpenTool} onNavigatePath={onNavigatePath} />
        </div>
      </section>

      {/* 4. TOP 8 TOOLS — BOLD TOTAL TOOLS INFO + HIGH-QUALITY GRAPHICS + FULL TEXT BELOW */}
      <section aria-labelledby="desktop-top-tools-heading" className="mt-10">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#c7d2fe] bg-[#eef2ff] px-5 py-4 dark:border-indigo-800/70 dark:bg-indigo-950/35">
          <div className="flex items-center gap-3.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-primary)] text-white">
              <Wrench className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 id="desktop-top-tools-heading" className="text-xl font-bold tracking-tight text-[#111827] dark:text-white">
                {isHi ? 'प्रमुख 8 सबसे लोकप्रिय टूल्स' : 'Top 8 Most-Used School Tools'}
              </h2>
              <p className="mt-0.5 text-sm font-bold text-[#3730a3] dark:text-indigo-200">
                {isHi
                  ? `कुल ${totalToolsCount}+ निःशुल्क द्विभाषी टूल्स, कैलकुलेटर और सरकारी प्रपत्र सक्रिय रूप से उपलब्ध!`
                  : `${totalToolsCount}+ Total Free Bilingual Tools, Calculators & Official Formats Active Online!`}
              </p>
            </div>
          </div>
          <a
            href={getWorkspaceHref('formats-hub')}
            onClick={handleLinkNav(getWorkspaceHref('formats-hub'), () => onOpenWorkspace('formats-hub'))}
            className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#111827] px-5 text-xs font-bold text-white transition-colors hover:bg-[#1e293b] whitespace-nowrap shrink-0 dark:bg-[#fde785] dark:text-[#111827]"
          >
            <span>{isHi ? `सभी ${totalToolsCount}+ टूल्स देखें` : `View All ${totalToolsCount}+ Tools`}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>

        <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
          {top8Tools.map((tool) => (
            <ToolGraphicCard
              key={tool.key}
              tool={tool}
              lang={lang}
              pinned={isPinned(tool.key)}
              onTogglePin={onTogglePin}
              onOpen={onOpenTool}
              actionLabel={isHi ? 'टूल खोलें' : 'Open Tool'}
            />
          ))}
        </div>
      </section>

      {/* 5. CALCULATORS SECTION */}
      <section aria-labelledby="desktop-calcs-heading" className="mt-12">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-4 border-b border-[var(--border-subtle)] pb-2.5">
          <div className="flex items-baseline gap-2.5">
            <Calculator className="h-5 w-5 self-center text-[var(--accent-primary)]" aria-hidden="true" />
            <h2 id="desktop-calcs-heading" className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
              {isHi ? 'प्रमुख कैलकुलेटर' : 'Calculators'}
            </h2>
            <span className="text-sm font-medium text-[var(--text-muted)] tabular-nums">
              {isHi ? `कुल ${totalCalcsCount}+ कैलकुलेटर` : `${totalCalcsCount}+ total`}
            </span>
          </div>
          <a
            href={getWorkspaceHref('calculators-hub')}
            onClick={handleLinkNav(getWorkspaceHref('calculators-hub'), () => onOpenWorkspace('calculators-hub'))}
            className="inline-flex items-center gap-1 text-sm font-bold text-[var(--accent-primary)] hover:underline whitespace-nowrap shrink-0"
          >
            <span>{isHi ? 'सभी कैलकुलेटर देखें' : 'View All Calculators'}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>

        <div className="grid grid-cols-2 gap-5 lg:grid-cols-3">
          {top6Calculators.map((calc) => (
            <ToolGraphicCard
              key={calc.key}
              tool={calc}
              lang={lang}
              onOpen={onOpenTool}
              actionLabel={isHi ? 'गणना करें' : 'Calculate Now'}
            />
          ))}
        </div>
      </section>

      {/* 6. FORMATS SECTION */}
      <section aria-labelledby="desktop-formats-heading" className="mt-12">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-4 border-b border-[var(--border-subtle)] pb-2.5">
          <div className="flex items-baseline gap-2.5">
            <FileText className="h-5 w-5 self-center text-[var(--accent-primary)]" aria-hidden="true" />
            <h2 id="desktop-formats-heading" className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
              {isHi ? 'आधिकारिक प्रपत्र एवं फॉर्मेट मेकर' : 'Official Formats'}
            </h2>
            <span className="text-sm font-medium text-[var(--text-muted)] tabular-nums">
              {isHi ? `कुल ${totalFormatsCount}+ प्रपत्र` : `${totalFormatsCount}+ total`}
            </span>
          </div>
          <a
            href={getWorkspaceHref('formats-hub')}
            onClick={handleLinkNav(getWorkspaceHref('formats-hub'), () => onOpenWorkspace('formats-hub'))}
            className="inline-flex items-center gap-1 text-sm font-bold text-[var(--accent-primary)] hover:underline whitespace-nowrap shrink-0"
          >
            <span>{isHi ? 'सभी प्रपत्र देखें' : 'View All Formats'}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>

        <div className="grid grid-cols-2 gap-5 lg:grid-cols-3">
          {top6Formats.map((fmt) => (
            <ToolGraphicCard
              key={fmt.key}
              tool={fmt}
              lang={lang}
              onOpen={onOpenTool}
              actionLabel={isHi ? 'प्रपत्र बनाएँ' : 'Generate Format'}
            />
          ))}
        </div>
      </section>

      {/* 7. APPS SECTION (Dedicated PWA + Play Store Coming Soon -> /apps) */}
      <section aria-labelledby="desktop-apps-heading" className="mt-12">
        <div className="overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--tile-shadow)]">
          <div className="grid grid-cols-12 items-stretch">
            <div className="col-span-5 bg-[#f4f6fc] dark:bg-slate-800/70">
              {!ecosystemImgFailed ? (
                <img
                  src={TOOLS_BANNER_IMAGE}
                  alt={isHi ? 'शाला सहायक मोबाइल ऐप — ऑफ़लाइन MDM और स्कूल टूल्स' : 'ShalaSahayak Mobile App ecosystem preview'}
                  width={1200}
                  height={675}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onError={() => setEcosystemImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full min-h-[220px] items-center justify-center p-8">
                  <Smartphone className="h-16 w-16 text-[var(--accent-primary)]" aria-hidden="true" />
                </div>
              )}
            </div>

            <div className="col-span-7 flex flex-col justify-center p-7 lg:p-9">
              <p className="text-xs font-bold text-[var(--accent-primary)]">
                {isHi ? 'शाला सहायक मोबाइल ऐप · PWA + Play Store (जल्द)' : 'ShalaSahayak Mobile App · Offline PWA + Play Store Coming Soon'}
              </p>
              <h2 id="desktop-apps-heading" className="mt-1.5 text-2xl font-bold tracking-tight text-[var(--text-primary)] lg:text-3xl">
                {isHi
                  ? 'ऑफ़लाइन MDM, बाल गोपाल रजिस्टर व सभी कैलकुलेटर सीधे आपके मोबाइल में'
                  : 'Use ShalaSahayak Offline as a Mobile App on Android & iPhone'}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                {isHi
                  ? 'रोज़ बस 4 संख्याओं से MDM पोषाहार व दूध पाउडर गणना, स्टॉक रजिस्टर, मासिक बिल/UC, स्थानीय सुरक्षित बैकअप (WhatsApp / Google Drive) और सभी सरकारी पोर्टल। फुल-फ़्लेज्ड Play Store Android ऐप जल्द लॉन्च हो रहा है।'
                  : 'Daily 4-number MDM & Bal Gopal calculations, auto stock register, monthly bills/UC, 100% private local device storage with WhatsApp/Drive backup, and all Rajasthan tools in <2 MB. Full Google Play Store Android app coming soon.'}
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <a
                  href={getAppsHref()}
                  onClick={handleLinkNav(getAppsHref())}
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-[#111827] px-6 text-sm font-bold text-white transition-colors hover:bg-[#1e293b] dark:bg-[#fde785] dark:text-[#111827]"
                >
                  <Smartphone className="h-4 w-4" aria-hidden="true" />
                  <span>{isHi ? 'ऐप पेज खोलें व फीचर्स देखें' : 'Open App Page & Features'}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
                {!isInstalled && (
                  <button
                    type="button"
                    onClick={() => {
                      if (isInstallable) {
                        void install();
                      } else {
                        onNavigatePath?.(getAppsHref());
                      }
                    }}
                    className="inline-flex h-11 items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-5 text-sm font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>{isHi ? 'PWA इंस्टॉल करें' : 'Install PWA Free'}</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. BLOGS SECTION */}
      <section aria-labelledby="desktop-blogs-heading" className="mt-12">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-4 border-b border-[var(--border-subtle)] pb-2.5">
          <div className="flex items-baseline gap-2.5">
            <BookOpen className="h-5 w-5 self-center text-[var(--accent-primary)]" aria-hidden="true" />
            <h2 id="desktop-blogs-heading" className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
              {isHi ? 'ताज़ा ब्लॉग एवं नियम गाइड' : 'Blogs & Rule Guides'}
            </h2>
            <span className="text-sm font-medium text-[var(--text-muted)] tabular-nums">
              {isHi ? `कुल ${totalBlogsCount}+ लेख` : `${totalBlogsCount}+ articles`}
            </span>
          </div>
          <a
            href={getSubdomainHref('blogs')}
            onClick={handleLinkNav(getSubdomainHref('blogs'), () => onSelectSubdomain('blogs'))}
            className="inline-flex items-center gap-1 text-sm font-bold text-[var(--accent-primary)] hover:underline whitespace-nowrap shrink-0"
          >
            <span>{isHi ? 'सभी ब्लॉग देखें' : 'View All Blogs'}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>

        <div className="grid grid-cols-2 gap-5 lg:grid-cols-3">
          {top6Blogs.map((post) => {
            const href = getBlogHref(post.slug);
            return (
              <a
                key={post.slug}
                href={href}
                onClick={handleLinkNav(href)}
                className="interactive-card-lift group flex h-full flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)] hover:border-[var(--accent-primary)]"
              >
                <div>
                  <p className="text-xs font-medium text-[var(--text-muted)] tabular-nums">
                    <span>{post.readMinutes} {isHi ? 'मिनट' : 'min read'}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{post.updatedISO}</span>
                  </p>
                  <h3 className="mt-2 text-[15.5px] font-bold leading-snug text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
                    {isHi ? post.titleHi : post.titleEn}
                  </h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-[var(--text-secondary)]">
                    {isHi ? post.metaDescriptionHi : post.metaDescriptionEn}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[var(--accent-primary)]">
                  <span>{isHi ? 'पूरा लेख पढ़ें' : 'Read Full Guide'}</span>
                  <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </a>
            );
          })}
        </div>
      </section>

      {/* 9. BUTTERCUP CONTRIBUTOR INVITATION BANNER */}
      <section aria-label={isHi ? 'योगदानकर्ता आमंत्रण बैनर' : 'Contributor Invitation Banner'} className="mt-12">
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

      {/* 10. PROGRAMMATIC SEO INTERNAL LINK DIRECTORY */}
      <ProgrammaticSeoLinks lang={lang} onNavigatePath={onNavigatePath} />
    </div>
  );
}
