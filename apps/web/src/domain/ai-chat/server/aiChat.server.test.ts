/**
 * @jest-environment node
 */
import type { AiChatItemKind, AiChatTrace } from '../types/aiChat';
import type { CatalogItem } from './catalog.server';
import type { CategoryLanding } from './categoryRoute.server';

jest.mock('server-only', () => ({}));

const mockCatalog: CatalogItem[] = [
  catalogItem(
    'P1-0',
    '이력서 1주 완성 챌린지',
    '이력서 챌린지',
    'CHALLENGE',
    1,
  ),
  catalogItem(
    'G2',
    '자유양식 이력서 템플릿',
    '이력서 무료 양식 템플릿',
    'MAGNET',
    2,
  ),
  catalogItem('P3-0', 'PM 실무 LIVE 클래스', 'PM 기획 LIVE', 'LIVE', 3),
  catalogItem('B4', '넥슨 합격 자소서 후기', '넥슨 자소서', 'BLOG', 4),
];

jest.mock('./catalog.server', () => ({
  ...jest.requireActual('./catalog.server'),
  getCatalog: async () => mockCatalog,
}));

const { answerAiChat, keywordAnswer } =
  require('./aiChat.server') as typeof import('./aiChat.server');

function catalogItem(
  key: string,
  title: string,
  searchText: string,
  kind: AiChatItemKind,
  id: number,
): CatalogItem {
  return {
    key,
    kind,
    title,
    description: '',
    thumbnail: null,
    href: `/program/${key}`,
    price: null,
    recruit: null,
    schedule: null,
    searchText,
    ref: { kind, id },
  };
}

function newTrace(): AiChatTrace {
  return {
    source: 'ai',
    model: null,
    toolCalls: [],
    followUp: false,
    promptTokens: 0,
    completionTokens: 0,
    cacheHitTokens: 0,
    catalogSize: 0,
    error: null,
  };
}

/** DeepSeek 가 도구 없이 답변만 돌려준 상황 */
function mockDeepSeekAnswerOnly(content: string) {
  global.fetch = jest.fn(async () => ({
    ok: true,
    json: async () => ({
      choices: [{ message: { role: 'assistant', content } }],
      usage: {},
    }),
  })) as unknown as typeof fetch;
}

describe('keywordAnswer', () => {
  it('키워드가 맞으면 맞은 수가 많은 순서로 카드를 채운다', () => {
    const result = keywordAnswer(mockCatalog, '이력서 양식');

    expect(result.panel?.type).toBe('recommend');
    expect(
      result.panel?.type === 'recommend' &&
        result.panel.items.map((i) => i.key),
    ).toEqual(['G2', 'P1-0']);
  });

  it('맞은 수가 같으면 카탈로그 순서(최신 먼저)를 지킨다', () => {
    const catalog = [
      catalogItem(
        'G58',
        '마케팅 포트폴리오 자료집',
        '마케팅 자료집',
        'MAGNET',
        58,
      ),
      catalogItem('G16', '마케팅 직무 자료집', '마케팅 자료집', 'MAGNET', 16),
    ];

    const result = keywordAnswer(catalog, '마케팅 자료집');

    expect(
      result.panel?.type === 'recommend' &&
        result.panel.items.map((i) => i.key),
    ).toEqual(['G58', 'G16']);
  });

  it('하나도 안 맞으면 패널은 null', () => {
    expect(keywordAnswer(mockCatalog, '안녕하세요').panel).toBeNull();
  });
});

describe('answerAiChat 카드 채우기', () => {
  const originalFetch = global.fetch;

  beforeAll(() => {
    process.env.DEEPSEEK_API_KEY = 'test';
  });

  afterAll(() => {
    global.fetch = originalFetch;
    delete process.env.DEEPSEEK_API_KEY;
  });

  it('AI 가 카드 없이 답하면 키워드 매칭 카드로 채우고 source 를 남긴다', async () => {
    mockDeepSeekAnswerOnly('어떤 직무를 준비하세요?');
    const trace = newTrace();

    const result = await answerAiChat('PM', [], trace);

    expect(result.mode).toBe('ai');
    expect(result.answer).toBe('어떤 직무를 준비하세요?');
    expect(
      result.panel?.type === 'recommend' &&
        result.panel.items.map((i) => i.key),
    ).toEqual(['P3-0']);
    expect(trace.source).toBe('ai_keyword_cards');
  });

  it('키워드가 하나도 안 맞으면 카드는 비워 두고 source 는 ai 그대로', async () => {
    mockDeepSeekAnswerOnly('안녕하세요! 무엇을 도와드릴까요?');
    const trace = newTrace();

    const result = await answerAiChat('안녕', [], trace);

    expect(result.answer).toBe('안녕하세요! 무엇을 도와드릴까요?');
    expect(result.panel).toBeNull();
    expect(trace.source).toBe('ai');
  });

  it('프롬프트에 비슷한 상품이면 최근 등록한 것을 먼저 띄우라고 알린다', async () => {
    mockDeepSeekAnswerOnly('요즘 많이 찾는 것들이에요.');

    await answerAiChat('요즘 들을 만한 것 추천해 주세요', [], newTrace());

    const [, init] = (global.fetch as jest.Mock).mock.calls[0] as [
      string,
      { body: string },
    ];
    expect(init.body).toContain(
      '비슷하게 맞는 상품이 여럿이면 최근 등록한 것을 먼저 띄운다',
    );
    expect(init.body).toContain('종류마다 최근 등록한 것이 앞에 있다');
  });
});

