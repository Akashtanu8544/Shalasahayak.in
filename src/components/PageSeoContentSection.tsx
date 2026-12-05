import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FileDown,
  FileText,
  HelpCircle,
  MessageSquarePlus,
  Send,
  ShieldCheck,
  Sparkles,
  ThumbsUp,
  UserCircle2,
} from 'lucide-react';
import { CIRCULARS, GUIDES } from '../data/circularsAndGuides';
import { getPageRichContent, type PageSeedComment } from '../data/pageSeoContent';
import type { BilingualText, Language, SubdomainId } from '../types/portal';
import { exportTablePdf } from '../utils/pdfExport';
import {
  getCircularHref,
  getGuideHref,
  getParentSubdomainId,
  getRouteKey,
  getRoutePath,
  isPlainLeftClick,
  type AppRoute,
} from '../utils/routes';
import { AdSlot } from './AdSlot';
import { SocialShareBar } from './SocialShareBar';

interface SuggestedReadingItem {
  id: string;
  kind: 'guide' | 'circular';
  href: string;
  subdomainId: SubdomainId;
  title: BilingualText;
  summary: BilingualText;
  meta: BilingualText;
}

const RELATED_CATEGORIES: Record<SubdomainId, SubdomainId[]> = {
  main: ['peeo', 'teacher', 'mdm', 'exam', 'incharge', 'shivira'],
  peeo: ['teacher', 'mdm', 'incharge', 'shivira', 'exam'],
  teacher: ['peeo', 'shivira', 'exam', 'mdm', 'incharge'],
  exam: ['shivira', 'teacher', 'peeo', 'incharge', 'mdm'],
  shivira: ['exam', 'peeo', 'teacher', 'incharge', 'mdm'],
  tools: ['peeo', 'exam', 'incharge', 'teacher', 'mdm'],
  useful: ['peeo', 'teacher', 'shivira', 'exam', 'mdm'],
  incharge: ['peeo', 'mdm', 'exam', 'teacher', 'shivira'],
  mdm: ['peeo', 'incharge', 'shivira', 'teacher', 'exam'],
  blogs: ['peeo', 'teacher', 'exam', 'mdm', 'incharge', 'shivira'],
  videos: ['peeo', 'teacher', 'exam', 'incharge', 'mdm', 'shivira'],
};

function getSuggestedReadings(route: AppRoute): SuggestedReadingItem[] {
  const category = getParentSubdomainId(route);
  const neighborList = RELATED_CATEGORIES[category] ?? RELATED_CATEGORIES.main;

  const allItems: SuggestedReadingItem[] = [
    ...GUIDES.map((g) => ({
      id: `guide-${g.id}`,
      kind: 'guide' as const,
      href: getGuideHref(g.slug),
      subdomainId: g.subdomainId,
      title: g.title,
      summary: g.summary,
      meta: {
        en: `${g.readMinutes} min guide · Updated ${g.updatedISO}`,
        hi: `${g.readMinutes} मिनट गाइड · अद्यतन ${g.updatedISO}`,
      },
    })),
    ...CIRCULARS.map((c) => ({
      id: `circular-${c.id}`,
      kind: 'circular' as const,
      href: getCircularHref(c.id),
      subdomainId: c.subdomainId,
      title: c.title,
      summary: c.summary,
      meta: {
        en: `${c.orderNo} · ${c.dateISO}`,
        hi: `${c.orderNo} · ${c.dateISO}`,
      },
    })),
  ];

  // Exclude the active circular or guide itself
  const filtered = allItems.filter((item) => {
    if (route.kind === 'guide' && item.href === getGuideHref(route.slug)) return false;
    if (route.kind === 'circular' && item.href === getCircularHref(route.id)) return false;
    return true;
  });

  const scored = filtered.map((item, idx) => {
    let score = 10;
    if (item.subdomainId === category) {
      score = 100;
    } else {
      const neighborIdx = neighborList.indexOf(item.subdomainId);
      if (neighborIdx !== -1) {
        score = 70 - neighborIdx * 8;
      }
    }
    // Slight variety bonus so guides and circulars mix cleanly
    return { item, score, idx };
  });

  scored.sort((a, b) => b.score - a.score || a.idx - b.idx);
  return scored.slice(0, 3).map((entry) => entry.item);
}

