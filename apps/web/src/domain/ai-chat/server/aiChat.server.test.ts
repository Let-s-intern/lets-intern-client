/**
 * @jest-environment node
 */
import type { AiChatTrace } from '../types/aiChat';
import type { CatalogItem } from './catalog.server';

jest.mock('server-only', () => ({}));

const mockCatalog: CatalogItem[] = [
  catalogItem('P1-0', '이력서 1주 완성 챌린지', '이력서 챌린지'),
  catalogItem('G2', '자유양식 이력서 템플릿', '이력서 무료 양식 템플릿'),
  catalogItem('P3-0', 'PM 실무 LIVE 클래스', 'PM 기획 LIVE'),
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
): CatalogItem {
  return {
    key,
    kind: 'CHALLENGE',
    title,
    description: '',
    thumbnail: null,
    href: `/program/${key}`,
    price: null,
    recruit: null,
    schedule: null,
    searchText,
    ref: { kind: 'CHALLENGE', id: 1 },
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
});
