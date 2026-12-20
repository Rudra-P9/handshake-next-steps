import { describe, expect, it } from 'vitest';
import { isValidISODate } from '../../src/domain/models';

describe('isValidISODate', () => {
  it('accepts valid YYYY-MM-DD dates', () => {
    expect(isValidISODate('2026-10-15')).toBe(true);
    expect(isValidISODate('2024-02-29')).toBe(true);
  });

  it('rejects invalid calendar dates and malformed strings', () => {
    expect(isValidISODate('2026-02-30')).toBe(false);
    expect(isValidISODate('2025-02-29')).toBe(false);
    expect(isValidISODate('10/15/2026')).toBe(false);
    expect(isValidISODate('not-a-date')).toBe(false);
  });
});
