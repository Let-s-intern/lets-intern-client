import dayjs from '@/lib/dayjs';

const KST = 'Asia/Seoul';

/**
 * 지금 구매하면 받는 패스 이용 기간. 서버와 같이 구매일 00:00:00 부터 periodDays 일째 23:59:59 까지다.
 * 어드민의 구매가능기간(beginning~deadline)은 판매 기간이라 이용 기간으로 쓰지 않는다.
 */
export function getPassUsagePeriod(
  periodDays: number,
  now: dayjs.ConfigType = undefined,
): { startDate: string; endDate: string } {
  const start = dayjs(now).tz(KST).startOf('day');
  return {
    startDate: start.toISOString(),
    endDate: start.add(periodDays, 'day').subtract(1, 'second').toISOString(),
  };
}
