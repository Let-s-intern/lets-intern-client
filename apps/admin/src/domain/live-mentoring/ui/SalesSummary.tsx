import { Button } from '@mui/material';
import { BarChart } from '@mui/x-charts/BarChart';
import { useState } from 'react';

import { useAdminLiveMentoringSalesQuery } from '@/api/live-mentoring/liveMentoring';
import UsageDateRangeFilter from '@/domain/admin/usage/ui/UsageDateRangeFilter';
import { formatPrice } from '../constants';
import {
  ALL_PERIOD,
  fillDays,
  filterByPeriod,
  netSales,
  recentPeriod,
  type SalesPeriod,
  sumSales,
} from '../utils/sales';

const BAR_COLOR = '#4D55F5';

interface SalesSummaryProps {
  /** 주면 그 멘토의 매출만 본다. 생략하면 전체. */
  mentorId?: number;
}

const Figure = ({
  label,
  value,
  detail,
}: {
  label: string;
  value: string;
  detail: string;
}) => (
  <div role="group" aria-label={label} className="flex flex-col gap-0.5">
    <span className="text-xs text-neutral-40">{label}</span>
    <span className="text-xl font-semibold text-neutral-0">{value}</span>
    <span className="text-xs text-neutral-40">{detail}</span>
  </div>
);

/**
 * 1대1 라이브 멘토링 매출 요약과 일별 그래프.
 *
 * 매출액은 결제액에서 환불액을 뺀 값이다. 결제는 결제한 날, 환불은 환불한 날에 잡힌다.
 * 환불 뒤 다시 결제하면 결제액은 두 번 잡히지만 환불액이 옛 결제를 상쇄한다.
 */
const SalesSummary = ({ mentorId }: SalesSummaryProps) => {
  const [period, setPeriod] = useState<SalesPeriod>(recentPeriod);
  const { data, isLoading, isError } =
    useAdminLiveMentoringSalesQuery(mentorId);

  // 실패를 0원으로 보여주면 매출이 없는 것으로 읽힌다.
  if (isError || isLoading) {
    return (
      <p className="rounded-lg border border-neutral-80 px-4 py-6 text-center text-xsmall14 text-neutral-40">
        {isError ? '매출을 불러오지 못했습니다.' : '매출을 불러오는 중...'}
      </p>
    );
  }

  const allDays = data?.dailySalesList ?? [];
  const total = sumSales(filterByPeriod(allDays, period));
  const days = fillDays(allDays, period);

  return (
    <section
      aria-label="매출 요약"
      className="flex flex-col gap-4 rounded-lg border border-neutral-80 px-4 py-4"
    >
      <UsageDateRangeFilter
        label="기간"
        from={period.from}
        to={period.to}
        onChange={setPeriod}
        trailing={
          <>
            <Button size="small" onClick={() => setPeriod(recentPeriod())}>
              최근 30일
            </Button>
            <Button size="small" onClick={() => setPeriod(ALL_PERIOD)}>
              전체
            </Button>
          </>
        }
      />

      <div className="flex flex-wrap gap-x-12 gap-y-4">
        <Figure
          label="판매건수"
          value={`${total.paidCount.toLocaleString('ko-KR')}건`}
          detail={`결제액 ${formatPrice(total.paidAmount)}`}
        />
        <Figure
          label="환불건수"
          value={`${total.refundCount.toLocaleString('ko-KR')}건`}
          detail={`환불액 ${formatPrice(total.refundAmount)}`}
        />
        <Figure
          label="매출액"
          value={formatPrice(netSales(total))}
          detail="결제액 - 환불액"
        />
      </div>

      {days.length === 0 ? (
        <p className="py-6 text-center text-xsmall14 text-neutral-40">
          이 기간에는 결제가 없습니다.
        </p>
      ) : (
        <div>
          <p className="text-xs text-neutral-40">일별 매출</p>
          <BarChart
            height={220}
            // 기간을 바꾸면 이전 막대가 겹쳐 움직여 값을 잘못 읽게 된다.
            skipAnimation
            margin={{ left: 72, right: 16, top: 16, bottom: 28 }}
            borderRadius={4}
            grid={{ horizontal: true }}
            xAxis={[
              {
                data: days.map((day) => day.date),
                scaleType: 'band',
                valueFormatter: (date: string, context) =>
                  context.location === 'tick'
                    ? date.slice(5).replace('-', '.')
                    : date,
              },
            ]}
            yAxis={[
              {
                valueFormatter: (value: number) =>
                  value.toLocaleString('ko-KR'),
              },
            ]}
            series={[
              {
                data: days.map(netSales),
                label: '매출',
                color: BAR_COLOR,
                valueFormatter: (value, { dataIndex }) => {
                  const day = days[dataIndex];
                  return `${formatPrice(value ?? 0)} (결제 ${formatPrice(day.paidAmount)}, 환불 ${formatPrice(day.refundAmount)})`;
                },
              },
            ]}
            slotProps={{ legend: { hidden: true } }}
          />
        </div>
      )}
    </section>
  );
};

export default SalesSummary;
