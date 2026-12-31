import { useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Calculator,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Compass,
  Download,
  ExternalLink,
  FileText,
  Globe,
  HelpCircle,
  Home,
  IdCard,
  Languages,
  Lightbulb,
  Moon,
  Play,
  Scale,
  Share2,
  ShieldCheck,
  Sparkles,
  Star,
  Sun,
  Wrench,
  X,
} from 'lucide-react';
import { BLOG_POSTS, getBlogPostsForToolPath } from '../../data/blogPosts';
import { CIRCULAR_INDEX, GUIDE_INDEX } from '../../data/contentIndex';
import { buildDirectAnswerText, getPageRichContent } from '../../data/pageSeoContent';
import {
  getPortalGuideBySlug,
  getPortalPageHref,
  type PortalPageSlug,
} from '../../data/portalPages';
import {
  getGscIntentFaqsForRoute,
  getSemanticInterlinksForRoute,
} from '../../data/seoKeywordGraph';
import { getSsrReferenceTableForRoute } from '../../data/ssrReferenceTables';
import { getInternalLinkContextForRoute } from '../../data/topicalMap';
import type { Language, ThemeMode } from '../../types/portal';
import {
  getAppsHref,
  getBlogHref,
  getCircularHref,
  getGuideHref,
  getLocalizedPath,
  getPortalsHref,
  getRoutePath,
  getSubdomainHref,
  getWorkspaceHref,
  isPlainLeftClick,
  type AppRoute,
} from '../../utils/routes';
import {
  BRAND_LOGO_PATH,
  DEFAULT_SITE_ORIGIN,
  SOCIAL_PROFILES,
  TELEGRAM_GROUP_URL,
  type SocialProfileItem,
} from '../../utils/siteConstants';
import { getInfographicPath } from '../../utils/toolInfographics';
import { OfficialPortalLogo } from '../OfficialPortalLogo';
import { SocialBrandIcon, SocialFollowPanel } from '../SocialFollowPanel';
import { SocialShareBar, Telegram3DIcon } from '../SocialShareBar';

type ToolTabId = 'home' | 'rules' | 'generate' | 'more-tools' | 'help';

const RATING_STORAGE_KEY = 'shalasahayak_tool_ratings_v1';
const SUGGESTION_STORAGE_KEY = 'shalasahayak_tool_suggestions_v1';

interface StandaloneToolLayoutProps {
  route: AppRoute;
  lang: Language;
  theme?: ThemeMode;
  onToggleLang?: () => void;
  onToggleTheme?: () => void;
  onNavigatePath: (href: string) => void;
  children: ReactNode;
}

const SOCIAL_ICON_TINT: Record<SocialProfileItem['id'], string> = {
  youtube: 'bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-400',
  x: 'bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-100',
  facebook: 'bg-blue-50 text-[#1877f2] dark:bg-blue-950/60 dark:text-blue-400',
  substack: 'bg-orange-50 text-[#ff6719] dark:bg-orange-950/60 dark:text-orange-400',
  reddit: 'bg-orange-50 text-[#ff4500] dark:bg-orange-950/60 dark:text-orange-400',
  instagram: 'bg-pink-50 text-[#e1306c] dark:bg-pink-950/60 dark:text-pink-400',
  medium: 'bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-100',
  telegram: 'bg-sky-50 text-[#0088cc] dark:bg-sky-950/60 dark:text-sky-400',
};

