import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Loader2,
  MessageSquarePlus,
  Send,
  ThumbsUp,
  UserCircle2,
} from 'lucide-react';
import type { PageSeedComment } from '../data/pageSeoContent';
import type { Language } from '../types/portal';

interface CommentReply {
  id: string;
  author: string;
  text: string;
  dateISO: string;
}

interface StoredCommentItem {
  id: string;
  author: string;
  role: string;
  district: string;
  category: 'suggestion' | 'question' | 'feedback';
  dateISO: string;
  text: string;
  helpful: number;
  replies?: CommentReply[];
}

export interface LazyCommentsWidgetProps {
  pageKey: string;
  lang: Language;
  seedComments: PageSeedComment[];
}

const STORAGE_PREFIX = 'shalasahayak_comments_v2_';

const ROLE_OPTIONS = [
  { en: 'Teacher (L1 / L2)', hi: 'अध्यापक (लेवल-1 / 2)' },
  { en: 'Senior Teacher (Grade II)', hi: 'वरिष्ठ अध्यापक' },
  { en: 'Lecturer / School व्याख्याता', hi: 'व्याख्याता (प्रथम श्रेणी)' },
  { en: 'PEEO / Principal / HM', hi: 'पीईईओ / प्रधानाचार्य / संस्थाप्रधान' },
  { en: 'UDC / LDC / Computer In-charge', hi: 'लिपिक / शालादर्पण प्रभारी' },
];

