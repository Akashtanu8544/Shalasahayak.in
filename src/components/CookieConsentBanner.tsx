import { useEffect, useState } from 'react';
import { ShieldCheck, X } from 'lucide-react';
import type { Language, LegalSectionId } from '../types/portal';
import { getLegalHref, isPlainLeftClick } from '../utils/routes';

interface CookieConsentBannerProps {
  lang: Language;
  onOpenLegal: (section: LegalSectionId) => void;
}

const CONSENT_STORAGE_KEY = 'shalasahayak_cookie_notice_v1';

/**
 * Non-intrusive, AdSense-compliant Privacy & Cookie Notice.
 * Clearly discloses browser preferences, Google Analytics, and Google AdSense cookies
 * with direct links to Privacy Policy and Google Ads Settings.
 */
export function CookieConsentBanner({ lang, onOpenLegal }: CookieConsentBannerProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(CONSENT_STORAGE_KEY);
      if (!saved) {
        setVisible(true);
      }
    } catch {
      // Ignore storage access restrictions
    }
  }, []);

  const dismiss = (choice: 'accepted' | 'essential') => {
    try {
      localStorage.setItem(CONSENT_STORAGE_KEY, choice);
    } catch {
      // Ignore storage errors
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      role="region"
      aria-label={lang === 'hi' ? 'गोपनीयता एवं कुकी सूचना' : 'Privacy and Cookie Notice'}
      className="mx-auto my-3 w-full max-w-[1440px] px-4 sm:px-7 lg:px-10"
    >
      <div className="flex flex-col gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:px-4">
        <div className="flex items-start gap-2 text-[11.5px] leading-snug text-[var(--text-secondary)] sm:items-center sm:text-xs">
          <ShieldCheck
            className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-primary)] sm:mt-0"
            aria-hidden="true"
          />
          <p>
            {lang === 'hi' ? (
              <>
                <span>सभी टूल्स 100% आपके ब्राउज़र में चलते हैं; प्राथमिकता व AdSense हेतु मानक कुकीज़ उपयोग होती हैं। </span>
              </>
            ) : (
              <>
                <span>All tools run 100% locally in your browser; we use standard cookies for preferences &amp; AdSense. </span>
              </>
            )}
            <a
              href={getLegalHref('privacy')}
              onClick={(e) => {
                if (isPlainLeftClick(e)) {
                  e.preventDefault();
                  onOpenLegal('privacy');
                }
              }}
              className="font-semibold text-[var(--accent-primary)] underline underline-offset-2"
            >
              {lang === 'hi' ? 'गोपनीयता नीति' : 'Privacy Policy'}
            </a>
            <span className="hidden sm:inline">
              {lang === 'hi' ? ' · ' : ' · '}
              <a
                href="https://adssettings.google.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[var(--accent-primary)] underline underline-offset-2"
              >
                {lang === 'hi' ? 'Google विज्ञापन सेटिंग्स' : 'Google Ad Settings'}
              </a>
            </span>
          </p>
        </div>

        <div className="flex shrink-0 items-center justify-end gap-1.5">
          <button
            type="button"
            onClick={() => dismiss('essential')}
            className="h-7 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-[11px] font-semibold text-[var(--text-secondary)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--text-primary)]"
          >
            {lang === 'hi' ? 'केवल आवश्यक' : 'Essential'}
          </button>
          <button
            type="button"
            onClick={() => dismiss('accepted')}
            className="h-7 rounded-lg bg-[var(--accent-primary)] px-3 text-[11px] font-bold text-white transition-opacity hover:opacity-90 dark:text-slate-950"
          >
            {lang === 'hi' ? 'स्वीकार करें' : 'Accept'}
          </button>
          <button
            type="button"
            onClick={() => dismiss('essential')}
            aria-label={lang === 'hi' ? 'बंद करें' : 'Close notice'}
            className="flex h-7 w-7 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-canvas)] hover:text-[var(--text-primary)]"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
