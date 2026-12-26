import { describe, expect, it } from 'vitest';
import {
  formatDateLine,
  formatDurationMMSS,
  formatFocusTotal,
  formatTime,
  getGreeting,
  toLocalDateKey,
} from '@/lib/time';

describe('time helpers', () => {
  it('formats greeting across morning, afternoon, and evening', () => {
    expect(getGreeting(new Date(2026, 11, 26, 8, 0))).toBe('Good morning');
    expect(getGreeting(new Date(2026, 11, 26, 14, 0))).toBe('Good afternoon');
    expect(getGreeting(new Date(2026, 11, 26, 19, 0))).toBe('Good evening');
  });

  it('formats durations, focus totals, and date lines', () => {
    expect(formatDurationMMSS(125)).toBe('02:05');
    expect(formatDurationMMSS(-5)).toBe('00:00');
    expect(formatFocusTotal(5100)).toBe('1h 25m');
    expect(formatFocusTotal(1500)).toBe('25m');
    expect(formatFocusTotal(3600)).toBe('1h');
    expect(formatDateLine(new Date(2026, 11, 25, 9, 0))).toContain('DEC 25');
    expect(formatTime(new Date('2026-12-25T15:05:00Z'), { clock: '24h', timeZone: 'UTC' })).toBe('15:05');
    expect(toLocalDateKey(new Date(2026, 0, 5, 10, 0).getTime())).toBe('2026-01-05');
  });
});
