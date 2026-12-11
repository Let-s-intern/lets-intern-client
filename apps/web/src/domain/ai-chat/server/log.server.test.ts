/**
 * @jest-environment node
 */
import type { Client } from '@libsql/client';

import type { AiChatItem, AiChatTrace } from '../types/aiChat';

// Turso 대신 같은 SQLite 엔진의 메모리 DB 로 스키마와 INSERT 가 실제로 돌아가는지 본다
let db: Client;
jest.mock('server-only', () => ({}));
jest.mock('@libsql/client/web', () => ({
  createClient: () => {
    db = jest.requireActual('@libsql/client').createClient({ url: ':memory:' });
    return db;
  },
}));

process.env.TURSO_DATABASE_URL = 'libsql://test';
process.env.TURSO_AUTH_TOKEN = 'test';

const { logAiChat, logAiChatClick } =
  require('./log.server') as typeof import('./log.server');

function item(key: string, selling: number): AiChatItem {
  return {
    key,
    kind: 'CHALLENGE',
    title: `챌린지 ${key}`,
    description: '',
    thumbnail: null,
    href: `/program/challenge/${key}`,
    price: { selling, original: null, note: null },
    recruit: null,
    schedule: null,
  };
}

const trace: AiChatTrace = {
  source: 'ai',
  model: 'deepseek-chat',
  toolCalls: [{ name: 'show_programs', arguments: '{"keys":["c1","c2"]}' }],
  followUp: false,
  promptTokens: 1200,
  completionTokens: 80,
  cacheHitTokens: 1000,
  catalogSize: 40,
  error: null,
};

const meta = {
  turnId: 'turn-1',
  conversationId: 'conv-1',
  turnIndex: 0,
  anonId: 'anon-1',
  device: 'desktop' as const,
  placement: 'home',
  pagePath: '/',
  referrer: null,
};

describe('AI 상담 Turso 로그', () => {
  it('질문 한 줄과 띄운 항목을 순위대로 저장한다', async () => {
    await logAiChat({
      query: '자소서 첨삭 받고 싶어요',
      historyLength: 0,
      result: {
        mode: 'ai',
        answer: '오른쪽을 확인해 보세요',
        panel: { type: 'recommend', items: [item('c1', 39000), item('c2', 0)] },
        room: null,
        jobLink: null,
        ogonggoSite: null,
      },
      trace,
      meta,
      user: null,
      userAgent: 'jest',
      latencyMs: 1500,
    });

    const turn = (await db.execute('SELECT * FROM ai_chat_turns')).rows;
    expect(turn).toHaveLength(1);
    expect(turn[0]).toMatchObject({
      turn_id: 'turn-1',
      query: '자소서 첨삭 받고 싶어요',
      panel_type: 'recommend',
      item_count: 2,
      source: 'ai',
      prompt_tokens: 1200,
      user_agent: 'jest',
      placement: 'home',
      marketing_agree: null,
    });
    expect(JSON.parse(String(turn[0].tool_calls))).toEqual(trace.toolCalls);

    const items = (
      await db.execute(
        'SELECT rank, item_key, selling_price FROM ai_chat_turn_items ORDER BY rank',
      )
    ).rows.map((r) => [r.rank, r.item_key, r.selling_price]);
    expect(items).toEqual([
      [0, 'c1', 39000],
      [1, 'c2', 0],
    ]);
  });

  it('클릭을 질문에 묶어 저장해 추천 순위와 이어 볼 수 있다', async () => {
    await logAiChatClick(
      {
        turnId: 'turn-1',
        conversationId: 'conv-1',
        turnIndex: 0,
        anonId: 'anon-1',
        userId: 7,
        device: 'mobile',
        placement: 'program_catalog',
        pagePath: '/program',
        panelType: 'recommend',
        itemKey: 'c2',
        itemKind: 'CHALLENGE',
        itemTitle: '챌린지 c2',
        href: '/program/challenge/c2',
        position: 1,
      },
      'jest',
    );

    const joined = (
      await db.execute(`
        SELECT t.query, i.rank, c.item_key, c.position, c.user_id, c.placement
        FROM ai_chat_clicks c
        JOIN ai_chat_turns t ON t.turn_id = c.turn_id
        JOIN ai_chat_turn_items i ON i.turn_id = c.turn_id AND i.item_key = c.item_key
      `)
    ).rows;
    expect(joined).toHaveLength(1);
    expect(joined[0]).toMatchObject({
      query: '자소서 첨삭 받고 싶어요',
      rank: 1,
      item_key: 'c2',
      position: 1,
      user_id: 7,
      placement: 'program_catalog',
    });
  });

  it('뷰에서 질문과 띄운 항목, 항목별 클릭 수를 한 번에 본다', async () => {
    const rows = (
      await db.execute(
        'SELECT created_at_kst, placement, query, item_rank, item_key, click_count, first_clicked_at_kst FROM ai_chat_log_view ORDER BY item_rank',
      )
    ).rows;
    expect(rows.map((r) => [r.item_key, r.click_count])).toEqual([
      ['c1', 0],
      ['c2', 1],
    ]);
    expect(rows[0]).toMatchObject({
      placement: 'home',
      query: '자소서 첨삭 받고 싶어요',
      first_clicked_at_kst: null,
    });
    expect(String(rows[1].first_clicked_at_kst)).toMatch(
      /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/,
    );
    expect(String(rows[0].created_at_kst)).toMatch(/^\d{4}-/);
  });
});
