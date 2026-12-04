import { UI_COPY } from '../data/i18n';
import type { Language } from '../types/portal';

interface AdSlotProps {
  slotId: string;
  lang: Language;
}

/**
 * CLS-Safe AdSense Reserved Container.
 * Fixed min-height prevents Cumulative Layout Shift when AdSense scripts load asynchronously.
 * Always positioned away from navigation links, search inputs, and interactive action buttons.
 *
 * Production drop-in example inside the inner frame:
 * <ins className="adsbygoogle"
 *   style={{ display: 'block', minHeight: '90px' }}
 *   data-ad-client="ca-pub-XXXXXXXXXXXXXXXX"
 *   data-ad-slot="1234567890"
 *   data-ad-format="horizontal"
 *   data-full-width-responsive="true" />
 */
export function AdSlot({ slotId, lang }: AdSlotProps) {
  const copy = UI_COPY[lang];

  return (
    <aside
      aria-label={copy.adSlotLabel}
      data-ad-slot-id={slotId}
      className="ad-slot-frame my-8 sm:my-10"
    >
      <div className="mx-auto flex min-h-[100px] w-full flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-surface)]/75 px-4 py-4 text-center sm:min-h-[108px]">
        <span className="text-[11px] font-medium tracking-wide text-[var(--text-muted)]">
          {copy.adSlotLabel}
        </span>
        <span className="mt-1 text-xs text-[var(--text-muted)]/80">
          {copy.adSlotSubtext} · <span className="font-mono-tabular">{slotId}</span>
        </span>
      </div>
    </aside>
  );
}