function loadLocalComments(pageKey: string): StoredCommentItem[] {
  try {
    const raw =
      localStorage.getItem(`${STORAGE_PREFIX}${pageKey}`) ||
      localStorage.getItem(`shalasahayak_comments_v1_${pageKey}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveLocalComments(pageKey: string, items: StoredCommentItem[]): void {
  try {
    localStorage.setItem(`${STORAGE_PREFIX}${pageKey}`, JSON.stringify(items.slice(0, 60)));
  } catch {
    // Ignore storage quota errors
  }
}

export default function LazyCommentsWidget({
  pageKey,
  lang,
  seedComments,
}: LazyCommentsWidgetProps) {
  const [comments, setComments] = useState<StoredCommentItem[]>(() => loadLocalComments(pageKey));
  const [loadingRemote, setLoadingRemote] = useState(true);
  const [submitting, setSubmitting] = useState(false);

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

  useEffect(() => {
    setAuthorRole(ROLE_OPTIONS[0][lang]);
  }, [lang]);

  useEffect(() => {
    let cancelled = false;
    setLoadingRemote(true);
    setSubmitSuccess(false);
    setFormError('');
    setReplyTargetId(null);

    const localFallback = loadLocalComments(pageKey);
    setComments(localFallback);

    fetch(`/api/comments?pageKey=${encodeURIComponent(pageKey)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data || !Array.isArray(data.comments)) return;
        const remoteList = data.comments as StoredCommentItem[];
        // Merge remote comments with any unsynced local-only entries
        const remoteIds = new Set(remoteList.map((c) => c.id));
        const merged = [
          ...remoteList,
          ...localFallback.filter((c) => !remoteIds.has(c.id) && !c.id.startsWith('srv-')),
        ];
        setComments(merged);
        saveLocalComments(pageKey, merged);
      })
      .catch(() => {
        // Offline or static-only preview: local cache already loaded
      })
      .finally(() => {
        if (!cancelled) setLoadingRemote(false);
      });

    return () => {
      cancelled = true;
    };
  }, [pageKey]);

  const handleAddComment = async (e: React.FormEvent) => {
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

    setSubmitting(true);
    setFormError('');

    const payload = {
      pageKey,
      author: trimmedName.slice(0, 60),
      role: (authorRole.trim() || ROLE_OPTIONS[0][lang]).slice(0, 60),
      district: district.trim().slice(0, 40),
      category,
      text: trimmedBody.slice(0, 1000),
    };

    try {
      const response = await fetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      let savedItem: StoredCommentItem;
      if (response.ok) {
        const data = await response.json();
        savedItem = data.comment as StoredCommentItem;
      } else {
        savedItem = {
          id: `usr-${Date.now()}`,
          author: payload.author,
          role: payload.role,
          district: payload.district,
          category: payload.category,
          dateISO: new Date().toISOString().slice(0, 10),
          text: payload.text,
          helpful: 1,
          replies: [],
        };
      }

      const next = [savedItem, ...comments];
      setComments(next);
      saveLocalComments(pageKey, next);
      setAuthorName('');
      setDistrict('');
      setCommentBody('');
      setSubmitSuccess(true);
      setTimeout(() => setSubmitSuccess(false), 3500);
    } catch {
      const fallbackItem: StoredCommentItem = {
        id: `usr-${Date.now()}`,
        author: payload.author,
        role: payload.role,
        district: payload.district,
        category: payload.category,
        dateISO: new Date().toISOString().slice(0, 10),
        text: payload.text,
        helpful: 1,
        replies: [],
      };
      const next = [fallbackItem, ...comments];
      setComments(next);
      saveLocalComments(pageKey, next);
      setAuthorName('');
      setDistrict('');
      setCommentBody('');
      setSubmitSuccess(true);
      setTimeout(() => setSubmitSuccess(false), 3500);
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleLike = (id: string) => {
    const nextLiked = !likedIds[id];
    setLikedIds((prev) => ({ ...prev, [id]: nextLiked }));

    if (id.startsWith('srv-')) {
      fetch(`/api/comments/${encodeURIComponent(id)}/helpful`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pageKey, delta: nextLiked ? 1 : -1 }),
      }).catch(() => {
        // Optimistic UI remains active
      });
    }
  };

  const handleAddReply = async (targetId: string) => {
    const cleanReply = replyText.trim();
    if (cleanReply.length < 3) return;
    const cleanAuthor = (replyAuthor.trim() || (lang === 'hi' ? 'शिक्षक साथी' : 'Colleague')).slice(
      0,
      50
    );

    const existsInSaved = comments.some((c) => c.id === targetId);
    if (existsInSaved) {
      let createdReply: CommentReply = {
        id: `rep-${Date.now()}`,
        author: cleanAuthor,
        text: cleanReply.slice(0, 600),
        dateISO: new Date().toISOString().slice(0, 10),
      };

      if (targetId.startsWith('srv-')) {
        try {
          const res = await fetch(`/api/comments/${encodeURIComponent(targetId)}/reply`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              pageKey,
              author: cleanAuthor,
              text: cleanReply.slice(0, 600),
            }),
          });
          if (res.ok) {
            const data = await res.json();
            if (data?.reply) createdReply = data.reply as CommentReply;
          }
        } catch {
          // Fallback to local optimistic reply
        }
      }

      const next = comments.map((c) =>
        c.id === targetId ? { ...c, replies: [...(c.replies ?? []), createdReply] } : c
      );
      setComments(next);
      saveLocalComments(pageKey, next);
    } else {
      const seedRef = seedComments.find((s) => s.id === targetId);
      const replyPayload = {
        pageKey,
        author: cleanAuthor,
        role: lang === 'hi' ? 'शिक्षक उत्तर' : 'Community Reply',
        district: '',
        category: 'feedback' as const,
        text: seedRef ? `@${seedRef.author}: ${cleanReply.slice(0, 600)}` : cleanReply.slice(0, 600),
      };

      let savedReplyComment: StoredCommentItem = {
        id: `usr-${Date.now()}`,
        author: replyPayload.author,
        role: replyPayload.role,
        district: '',
        category: 'feedback',
        dateISO: new Date().toISOString().slice(0, 10),
        text: replyPayload.text,
        helpful: 1,
        replies: [],
      };

      try {
        const res = await fetch('/api/comments', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(replyPayload),
        });
        if (res.ok) {
          const data = await res.json();
          if (data?.comment) savedReplyComment = data.comment as StoredCommentItem;
        }
      } catch {
        // Keep local fallback
      }

      const next = [savedReplyComment, ...comments];
      setComments(next);
      saveLocalComments(pageKey, next);
    }

    setReplyText('');
    setReplyAuthor('');
    setReplyTargetId(null);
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

  const mergedComments = [
    ...comments.map((c) => ({ ...c, isUser: true })),
    ...seedComments.map((s) => ({
      id: s.id,
      author: s.author,
      role: s.role[lang],
      district: s.district,
      category: s.category,
      dateISO: s.dateISO,
      text: s.text[lang],
      helpful: s.helpful,
      isUser: false,
      replies: [] as CommentReply[],
    })),
  ];

  return (
    <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)] sm:p-7">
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
        <span className="inline-flex items-center gap-1.5 self-start rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 font-mono-tabular text-xs font-semibold text-[var(--text-secondary)] sm:self-center">
          {loadingRemote && <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />}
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
            disabled={submitting}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-5 text-xs font-bold text-white transition-colors hover:bg-[var(--accent-primary-hover)] disabled:opacity-60 dark:text-slate-950"
          >
            {submitting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
            )}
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
    </div>
  );
}
