import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronRight,
  Clock,
  CornerDownLeft,
  DatabaseBackup,
  FileText,
  Flame,
  Layers,
  Pencil,
  Pin,
  Search,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react';
import examModuleImg from '../assets/images/module_exam_seating_1798362087174.jpg';
import mdmModuleImg from '../assets/images/module_mdm_poshan_1798362086675.jpg';
import shalaModuleImg from '../assets/images/module_shaladarpan_pdf_1798362087098.jpg';
import shiviraModuleImg from '../assets/images/module_shivira_calendar_1798362086662.jpg';
import { useSchoolData } from '../context/SchoolDataContext';
import { useUserPrefs } from '../context/UserPrefsContext';
import { BLOG_POSTS } from '../data/blogPosts';
import { CIRCULAR_INDEX, GUIDE_INDEX } from '../data/contentIndex';
import { SUBDOMAINS } from '../data/subdomains';
import {
  ALL_UNIFIED_TOOLS,
  getToolByKey,
  OFFICIAL_GOVT_PORTALS,
  TRENDING_TOOLS,
  type ToolCategoryId,
  type UnifiedToolItem,
} from '../data/toolDirectory';
import { getClusterSpokesForPillar, PILLAR_TOPICS } from '../data/topicalMap';
import type {
  CalculatorId,
  Language,
  PillarSlug,
  SubdomainId,
  TileIconKey,
  TileTone,
  WorkspaceToolId,
} from '../types/portal';
import {
  getCircularHref,
  getGuideHref,
  getPillarHref,
  getPortalsHref,
  getSubdomainHref,
  getTopicalMapHref,
  getWorkspaceHref,
  isPlainLeftClick,
} from '../utils/routes';
import { OFFICIAL_FORM_CATALOG } from '../utils/officialFormPrint';
import { TELEGRAM_GROUP_URL } from '../utils/siteConstants';
import { formatTeacherNameForLang } from '../utils/transliterateName';
import { IconTile } from './IconTile';
import { OfficialPortalLogo } from './OfficialPortalLogo';
import { PinnedToolsStrip } from './PinnedToolsStrip';
import { RichTileSvg } from './RichColorIcons';
import { Telegram3DIcon } from './SocialShareBar';

const HERO_QUICK_SEARCH_CHIPS: Array<{
  query: string;
  labelEn: string;
  labelHi: string;
  icon: 'flame' | 'calendar' | 'portal' | 'mdm' | 'form';
  accentClass: string;
}> = [
  {
    query: 'Staff Window',
    labelEn: 'Staff Window Login',
    labelHi: 'स्टाफ विंडो लॉगिन',
    icon: 'portal',
    accentClass: 'text-emerald-600',
  },
  {
    query: 'Shivira',
    labelEn: 'Shivira Panchang 2026–27',
    labelHi: 'शिविरा पंचांग 2026–27',
    icon: 'calendar',
    accentClass: 'text-indigo-500',
  },
  {
    query: 'DA 63%',
    labelEn: 'DA 60–63% Order & Arrear',
    labelHi: 'DA 60–63% आदेश व एरियर',
    icon: 'flame',
    accentClass: 'text-orange-500',
  },
  {
    query: 'IFMS 3.0',
    labelEn: 'IFMS 3.0 Salary Slip',
    labelHi: 'IFMS 3.0 वेतन पर्ची',
    icon: 'form',
    accentClass: 'text-sky-600',
  },
  {
    query: 'MDM',
    labelEn: 'MDM Calculator',
    labelHi: 'MDM कैलकुलेटर',
    icon: 'mdm',
    accentClass: 'text-amber-600',
  },
  {
    query: 'RGHS',
    labelEn: 'RGHS Limit & Slab',
    labelHi: 'RGHS लिमिट व स्लैब',
    icon: 'form',
    accentClass: 'text-violet-600',
  },
];

const FORM_QUICK_PROMPTS: Array<{ query: string; labelEn: string; labelHi: string }> = [
  { query: 'MACP', labelEn: 'MACP Form', labelHi: 'MACP फॉर्म' },
  { query: 'CCL', labelEn: 'CCL Leave', labelHi: 'CCL अवकाश' },
  { query: 'GA-90', labelEn: 'GA-90 Absentee', labelHi: 'GA-90 अनुपस्थिति' },
  { query: 'GA-141', labelEn: 'GA-141', labelHi: 'GA-141' },
  { query: 'HRA', labelEn: 'HRA Form', labelHi: 'HRA घोषणा' },
  { query: 'PL Surrender', labelEn: 'PL Surrender', labelHi: 'PL सरेंडर' },
  { query: 'DA 63%', labelEn: 'DA 60–63%', labelHi: 'DA 60–63%' },
  { query: 'Timetable', labelEn: 'Timetable', labelHi: 'समय-सारणी' },
];

interface FeaturedModuleDef {
  slug: PillarSlug;
  badgeEn: string;
  badgeHi: string;
  titleEn: string;
  titleHi: string;
  subtitleEn: string;
  subtitleHi: string;
  ctaEn: string;
  ctaHi: string;
  image: string;
  imageAlt: string;
  cardClass: string;
  badgeClass: string;
  ctaClass: string;
}

const FEATURED_CORE_MODULES: FeaturedModuleDef[] = [
  {
    slug: 'rbse-board-local-exam-management',
    badgeEn: 'Pillar 01',
    badgeHi: 'पिलर 01',
    titleEn: 'Exam & Seating Plans',
    titleHi: 'परीक्षा एवं बैठक व्यवस्था',
    subtitleEn: 'RBSE & DIET 5th, 8th, Board Norms',
    subtitleHi: 'RBSE व DIET 5वीं, 8वीं व बोर्ड मानक',
    ctaEn: 'View Guide',
    ctaHi: 'गाइड देखें',
    image: examModuleImg,
    imageAlt: '3D illustration of school exam desk with answer sheet and checklist',
    cardClass:
      'border-[#c6d8fc] bg-[#dde8fe] hover:border-[#9ebbf7] dark:border-blue-800/55 dark:bg-[#192746] dark:hover:border-blue-600/70',
    badgeClass: 'text-[#1e3a8a] dark:text-blue-300',
    ctaClass: 'text-[#111827] hover:text-[#3b5bdb] dark:text-blue-200',
  },
  {
    slug: 'shivira-panchang-academic-calendar',
    badgeEn: 'Pillar 02',
    badgeHi: 'पिलर 02',
    titleEn: 'Shivira Panchang 2026–27',
    titleHi: 'शिविरा पंचांग 2026–27',
    subtitleEn: 'DSE Calendar, Holidays & PTM Dates',
    subtitleHi: 'निदेशालय अवकाश, परीक्षा व PTM तिथियाँ',
    ctaEn: 'Open Calendar',
    ctaHi: 'कैलेंडर खोलें',
    image: shiviraModuleImg,
    imageAlt: '3D illustration of Shivira school calendar with alarm clock and flags',
    cardClass:
      'border-[#f4dab0] bg-[#fdecc8] hover:border-[#e8be7d] dark:border-amber-800/55 dark:bg-[#332713] dark:hover:border-amber-600/70',
    badgeClass: 'text-[#92400e] dark:text-amber-300',
    ctaClass: 'text-[#111827] hover:text-[#b45309] dark:text-amber-200',
  },
  {
    slug: 'shaladarpan-udise-digital-school-tools',
    badgeEn: 'Pillar 03',
    badgeHi: 'पिलर 03',
    titleEn: 'ShalaDarpan & PDF Tools',
    titleHi: 'शालादर्पण एवं PDF टूल्स',
    subtitleEn: 'RajShalaDarpan, SSO, Resize & Fonts',
    subtitleHi: 'शालादर्पण, SSO, फ़ोटो रीसाइज़ व फ़ॉन्ट',
    ctaEn: 'Explore Tools',
    ctaHi: 'टूल्स देखें',
    image: shalaModuleImg,
    imageAlt: '3D illustration of digital portal monitor with verified PDF document',
    cardClass:
      'border-[#d8c7f5] bg-[#ebe0fa] hover:border-[#bca1ea] dark:border-violet-800/55 dark:bg-[#261c3d] dark:hover:border-violet-600/70',
    badgeClass: 'text-[#5b21b6] dark:text-violet-300',
    ctaClass: 'text-[#111827] hover:text-[#6d28d9] dark:text-violet-200',
  },
  {
    slug: 'student-welfare-mdm-schemes-rsr-rules',
    badgeEn: 'Pillar 04',
    badgeHi: 'पिलर 04',
    titleEn: 'MDM, Schemes & RSR',
    titleHi: 'MDM, योजनाएं एवं RSR',
    subtitleEn: 'PM POSHAN, Bal Gopal & UDISE+ Norms',
    subtitleHi: 'पीएम पोषण, बाल गोपाल व यू-डाइस+ नियम',
    ctaEn: 'View Schemes',
    ctaHi: 'योजनाएं खोजें',
    image: mdmModuleImg,
    imageAlt: '3D illustration of PM POSHAN mid-day meal cooking pot with wheat and coins',
    cardClass:
      'border-[#b9e3cf] bg-[#d8f1e5] hover:border-[#8fd0b2] dark:border-emerald-800/55 dark:bg-[#132f26] dark:hover:border-emerald-600/70',
    badgeClass: 'text-[#065f46] dark:text-emerald-300',
    ctaClass: 'text-[#111827] hover:text-[#047857] dark:text-emerald-200',
  },
];

interface PopularCardDef {
  toolKey: string;
  titleEn: string;
  titleHi: string;
  ctaEn: string;
  ctaHi: string;
  cardBorder: string;
  iconBg: string;
  ctaClass: string;
}

