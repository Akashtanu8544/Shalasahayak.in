import { useCallback, useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Image as ImageIcon,
  Link2,
  Loader2,
  RefreshCw,
  Share2,
  X,
} from 'lucide-react';
import type { Language } from '../types/portal';
import {
  capturePageSnapshot,
  generateToolShareImageBlob,
  saveBlobDownload,
  type GeneratedShareImage,
  type PageSnapshot,
  type ShareImageFormat,
} from '../utils/shareImage';

export interface ShareAsImageModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  url: string;
  lang: Language;
}

export function ShareAsImageModal({ open, onClose, title, url, lang }: ShareAsImageModalProps) {
  const isHi = lang === 'hi';
  const [format, setFormat] = useState<ShareImageFormat>('landscape');
  const [snapshot, setSnapshot] = useState<PageSnapshot>(() => capturePageSnapshot(url, lang));
  const [customSummary, setCustomSummary] = useState('');
  const [includeHighlights, setIncludeHighlights] = useState(true);
  const [generated, setGenerated] = useState<GeneratedShareImage | null>(null);
  const [generating, setGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [copiedImg, setCopiedImg] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const refreshFromPage = useCallback(() => {
    const fresh = capturePageSnapshot(url, lang);
    setSnapshot(fresh);
    setCustomSummary(fresh.summary);
    setStatusMsg(null);
  }, [url, lang]);

  useEffect(() => {
    if (!open) return;
    refreshFromPage();
  }, [open, refreshFromPage]);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setGenerating(true);
    setErrorMsg(null);

    generateToolShareImageBlob({
      title,
      url,
      lang,
      format,
      badge: snapshot.badge,
      summary: customSummary || snapshot.summary,
      highlights: snapshot.highlights,
      includeHighlights,
    })
      .then((res) => {
        if (!cancelled) {
          setGenerated(res);
          setGenerating(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setErrorMsg(
            err instanceof Error
              ? err.message
              : isHi
                ? 'इमेज तैयार करने में समस्या आई।'
                : 'Could not generate image preview.'
          );
          setGenerating(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [open, title, url, lang, format, snapshot, customSummary, includeHighlights, isHi]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const copyLinkOnly = async (): Promise<boolean> => {
    try {
      await navigator.clipboard.writeText(`${title}\n${url}`);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
      return true;
    } catch {
      try {
        const input = document.createElement('input');
        input.value = url;
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
        setCopiedLink(true);
        window.setTimeout(() => setCopiedLink(false), 2000);
        return true;
      } catch {
        return false;
      }
    }
  };

  const handleDownload = () => {
    if (!generated) return;
    saveBlobDownload(generated.blob, generated.fileName);
    setStatusMsg(isHi ? 'PNG इमेज डाउनलोड हो गई।' : 'PNG image downloaded.');
  };

  const handleCopyImage = async () => {
    if (!generated) return;
    try {
      if (typeof ClipboardItem === 'undefined' || !navigator.clipboard?.write) {
        throw new Error('Clipboard image API unavailable');
      }
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': generated.blob })]);
      setCopiedImg(true);
      setStatusMsg(
        isHi
          ? 'इमेज क्लिपबोर्ड में कॉपी हुई — WhatsApp/Telegram में पेस्ट करें!'
          : 'Image copied to clipboard — paste directly in WhatsApp or Telegram!'
      );
      window.setTimeout(() => setCopiedImg(false), 2200);
    } catch {
      saveBlobDownload(generated.blob, generated.fileName);
      setStatusMsg(
        isHi
          ? 'इस ब्राउज़र में सीधा कॉपी उपलब्ध नहीं है — PNG डाउनलोड कर दिया गया है।'
          : 'Direct image copy unavailable here — downloaded PNG instead.'
      );
    }
  };

  const handleShareNative = async () => {
    if (!generated) return;
    const shareText = isHi
      ? `${title}\n${url}`
      : `${title} — ShalaSahayak\n${url}`;

    try {
      const file = new File([generated.blob], generated.fileName, { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] }) && navigator.share) {
        await navigator.share({
          title,
          text: shareText,
          url,
          files: [file],
        });
        setStatusMsg(isHi ? 'सफलतापूर्वक शेयर किया गया।' : 'Shared successfully.');
        return;
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }
    }

    // Graceful fallback: download image AND copy direct link
    saveBlobDownload(generated.blob, generated.fileName);
    await copyLinkOnly();
    setStatusMsg(
      isHi
        ? 'PNG डाउनलोड हो गया और सीधा लिंक कॉपी हो गया — WhatsApp/Telegram पर भेजें!'
        : 'PNG downloaded & link copied — attach it in WhatsApp or Telegram!'
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-image-modal-title"
      className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/65 p-3 backdrop-blur-xs sm:p-5"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-300">
              <ImageIcon className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h2 id="share-image-modal-title" className="text-sm font-bold sm:text-base">
                {isHi ? 'टूल स्नैपशॉट इमेज शेयर करें' : 'Share Tool Snapshot as Image'}
              </h2>
              <p className="text-[11px] text-[var(--text-muted)]">
                {isHi
                  ? 'ब्रांडिंग, लाइव जानकारी और सीधे लिंक के साथ तैयार कार्ड'
                  : 'Ready-to-share PNG card with live summary & direct URL'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isHi ? 'बंद करें' : 'Close'}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-5">
          {/* Format Toggle + Live Refresh */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex rounded-xl bg-[var(--bg-subtle)] p-1">
              <button
                type="button"
                onClick={() => setFormat('landscape')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  format === 'landscape'
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {isHi ? 'लैंडस्केप (1200×630)' : 'Landscape (1200×630)'}
              </button>
              <button
                type="button"
                onClick={() => setFormat('square')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  format === 'square'
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {isHi ? 'स्क्वायर (1080×1080)' : 'Square (1080×1080)'}
              </button>
            </div>

            <button
              type="button"
              onClick={refreshFromPage}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isHi ? 'लाइव स्नैपशॉट ताज़ा करें' : 'Refresh Snapshot'}</span>
            </button>
          </div>

          {/* Live Image Preview */}
          <div className="relative flex min-h-[200px] items-center justify-center overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-slate-950/90 p-2">
            {generated?.dataUrl ? (
              <img
                src={generated.dataUrl}
                alt={isHi ? `${title} शेयर कार्ड प्रीव्यू` : `${title} share card preview`}
                className={`max-h-[340px] w-auto rounded-xl object-contain shadow-lg transition-opacity ${
                  generating ? 'opacity-55' : 'opacity-100'
                }`}
              />
            ) : (
              <div className="flex items-center gap-2 py-12 text-xs text-slate-300">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>{isHi ? 'इमेज तैयार हो रही है...' : 'Generating snapshot...'}</span>
              </div>
            )}
            {generating && generated && (
              <span className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-slate-900/85 px-2.5 py-1 text-[11px] font-semibold text-white">
                <Loader2 className="h-3 w-3 animate-spin" />
                <span>{isHi ? 'अपडेट...' : 'Updating...'}</span>
              </span>
            )}
          </div>

          {/* Optional Snapshot Note & Live Metrics Toggle */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="share-snapshot-note"
                className="text-xs font-semibold text-[var(--text-secondary)]"
              >
                {isHi ? 'स्नैपशॉट विवरण (संपादन योग्य)' : 'Snapshot Note (Editable)'}
              </label>
              {snapshot.highlights.length > 0 && (
                <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)]">
                  <input
                    type="checkbox"
                    checked={includeHighlights}
                    onChange={(e) => setIncludeHighlights(e.target.checked)}
                    className="h-3.5 w-3.5 rounded accent-indigo-600"
                  />
                  <span>
                    {isHi
                      ? `लाइव आँकड़े शामिल करें (${snapshot.highlights.length})`
                      : `Include live values (${snapshot.highlights.length})`}
                  </span>
                </label>
              )}
            </div>
            <textarea
              id="share-snapshot-note"
              rows={2}
              value={customSummary}
              onChange={(e) => setCustomSummary(e.target.value)}
              maxLength={260}
              placeholder={
                isHi
                  ? 'इस टूल के बारे में संक्षिप्त टिप्पणी लिखें...'
                  : 'Add a short note or result summary...'
              }
              className="w-full resize-none rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
            />
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200"
            >
              {errorMsg}
            </div>
          )}

          {statusMsg && (
            <div
              role="status"
              className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200"
            >
              {statusMsg}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="grid grid-cols-2 gap-2 border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3 sm:flex sm:flex-wrap sm:items-center sm:justify-end sm:px-5">
          <button
            type="button"
            onClick={copyLinkOnly}
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 text-xs font-bold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
          >
            {copiedLink ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Link2 className="h-3.5 w-3.5" />}
            <span>{copiedLink ? (isHi ? 'लिंक कॉपी हुआ' : 'Link Copied') : isHi ? 'लिंक कॉपी' : 'Copy Link'}</span>
          </button>

          <button
            type="button"
            onClick={handleCopyImage}
            disabled={!generated || generating}
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 text-xs font-bold text-indigo-800 hover:bg-indigo-100 disabled:opacity-50 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-200"
          >
            {copiedImg ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copiedImg ? (isHi ? 'कॉपी हुआ' : 'Copied!') : isHi ? 'इमेज कॉपी' : 'Copy Image'}</span>
          </button>

          <button
            type="button"
            onClick={handleDownload}
            disabled={!generated || generating}
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 text-xs font-bold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{isHi ? 'PNG डाउनलोड' : 'Download PNG'}</span>
          </button>

          <button
            type="button"
            onClick={handleShareNative}
            disabled={!generated || generating}
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-[#111827] px-4 text-xs font-bold text-white hover:bg-[#1e293b] disabled:opacity-50 dark:bg-[#fde785] dark:text-[#111827]"
          >
            <Share2 className="h-3.5 w-3.5" />
            <span>{isHi ? 'इमेज + लिंक शेयर' : 'Share Image + Link'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
