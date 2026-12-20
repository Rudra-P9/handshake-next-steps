import { describe, expect, it } from 'vitest';
import {
  CURRENT_SCHEMA_VERSION,
  STORAGE_KEY,
  loadTrackerState,
  resetTrackerState,
  saveTrackerState,
} from '../../src/data/storage';

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.get(key) ?? null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, value);
    },
  };
}

const FIXED_NOW = new Date('2026-10-15T12:00:00');

describe('storage repository', () => {
  it('initializes fresh seed state when storage is empty', () => {
    const storage = createMemoryStorage();
    const res = loadTrackerState(storage, FIXED_NOW);
    expect(res.status).toBe('initialized');
    expect(res.warning).toBeNull();
    expect(res.state.version).toBe(CURRENT_SCHEMA_VERSION);
    expect(res.state.applications.length).toBeGreaterThanOrEqual(20);
    expect(storage.getItem(STORAGE_KEY)).not.toBeNull();
  });

  it('loads valid saved state without regenerating dates', () => {
    const storage = createMemoryStorage();
    const init = loadTrackerState(storage, FIXED_NOW);
    init.state.applications[0]!.notes = 'Persisted note';
    saveTrackerState(init.state, storage);

    const later = new Date('2026-12-01T12:00:00');
    const reloaded = loadTrackerState(storage, later);
    expect(reloaded.status).toBe('loaded');
    expect(reloaded.state.initializedAt).toBe('2026-10-15');
    expect(reloaded.state.applications[0]?.notes).toBe('Persisted note');
  });

  it('recovers gracefully from corrupted JSON', () => {
    const storage = createMemoryStorage();
    storage.setItem(STORAGE_KEY, '{not-valid-json');
    const res = loadTrackerState(storage, FIXED_NOW);
    expect(res.status).toBe('recovered_corrupted');
    expect(res.warning).toContain('corrupted');
    expect(res.state.applications.length).toBeGreaterThanOrEqual(20);
  });

  it('does not silently overwrite unsupported schema versions', () => {
    const storage = createMemoryStorage();
    const futurePayload = JSON.stringify({ version: 99, applications: [] });
    storage.setItem(STORAGE_KEY, futurePayload);

    const res = loadTrackerState(storage, FIXED_NOW);
    expect(res.status).toBe('unsupported_version');
    expect(res.warning).toContain('unsupported schema version');
    expect(storage.getItem(STORAGE_KEY)).toBe(futurePayload);
  });

  it('handles unavailable storage and write failures', () => {
    const unavailable = loadTrackerState(null, FIXED_NOW);
    expect(unavailable.status).toBe('storage_unavailable');
    expect(unavailable.warning).toContain('unavailable');

    const failingStorage: Storage = {
      ...createMemoryStorage(),
      setItem() {
        throw new DOMException('Quota exceeded', 'QuotaExceededError');
      },
    };
    const saveRes = saveTrackerState(unavailable.state, failingStorage);
    expect(saveRes.ok).toBe(false);
    expect(saveRes.error).toContain('quota');
  });

  it('resets demo data with fresh relative dates', () => {
    const storage = createMemoryStorage();
    const init = loadTrackerState(storage, FIXED_NOW);
    init.state.applications[0]!.notes = 'Old note';
    saveTrackerState(init.state, storage);

    const later = new Date('2026-11-20T12:00:00');
    const { state, saveResult } = resetTrackerState(storage, later);
    expect(saveResult.ok).toBe(true);
    expect(state.initializedAt).toBe('2026-11-20');
    expect(state.applications[0]?.notes).toBe('');
  });
});