const POPULAR_TOOL_CARDS: PopularCardDef[] = [
  {
    toolKey: 'suite:da-arrear-calculator-60-to-63',
    titleEn: 'DA 60–63% IFMS 3.0 Calculator',
    titleHi: 'DA 60–63% IFMS 3.0 कैलकुलेटर',
    ctaEn: 'Calculate',
    ctaHi: 'गणना करें',
    cardBorder: 'border-[#e7eaf1] hover:border-[#a8c3f9] dark:border-[#232d45] dark:hover:border-blue-700/70',
    iconBg: 'bg-[#d3e2fd] dark:bg-[#1a294a]',
    ctaClass: 'bg-[#f3f4f8] text-[#111827] group-hover:bg-[#111827] group-hover:text-white dark:bg-slate-800 dark:text-slate-100 dark:group-hover:bg-slate-100 dark:group-hover:text-[#111827]',
  },
  {
    toolKey: 'ws:fixation',
    titleEn: 'Increment & Arrear Sheet',
    titleHi: 'वेतन वृद्धि व एरियर कैलकुलेटर',
    ctaEn: 'Check Now',
    ctaHi: 'चेक करें',
    cardBorder: 'border-[#e7eaf1] hover:border-[#9fdac0] dark:border-[#232d45] dark:hover:border-emerald-700/70',
    iconBg: 'bg-[#d1efe2] dark:bg-[#14332a]',
    ctaClass: 'bg-[#f3f4f8] text-[#111827] group-hover:bg-[#111827] group-hover:text-white dark:bg-slate-800 dark:text-slate-100 dark:group-hover:bg-slate-100 dark:group-hover:text-[#111827]',
  },
  {
    toolKey: 'suite:form-10e-income-tax-relief-section-89-1',
    titleEn: 'Income Tax 10E & 89(1)',
    titleHi: 'आयकर गणना 10E एवं 89(1)',
    ctaEn: 'Start Tax',
    ctaHi: 'गणना शुरू करें',
    cardBorder: 'border-[#e7eaf1] hover:border-[#c8b0f0] dark:border-[#232d45] dark:hover:border-violet-700/70',
    iconBg: 'bg-[#e4d7f8] dark:bg-[#2a1f42]',
    ctaClass: 'bg-[#f3f4f8] text-[#111827] group-hover:bg-[#111827] group-hover:text-white dark:bg-slate-800 dark:text-slate-100 dark:group-hover:bg-slate-100 dark:group-hover:text-[#111827]',
  },
  {
    toolKey: 'ws:incharge-lado',
    titleEn: 'ShalaDarpan Student Verify',
    titleHi: 'शालादर्पण विद्यार्थी सत्यापन',
    ctaEn: 'Verify Now',
    ctaHi: 'सत्यापन करें',
    cardBorder: 'border-[#e7eaf1] hover:border-[#f1adc9] dark:border-[#232d45] dark:hover:border-pink-700/70',
    iconBg: 'bg-[#fad7e6] dark:bg-[#3a1c2d]',
    ctaClass: 'bg-[#f3f4f8] text-[#111827] group-hover:bg-[#111827] group-hover:text-white dark:bg-slate-800 dark:text-slate-100 dark:group-hover:bg-slate-100 dark:group-hover:text-[#111827]',
  },
  {
    toolKey: 'ws:mdm-shaladarpan-hub',
    titleEn: 'MDM Daily Tracker',
    titleHi: 'MDM दैनिक ट्रैकर',
    ctaEn: 'Open Tracker',
    ctaHi: 'ट्रैकर खोलें',
    cardBorder: 'border-[#e7eaf1] hover:border-[#f0cf51] dark:border-[#232d45] dark:hover:border-amber-700/70',
    iconBg: 'bg-[#fde785] dark:bg-[#3b3012]',
    ctaClass: 'bg-[#f3f4f8] text-[#111827] group-hover:bg-[#111827] group-hover:text-white dark:bg-slate-800 dark:text-slate-100 dark:group-hover:bg-slate-100 dark:group-hover:text-[#111827]',
  },
  {
    toolKey: 'ws:shivira-holidays',
    titleEn: 'Shivira Holiday List 2026–27',
    titleHi: 'शिविरा अवकाश तालिका 2026–27',
    ctaEn: 'View List',
    ctaHi: 'सूची देखें',
    cardBorder: 'border-[#e7eaf1] hover:border-[#f0c688] dark:border-[#232d45] dark:hover:border-orange-700/70',
    iconBg: 'bg-[#fce2bd] dark:bg-[#3b2714]',
    ctaClass: 'bg-[#f3f4f8] text-[#111827] group-hover:bg-[#111827] group-hover:text-white dark:bg-slate-800 dark:text-slate-100 dark:group-hover:bg-slate-100 dark:group-hover:text-[#111827]',
  },
];

const OFFICIAL_FORM_ID_SET = new Set<string>(OFFICIAL_FORM_CATALOG.map((f) => f.id));

interface AutocompleteAction {
  id: string;
  label: string;
  href: string;
  external?: boolean;
  onSelect: () => void;
}

function renderHighlightedText(text: string, needle: string) {
  const cleanNeedle = needle.trim();
  if (!cleanNeedle) return text;
  const idx = text.toLowerCase().indexOf(cleanNeedle.toLowerCase());
  if (idx === -1) return text;
  const before = text.slice(0, idx);
  const match = text.slice(idx, idx + cleanNeedle.length);
  const after = text.slice(idx + cleanNeedle.length);
  return (
    <>
      {before}
      <mark className="rounded bg-indigo-100 px-0.5 text-indigo-900 dark:bg-indigo-500/35 dark:text-indigo-100">
        {match}
      </mark>
      {after}
    </>
  );
}

type DashboardFilterId =
  | 'all'
  | 'peeo'
  | 'office'
  | 'teacher'
  | 'incharge'
  | 'exam'
  | 'shivira'
  | 'tools'
  | 'useful'
  | 'mdm'
  | 'calculators-hub'
  | 'formats-hub';

const HUB_FILTER_STORAGE_KEY = 'shalasahayak_hub_cat_filter_v1';

const DASHBOARD_CATEGORY_DEFS: Array<{
  id: Exclude<DashboardFilterId, 'all'>;
  en: string;
  hi: string;
  subdomain?: Exclude<SubdomainId, 'main'>;
  workspaceHref?: WorkspaceToolId;
}> = [
  { id: 'peeo', en: 'PEEO / Principal', hi: 'पीईईओ / प्रधानाचार्य', subdomain: 'peeo' },
  { id: 'office', en: 'Office / DDO', hi: 'कार्यालय / डीडीओ', subdomain: 'office' },
  { id: 'teacher', en: 'Teacher', hi: 'शिक्षक', subdomain: 'teacher' },
  { id: 'incharge', en: 'Incharge', hi: 'कार्य प्रभारी', subdomain: 'incharge' },
  { id: 'exam', en: 'Exam', hi: 'परीक्षा', subdomain: 'exam' },
  { id: 'shivira', en: 'Shivira', hi: 'शिविरा', subdomain: 'shivira' },
  { id: 'tools', en: 'SD Tools', hi: 'शालादर्पण टूल्स', subdomain: 'tools' },
  { id: 'useful', en: 'Useful Tools', hi: 'उपयोगी टूल्स', subdomain: 'useful' },
  { id: 'mdm', en: 'MDM', hi: 'एमडीएम', subdomain: 'mdm' },
  { id: 'calculators-hub', en: 'Calculators', hi: 'कैलकुलेटर', workspaceHref: 'calculators-hub' },
  { id: 'formats-hub', en: 'Formats', hi: 'फ़ॉर्मेट्स', workspaceHref: 'formats-hub' },
];

const VALID_DASHBOARD_FILTERS = new Set<DashboardFilterId>([
  'all',
  ...DASHBOARD_CATEGORY_DEFS.map((c) => c.id),
]);

function readSavedHubFilter(): DashboardFilterId {
  try {
    const raw = localStorage.getItem(HUB_FILTER_STORAGE_KEY) as DashboardFilterId | null;
    if (raw && VALID_DASHBOARD_FILTERS.has(raw)) return raw;
  } catch {
    // ignore
  }
  return 'all';
}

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

