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
      className="fixed bottom-2.5 left-2.5 right-2.5 z-40 mx-auto max-w-[920px] rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 p-3 shadow-lg backdrop-blur-md sm:bottom-4 sm:left-4 sm:right-4 sm:px-5 sm:py-4"
    >
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
        <div className="flex items-start gap-2 text-[11.5px] leading-snug text-[var(--text-secondary)] sm:gap-2.5 sm:text-xs sm:leading-relaxed">
          <ShieldCheck
            className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-primary)]"
            aria-hidden="true"
          />
          <p>
            {lang === 'hi' ? (
              <>
                <span className="sm:hidden">हम बेहतर अनुभव व AdSense हेतु मानक कुकीज़ उपयोग करते हैं। </span>
                <span className="hidden sm:inline">शाला सहायक पर सभी कैलकुलेटर 100% आपके ब्राउज़र में चलते हैं। वेबसाइट अनुभव, विश्लेषण (Google Analytics) और Google AdSense विज्ञापनों हेतु मानक कुकीज़ का उपयोग होता है। विवरण हेतु </span>
              </>
            ) : (
              <>
                <span className="sm:hidden">We use standard cookies for preferences &amp; AdSense. </span>
                <span className="hidden sm:inline">ShalaSahayak runs all tools 100% locally in your browser. We use standard cookies for preferences, Google Analytics, and Google AdSense ads. Read our </span>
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
              {lang === 'hi' ? ' एवं ' : ' or '}
              <a
                href="https://adssettings.google.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[var(--accent-primary)] underline underline-offset-2"
              >
                {lang === 'hi' ? 'Google विज्ञापन सेटिंग्स' : 'Google Ad Settings'}
              </a>
            </span>
            .
          </p>
        </div>

        <div className="flex shrink-0 items-center justify-end gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => dismiss('essential')}
            className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs font-semibold text-[var(--text-secondary)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--text-primary)] sm:px-3"
          >
            {lang === 'hi' ? 'केवल आवश्यक' : 'Essential'}
          </button>
          <button
            type="button"
            onClick={() => dismiss('accepted')}
            className="h-8 rounded-lg bg-[var(--accent-primary)] px-3 text-xs font-bold text-white transition-opacity hover:opacity-90 dark:text-slate-950 sm:px-3.5"
          >
            {lang === 'hi' ? 'स्वीकार करें' : 'Accept'}
          </button>
          <button
            type="button"
            onClick={() => dismiss('essential')}
            aria-label={lang === 'hi' ? 'बंद करें' : 'Close notice'}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-canvas)] hover:text-[var(--text-primary)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
