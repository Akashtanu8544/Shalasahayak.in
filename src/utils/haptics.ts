/**
 * Lightweight tactile haptic feedback helper for buttons, cards, tabs & toggles.
 * Safely no-ops on browsers/devices without navigator.vibrate support.
 */
export type HapticStyle = 'light' | 'medium' | 'selection' | 'success';

const PATTERNS: Record<HapticStyle, number | number[]> = {
  light: 8,
  selection: 12,
  medium: 18,
  success: [10, 40, 14],
};

export function triggerHaptic(style: HapticStyle = 'light'): void {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(PATTERNS[style]);
    }
  } catch {
    // Ignore vibration permission or unsupported API errors
  }
}

export const HAPTIC_PRESS_CLASS =
  'transition-transform duration-150 ease-out active:scale-[0.97] active:duration-75';
