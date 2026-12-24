import type {
  ProgramCategoryTarget,
  PublicProgramCategoryGroup,
} from '@/api/program-category/programCategory';
import dayjs from '@/lib/dayjs';
import {
  CATALOG_TYPES,
  filterCatalogTargets,
  getCatalogCategoryIds,
  getCatalogTitle,
  getRecruitStatus,
  parseCatalogQuery,
  toCatalogSearch,
} from './catalogFilter';

const groups: PublicProgramCategoryGroup[] = [
  {
    id: 1,
    title: '관심 직무',
    categoryList: [
      { id: 3, title: '마케팅', slug: 'marketing' },
      { id: 4, title: 'HR', slug: 'hr' },
    ],
  },
  {
    id: 2,
    title: '서류',
    categoryList: [{ id: 17, title: '대기업 자기소개서', slug: 'large-corp' }],
  },
];

const target = (
  targetType: ProgramCategoryTarget['targetType'],
  extra: Partial<ProgramCategoryTarget> = {},
): ProgramCategoryTarget => ({
  targetType,
  targetId: 1,
  title: 't',
  categoryIds: [1],
  ...extra,
});

const now = dayjs('2026-11-18T12:00:00');

describe('전체 프로그램 주소 필터', () => {
  it('없는 카테고리 id 는 버리고 유형은 하나만 받는다', () => {
    const q = parseCatalogQuery(
      new URLSearchParams('categoryId=3&categoryId=999&type=VOD'),
      groups,
    );
    expect(q).toEqual({ categoryIds: [3], type: 'VOD', status: null });
  });

  it('예전 jobCategory 링크를 노출 분류로 옮기고, classification 은 무시한다', () => {
    const q = parseCatalogQuery(
      new URLSearchParams(
        'jobCategory=MARKETING&jobCategory=LARGE_COMPANY&classification=ONE',
      ),
      groups,
    );
    expect(q).toEqual({
      categoryIds: [3, 17],
      type: 'CHALLENGE',
      status: null,
    });
  });

  it('주소로 되돌린다', () => {
    expect(toCatalogSearch({ categoryIds: [3, 4], type: 'LIVE' })).toBe(
      'categoryId=3&categoryId=4&type=LIVE',
    );
  });
});