function readHashTab(): ToolTabId {
  if (typeof window === 'undefined') return 'home';
  const h = window.location.hash.replace(/^#/, '').toLowerCase();
  if (h === 'rules' || h === 'generate' || h === 'more-tools' || h === 'help' || h === 'home') {
    return h;
  }
  return 'home';
}

function readSavedRating(key: string): number {
  try {
    const raw = localStorage.getItem(RATING_STORAGE_KEY);
    if (!raw) return 0;
    const map = JSON.parse(raw) as Record<string, number>;
    return Number(map[key] || 0);
  } catch {
    return 0;
  }
}

function saveToolRating(key: string, stars: number): void {
  try {
    const raw = localStorage.getItem(RATING_STORAGE_KEY);
    const map = raw ? (JSON.parse(raw) as Record<string, number>) : {};
    map[key] = stars;
    localStorage.setItem(RATING_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage errors
  }
}

function saveToolSuggestion(toolKey: string, toolName: string, message: string): void {
  try {
    const raw = localStorage.getItem(SUGGESTION_STORAGE_KEY);
    const list = raw
      ? (JSON.parse(raw) as Array<{ toolKey: string; toolName: string; message: string; at: string }>)
      : [];
    list.unshift({ toolKey, toolName, message, at: new Date().toISOString() });
    localStorage.setItem(SUGGESTION_STORAGE_KEY, JSON.stringify(list.slice(0, 50)));
  } catch {
    // Ignore storage errors
  }
}

/**
 * Picks 5 contextually relevant Rajasthan Education / Employee portals for any tool or calculator.
 */
function pickContextualPortalSlugs(routePath: string): PortalPageSlug[] {
  const p = routePath.toLowerCase();
  if (/(macp|acp|salary|fixation|da-|arrear|8th-pay|increment|hra|pl-|gpf|si-|rghs|ga-55|form-10e|pension|gratuity|pay-matrix|ddo|budget|bill|first-bill|divyang|surrender|tax)/.test(p)) {
    return [
      'ifms-3-login',
      'paymanager-login',
      'shaladarpan-staff-login',
      'rajasthan-sso-login',
      'rghs-login',
    ];
  }
  if (/(mdm|poshan|cook|bal-gopal|ration)/.test(p)) {
    return [
      'pm-poshan-mdm-portal',
      'shaladarpan-school-login',
      'udise-plus-login',
      'shaladarpan-beneficiary-portal-login',
      'gyan-sankalp-portal',
    ];
  }
  if (/(exam|seating|marksheet|cce|grade|percentage|duty-roster|rbse)/.test(p)) {
    return [
      'rbse-board-login',
      'shaladarpan-school-login',
      'shaladarpan-student-portal-login',
      'udise-plus-login',
      'diksha-rajasthan-portal',
    ];
  }
  if (/(lado|scholarship|udise|pen-|apaar|rte-|beneficiary|transport)/.test(p)) {
    return [
      'shaladarpan-beneficiary-portal-login',
      'udise-plus-login',
      'shaladarpan-school-login',
      'rajpsp-private-school-login',
      'rajasthan-school-search',
    ];
  }
  if (/(shivira|holiday|working-days|activit|leave|ccl|medical|ipr|rajkaj|timetable)/.test(p)) {
    return [
      'shaladarpan-staff-login',
      'shaladarpan-school-login',
      'rajkaj-login',
      'rajasthan-sso-login',
      'diksha-rajasthan-portal',
    ];
  }
  return [
    'shaladarpan-school-login',
    'shaladarpan-staff-login',
    'rajasthan-sso-login',
    'ifms-3-login',
    'udise-plus-login',
  ];
}

/**
 * Premium Independent Tool / Calculator / Format Maker Layout
 * - Preserves original ShalaSahayak.in UI/UX (porcelain canvas, royal-indigo accents, buttercup highlights)
 * - Balanced side margins (max-w-[1440px]) with clean breathing room on left & right
 * - Right Sidebar on desktop (stacked below on mobile) with:
 *     1) Social Media Follow (8 official channels + Telegram CTA)
 *     2) Official Portals (5 contextual Rajasthan portals with real logos)
 *     3) Related & Latest Blogs (5 full-title articles)
 * - Dedicated 5-tab navigation rail: Home (with logo-branded Infographic) | Rules | Generate | More Tools | Help
 * - Syncs ImageObject & WebApplication JSON-LD for Google Image Search & AI Search
 */
export function StandaloneToolLayout({
  route,
  lang,
  theme = 'light',
  onToggleLang,
  onToggleTheme,
  onNavigatePath,
  children,
}: StandaloneToolLayoutProps) {
  const isHi = lang === 'hi';
  const basePath = getRoutePath(route);
  const localizedPath = getLocalizedPath(basePath, lang);
  const fullUrl = `${DEFAULT_SITE_ORIGIN}${localizedPath}`;
  const infographicPath = getInfographicPath(basePath);
  const fullInfographicUrl = `${DEFAULT_SITE_ORIGIN}${infographicPath}`;

  const toHref = (target: string) => getLocalizedPath(target, lang);

  const [activeTab, setActiveTab] = useState<ToolTabId>(readHashTab);
  const [shareOpen, setShareOpen] = useState(false);
  const [rateOpen, setRateOpen] = useState(false);
  const [suggestOpen, setSuggestOpen] = useState(false);
  const [rating, setRating] = useState<number>(() => readSavedRating(basePath));
  const [hoverStar, setHoverStar] = useState(0);
  const [suggestionText, setSuggestionText] = useState('');
  const [suggestionSent, setSuggestionSent] = useState(false);

  useEffect(() => {
    setActiveTab(readHashTab());
    setRating(readSavedRating(basePath));
    setShareOpen(false);
    setRateOpen(false);
    setSuggestOpen(false);
    setSuggestionSent(false);
    setSuggestionText('');
  }, [basePath]);

  useEffect(() => {
    const onHash = () => setActiveTab(readHashTab());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const content = useMemo(() => getPageRichContent(route), [route]);
  const directAnswer = useMemo(() => buildDirectAnswerText(content, lang), [content, lang]);
  const ssrRefTable = useMemo(() => getSsrReferenceTableForRoute(route), [route]);
  const mergedFaqs = useMemo(() => {
    const gscFaqs = getGscIntentFaqsForRoute(route);
    const seen = new Set(content.faqs.map((f) => f.question.en.toLowerCase()));
    const extras = gscFaqs.filter((f) => !seen.has(f.question.en.toLowerCase()));
    return [...content.faqs, ...extras];
  }, [content.faqs, route]);

  const toolTitle = content.blogHeadline[lang];
  const toolTitleEn = content.blogHeadline.en;
  const toolTitleHi = content.blogHeadline.hi;

  const isCalcRoute =
    route.kind === 'calculator' ||
    /(calc|arrear|fixation|tax|pension|macp|eighth-cpc|working-days|rte-admission)/.test(basePath.toLowerCase());
  const categoryLabel = isCalcRoute
    ? isHi
      ? 'ऑनलाइन कैलकुलेटर'
      : 'Online Calculator'
    : isHi
      ? 'स्वतंत्र टूल व फॉर्मेट मेकर'
      : 'Tool & Format Maker';

  // Sync ImageObject + WebApplication JSON-LD
  useEffect(() => {
    const imgSchema = {
      '@context': 'https://schema.org',
      '@type': 'ImageObject',
      '@id': `${fullUrl}#infographic`,
      name: `${toolTitleEn} — Visual Infographic`,
      alternateName: toolTitleHi,
      contentUrl: fullInfographicUrl,
      url: fullInfographicUrl,
      representativeOfPage: true,
      encodingFormat: 'image/svg+xml',
      width: 1200,
      height: 630,
      caption: `${toolTitleEn} infographic with ShalaSahayak.in branding showing 3-step Rajasthan Education Department workflow.`,
      creditText: 'ShalaSahayak.in',
      creator: {
        '@type': 'Organization',
        name: 'ShalaSahayak',
        url: DEFAULT_SITE_ORIGIN,
      },
    };

    const linkCtx = getInternalLinkContextForRoute(route, 4);
    const appSchema = {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      '@id': `${fullUrl}#webapp`,
      name: toolTitleEn,
      alternateName: toolTitleHi,
      url: fullUrl,
      applicationCategory: isCalcRoute ? 'FinanceApplication' : 'EducationalApplication',
      operatingSystem: 'All',
      browserRequirements: 'Requires JavaScript',
      inLanguage: ['en-IN', 'hi-IN'],
      description: buildDirectAnswerText(content, 'en'),
      image: fullInfographicUrl,
      keywords: (linkCtx?.pillar.primaryKeywords || [toolTitleEn, 'Rajasthan Teacher Tool', 'ShalaSahayak']).join(', '),
      featureList: content.steps.map((s) => s.heading.en).slice(0, 6),
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'INR',
      },
      publisher: {
        '@type': 'Organization',
        name: 'ShalaSahayak',
        url: DEFAULT_SITE_ORIGIN,
      },
    };

    const setJsonLd = (id: string, data: object) => {
      let el = document.getElementById(id) as HTMLScriptElement | null;
      if (!el) {
        el = document.createElement('script');
        el.type = 'application/ld+json';
        el.id = id;
        document.head.appendChild(el);
      }
      el.textContent = JSON.stringify(data);
    };

    setJsonLd('ld-tool-infographic', imgSchema);
    setJsonLd('ld-tool-webapp', appSchema);

    return () => {
      document.getElementById('ld-tool-infographic')?.remove();
      document.getElementById('ld-tool-webapp')?.remove();
    };
  }, [content, fullInfographicUrl, fullUrl, isCalcRoute, route, toolTitleEn, toolTitleHi]);

  const handleSelectTab = (tab: ToolTabId) => {
    setActiveTab(tab);
    try {
      window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}#${tab}`);
    } catch {
      // Ignore history restriction
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNav = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (isPlainLeftClick(e)) {
      e.preventDefault();
      onNavigatePath(href);
    }
  };

  const handleRate = (stars: number) => {
    setRating(stars);
    saveToolRating(basePath, stars);
  };

  const handleSubmitSuggestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!suggestionText.trim()) return;
    saveToolSuggestion(basePath, toolTitleEn, suggestionText.trim());
    setSuggestionSent(true);
    setSuggestionText('');
  };

  // 5 Contextual Official Portals (Right Sidebar + More Tools Tab)
  const portals = useMemo(() => {
    return pickContextualPortalSlugs(basePath)
      .map((s) => getPortalGuideBySlug(s))
      .filter((pg): pg is NonNullable<typeof pg> => Boolean(pg))
      .slice(0, 5);
  }, [basePath]);

  // 5 Contextual + Latest Blogs (Right Sidebar)
  const sidebarBlogs = useMemo(() => {
    const matched = getBlogPostsForToolPath(basePath, 5);
    const seen = new Set(matched.map((p) => p.slug));
    const sortedFallback = [...BLOG_POSTS].sort((a, b) => b.updatedISO.localeCompare(a.updatedISO));
    const combined = [...matched];
    for (const post of sortedFallback) {
      if (combined.length >= 5) break;
      if (!seen.has(post.slug)) {
        seen.add(post.slug);
        combined.push(post);
      }
    }
    return combined.slice(0, 5);
  }, [basePath]);

  const relatedTools = useMemo(() => {
    const interlinks = getSemanticInterlinksForRoute(route, 8);
    const context = getInternalLinkContextForRoute(route, 8);
    const out: Array<{ href: string; label: string }> = [];
    const seen = new Set<string>([basePath]);
    for (const item of interlinks) {
      if (seen.has(item.href)) continue;
      seen.add(item.href);
      out.push({ href: item.href, label: item.anchor[lang] });
      if (out.length >= 9) break;
    }
    if (out.length < 9 && context) {
      for (const sib of context.siblings) {
        if (seen.has(sib.href)) continue;
        seen.add(sib.href);
        out.push({ href: sib.href, label: sib.title[lang] });
        if (out.length >= 9) break;
      }
    }
    return out;
  }, [basePath, lang, route]);

  const relatedGuides = useMemo(() => {
    const blogs = sidebarBlogs.slice(0, 4).map((post) => ({
      href: getBlogHref(post.slug),
      title: isHi ? post.titleHi : post.titleEn,
      tag: isHi ? 'ब्लॉग गाइड' : 'Blog Guide',
      isCircular: false,
    }));
    const pLow = basePath.toLowerCase();
    const matchedGuide = GUIDE_INDEX.find((g) =>
      g.keywords.some((kw) => pLow.includes(kw.toLowerCase().split(' ')[0]))
    );
    const matchedCircular = CIRCULAR_INDEX.find((c) =>
      c.keywords.some((kw) => pLow.includes(kw.toLowerCase().split(' ')[0]))
    );
    const extras: typeof blogs = [];
    if (matchedGuide) {
      extras.push({
        href: getGuideHref(matchedGuide.slug),
        title: matchedGuide.title[lang],
        tag: isHi ? 'गाइड' : 'Guide',
        isCircular: false,
      });
    }
    if (matchedCircular) {
      extras.push({
        href: getCircularHref(matchedCircular.id),
        title: matchedCircular.title[lang],
        tag: isHi ? 'परिपत्र' : 'Circular',
        isCircular: true,
      });
    }
    const seen = new Set<string>();
    return [...blogs, ...extras].filter((item) => {
      if (seen.has(item.href)) return false;
      seen.add(item.href);
      return true;
    }).slice(0, 6);
  }, [basePath, isHi, lang, sidebarBlogs]);

  const tabs: Array<{ id: ToolTabId; label: string; icon: typeof Home; accent?: boolean }> = [
    { id: 'home', label: isHi ? 'होम' : 'Home', icon: Home },
    { id: 'rules', label: isHi ? 'नियम' : 'Rules', icon: Scale },
    { id: 'generate', label: isHi ? 'जनरेट करें' : 'Generate', icon: Play, accent: true },
    { id: 'more-tools', label: isHi ? 'अन्य टूल्स' : 'More Tools', icon: Compass },
    { id: 'help', label: isHi ? 'सहायता' : 'Help', icon: HelpCircle },
  ];

  const footerHubLinks = [
    { href: '/', label: isHi ? 'मुख्य होम' : 'Main Home', icon: Home, external: false },
    { href: getWorkspaceHref('formats-hub'), label: isHi ? 'सभी टूल्स' : 'Tools', icon: Wrench, external: false },
    { href: getWorkspaceHref('calculators-hub'), label: isHi ? 'कैलकुलेटर' : 'Calculators', icon: Calculator, external: false },
    { href: getSubdomainHref('shivira'), label: isHi ? 'शिविरा' : 'Shivira', icon: Calendar, external: false },
    { href: getPortalsHref(), label: isHi ? 'पोर्टल' : 'Portals', icon: Globe, external: false },
    { href: getSubdomainHref('blogs'), label: isHi ? 'ब्लॉग्स' : 'Blogs', icon: BookOpen, external: false },
    { href: getAppsHref(), label: isHi ? 'मोबाइल ऐप' : 'Apps', icon: Sparkles, external: false },
    { href: '/contributor', label: isHi ? 'योगदानकर्ता' : 'Contributor', icon: IdCard, external: true },
  ];

  return (
    <div className="honeycomb-canvas flex min-h-screen w-full flex-col text-[var(--text-primary)]">
      {/* =================================================================
          1. CLEAN FROSTED TOP BAR (Matches Original ShalaSahayak.in UI/UX)
         ================================================================= */}
      <header className="sticky top-0 z-40 w-full border-b border-[var(--border-subtle)] bg-white/95 backdrop-blur-md dark:bg-[#0c111d]/92">
        <div className="mx-auto flex h-15 w-full max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <a
            href={toHref('/')}
            onClick={(e) => handleNav(e, toHref('/'))}
            className="group inline-flex min-w-0 items-center gap-2.5"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white p-0.5 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
              <img
                src={BRAND_LOGO_PATH}
                alt="ShalaSahayak.in"
                width={36}
                height={36}
                className="h-full w-full object-contain"
              />
            </span>
            <div className="min-w-0 leading-tight">
              <span className="block truncate text-sm font-extrabold tracking-tight text-[var(--text-primary)] group-hover:text-[var(--accent-primary)] sm:text-[15px]">
                ShalaSahayak.in
              </span>
              <span className="hidden text-[11px] font-medium text-[var(--text-muted)] sm:block">
                ← {isHi ? 'मुख्य वेबसाइट पर वापस जाएँ' : 'Back to Main Website'}
              </span>
            </div>
          </a>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => {
                setShareOpen((v) => !v);
                setRateOpen(false);
                setSuggestOpen(false);
              }}
              className={`inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-colors ${
                shareOpen
                  ? 'bg-[#111827] text-white dark:bg-[#fde785] dark:text-[#111827]'
                  : 'bg-[#f3f4f8] text-[#111827] hover:bg-[#e5e9f2] dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700'
              }`}
            >
              <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{isHi ? 'शेयर' : 'Share'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setRateOpen((v) => !v);
                setShareOpen(false);
                setSuggestOpen(false);
              }}
              className={`inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-colors ${
                rateOpen || rating > 0
                  ? 'bg-[#fde785] text-[#111827]'
                  : 'bg-[#f3f4f8] text-[#111827] hover:bg-[#e5e9f2] dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700'
              }`}
            >
              <Star className={`h-3.5 w-3.5 ${rating > 0 ? 'fill-[#111827]' : ''}`} aria-hidden="true" />
              <span>{rating > 0 ? `${rating}/5` : isHi ? 'रेट करें' : 'Rate'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setSuggestOpen((v) => !v);
                setShareOpen(false);
                setRateOpen(false);
              }}
              className={`inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-colors ${
                suggestOpen
                  ? 'bg-[#111827] text-white dark:bg-[#fde785] dark:text-[#111827]'
                  : 'bg-[#f3f4f8] text-[#111827] hover:bg-[#e5e9f2] dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700'
              }`}
            >
              <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden md:inline">{isHi ? 'सुझाव दें' : 'Suggest'}</span>
            </button>

            {onToggleLang && (
              <button
                type="button"
                onClick={onToggleLang}
                aria-label={isHi ? 'Switch to English' : 'हिंदी में बदलें'}
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#f3f4f8] px-3 text-xs font-semibold text-[#111827] transition-colors hover:bg-[#e5e9f2] dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
              >
                <Languages className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
                <span>{isHi ? 'EN' : 'हिं'}</span>
              </button>
            )}

            {onToggleTheme && (
              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f3f4f8] text-[#111827] transition-colors hover:bg-[#e5e9f2] dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
              >
                {theme === 'dark' ? <Sun className="h-4 w-4 text-amber-300" /> : <Moon className="h-4 w-4" />}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* =================================================================
          2. BALANCED FULL-SITE CONTAINER (Leaves Breathing Room Both Sides)
         ================================================================= */}
      <div className="mx-auto w-full max-w-[1440px] flex-1 px-4 pt-5 pb-10 sm:px-6 lg:px-8">
        {/* Inline Action Drawers (Share / Rate / Suggest) */}
        {shareOpen && (
          <div className="mb-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 shadow-[var(--tile-shadow)]">
            <SocialShareBar title={toolTitle} url={fullUrl} lang={lang} compact />
          </div>
        )}

        {rateOpen && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300/60 bg-[#fff8dc] px-4 py-3 dark:border-amber-500/30 dark:bg-amber-950/35">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs font-bold text-[#111827] dark:text-[#fde785]">
                {isHi ? 'इस टूल को रेटिंग दें:' : 'Rate this tool:'}
              </span>
              <div className="flex items-center gap-1" role="radiogroup" aria-label={isHi ? 'रेटिंग' : 'Rating'}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onMouseEnter={() => setHoverStar(star)}
                    onMouseLeave={() => setHoverStar(0)}
                    onClick={() => handleRate(star)}
                    aria-label={`${star} star`}
                    className="p-1 transition-transform hover:scale-110"
                  >
                    <Star
                      className={`h-5 w-5 ${
                        (hoverStar || rating) >= star
                          ? 'fill-amber-500 text-amber-500'
                          : 'text-slate-400 dark:text-slate-600'
                      }`}
                    />
                  </button>
                ))}
              </div>
              {rating > 0 && (
                <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                  {isHi ? `धन्यवाद! आपने ${rating}/5 रेटिंग दी।` : `Thanks! Saved your ${rating}/5 rating.`}
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => setRateOpen(false)}
              aria-label="Close"
              className="text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {suggestOpen && (
          <form
            onSubmit={handleSubmitSuggestion}
            className="mb-4 space-y-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--tile-shadow)]"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold text-[var(--text-primary)]">
                {isHi
                  ? `"${toolTitle}" के लिए सुधार या नया सुझाव भेजें`
                  : `Share a suggestion or improvement for "${toolTitleEn}"`}
              </p>
              <button
                type="button"
                onClick={() => setSuggestOpen(false)}
                aria-label="Close"
                className="text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {suggestionSent ? (
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-emerald-700 dark:text-emerald-300">
                <span>
                  {isHi
                    ? 'धन्यवाद! आपका सुझाव सुरक्षित किया गया है। पूर्ण फ़ॉर्म के लिए सुझाव पेज या Telegram पर भेजें।'
                    : 'Thank you! Saved locally. Visit our Suggestions page or Telegram to share directly.'}
                </span>
                <a
                  href={toHref(getWorkspaceHref('suggestions-hub'))}
                  onClick={(e) => handleNav(e, toHref(getWorkspaceHref('suggestions-hub')))}
                  className="rounded-lg bg-[#111827] px-3 py-1.5 font-bold text-white dark:bg-[#fde785] dark:text-[#111827]"
                >
                  {isHi ? 'सुझाव पेज →' : 'Suggestions Page →'}
                </a>
              </div>
            ) : (
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  value={suggestionText}
                  onChange={(e) => setSuggestionText(e.target.value)}
                  placeholder={
                    isHi
                      ? 'कोई नया फ़ील्ड, नियम अपडेट या सुधार लिखें...'
                      : 'Describe a feature, rule update, or correction...'
                  }
                  className="h-10 flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
                />
                <button
                  type="submit"
                  className="h-10 shrink-0 rounded-xl bg-[#111827] px-4 text-xs font-bold text-white hover:bg-[#1e293b] dark:bg-[#fde785] dark:text-[#111827]"
                >
                  {isHi ? 'सुझाव भेजें' : 'Submit Suggestion'}
                </button>
                <a
                  href={toHref(getWorkspaceHref('suggestions-hub'))}
                  onClick={(e) => handleNav(e, toHref(getWorkspaceHref('suggestions-hub')))}
                  className="inline-flex h-10 shrink-0 items-center justify-center rounded-xl border border-[var(--border-subtle)] px-3 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                >
                  {isHi ? 'पूर्ण फ़ॉर्म' : 'Full Form'}
                </a>
              </div>
            )}
          </form>
        )}

        {/* Breadcrumb Micro Strip */}
        <nav
          aria-label="Breadcrumb"
          className="mb-3 flex flex-wrap items-center gap-1.5 text-xs text-[var(--text-muted)]"
        >
          <a
            href={toHref('/')}
            onClick={(e) => handleNav(e, toHref('/'))}
            className="font-medium hover:text-[var(--accent-primary)]"
          >
            {isHi ? 'होम' : 'Home'}
          </a>
          <span aria-hidden="true">/</span>
          <a
            href={toHref(isCalcRoute ? getWorkspaceHref('calculators-hub') : getWorkspaceHref('formats-hub'))}
            onClick={(e) =>
              handleNav(e, toHref(isCalcRoute ? getWorkspaceHref('calculators-hub') : getWorkspaceHref('formats-hub')))
            }
            className="font-medium hover:text-[var(--accent-primary)]"
          >
            {isCalcRoute ? (isHi ? 'कैलकुलेटर' : 'Calculators') : isHi ? 'टूल्स व प्रपत्र' : 'Tools & Formats'}
          </a>
          <span aria-hidden="true">/</span>
          <span className="truncate font-semibold text-[var(--text-primary)]">{toolTitle}</span>
        </nav>

        {/* =================================================================
            3. SERENE AESTHETIC HERO CARD (Original ShalaSahayak Palette)
           ================================================================= */}
        <section className="relative mb-6 overflow-hidden rounded-3xl border border-slate-200/70 bg-gradient-to-br from-[#111827] via-[#1e293b] to-[#273452] text-white shadow-[var(--tile-shadow-hover)] dark:border-slate-700/70">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[#3b5bdb]/25 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 left-12 h-56 w-56 rounded-full bg-[#fde68a]/12 blur-3xl"
          />

          <div className="relative px-5 py-6 sm:px-7 sm:py-7 lg:px-8">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex min-w-0 items-start gap-4">
                <span className="hidden h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white p-1 shadow-lg ring-2 ring-[#fde785]/45 sm:flex">
                  <img
                    src={BRAND_LOGO_PATH}
                    alt="ShalaSahayak.in"
                    width={56}
                    height={56}
                    className="h-full w-full object-contain"
                  />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#fde785]">
                    {categoryLabel}
                    <span aria-hidden="true"> · </span>
                    <span className="tabular-nums">{content.updatedISO}</span>
                  </p>
                  <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                    {toolTitle}
                  </h1>
                  <p className="mt-2 max-w-3xl text-xs leading-relaxed text-indigo-100/90 sm:text-sm">
                    {directAnswer}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleSelectTab('generate')}
                className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#fde785] px-6 text-sm font-extrabold text-[#111827] shadow-md transition-transform hover:-translate-y-0.5 hover:brightness-95"
              >
                <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                <span>{isHi ? 'अभी जनरेट / उपयोग करें' : 'Open Generator'}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Dedicated 5-Tab Section Rail */}
          <nav
            aria-label={isHi ? 'टूल अनुभाग' : 'Tool sections'}
            className="relative border-t border-white/10 bg-slate-950/30"
          >
            <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto px-4 py-2.5 sm:px-7 lg:px-8">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleSelectTab(tab.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold whitespace-nowrap transition-all sm:text-[13px] ${
                      isActive
                        ? 'bg-white text-[#111827] shadow-sm'
                        : tab.accent
                          ? 'bg-[#fde785]/18 text-[#fde785] ring-1 ring-[#fde785]/40 hover:bg-[#fde785]/28'
                          : 'text-slate-200 hover:bg-white/12 hover:text-white'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </nav>
        </section>

        {/* =================================================================
            4. TWO-COLUMN LAYOUT: MAIN CONTENT + RIGHT SIDEBAR
               Right Sidebar shows: Social Follow | Portals (5) | Blogs (5)
           ================================================================= */}
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_344px] lg:gap-7">
          {/* LEFT / MAIN COLUMN */}
          <main id="main-content" className="min-w-0">
            {/* TAB 1: HOME (Branded Infographic + Action Banner + Complete Info) */}
            {activeTab === 'home' && (
              <div className="space-y-6">
                <figure className="overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 shadow-[var(--tile-shadow)] sm:p-4">
                  <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[#f4f7fd] dark:bg-slate-900">
                    <img
                      src={infographicPath}
                      alt={`${toolTitleEn} (${toolTitleHi}) — Visual Infographic Guide | ShalaSahayak.in`}
                      width={1200}
                      height={630}
                      loading="eager"
                      decoding="async"
                      itemProp="image"
                      className="h-auto w-full object-contain"
                    />
                  </div>
                  <figcaption className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-[var(--text-secondary)]">
                    <div className="flex min-w-0 items-center gap-2">
                      <img
                        src={BRAND_LOGO_PATH}
                        alt=""
                        width={20}
                        height={20}
                        className="h-5 w-5 shrink-0 rounded-md object-contain ring-1 ring-slate-200 dark:ring-slate-700"
                      />
                      <span className="truncate">
                        <strong className="text-[var(--text-primary)]">{toolTitle}:</strong>{' '}
                        {isHi
                          ? 'विज़ुअल इन्फोग्राफिक — चरणबद्ध कार्यप्रणाली व प्रिंट प्रीव्यू'
                          : 'Official visual workflow infographic & print preview'}
                      </span>
                    </div>
                    <a
                      href={infographicPath}
                      download
                      className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[var(--accent-primary-soft)] px-2.5 py-1 font-bold text-[var(--accent-primary)] transition-colors hover:brightness-95"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{isHi ? 'डाउनलोड SVG' : 'Download SVG'}</span>
                    </a>
                  </figcaption>
                </figure>

                {/* Primary Buttercup Action Banner */}
                <div className="buttercup-highlight-card flex flex-col justify-between gap-4 rounded-3xl p-5 sm:flex-row sm:items-center sm:p-6">
                  <div>
                    <p className="flex items-center gap-1.5 text-xs font-bold text-[#111827] dark:text-[#fde785]">
                      <Sparkles className="h-4 w-4" aria-hidden="true" />
                      <span>{isHi ? '100% निःशुल्क · ब्राउज़र में ऑटो-सेव' : '100% Free · Auto-Saved Locally in Browser'}</span>
                    </p>
                    <h2 className="mt-1 text-lg font-extrabold text-[#111827] sm:text-xl dark:text-amber-100">
                      {isHi
                        ? `${toolTitle} शुरू करने के लिए तैयार हैं?`
                        : `Ready to use ${toolTitleEn}?`}
                    </h2>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleSelectTab('generate')}
                      className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#111827] px-5 text-sm font-bold text-white hover:bg-[#1e293b] dark:bg-[#fde785] dark:text-[#111827]"
                    >
                      <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                      <span>{isHi ? 'जनरेटर खोलें' : 'Start Generating'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSelectTab('rules')}
                      className="inline-flex h-11 items-center gap-2 rounded-xl border border-[#111827]/20 bg-white/85 px-4 text-sm font-bold text-[#111827] hover:bg-white dark:border-amber-300/30 dark:bg-slate-900/70 dark:text-amber-100"
                    >
                      <Scale className="h-4 w-4" aria-hidden="true" />
                      <span>{isHi ? 'नियम पढ़ें' : 'Read Rules'}</span>
                    </button>
                  </div>
                </div>

                {/* Complete Information Grid */}
                <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                  <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)] sm:p-6 md:col-span-2">
                    <h2 className="text-lg font-bold text-[var(--text-primary)]">
                      {isHi ? 'इस टूल की संपूर्ण जानकारी' : 'About This Tool'}
                    </h2>
                    <div className="ss-blog-prose mt-3 space-y-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                      {content.overviewParagraphs[lang].map((para, idx) => (
                        <p key={idx}>{para}</p>
                      ))}
                    </div>
                  </section>

                  <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)] sm:p-6">
                    <h2 className="flex items-center gap-2 text-base font-bold text-[var(--text-primary)]">
                      <ShieldCheck className="h-4.5 w-4.5 text-emerald-600 dark:text-emerald-400" />
                      <span>{isHi ? 'मुख्य विशेषताएँ' : 'Key Highlights'}</span>
                    </h2>
                    <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-[13px]">
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-primary)]" />
                        <span>{isHi ? 'हिंदी व अंग्रेज़ी द्विभाषी प्रिंट/PDF आउटपुट' : 'Crisp bilingual Hindi & English PDF export'}</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-primary)]" />
                        <span>{isHi ? 'कोई डेटा सर्वर पर नहीं जाता — पूर्ण गोपनीयता' : 'Zero server upload — 100% browser privacy'}</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-primary)]" />
                        <span>{isHi ? 'राजस्थान शिक्षा विभाग नियमों पर आधारित' : 'Aligned with Rajasthan Education Dept. rules'}</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-primary)]" />
                        <span>{isHi ? 'मोबाइल, टैबलेट व डेस्कटॉप अनुकूल डिज़ाइन' : 'Optimized for mobile, tablet & desktop'}</span>
                      </li>
                    </ul>
                  </section>
                </div>

                {/* Inline Quick Step Guide Preview */}
                {content.steps.length > 0 && (
                  <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)] sm:p-6">
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <h2 className="text-base font-bold text-[var(--text-primary)]">
                        {isHi ? 'त्वरित उपयोग विधि' : 'Quick How-To Steps'}
                      </h2>
                      <button
                        type="button"
                        onClick={() => handleSelectTab('help')}
                        className="text-xs font-bold text-[var(--accent-primary)] hover:underline"
                      >
                        {isHi ? 'सभी FAQs →' : 'Full Help & FAQs →'}
                      </button>
                    </div>
                    <ol className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      {content.steps.slice(0, 3).map((step, idx) => (
                        <li
                          key={idx}
                          className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5"
                        >
                          <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-[var(--accent-primary)] text-xs font-extrabold text-white">
                            {idx + 1}
                          </span>
                          <p className="mt-2 text-xs font-bold text-[var(--text-primary)] sm:text-[13px]">
                            {step.heading[lang]}
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                            {step.body[lang]}
                          </p>
                        </li>
                      ))}
                    </ol>
                  </section>
                )}
              </div>
            )}

            {/* TAB 2: RULES */}
            {activeTab === 'rules' && (
              <div className="space-y-6">
                <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)] sm:p-7">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="flex items-center gap-2 text-xl font-bold text-[var(--text-primary)]">
                      <Scale className="h-5 w-5 text-[var(--accent-primary)]" />
                      <span>{isHi ? `${toolTitle} — आधिकारिक नियम व दिशानिर्देश` : `${toolTitleEn} — Rules & Guidelines`}</span>
                    </h2>
                    <button
                      type="button"
                      onClick={() => handleSelectTab('generate')}
                      className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#111827] px-4 text-xs font-bold text-white dark:bg-[#fde785] dark:text-[#111827]"
                    >
                      <Play className="h-3.5 w-3.5 fill-current" />
                      <span>{isHi ? 'जनरेटर खोलें' : 'Go to Generator'}</span>
                    </button>
                  </div>

                  <ul className="mt-5 space-y-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {content.rulesAndNotes[lang].map((rule, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4"
                      >
                        <CheckCircle2 className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[var(--accent-primary)]" />
                        <span>{rule}</span>
                      </li>
                    ))}
                  </ul>
                </section>

                {ssrRefTable && (
                  <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)] sm:p-7">
                    <h3 className="mb-3 text-base font-bold text-[var(--text-primary)]">
                      {lang === 'hi' ? ssrRefTable.captionHi : ssrRefTable.captionEn}
                    </h3>
                    <div className="ss-blog-table-wrap">
                      <table className="ss-blog-table">
                        <thead>
                          <tr>
                            {ssrRefTable.headersEn.map((h, i) => (
                              <th key={i}>{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {ssrRefTable.rows.map((row, rIdx) => (
                            <tr key={rIdx}>
                              {row.map((cell, cIdx) => (
                                <td key={cIdx}>{cell}</td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    {ssrRefTable.sourceNoteEn && (
                      <p className="mt-2.5 text-xs text-[var(--text-muted)]">{ssrRefTable.sourceNoteEn}</p>
                    )}
                  </section>
                )}
              </div>
            )}

            {/* TAB 3: GENERATE (Live Interactive Tool) */}
            {activeTab === 'generate' && (
              <div className="overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2 shadow-[var(--tile-shadow)] sm:p-4">
                {children}
              </div>
            )}

            {/* TAB 4: MORE TOOLS */}
            {activeTab === 'more-tools' && (
              <div className="space-y-6">
                {relatedTools.length > 0 && (
                  <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)] sm:p-6">
                    <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-[var(--text-primary)]">
                      <Compass className="h-5 w-5 text-[var(--accent-primary)]" />
                      <span>{isHi ? 'अन्य उपयोगी टूल्स एवं कैलकुलेटर' : 'More Related Tools & Calculators'}</span>
                    </h2>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {relatedTools.map((item) => {
                        const href = toHref(item.href);
                        return (
                          <a
                            key={item.href}
                            href={href}
                            onClick={(e) => handleNav(e, href)}
                            className="group flex items-center justify-between gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 text-sm font-semibold text-[var(--text-primary)] transition-all hover:border-[var(--accent-primary)] hover:bg-[var(--bg-surface)]"
                          >
                            <span>{item.label}</span>
                            <ArrowRight className="h-4 w-4 shrink-0 text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--accent-primary)]" />
                          </a>
                        );
                      })}
                    </div>
                  </section>
                )}

                {relatedGuides.length > 0 && (
                  <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)] sm:p-6">
                    <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-[var(--text-primary)]">
                      <BookOpen className="h-5 w-5 text-[var(--accent-primary)]" />
                      <span>{isHi ? 'संबंधित ब्लॉग गाइड एवं परिपत्र' : 'Supporting Blogs & Circulars'}</span>
                    </h2>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {relatedGuides.map((g) => (
                        <a
                          key={g.href}
                          href={toHref(g.href)}
                          onClick={(e) => handleNav(e, toHref(g.href))}
                          className="flex items-start gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 transition-colors hover:border-[var(--accent-primary)]"
                        >
                          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]">
                            {g.isCircular ? <FileText className="h-4 w-4" /> : <BookOpen className="h-4 w-4" />}
                          </span>
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-[var(--accent-primary)]">{g.tag}</p>
                            <p className="mt-0.5 text-sm font-semibold text-[var(--text-primary)]">{g.title}</p>
                          </div>
                        </a>
                      ))}
                    </div>
                  </section>
                )}
              </div>
            )}

            {/* TAB 5: HELP */}
            {activeTab === 'help' && (
              <div className="space-y-6">
                <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)] sm:p-7">
                  <h2 className="mb-4 text-lg font-bold text-[var(--text-primary)]">
                    {isHi ? 'उपयोग करने की चरणबद्ध विधि' : 'How to Use — Step-by-Step Guide'}
                  </h2>
                  <ol className="ss-blog-steps">
                    {content.steps.map((step, idx) => (
                      <li key={idx} className="ss-blog-step-item">
                        <span className="ss-blog-step-num" aria-hidden="true">{idx + 1}</span>
                        <div className="min-w-0 flex-1">
                          <h3 className="text-sm font-bold text-[var(--text-primary)]">{step.heading[lang]}</h3>
                          <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">{step.body[lang]}</p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </section>

                {mergedFaqs.length > 0 && (
                  <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)] sm:p-7">
                    <h2 className="mb-2 text-lg font-bold text-[var(--text-primary)]">
                      {isHi ? 'अक्सर पूछे जाने वाले प्रश्न (FAQs)' : 'Frequently Asked Questions'}
                    </h2>
                    <div>
                      {mergedFaqs.map((faq, idx) => (
                        <details key={idx} className="ss-blog-faq-item">
                          <summary className="ss-blog-faq-summary text-sm sm:text-[15px]">
                            <span>{faq.question[lang]}</span>
                            <ChevronDown className="ss-blog-faq-chevron h-4.5 w-4.5" aria-hidden="true" />
                          </summary>
                          <div className="ss-blog-faq-answer text-sm">
                            <p>{faq.answer[lang]}</p>
                          </div>
                        </details>
                      ))}
                    </div>
                  </section>
                )}

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <a
                    href={TELEGRAM_GROUP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-3 rounded-2xl border border-sky-200 bg-sky-50 p-5 transition-colors hover:border-sky-400 dark:border-sky-800 dark:bg-sky-950/40"
                  >
                    <div className="flex items-center gap-3">
                      <Telegram3DIcon className="h-11 w-11 shrink-0" />
                      <div>
                        <p className="text-sm font-extrabold text-[var(--text-primary)]">
                          {isHi ? 'ShalaSahayak Telegram चैनल' : 'Join ShalaSahayak Telegram'}
                        </p>
                        <p className="text-xs text-sky-700 dark:text-sky-300">
                          t.me/shalasahayakin · {isHi ? 'नए आदेश व सहायता' : 'Instant orders & teacher support'}
                        </p>
                      </div>
                    </div>
                    <ArrowUpRight className="h-5 w-5 shrink-0 text-sky-600 dark:text-sky-300" />
                  </a>

                  <a
                    href={toHref(getWorkspaceHref('suggestions-hub'))}
                    onClick={(e) => handleNav(e, toHref(getWorkspaceHref('suggestions-hub')))}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-5 transition-colors hover:border-amber-400 dark:border-amber-800 dark:bg-amber-950/35"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-white">
                        <Lightbulb className="h-5 w-5" />
                      </span>
                      <div>
                        <p className="text-sm font-extrabold text-[var(--text-primary)]">
                          {isHi ? 'सुझाव व सुधार भेजें' : 'Submit Tool Suggestion'}
                        </p>
                        <p className="text-xs text-amber-800 dark:text-amber-300">
                          {isHi ? 'नए टूल या नियम अपडेट का अनुरोध करें' : 'Request a feature or Rajasthan rule update'}
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="h-5 w-5 shrink-0 text-amber-700 dark:text-amber-300" />
                  </a>
                </div>
              </div>
            )}
          </main>

          {/* =================================================================
              RIGHT SIDEBAR: Social Media Follow · Portals (5) · Blogs (5)
             ================================================================= */}
          <aside
            aria-label={isHi ? 'सोशल मीडिया, 5 प्रमुख पोर्टल और ब्लॉग्स' : 'Social Media, Official Portals & Blogs'}
            className="space-y-5 lg:sticky lg:top-20 lg:self-start"
          >
            {/* Card 1: Social Media Follow */}
            <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4.5 shadow-[var(--tile-shadow)]">
              <div className="mb-3 flex items-baseline justify-between gap-2 border-b border-[var(--border-subtle)] pb-2.5">
                <h2 className="text-sm font-extrabold tracking-tight text-[var(--text-primary)]">
                  {isHi ? 'सोशल मीडिया पर जुड़ें' : 'Follow Us'}
                </h2>
                <span className="text-[11px] font-semibold tabular-nums text-[var(--text-muted)]">
                  {SOCIAL_PROFILES.length} {isHi ? 'चैनल' : 'channels'}
                </span>
              </div>

              <a
                href={TELEGRAM_GROUP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mb-3 flex items-center justify-between gap-2.5 rounded-2xl border border-sky-200 bg-sky-50/90 px-3 py-2.5 transition-colors hover:border-sky-400 dark:border-sky-800/80 dark:bg-sky-950/45"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <Telegram3DIcon className="h-8 w-8 shrink-0" />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-extrabold text-[var(--text-primary)]">
                      {isHi ? 'Telegram चैनल जुड़ें' : 'Join Telegram Channel'}
                    </p>
                    <p className="truncate text-[11px] font-medium text-sky-700 dark:text-sky-300">
                      t.me/shalasahayakin
                    </p>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-sky-600 dark:text-sky-300" aria-hidden="true" />
              </a>

              <div className="grid grid-cols-2 gap-2">
                {SOCIAL_PROFILES.filter((s) => s.id !== 'telegram').map((s) => (
                  <a
                    key={s.id}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex min-w-0 items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-2 transition-all hover:border-[var(--accent-primary)] hover:bg-[var(--bg-surface)]"
                  >
                    <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${SOCIAL_ICON_TINT[s.id]}`}>
                      <SocialBrandIcon id={s.id} className="h-3.5 w-3.5" />
                    </span>
                    <span className="min-w-0 flex-1 truncate text-xs font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
                      {s.name === 'X (Twitter)' ? 'X' : s.name}
                    </span>
                    <ArrowUpRight className="h-3 w-3 shrink-0 text-[var(--text-muted)] opacity-70 group-hover:text-[var(--accent-primary)]" aria-hidden="true" />
                  </a>
                ))}
              </div>
            </section>

            {/* Card 2: Official Portals (5) */}
            {portals.length > 0 && (
              <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4.5 shadow-[var(--tile-shadow)]">
                <div className="mb-3 flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-2.5">
                  <h2 className="flex items-center gap-1.5 text-sm font-extrabold tracking-tight text-[var(--text-primary)]">
                    <Globe className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
                    <span>{isHi ? 'प्रमुख पोर्टल (5)' : 'Official Portals (5)'}</span>
                  </h2>
                  <a
                    href={toHref(getPortalsHref())}
                    onClick={(e) => handleNav(e, toHref(getPortalsHref()))}
                    className="text-[11px] font-bold text-[var(--accent-primary)] hover:underline"
                  >
                    {isHi ? 'सभी →' : 'All →'}
                  </a>
                </div>

                <ul className="space-y-2">
                  {portals.map((pg) => (
                    <li
                      key={pg.slug}
                      className="flex items-center justify-between gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 transition-colors hover:border-[var(--accent-primary)]/60 hover:bg-[var(--bg-surface)]"
                    >
                      <a
                        href={toHref(getPortalPageHref(pg.slug))}
                        onClick={(e) => handleNav(e, toHref(getPortalPageHref(pg.slug)))}
                        className="flex min-w-0 flex-1 items-center gap-2.5"
                      >
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white p-1 ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
                          <OfficialPortalLogo portalId={pg.iconPortalId} className="h-6 w-6" />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-[var(--text-primary)]">
                            {pg.shortLabel[lang]}
                          </p>
                          <p className="truncate text-[11px] text-[var(--text-muted)]">
                            {pg.officialHost}
                          </p>
                        </div>
                      </a>
                      <a
                        href={pg.officialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={`Open ${pg.shortLabel.en}`}
                        aria-label={`Open ${pg.shortLabel.en}`}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-[var(--accent-primary)] ring-1 ring-slate-200 transition-colors hover:bg-[var(--accent-primary-soft)] dark:bg-slate-800 dark:ring-slate-700"
                      >
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Card 3: Related & Latest Blogs */}
            {sidebarBlogs.length > 0 && (
              <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4.5 shadow-[var(--tile-shadow)]">
                <div className="mb-3 flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-2.5">
                  <h2 className="flex items-center gap-1.5 text-sm font-extrabold tracking-tight text-[var(--text-primary)]">
                    <BookOpen className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
                    <span>{isHi ? 'प्रमुख ब्लॉग गाइड' : 'Blogs & Guides'}</span>
                  </h2>
                  <a
                    href={toHref(getSubdomainHref('blogs'))}
                    onClick={(e) => handleNav(e, toHref(getSubdomainHref('blogs')))}
                    className="text-[11px] font-bold text-[var(--accent-primary)] hover:underline"
                  >
                    {isHi ? 'सभी ब्लॉग →' : 'All Blogs →'}
                  </a>
                </div>

                <ul className="space-y-2.5">
                  {sidebarBlogs.map((post) => {
                    const href = toHref(getBlogHref(post.slug));
                    return (
                      <li key={post.slug}>
                        <a
                          href={href}
                          onClick={(e) => handleNav(e, href)}
                          className="group block rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 transition-all hover:border-[var(--accent-primary)] hover:bg-[var(--bg-surface)]"
                        >
                          <p className="text-[12.5px] font-bold leading-snug text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
                            {isHi ? post.titleHi : post.titleEn}
                          </p>
                          <p className="mt-1 text-[11px] tabular-nums text-[var(--text-muted)]">
                            {post.readMinutes} {isHi ? 'मिनट पढ़ें' : 'min read'} · {post.updatedISO}
                          </p>
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </section>
            )}
          </aside>
        </div>
      </div>

      {/* =================================================================
          5. STANDALONE TOOL FOOTER (Matches Original Website Slate-Indigo Footer)
         ================================================================= */}
      <footer className="mt-auto w-full border-t border-slate-800/80 bg-gradient-to-b from-[#111827] via-[#0e1523] to-[#090e1a] text-slate-300">
        <div className="mx-auto w-full max-w-[1440px] px-4 py-7 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-5 md:flex-row md:items-center">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white p-0.5 ring-2 ring-indigo-300/35">
                <img
                  src={BRAND_LOGO_PATH}
                  alt="ShalaSahayak.in"
                  width={40}
                  height={40}
                  className="h-full w-full object-contain"
                />
              </span>
              <div>
                <p className="text-sm font-extrabold text-white">{toolTitle}</p>
                <p className="text-xs text-indigo-200/80">
                  {isHi
                    ? 'शाला सहायक का स्वतंत्र टूल · 100% ब्राउज़र-लोकल व निःशुल्क'
                    : 'Independent Tool on ShalaSahayak.in · 100% Free & Browser-Local'}
                </p>
              </div>
            </div>

            <a
              href={toHref('/')}
              onClick={(e) => handleNav(e, toHref('/'))}
              className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#fde785] px-5 text-xs font-extrabold text-[#111827] hover:brightness-95"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>{isHi ? 'ShalaSahayak.in मुख्य वेबसाइट पर जाएँ' : 'Back to ShalaSahayak.in Main Website'}</span>
            </a>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
            <span className="text-xs font-semibold text-indigo-200">
              {isHi ? 'आधिकारिक सोशल चैनल:' : 'Follow ShalaSahayak.in:'}
            </span>
            <SocialFollowPanel lang={lang} compact />
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-300">
            <nav aria-label="Main website links" className="flex flex-wrap items-center gap-x-4 gap-y-2">
              {footerHubLinks.map((hub) => {
                const Icon = hub.icon;
                const href = hub.external ? hub.href : toHref(hub.href);
                return (
                  <a
                    key={hub.href}
                    href={href}
                    onClick={(e) => {
                      if (!hub.external) handleNav(e, href);
                    }}
                    className="inline-flex items-center gap-1.5 font-semibold text-slate-300 transition-colors hover:text-[#fde785]"
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{hub.label}</span>
                  </a>
                );
              })}
            </nav>

            <p className="text-[11px] text-slate-400">
              © {new Date().getFullYear()} ShalaSahayak.in ·{' '}
              {isHi
                ? 'स्वतंत्र शैक्षणिक सहायता पोर्टल (आधिकारिक सरकारी वेबसाइट नहीं)'
                : 'Independent utility portal (not an official govt. website)'}
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
