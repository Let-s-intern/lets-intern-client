jest.mock('@letscareer/api', () => ({
  createDefaultAxios: jest.fn(() => ({})),
  createV2Axios: jest.fn(() => ({})),
  fetchJson: jest.fn(),
}));

jest.mock('next/navigation', () => ({
  ...jest.requireActual('next/navigation'),
  useRouter: () => ({ push: jest.fn() }),
}));

import type { MypageApplicationCardConfig } from '@/domain/mypage/application/utils/applicationCardConfig';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import { getDetailHref, MypageApplicationCard } from './NewApplicationCard';

describe('신청 카드 상세 경로', () => {
  it('LIVE_MENTORING은 라이브 멘토링 상세로 이동한다', () => {
    expect(
      getDetailHref({
        id: 1,
        programId: 1,
        programTypeKey: 'LIVE_MENTORING',
        thumbnail: '',
        title: '라이브 멘토링',
        description: '',
        statusLabel: '참여중',
        categoryLabel: 'LIVE 멘토링',
        dateLabel: '진행기간',
        dateText: '',
        isCompleted: false,
      }),
    ).toBe('/live-mentoring/1');
  });

  it('기존 LIVE는 기존 상세 경로를 유지한다', () => {
    expect(
      getDetailHref({
        id: 1,
        programId: 2,
        programTypeKey: 'LIVE',
        thumbnail: '',
        title: 'LIVE 클래스',
        description: '',
        statusLabel: '참여중',
        categoryLabel: 'LIVE 클래스',
        dateLabel: '진행기간',
        dateText: '',
        isCompleted: false,
      }),
    ).toBe('/program/live/2');
  });
});

describe('신청 카드 썸네일', () => {
  const config: MypageApplicationCardConfig = {
    id: 1,
    programId: 502,
    programTypeKey: 'CHALLENGE',
    thumbnail: '',
    title: '기필코 경험정리 챌린지 38기',
    description: '',
    statusLabel: '참여예정',
    categoryLabel: '챌린지',
    dateLabel: '진행기간',
    dateText: '',
    isCompleted: false,
  };
  const renderSrc = (override: Partial<MypageApplicationCardConfig>) =>
    render(
      <QueryClientProvider client={new QueryClient()}>
        <MypageApplicationCard config={{ ...config, ...override }} />
      </QueryClientProvider>,
    )
      .container.querySelector('img')
      ?.getAttribute('src');

  it.each([
    ['기필코 경험정리 챌린지 38기', 'experience-summary.png'],
    ['이력서 1주 완성 챌린지 30기', 'career-start-ver.png'],
    ['포트폴리오 10일 완성 챌린지 46기', 'portfolio.png'],
  ])('썸네일이 없는 챌린지는 기본 썸네일을 쓴다: %s', (title, file) => {
    expect(renderSrc({ title })).toBe(
      `/images/challenge-default-thumbnail/${file}`,
    );
  });

  it('등록된 썸네일이 있으면 그대로 쓴다', () => {
    expect(renderSrc({ thumbnail: 'https://example.com/a.png' })).toBe(
      'https://example.com/a.png',
    );
  });

  it('기본 썸네일이 없는 유형과 챌린지가 아닌 프로그램은 이미지를 그리지 않는다', () => {
    expect(renderSrc({ title: '인적성 챌린지 1기' })).toBeUndefined();
    expect(
      renderSrc({ programTypeKey: 'VOD', title: '이력서 특강' }),
    ).toBeUndefined();
  });
});