interface UserCommentItem {
  id: string;
  author: string;
  role: string;
  district: string;
  category: 'suggestion' | 'question' | 'feedback';
  dateISO: string;
  text: string;
  helpful: number;
  replies?: Array<{ id: string; author: string; text: string; dateISO: string }>;
}

interface PageSeoContentSectionProps {
  route: AppRoute;
  lang: Language;
  onNavigatePath: (href: string) => void;
}

const STORAGE_PREFIX = 'shalasahayak_comments_v1_';

function loadUserComments(pageKey: string): UserCommentItem[] {
  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}${pageKey}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveUserComments(pageKey: string, items: UserCommentItem[]): void {
  try {
    localStorage.setItem(`${STORAGE_PREFIX}${pageKey}`, JSON.stringify(items.slice(0, 60)));
  } catch {
    // Ignore storage quota errors
  }
}

const ROLE_OPTIONS = [
  { en: 'Teacher (L1 / L2)', hi: 'अध्यापक (लेवल-1 / 2)' },
  { en: 'Senior Teacher (Grade II)', hi: 'वरिष्ठ अध्यापक' },
  { en: 'Lecturer / School व्याख्याता', hi: 'व्याख्याता (प्रथम श्रेणी)' },
  { en: 'PEEO / Principal / HM', hi: 'पीईईओ / प्रधानाचार्य / संस्थाप्रधान' },
  { en: 'UDC / LDC / Computer In-charge', hi: 'लिपिक / शालादर्पण प्रभारी' },
];

