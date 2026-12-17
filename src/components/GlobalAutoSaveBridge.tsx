import { useEffect, useRef } from 'react';
import {
  AUTOSAVE_PING_EVENT,
  AUTOSAVE_ROUTE_PREFIX,
  DATA_RESTORED_EVENT,
} from '../utils/masterBackup';

type ControlValue =
  | { kind: 'text'; value: string }
  | { kind: 'checked'; checked: boolean };

interface RouteAutoSaveRecord {
  updatedAt: string;
  fields: Record<string, ControlValue>;
}

/**
 * Workspaces that already maintain their own dedicated rich localStorage stores
 * (including arrays of dynamic rows) — skip DOM-level overrides for these routes.
 */
const DEDICATED_PERSISTENCE_PREFIXES = [
  'hub',
  'subdomain:',
  'portals',
  'blog:',
  'ws:data-hub',
  'ws:work-incharge',
  'ws:timetable',
  'ws:ddo-budget-tracker',
  'ws:blogs-hub',
  'ws:videos-hub',
  'ws:formats-hub',
  'ws:calculators-hub',
  'ws:suggestions-hub',
];

function shouldAutoSaveRoute(routeKey: string): boolean {
  return !DEDICATED_PERSISTENCE_PREFIXES.some(
    (prefix) => routeKey === prefix || routeKey.startsWith(prefix)
  );
}

type FormControl = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

function isEligibleControl(el: Element | null): el is FormControl {
  if (!el) return false;
  if (!(el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement)) {
    return false;
  }
  if (el.dataset.noAutosave === 'true') return false;
  if (el.getAttribute('role') === 'combobox') return false;
  if (el instanceof HTMLInputElement) {
    const t = (el.type || 'text').toLowerCase();
    if (t === 'file' || t === 'password' || t === 'hidden' || t === 'submit' || t === 'button' || t === 'reset') {
      return false;
    }
  }
  return true;
}

function getNearestLabelText(el: FormControl): string {
  const id = el.id?.trim();
  if (id) {
    const label = document.querySelector(`label[for="${CSS.escape(id)}"]`);
    if (label?.textContent) return label.textContent.trim().slice(0, 48);
  }
  const wrapped = el.closest('label');
  if (wrapped?.textContent) return wrapped.textContent.trim().slice(0, 48);
  const parent = el.parentElement;
  const siblingLabel = parent?.querySelector('label');
  if (siblingLabel?.textContent) return siblingLabel.textContent.trim().slice(0, 48);
  return '';
}

function buildFieldBaseKey(el: FormControl): string {
  const tag = el.tagName.toLowerCase();
  const type = el instanceof HTMLInputElement ? (el.type || 'text').toLowerCase() : tag;
  const name = (el.getAttribute('name') || '').trim();
  const id = (el.id || '').trim();
  const aria = (el.getAttribute('aria-label') || '').trim();
  const placeholder = ('placeholder' in el ? el.placeholder || '' : '').trim().slice(0, 40);
  const label = getNearestLabelText(el);
  return `${tag}|${type}|${name || id || aria || placeholder || label || 'field'}`;
}

function indexMainControls(root: HTMLElement): Array<{ key: string; el: FormControl }> {
  const raw = Array.from(root.querySelectorAll('input, textarea, select')).filter(isEligibleControl);
  const counts = new Map<string, number>();
  return raw.map((el) => {
    const base = buildFieldBaseKey(el);
    const idx = counts.get(base) ?? 0;
    counts.set(base, idx + 1);
    return { key: `${base}#${idx}`, el };
  });
}

function setNativeControlValue(el: FormControl, next: ControlValue): boolean {
  if (el instanceof HTMLInputElement && (el.type === 'checkbox' || el.type === 'radio')) {
    if (next.kind !== 'checked') return false;
    if (el.type === 'radio' && !next.checked) return false;
    if (el.checked !== next.checked) {
      el.click();
      return true;
    }
    return false;
  }

  if (next.kind !== 'text') return false;

  if (el instanceof HTMLSelectElement) {
    const hasOption = Array.from(el.options).some((opt) => opt.value === next.value);
    if (!hasOption || el.value === next.value) return false;
    const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value')?.set;
    if (!setter) return false;
    setter.call(el, next.value);
    el.dispatchEvent(new Event('change', { bubbles: true }));
    return true;
  }

  if (el.value === next.value) return false;
  const proto =
    el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
  if (!setter) return false;
  setter.call(el, next.value);
  el.dispatchEvent(new Event('input', { bubbles: true }));
  return true;
}

