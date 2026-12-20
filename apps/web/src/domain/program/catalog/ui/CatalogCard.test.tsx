import type { ProgramCategoryTarget } from '@/api/program-category/programCategory';

import { formatPeriod } from './CatalogCard';

const challenge = (
  otherScheduleCount?: number | null,
): ProgramCategoryTarget => ({
  targetType: 'CHALLENGE',
  targetId: 1,
  title: 't',
  categoryIds: [1],
  startDate: '2026-12-19T00:00:00',
  endDate: '2026-12-26T00:00:00',
  otherScheduleCount,
});

describe('CatalogCard 진행기간', () => {
  it('모집 중인 다른 기수가 있으면 "외 N건"을 붙인다', () => {
    expect(formatPeriod(challenge(1))).toBe('26.12.19 ~ 26.12.26 외 1건');
    expect(formatPeriod(challenge(2))).toBe('26.12.19 ~ 26.12.26 외 2건');
    expect(formatPeriod(challenge(0))).toBe('26.12.19 ~ 26.12.26');
    expect(formatPeriod(challenge(null))).toBe('26.12.19 ~ 26.12.26');
  });
});