/** 이력서 랜딩 모양. FEATURED 챌린지, 무료 자료, LIVE 순 */
const LANDING: CategoryLanding = {
  sectionList: [
    {
      displayType: 'FEATURED',
      targetList: [{ targetType: 'CHALLENGE', targetId: 1 }],
    },
    {
      displayType: 'CARDS',
      targetList: [
        { targetType: 'MAGNET', targetId: 2 },
        { targetType: 'LIVE', targetId: 3 },
      ],
    },
  ],
};

/** 분류 랜딩 조회는 LANDING 을, DeepSeek 는 도구 없는 답변을 돌려준다 */
function mockLandingAndDeepSeek(content: string) {
  const fetchMock = jest.fn(async (url: string) => ({
    ok: true,
    json: async () =>
      url.includes('/program-category/landing/')
        ? { data: LANDING }
        : url.includes('/api/v1/jobs')
          ? {
              data: {
                items: [
                  {
                    id: 9,
                    companyName: '넥슨코리아',
                    title: '게임 기획 인턴',
                    logoUrl: null,
                    recruitmentType: 'ALWAYS',
                    recruitmentEndAt: null,
                  },
                ],
              },
            }
          : {
              choices: [{ message: { role: 'assistant', content } }],
              usage: {},
            },
  }));
  global.fetch = fetchMock as unknown as typeof fetch;
  return fetchMock;
}

describe('answerAiChat 분류 라우팅', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    process.env.DEEPSEEK_API_KEY = 'test';
  });

  afterAll(() => {
    global.fetch = originalFetch;
    delete process.env.DEEPSEEK_API_KEY;
  });

  it('짧은 분류 검색어는 랜딩 카드로 답하고 AI 는 도구 없이 답변만 쓴다', async () => {
    const fetchMock = mockLandingAndDeepSeek(
      '이력서는 챌린지로 시작해 보세요.',
    );
    const trace = newTrace();

    const result = await answerAiChat('이력서', [], trace);

    expect(result.mode).toBe('ai');
    expect(result.answer).toBe('이력서는 챌린지로 시작해 보세요.');
    expect(
      result.panel?.type === 'recommend' &&
        result.panel.items.map((i) => i.key),
    ).toEqual(['P1-0', 'P3-0', 'G2']);
    expect(trace.source).toBe('category:resume');

    const deepSeekCall = fetchMock.mock.calls.find(
      ([url]) => !url.includes('/program-category/'),
    ) as unknown as [string, { body: string }];
    const body = JSON.parse(deepSeekCall[1].body);
    expect(body.tool_choice).toBe('none');
    expect(body.messages.at(-1).content).toContain(
      '이력서 1주 완성 챌린지, PM 실무 LIVE 클래스, 자유양식 이력서 템플릿',
    );
  });

  it('AI 키가 없으면 답변 없이 같은 랜딩 카드를 보낸다', async () => {
    mockLandingAndDeepSeek('');
    delete process.env.DEEPSEEK_API_KEY;
    const trace = newTrace();

    const result = await answerAiChat('이력서 양식', [], trace);

    expect(result).toMatchObject({ mode: 'keyword', answer: null });
    expect(
      result.panel?.type === 'recommend' &&
        result.panel.items.map((i) => i.key),
    ).toEqual(['G2', 'P1-0', 'P3-0']);
    expect(trace.source).toBe('category:resume');
  });

  it('문장형 질문은 랜딩을 조회하지 않고 기존 흐름으로 간다', async () => {
    const fetchMock = mockLandingAndDeepSeek('어떤 직무를 준비하세요?');
    const trace = newTrace();

    const result = await answerAiChat(
      '무경력 대학생인데 이력서 어떻게 시작해요?',
      [],
      trace,
    );

    expect(result.answer).toBe('어떤 직무를 준비하세요?');
    expect(trace.source).toBe('ai_keyword_cards');
    expect(
      fetchMock.mock.calls.some(([url]) => url.includes('/program-category/')),
    ).toBe(false);
  });
});

