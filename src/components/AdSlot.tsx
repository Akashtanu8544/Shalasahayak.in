import { useEffect, useRef } from 'react';
import { UI_COPY } from '../data/i18n';
import type { Language } from '../types/portal';
import { ADSENSE_CLIENT_ID } from '../utils/siteConstants';

interface AdSlotProps {
  /** Semantic slot identifier for tracking/layout context */
  slotId: string;
  lang: Language;
  /**
   * Optional numeric Google AdSense ad unit slot ID (e.g. "1234567890").
   * When omitted, AdSlot renders nothing so Google AdSense Auto Ads handle placement
   * cleanly without showing empty/placeholder boxes that violate AdSense policies.
   */
  adSlot?: string;
  adFormat?: 'auto' | 'horizontal' | 'rectangle';
}

declare global {
  interface Window {
    adsbygoogle?: Array<Record<string, unknown>>;
  }
}

/**
 * Policy-Compliant Google AdSense Unit Component.
 * - Never renders empty or dashed "Reserved Ad Slot" placeholder boxes (prevents AdSense rejections).
 * - Only mounts a real <ins class="adsbygoogle"> unit when a valid numeric Google AdSense slot ID is supplied.
 * - When using AdSense Auto Ads (enabled via head script), returns null cleanly with zero layout clutter.
 */
export function AdSlot({ slotId, lang, adSlot, adFormat = 'auto' }: AdSlotProps) {
  const copy = UI_COPY[lang];
  const pushedRef = useRef(false);
  const hasValidNumericSlot = Boolean(adSlot && /^\d{6,16}$/.test(adSlot.trim()));

  useEffect(() => {
    if (!hasValidNumericSlot || pushedRef.current) return;
    try {
      window.adsbygoogle = window.adsbygoogle || [];
      window.adsbygoogle.push({});
      pushedRef.current = true;
    } catch {
      // Ignore if AdSense script is blocked or still initializing
    }
  }, [hasValidNumericSlot, adSlot]);

  if (!hasValidNumericSlot) {
    return null;
  }

  return (
    <aside
      aria-label={copy.adSlotLabel}
      data-ad-slot-id={slotId}
      className="ad-slot-frame my-6 sm:my-8"
    >
      <div className="mx-auto w-full overflow-hidden rounded-xl text-center">
        <span className="mb-1 block text-[10px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
          {copy.adSlotLabel}
        </span>
        <ins
          className="adsbygoogle"
          style={{ display: 'block', minHeight: '90px' }}
          data-ad-client={ADSENSE_CLIENT_ID}
          data-ad-slot={adSlot}
          data-ad-format={adFormat}
          data-full-width-responsive="true"
        />
      </div>
    </aside>
  );
}
