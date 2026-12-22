export const PERIODS = [
  { id: 'all', name: '전체기간' },
  { id: 'today', name: '오늘' },
  { id: 'week', name: '일주일' },
  { id: 'month', name: '1개월' },
  { id: 'quarter', name: '3개월' },
  { id: 'half', name: '6개월' },
  { id: 'custom', name: '직접 입력' },
] as const;

const DAY = 86_400_000;
const KST = 32_400_000;
const DAYS: Record<string, number> = {
  today: 1,
  week: 7,
  month: 30,
  quarter: 90,
  half: 180,
};

export function kstDate(ms: number): string {
  return new Date(ms + KST).toISOString().slice(0, 10);
}

const startOf = (date: string) => Date.parse(`${date}T00:00:00+09:00`);

/** 한국 날짜 기준 [from, to). 전체기간은 from 이 0 이다. */
export function toRange(
  period: string,
  start: string,
  end: string,
  now = Date.now(),
): { from: number; to: number } {
  const tomorrow = startOf(kstDate(now)) + DAY;
  if (period === 'all') return { from: 0, to: tomorrow };
  if (period === 'custom') {
    const from = startOf(start);
    const to = startOf(end) + DAY;
    if (from < to) return { from, to };
  }
  return { from: tomorrow - (DAYS[period] ?? 7) * DAY, to: tomorrow };
}

/** 기록이 없는 날도 0 으로 채운다. */
export function fillDays<T extends { day: string }>(
  rows: T[],
  from: number,
  to: number,
): { day: string; views: number; clicks: number }[] {
  const byDay = new Map(rows.map((r) => [r.day, r]));
  const first = from || (rows[0] ? startOf(rows[0].day) : to - DAY);
  const days = [];
  for (let t = first; t < to; t += DAY) {
    const day = kstDate(t);
    days.push({ day, views: 0, clicks: 0, ...byDay.get(day) });
  }
  return days;
}
