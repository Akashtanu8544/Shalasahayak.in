import { useMemo } from 'react';
import { useUserPrefs } from '../context/UserPrefsContext';
import { BLOG_POSTS } from '../data/blogPosts';
import { PORTAL_GUIDE_PAGES } from '../data/portalPages';
import {
  ALL_UNIFIED_TOOLS,
  getCalculatorTools,
  getFormatTools,
  type UnifiedToolItem,
} from '../data/toolDirectory';
import type {
  CalculatorId,
  Language,
  SubdomainId,
  WorkspaceToolId,
} from '../types/portal';
import { formatTeacherNameForLang } from '../utils/transliterateName';
import { DesktopHomeView } from './home/DesktopHomeView';
import {
  getTop5Blogs,
  getTop5Calculators,
  getTop5Portals,
  getTop5Tools,
  getTop8Tools,
  getTopBlogs,
  getTopCalculators,
  getTopFormats,
  type HomeViewSharedProps,
} from './home/homeData';
import { MobileHomeView } from './home/MobileHomeView';

interface MainHubViewProps {
  lang: Language;
  searchQuery?: string;
  onClearSearchQuery?: () => void;
  onSelectSubdomain: (id: SubdomainId) => void;
  onOpenCalculator: (id: CalculatorId) => void;
  onOpenWorkspace: (id: WorkspaceToolId) => void;
  onOpenSuiteTool: (slug: string) => void;
  onNavigatePath?: (href: string) => void;
  onOpenBackupModal?: () => void;
}

/**
 * Completely redesigned Home Screen composed of two distinct experiences:
 * - Desktop (`hidden md:block`): Clean executive layout with NO search in header/hero,
 *   complete Most-Used Portal Strip, Buttercup Contributor Banner, and strictly Top-5 items
 *   across Tools, Calculators, Blogs & Guides, and Official Portals.
 * - Mobile (`md:hidden`): Distinct mobile-app-first experience with thumb search trigger,
 *   horizontal portal strip, 4x2 matte pastel app-icon grid, compact contributor card, and
 *   segmented Top-5 tabs.
 */
export function MainHubView({
  lang,
  onSelectSubdomain,
  onOpenCalculator,
  onOpenWorkspace,
  onOpenSuiteTool,
  onNavigatePath,
  onOpenBackupModal,
}: MainHubViewProps) {
  const {
    isPinned,
    togglePin,
    teacherName,
    setTeacherName,
    getRecentAndMostUsedKeys,
  } = useUserPrefs();

  const recentKeys = useMemo(
    () => getRecentAndMostUsedKeys(24),
    [getRecentAndMostUsedKeys]
  );

  const displayTeacherName = useMemo(
    () => (teacherName ? formatTeacherNameForLang(teacherName, lang) : ''),
    [teacherName, lang]
  );

  const top5Tools = useMemo(() => getTop5Tools(recentKeys), [recentKeys]);
  const top8Tools = useMemo(() => getTop8Tools(recentKeys), [recentKeys]);
  const top5Calculators = useMemo(() => getTop5Calculators(recentKeys), [recentKeys]);
  const top6Calculators = useMemo(() => getTopCalculators(recentKeys, 6), [recentKeys]);
  const top6Formats = useMemo(() => getTopFormats(recentKeys, 6), [recentKeys]);
  const top5Blogs = useMemo(() => getTop5Blogs(), []);
  const top6Blogs = useMemo(() => getTopBlogs(6), []);
  const top5Portals = useMemo(() => getTop5Portals(), []);

  const totalCalcsCount = useMemo(() => getCalculatorTools().length, []);
  const totalFormatsCount = useMemo(() => getFormatTools().length, []);

  const openUnifiedTool = (tool: UnifiedToolItem) => {
    if (tool.kind === 'workspace') {
      onOpenWorkspace(tool.targetId as WorkspaceToolId);
    } else if (tool.kind === 'suite') {
      onOpenSuiteTool(tool.targetId);
    } else {
      onOpenCalculator(tool.targetId as CalculatorId);
    }
  };

  const sharedProps: HomeViewSharedProps = {
    lang,
    teacherName,
    displayTeacherName,
    onSaveTeacherName: setTeacherName,
    totalToolsCount: ALL_UNIFIED_TOOLS.length,
    totalCalcsCount,
    totalFormatsCount,
    totalBlogsCount: BLOG_POSTS.length,
    totalPortalsCount: PORTAL_GUIDE_PAGES.length,
    top5Tools,
    top8Tools,
    top5Calculators,
    top6Calculators,
    top6Formats,
    top5Blogs,
    top6Blogs,
    top5Portals,
    isPinned,
    onTogglePin: togglePin,
    onOpenTool: openUnifiedTool,
    onSelectSubdomain,
    onOpenCalculator,
    onOpenWorkspace,
    onOpenSuiteTool,
    onNavigatePath,
    onOpenBackupModal,
  };

  return (
    <>
      <DesktopHomeView {...sharedProps} />
      <MobileHomeView {...sharedProps} />
    </>
  );
}
