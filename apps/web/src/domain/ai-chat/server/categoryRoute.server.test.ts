/**
 * @jest-environment node
 */
import type { AiChatItemKind } from '../types/aiChat';
import type { CatalogItem } from './catalog.server';
import type { CategoryLanding } from './categoryRoute.server';

jest.mock('server-only', () => ({}));

const { findLaunchAlert, matchCategorySlug, pickLandingCards } =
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

function catalogItem(
  key: string,
  kind: AiChatItemKind,
  id: number,
): CatalogItem {
  return {
    key,
    kind,
    title: key,
    description: '',
    thumbnail: null,
    href: `/${key}`,
    price: null,
    recruit: null,
    schedule: null,
    searchText: key,
    ref: { kind, id },
  };
}

/** 운영 이력서 랜딩(2026-12-09)을 줄인 모양. FEATURED 가 맨 앞이 아니게 섞어 둔다 */
const RESUME_LANDING: CategoryLanding = {
  sectionList: [
    {
      displayType: 'CARDS',
      targetList: [
        { targetType: 'LIVE', targetId: 87 },
        { targetType: 'CHALLENGE', targetId: 449 },
        { targetType: 'VOD', targetId: 30 },
      ],
    },
    {
      displayType: 'FEATURED',
      targetList: [{ targetType: 'CHALLENGE', targetId: 449 }],
    },
    {
      displayType: 'CARDS',
      targetList: [
        { targetType: 'MAGNET', targetId: 15 },
        { targetType: 'MAGNET', targetId: 31 },
        { targetType: 'GUIDEBOOK', targetId: 6 },
      ],
    },
    {
      displayType: 'CARDS',
      targetList: [
        { targetType: 'LIVE_MENTORING', targetId: 11, mentorId: 1618 },
        { targetType: 'VOD', targetId: 30 },
        { targetType: 'BLOG', targetId: 68 },
      ],
    },
  ],
};

const CATALOG = [
  catalogItem('P449-0', 'CHALLENGE', 449),
  catalogItem('P30-0', 'VOD', 30),
  catalogItem('P6-0', 'GUIDEBOOK', 6),
  catalogItem('M15', 'LIVE_MENTORING', 1618),
  catalogItem('G15', 'MAGNET', 15),
  catalogItem('G31', 'MAGNET', 31),
  catalogItem('B68', 'BLOG', 68),
];

describe('pickLandingCards', () => {
  const keys = (items: CatalogItem[]) => items.map((i) => i.key);

  it('FEATURED 상품을 먼저 두고 섹션 순서대로 유료 상품 3장을 고른다', () => {
    // LIVE 87 은 카탈로그에 없어(마감) 건너뛰고, 두 번 나온 챌린지 449 는 한 번만 넣는다
    expect(keys(pickLandingCards(RESUME_LANDING, CATALOG, false))).toEqual([
      'P449-0',
      'P30-0',
      'P6-0',
    ]);
  });

  it('wantsFree 면 첫 장은 무료 자료, 나머지는 유료', () => {
    expect(keys(pickLandingCards(RESUME_LANDING, CATALOG, true))).toEqual([
      'G15',
      'P449-0',
      'P30-0',
    ]);
  });

  it('블로그는 빼고, 멘토링은 mentorId 로 잇고, 유료가 모자라면 무료 자료로 채운다', () => {
    const catalog = CATALOG.filter(
      (i) => i.key !== 'P6-0' && i.key !== 'P30-0',
    );

    expect(keys(pickLandingCards(RESUME_LANDING, catalog, false))).toEqual([
      'P449-0',
      'M15',
      'G15',
    ]);
  });
});

describe('findLaunchAlert', () => {
  function alert(key: string, title: string): CatalogItem {
    return {
      ...catalogItem(key, 'MAGNET', Number(key.slice(1))),
      title,
      description: '출시알림 신청 — 다음 기수가 열리면 알림',
    };
  }
  // 운영 /magnet 순서(id 내림차순)처럼 대기업 자기소개서가 먼저 온다
  const catalog = [
    catalogItem('G32', 'MAGNET', 32),
    alert('G25', '대기업 자기소개서 완성 챌린지'),
    alert('G23', '자기소개서 2주 완성 챌린지'),
    alert('G29', '기획/PM/PO 서류 완성 올인원 챌린지'),
  ];

  it('제목의 가장 긴 별칭으로 분류를 정한다', () => {
    expect(findLaunchAlert(catalog, 'personal-statement')?.key).toBe('G23');
    expect(findLaunchAlert(catalog, 'large-corp')?.key).toBe('G25');
    expect(findLaunchAlert(catalog, 'pm')?.key).toBe('G29');
  });

  it('출시알림이 아닌 무료 자료나 없는 분류는 고르지 않는다', () => {
    expect(findLaunchAlert(catalog, 'resume')).toBeUndefined();
  });
});
