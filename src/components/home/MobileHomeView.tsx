import { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Calculator,
  ChevronRight,
  Download,
  FileText,
  Smartphone,
  Wrench,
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
} from '../../utils/siteConstants';
import { OfficialPortalLogo } from '../OfficialPortalLogo';
import { ProgrammaticSeoLinks } from '../ProgrammaticSeoLinks';
import { SocialFollowPanel } from '../SocialFollowPanel';
import { Telegram3DIcon } from '../SocialShareBar';
import { HomeInlineSearchBox } from './HomeInlineSearchBox';
import { MOST_USED_PORTAL_STRIP, type HomeViewSharedProps } from './homeData';
import { ToolGraphicCard } from './ToolGraphicCard';

/**
 * Redesigned Mobile-First Home Screen (`md:hidden`) matching exact requested order:
 * 1. Horizontal Official Portal Strip right below header
 * 2. 3D Rajasthani Teacher Namaste Welcome + Total tools info + Join Telegram CTA
 * 3. Instant Bilingual Search + Social Media Follow Box
 * 4. Top 8 Tools (bold total count, high-quality infographics, FULL text below)
 * 5. Calculators, Formats, Apps, Blogs
 * 6. Compact Contributor Banner + Programmatic SEO Directory
 */
export function MobileHomeView({
  lang,
  displayTeacherName,
  totalToolsCount,
  totalCalcsCount,
  totalFormatsCount,
  totalBlogsCount,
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
}: HomeViewSharedProps) {
  const isHi = lang === 'hi';
  const [teacherImgFailed, setTeacherImgFailed] = useState(false);
  const { isInstallable, isInstalled, install } = usePWAInstall();

  const handleLinkNav = (href: string, fallback?: () => void) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (isPlainLeftClick(e)) {
      e.preventDefault();
      if (fallback) fallback();
      else onNavigatePath?.(href);
    }
  };

  return (
    <div className="mx-auto w-full space-y-6 px-3.5 pb-8 pt-3 md:hidden">
      {/* 1. PORTAL STRIP RIGHT BELOW HEADER */}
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
              className="flex w-[66px] shrink-0 flex-col items-center gap-1.5 text-center active:scale-95"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[var(--border-subtle)] bg-white p-1.5 shadow-2xs dark:bg-slate-800">
                <OfficialPortalLogo portalId={portal.portalLogoId} className="h-8 w-8" />
              </span>
              <span className="w-full text-center text-[10.5px] font-semibold leading-tight text-[var(--text-secondary)]">
                {isHi ? portal.shortHi : portal.shortEn}
              </span>
            </a>
          ))}
        </div>
      </section>

      {/* 2. 3D RAJASTHANI TEACHER WELCOME + TOOLS INFO + TELEGRAM */}
      <section className="welcome-pastel-card overflow-hidden rounded-3xl p-4">
        <div className="flex items-center gap-3.5">
          <div className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl border-2 border-white bg-[#f6f1e7] shadow-md dark:border-slate-700">
            {!teacherImgFailed ? (
              <img
                src={TEACHER_WELCOME_IMAGE}
                alt={isHi ? 'खम्मा घणी गुरुजन' : 'Khamma Ghani Rajasthan Teacher'}
                width={512}
                height={512}
                loading="eager"
                referrerPolicy="no-referrer"
                onError={() => setTeacherImgFailed(true)}
                className="h-full w-full object-cover object-top"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-xs font-bold">🙏</div>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-bold text-[#92400e] dark:text-amber-300">
              {displayTeacherName
                ? isHi
                  ? `खम्मा घणी ${displayTeacherName} जी`
                  : `Khamma Ghani, ${displayTeacherName}`
                : isHi
                  ? 'खम्मा घणी गुरुजन!'
                  : 'Khamma Ghani Teachers!'}
            </p>
            <h1 className="mt-0.5 text-[19px] font-bold leading-snug tracking-tight text-[#111827] dark:text-white">
              {isHi
                ? 'राजस्थान के सभी स्कूल टूल्स व प्रपत्र एक साथ'
                : 'All Rajasthan School Tools & Forms'}
            </h1>
          </div>
        </div>

        <p className="mt-3 text-[13px] leading-relaxed text-[#334155] dark:text-slate-300">
          {isHi
            ? `${totalToolsCount}+ निःशुल्क द्विभाषी टूल्स: ${totalCalcsCount}+ कैलकुलेटर (DA, MACP, GA-55, MDM), ${totalFormatsCount}+ सरकारी प्रपत्र, शिविरा पंचांग व ${totalBlogsCount}+ नियम ब्लॉग।`
            : `${totalToolsCount}+ free bilingual tools: ${totalCalcsCount}+ calculators (DA, MACP, GA-55, MDM), ${totalFormatsCount}+ official forms, Shivira calendar & ${totalBlogsCount}+ rule guides.`}
        </p>

        <div className="mt-3.5 grid grid-cols-2 gap-2">
          <a
            href={TELEGRAM_GROUP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-[#0088cc] px-3 text-xs font-bold text-white"
          >
            <Telegram3DIcon className="h-4 w-4 shrink-0" />
            <span>{isHi ? 'Telegram जुड़ें' : 'Join Telegram'}</span>
            <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          </a>
          <a
            href={getAppsHref()}
            onClick={handleLinkNav(getAppsHref())}
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-[#111827] px-3 text-xs font-bold text-white dark:bg-[#fde785] dark:text-[#111827]"
          >
            <Smartphone className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{isHi ? 'मोबाइल ऐप' : 'Mobile App'}</span>
          </a>
        </div>
      </section>

      {/* 3. INSTANT SEARCH + SOCIAL MEDIA FOLLOW BOX */}
      <HomeInlineSearchBox lang={lang} onOpenTool={onOpenTool} onNavigatePath={onNavigatePath} />
      <SocialFollowPanel lang={lang} />

      {/* 4. TOP 8 TOOLS (Bold Total Info + High-Quality Infographics + FULL Text) */}
      <section className="space-y-3">
        <div className="rounded-2xl border border-[#c7d2fe] bg-[#eef2ff] p-4 dark:border-indigo-800/70 dark:bg-indigo-950/35">
          <div className="flex items-center gap-2.5">
            <Wrench className="h-5 w-5 text-[var(--accent-primary)]" aria-hidden="true" />
            <h2 className="text-lg font-bold text-[#111827] dark:text-white">
              {isHi ? 'प्रमुख 8 सबसे लोकप्रिय टूल्स' : 'Top 8 School Tools'}
            </h2>
          </div>
          <p className="mt-1 text-xs font-bold text-[#3730a3] dark:text-indigo-200">
            {isHi
              ? `कुल ${totalToolsCount}+ निःशुल्क द्विभाषी टूल्स सक्रिय!`
              : `${totalToolsCount}+ Total Free Bilingual Tools Active!`}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4">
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

        <a
          href={getWorkspaceHref('formats-hub')}
          onClick={handleLinkNav(getWorkspaceHref('formats-hub'), () => onOpenWorkspace('formats-hub'))}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-2xl bg-[#111827] text-sm font-bold text-white dark:bg-[#fde785] dark:text-[#111827]"
        >
          <span>{isHi ? `सभी ${totalToolsCount}+ टूल्स देखें` : `View All ${totalToolsCount}+ Tools`}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </a>
      </section>

      {/* 5. CALCULATORS */}
      <section className="space-y-3">
        <div className="flex items-baseline justify-between border-b border-[var(--border-subtle)] pb-2">
          <h2 className="flex items-center gap-2 text-lg font-bold text-[var(--text-primary)]">
            <Calculator className="h-4.5 w-4.5 text-[var(--accent-primary)]" aria-hidden="true" />
            <span>{isHi ? 'कैलकुलेटर' : 'Calculators'}</span>
          </h2>
          <a
            href={getWorkspaceHref('calculators-hub')}
            onClick={handleLinkNav(getWorkspaceHref('calculators-hub'), () => onOpenWorkspace('calculators-hub'))}
            className="text-xs font-bold text-[var(--accent-primary)]"
          >
            {isHi ? 'सभी →' : 'All →'}
          </a>
        </div>
        <div className="grid grid-cols-1 gap-4">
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

      {/* 6. FORMATS */}
      <section className="space-y-3">
        <div className="flex items-baseline justify-between border-b border-[var(--border-subtle)] pb-2">
          <h2 className="flex items-center gap-2 text-lg font-bold text-[var(--text-primary)]">
            <FileText className="h-4.5 w-4.5 text-[var(--accent-primary)]" aria-hidden="true" />
            <span>{isHi ? 'आधिकारिक प्रपत्र' : 'Official Formats'}</span>
          </h2>
          <a
            href={getWorkspaceHref('formats-hub')}
            onClick={handleLinkNav(getWorkspaceHref('formats-hub'), () => onOpenWorkspace('formats-hub'))}
            className="text-xs font-bold text-[var(--accent-primary)]"
          >
            {isHi ? 'सभी →' : 'All →'}
          </a>
        </div>
        <div className="grid grid-cols-1 gap-4">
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

      {/* 7. APPS */}
      <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)]">
        <p className="text-[11px] font-bold text-[var(--accent-primary)]">
          {isHi ? 'मोबाइल ऐप · Play Store जल्द आ रहा है' : 'Mobile App · Play Store Coming Soon'}
        </p>
        <h2 className="mt-1 text-lg font-bold text-[var(--text-primary)]">
          {isHi ? 'ऑफ़लाइन MDM व स्कूल टूल्स ऐप (PWA)' : 'Install ShalaSahayak Offline App'}
        </h2>
        <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--text-secondary)]">
          {isHi
            ? 'कम नेटवर्क में भी MDM व बाल गोपाल गणना, स्टॉक रजिस्टर, बिल/UC व सभी कैलकुलेटर सीधे आपके मोबाइल होम स्क्रीन पर।'
            : 'Offline MDM & Bal Gopal calculations, stock register, UC bills, and all Rajasthan tools in <2 MB.'}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <a
            href={getAppsHref()}
            onClick={handleLinkNav(getAppsHref())}
            className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full bg-[#111827] px-4 text-xs font-bold text-white whitespace-nowrap dark:bg-[#fde785] dark:text-[#111827]"
          >
            <Smartphone className="h-4 w-4" aria-hidden="true" />
            <span>{isHi ? 'ऐप पेज खोलें' : 'Open App Page'}</span>
          </a>
          {!isInstalled && (
            <button
              type="button"
              onClick={() => {
                if (isInstallable) void install();
                else onNavigatePath?.(getAppsHref());
              }}
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-4 text-xs font-semibold text-[var(--text-primary)] whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isHi ? 'PWA इंस्टॉल' : 'Install PWA'}</span>
            </button>
          )}
        </div>
      </section>

      {/* 8. BLOGS */}
      <section className="space-y-3">
        <div className="flex items-baseline justify-between border-b border-[var(--border-subtle)] pb-2">
          <h2 className="flex items-center gap-2 text-lg font-bold text-[var(--text-primary)]">
            <BookOpen className="h-4.5 w-4.5 text-[var(--accent-primary)]" aria-hidden="true" />
            <span>{isHi ? 'ब्लॉग व नियम गाइड' : 'Blogs & Rule Guides'}</span>
          </h2>
          <a
            href={getSubdomainHref('blogs')}
            onClick={handleLinkNav(getSubdomainHref('blogs'), () => onSelectSubdomain('blogs'))}
            className="text-xs font-bold text-[var(--accent-primary)]"
          >
            {isHi ? 'सभी →' : 'All →'}
          </a>
        </div>
        <div className="space-y-3">
          {top6Blogs.map((post) => {
            const href = getBlogHref(post.slug);
            return (
              <a
                key={post.slug}
                href={href}
                onClick={handleLinkNav(href)}
                className="block rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--tile-shadow)]"
              >
                <p className="text-[11px] font-medium text-[var(--text-muted)] tabular-nums">
                  {post.readMinutes} {isHi ? 'मिनट' : 'min'} · {post.updatedISO}
                </p>
                <h3 className="mt-1 text-[14.5px] font-bold leading-snug text-[var(--text-primary)]">
                  {isHi ? post.titleHi : post.titleEn}
                </h3>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-[var(--text-secondary)]">
                  {isHi ? post.metaDescriptionHi : post.metaDescriptionEn}
                </p>
              </a>
            );
          })}
        </div>
      </section>

      {/* 9. COMPACT BUTTERCUP CONTRIBUTOR BANNER */}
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
          <p className="mt-0.5 text-[11px] font-medium text-[#27200a] dark:text-amber-100/80">
            {isHi ? '100% Lifetime Earning · अप्लाई करें' : '100% Lifetime Earning · Apply Now'}
          </p>
        </div>
        <ChevronRight className="h-5 w-5 shrink-0 text-[#111827] dark:text-amber-200" aria-hidden="true" />
      </a>

      {/* 10. PROGRAMMATIC SEO DIRECTORY */}
      <ProgrammaticSeoLinks lang={lang} onNavigatePath={onNavigatePath} />
    </div>
  );
}
