import 'server-only';

import { Client, createClient, InStatement } from '@libsql/client/web';

import {
  AiChatClickLog,
  AiChatLogMeta,
  AiChatResponse,
  AiChatTrace,
  AiChatUserSnapshot,
} from '../types/aiChat';

const TURSO_DATABASE_URL = process.env.TURSO_DATABASE_URL;
const TURSO_AUTH_TOKEN = process.env.TURSO_AUTH_TOKEN;

/**
 * 질문 한 번이 한 줄(ai_chat_turns), 그때 띄운 항목이 순위대로(ai_chat_turn_items),
 * 사용자가 누른 항목이 한 줄씩(ai_chat_clicks) 쌓인다. 셋은 turn_id 로 묶인다.
 * 한눈에 볼 때는 뷰 ai_chat_log_view 를 쓴다. 띄운 항목마다 한 줄, 항목이 없는 질문은 한 줄이다.
 * 시각은 UTC ISO 문자열이다. KST 로 볼 때는 datetime(created_at, '+9 hours').
 */
const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS ai_chat_turns (
    turn_id TEXT PRIMARY KEY,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    conversation_id TEXT,
    turn_index INTEGER,
    anon_id TEXT,
    user_id INTEGER,
    device TEXT,
    placement TEXT,
    page_path TEXT,
    referrer TEXT,
    user_agent TEXT,
    query TEXT NOT NULL,
    history_length INTEGER,
    answer TEXT,
    mode TEXT,
    source TEXT,
    panel_type TEXT,
    item_count INTEGER,
    tool_calls TEXT,
    follow_up INTEGER,
    model TEXT,
    prompt_tokens INTEGER,
    completion_tokens INTEGER,
    cache_hit_tokens INTEGER,
    catalog_size INTEGER,
    latency_ms INTEGER,
    error TEXT,
    user_name TEXT,
    user_email TEXT,
    user_contact_email TEXT,
    user_phone TEXT,
    user_nickname TEXT,
    university TEXT,
    major TEXT,
    grade TEXT,
    career_type TEXT,
    wish_field TEXT,
    wish_job TEXT,
    wish_industry TEXT,
    wish_employment_type TEXT,
    wish_company TEXT,
    inflow_path TEXT,
    auth_provider TEXT,
    marketing_agree INTEGER
  )`,
  `CREATE INDEX IF NOT EXISTS ai_chat_turns_created_at ON ai_chat_turns (created_at)`,
  `CREATE INDEX IF NOT EXISTS ai_chat_turns_conversation ON ai_chat_turns (conversation_id)`,
  `CREATE INDEX IF NOT EXISTS ai_chat_turns_placement ON ai_chat_turns (placement, created_at)`,
  `CREATE TABLE IF NOT EXISTS ai_chat_turn_items (
    turn_id TEXT NOT NULL,
    rank INTEGER NOT NULL,
    item_key TEXT NOT NULL,
    kind TEXT,
    title TEXT,
    href TEXT,
    selling_price INTEGER,
    original_price INTEGER,
    PRIMARY KEY (turn_id, rank)
  )`,
  `CREATE INDEX IF NOT EXISTS ai_chat_turn_items_key ON ai_chat_turn_items (item_key)`,
  `CREATE TABLE IF NOT EXISTS ai_chat_clicks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    turn_id TEXT NOT NULL,
    conversation_id TEXT,
    turn_index INTEGER,
    anon_id TEXT,
    user_id INTEGER,
    device TEXT,
    placement TEXT,
    page_path TEXT,
    user_agent TEXT,
    panel_type TEXT,
    item_key TEXT NOT NULL,
    item_kind TEXT,
    item_title TEXT,
    href TEXT,
    position INTEGER
  )`,
  `CREATE INDEX IF NOT EXISTS ai_chat_clicks_turn ON ai_chat_clicks (turn_id)`,
  `CREATE INDEX IF NOT EXISTS ai_chat_clicks_item_key ON ai_chat_clicks (item_key)`,
  `CREATE VIEW IF NOT EXISTS ai_chat_log_view AS
  SELECT
    t.turn_id,
    datetime(t.created_at, '+9 hours') AS created_at_kst,
    t.placement,
    t.page_path,
    t.device,
    t.user_id,
    t.user_name,
    t.anon_id,
    t.conversation_id,
    t.turn_index,
    t.query,
    t.answer,
    t.mode,
    t.source,
    t.panel_type,
    t.item_count,
    t.tool_calls,
    t.latency_ms,
    t.error,
    i.rank AS item_rank,
    i.item_key,
    i.kind AS item_kind,
    i.title AS item_title,
    i.selling_price,
    COALESCE(c.click_count, 0) AS click_count,
    datetime(c.first_clicked_at, '+9 hours') AS first_clicked_at_kst
  FROM ai_chat_turns t
  LEFT JOIN ai_chat_turn_items i ON i.turn_id = t.turn_id
  LEFT JOIN (
    SELECT turn_id, item_key, COUNT(*) AS click_count, MIN(created_at) AS first_clicked_at
    FROM ai_chat_clicks
    GROUP BY turn_id, item_key
  ) c ON c.turn_id = i.turn_id AND c.item_key = i.item_key`,
];

let client: Client | null = null;
let schemaReady: Promise<unknown> | null = null;

/** 환경변수가 없으면 null. 테이블은 인스턴스마다 처음 한 번 만든다 */
async function getClient() {
  if (!TURSO_DATABASE_URL || !TURSO_AUTH_TOKEN) return null;
  client ??= createClient({
    url: TURSO_DATABASE_URL,
    authToken: TURSO_AUTH_TOKEN,
  });
  schemaReady ??= client.batch(SCHEMA, 'write').catch((error) => {
    schemaReady = null;
    throw error;
  });
  await schemaReady;
  return client;
}

async function write(statements: InStatement[]) {
  try {
    const db = await getClient();
    if (!db) return;
    await db.batch(statements, 'write');
  } catch (error) {
    console.error('[ai-chat] Turso 로그 저장 실패', error);
  }
}

/** 질문 한 번과 그때 띄운 항목을 저장한다. 실패해도 상담 응답에는 영향을 주지 않는다 */
export async function logAiChat({
  query,
  historyLength,
  result,
  trace,
  meta,
  user,
  userAgent,
  latencyMs,
}: {
  query: string;
  historyLength: number;
  result: AiChatResponse | null;
  trace: AiChatTrace;
  meta: AiChatLogMeta;
  user: AiChatUserSnapshot | null;
  userAgent: string | null;
  latencyMs: number;
}) {
  // 예전 클라이언트가 turnId 없이 보내도 질문은 남긴다
  const turnId = meta.turnId ?? crypto.randomUUID();
  const panel = result?.panel ?? null;
  const items =
    panel?.type === 'detail' ? [panel.detail.item] : (panel?.items ?? []);

  await write([
    {
      sql: `INSERT OR IGNORE INTO ai_chat_turns (
        turn_id, conversation_id, turn_index, anon_id, user_id, device, placement, page_path, referrer, user_agent,
        query, history_length, answer, mode, source, panel_type, item_count,
        tool_calls, follow_up, model, prompt_tokens, completion_tokens, cache_hit_tokens, catalog_size,
        latency_ms, error,
        user_name, user_email, user_contact_email, user_phone, user_nickname,
        university, major, grade, career_type, wish_field, wish_job, wish_industry,
        wish_employment_type, wish_company, inflow_path, auth_provider, marketing_agree
      ) VALUES (${Array(43).fill('?').join(', ')})`,
      args: [
        turnId,
        meta.conversationId,
        meta.turnIndex,
        meta.anonId,
        user?.userId ?? null,
        meta.device,
        meta.placement,
        meta.pagePath,
        meta.referrer,
        userAgent,
        query,
        historyLength,
        result?.answer ?? null,
        result?.mode ?? 'error',
        trace.source,
        panel?.type ?? 'none',
        items.length,
        JSON.stringify(trace.toolCalls),
        trace.followUp ? 1 : 0,
        trace.model,
        trace.promptTokens,
        trace.completionTokens,
        trace.cacheHitTokens,
        trace.catalogSize,
        latencyMs,
        trace.error,
        user?.name ?? null,
        user?.email ?? null,
        user?.contactEmail ?? null,
        user?.phoneNum ?? null,
        user?.nickname ?? null,
        user?.university ?? null,
        user?.major ?? null,
        user?.grade ?? null,
        user?.careerType ?? null,
        user?.wishField ?? null,
        user?.wishJob ?? null,
        user?.wishIndustry ?? null,
        user?.wishEmploymentType ?? null,
        user?.wishCompany ?? null,
        user?.inflowPath ?? null,
        user?.authProvider ?? null,
        user?.marketingAgree == null ? null : user.marketingAgree ? 1 : 0,
      ],
    },
    ...items.map((item, rank) => ({
      sql: `INSERT OR IGNORE INTO ai_chat_turn_items (
        turn_id, rank, item_key, kind, title, href, selling_price, original_price
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        turnId,
        rank,
        item.key,
        item.kind,
        item.title,
        item.href,
        item.price?.selling ?? null,
        item.price?.original ?? null,
      ],
    })),
  ]);
}

/** 패널 항목 클릭 한 번을 저장한다 */
export async function logAiChatClick(
  click: AiChatClickLog,
  userAgent: string | null,
) {
  await write([
    {
      sql: `INSERT INTO ai_chat_clicks (
        turn_id, conversation_id, turn_index, anon_id, user_id, device, placement, page_path, user_agent,
        panel_type, item_key, item_kind, item_title, href, position
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        click.turnId,
        click.conversationId,
        click.turnIndex,
        click.anonId,
        click.userId,
        click.device,
        click.placement,
        click.pagePath,
        userAgent,
        click.panelType,
        click.itemKey,
        click.itemKind,
        click.itemTitle,
        click.href,
        click.position,
      ],
    },
  ]);
}
