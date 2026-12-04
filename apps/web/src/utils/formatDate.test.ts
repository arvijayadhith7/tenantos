import { describe, expect, it } from 'vitest';
import { formatDate } from './formatDate';

describe('formatDate', () => {
  it('formats valid ISO date strings and returns invalid inputs unchanged', () => {
    expect(formatDate('2026-12-04T00:00:00.000Z')).toBeTruthy();
    expect(formatDate('not-a-date')).toBe('not-a-date');
  });
});

