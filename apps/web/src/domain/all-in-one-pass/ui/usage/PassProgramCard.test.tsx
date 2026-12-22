import { render } from '@testing-library/react';
import PassProgramCard, { type PassProgramCardData } from './PassProgramCard';

const renderSrc = (overrides: Partial<PassProgramCardData>) =>
  render(
    <PassProgramCard
      item={{
        programId: 503,
        title: '이력서 1주 완성 챌린지 29기',
        thumbnail: '',
        isChallenge: true,
        participation: 'IN_PROGRESS',
        ...overrides,
      }}
    />,
  )
    .container.querySelector('img')
    ?.getAttribute('src');

describe('패스 이용 카드 썸네일', () => {
  it('썸네일이 없는 챌린지는 유형별 기본 썸네일을 쓴다', () => {
    expect(renderSrc({})).toBe(
      '/images/challenge-default-thumbnail/career-start-ver.png',
    );
  });

  it('등록된 썸네일이 있거나 챌린지가 아니면 기본 썸네일을 쓰지 않는다', () => {
    expect(renderSrc({ thumbnail: '/a.png' })).toBe('/a.png');
    expect(renderSrc({ isChallenge: undefined })).toBeNull();
  });
});
