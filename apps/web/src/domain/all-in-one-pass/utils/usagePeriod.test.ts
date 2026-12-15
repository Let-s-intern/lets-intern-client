import dayjs from '@/lib/dayjs';
import { getPassUsagePeriod } from './usagePeriod';

const kstDate = (iso: string) =>
  dayjs(iso).tz('Asia/Seoul').format('YYYY.MM.DD HH:mm:ss');

describe('getPassUsagePeriod', () => {
  it('구매일 00:00 부터 periodDays 일째 23:59:59 까지다', () => {
    const { startDate, endDate } = getPassUsagePeriod(
      90,
      '2026-12-15T14:00:00+09:00',
    );
    expect(kstDate(startDate)).toBe('2026.12.15 00:00:00');
    expect(kstDate(endDate)).toBe('2027.03.14 23:59:59');
  });

  it('UTC 로는 전날이어도 한국 날짜 기준으로 센다', () => {
    const { startDate } = getPassUsagePeriod(1, '2026-12-14T16:30:00Z');
    expect(kstDate(startDate)).toBe('2026.12.15 00:00:00');
  });
});