/**
 * Automatically saves & restores user input across all form/calculator workspaces
 * so refreshing or switching pages never resets work.
 */
export function GlobalAutoSaveBridge({ routeKey }: { routeKey: string }) {
  const isRestoringRef = useRef(false);
  const routeKeyRef = useRef(routeKey);
  routeKeyRef.current = routeKey;

  useEffect(() => {
    if (!shouldAutoSaveRoute(routeKey)) return;

    const storageKey = `${AUTOSAVE_ROUTE_PREFIX}${routeKey}`;
    const main = document.getElementById('main-content');
    if (!main) return;

    const restoreSavedFields = () => {
      let record: RouteAutoSaveRecord | null = null;
      try {
        const raw = localStorage.getItem(storageKey);
        if (!raw) return;
        record = JSON.parse(raw) as RouteAutoSaveRecord;
      } catch {
        return;
      }
      if (!record?.fields) return;

      const entries = indexMainControls(main);
      isRestoringRef.current = true;
      try {
        for (const { key, el } of entries) {
          const savedVal = record.fields[key];
          if (!savedVal) continue;
          setNativeControlValue(el, savedVal);
        }
      } finally {
        window.setTimeout(() => {
          isRestoringRef.current = false;
        }, 60);
      }
    };

    // Restore after Suspense/lazy workspace finishes mounting
    const t1 = window.setTimeout(restoreSavedFields, 140);
    const t2 = window.setTimeout(restoreSavedFields, 550);

    const handleControlChange = (event: Event) => {
      if (isRestoringRef.current) return;
      const target = event.target;
      if (!isEligibleControl(target as Element)) return;
      const activeRoute = routeKeyRef.current;
      if (!shouldAutoSaveRoute(activeRoute)) return;
      const currentMain = document.getElementById('main-content');
      if (!currentMain || !currentMain.contains(target as Node)) return;

      const indexed = indexMainControls(currentMain);
      const match = indexed.find((item) => item.el === target);
      if (!match) return;

      const el = target as FormControl;
      const controlVal: ControlValue =
        el instanceof HTMLInputElement && (el.type === 'checkbox' || el.type === 'radio')
          ? { kind: 'checked', checked: el.checked }
          : { kind: 'text', value: el.value };

      try {
        const activeStorageKey = `${AUTOSAVE_ROUTE_PREFIX}${activeRoute}`;
        const existingRaw = localStorage.getItem(activeStorageKey);
        const existing: RouteAutoSaveRecord = existingRaw
          ? (JSON.parse(existingRaw) as RouteAutoSaveRecord)
          : { updatedAt: '', fields: {} };

        existing.fields[match.key] = controlVal;
        existing.updatedAt = new Date().toISOString();
        localStorage.setItem(activeStorageKey, JSON.stringify(existing));
        window.dispatchEvent(
          new CustomEvent(AUTOSAVE_PING_EVENT, { detail: { updatedAt: existing.updatedAt } })
        );
      } catch {
        // Ignore quota restrictions
      }
    };

    // Clear saved draft only when the user explicitly clicks a Reset button inside the tool
    const handleExplicitReset = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const btn = target?.closest('button[type="reset"], button[data-clear-autosave="true"]');
      if (btn && main.contains(btn)) {
        try {
          localStorage.removeItem(storageKey);
        } catch {
          // ignore
        }
      }
    };

    const handleDataRestored = () => {
      window.setTimeout(restoreSavedFields, 100);
    };

    main.addEventListener('input', handleControlChange, true);
    main.addEventListener('change', handleControlChange, true);
    main.addEventListener('click', handleExplicitReset, true);
    window.addEventListener(DATA_RESTORED_EVENT, handleDataRestored);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      main.removeEventListener('input', handleControlChange, true);
      main.removeEventListener('change', handleControlChange, true);
      main.removeEventListener('click', handleExplicitReset, true);
      window.removeEventListener(DATA_RESTORED_EVENT, handleDataRestored);
    };
  }, [routeKey]);

  return null;
}
