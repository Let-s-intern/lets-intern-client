/**
 * @jest-environment node
 */
jest.mock('server-only', () => ({}));

const { matchCategorySlug } =
  require('./categoryRoute.server') as typeof import('./categoryRoute.server');

describe('matchCategorySlug', () => {
  it.each([
    ['이력서', 'resume'],
    ['자소서', 'personal-statement'],
    ['포폴', 'portfolio'],
    ['PM', 'pm'],
    ['면접', 'interview'],
    ['인적성', 'aptitude'],
    ['GSAT', 'aptitude'],
    ['서비스 기획', 'pm'],
    ['자소서 챌린지', 'personal-statement'],
  ])('%s → %s', (query, slug) => {
    expect(matchCategorySlug(query)).toEqual({ slug, wantsFree: false });
  });

  it('양식·템플릿·자료가 있으면 wantsFree', () => {
    expect(matchCategorySlug('이력서 양식')).toEqual({
      slug: 'resume',
      wantsFree: true,
    });
  });

  it('더 긴 별칭이 먼저 걸린다', () => {
    expect(matchCategorySlug('대기업 자소서')?.slug).toBe('large-corp');
  });

  it('분류가 둘이면 먼저 나온 것을 쓴다', () => {
    expect(matchCategorySlug('이력서 자기소개서 양식')).toEqual({
      slug: 'resume',
      wantsFree: true,
    });
  });

  it.each([
    // 별칭이 없다. Push 1 의 무료 자료 카탈로그로 AI 가 처리한다
    '자유양식',
    '아주대 공대',
    '무경력 대학생인데 이력서를 어떻게 시작해야 할지 모르겠어요',
    '이력서 어떻게 써요?',
  ])('%s → null', (query) => {
    expect(matchCategorySlug(query)).toBeNull();
  });
});
