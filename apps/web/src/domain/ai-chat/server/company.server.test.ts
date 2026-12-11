/**
 * @jest-environment node
 */
import type { AiChatItemKind } from '../types/aiChat';
import type { CatalogItem } from './catalog.server';
import type { CategoryLanding } from './categoryRoute.server';

jest.mock('server-only', () => ({}));

const {
  findCompanyCards,
  matchCompany,
  findOgonggoJobs,
  findOgonggoSite,
  isJobSearch,
  toDeadlineLabel,
} = require('./company.server') as typeof import('./company.server');

function item(
  key: string,
  kind: AiChatItemKind,
  id: number,
  title: string,
  description = '',
): CatalogItem {
  return {
    key,
    kind,
    title,
    description,
    thumbnail: null,
    href: `/program/${key}`,
    price: null,
    recruit: null,
    schedule: null,
    searchText: title,
    ref: { kind, id },
  };
}

function mentoring(id: number, company?: string): CatalogItem {
  return {
    key: `M${id}`,
    kind: 'LIVE_MENTORING',
    title: `멘토 ${id} 1:1 LIVE 멘토링`,
    description: '',
    thumbnail: null,
    href: `/live-mentoring/${id}`,
    price: null,
    recruit: null,
    schedule: null,
    searchText: '',
    ref: { kind: 'LIVE_MENTORING', id },
    company,
  };
}

const catalog = [mentoring(1, '하이퍼커넥트'), mentoring(2)];

describe('matchCompany', () => {
  it.each([
    ['와디즈', '와디즈'],
    ['CJ 채용', 'CJ'],
    ['넥슨 자소서', '넥슨'],
    ['에이피알 멘토링', '에이피알'],
    ['cj제일제당 채용공고', 'CJ'],
    ['삼성전자 신입 면접 준비', '삼성'],
    ['NEXON', '넥슨'],
  ])('%s → %s', (query, company) => {
    expect(matchCompany(query, catalog)).toBe(company);
  });

  it('멘토 대표 경력 회사명도 기업명으로 본다', () => {
    expect(matchCompany('하이퍼커넥트 멘토', catalog)).toBe('하이퍼커넥트');
  });

  it('"반도체 대기업" 같은 멘토 회사명은 기업명으로 보지 않는다', () => {
    const generic = [
      mentoring(3, '반도체 대기업'),
      mentoring(4, '광고대행사'),
      mentoring(5, '렛츠커리어'),
    ];
    expect(matchCompany('반도체 대기업', generic)).toBeNull();
    expect(matchCompany('광고대행사', generic)).toBeNull();
    expect(matchCompany('렛츠커리어', generic)).toBeNull();
  });

  it.each([
    '이력서',
    'PM 포트폴리오',
    '채용 공고',
    '넥슨 게임 기획자가 되고 싶은데 포트폴리오를 어떻게 준비해야 할까요?',
    '네이버랑 카카오 중에 어디가 나아요',
  ])('%s 는 기업명 검색이 아니다', (query) => {
    expect(matchCompany(query, catalog)).toBeNull();
  });
});

/** 대기업 랜딩. 챌린지 2개와 LIVE 하나 */
const LARGE_CORP_LANDING: CategoryLanding = {
  sectionList: [
    {
      displayType: 'FEATURED',
      targetList: [
        { targetType: 'CHALLENGE', targetId: 21 },
        { targetType: 'CHALLENGE', targetId: 22 },
        { targetType: 'LIVE', targetId: 23 },
      ],
    },
  ],
};

function mockLanding(landing: CategoryLanding | null) {
  const fetchMock = jest.fn(async (_url: string) => ({
    ok: landing !== null,
    json: async () => ({ data: landing }),
  }));
  global.fetch = fetchMock as unknown as typeof fetch;
  return fetchMock;
}

const fillers = [
  item('P21-0', 'CHALLENGE', 21, '대기업 자소서 챌린지'),
  item('P22-0', 'CHALLENGE', 22, '인적성 챌린지'),
  item('P23-0', 'LIVE', 23, '공채 LIVE'),
];

