import { fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { AdminLiveMentoringDailySales } from '@/api/live-mentoring/liveMentoringSchema';

const salesQuery = vi.fn();

vi.mock('@/api/live-mentoring/liveMentoring', () => ({
  useAdminLiveMentoringSalesQuery: (mentorId?: number) => salesQuery(mentorId),
}));

// jsdom 은 차트가 쓰는 SVG 측정을 지원하지 않는다. 넘긴 값만 본다.
vi.mock('@mui/x-charts/BarChart', () => ({
  BarChart: (props: {
    xAxis: { data: string[] }[];
    series: { data: number[] }[];
  }) => (
    <div data-testid="chart">
      {props.xAxis[0].data
        .map((date, i) => `${date}=${props.series[0].data[i]}`)
        .join(' ')}
    </div>
  ),
}));

import { fillDays } from '../utils/sales';
import SalesSummary from './SalesSummary';

const day = (
  date: string,
  paid: [number, number],
  refund: [number, number] = [0, 0],
): AdminLiveMentoringDailySales => ({
  date,
  paidAmount: paid[0],
  paidCount: paid[1],
  refundAmount: refund[0],
  refundCount: refund[1],
});

const DAYS = [
  day('2026-10-31', [62000, 1]),
  day('2026-11-03', [0, 0], [31000, 1]),
  // 환불 뒤 같은 날 다시 결제했다.
  day('2026-12-23', [39000, 2], [19500, 1]),
];

const figure = (name: string) => screen.getByRole('group', { name });

describe('SalesSummary', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-24T12:00:00+09:00'));
    salesQuery.mockReturnValue({ data: { dailySalesList: DAYS } });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('처음에는 최근 30일을 보여주고, 재결제는 환불을 뺀 매출로 적는다', () => {
    render(<SalesSummary mentorId={21} />);
    expect(salesQuery).toHaveBeenCalledWith(21);
    expect(screen.getByLabelText('기간 시작')).toHaveValue('2026-11-25');
    expect(screen.getByLabelText('기간 종료')).toHaveValue('2026-12-24');
    expect(within(figure('판매건수')).getByText('2건')).toBeInTheDocument();
    expect(
      within(figure('판매건수')).getByText('결제액 39,000원'),
    ).toBeInTheDocument();
    expect(within(figure('환불건수')).getByText('1건')).toBeInTheDocument();
    expect(within(figure('매출액')).getByText('19,500원')).toBeInTheDocument();
  });

  it('날짜를 고르면 그 기간의 수치와 그래프로 바뀐다', () => {
    render(<SalesSummary />);
    fireEvent.change(screen.getByLabelText('기간 시작'), {
      target: { value: '2026-11-01' },
    });
    fireEvent.change(screen.getByLabelText('기간 종료'), {
      target: { value: '2026-11-04' },
    });
    expect(within(figure('판매건수')).getByText('0건')).toBeInTheDocument();
    expect(within(figure('매출액')).getByText('-31,000원')).toBeInTheDocument();
    expect(screen.getByTestId('chart')).toHaveTextContent(
      '2026-11-01=0 2026-11-02=0 2026-11-03=-31000 2026-11-04=0',
    );
  });

  it('전체를 누르면 모든 기간을 더한다', () => {
    render(<SalesSummary />);
    fireEvent.click(screen.getByRole('button', { name: '전체' }));
    expect(within(figure('판매건수')).getByText('3건')).toBeInTheDocument();
    expect(within(figure('매출액')).getByText('50,500원')).toBeInTheDocument();
  });

  it('조회에 실패하면 0원 대신 실패를 알린다', () => {
    salesQuery.mockReturnValue({ data: undefined, isError: true });
    render(<SalesSummary />);
    expect(screen.getByText('매출을 불러오지 못했습니다.')).toBeInTheDocument();
    expect(screen.queryByText('0원')).not.toBeInTheDocument();
  });

  it('그래프는 월이 바뀌어도 날짜를 이어 채우고 첫 거래 전과 오늘 뒤는 비운다', () => {
    const dates = fillDays(DAYS, { from: '2020-01-01', to: '2030-01-01' }).map(
      ({ date }) => date,
    );
    expect(dates.slice(0, 3)).toEqual([
      '2026-10-31',
      '2026-11-01',
      '2026-11-02',
    ]);
    expect(dates.at(-1)).toBe('2026-12-24');
    expect(dates).toHaveLength(55);
    expect(fillDays([], { from: '', to: '' })).toEqual([]);
  });
});
