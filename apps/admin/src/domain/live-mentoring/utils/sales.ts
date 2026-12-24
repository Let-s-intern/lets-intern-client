import type { AdminLiveMentoringDailySales } from '@/api/live-mentoring/liveMentoringSchema';
import dayjs from '@/lib/dayjs';

const DATE_FORMAT = 'YYYY-MM-DD';
const RECENT_DAYS = 30;

/** 조회 기간. 빈 문자열은 그쪽 끝을 제한하지 않는다는 뜻이다. */
export interface SalesPeriod {
  from: string;
  to: string;
}

export const ALL_PERIOD: SalesPeriod = { from: '', to: '' };

/** 오늘을 포함한 최근 30일. */
export const recentPeriod = (): SalesPeriod => ({
  from: dayjs()
    .subtract(RECENT_DAYS - 1, 'day')
    .format(DATE_FORMAT),
  to: dayjs().format(DATE_FORMAT),
});

/** 그날 매출. 환불만 있던 날은 음수다. */
export const netSales = (
  day: Pick<AdminLiveMentoringDailySales, 'paidAmount' | 'refundAmount'>,
): number => day.paidAmount - day.refundAmount;

export const filterByPeriod = (
  days: AdminLiveMentoringDailySales[],
  { from, to }: SalesPeriod,
): AdminLiveMentoringDailySales[] =>
  days.filter(({ date }) => (!from || date >= from) && (!to || date <= to));

export const sumSales = (days: AdminLiveMentoringDailySales[]) =>
  days.reduce(
    (sum, day) => ({
      paidAmount: sum.paidAmount + day.paidAmount,
      paidCount: sum.paidCount + day.paidCount,
      refundAmount: sum.refundAmount + day.refundAmount,
      refundCount: sum.refundCount + day.refundCount,
    }),
    { paidAmount: 0, paidCount: 0, refundAmount: 0, refundCount: 0 },
  );

/**
 * 그래프에 쓸 날짜별 값. 거래가 없는 날은 0원으로 채워 날짜 간격을 유지한다.
 *
 * 첫 거래 전과 오늘 뒤는 채우지 않는다. 기간을 넓게 잡으면 빈 날만 길게 늘어난다.
 */
export const fillDays = (
  days: AdminLiveMentoringDailySales[],
  { from, to }: SalesPeriod,
): AdminLiveMentoringDailySales[] => {
  if (days.length === 0) return [];
  const firstDate = days[0].date;
  const today = dayjs().format(DATE_FORMAT);
  const start = from > firstDate ? from : firstDate;
  const end = to && to < today ? to : today;

  const byDate = new Map(days.map((day) => [day.date, day]));
  const filled: AdminLiveMentoringDailySales[] = [];
  for (let day = dayjs(start); ; day = day.add(1, 'day')) {
    const date = day.format(DATE_FORMAT);
    if (date > end) return filled;
    filled.push(
      byDate.get(date) ?? {
        date,
        paidAmount: 0,
        paidCount: 0,
        refundAmount: 0,
        refundCount: 0,
      },
    );
  }
};
