/**
 * @jest-environment jsdom
 */
import dayjs from '@/lib/dayjs';
import { render, screen } from '@testing-library/react';

let mockTestDate: string | null = null;
jest.mock('next/navigation', () => ({
  useSearchParams: () => ({ get: () => mockTestDate }),
}));
const mockUseChallengeHome = jest.fn();
jest.mock('@/api/challenge/challenge', () => ({
  useChallengeHome: (...args: unknown[]) => mockUseChallengeHome(...args),
}));
// 아래 이유로 해시 주소를 쓴다. 실제 주소 판정은 aptitudeUrl.test.ts 에서 본다
jest.mock('../../utils/aptitudeUrl', () => ({
  isAptitudeUrl: (url: string) => url === '#aptitude',
}));

import NotionDashboardEntry from './NotionDashboardEntry';

// jsdom 은 location.replace 를 바꿔 끼울 수 없다. 해시 이동은 실제로 일어나므로 그것으로 확인한다
const NOTION_URL = '#notion';
const APTITUDE_URL = '#aptitude';
const START = dayjs('2026-12-28T19:00:00');

const renderEntry = (notionUrl = NOTION_URL) =>
  render(
    <NotionDashboardEntry
      challengeId={566}
      notionUrl={notionUrl}
      startDate={START}
    />,
  );

beforeEach(() => {
  mockTestDate = null;
  window.location.hash = '';
  mockUseChallengeHome.mockReset();
  mockUseChallengeHome.mockReturnValue({ isSuccess: false, isError: false });
});

afterEach(() => {
  jest.useRealTimers();
});

const setNow = (date: string) =>
  jest.useFakeTimers().setSystemTime(dayjs(date).valueOf());

describe('NotionDashboardEntry', () => {
  it('이용 로그를 남기는 홈 API 가 끝나기 전에는 이동하지 않는다', () => {
    setNow('2026-12-29T10:00:00');
    renderEntry();

    expect(mockUseChallengeHome).toHaveBeenCalledWith(566, {
      testDate: undefined,
    });
    expect(window.location.hash).toBe('');
  });

  it.each([
    { isSuccess: true, isError: false },
    { isSuccess: false, isError: true },
  ])('홈 API 가 끝나면 성공이든 실패든 노션으로 간다 %o', (result) => {
    setNow('2026-12-29T10:00:00');
    mockUseChallengeHome.mockReturnValue(result);
    renderEntry();

    expect(window.location.hash).toBe(NOTION_URL);
  });

  it('시작 전에는 로그도 이동도 없이 시작 시각을 알린다', () => {
    setNow('2026-12-28T18:59:00');
    renderEntry();

    expect(mockUseChallengeHome).toHaveBeenCalledWith(undefined, {
      testDate: undefined,
    });
    expect(window.location.hash).toBe('');
    expect(
      screen.getByText('12월 28일 19:00부터 입장할 수 있어요.'),
    ).toBeTruthy();
  });

  it('인적성 플랫폼 링크는 시작 전에도 이용 로그를 남긴 뒤에 이동한다', () => {
    setNow('2026-12-28T18:59:00');
    renderEntry(APTITUDE_URL);

    expect(mockUseChallengeHome).toHaveBeenCalledWith(566, {
      testDate: undefined,
    });
    expect(window.location.hash).toBe('');
    expect(screen.queryByText('아직 챌린지 시작 전이에요')).toBeNull();
  });

  it.each([
    { isSuccess: true, isError: false },
    { isSuccess: false, isError: true },
  ])(
    '인적성 플랫폼 링크는 시작 전에도 홈 API 가 끝나면 이동한다 %o',
    (result) => {
      setNow('2026-12-28T18:59:00');
      mockUseChallengeHome.mockReturnValue(result);
      renderEntry(APTITUDE_URL);

      expect(window.location.hash).toBe(APTITUDE_URL);
    },
  );

  it('어드민 미리보기는 testDate 를 지금으로 본다', () => {
    setNow('2026-12-20T10:00:00');
    mockTestDate = '2026-12-29T10:00:00';
    mockUseChallengeHome.mockReturnValue({ isSuccess: true, isError: false });
    renderEntry();

    expect(window.location.hash).toBe(NOTION_URL);
  });
});
