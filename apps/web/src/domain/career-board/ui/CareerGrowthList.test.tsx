jest.mock('@letscareer/api', () => ({
  createDefaultAxios: jest.fn(() => ({})),
  createV2Axios: jest.fn(() => ({})),
  fetchJson: jest.fn(),
}));

jest.mock('next/navigation', () => ({
  ...jest.requireActual('next/navigation'),
  useRouter: () => ({ push: jest.fn() }),
}));

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import type { CareerGrowthItem } from '../utils/careerGrowth';
import { toCareerGrowthCardConfigs } from '../utils/careerGrowthCard';
import CareerGrowthList from './CareerGrowthList';

const renderSrc = (overrides: Partial<CareerGrowthItem>) => {
  const item: CareerGrowthItem = {
    id: 1,
    programId: 502,
    thumbnail: '',
    status: '참여예정',
    programType: '챌린지',
    programTypeKey: 'CHALLENGE',
    programStatusType: 'PREV',
    startDate: '27.01.04',
    endDate: '27.01.10',
    createDate: '26.12.21',
    title: '기필코 경험정리 챌린지 38기',
    description: '',
    purchasePlan: '',
    contentUrl: '',
    contentFileUrl: '',
    isDownloaded: false,
    chatLink: '',
    chatPassword: '',
    isMembershipApplied: false,
    ...overrides,
  };
  return render(
    <QueryClientProvider client={new QueryClient()}>
      <CareerGrowthList items={toCareerGrowthCardConfigs([item], 'PROGRAM')} />
    </QueryClientProvider>,
  )
    .container.querySelector('img')
    ?.getAttribute('src');
};

describe('커리어 성장 카드 썸네일', () => {
  it('썸네일이 없는 챌린지는 유형별 기본 썸네일을 쓴다', () => {
    expect(renderSrc({})).toBe(
      '/images/challenge-default-thumbnail/experience-summary.png',
    );
  });

  it('등록된 썸네일이 있으면 그대로 쓴다', () => {
    expect(renderSrc({ thumbnail: 'https://example.com/a.png' })).toBe(
      'https://example.com/a.png',
    );
  });

  it('챌린지가 아니면 기본 썸네일을 쓰지 않는다', () => {
    expect(
      renderSrc({ programTypeKey: 'LIVE', title: '경험정리 특강' }),
    ).toBeUndefined();
  });
});