describe('전체 프로그램 목록', () => {
  it('고른 유형만, 모집 중 → 예정 → 상시 → 마감 순', () => {
    const closed = target('CHALLENGE', { targetId: 1, deadline: '2026-11-01' });
    const always = target('CHALLENGE', { targetId: 2 });
    const open = target('CHALLENGE', {
      targetId: 3,
      beginning: '2026-11-10',
      deadline: '2026-11-30',
    });
    const upcoming = target('CHALLENGE', {
      targetId: 4,
      beginning: '2026-11-25',
      deadline: '2026-12-10',
    });
    const result = filterCatalogTargets(
      [closed, target('VOD', { targetId: 9 }), always, open, upcoming],
      'CHALLENGE',
      now,
    );
    expect(result.map((t) => t.targetId)).toEqual([3, 4, 2, 1]);
    expect(getRecruitStatus(upcoming, now)).toBe('UPCOMING');
  });

  it('어드민에서 정한 카드가 모집 상태보다 먼저 오고, 마감되면 정했어도 맨 뒤다', () => {
    const now = dayjs('2026-11-20T12:00:00');
    const make = (
      targetId: number,
      beginning: string,
      deadline: string,
      displayOrder: number | null,
    ) => target('CHALLENGE', { targetId, beginning, deadline, displayOrder });
    const result = filterCatalogTargets(
      [
        make(1, '2026-11-01T00:00:00', '2026-11-30T00:00:00', null),
        make(2, '2026-10-01T00:00:00', '2026-10-30T00:00:00', 0),
        make(3, '2026-11-01T00:00:00', '2026-11-30T00:00:00', 2),
        make(4, '2026-12-01T00:00:00', '2026-12-30T00:00:00', 1),
      ],
      'CHALLENGE',
      now,
    );
    expect(result.map((t) => t.targetId)).toEqual([4, 3, 1, 2]);
  });

  it('블로그·무료 자료집은 어떤 유형을 골라도 안 나온다', () => {
    for (const hidden of ['BLOG', 'MAGNET'] as const) {
      expect(filterCatalogTargets([target(hidden)], hidden, now)).toEqual([]);
    }
  });

  it('가이드북 유형을 고르면 가이드북만 나오고, 챌린지 목록에는 섞이지 않는다', () => {
    const guidebook = target('GUIDEBOOK', { targetId: 5 });
    const challenge = target('CHALLENGE', { targetId: 6 });
    expect(
      filterCatalogTargets([guidebook, challenge], 'GUIDEBOOK', now).map(
        (t) => t.targetId,
      ),
    ).toEqual([5]);
    expect(
      filterCatalogTargets([guidebook, challenge], 'CHALLENGE', now).map(
        (t) => t.targetId,
      ),
    ).toEqual([6]);
  });

  it('가이드북 칩은 VOD 뒤에 있고, type=GUIDEBOOK 주소를 받아 되돌린다', () => {
    const keys = CATALOG_TYPES.map((t) => t.key);
    expect(keys.indexOf('GUIDEBOOK')).toBe(keys.indexOf('VOD') + 1);
    expect(
      parseCatalogQuery(new URLSearchParams('type=GUIDEBOOK'), groups).type,
    ).toBe('GUIDEBOOK');
    expect(toCatalogSearch({ categoryIds: [], type: 'GUIDEBOOK' })).toBe(
      'type=GUIDEBOOK',
    );
  });

  it('유형을 안 고르면 챌린지, 기본값은 주소에 안 남는다', () => {
    expect(parseCatalogQuery(new URLSearchParams(''), groups).type).toBe(
      'CHALLENGE',
    );
    expect(
      parseCatalogQuery(new URLSearchParams('type=MAGNET'), groups).type,
    ).toBe('CHALLENGE');
    expect(toCatalogSearch({ categoryIds: [], type: 'CHALLENGE' })).toBe('');
    expect(toCatalogSearch({ categoryIds: [], type: 'VOD' })).toBe('type=VOD');
  });

  it('모집 상태: 모집 중은 상시 상품 포함, 예전 주소 값을 받는다', () => {
    const open = target('VOD', {
      targetId: 1,
      beginning: '2026-11-10',
      deadline: '2026-11-30',
    });
    const always = target('VOD', { targetId: 2 });
    const closed = target('VOD', { targetId: 3, deadline: '2026-11-01' });
    const ids = (status: 'PROCEEDING' | 'PREV' | 'POST') =>
      filterCatalogTargets([open, always, closed], 'VOD', now, status).map(
        (t) => t.targetId,
      );
    expect(ids('PROCEEDING')).toEqual([1, 2]);
    expect(ids('POST')).toEqual([3]);
    expect(
      parseCatalogQuery(new URLSearchParams('status=PREV'), groups).status,
    ).toBe('PREV');
    expect(
      toCatalogSearch({ categoryIds: [], type: 'CHALLENGE', status: 'POST' }),
    ).toBe('status=POST');
  });

  it('챌린지 제목에서 버전·기수를 뗀다', () => {
    expect(
      getCatalogTitle(
        target('CHALLENGE', {
          title: '[대학생·무경력자 Ver.] 이력서 1주 완성 챌린지 27기',
        }),
      ),
    ).toBe('이력서 1주 완성 챌린지');
    expect(
      getCatalogTitle(target('VOD', { title: '[VOD] 면접 27기 특강' })),
    ).toBe('[VOD] 면접 27기 특강');
    expect(
      getCatalogTitle(
        target('CHALLENGE', {
          title: '[🔥2027-상 공채] 대기업 자기소개서 완성 챌린지',
        }),
      ),
    ).toBe('[🔥2027-상 공채] 대기업 자기소개서 완성 챌린지');
    expect(
      getCatalogTitle(
        target('CHALLENGE', { title: '[인턴 Ver.] 포트폴리오 챌린지 58기' }),
      ),
    ).toBe('포트폴리오 챌린지');
    expect(
      getCatalogTitle(
        target('CHALLENGE', { title: '이력서 1주 완성 챌린지 30기' }),
      ),
    ).toBe('이력서 1주 완성 챌린지');
  });
});

describe('분류 필터에 보일 분류', () => {
  it('멘토링만 붙은 분류와 블로그만 붙은 분류는 빼고, 고른 분류는 남긴다', () => {
    const ids = getCatalogCategoryIds(
      [
        target('CHALLENGE', { categoryIds: [3, 61] }),
        target('LIVE_MENTORING', { categoryIds: [61, 62] }),
        target('BLOG', { categoryIds: [63] }),
        target('VOD', { categoryIds: [4] }),
      ],
      [64],
    );
    expect([...ids].sort((a, b) => a - b)).toEqual([3, 4, 61, 64]);
  });
});
