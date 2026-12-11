import { logAiChatClick } from '@/domain/ai-chat/server/log.server';
import {
  getUserAgent,
  isSameOrigin,
  toLogString as str,
} from '@/domain/ai-chat/server/request.server';
import { AiChatClickLog } from '@/domain/ai-chat/types/aiChat';
import { after } from 'next/server';

const PANEL_TYPES = [
  'recommend',
  'compare',
  'detail',
  'room',
  'job_link',
] as const;

function num(value: unknown) {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

/** 아는 필드만 골라 길이를 자른다. 묶을 질문과 항목이 없으면 버린다 */
function parseClick(raw: unknown): AiChatClickLog | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const c = raw as Record<string, unknown>;
  const turnId = str(c.turnId);
  const itemKey = str(c.itemKey);
  const panelType = PANEL_TYPES.find((type) => type === c.panelType);
  if (!turnId || !itemKey || !panelType) return null;
  return {
    turnId,
    conversationId: str(c.conversationId),
    turnIndex: num(c.turnIndex),
    anonId: str(c.anonId),
    userId: num(c.userId),
    device: c.device === 'mobile' || c.device === 'desktop' ? c.device : null,
    placement: str(c.placement),
    pagePath: str(c.pagePath),
    panelType,
    itemKey,
    itemKind: (str(c.itemKind) ?? '') as AiChatClickLog['itemKind'],
    itemTitle: str(c.itemTitle) ?? '',
    href: str(c.href) ?? '',
    position: num(c.position) ?? 0,
  };
}

/** AI 상담 패널에서 사용자가 누른 항목을 남긴다 */
export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return Response.json(
      { message: '허용되지 않은 요청입니다.' },
      { status: 403 },
    );
  }

  const click = parseClick(await request.json().catch(() => null));
  if (!click) {
    return Response.json({ message: '잘못된 요청입니다.' }, { status: 400 });
  }

  after(() => logAiChatClick(click, getUserAgent(request)));
  return new Response(null, { status: 204 });
}