describe('findCompanyCards', () => {
  const originalFetch = global.fetch;

  afterAll(() => {
    global.fetch = originalFetch;
  });

  it('같은 회사 멘토링을 먼저, 회사명이 든 프로그램·블로그를 그다음에 둔다', async () => {
    mockLanding(LARGE_CORP_LANDING);
    const catalog = [
      item('P1-0', 'LIVE', 1, '넥슨 게임 기획 LIVE'),
      mentoring(2, '넥슨코리아'),
      item('B3', 'BLOG', 3, '합격 후기', 'NEXON 신입 공채 합격 후기'),
      mentoring(4, '넥슨'),
      mentoring(5, '카카오'),
      ...fillers,
    ];

    const cards = await findCompanyCards(catalog, '넥슨');

    expect(cards.map((card) => card.key)).toEqual(['M2', 'M4', 'P1-0', 'B3']);
  });

  it('3장이 안 되면 대기업 분류 랜딩 카드로 채우고 같은 key 는 한 번만 둔다', async () => {
    const fetchMock = mockLanding(LARGE_CORP_LANDING);
    const catalog = [
      mentoring(2, 'CJ제일제당'),
      // 랜딩에도 있는 챌린지라 채울 때 다시 넣지 않는다
      item('P21-0', 'CHALLENGE', 21, 'CJ 대기업 자소서 챌린지'),
      fillers[1],
      fillers[2],
    ];

    const cards = await findCompanyCards(catalog, 'CJ');

    expect(cards.map((card) => card.key)).toEqual([
      'M2',
      'P21-0',
      'P22-0',
      'P23-0',
    ]);
    expect(String(fetchMock.mock.calls[0][0])).toContain(
      '/program-category/landing/large-corp',
    );
  });

  it('영문 기업명은 다른 영단어 안에서는 안 걸린다', async () => {
    mockLanding(null);
    const catalog = [
      item('P1-0', 'LIVE', 1, 'SKT 현직자 LIVE'),
      item('P2-0', 'LIVE', 2, 'KT 현직자 LIVE'),
    ];

    const cards = await findCompanyCards(catalog, 'KT');

    expect(cards.map((card) => card.key)).toEqual(['P2-0']);
  });

  it('최대 6장이다', async () => {
    const fetchMock = mockLanding(LARGE_CORP_LANDING);
    const catalog = Array.from({ length: 8 }, (_, i) =>
      mentoring(i + 1, '와디즈'),
    );

    const cards = await findCompanyCards(catalog, '와디즈');

    expect(cards).toHaveLength(6);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe('findOgonggoJobs', () => {
  const originalFetch = global.fetch;
  const NOW = new Date('2026-12-11T03:00:00Z'); // KST 12-11 12:00

  function mockJobs(items: unknown[], ok = true) {
    const fetchMock = jest.fn(async (_url: string) => ({
      ok,
      json: async () => ({ data: { items } }),
    }));
    global.fetch = fetchMock as unknown as typeof fetch;
    return fetchMock;
  }

  afterAll(() => {
    global.fetch = originalFetch;
  });

  const job = (id: number, companyName: string, extra = {}) => ({
    id,
    companyName,
    title: `공고 ${id}`,
    logoUrl: null,
    recruitmentType: 'ALWAYS',
    recruitmentEndAt: null,
    ...extra,
  });

  it('회사명이 맞는 공고만 남기고 앞의 3건을 공고 상세 주소와 함께 돌려준다', async () => {
    const fetchMock = mockJobs([
      job(1, 'CJ', {
        logoUrl: 'https://logo/cj.svg',
        recruitmentType: 'PERIOD',
        recruitmentEndAt: '2026-12-14T23:59:00',
      }),
      job(2, '숨고'),
      job(3, 'CJ올리브영'),
      job(4, 'CJ대한통운'),
    ]);

    const link = await findOgonggoJobs('CJ', NOW);

    const url = new URL(fetchMock.mock.calls[0][0]);
    expect(url.origin + url.pathname).toBe('https://ogonggo.co.kr/api/v1/jobs');
    expect(url.searchParams.get('keyword')).toBe('CJ');
    expect(url.searchParams.get('recruitmentStatus')).toBe('RECRUITING');
    expect(link).toEqual({
      company: 'CJ',
      count: 3,
      href: 'https://ogonggo.co.kr/?q=CJ',
      logoUrl: 'https://logo/cj.svg',
      jobs: [
        {
          title: '공고 1',
          companyName: 'CJ',
          href: 'https://ogonggo.co.kr/jobs/1',
          deadlineLabel: 'D-3',
        },
        {
          title: '공고 3',
          companyName: 'CJ올리브영',
          href: 'https://ogonggo.co.kr/jobs/3',
          deadlineLabel: '상시',
        },
        {
          title: '공고 4',
          companyName: 'CJ대한통운',
          href: 'https://ogonggo.co.kr/jobs/4',
          deadlineLabel: '상시',
        },
      ],
    });
  });

  it('별칭(영문)으로 적힌 회사명도 그 회사로 본다', async () => {
    mockJobs([
      job(7, '네이버웹툰'),
      job(8, '안랩클라우드메이트'),
      job(9, 'NAVER Cloud'),
    ]);

    const link = await findOgonggoJobs('네이버', NOW);

    expect(link?.count).toBe(2);
    expect(link?.jobs.map((j) => j.href)).toEqual([
      'https://ogonggo.co.kr/jobs/7',
      'https://ogonggo.co.kr/jobs/9',
    ]);
  });

  it('회사명이 맞는 공고가 없거나 부르지 못하면 null', async () => {
    mockJobs([job(2, '숨고')]);
    expect(await findOgonggoJobs('넥슨', NOW)).toBeNull();

    mockJobs([], false);
    expect(await findOgonggoJobs('넥슨', NOW)).toBeNull();

    global.fetch = jest.fn(async () => {
      throw new Error('timeout');
    }) as unknown as typeof fetch;
    jest.spyOn(console, 'error').mockImplementation(() => {});
    expect(await findOgonggoJobs('넥슨', NOW)).toBeNull();
  });
});

describe('toDeadlineLabel', () => {
  const NOW = new Date('2026-12-11T16:00:00Z'); // KST 12-12 01:00

  it.each([
    [{ recruitmentType: 'ALWAYS', recruitmentEndAt: null }, '상시'],
    [
      { recruitmentType: 'PERIOD', recruitmentEndAt: '2026-12-12T23:59:00' },
      '오늘 마감',
    ],
    [
      { recruitmentType: 'PERIOD', recruitmentEndAt: '2026-12-13T23:59:00' },
      'D-1',
    ],
  ])('%j → %s', (row, label) => {
    expect(toDeadlineLabel(row, NOW)).toBe(label);
  });
});

describe('isJobSearch', () => {
  it('채용공고를 찾는 질문을 알아본다', () => {
    expect(isJobSearch('공고')).toBe(true);
    expect(isJobSearch('채용공고 어디서 봐요?')).toBe(true);
    expect(isJobSearch('마케팅 인턴 공고 추천')).toBe(true);
    expect(isJobSearch('채용 정보 사이트 알려줘')).toBe(true);
  });

  it('채용공고가 아닌 질문은 아니다', () => {
    expect(isJobSearch('넥슨 채용')).toBe(false);
    expect(isJobSearch('자소서 첨삭 받고 싶어요')).toBe(false);
  });
});

describe('findOgonggoSite', () => {
  const originalFetch = global.fetch;
  const HREF =
    'https://ogonggo.co.kr/?utm_source=letscareer&utm_medium=referral&utm_campaign=ai_search';

  afterAll(() => {
    global.fetch = originalFetch;
  });

  it('모집 중 공고 수와, 회사가 겹치지 않게 첫 화면 앞쪽 공고 3건을 돌려준다', async () => {
    const row = (id: number, companyName: string, logoUrl: string | null) => ({
      id,
      companyName,
      title: `공고 ${id}`,
      logoUrl,
      recruitmentType: 'PERIOD',
      recruitmentEndAt: '2026-12-14T23:59:59',
    });
    global.fetch = jest.fn(async () => ({
      ok: true,
      json: async () => ({
        data: {
          items: [
            row(1, '라포랩스', 'https://logo/1.png'),
            row(2, '라포랩스', 'https://logo/1.png'),
            row(3, '당근', null),
            row(4, 'SK쉴더스', 'https://logo/4.png'),
            row(5, '토스', null),
          ],
          pageInfo: { totalElements: 4580 },
        },
      }),
    })) as unknown as typeof fetch;

    const site = await findOgonggoSite(new Date('2026-12-11T03:00:00Z'));

    expect(site.href).toBe(HREF);
    expect(site.openCount).toBe(4580);
    expect(site.jobs).toEqual([
      {
        title: '공고 1',
        companyName: '라포랩스',
        href: 'https://ogonggo.co.kr/jobs/1',
        deadlineLabel: 'D-3',
        logoUrl: 'https://logo/1.png',
      },
      {
        title: '공고 3',
        companyName: '당근',
        href: 'https://ogonggo.co.kr/jobs/3',
        deadlineLabel: 'D-3',
        logoUrl: null,
      },
      {
        title: '공고 4',
        companyName: 'SK쉴더스',
        href: 'https://ogonggo.co.kr/jobs/4',
        deadlineLabel: 'D-3',
        logoUrl: 'https://logo/4.png',
      },
    ]);
  });

  it('오공고를 부르지 못해도 링크는 보낸다', async () => {
    global.fetch = jest.fn(async () => ({
      ok: false,
      json: async () => ({}),
    })) as unknown as typeof fetch;
    expect(await findOgonggoSite()).toEqual({
      href: HREF,
      openCount: null,
      jobs: [],
    });

    global.fetch = jest.fn(async () => {
      throw new Error('timeout');
    }) as unknown as typeof fetch;
    jest.spyOn(console, 'error').mockImplementation(() => {});
    expect(await findOgonggoSite()).toEqual({
      href: HREF,
      openCount: null,
      jobs: [],
    });
  });
});
