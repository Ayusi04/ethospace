import { describe, expect, it } from 'bun:test';
import { parseOpeningHoursStatus } from '../src/services/vibeRadarService';

describe('parseOpeningHoursStatus', () => {
  it('checks later same-day intervals before marking a place closed', () => {
    const result = parseOpeningHoursStatus(
      'Mo 09:00-12:00; Mo 13:00-18:00',
      new Date(2026, 0, 5, 15, 0)
    );

    expect(result.state).toBe('open');
    expect(result.label).toContain('13:00–18:00');
  });

  it('marks a gap between intervals as closed', () => {
    const result = parseOpeningHoursStatus(
      'Mo 09:00-12:00; Mo 13:00-18:00',
      new Date(2026, 0, 5, 12, 30)
    );

    expect(result.state).toBe('closed');
  });

  it('ignores rules for other days', () => {
    const result = parseOpeningHoursStatus(
      'Tu 09:00-18:00',
      new Date(2026, 0, 5, 10, 0)
    );

    expect(result.state).toBe('unknown');
  });

  it('recognizes always-open venues', () => {
    expect(parseOpeningHoursStatus('24/7').state).toBe('open');
  });
});
