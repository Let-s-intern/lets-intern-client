/**
 * @jest-environment jsdom
 */
import { fireEvent, render, screen } from '@testing-library/react';

import { MypageApplication } from '@/api/application';

import ApplicationCard from './ApplicationCard';

jest.mock('@/api/review/review', () => ({
  __esModule: true,
  useCreateLiveMentoringReviewMutation: () => ({
    mutate: jest.fn(),
    isPending: false,
  }),
}));

// 가격 모달은 axios 를 끌고 와 jsdom 에서 import.meta 로 깨진다. 이 테스트와 무관하다.
jest.mock('../../modal/PriceInfoModal', () => ({
  __esModule: true,
  default: () => null,
}));

const makeApplication = (
  overrides: Partial<MypageApplication>,
): MypageApplication =>
  ({
    id: 19451,
    programId: 12,
    programType: 'LIVE_MENTORING',
    programTitle: '합격 서류 준비 A to Z',
    reviewId: null,
    ...overrides,
  }) as MypageApplication;

describe('ApplicationCard 후기 버튼', () => {
  beforeAll(() => {
    if (!document.getElementById('modal')) {
      const root = document.createElement('div');
      root.id = 'modal';
      document.body.appendChild(root);
    }
  });

  it('1:1 멘토링 작성 대기 카드는 후기 모달을 연다', () => {
    render(
      <ApplicationCard
        application={makeApplication({})}
        hasReviewButton
        reviewType="CREATE"
      />,
    );

    const button = screen.getByRole('button', { name: '후기 작성하기' });
    expect(
      screen.queryByText('1:1 멘토링, 어떠셨나요?'),
    ).not.toBeInTheDocument();

    fireEvent.click(button);

    expect(screen.getByText('1:1 멘토링, 어떠셨나요?')).toBeVisible();
  });

  it('1:1 멘토링 작성 완료 카드에는 후기 버튼이 없다', () => {
    render(
      <ApplicationCard
        application={makeApplication({ reviewId: 1872 })}
        hasReviewButton
        reviewType="EDIT"
      />,
    );

    expect(screen.queryByText('후기 확인하기')).not.toBeInTheDocument();
    expect(screen.queryByText('후기 작성하기')).not.toBeInTheDocument();
  });

  it('라이브 카드는 기존 후기 작성 페이지로 링크한다', () => {
    render(
      <ApplicationCard
        application={makeApplication({ programType: 'LIVE', programId: 7 })}
        hasReviewButton
        reviewType="CREATE"
      />,
    );

    expect(screen.getByRole('link', { name: '후기 작성하기' })).toHaveAttribute(
      'href',
      '/mypage/review/new/live/7?application=19451',
    );
  });
});

describe('ApplicationCard 썸네일', () => {
  const renderSrc = (programThumbnail: string) =>
    render(
      <ApplicationCard
        application={makeApplication({
          programType: 'CHALLENGE',
          programTitle: '포트폴리오 10일 완성 챌린지 46기',
          programThumbnail,
        })}
      />,
    )
      .container.querySelector('img')
      ?.getAttribute('src');

  it('썸네일이 없는 챌린지는 유형별 기본 썸네일을 쓴다', () => {
    expect(renderSrc('')).toBe(
      '/images/challenge-default-thumbnail/portfolio.png',
    );
  });

  it('등록된 썸네일이 있으면 그대로 쓴다', () => {
    expect(renderSrc('/a.png')).toBe('/a.png');
  });
});
