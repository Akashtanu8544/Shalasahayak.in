import { useEffect, useState } from 'react';
import { Check, Loader2, MessageSquare, Send, ThumbsUp } from 'lucide-react';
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

/**
 * Minimalistic Comments & Suggestions Box for every tool, blog, and the dedicated Suggestions hub.
 */
export default function LazyCommentsWidget({
  pageKey,
  lang,
  seedComments,
}: LazyCommentsWidgetProps) {
  const isHi = lang === 'hi';
  const [comments, setComments] = useState<StoredCommentItem[]>(() => loadLocalComments(pageKey));
  const [submitting, setSubmitting] = useState(false);

  const [authorName, setAuthorName] = useState('');
  const [category, setCategory] = useState<'suggestion' | 'question' | 'feedback'>('suggestion');
  const [commentBody, setCommentBody] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [formError, setFormError] = useState('');
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});
  const [replyTargetId, setReplyTargetId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setSubmitSuccess(false);
    setFormError('');
    setReplyTargetId(null);
    setShowAll(false);

    const localFallback = loadLocalComments(pageKey);
    setComments(localFallback);

    fetch(`/api/comments?pageKey=${encodeURIComponent(pageKey)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data || !Array.isArray(data.comments)) return;
        const remoteList = data.comments as StoredCommentItem[];
        const remoteIds = new Set(remoteList.map((c) => c.id));
        const merged = [
          ...remoteList,
          ...localFallback.filter((c) => !remoteIds.has(c.id) && !c.id.startsWith('srv-')),
        ];
        setComments(merged);
        saveLocalComments(pageKey, merged);
      })
      .catch(() => {
        // Offline / static preview: local cache already loaded
      });

    return () => {
      cancelled = true;
    };
  }, [pageKey]);

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = authorName.trim() || (isHi ? 'शिक्षक' : 'Teacher');
    const trimmedBody = commentBody.trim();

    if (trimmedBody.length < 4) {
      setFormError(isHi ? 'कृपया अपना सुझाव या टिप्पणी लिखें।' : 'Please write a short comment or suggestion.');
      return;
    }

    setSubmitting(true);
    setFormError('');

    const payload = {
      pageKey,
      author: trimmedName.slice(0, 60),
      role: isHi ? 'शिक्षक' : 'Educator',
      district: '',
      category,
      text: trimmedBody.slice(0, 800),
    };

    const createLocal = (): StoredCommentItem => ({
      id: `usr-${Date.now()}`,
      author: payload.author,
      role: payload.role,
      district: '',
      category: payload.category,
      dateISO: new Date().toISOString().slice(0, 10),
      text: payload.text,
      helpful: 1,
      replies: [],
    });

    try {
      const response = await fetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const savedItem = response.ok
        ? ((await response.json()).comment as StoredCommentItem)
        : createLocal();

      const next = [savedItem, ...comments];
      setComments(next);
      saveLocalComments(pageKey, next);
      setCommentBody('');
      setSubmitSuccess(true);
      setTimeout(() => setSubmitSuccess(false), 2600);
    } catch {
      const next = [createLocal(), ...comments];
      setComments(next);
      saveLocalComments(pageKey, next);
      setCommentBody('');
      setSubmitSuccess(true);
      setTimeout(() => setSubmitSuccess(false), 2600);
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
      }).catch(() => {});
    }
  };

  const handleAddReply = async (targetId: string) => {
    const cleanReply = replyText.trim();
    if (cleanReply.length < 2) return;
    const cleanAuthor = (authorName.trim() || (isHi ? 'शिक्षक' : 'Colleague')).slice(0, 50);

    const existsInSaved = comments.some((c) => c.id === targetId);
    if (existsInSaved) {
      let createdReply: CommentReply = {
        id: `rep-${Date.now()}`,
        author: cleanAuthor,
        text: cleanReply.slice(0, 500),
        dateISO: new Date().toISOString().slice(0, 10),
      };

      if (targetId.startsWith('srv-')) {
        try {
          const res = await fetch(`/api/comments/${encodeURIComponent(targetId)}/reply`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ pageKey, author: cleanAuthor, text: cleanReply.slice(0, 500) }),
          });
          if (res.ok) {
            const data = await res.json();
            if (data?.reply) createdReply = data.reply as CommentReply;
          }
        } catch {
          // keep local reply
        }
      }

      const next = comments.map((c) =>
        c.id === targetId ? { ...c, replies: [...(c.replies ?? []), createdReply] } : c
      );
      setComments(next);
      saveLocalComments(pageKey, next);
    } else {
      const seedRef = seedComments.find((s) => s.id === targetId);
      const replyItem: StoredCommentItem = {
        id: `usr-${Date.now()}`,
        author: cleanAuthor,
        role: isHi ? 'उत्तर' : 'Reply',
        district: '',
        category: 'feedback',
        dateISO: new Date().toISOString().slice(0, 10),
        text: seedRef ? `@${seedRef.author}: ${cleanReply.slice(0, 500)}` : cleanReply.slice(0, 500),
        helpful: 1,
        replies: [],
      };
      const next = [replyItem, ...comments];
      setComments(next);
      saveLocalComments(pageKey, next);
    }

    setReplyText('');
    setReplyTargetId(null);
  };

  const categoryLabel = (cat: 'suggestion' | 'question' | 'feedback') => {
    if (cat === 'suggestion') return isHi ? 'सुझाव' : 'Suggestion';
    if (cat === 'question') return isHi ? 'प्रश्न' : 'Question';
    return isHi ? 'टिप्पणी' : 'Comment';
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

  const visibleComments = showAll ? mergedComments : mergedComments.slice(0, 3);

  return (
    <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3.5 shadow-[var(--tile-shadow)] sm:px-5 sm:py-4">
      <div className="flex items-center justify-between gap-2">
        <h2
          id="comments-heading"
          className="flex items-center gap-2 text-xs font-bold tracking-wide text-[var(--text-primary)] sm:text-sm"
        >
          <MessageSquare className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
          <span>{isHi ? 'सुझाव एवं टिप्पणी' : 'Suggestions & Comments'}</span>
          <span className="font-mono-tabular text-[11px] font-medium text-[var(--text-muted)]">
            ({mergedComments.length})
          </span>
        </h2>
        {submitSuccess && (
          <span
            role="status"
            className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400"
          >
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            {isHi ? 'सहेजा गया' : 'Posted'}
          </span>
        )}
      </div>

      {/* Ultra-compact inline form */}
      <form onSubmit={handleAddComment} className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
        <input
          type="text"
          maxLength={60}
          value={authorName}
          onChange={(e) => setAuthorName(e.target.value)}
          placeholder={isHi ? 'नाम' : 'Name'}
          aria-label={isHi ? 'आपका नाम' : 'Your name'}
          className="h-9 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none sm:w-36"
        />

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as 'suggestion' | 'question' | 'feedback')}
          aria-label={isHi ? 'प्रकार' : 'Type'}
          className="h-9 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs font-medium text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none sm:w-28"
        >
          <option value="suggestion">{isHi ? 'सुझाव' : 'Suggestion'}</option>
          <option value="question">{isHi ? 'प्रश्न' : 'Question'}</option>
          <option value="feedback">{isHi ? 'टिप्पणी' : 'Comment'}</option>
        </select>

        <input
          type="text"
          required
          maxLength={800}
          value={commentBody}
          onChange={(e) => setCommentBody(e.target.value)}
          placeholder={isHi ? 'सुझाव या टिप्पणी लिखें...' : 'Write a suggestion or comment...'}
          aria-label={isHi ? 'सुझाव या टिप्पणी' : 'Suggestion or comment'}
          className="h-9 flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
        />

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-4 text-xs font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-60 dark:text-slate-950"
        >
          {submitting ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
          ) : (
            <Send className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>{isHi ? 'भेजें' : 'Post'}</span>
        </button>
      </form>

      {formError && (
        <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
          {formError}
        </p>
      )}

      {/* Flat hairline-divided comment list */}
      {visibleComments.length > 0 && (
        <div className="mt-3 divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)]">
          {visibleComments.map((item) => {
            const liked = Boolean(likedIds[item.id]);
            const displayHelpful = item.helpful + (liked ? 1 : 0);
            return (
              <article key={item.id} className="py-2.5 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-[var(--text-primary)]">{item.author}</span>
                    <span className="text-[11px] text-[var(--accent-primary)]">
                      {categoryLabel(item.category)}
                    </span>
                  </div>
                  <time dateTime={item.dateISO} className="font-mono-tabular text-[10.5px] text-[var(--text-muted)]">
                    {item.dateISO}
                  </time>
                </div>

                <p className="mt-1 leading-relaxed text-[var(--text-secondary)]">{item.text}</p>

                <div className="mt-1.5 flex items-center gap-3 text-[11px]">
                  <button
                    type="button"
                    onClick={() => handleToggleLike(item.id)}
                    className={`inline-flex items-center gap-1 font-medium ${
                      liked
                        ? 'text-[var(--accent-primary)]'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <ThumbsUp className="h-3 w-3" aria-hidden="true" />
                    <span className="tabular-nums">{displayHelpful}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setReplyTargetId((prev) => (prev === item.id ? null : item.id))}
                    className="font-medium text-[var(--text-muted)] hover:text-[var(--accent-primary)]"
                  >
                    {isHi ? 'उत्तर' : 'Reply'}
                  </button>
                </div>

                {replyTargetId === item.id && (
                  <div className="mt-2 flex items-center gap-1.5">
                    <input
                      type="text"
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder={isHi ? 'उत्तर लिखें...' : 'Write a reply...'}
                      className="h-8 flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleAddReply(item.id)}
                      className="h-8 rounded-lg bg-[var(--accent-primary)] px-3 text-xs font-semibold text-white dark:text-slate-950"
                    >
                      {isHi ? 'भेजें' : 'Send'}
                    </button>
                  </div>
                )}

                {item.replies && item.replies.length > 0 && (
                  <div className="mt-2 space-y-1 border-l border-[var(--border-subtle)] pl-3">
                    {item.replies.map((rep) => (
                      <p key={rep.id} className="text-[11.5px] text-[var(--text-secondary)]">
                        <span className="font-semibold text-[var(--text-primary)]">{rep.author}: </span>
                        {rep.text}
                      </p>
                    ))}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {mergedComments.length > 3 && (
        <button
          type="button"
          onClick={() => setShowAll((prev) => !prev)}
          className="mt-2 text-xs font-semibold text-[var(--accent-primary)] hover:underline"
        >
          {showAll
            ? isHi
              ? 'कम दिखाएँ'
              : 'Show less'
            : isHi
              ? `सभी ${mergedComments.length} टिप्पणियाँ देखें`
              : `Show all ${mergedComments.length} comments`}
        </button>
      )}
    </div>
  );
}