describe('answerAiChat 톡방', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    process.env.DEEPSEEK_API_KEY = 'test';
  });

  afterAll(() => {
    global.fetch = originalFetch;
    delete process.env.DEEPSEEK_API_KEY;
  });

  it('분류 라우팅이면 그 분류의 방을 붙인다', async () => {
    mockLandingAndDeepSeek('기획 직무는 이렇게 준비해요.');
    const trace = newTrace();

    const result = await answerAiChat('기획', [], trace);

    expect(trace.source).toBe('category:pm');
    expect(result.room?.id).toBe('ogonggo-planning');
  });

  it('캐시된 첫 질문도 같은 방을 돌려준다', async () => {
    mockDeepSeekAnswerOnly('SQL 은 이렇게 시작해요.');
    await answerAiChat('SQL 독학', [], newTrace());
    const trace = newTrace();

    const result = await answerAiChat('SQL 독학', [], trace);

    expect(trace.source).toBe('cache');
    expect(result.room?.id).toBe('leo-hardskill');
  });

  it('키가 없어 키워드 매칭으로 답해도 방을 붙인다', async () => {
    delete process.env.DEEPSEEK_API_KEY;
    const trace = newTrace();

    const result = await answerAiChat('영업 신입', [], trace);

    expect(trace.source).toBe('keyword_no_key');
    expect(result.room?.id).toBe('ogonggo-sales');
  });

  it('AI 호출이 실패해도 방을 붙인다', async () => {
    global.fetch = jest.fn(async () => {
      throw new Error('down');
    }) as unknown as typeof fetch;
    const trace = newTrace();

    const result = await answerAiChat('안녕하세요 반가워요', [], trace);

    expect(trace.source).toBe('keyword_fallback');
    expect(result.room?.id).toBe('judy-qna');
  });
});

describe('answerAiChat 기업명 검색', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    process.env.DEEPSEEK_API_KEY = 'test';
  });

  afterAll(() => {
    global.fetch = originalFetch;
    delete process.env.DEEPSEEK_API_KEY;
  });

  it('기업명 검색은 서버가 정한 카드로 답하고 오공고 링크와 대기업 공채방을 붙인다', async () => {
    const fetchMock = mockLandingAndDeepSeek('넥슨 준비는 이렇게 해 보세요.');
    const trace = newTrace();

    const result = await answerAiChat('넥슨 채용', [], trace);

    expect(trace.source).toBe('company:넥슨');
    expect(result.answer).toBe('넥슨 준비는 이렇게 해 보세요.');
    expect(
      result.panel?.type === 'recommend' &&
        result.panel.items.map((i) => i.key),
    ).toEqual(['B4', 'P1-0', 'P3-0', 'G2']);
    expect(result.room?.id).toBe('ogonggo-large-corp');
    expect(result.jobLink).toEqual({
      company: '넥슨',
      count: 1,
      href: 'https://ogonggo.co.kr/?q=%EB%84%A5%EC%8A%A8',
      logoUrl: null,
      jobs: [
        {
          title: '게임 기획 인턴',
          companyName: '넥슨코리아',
          href: 'https://ogonggo.co.kr/jobs/9',
          deadlineLabel: '상시',
        },
      ],
    });
    const deepSeekCall = fetchMock.mock.calls.find(
      ([url]) =>
        !url.includes('/program-category/') && !url.includes('/api/v1/jobs'),
    ) as unknown as [string, { body: string }];
    expect(JSON.parse(deepSeekCall[1].body).tool_choice).toBe('none');
  });

  it('분류 라우팅에 걸린 질문은 기업명 단계로 가지 않는다', async () => {
    mockLandingAndDeepSeek('자소서는 이렇게 써요.');
    const trace = newTrace();

    const result = await answerAiChat('자소서 양식', [], trace);

    expect(trace.source).toBe('category:personal-statement');
    expect(result.jobLink).toBeNull();
  });

  it('기업명이 아니면 오공고 링크가 없다', async () => {
    mockDeepSeekAnswerOnly('어떤 고민이 있으세요?');

    const result = await answerAiChat('취업이 너무 어려워요', [], newTrace());

    expect(result.jobLink).toBeNull();
    expect(result.ogonggoSite).toBeNull();
    expect(result.room?.id).toBe('judy-qna');
  });

  it('채용공고를 찾으면 오늘의 공고와 대기업 공채 채용공고 방을 붙이고, AI 에게 되묻지 말라고 알린다', async () => {
    const fetchMock = mockLandingAndDeepSeek(
      '채용공고는 오늘의 공고에서 볼 수 있어요.',
    );

    const result = await answerAiChat(
      '채용공고는 어디서 볼 수 있어요?',
      [],
      newTrace(),
    );

    expect(result.ogonggoSite).toMatchObject({
      href: 'https://ogonggo.co.kr/?utm_source=letscareer&utm_medium=referral&utm_campaign=ai_search',
      openCount: null,
    });
    expect(result.ogonggoSite?.jobs.map((j) => j.companyName)).toEqual([
      '넥슨코리아',
    ]);
    expect(result.jobLink).toBeNull();
    expect(result.room?.id).toBe('ogonggo-large-corp');
    const deepSeekCall = fetchMock.mock.calls.find(
      ([url]) =>
        !url.includes('/program-category/') && !url.includes('/api/v1/jobs'),
    ) as unknown as [string, { body: string }];
    expect(deepSeekCall[1].body).toContain('채용공고를 찾으면 되묻지 않는다');
  });

  it('그 회사 공고 카드를 띄우면 오늘의 공고는 붙이지 않는다', async () => {
    mockLandingAndDeepSeek('넥슨 공고예요.');

    const result = await answerAiChat('넥슨 공고', [], newTrace());

    expect(result.jobLink?.company).toBe('넥슨');
    expect(result.ogonggoSite).toBeNull();
  });
});
