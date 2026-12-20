import { Application, PersistedState, PersistedStateSchema } from '../domain/models';
import { generateSeedApplications } from './seedData';
import { toISODate } from '../domain/dateUtils';

export const STORAGE_KEY = 'handshake_next_steps_v1';
export const CURRENT_SCHEMA_VERSION = 1;

export type LoadStatus =
  'loaded' | 'initialized' | 'recovered_corrupted' | 'unsupported_version' | 'storage_unavailable';

export interface LoadResult {
  state: PersistedState;
  status: LoadStatus;
  warning: string | null;
}

export interface SaveResult {
  ok: boolean;
  error: string | null;
}

function getDefaultStorage(): Storage | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return null;
    }
    const testKey = '__hs_storage_test__';
    window.localStorage.setItem(testKey, '1');
    window.localStorage.removeItem(testKey);
    return window.localStorage;
  } catch {
    return null;
  }
}

function validateReferentialIntegrity(applications: Application[]): boolean {
  const appIds = new Set<string>();
  const taskIds = new Set<string>();

  for (const app of applications) {
    if (appIds.has(app.id)) return false;
    appIds.add(app.id);

    for (const task of app.tasks) {
      if (task.applicationId !== app.id) return false;
      if (taskIds.has(task.id)) return false;
      taskIds.add(task.id);
    }

    for (const evt of app.timeline) {
      if (evt.applicationId !== app.id) return false;
    }
  }
  return true;
}

export function createInitialState(now: Date = new Date()): PersistedState {
  return {
    version: CURRENT_SCHEMA_VERSION,
    initializedAt: toISODate(now),
    applications: generateSeedApplications(now),
    dismissedSuggestionIds: [],
  };
}

export function loadTrackerState(
  storage: Storage | null = getDefaultStorage(),
  now: Date = new Date()
): LoadResult {
  if (!storage) {
    return {
      state: createInitialState(now),
      status: 'storage_unavailable',
      warning:
        'Browser storage is unavailable. Changes will work in memory but may not survive a reload.',
    };
  }

  let raw: string | null = null;
  try {
    raw = storage.getItem(STORAGE_KEY);
  } catch {
    return {
      state: createInitialState(now),
      status: 'storage_unavailable',
      warning: 'Unable to read browser storage. Changes may not survive a reload.',
    };
  }

  if (raw === null) {
    const initial = createInitialState(now);
    const saved = saveTrackerState(initial, storage);
    return {
      state: initial,
      status: 'initialized',
      warning: saved.ok ? null : saved.error,
    };
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(raw);
  } catch {
    const fallback = createInitialState(now);
    saveTrackerState(fallback, storage);
    return {
      state: fallback,
      status: 'recovered_corrupted',
      warning: 'Saved prototype data was corrupted and has been reset to fresh demo data.',
    };
  }

  if (
    typeof parsedJson === 'object' &&
    parsedJson !== null &&
    'version' in parsedJson &&
    (parsedJson as { version: unknown }).version !== CURRENT_SCHEMA_VERSION
  ) {
    // Do not silently overwrite unsupported schema versions
    return {
      state: createInitialState(now),
      status: 'unsupported_version',
      warning:
        'Saved data uses an unsupported schema version. Running with temporary demo data without overwriting your stored data.',
    };
  }

  const result = PersistedStateSchema.safeParse(parsedJson);
  if (!result.success || !validateReferentialIntegrity(result.data.applications)) {
    const fallback = createInitialState(now);
    saveTrackerState(fallback, storage);
    return {
      state: fallback,
      status: 'recovered_corrupted',
      warning: 'Saved prototype data failed validation and has been reset to fresh demo data.',
    };
  }

  return {
    state: result.data,
    status: 'loaded',
    warning: null,
  };
}

export function saveTrackerState(
  state: PersistedState,
  storage: Storage | null = getDefaultStorage()
): SaveResult {
  if (!storage) {
    return {
      ok: false,
      error: 'Browser storage is unavailable. Changes may not survive a reload.',
    };
  }

  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(state));
    return { ok: true, error: null };
  } catch (err) {
    const isQuota =
      err instanceof DOMException && (err.name === 'QuotaExceededError' || err.code === 22);
    return {
      ok: false,
      error: isQuota
        ? 'Browser storage quota exceeded. Changes could not be saved.'
        : 'Failed to save changes to browser storage.',
    };
  }
}

export function resetTrackerState(
  storage: Storage | null = getDefaultStorage(),
  now: Date = new Date()
): { state: PersistedState; saveResult: SaveResult } {
  const fresh = createInitialState(now);
  const saveResult = saveTrackerState(fresh, storage);
  return { state: fresh, saveResult };
}
