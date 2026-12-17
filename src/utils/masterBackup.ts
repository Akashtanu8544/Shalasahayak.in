export const SITE_STORAGE_PREFIX = 'shalasahayak_';
export const AUTOSAVE_ROUTE_PREFIX = 'shalasahayak_autosave_v1_';
export const DATA_RESTORED_EVENT = 'shalasahayak:data-restored';
export const AUTOSAVE_PING_EVENT = 'shalasahayak:autosave-ping';

function isSiteStorageKey(key: string | null | undefined): key is string {
  if (!key) return false;
  return (
    key.startsWith(SITE_STORAGE_PREFIX) ||
    key.startsWith('shalasahayak:') ||
    key.startsWith('shalasetu_')
  );
}

export interface MasterBackupPayload {
  app: 'ShalaSahayak.in';
  formatVersion: 1;
  exportedAt: string;
  recordSummary: {
    totalKeys: number;
    employees: number;
    students: number;
    schoolName: string;
    savedDraftRoutes: number;
    pinnedTools: number;
  };
  storage: Record<string, string>;
}

export interface MasterStorageStats {
  totalKeys: number;
  employees: number;
  students: number;
  schoolName: string;
  savedDraftRoutes: number;
  pinnedTools: number;
  lastSavedAt: string;
}

export function getMasterStorageStats(): MasterStorageStats {
  const stats: MasterStorageStats = {
    totalKeys: 0,
    employees: 0,
    students: 0,
    schoolName: '',
    savedDraftRoutes: 0,
    pinnedTools: 0,
    lastSavedAt: '',
  };

  if (typeof window === 'undefined') return stats;

  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!isSiteStorageKey(key)) continue;
      stats.totalKeys += 1;
      const val = localStorage.getItem(key);
      if (!val) continue;

      if (key.startsWith(AUTOSAVE_ROUTE_PREFIX)) {
        stats.savedDraftRoutes += 1;
        try {
          const parsed = JSON.parse(val) as { updatedAt?: string };
          if (parsed.updatedAt && parsed.updatedAt > stats.lastSavedAt) {
            stats.lastSavedAt = parsed.updatedAt;
          }
        } catch {
          // ignore malformed entry
        }
      } else if (key === 'shalasahayak_local_db_v1') {
        try {
          const db = JSON.parse(val) as {
            schoolProfile?: { schoolName?: string };
            employees?: unknown[];
            students?: unknown[];
            lastUpdated?: string;
          };
          stats.employees = Array.isArray(db.employees) ? db.employees.length : 0;
          stats.students = Array.isArray(db.students) ? db.students.length : 0;
          stats.schoolName = db.schoolProfile?.schoolName?.trim() ?? '';
          if (db.lastUpdated && db.lastUpdated > stats.lastSavedAt) {
            stats.lastSavedAt = db.lastUpdated;
          }
        } catch {
          // ignore
        }
      } else if (key === 'shalasahayak_pinned_tools_v1') {
        try {
          const arr = JSON.parse(val);
          if (Array.isArray(arr)) stats.pinnedTools = arr.length;
        } catch {
          // ignore
        }
      }
    }
  } catch {
    // ignore storage access issues
  }

  return stats;
}

export function exportAllWebsiteData(): MasterBackupPayload {
  const storage: Record<string, string> = {};
  const stats = getMasterStorageStats();

  if (typeof window !== 'undefined') {
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (!isSiteStorageKey(key)) continue;
        const val = localStorage.getItem(key);
        if (val !== null) {
          storage[key] = val;
        }
      }
    } catch {
      // ignore storage read restrictions
    }
  }

  const payload: MasterBackupPayload = {
    app: 'ShalaSahayak.in',
    formatVersion: 1,
    exportedAt: new Date().toISOString(),
    recordSummary: {
      totalKeys: Object.keys(storage).length,
      employees: stats.employees,
      students: stats.students,
      schoolName: stats.schoolName,
      savedDraftRoutes: stats.savedDraftRoutes,
      pinnedTools: stats.pinnedTools,
    },
    storage,
  };

  if (typeof document !== 'undefined') {
    const json = JSON.stringify(payload, null, 2);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const dateSlug = new Date().toISOString().slice(0, 10);
    const a = document.createElement('a');
    a.href = url;
    a.download = `shalasahayak-master-backup-${dateSlug}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  return payload;
}

export async function importAllWebsiteData(
  file: File
): Promise<{ importedKeys: number; employees: number; students: number }> {
  const text = await file.text();
  const parsed = JSON.parse(text) as Record<string, unknown>;

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('Invalid backup JSON file.');
  }

  let storageEntries: Record<string, string> | null = null;

  if (
    parsed.storage &&
    typeof parsed.storage === 'object' &&
    !Array.isArray(parsed.storage)
  ) {
    storageEntries = {};
    for (const [k, v] of Object.entries(parsed.storage as Record<string, unknown>)) {
      if (isSiteStorageKey(k) && typeof v === 'string') {
        storageEntries[k] = v;
      }
    }
  } else if (
    Array.isArray(parsed.employees) ||
    Array.isArray(parsed.students) ||
    (parsed.schoolProfile && typeof parsed.schoolProfile === 'object')
  ) {
    // Allow importing a standalone school local_db JSON into the master DB
    storageEntries = {
      shalasahayak_local_db_v1: JSON.stringify(parsed),
    };
  } else {
    // Check if top-level keys are shalasahayak_* entries
    const directEntries = Object.entries(parsed).filter(([k]) =>
      isSiteStorageKey(k)
    );
    if (directEntries.length > 0) {
      storageEntries = {};
      for (const [k, v] of directEntries) {
        storageEntries[k] = typeof v === 'string' ? v : JSON.stringify(v);
      }
    }
  }

  if (!storageEntries || Object.keys(storageEntries).length === 0) {
    throw new Error('No ShalaSahayak backup data found in this file.');
  }

  for (const [key, val] of Object.entries(storageEntries)) {
    localStorage.setItem(key, val);
  }

  window.dispatchEvent(new CustomEvent(DATA_RESTORED_EVENT));
  const updatedStats = getMasterStorageStats();

  return {
    importedKeys: Object.keys(storageEntries).length,
    employees: updatedStats.employees,
    students: updatedStats.students,
  };
}