export function PageSeoContentSection({
  route,
  lang,
  onNavigatePath,
}: PageSeoContentSectionProps) {
  const pageKey = getRouteKey(route);
  const pagePath = getRoutePath(route);
  const content = getPageRichContent(route);
  const suggestedReadings = useMemo(() => getSuggestedReadings(route), [route]);

  // Comments state (persisted per page in localStorage)
  const [userComments, setUserComments] = useState<UserCommentItem[]>(() =>
    loadUserComments(pageKey)
  );
  const [authorName, setAuthorName] = useState('');
  const [authorRole, setAuthorRole] = useState(ROLE_OPTIONS[0][lang]);
  const [district, setDistrict] = useState('');
  const [category, setCategory] = useState<'suggestion' | 'question' | 'feedback'>('suggestion');
  const [commentBody, setCommentBody] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [formError, setFormError] = useState('');
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});
  const [replyTargetId, setReplyTargetId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [replyAuthor, setReplyAuthor] = useState('');

  // FAQ accordion state (first 2 open by default for immediate crawlability & UX)
  const [openFaqIndices, setOpenFaqIndices] = useState<Record<number, boolean>>({ 0: true, 1: true });

  useEffect(() => {
    setUserComments(loadUserComments(pageKey));
    setOpenFaqIndices({ 0: true, 1: true });
    setSubmitSuccess(false);
    setFormError('');
    setReplyTargetId(null);
  }, [pageKey]);

  useEffect(() => {
    setAuthorRole(ROLE_OPTIONS[0][lang]);
  }, [lang]);

  const fullShareUrl =
    typeof window !== 'undefined' && window.location.origin.startsWith('http')
      ? `${window.location.origin}${pagePath}`
      : `https://shalasahayak.in${pagePath}`;

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = authorName.trim();
    const trimmedBody = commentBody.trim();

    if (trimmedName.length < 2) {
      setFormError(
        lang === 'hi'
          ? 'कृपया अपना नाम (कम से कम 2 अक्षर) दर्ज करें।'
          : 'Please enter your name (at least 2 characters).'
      );
      return;
    }
    if (trimmedBody.length < 8) {
      setFormError(
        lang === 'hi'
          ? 'कृपया स्पष्ट सुझाव या प्रश्न (कम से कम 8 अक्षर) लिखें।'
          : 'Please write a clear suggestion, question, or comment (at least 8 characters).'
      );
      return;
    }

    const newItem: UserCommentItem = {
      id: `usr-${Date.now()}`,
      author: trimmedName.slice(0, 60),
      role: authorRole.trim() || ROLE_OPTIONS[0][lang],
      district: district.trim().slice(0, 40),
      category,
      dateISO: new Date().toISOString().slice(0, 10),
      text: trimmedBody.slice(0, 1000),
      helpful: 1,
      replies: [],
    };

    const next = [newItem, ...userComments];
    setUserComments(next);
    saveUserComments(pageKey, next);
    setAuthorName('');
    setDistrict('');
    setCommentBody('');
    setFormError('');
    setSubmitSuccess(true);
    setTimeout(() => setSubmitSuccess(false), 3500);
  };

  const handleToggleLike = (id: string) => {
    setLikedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleAddReply = (targetId: string) => {
    const cleanReply = replyText.trim();
    if (cleanReply.length < 3) return;
    const cleanAuthor = replyAuthor.trim() || (lang === 'hi' ? 'शिक्षक साथी' : 'Colleague');

    const existsInUser = userComments.some((c) => c.id === targetId);
    if (existsInUser) {
      const next = userComments.map((c) =>
        c.id === targetId
          ? {
              ...c,
              replies: [
                ...(c.replies ?? []),
                {
                  id: `rep-${Date.now()}`,
                  author: cleanAuthor.slice(0, 50),
                  text: cleanReply.slice(0, 600),
                  dateISO: new Date().toISOString().slice(0, 10),
                },
              ],
            }
          : c
      );
      setUserComments(next);
      saveUserComments(pageKey, next);
    } else {
      // Reply to a seed comment -> save as a referenced follow-up comment in userComments
      const seedRef = content.seedComments.find((s) => s.id === targetId);
      const next: UserCommentItem[] = [
        {
          id: `usr-${Date.now()}`,
          author: cleanAuthor.slice(0, 50),
          role: lang === 'hi' ? 'शिक्षक उत्तर' : 'Community Reply',
          district: '',
          category: 'feedback',
          dateISO: new Date().toISOString().slice(0, 10),
          text: seedRef ? `@${seedRef.author}: ${cleanReply.slice(0, 600)}` : cleanReply.slice(0, 600),
          helpful: 1,
        },
        ...userComments,
      ];
      setUserComments(next);
      saveUserComments(pageKey, next);
    }
    setReplyText('');
    setReplyAuthor('');
    setReplyTargetId(null);
  };

  const toggleFaq = (idx: number) => {
    setOpenFaqIndices((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const expandAllFaqs = () => {
    const allOpen: Record<number, boolean> = {};
    content.faqs.forEach((_, idx) => {
      allOpen[idx] = true;
    });
    setOpenFaqIndices(allOpen);
  };

  const handleExportBlogPdf = () => {
    exportTablePdf({
      title: content.blogHeadline.en,
      subtitle: `Permanent URL: ${fullShareUrl} | Updated: ${content.updatedISO}`,
      columns: ['Section / Step', 'Detailed Guidance'],
      rows: [
        ['Overview', content.overviewParagraphs.en.join(' ')],
        ...content.steps.map((s) => [s.heading.en, s.body.en]),
        ...content.faqs.map((f, i) => [`FAQ ${i + 1}: ${f.question.en}`, f.answer.en]),
      ],
      notes: content.rulesAndNotes.en,
      signatures: [],
      orientation: 'portrait',
      fileName: `${pageKey.replace(/[^a-z0-9-]+/gi, '-')}-guide.pdf`,
    });
  };

  const categoryLabel = (cat: 'suggestion' | 'question' | 'feedback') => {
    if (cat === 'suggestion') return lang === 'hi' ? 'सुझाव' : 'Suggestion';
    if (cat === 'question') return lang === 'hi' ? 'प्रश्न' : 'Question';
    return lang === 'hi' ? 'प्रतिक्रिया' : 'Feedback';
  };

  const categoryStyle = (cat: 'suggestion' | 'question' | 'feedback') => {
    if (cat === 'suggestion') {
      return 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/50 dark:text-amber-200';
    }
    if (cat === 'question') {
      return 'border-sky-200 bg-sky-50 text-sky-800 dark:border-sky-800/60 dark:bg-sky-950/50 dark:text-sky-200';
    }
    return 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/50 dark:text-emerald-200';
  };

  const mergedComments: Array<{
    id: string;
    author: string;
    role: string;
    district: string;
    category: 'suggestion' | 'question' | 'feedback';
    dateISO: string;
    text: string;
    helpful: number;
    isUser: boolean;
    replies?: UserCommentItem['replies'];
  }> = [
    ...userComments.map((c) => ({ ...c, isUser: true })),
    ...content.seedComments.map((s: PageSeedComment) => ({
      id: s.id,
      author: s.author,
      role: s.role[lang],
      district: s.district,
      category: s.category,
      dateISO: s.dateISO,
      text: s.text[lang],
      helpful: s.helpful,
      isUser: false,
      replies: [],
    })),
  ];

  return (
    <div className="w-full px-3 pb-10 sm:px-5 lg:px-6">
      {/* 1. Social Share Bar (WhatsApp & Telegram) */}
      <div className="mt-6">
        <SocialShareBar
          title={content.seoTitle[lang]}
          url={fullShareUrl}
          lang={lang}
        />
      </div>

      {/* Quick Related Internal .html Links */}
      {content.relatedLinks.length > 0 && (
        <nav
          aria-label={lang === 'hi' ? 'संबंधित पृष्ठ' : 'Related Pages'}
          className="mt-4 flex flex-wrap items-center gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 shadow-[var(--tile-shadow)] sm:px-5"
        >
          <span className="text-[11px] font-semibold text-[var(--text-muted)]">
            {lang === 'hi' ? 'संबंधित पृष्ठ:' : 'Related Pages:'}
          </span>
          {content.relatedLinks.map((rel) => (
            <a
              key={rel.href}
              href={rel.href}
              onClick={(e) => {
                if (isPlainLeftClick(e)) {
                  e.preventDefault();
                  onNavigatePath(rel.href);
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
            >
              <span className="font-mono-tabular text-[10px] font-semibold text-[var(--accent-heritage)]">
                {rel.tag[lang]}
              </span>
              <span>{rel.label[lang]}</span>
            </a>
          ))}
        </nav>
      )}

      {/* 2. Dynamic Suggested Reading (3 Category-Matched Guides & Circulars) */}
      {suggestedReadings.length > 0 && (
        <section
          id="suggested-reading"
          aria-labelledby="suggested-reading-heading"
          className="mt-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)] sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3.5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-700 dark:bg-sky-950/70 dark:text-sky-300">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h2
                  id="suggested-reading-heading"
                  className="text-base font-bold tracking-tight text-[var(--text-primary)] sm:text-lg"
                >
                  {lang === 'hi'
                    ? 'सुझाई गई पठन सामग्री (Suggested Reading)'
                    : 'Suggested Reading — Guides & Circulars'}
                </h2>
                <p className="text-xs text-[var(--text-muted)]">
                  {lang === 'hi'
                    ? 'इस श्रेणी से संबंधित 3 उपयोगी विभागीय परिपत्र और चरणबद्ध मार्गदर्शिकाएँ'
                    : '3 relevant Rajasthan Education Department guides and circulars matched to this category'}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
            {suggestedReadings.map((item) => (
              <a
                key={item.id}
                href={item.href}
                onClick={(e) => {
                  if (isPlainLeftClick(e)) {
                    e.preventDefault();
                    onNavigatePath(item.href);
                  }
                }}
                className="group flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 transition-all hover:border-[var(--accent-primary)] hover:shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                        item.kind === 'guide'
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/60 dark:text-emerald-200'
                          : 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/60 dark:text-amber-200'
                      }`}
                    >
                      {item.kind === 'guide' ? (
                        <BookOpen className="h-3 w-3" aria-hidden="true" />
                      ) : (
                        <FileText className="h-3 w-3" aria-hidden="true" />
                      )}
                      {item.kind === 'guide'
                        ? lang === 'hi'
                          ? 'गाइड'
                          : 'Guide'
                        : lang === 'hi'
                          ? 'परिपत्र'
                          : 'Circular'}
                    </span>
                    <span className="truncate font-mono-tabular text-[10px] text-[var(--text-muted)]">
                      {item.meta[lang]}
                    </span>
                  </div>

                  <h3 className="mt-2.5 text-sm font-bold leading-snug text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
                    {item.title[lang]}
                  </h3>
                  <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {item.summary[lang]}
                  </p>
                </div>

                <span className="mt-3.5 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-primary)]">
                  <span>{lang === 'hi' ? 'पूरा पढ़ें' : 'Read Full Page'}</span>
                  <ArrowRight
                    className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </a>
            ))}
          </div>
        </section>
      )}

      {/* CLS-Safe In-Content AdSense Slot */}
      <AdSlot slotId={`shalasahayak-content-${pageKey.replace(/[^a-z0-9]/gi, '-')}-01`} lang={lang} />

      {/* 2. Interactive Suggestion & Comments Section */}
      <section
        id="comments-suggestions"
        aria-labelledby="comments-heading"
        className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)] sm:p-7"
      >
        <div className="flex flex-col gap-2 border-b border-[var(--border-subtle)] pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300">
              <MessageSquarePlus className="h-4.5 w-4.5" aria-hidden="true" />
            </span>
            <div>
              <h2
                id="comments-heading"
                className="text-base font-bold tracking-tight text-[var(--text-primary)] sm:text-lg"
              >
                {lang === 'hi'
                  ? 'सुझाव एवं टिप्पणी अनुभाग (Suggestions & Comments)'
                  : 'Suggestions, Questions & Teacher Comments'}
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                {lang === 'hi'
                  ? 'कोई प्रश्न पूछें, नए टूल का सुझाव दें या राजस्थान के अन्य शिक्षकों के साथ अपना अनुभव साझा करें।'
                  : 'Ask a question, suggest a new feature or rate update, or share your feedback with Rajasthan school colleagues.'}
              </p>
            </div>
          </div>
          <span className="self-start rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 font-mono-tabular text-xs font-semibold text-[var(--text-secondary)] sm:self-center">
            {mergedComments.length} {lang === 'hi' ? 'टिप्पणियाँ' : 'Comments'}
          </span>
        </div>

        {/* New Comment / Suggestion Form */}
        <form onSubmit={handleAddComment} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
            <label className="block">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">
                {lang === 'hi' ? 'आपका नाम *' : 'Your Name *'}
              </span>
              <input
                type="text"
                required
                maxLength={60}
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder={lang === 'hi' ? 'उदा. महेंद्र सिंह राठौड़' : 'e.g. Mahendra Singh'}
                className="mt-1 h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">
                {lang === 'hi' ? 'पदनाम (Post)' : 'Role / Designation'}
              </span>
              <select
                value={authorRole}
                onChange={(e) => setAuthorRole(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
              >
                {ROLE_OPTIONS.map((opt) => (
                  <option key={opt.en} value={opt[lang]}>
                    {opt[lang]}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">
                {lang === 'hi' ? 'जिला (वैकल्पिक)' : 'District (Optional)'}
              </span>
              <input
                type="text"
                maxLength={40}
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                placeholder={lang === 'hi' ? 'उदा. जयपुर / जोधपुर' : 'e.g. Jaipur / Jodhpur'}
                className="mt-1 h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">
                {lang === 'hi' ? 'श्रेणी (Category)' : 'Type'}
              </span>
              <select
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as 'suggestion' | 'question' | 'feedback')
                }
                className="mt-1 h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
              >
                <option value="suggestion">{lang === 'hi' ? 'सुझाव (Suggestion)' : 'Suggestion'}</option>
                <option value="question">{lang === 'hi' ? 'प्रश्न / सहायता (Question)' : 'Question / Help'}</option>
                <option value="feedback">{lang === 'hi' ? 'प्रतिक्रिया (Feedback)' : 'Feedback'}</option>
              </select>
            </label>
          </div>

          <label className="block">
            <span className="text-xs font-semibold text-[var(--text-secondary)]">
              {lang === 'hi' ? 'आपका सुझाव या टिप्पणी *' : 'Your Suggestion, Question or Comment *'}
            </span>
            <textarea
              required
              rows={3}
              maxLength={1000}
              value={commentBody}
              onChange={(e) => setCommentBody(e.target.value)}
              placeholder={
                lang === 'hi'
                  ? 'यहाँ लिखें — जैसे किसी नियम में अद्यतन, नया कॉलम या PDF प्रारूप का सुझाव...'
                  : 'Write here — e.g. a new Rajasthan Education rule update, PDF column suggestion, or question...'
              }
              className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
            />
          </label>

          {formError && (
            <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
              {formError}
            </p>
          )}
          {submitSuccess && (
            <p
              role="status"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400"
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              {lang === 'hi'
                ? 'आपकी टिप्पणी सफलतापूर्वक जोड़ दी गई है!'
                : 'Your comment/suggestion has been posted!'}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-[11px] text-[var(--text-muted)]">
              {lang === 'hi'
                ? 'गोपनीयता नोट: टिप्पणी में कभी भी पासवर्ड, OTP या व्यक्तिगत मोबाइल नंबर न लिखें।'
                : 'Privacy reminder: Never include passwords, OTPs, or private phone numbers in public comments.'}
            </p>
            <button
              type="submit"
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-5 text-xs font-bold text-white transition-colors hover:bg-[var(--accent-primary-hover)] dark:text-slate-950"
            >
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{lang === 'hi' ? 'सुझाव / टिप्पणी पोस्ट करें' : 'Post Comment / Suggestion'}</span>
            </button>
          </div>
        </form>

        {/* Comments List */}
        <div className="mt-6 space-y-3 border-t border-[var(--border-subtle)] pt-5">
          {mergedComments.map((item) => {
            const liked = Boolean(likedIds[item.id]);
            const displayHelpful = item.helpful + (liked ? 1 : 0);
            return (
              <article
                key={item.id}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <UserCircle2 className="h-5 w-5 text-[var(--accent-primary)]" aria-hidden="true" />
                    <span className="text-sm font-semibold text-[var(--text-primary)]">
                      {item.author}
                    </span>
                    <span className="text-xs text-[var(--text-muted)]">
                      · {item.role}
                      {item.district ? ` (${item.district})` : ''}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${categoryStyle(
                        item.category
                      )}`}
                    >
                      {categoryLabel(item.category)}
                    </span>
                    <time
                      dateTime={item.dateISO}
                      className="font-mono-tabular text-[11px] text-[var(--text-muted)]"
                    >
                      {item.dateISO}
                    </time>
                  </div>
                </div>

                <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {item.text}
                </p>

                <div className="mt-3 flex items-center gap-4 text-xs">
                  <button
                    type="button"
                    onClick={() => handleToggleLike(item.id)}
                    className={`inline-flex items-center gap-1.5 font-medium transition-colors ${
                      liked
                        ? 'text-[var(--accent-primary)]'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <ThumbsUp className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {lang === 'hi' ? 'उपयोगी' : 'Helpful'} ({displayHelpful})
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setReplyTargetId((prev) => (prev === item.id ? null : item.id))
                    }
                    className="font-medium text-[var(--text-muted)] hover:text-[var(--accent-primary)]"
                  >
                    {lang === 'hi' ? 'उत्तर दें' : 'Reply'}
                  </button>
                </div>

                {replyTargetId === item.id && (
                  <div className="mt-3 flex flex-col gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 sm:flex-row">
                    <input
                      type="text"
                      value={replyAuthor}
                      onChange={(e) => setReplyAuthor(e.target.value)}
                      placeholder={lang === 'hi' ? 'आपका नाम' : 'Your name'}
                      className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs text-[var(--text-primary)] sm:w-40"
                    />
                    <input
                      type="text"
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder={lang === 'hi' ? 'अपना उत्तर लिखें...' : 'Write your reply...'}
                      className="h-9 flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs text-[var(--text-primary)]"
                    />
                    <button
                      type="button"
                      onClick={() => handleAddReply(item.id)}
                      className="h-9 rounded-lg bg-[var(--accent-primary)] px-3.5 text-xs font-semibold text-white dark:text-slate-950"
                    >
                      {lang === 'hi' ? 'भेजें' : 'Post'}
                    </button>
                  </div>
                )}

                {item.replies && item.replies.length > 0 && (
                  <div className="mt-3 space-y-2 border-l-2 border-[var(--accent-primary)]/35 pl-3.5">
                    {item.replies.map((rep) => (
                      <div key={rep.id} className="text-xs">
                        <span className="font-semibold text-[var(--text-primary)]">
                          {rep.author}
                        </span>
                        <span className="ml-2 font-mono-tabular text-[10px] text-[var(--text-muted)]">
                          {rep.dateISO}
                        </span>
                        <p className="mt-0.5 text-[var(--text-secondary)]">{rep.text}</p>
                      </div>
                    ))}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>

      {/* 3. Frequently Asked Questions (FAQ) Section — Paired with FAQPage JSON-LD */}
      <section
        id="page-faq"
        aria-labelledby="faq-heading"
        className="mt-7 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)] sm:p-7"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700 dark:bg-amber-950/70 dark:text-amber-300">
              <HelpCircle className="h-4.5 w-4.5" aria-hidden="true" />
            </span>
            <div>
              <h2
                id="faq-heading"
                className="text-base font-bold tracking-tight text-[var(--text-primary)] sm:text-lg"
              >
                {lang === 'hi'
                  ? 'अक्सर पूछे जाने वाले प्रश्न (FAQ)'
                  : 'Frequently Asked Questions (FAQ)'}
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                {lang === 'hi'
                  ? 'राजस्थान शिक्षा विभाग नियमों, डेटा सुरक्षा और PDF प्रिंट से जुड़े प्रमुख उत्तर।'
                  : 'Clear answers on Rajasthan Education Department rules, local data privacy, and PDF exports.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={expandAllFaqs}
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--accent-primary)]"
          >
            {lang === 'hi' ? 'सभी उत्तर खोलें' : 'Expand All'}
          </button>
        </div>

        <div className="mt-4 divide-y divide-[var(--border-subtle)]">
          {content.faqs.map((faq, idx) => {
            const isOpen = Boolean(openFaqIndices[idx]);
            return (
              <div key={idx} className="py-3.5">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => toggleFaq(idx)}
                  className="flex w-full items-start justify-between gap-4 text-left"
                >
                  <h3 className="text-sm font-semibold leading-snug text-[var(--text-primary)] sm:text-[15px]">
                    <span className="mr-2 font-mono-tabular text-xs font-bold text-[var(--accent-heritage)]">
                      Q{idx + 1}.
                    </span>
                    {faq.question[lang]}
                  </h3>
                  <span className="mt-0.5 shrink-0 text-[var(--text-muted)]">
                    {isOpen ? (
                      <ChevronUp className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-4 w-4" aria-hidden="true" />
                    )}
                  </span>
                </button>
                {isOpen && (
                  <p className="mt-2.5 pl-7 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {faq.answer[lang]}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Complete Step-by-Step Blog & Detailed Editorial Guide (AdSense-Ready Long-Form Content) */}
      <article
        id="step-by-step-blog"
        aria-labelledby="blog-guide-heading"
        className="mt-7 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)] sm:p-8"
      >
        <header className="flex flex-col gap-3 border-b border-[var(--border-subtle)] pb-5 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
              <span className="inline-flex items-center gap-1 font-semibold text-[var(--accent-primary)]">
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                {lang === 'hi' ? 'संपूर्ण चरणबद्ध ब्लॉग गाइड' : 'Complete Step-by-Step Blog Guide'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {content.readMinutes} {lang === 'hi' ? 'मिनट पढ़ें' : 'min read'}
              </span>
              <span aria-hidden="true">·</span>
              <time dateTime={content.updatedISO} className="font-mono-tabular">
                {lang === 'hi' ? 'अद्यतन:' : 'Updated:'} {content.updatedISO}
              </time>
            </div>
            <h2
              id="blog-guide-heading"
              className="mt-2 text-lg font-bold leading-snug tracking-tight text-[var(--text-primary)] sm:text-2xl"
            >
              {content.blogHeadline[lang]}
            </h2>
          </div>

          <button
            type="button"
            onClick={handleExportBlogPdf}
            className="inline-flex h-9 shrink-0 items-center gap-1.5 self-start rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
          >
            <FileDown className="h-4 w-4" aria-hidden="true" />
            <span>{lang === 'hi' ? 'गाइड PDF डाउनलोड' : 'Save Guide PDF'}</span>
          </button>
        </header>

        {/* Overview Paragraphs */}
        <div className="mt-5 space-y-4 text-[15px] leading-7 text-[var(--text-secondary)]">
          {content.overviewParagraphs[lang].map((para, idx) => (
            <p key={idx}>{para}</p>
          ))}
        </div>

        {/* Prerequisites Box */}
        <div className="mt-6 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 sm:p-5">
          <h3 className="text-sm font-bold text-[var(--text-primary)]">
            {lang === 'hi'
              ? 'आवश्यक दस्तावेज़ एवं पूर्व-तैयारी (Prerequisites)'
              : 'What You Need Before Starting (Prerequisites)'}
          </h3>
          <ul className="mt-3 space-y-2 text-sm leading-relaxed text-[var(--text-secondary)]">
            {content.prerequisites[lang].map((req, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-primary)]"
                  aria-hidden="true"
                />
                <span>{req}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Numbered Step-by-Step Walkthrough */}
        <div className="mt-7">
          <h3 className="text-base font-bold text-[var(--text-primary)]">
            {lang === 'hi'
              ? 'विस्तृत चरणबद्ध प्रक्रिया (Step-by-Step Walkthrough)'
              : 'Detailed Step-by-Step Walkthrough'}
          </h3>
          <ol className="mt-4 space-y-4">
            {content.steps.map((step, idx) => (
              <li
                key={idx}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/70 p-4 sm:p-5"
              >
                <div className="flex items-start gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-primary)] font-mono-tabular text-xs font-bold text-white dark:text-slate-950">
                    {idx + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h4 className="text-sm font-bold text-[var(--text-primary)] sm:text-[15px]">
                      {step.heading[lang]}
                    </h4>
                    <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                      {step.body[lang]}
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>

        {/* Departmental Rules & Verification Notice */}
        <div className="mt-7 rounded-xl border border-emerald-200/80 bg-emerald-50/55 p-4 dark:border-emerald-900/60 dark:bg-emerald-950/35 sm:p-5">
          <h3 className="flex items-center gap-2 text-sm font-bold text-emerald-900 dark:text-emerald-200">
            <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
            {lang === 'hi'
              ? 'राजस्थान विभागीय नियम एवं महत्वपूर्ण सत्यापन निर्देश'
              : 'Rajasthan Department Rules & Important Verification Notes'}
          </h3>
          <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-emerald-950/85 dark:text-emerald-100/85">
            {content.rulesAndNotes[lang].map((rule, idx) => (
              <li key={idx}>{rule}</li>
            ))}
          </ul>
        </div>
      </article>

      {/* Bottom CLS-Safe AdSense Slot */}
      <AdSlot slotId={`shalasahayak-content-${pageKey.replace(/[^a-z0-9]/gi, '-')}-02`} lang={lang} />
    </div>
  );
}