export function MainHubView({
  lang,
  searchQuery = '',
  onClearSearchQuery,
  onSelectSubdomain,
  onOpenCalculator,
  onOpenWorkspace,
  onOpenSuiteTool,
  onNavigatePath,
  onOpenBackupModal,
}: MainHubViewProps) {
  const isHi = lang === 'hi';
  const { employees, students } = useSchoolData();
  const { isPinned, togglePin, teacherName, setTeacherName } = useUserPrefs();

  const [query, setQuery] = useState(searchQuery);
  const [dropdownOpen, setDropdownOpen] = useState(Boolean(searchQuery));
  const [activeIndex, setActiveIndex] = useState(-1);
  const [isMac, setIsMac] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<DashboardFilterId>(readSavedHubFilter);
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState('');

  const searchBoxRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);

  const displayTeacherName = useMemo(
    () => (teacherName ? formatTeacherNameForLang(teacherName, lang) : ''),
    [teacherName, lang]
  );

  const handleSaveName = () => {
    setTeacherName(nameDraft);
    setEditingName(false);
  };

  useEffect(() => {
    try {
      localStorage.setItem(HUB_FILTER_STORAGE_KEY, selectedCategory);
    } catch {
      // ignore
    }
  }, [selectedCategory]);

  useEffect(() => {
    if (typeof navigator !== 'undefined') {
      setIsMac(/Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent));
    }
  }, []);

  useEffect(() => {
    if (searchQuery) {
      setQuery(searchQuery);
      setDropdownOpen(true);
    }
  }, [searchQuery]);

  const openUnifiedTool = (tool: UnifiedToolItem) => {
    if (tool.kind === 'workspace') {
      onOpenWorkspace(tool.targetId as WorkspaceToolId);
    } else if (tool.kind === 'suite') {
      onOpenSuiteTool(tool.targetId);
    } else {
      onOpenCalculator(tool.targetId as CalculatorId);
    }
    setDropdownOpen(false);
    setActiveIndex(-1);
  };

  const normalizedQuery = query.trim().toLowerCase();

  const popularEducationForms = useMemo(() => {
    const priorityIds = [
      'form-macp-option',
      'form-ccl-application',
      'form-ga-90-absentee',
      'form-ga-141',
      'form-hra-sanction',
      'form-pl-surrender',
    ];
    const byId = new Map(
      ALL_UNIFIED_TOOLS.filter(
        (t) => t.kind === 'workspace' && OFFICIAL_FORM_ID_SET.has(t.targetId)
      ).map((t) => [t.targetId, t])
    );
    const ordered = priorityIds
      .map((id) => byId.get(id))
      .filter((t): t is UnifiedToolItem => Boolean(t));
    if (ordered.length >= 6) return ordered;
    const seen = new Set(ordered.map((t) => t.key));
    const extras = ALL_UNIFIED_TOOLS.filter((t) => t.isFormat && !seen.has(t.key));
    return [...ordered, ...extras].slice(0, 6);
  }, []);

  const searchResults = useMemo(() => {
    if (!normalizedQuery) {
      return {
        forms: popularEducationForms,
        tools: [] as UnifiedToolItem[],
        portals: [] as typeof OFFICIAL_GOVT_PORTALS,
        desks: [] as typeof SUBDOMAINS,
        guides: [] as typeof GUIDE_INDEX,
        circulars: [] as typeof CIRCULAR_INDEX,
        total: popularEducationForms.length,
      };
    }

    const tokens = normalizedQuery.split(/\s+/).filter(Boolean);
    const scoreText = (fields: Array<string | undefined>): number => {
      let best = 0;
      for (const raw of fields) {
        if (!raw) continue;
        const lower = raw.toLowerCase();
        if (lower === normalizedQuery) best = Math.max(best, 100);
        else if (lower.startsWith(normalizedQuery)) best = Math.max(best, 80);
        else if (lower.includes(normalizedQuery)) best = Math.max(best, 55);
        else if (tokens.length > 1 && tokens.every((tk) => lower.includes(tk))) {
          best = Math.max(best, 40);
        }
      }
      return best;
    };

    const matchedForms = ALL_UNIFIED_TOOLS.filter(
      (t) => t.isFormat || (t.kind === 'workspace' && OFFICIAL_FORM_ID_SET.has(t.targetId))
    )
      .map((t) => ({
        item: t,
        score:
          scoreText([t.title.en, t.title.hi, t.shortTitle.en, t.shortTitle.hi, ...t.keywords]) +
          (t.kind === 'workspace' && OFFICIAL_FORM_ID_SET.has(t.targetId) ? 15 : 0),
      }))
      .filter((entry) => entry.score > 15)
      .sort((a, b) => b.score - a.score)
      .slice(0, 6)
      .map((entry) => entry.item);

    const formKeys = new Set(matchedForms.map((f) => f.key));

    const tools = ALL_UNIFIED_TOOLS.filter((t) => !formKeys.has(t.key))
      .map((t) => ({
        item: t,
        score: scoreText([t.title.en, t.title.hi, t.shortTitle.en, t.shortTitle.hi, ...t.keywords]),
      }))
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 6)
      .map((entry) => entry.item);

    const portals = OFFICIAL_GOVT_PORTALS.filter(
      (p) => scoreText([p.name.en, p.name.hi, p.hostDisplay, ...p.keywords]) > 0
    ).slice(0, 4);

    const desks = SUBDOMAINS.filter(
      (s) =>
        s.id !== 'main' &&
        scoreText([s.title.en, s.title.hi, s.navLabel.en, s.navLabel.hi, ...s.keywords]) > 0
    ).slice(0, 4);

    const guides = GUIDE_INDEX.filter(
      (g) => scoreText([g.title.en, g.title.hi, ...g.keywords]) > 0
    ).slice(0, 3);

    const circulars = CIRCULAR_INDEX.filter(
      (c) => scoreText([c.title.en, c.title.hi, c.orderNo, ...c.keywords]) > 0
    ).slice(0, 3);

    return {
      forms: matchedForms,
      tools,
      portals,
      desks,
      guides,
      circulars,
      total:
        matchedForms.length +
        tools.length +
        portals.length +
        desks.length +
        guides.length +
        circulars.length,
    };
  }, [normalizedQuery, popularEducationForms]);

  const flatAutocompleteItems = useMemo<AutocompleteAction[]>(() => {
    const list: AutocompleteAction[] = [];
    for (const f of searchResults.forms) {
      list.push({
        id: `ac-form-${f.key}`,
        label: f.title[lang],
        href: f.href,
        onSelect: () => openUnifiedTool(f),
      });
    }
    for (const t of searchResults.tools) {
      list.push({
        id: `ac-tool-${t.key}`,
        label: t.title[lang],
        href: t.href,
        onSelect: () => openUnifiedTool(t),
      });
    }
    for (const p of searchResults.portals) {
      const acId = `ac-portal-${p.id}`;
      list.push({
        id: acId,
        label: p.name[lang],
        href: p.url,
        external: true,
        onSelect: () => {
          setDropdownOpen(false);
          setActiveIndex(-1);
          const linkEl = document.getElementById(acId) as HTMLAnchorElement | null;
          linkEl?.click();
        },
      });
    }
    for (const g of searchResults.guides) {
      const href = getGuideHref(g.slug);
      list.push({
        id: `ac-guide-${g.id}`,
        label: g.title[lang],
        href,
        onSelect: () => {
          onNavigatePath?.(href);
          setDropdownOpen(false);
          setActiveIndex(-1);
        },
      });
    }
    for (const c of searchResults.circulars) {
      const href = getCircularHref(c.id);
      list.push({
        id: `ac-circ-${c.id}`,
        label: c.title[lang],
        href,
        onSelect: () => {
          onNavigatePath?.(href);
          setDropdownOpen(false);
          setActiveIndex(-1);
        },
      });
    }
    return list;
  }, [lang, onNavigatePath, searchResults]);

  const indexById = useMemo(() => {
    const map = new Map<string, number>();
    flatAutocompleteItems.forEach((item, idx) => map.set(item.id, idx));
    return map;
  }, [flatAutocompleteItems]);

  useEffect(() => {
    setActiveIndex(normalizedQuery && flatAutocompleteItems.length > 0 ? 0 : -1);
  }, [normalizedQuery, flatAutocompleteItems.length]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
        searchBoxRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        setDropdownOpen(true);
        return;
      }
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA' &&
        !(document.activeElement as HTMLElement | null)?.isContentEditable
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
        setDropdownOpen(true);
      } else if (e.key === 'Escape') {
        setDropdownOpen(false);
        setActiveIndex(-1);
        searchInputRef.current?.blur();
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
        setActiveIndex(-1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, []);

  const handleSearchInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!dropdownOpen) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setDropdownOpen(true);
        if (flatAutocompleteItems.length > 0) setActiveIndex(0);
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (flatAutocompleteItems.length === 0) return;
      setActiveIndex((prev) => (prev + 1) % flatAutocompleteItems.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (flatAutocompleteItems.length === 0) return;
      setActiveIndex((prev) =>
        prev <= 0 ? flatAutocompleteItems.length - 1 : prev - 1
      );
    } else if (e.key === 'Enter') {
      const target =
        activeIndex >= 0
          ? flatAutocompleteItems[activeIndex]
          : flatAutocompleteItems[0];
      if (target) {
        e.preventDefault();
        target.onSelect();
      }
    } else if (e.key === 'Tab' && flatAutocompleteItems.length > 0 && normalizedQuery) {
      const target =
        activeIndex >= 0
          ? flatAutocompleteItems[activeIndex]
          : flatAutocompleteItems[0];
      if (target && target.label.toLowerCase() !== normalizedQuery) {
        e.preventDefault();
        setQuery(target.label);
      }
    }
  };

  // Real core modules mapped to Pillar topics with page counts
  const coreModules = useMemo(
    () =>
      FEATURED_CORE_MODULES.map((def) => ({
        ...def,
        href: getPillarHref(def.slug),
        pageCount: getClusterSpokesForPillar(def.slug).length,
      })),
    []
  );

  // Remaining 3 pillars linked quietly alongside Core Modules for complete 7-pillar SEO discovery
  const secondaryPillars = useMemo(
    () =>
      PILLAR_TOPICS.filter(
        (p) => !FEATURED_CORE_MODULES.some((f) => f.slug === p.slug)
      ),
    []
  );

  // 6 Most Popular Tool cards with real working handlers
  const popularCards = useMemo(
    () =>
      POPULAR_TOOL_CARDS.map((card) => {
        const tool = getToolByKey(card.toolKey);
        return tool ? { ...card, tool } : null;
      }).filter((x): x is PopularCardDef & { tool: UnifiedToolItem } => Boolean(x)),
    []
  );

  // Top 4 Quick Links official portals
  const quickPortals = useMemo(() => {
    const ids = ['shaladarpan', 'paymanager', 'sso-sipf', 'ifms3'];
    return ids
      .map((id) => OFFICIAL_GOVT_PORTALS.find((p) => p.id === id))
      .filter((p): p is (typeof OFFICIAL_GOVT_PORTALS)[number] => Boolean(p));
  }, []);

  // Latest real circular update
  const latestCircular = CIRCULAR_INDEX[0];

  // Standalone utility tiles ONLY: School Setting, Blogs, Videos, Suggestions
  const dbCount = employees.length + students.length;
  const utilityTiles: Array<{
    id: string;
    label: string;
    sublabel?: string;
    icon: TileIconKey;
    tone: TileTone;
    href: string;
    onClick: () => void;
  }> = [
    {
      id: 'school-setting',
      label: isHi ? 'विद्यालय सेटिंग' : 'School Setting',
      sublabel: dbCount > 0 ? `${dbCount} ${isHi ? 'रिकॉर्ड' : 'records'}` : undefined,
      icon: 'settings',
      tone: 'indigo',
      href: getWorkspaceHref('data-hub'),
      onClick: () => onOpenWorkspace('data-hub'),
    },
    {
      id: 'blogs',
      label: isHi ? 'ब्लॉग' : 'Blogs',
      icon: 'book',
      tone: 'sky',
      href: getSubdomainHref('blogs'),
      onClick: () => onSelectSubdomain('blogs'),
    },
    {
      id: 'videos',
      label: isHi ? 'वीडियो' : 'Videos',
      icon: 'youtube',
      tone: 'rose',
      href: getSubdomainHref('videos'),
      onClick: () => onSelectSubdomain('videos'),
    },
    {
      id: 'suggestions',
      label: isHi ? 'सुझाव' : 'Suggestions',
      icon: 'message-square',
      tone: 'amber',
      href: getWorkspaceHref('suggestions-hub'),
      onClick: () => onOpenWorkspace('suggestions-hub'),
    },
  ];

  const categorySections = useMemo(() => {
    const byCat = new Map<ToolCategoryId, UnifiedToolItem[]>();
    for (const def of DASHBOARD_CATEGORY_DEFS) {
      byCat.set(def.id, []);
    }
    for (const tool of ALL_UNIFIED_TOOLS) {
      const list = byCat.get(tool.primaryCategory);
      if (list) list.push(tool);
    }
    return DASHBOARD_CATEGORY_DEFS.map((def) => ({
      ...def,
      tools: byCat.get(def.id) ?? [],
    })).filter((sec) => sec.tools.length > 0);
  }, []);

  const totalDashboardTools = useMemo(
    () => categorySections.reduce((sum, sec) => sum + sec.tools.length, 0),
    [categorySections]
  );

  const visibleSections = useMemo(
    () =>
      selectedCategory === 'all'
        ? categorySections
        : categorySections.filter((sec) => sec.id === selectedCategory),
    [categorySections, selectedCategory]
  );

  const suggestedReading = useMemo(
    () =>
      BLOG_POSTS.slice(0, 4).map((post) => ({
        id: `blog-${post.slug}`,
        title: isHi ? post.titleHi : post.titleEn,
        meta: `${post.readMinutes} ${isHi ? 'मिनट' : 'min'}`,
        href: `/blog/${post.slug}`,
      })),
    [isHi]
  );

  return (
    <div className="mx-auto w-full max-w-[1440px] px-3 pt-4 sm:px-7 sm:pt-6 lg:px-10">
      {/* =====================================================================
          1. TOP SPLIT HERO: Pastel Welcome Card + Prominent Global Search (Ctrl+K)
          ===================================================================== */}
      <section
        aria-label={isHi ? 'स्वागत एवं सार्वभौमिक खोज' : 'Welcome and Universal Search'}
        className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-12 lg:gap-6"
      >
        {/* Left: Luminous Pastel Welcome Summary Card */}
        <div className="welcome-pastel-card flex flex-col justify-between rounded-3xl p-5 lg:col-span-4 sm:p-6">
          <div>
            {editingName ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSaveName();
                }}
                className="flex items-center gap-1.5"
              >
                <input
                  ref={nameInputRef}
                  type="text"
                  value={nameDraft}
                  onChange={(e) => setNameDraft(e.target.value)}
                  maxLength={50}
                  autoFocus
                  placeholder={isHi ? 'अपना नाम लिखें (हिंदी या English)' : 'Enter your name (EN or हिन्दी)'}
                  aria-label={isHi ? 'अपना नाम दर्ज करें' : 'Enter your name'}
                  className="h-9 min-w-0 flex-1 rounded-xl border border-indigo-300 bg-white/95 px-3 text-sm font-semibold text-[#1e1b4b] placeholder:font-normal placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-indigo-400/50 dark:bg-slate-900 dark:text-white"
                />
                <button
                  type="submit"
                  aria-label={isHi ? 'नाम सहेजें' : 'Save name'}
                  title={isHi ? 'सहेजें' : 'Save'}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-primary)] text-white shadow-xs transition-opacity hover:opacity-90"
                >
                  <Check className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setEditingName(false)}
                  aria-label={isHi ? 'रद्द करें' : 'Cancel'}
                  className="flex h-9 w-8 shrink-0 items-center justify-center rounded-xl border border-indigo-200/80 bg-white/80 text-slate-600 hover:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </form>
            ) : (
              <div className="flex items-start justify-between gap-2">
                <p className="min-w-0 text-xl font-bold tracking-tight text-[#111827] sm:text-[23px] dark:text-white">
                  {displayTeacherName
                    ? isHi
                      ? `नमस्कार ${displayTeacherName}!`
                      : `Welcome ${displayTeacherName}!`
                    : isHi
                      ? 'नमस्कार!'
                      : 'Welcome Teachers!'}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setNameDraft(teacherName);
                    setEditingName(true);
                  }}
                  aria-label={
                    teacherName
                      ? isHi
                        ? 'नाम बदलें'
                        : 'Edit your name'
                      : isHi
                        ? 'अपना नाम जोड़ें'
                        : 'Add your name'
                  }
                  title={
                    teacherName
                      ? isHi
                        ? 'नाम बदलें'
                        : 'Edit name'
                      : isHi
                        ? 'अपना नाम जोड़ें'
                        : 'Add name'
                  }
                  className="mt-0.5 inline-flex h-7 shrink-0 items-center gap-1 rounded-full bg-white/80 px-2.5 text-[11px] font-semibold text-[#111827] transition-colors hover:bg-white dark:bg-slate-800/80 dark:text-blue-200 dark:hover:bg-slate-700"
                >
                  <Pencil className="h-3 w-3" aria-hidden="true" />
                  <span>{teacherName ? (isHi ? 'बदलें' : 'Edit') : isHi ? 'नाम जोड़ें' : 'Add Name'}</span>
                </button>
              </div>
            )}
            <p className="mt-1 text-xs font-medium text-[#334155] sm:text-[13px] dark:text-blue-200/80">
              {displayTeacherName
                ? isHi
                  ? 'भाषा बदलने पर आपका नाम स्वतः हिंदी / English में दिखेगा'
                  : 'Your name auto-converts between English & हिन्दी'
                : isHi
                  ? 'राजस्थान शिक्षकों, PEEO व कार्यालयों हेतु'
                  : 'For Rajasthan Teachers, PEEOs & Offices'}
            </p>

            {/* Join Telegram Group CTA — deep obsidian pill button inspired by reference primary CTA */}
            <a
              href={TELEGRAM_GROUP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group mt-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-[#111827] px-4 text-xs font-bold text-white shadow-[0_8px_18px_-8px_rgba(15,23,42,0.55)] transition-all hover:-translate-y-0.5 hover:bg-[#1e293b] dark:bg-[#f8fafc] dark:text-[#0f172a] dark:hover:bg-[#e2e8f0]"
            >
              <Telegram3DIcon className="h-5 w-5 shrink-0 transition-transform group-hover:scale-105" />
              <span>{isHi ? 'टेलीग्राम ग्रुप से जुड़ें' : 'Join Telegram Group'}</span>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0 opacity-75" aria-hidden="true" />
            </a>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2.5 border-t border-[#111827]/12 pt-3.5 dark:border-blue-300/15">
            <div className="flex items-start gap-2">
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/75 text-[#111827] dark:bg-blue-500/20 dark:text-blue-200">
                <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <span className="block font-mono-tabular text-sm font-bold leading-none text-[#111827] sm:text-[15px] dark:text-white">
                  {totalDashboardTools}+
                </span>
                <span className="mt-1 block truncate text-[10.5px] font-medium text-[#334155] dark:text-blue-200/75">
                  {isHi ? 'एक्टिव टूल्स' : 'Active Tools'}
                </span>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/75 text-[#111827] dark:bg-blue-500/20 dark:text-blue-200">
                <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <span className="block font-mono-tabular text-sm font-bold leading-none text-[#111827] sm:text-[15px] dark:text-white">
                  {PILLAR_TOPICS.length}
                </span>
                <span className="mt-1 block truncate text-[10.5px] font-medium text-[#334155] dark:text-blue-200/75">
                  {isHi ? 'मुख्य पिलर' : 'Core Pillars'}
                </span>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/75 text-[#111827] dark:bg-blue-500/20 dark:text-blue-200">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <span className="block font-mono-tabular text-sm font-bold leading-none text-[#111827] sm:text-[15px] dark:text-white">
                  24/7
                </span>
                <span className="mt-1 block truncate text-[10.5px] font-medium text-[#334155] dark:text-blue-200/75">
                  {isHi ? 'निःशुल्क PDF' : 'Free & Local'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Greeting H1 + Large Global Search Command Bar + Quick Suggestion Chips */}
        <div className="flex flex-col justify-center lg:col-span-8">
          <h1 className="text-xl font-bold tracking-tight text-[var(--text-primary)] sm:text-2xl">
            {isHi ? 'Welcome Teachers!' : 'Welcome Teachers!'}
            <span className="ml-2 text-sm font-medium text-[var(--text-muted)] sm:text-base">
              {isHi
                ? '— शाला दर्पण, IFMS 3.0, शिविरा पंचांग 2026–27 व MDM टूल्स'
                : '— ShalaDarpan, IFMS 3.0, Shivira 2026–27 & MDM Tools'}
            </span>
          </h1>

          <div ref={searchBoxRef} className="relative mt-3">
            <div className="relative flex items-center">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-4 h-4.5 w-4.5 text-[var(--text-muted)]"
              />
              <input
                ref={searchInputRef}
                type="search"
                role="combobox"
                aria-autocomplete="list"
                aria-expanded={dropdownOpen}
                aria-controls="hub-search-autocomplete"
                aria-activedescendant={
                  activeIndex >= 0 ? flatAutocompleteItems[activeIndex]?.id : undefined
                }
                value={query}
                onFocus={() => setDropdownOpen(true)}
                onKeyDown={handleSearchInputKeyDown}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setDropdownOpen(true);
                }}
                placeholder={
                  isHi
                    ? 'राजस्थान शिक्षा प्रपत्र, टूल्स या कैलकुलेटर खोजें... (Ctrl + K)'
                    : 'Search Rajasthan education forms, tools or calculators... (Ctrl + K)'
                }
                aria-label={isHi ? 'सार्वभौमिक खोज' : 'Universal Search'}
                className="h-12 w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] pl-11 pr-12 text-sm font-medium text-[var(--text-primary)] shadow-[0_6px_22px_-8px_rgba(30,41,82,0.12)] transition-all placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:ring-3 focus:ring-indigo-500/15 focus:outline-none sm:h-[52px] sm:pr-24 sm:text-[15px]"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setActiveIndex(-1);
                    onClearSearchQuery?.();
                    searchInputRef.current?.focus();
                  }}
                  aria-label={isHi ? 'खोज साफ़ करें' : 'Clear search'}
                  className="absolute right-3 flex h-8 w-8 items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
                >
                  <X className="h-4 w-4" />
                </button>
              ) : (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-3.5 hidden items-center gap-1 sm:inline-flex"
                >
                  <kbd className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-0.5 font-mono-tabular text-[11px] font-semibold text-[var(--text-muted)]">
                    {isMac ? '⌘K' : 'Ctrl K'}
                  </kbd>
                </span>
              )}
            </div>

            {dropdownOpen && (
              <div
                id="hub-search-autocomplete"
                role="listbox"
                aria-label={isHi ? 'त्वरित प्रपत्र एवं खोज सुझाव' : 'Instant Form & Tool Suggestions'}
                className="absolute left-0 right-0 top-[calc(100%+0.45rem)] z-40 max-h-[68vh] overflow-y-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-xl"
              >
                {/* Quick Form Filter Prompts Row */}
                <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto border-b border-[var(--border-subtle)] px-3 py-2">
                  <span className="shrink-0 text-[11px] font-semibold text-[var(--text-muted)]">
                    {isHi ? 'त्वरित प्रपत्र:' : 'Quick forms:'}
                  </span>
                  {FORM_QUICK_PROMPTS.map((chip) => (
                    <button
                      key={chip.query}
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => {
                        setQuery(chip.query);
                        setDropdownOpen(true);
                        searchInputRef.current?.focus();
                      }}
                      className={`shrink-0 whitespace-nowrap rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                        normalizedQuery === chip.query.toLowerCase()
                          ? 'bg-[var(--accent-primary)] text-white'
                          : 'bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:bg-indigo-50 hover:text-[var(--accent-primary)] dark:hover:bg-indigo-950/60'
                      }`}
                    >
                      {isHi ? chip.labelHi : chip.labelEn}
                    </button>
                  ))}
                </div>

                {searchResults.total === 0 ? (
                  <p className="px-4 py-6 text-center text-xs text-[var(--text-muted)]">
                    {isHi
                      ? `"${query.trim()}" के लिए कोई परिणाम नहीं मिला। ऊपर से कोई त्वरित प्रपत्र चुनें।`
                      : `No matches found for "${query.trim()}". Try a quick form filter above.`}
                  </p>
                ) : (
                  <div className="divide-y divide-[var(--border-subtle)] p-2">
                    {/* 1. Dedicated Rajasthan Education Official Forms Section */}
                    {searchResults.forms.length > 0 && (
                      <div className="py-1">
                        <div className="flex items-center justify-between px-2 pb-1">
                          <p className="flex items-center gap-1.5 text-[11px] font-bold text-[var(--text-muted)]">
                            <FileText className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
                            <span>
                              {normalizedQuery
                                ? isHi
                                  ? 'राजस्थान शिक्षा आधिकारिक प्रपत्र (PDF)'
                                  : 'Rajasthan Education Official Forms (PDF)'
                                : isHi
                                  ? 'लोकप्रिय राजस्थान शिक्षा प्रपत्र (त्वरित सुझाव)'
                                  : 'Popular Rajasthan Education Forms (Instant Suggestions)'}
                            </span>
                          </p>
                          <a
                            href={getWorkspaceHref('formats-hub')}
                            onClick={(e) => {
                              if (isPlainLeftClick(e)) {
                                e.preventDefault();
                                onOpenWorkspace('formats-hub');
                                setDropdownOpen(false);
                              }
                            }}
                            className="text-[11px] font-semibold text-[var(--accent-primary)] hover:underline"
                          >
                            {isHi ? 'सभी 19+ प्रपत्र →' : 'All 19+ Forms →'}
                          </a>
                        </div>

                        <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                          {searchResults.forms.map((formTool) => {
                            const acId = `ac-form-${formTool.key}`;
                            const isActive = indexById.get(acId) === activeIndex;
                            const pinned = isPinned(formTool.key);
                            return (
                              <div
                                key={formTool.key}
                                id={acId}
                                role="option"
                                aria-selected={isActive}
                                onMouseEnter={() => setActiveIndex(indexById.get(acId) ?? -1)}
                                className={`flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 transition-colors ${
                                  isActive
                                    ? 'bg-indigo-50 ring-1 ring-indigo-300/60 dark:bg-indigo-950/60 dark:ring-indigo-500/40'
                                    : 'hover:bg-[var(--bg-subtle)]'
                                }`}
                              >
                                <a
                                  href={formTool.href}
                                  onClick={(e) => {
                                    if (isPlainLeftClick(e)) {
                                      e.preventDefault();
                                      openUnifiedTool(formTool);
                                    }
                                  }}
                                  className="flex min-w-0 flex-1 items-center gap-2.5 text-xs font-semibold text-[var(--text-primary)] hover:text-[var(--accent-primary)]"
                                >
                                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-white shadow-2xs ring-1 ring-slate-200/70 dark:bg-slate-800 dark:ring-slate-700">
                                    <RichTileSvg icon={formTool.icon} className="h-4 w-4" />
                                  </span>
                                  <span className="min-w-0 flex-1 truncate">
                                    {renderHighlightedText(formTool.title[lang], query)}
                                  </span>
                                </a>
                                <button
                                  type="button"
                                  onClick={() => togglePin(formTool.key)}
                                  aria-label={pinned ? 'Unpin' : 'Pin'}
                                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                                    pinned
                                      ? 'bg-indigo-100 text-[var(--accent-primary)] dark:bg-indigo-950/80'
                                      : 'text-[var(--text-muted)] hover:text-[var(--accent-primary)]'
                                  }`}
                                >
                                  <Pin className={`h-3.5 w-3.5 ${pinned ? 'fill-current' : ''}`} />
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* 2. Matching Calculators & Utilities */}
                    {searchResults.tools.length > 0 && (
                      <div className="py-1.5">
                        <p className="px-2 pb-1 text-[11px] font-bold text-[var(--text-muted)]">
                          {isHi ? 'कैलकुलेटर एवं टूल्स' : 'Calculators & Utilities'}
                        </p>
                        <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                          {searchResults.tools.map((tool) => {
                            const acId = `ac-tool-${tool.key}`;
                            const isActive = indexById.get(acId) === activeIndex;
                            const pinned = isPinned(tool.key);
                            return (
                              <div
                                key={tool.key}
                                id={acId}
                                role="option"
                                aria-selected={isActive}
                                onMouseEnter={() => setActiveIndex(indexById.get(acId) ?? -1)}
                                className={`flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 transition-colors ${
                                  isActive
                                    ? 'bg-indigo-50 ring-1 ring-indigo-300/60 dark:bg-indigo-950/60 dark:ring-indigo-500/40'
                                    : 'hover:bg-[var(--bg-subtle)]'
                                }`}
                              >
                                <a
                                  href={tool.href}
                                  onClick={(e) => {
                                    if (isPlainLeftClick(e)) {
                                      e.preventDefault();
                                      openUnifiedTool(tool);
                                    }
                                  }}
                                  className="flex min-w-0 flex-1 items-center gap-2 text-xs font-semibold text-[var(--text-primary)] hover:text-[var(--accent-primary)]"
                                >
                                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-white shadow-2xs ring-1 ring-slate-200/70 dark:bg-slate-800 dark:ring-slate-700">
                                    <RichTileSvg icon={tool.icon} className="h-4 w-4" />
                                  </span>
                                  <span className="truncate">
                                    {renderHighlightedText(tool.title[lang], query)}
                                  </span>
                                </a>
                                <button
                                  type="button"
                                  onClick={() => togglePin(tool.key)}
                                  aria-label={pinned ? 'Unpin' : 'Pin'}
                                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                                    pinned
                                      ? 'bg-indigo-100 text-[var(--accent-primary)] dark:bg-indigo-950/80'
                                      : 'text-[var(--text-muted)] hover:text-[var(--accent-primary)]'
                                  }`}
                                >
                                  <Pin className={`h-3.5 w-3.5 ${pinned ? 'fill-current' : ''}`} />
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* 3. Matching Official Portals */}
                    {searchResults.portals.length > 0 && (
                      <div className="py-1.5">
                        <p className="px-2 pb-1 text-[11px] font-bold text-[var(--text-muted)]">
                          {isHi ? 'आधिकारिक पोर्टल' : 'Official Portals'}
                        </p>
                        <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                          {searchResults.portals.map((p) => {
                            const acId = `ac-portal-${p.id}`;
                            const isActive = indexById.get(acId) === activeIndex;
                            return (
                              <a
                                key={p.id}
                                id={acId}
                                role="option"
                                aria-selected={isActive}
                                href={p.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                onMouseEnter={() => setActiveIndex(indexById.get(acId) ?? -1)}
                                onClick={() => setDropdownOpen(false)}
                                className={`flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-xs font-semibold text-[var(--text-primary)] transition-colors ${
                                  isActive
                                    ? 'bg-indigo-50 ring-1 ring-indigo-300/60 dark:bg-indigo-950/60 dark:ring-indigo-500/40'
                                    : 'hover:bg-[var(--bg-subtle)]'
                                }`}
                              >
                                <span className="flex min-w-0 items-center gap-2">
                                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-white p-0.5 shadow-2xs ring-1 ring-slate-200/70">
                                    <OfficialPortalLogo portalId={p.id} className="h-5 w-5" />
                                  </span>
                                  <span className="truncate">
                                    {renderHighlightedText(p.name[lang], query)}
                                  </span>
                                </span>
                                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[var(--accent-primary)]" />
                              </a>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* 4. Matching Desks */}
                    {searchResults.desks.length > 0 && (
                      <div className="py-1.5">
                        <p className="px-2 pb-1 text-[11px] font-bold text-[var(--text-muted)]">
                          {isHi ? 'डैशबोर्ड श्रेणी' : 'Desks'}
                        </p>
                        <div className="flex flex-wrap gap-1.5 px-2">
                          {searchResults.desks.map((d) => (
                            <a
                              key={d.id}
                              href={getSubdomainHref(d.id)}
                              onClick={(e) => {
                                if (isPlainLeftClick(e)) {
                                  e.preventDefault();
                                  onSelectSubdomain(d.id);
                                  setDropdownOpen(false);
                                }
                              }}
                              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
                            >
                              {d.navLabel[lang]}
                            </a>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* 5. Guides & Circulars */}
                    {(searchResults.guides.length > 0 || searchResults.circulars.length > 0) && (
                      <div className="py-1.5">
                        <p className="px-2 pb-1 text-[11px] font-bold text-[var(--text-muted)]">
                          {isHi ? 'ब्लॉग एवं परिपत्र' : 'Guides & Circulars'}
                        </p>
                        {searchResults.guides.map((g) => {
                          const href = getGuideHref(g.slug);
                          const acId = `ac-guide-${g.id}`;
                          const isActive = indexById.get(acId) === activeIndex;
                          return (
                            <a
                              key={g.id}
                              id={acId}
                              role="option"
                              aria-selected={isActive}
                              href={href}
                              onMouseEnter={() => setActiveIndex(indexById.get(acId) ?? -1)}
                              onClick={(e) => {
                                if (isPlainLeftClick(e) && onNavigatePath) {
                                  e.preventDefault();
                                  onNavigatePath(href);
                                  setDropdownOpen(false);
                                }
                              }}
                              className={`flex items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-colors ${
                                isActive
                                  ? 'bg-indigo-50 ring-1 ring-indigo-300/60 dark:bg-indigo-950/60'
                                  : 'hover:bg-[var(--bg-subtle)]'
                              }`}
                            >
                              <span className="truncate">
                                {renderHighlightedText(g.title[lang], query)}
                              </span>
                              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
                            </a>
                          );
                        })}
                        {searchResults.circulars.map((c) => {
                          const href = getCircularHref(c.id);
                          const acId = `ac-circ-${c.id}`;
                          const isActive = indexById.get(acId) === activeIndex;
                          return (
                            <a
                              key={c.id}
                              id={acId}
                              role="option"
                              aria-selected={isActive}
                              href={href}
                              onMouseEnter={() => setActiveIndex(indexById.get(acId) ?? -1)}
                              onClick={(e) => {
                                if (isPlainLeftClick(e) && onNavigatePath) {
                                  e.preventDefault();
                                  onNavigatePath(href);
                                  setDropdownOpen(false);
                                }
                              }}
                              className={`flex items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-colors ${
                                isActive
                                  ? 'bg-indigo-50 ring-1 ring-indigo-300/60 dark:bg-indigo-950/60'
                                  : 'hover:bg-[var(--bg-subtle)]'
                              }`}
                            >
                              <span className="truncate">
                                {renderHighlightedText(c.title[lang], query)}
                              </span>
                              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
                            </a>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* Desktop Keyboard Hint Bar */}
                <div className="hidden items-center justify-between border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)]/70 px-3 py-1.5 text-[11px] text-[var(--text-muted)] sm:flex">
                  <span className="flex items-center gap-3">
                    <span>↑↓ {isHi ? 'चुनें' : 'Navigate'}</span>
                    <span className="inline-flex items-center gap-1">
                      <CornerDownLeft className="h-3 w-3" aria-hidden="true" />
                      {isHi ? 'खोलें' : 'Open'}
                    </span>
                    <span>Esc {isHi ? 'बंद करें' : 'Close'}</span>
                  </span>
                  <span className="font-mono-tabular">
                    {isMac ? '⌘K' : 'Ctrl+K'}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* 5 Quick-Search Interactive Suggestion Buttons */}
          <div className="no-scrollbar mt-3 flex items-center gap-2 overflow-x-auto pb-0.5 sm:flex-wrap">
            {HERO_QUICK_SEARCH_CHIPS.map((chip) => (
              <button
                key={chip.query}
                type="button"
                onClick={() => {
                  setQuery(chip.query);
                  setDropdownOpen(true);
                  searchInputRef.current?.focus();
                }}
                className="inline-flex h-8.5 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 text-xs font-semibold text-[var(--text-secondary)] shadow-[0_2px_8px_-4px_rgba(30,41,82,0.12)] transition-all hover:border-indigo-300 hover:bg-indigo-50/70 hover:text-[var(--accent-primary)] dark:hover:border-indigo-500/50 dark:hover:bg-indigo-950/50"
              >
                {chip.icon === 'flame' && <Flame className={`h-3.5 w-3.5 ${chip.accentClass}`} aria-hidden="true" />}
                {chip.icon === 'calendar' && <Sparkles className={`h-3.5 w-3.5 ${chip.accentClass}`} aria-hidden="true" />}
                {chip.icon === 'portal' && <Layers className={`h-3.5 w-3.5 ${chip.accentClass}`} aria-hidden="true" />}
                {chip.icon === 'mdm' && <BookOpen className={`h-3.5 w-3.5 ${chip.accentClass}`} aria-hidden="true" />}
                {chip.icon === 'form' && <FileText className={`h-3.5 w-3.5 ${chip.accentClass}`} aria-hidden="true" />}
                <span>{isHi ? chip.labelHi : chip.labelEn}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          1b. FULL-FLEDGED CONTRIBUTOR INVITATION BANNER -> /contributor#apply-form
          ===================================================================== */}
      <section aria-label={isHi ? 'योगदानकर्ता आमंत्रण बैनर' : 'Contributor Invitation Banner'} className="mt-5 sm:mt-6">
        <a
          href="/contributor#apply-form"
          className="buttercup-highlight-card group relative flex flex-col gap-4 overflow-hidden rounded-[22px] p-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-14px_rgba(17,24,39,0.28)] sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:p-5 lg:px-6"
        >
          {/* Attached Contributor Invitation Poster */}
          <div className="mx-auto w-36 shrink-0 overflow-hidden rounded-2xl border-2 border-white/90 bg-white shadow-md sm:mx-0 sm:w-32 md:w-36 lg:w-40">
            <img
              src="/assets/aistudio/Gemini_Generated_Image_4ba7b1303c03e3f5_726b0287.png"
              alt={isHi ? 'शिक्षक बनें Contributor — 100% आजीवन कमाई | shalasahayak.in' : 'Become a ShalaSahayak Contributor — 100% Lifetime Earning'}
              width={160}
              height={160}
              loading="lazy"
              decoding="async"
              className="aspect-square h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
          </div>

          <div className="min-w-0 flex-1 space-y-2 text-center sm:text-left">
            <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#111827] px-3 py-1 text-[11px] font-bold text-[#fde785] dark:bg-[#fde785] dark:text-[#111827]">
                <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{isHi ? 'विशेष आमंत्रण • 100% आपकी कमाई' : 'Special Invite • 100% Yours'}</span>
              </span>
              <span className="inline-flex items-center rounded-full border border-[#111827]/15 bg-white/80 px-2.5 py-0.5 text-[11px] font-bold text-[#111827] dark:border-white/20 dark:bg-white/10 dark:text-[#fde785]">
                {isHi ? '₹ Lifetime Earning' : '₹ Lifetime Earning'}
              </span>
              <span className="inline-flex items-center rounded-full border border-[#111827]/15 bg-white/80 px-2.5 py-0.5 text-[11px] font-bold text-[#111827] dark:border-white/20 dark:bg-white/10 dark:text-[#fde785]">
                {isHi ? '★ Special Mention बैज' : '★ Special Mention Badge'}
              </span>
            </div>

            <h2 className="text-lg font-extrabold leading-snug tracking-tight text-[#111827] dark:text-[#fef3c7] sm:text-[21px]">
              {isHi
                ? 'आदरणीय गुरुजन, मौका है आपके पास… shalasahayak.in पर Contributor बनें!'
                : 'Respected Educators, Here is Your Chance… Become a Contributor on shalasahayak.in!'}
            </h2>

            <p className="max-w-2xl text-[13.5px] font-medium leading-relaxed text-[#27200a] dark:text-[#fde68a]/90 sm:text-[14.5px]">
              {isHi
                ? 'हमें रोज़मर्रा के काम में आने वाले टूल्स के सुझाव दें और पाएँ अपने सुझाए गए टूल्स से Lifetime Earning (100% आपकी)। अप्लाई करें!'
                : 'Suggest practical tools that help in daily school work and earn Lifetime Earnings from your suggested tools (100% yours). Apply now!'}
            </p>
          </div>

          <div className="flex shrink-0 flex-col items-center gap-1.5 sm:items-end">
            <span className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#111827] px-6 text-sm font-extrabold text-white shadow-sm transition-transform duration-150 group-hover:scale-[1.03] group-hover:bg-[#1f2937] dark:bg-[#fde785] dark:text-[#111827]">
              <span>{isHi ? 'अप्लाई करें' : 'Apply Now'}</span>
              <ChevronRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
            </span>
            <span className="text-[11px] font-semibold text-[#451a03]/85 dark:text-[#fde68a]/80">
              {isHi ? 'Google Form + Telegram Invite' : 'Google Form + Telegram Invite'}
            </span>
          </div>
        </a>
      </section>

      {/* =====================================================================
          2. CORE MODULES — 4 Pastel-Tinted Soft-3D Pillar Cards
          ===================================================================== */}
      <section aria-labelledby="core-modules-heading" className="mt-7 sm:mt-8">
        <div className="mb-3.5 flex flex-wrap items-baseline justify-between gap-2">
          <h2
            id="core-modules-heading"
            className="text-base font-bold tracking-tight text-[var(--text-primary)] sm:text-lg"
          >
            {isHi ? 'मुख्य मॉड्यूल' : 'Core Modules'}
          </h2>
          <div className="no-scrollbar flex items-center gap-3 overflow-x-auto text-xs font-medium text-[var(--text-muted)]">
            {secondaryPillars.map((p) => (
              <a
                key={p.slug}
                href={getPillarHref(p.slug)}
                onClick={(e) => {
                  if (isPlainLeftClick(e) && onNavigatePath) {
                    e.preventDefault();
                    onNavigatePath(getPillarHref(p.slug));
                  }
                }}
                className="whitespace-nowrap transition-colors hover:text-[var(--accent-primary)] hover:underline"
              >
                {p.shortTitle[lang]}
              </a>
            ))}
            <span aria-hidden="true" className="hidden sm:inline">·</span>
            <a
              href={getTopicalMapHref()}
              onClick={(e) => {
                if (isPlainLeftClick(e) && onNavigatePath) {
                  e.preventDefault();
                  onNavigatePath(getTopicalMapHref());
                }
              }}
              className="whitespace-nowrap font-semibold text-[var(--accent-primary)] hover:underline"
            >
              {isHi ? 'सभी 7 पिलर →' : 'All 7 Pillars →'}
            </a>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
          {coreModules.map((mod) => (
            <a
              key={mod.slug}
              href={mod.href}
              onClick={(e) => {
                if (isPlainLeftClick(e) && onNavigatePath) {
                  e.preventDefault();
                  onNavigatePath(mod.href);
                }
              }}
              className={`interactive-card-lift group relative flex min-h-[168px] flex-col justify-between overflow-hidden rounded-2xl border p-5 shadow-[0_4px_18px_-8px_rgba(30,41,82,0.08)] ${mod.cardClass}`}
            >
              {/* Soft 3D Illustration anchored neatly on the right */}
              <div className="pointer-events-none absolute -right-1 -top-1 h-28 w-28 overflow-hidden rounded-bl-3xl opacity-95 transition-transform duration-200 ease-out group-hover:-translate-y-0.5 group-hover:scale-105 sm:h-30 sm:w-30 dark:rounded-2xl dark:opacity-90">
                <img
                  src={mod.image}
                  alt={mod.imageAlt}
                  width={120}
                  height={120}
                  loading="eager"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover mix-blend-multiply dark:mix-blend-normal"
                />
              </div>

              <div className="relative z-10 max-w-[68%]">
                <span className={`block text-[11.5px] font-semibold ${mod.badgeClass}`}>
                  {isHi ? mod.badgeHi : mod.badgeEn}
                </span>
                <h3 className="mt-1.5 text-[15.5px] font-bold leading-snug text-[var(--text-primary)] sm:text-[16.5px]">
                  {isHi ? mod.titleHi : mod.titleEn}
                </h3>
              </div>

              <div className="relative z-10 mt-5 flex items-center gap-1.5 text-xs">
                <span className="font-mono-tabular font-semibold text-[var(--text-secondary)]">
                  {mod.pageCount} {isHi ? 'पेज' : 'Pages'}
                </span>
                <span aria-hidden="true" className="text-[var(--text-muted)]">·</span>
                <span className={`font-semibold transition-colors group-hover:underline ${mod.ctaClass}`}>
                  {isHi ? mod.ctaHi : mod.ctaEn}
                </span>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* =====================================================================
          3. MOST POPULAR TOOLS (6 Cards) + RIGHT SIDEBAR (Updates & Quick Links)
          ===================================================================== */}
      <section
        aria-labelledby="most-popular-heading"
        className="mt-7 grid grid-cols-1 items-start gap-5 xl:mt-8 xl:grid-cols-12"
      >
        {/* Left: 6 Vertical Popular Tool Cards */}
        <div className="xl:col-span-9">
          <div className="mb-3.5 flex items-center justify-between gap-2">
            <h2
              id="most-popular-heading"
              className="text-base font-bold tracking-tight text-[var(--text-primary)] sm:text-lg"
            >
              {isHi ? 'सर्वाधिक लोकप्रिय टूल्स' : 'Most Popular Tools'}
            </h2>
            <a
              href={getWorkspaceHref('calculators-hub')}
              onClick={(e) => {
                if (isPlainLeftClick(e)) {
                  e.preventDefault();
                  onOpenWorkspace('calculators-hub');
                }
              }}
              className="inline-flex items-center gap-0.5 text-xs font-semibold text-[var(--accent-primary)] hover:underline"
            >
              <span>{isHi ? 'सभी कैलकुलेटर' : 'All Calculators'}</span>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {popularCards.map((card) => (
              <a
                key={card.toolKey}
                href={card.tool.href}
                onClick={(e) => {
                  if (isPlainLeftClick(e)) {
                    e.preventDefault();
                    openUnifiedTool(card.tool);
                  }
                }}
                className={`interactive-card-lift group flex flex-col justify-between rounded-2xl border bg-[var(--bg-surface)] p-3 text-center shadow-[var(--tile-shadow)] ${card.cardBorder}`}
              >
                <div className="flex flex-col items-center">
                  <div
                    className={`flex h-16 w-16 items-center justify-center rounded-full transition-transform duration-200 ease-out group-hover:-translate-y-0.5 group-hover:scale-105 ${card.iconBg}`}
                  >
                    <RichTileSvg icon={card.tool.icon} className="h-9 w-9" />
                  </div>
                  <h3 className="mt-3 line-clamp-2 min-h-[2.5rem] text-xs font-bold leading-snug text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
                    {isHi ? card.titleHi : card.titleEn}
                  </h3>
                </div>
                <span
                  className={`mt-3 inline-flex h-8 w-full items-center justify-center rounded-full text-[11.5px] font-semibold transition-colors ${card.ctaClass}`}
                >
                  {isHi ? card.ctaHi : card.ctaEn}
                </span>
              </a>
            ))}
          </div>
        </div>

        {/* Right Sidebar: Latest Updates + 2x2 Official Quick Links */}
        <aside className="flex flex-col gap-3.5 sm:grid sm:grid-cols-2 xl:col-span-3 xl:flex xl:flex-col">
          {/* Latest Updates Card */}
          {latestCircular && (
            <a
              href={getCircularHref(latestCircular.id)}
              onClick={(e) => {
                if (isPlainLeftClick(e) && onNavigatePath) {
                  e.preventDefault();
                  onNavigatePath(getCircularHref(latestCircular.id));
                }
              }}
              className="group rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--tile-shadow)] transition-colors hover:border-indigo-300 dark:hover:border-indigo-500/60"
            >
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-rose-500 dark:bg-rose-950/60 dark:text-rose-300">
                  <Activity className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <span className="text-xs font-bold text-[var(--text-primary)]">
                  {isHi ? 'ताजा अपडेट्स' : 'Latest Updates'}
                </span>
              </div>
              <p className="mt-2 line-clamp-2 text-xs font-medium leading-relaxed text-[var(--text-secondary)] group-hover:text-[var(--accent-primary)]">
                {latestCircular.title[lang]}
              </p>
            </a>
          )}

          {/* Quick Links 2x2 Official Portals Card */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--tile-shadow)]">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xs font-bold text-[var(--text-primary)]">
                {isHi ? 'त्वरित लिंक' : 'Quick Links'}
              </h2>
              <a
                href={getPortalsHref()}
                onClick={(e) => {
                  if (isPlainLeftClick(e) && onNavigatePath) {
                    e.preventDefault();
                    onNavigatePath(getPortalsHref());
                  }
                }}
                className="text-[11px] font-semibold text-[var(--accent-primary)] hover:underline"
              >
                {isHi ? 'सभी →' : 'All →'}
              </a>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {quickPortals.map((p) => (
                <a
                  key={p.id}
                  href={p.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-w-0 items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[#f7f9fe] px-2 py-2 text-[11.5px] font-semibold text-[var(--text-primary)] transition-colors hover:border-indigo-300 hover:bg-indigo-50/60 hover:text-[var(--accent-primary)] dark:bg-slate-800/70 dark:hover:bg-indigo-950/50"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-white p-0.5 shadow-2xs ring-1 ring-slate-200/70">
                    <OfficialPortalLogo portalId={p.id} className="h-4.5 w-4.5" />
                  </span>
                  <span className="truncate">{p.name[lang]}</span>
                </a>
              ))}
            </div>
          </div>
        </aside>
      </section>

      {/* =====================================================================
          4. FAVOURITES, TRENDING MARQUEE & QUICK UTILITY SECTIONS
          ===================================================================== */}
      <div className="mt-7 sm:mt-8">
        <PinnedToolsStrip lang={lang} onOpenTool={openUnifiedTool} maxItems={8} compact />
      </div>

      {/* Running Trending Tools Strip — Warm Buttercup highlight inspired by reference "Today's five" */}
      <section
        aria-label={isHi ? 'ट्रेंडिंग टूल्स' : 'Trending Tools'}
        className="buttercup-highlight-card mt-3.5 flex items-center gap-3 rounded-2xl px-3.5 py-2.5 sm:px-4"
      >
        <span className="inline-flex shrink-0 items-center gap-1.5 text-[11.5px] font-bold text-[#111827] dark:text-amber-200">
          <Flame className="h-4 w-4 text-[#b45309] dark:text-amber-300" aria-hidden="true" />
          <span>{isHi ? 'ट्रेंडिंग' : 'Trending'}</span>
        </span>
        <div className="ss-marquee-viewport min-w-0 flex-1 overflow-hidden">
          <div className="ss-marquee-track items-center gap-2">
            {[...TRENDING_TOOLS, ...TRENDING_TOOLS].map((tool, i) => (
              <a
                key={`${tool.key}-${i}`}
                href={tool.href}
                tabIndex={i >= TRENDING_TOOLS.length ? -1 : undefined}
                aria-hidden={i >= TRENDING_TOOLS.length ? true : undefined}
                onClick={(e) => {
                  if (isPlainLeftClick(e)) {
                    e.preventDefault();
                    openUnifiedTool(tool);
                  }
                }}
                title={tool.title[lang]}
                className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[#111827]/12 bg-white/95 px-3 py-1.5 text-[11.5px] font-semibold text-[#111827] whitespace-nowrap transition-colors hover:bg-[#111827] hover:text-white dark:border-amber-200/20 dark:bg-slate-900/75 dark:text-amber-50 dark:hover:bg-amber-200 dark:hover:text-[#111827]"
              >
                <RichTileSvg icon={tool.icon} className="h-4.5 w-4.5 shrink-0" />
                <span>{tool.shortTitle[lang]}</span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Compact Quick Utility Hubs */}
      <section aria-label={isHi ? 'त्वरित अनुभाग' : 'Quick Sections'} className="mt-5">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5 sm:gap-3.5">
          {utilityTiles.map((tile) => (
            <IconTile
              key={tile.id}
              label={tile.label}
              icon={tile.icon}
              tone={tile.tone}
              size="compact"
              href={tile.href}
              onClick={tile.onClick}
            />
          ))}

          {onOpenBackupModal && (
            <button
              type="button"
              onClick={onOpenBackupModal}
              className="interactive-card-lift group relative col-span-2 flex min-h-[124px] w-full flex-col items-center justify-center overflow-hidden rounded-2xl border border-[#e7eaf1] bg-[var(--bg-surface)] px-2.5 py-3.5 text-center shadow-[var(--tile-shadow)] hover:border-[#a8c3f9] sm:col-span-1 sm:min-h-[140px] sm:py-4.5 dark:border-[#232d45] dark:hover:border-blue-700/70"
            >
              <span
                aria-hidden="true"
                className="flex h-14 w-14 items-center justify-center rounded-full bg-[#d3e2fd] transition-transform duration-200 ease-out group-hover:-translate-y-0.5 group-hover:scale-105 dark:bg-[#1a294a] sm:h-16 sm:w-16"
              >
                <DatabaseBackup className="h-7.5 w-7.5 text-[#111827] dark:text-blue-200 sm:h-8.5 sm:w-8.5" />
              </span>
              <span className="mt-2.5 line-clamp-2 min-h-[2.3rem] px-1 text-center text-[12px] font-bold leading-snug text-[var(--text-primary)] group-hover:text-[var(--accent-primary)] sm:mt-3 sm:text-[13px]">
                {isHi ? 'मास्टर डेटा बैकअप' : 'Master Backup'}
              </span>
            </button>
          )}
        </div>
      </section>

      {/* =====================================================================
          5. FULL TOOL DIRECTORY — CATEGORY FILTER BAR + OPERATIONAL GRIDS
          ===================================================================== */}
      <section aria-labelledby="main-dashboard-heading" className="mt-8">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2
            id="main-dashboard-heading"
            className="text-base font-bold tracking-tight text-[var(--text-primary)] sm:text-lg"
          >
            {isHi ? 'सभी टूल्स एवं डैशबोर्ड श्रेणी' : 'All Tools & Modules'}
          </h2>
          <span className="font-mono-tabular text-xs font-semibold text-[var(--text-muted)]">
            {selectedCategory === 'all'
              ? `${totalDashboardTools} ${isHi ? 'टूल्स' : 'tools'}`
              : `${visibleSections[0]?.tools.length ?? 0} ${isHi ? 'टूल्स' : 'tools'}`}
          </span>
        </div>

        {/* Category Filter Tabs — Soft neutral tray with white rounded pills & obsidian active state */}
        <div
          role="tablist"
          aria-label={isHi ? 'श्रेणी अनुसार फ़िल्टर' : 'Filter dashboard tools by category'}
          className="mb-5 flex flex-wrap items-center gap-1.5 rounded-2xl bg-[#f3f4f8] p-2 dark:bg-[#141b2d]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === 'all'}
            onClick={() => setSelectedCategory('all')}
            className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all ${
              selectedCategory === 'all'
                ? 'nav-pill-active border-transparent'
                : 'border-[#e7eaf1] bg-white text-[#111827] hover:border-[#cfd6e3] dark:border-[#232d45] dark:bg-[#1b2438] dark:text-slate-200'
            }`}
          >
            <span>{isHi ? 'सभी' : 'All'}</span>
            <span className="font-mono-tabular text-[10.5px] opacity-80">{totalDashboardTools}</span>
          </button>

          {categorySections.map((sec) => {
            const active = selectedCategory === sec.id;
            return (
              <button
                key={sec.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(sec.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all ${
                  active
                    ? 'nav-pill-active border-transparent'
                    : 'border-[#e7eaf1] bg-white text-[#111827] hover:border-[#cfd6e3] dark:border-[#232d45] dark:bg-[#1b2438] dark:text-slate-200'
                }`}
              >
                <span>{isHi ? sec.hi : sec.en}</span>
                <span className="font-mono-tabular text-[10.5px] opacity-75">{sec.tools.length}</span>
              </button>
            );
          })}
        </div>

        {/* Categorized Tool Grids */}
        <div className="space-y-6">
          {visibleSections.map((sec) => (
            <div key={sec.id}>
              <div className="mb-2.5 flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-1.5">
                <h3 className="flex items-center gap-2 text-xs font-bold text-[var(--text-primary)] sm:text-[13.5px]">
                  <span>{isHi ? sec.hi : sec.en}</span>
                  <span className="font-mono-tabular text-[11px] font-medium text-[var(--text-muted)]">
                    · {sec.tools.length}
                  </span>
                </h3>
                {sec.subdomain ? (
                  <a
                    href={getSubdomainHref(sec.subdomain)}
                    onClick={(e) => {
                      if (isPlainLeftClick(e)) {
                        e.preventDefault();
                        onSelectSubdomain(sec.subdomain!);
                      }
                    }}
                    className="inline-flex items-center gap-0.5 text-[11.5px] font-semibold text-[var(--accent-primary)] hover:underline"
                  >
                    <span>{isHi ? 'डेस्क खोलें' : 'Open Desk'}</span>
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                ) : sec.workspaceHref ? (
                  <a
                    href={getWorkspaceHref(sec.workspaceHref)}
                    onClick={(e) => {
                      if (isPlainLeftClick(e)) {
                        e.preventDefault();
                        onOpenWorkspace(sec.workspaceHref!);
                      }
                    }}
                    className="inline-flex items-center gap-0.5 text-[11.5px] font-semibold text-[var(--accent-primary)] hover:underline"
                  >
                    <span>{isHi ? 'सभी देखें' : 'View All'}</span>
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                ) : null}
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-6">
                {sec.tools.map((tool) => (
                  <IconTile
                    key={tool.key}
                    label={tool.shortTitle[lang]}
                    icon={tool.icon}
                    tone={tool.tone}
                    size="mini"
                    href={tool.href}
                    ariaLabel={tool.title[lang]}
                    pinned={isPinned(tool.key)}
                    onTogglePin={() => togglePin(tool.key)}
                    pinAriaLabel={
                      isPinned(tool.key)
                        ? isHi
                          ? 'अनपिन करें'
                          : 'Unpin'
                        : isHi
                          ? 'पिन करें'
                          : 'Pin'
                    }
                    onClick={() => openUnifiedTool(tool)}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Latest Rule-Cited Guides (Clean 2-col strip pointing to /blog/*) */}
      <section aria-labelledby="suggested-reading-hub-heading" className="mt-8">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2
            id="suggested-reading-hub-heading"
            className="flex items-center gap-1.5 text-sm font-bold text-[var(--text-primary)]"
          >
            <BookOpen className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
            <span>{isHi ? 'नवीनतम विभागीय ब्लॉग एवं गाइड' : 'Latest Rule-Cited Guides'}</span>
          </h2>
          <a
            href={getSubdomainHref('blogs')}
            onClick={(e) => {
              if (isPlainLeftClick(e)) {
                e.preventDefault();
                onSelectSubdomain('blogs');
              }
            }}
            className="inline-flex items-center gap-0.5 text-xs font-semibold text-[var(--accent-primary)] hover:underline"
          >
            <span>{isHi ? 'सभी ब्लॉग' : 'All Blogs'}</span>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {suggestedReading.map((item) => (
            <a
              key={item.id}
              href={item.href}
              onClick={(e) => {
                if (isPlainLeftClick(e) && onNavigatePath) {
                  e.preventDefault();
                  onNavigatePath(item.href);
                }
              }}
              className="group flex items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 shadow-[var(--tile-shadow)] transition-colors hover:border-indigo-300 dark:hover:border-indigo-500/60"
            >
              <span className="truncate text-xs font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-primary)] sm:text-[13px]">
                {item.title}
              </span>
              <span className="flex shrink-0 items-center gap-1 font-mono-tabular text-[11px] text-[var(--text-muted)]">
                <span>{item.meta}</span>
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
