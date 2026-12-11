import { User, useUserQuery } from '@/api/user/user';
import { useRef, useState } from 'react';

import { AI_CHAT_API_PATH, AI_CHAT_CLICK_API_PATH } from '../constants/aiChat';
import {
  AiChatClickLog,
  AiChatItem,
  AiChatJobLink,
  AiChatOgonggoSite,
  AiChatLogMeta,
  AiChatMessage,
  AiChatPlacement,
  AiChatResponse,
  AiChatRoom,
  AiChatTurn,
  AiChatUserSnapshot,
} from '../types/aiChat';

const ANON_ID_STORAGE_KEY = 'ai_chat_anon_id';

/** 비로그인 사용자도 같은 브라우저의 질문을 묶어 보려고 익명 id 를 둔다 */
function getAnonId() {
  try {
    const saved = localStorage.getItem(ANON_ID_STORAGE_KEY);
    if (saved) return saved;
    const created = crypto.randomUUID();
    localStorage.setItem(ANON_ID_STORAGE_KEY, created);
    return created;
  } catch {
    return null;
  }
}

function getDevice() {
  return window.matchMedia('(min-width: 768px)').matches ? 'desktop' : 'mobile';
}

/** 로그용 프로필. 계좌·관리자 메모는 보내지 않는다 */
function toUserSnapshot(user: User | undefined): AiChatUserSnapshot | null {
  if (!user) return null;
  return {
    userId: user.userId,
    name: user.name,
    email: user.email,
    contactEmail: user.contactEmail,
    phoneNum: user.phoneNum,
    nickname: user.nickname ?? null,
    university: user.university,
    major: user.major,
    grade: user.grade,
    careerType: user.careerType,
    wishField: user.wishField,
    wishJob: user.wishJob,
    wishIndustry: user.wishIndustry,
    wishEmploymentType: user.wishEmploymentType,
    wishCompany: user.wishCompany,
    inflowPath: user.inflowPath,
    authProvider: user.authProvider,
    marketingAgree: user.marketingAgree,
  };
}

async function postAiChat(params: {
  query: string;
  history: AiChatMessage[];
  meta: AiChatLogMeta;
  user: AiChatUserSnapshot | null;
}): Promise<AiChatResponse> {
  const res = await fetch(AI_CHAT_API_PATH, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  if (!res.ok) throw new Error('AI 응답을 가져오지 못했어요.');
  return res.json();
}

/** 클릭 로그는 이동을 막지 않도록 기다리지 않고, 페이지를 떠나도 보내지도록 keepalive 로 보낸다 */
function postAiChatClick(click: AiChatClickLog) {
  fetch(AI_CHAT_CLICK_API_PATH, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(click),
    keepalive: true,
  }).catch(() => {});
}

/** 답이 온 턴만 대화 이력으로 서버에 보낸다 */
function toHistory(turns: AiChatTurn[]): AiChatMessage[] {
  return turns.flatMap((turn) =>
    turn.status === 'done' && turn.result?.answer
      ? [
          { role: 'user' as const, content: turn.query },
          { role: 'assistant' as const, content: turn.result.answer },
        ]
      : [],
  );
}

export default function useAiChat(placement: AiChatPlacement) {
  const [turns, setTurns] = useState<AiChatTurn[]>([]);
  const { data: user } = useUserQuery();
  const conversationKey = useRef<string | null>(null);
  const nextId = useRef(0);
  // 새 대화를 시작하면 이전 대화의 늦은 응답은 버린다
  const conversationId = useRef(0);

  const ask = async (query: string, prevTurns: AiChatTurn[]) => {
    const id = nextId.current++;
    const logId = crypto.randomUUID();
    const conversation = conversationId.current;
    setTurns([...prevTurns, { id, logId, query, status: 'pending' }]);

    const update = (patch: Partial<AiChatTurn>) => {
      if (conversation !== conversationId.current) return;
      setTurns((prev) =>
        prev.map((turn) => (turn.id === id ? { ...turn, ...patch } : turn)),
      );
    };

    try {
      const result = await postAiChat({
        query,
        history: toHistory(prevTurns),
        meta: {
          turnId: logId,
          conversationId: conversationKey.current,
          turnIndex: prevTurns.length,
          anonId: getAnonId(),
          device: getDevice(),
          placement,
          pagePath: window.location.pathname,
          referrer: document.referrer || null,
        },
        user: toUserSnapshot(user),
      });
      update({ status: 'done', result });
    } catch {
      update({ status: 'error' });
    }
  };

  const isPending = turns.at(-1)?.status === 'pending';

  /** 누른 항목을 그 질문에 묶어 남긴다 */
  const postClick = (
    turn: AiChatTurn,
    target: Pick<
      AiChatClickLog,
      'panelType' | 'itemKey' | 'itemKind' | 'itemTitle' | 'href' | 'position'
    >,
  ) =>
    postAiChatClick({
      turnId: turn.logId,
      conversationId: conversationKey.current,
      turnIndex: turns.indexOf(turn),
      anonId: getAnonId(),
      userId: user?.userId ?? null,
      device: getDevice(),
      placement,
      pagePath: window.location.pathname,
      ...target,
    });

  return {
    turns,
    isPending,
    /** 새 대화를 시작한다 */
    start: (query: string) => {
      conversationId.current++;
      conversationKey.current = crypto.randomUUID();
      ask(query, []);
    },
    /** 지금 대화에 이어서 묻는다 */
    followUp: (query: string) => ask(query, turns),
    reset: () => {
      conversationId.current++;
      setTurns([]);
    },
    /** 패널 항목을 누르면 그 질문에 묶어 남긴다. position 은 화면에 보인 순서 */
    trackClick: (turn: AiChatTurn, item: AiChatItem, position: number) => {
      const panelType = turn.result?.panel?.type;
      if (!panelType) return;
      postClick(turn, {
        panelType,
        itemKey: item.key,
        itemKind: item.kind,
        itemTitle: item.title,
        href: item.href,
        position,
      });
    },
    /** 답변 아래 톡방을 누르면 같은 클릭 로그에 room:{id} 로 남긴다 */
    trackRoomClick: (turn: AiChatTurn, room: AiChatRoom) =>
      postClick(turn, {
        panelType: 'room',
        itemKey: `room:${room.id}`,
        itemKind: 'KAKAO_ROOM',
        itemTitle: room.name,
        href: room.link,
        position: 0,
      }),
    /**
     * 오공고 채용공고 카드를 누르면 같은 클릭 로그에 ogonggo:{기업명} 으로 남긴다.
     * 카드 머리는 position 0, 공고 줄은 1부터다
     */
    trackJobLinkClick: (
      turn: AiChatTurn,
      jobLink: AiChatJobLink,
      href: string,
      position: number,
    ) =>
      postClick(turn, {
        panelType: 'job_link',
        itemKey: `ogonggo:${jobLink.company}`,
        itemKind: 'OGONGGO',
        itemTitle: `오공고 ${jobLink.company} 채용공고`,
        href,
        position,
      }),
    /**
     * 오늘의 공고 추천 카드를 누르면 같은 클릭 로그에 ogonggo:site 로 남긴다.
     * 머리와 더 보기 버튼은 position 0, 미리 본 공고 줄은 1부터다
     */
    trackOgonggoSiteClick: (
      turn: AiChatTurn,
      site: AiChatOgonggoSite,
      href: string,
      position: number,
    ) =>
      postClick(turn, {
        panelType: 'job_link',
        itemKey: 'ogonggo:site',
        itemKind: 'OGONGGO',
        itemTitle: '오늘의 공고',
        href,
        position,
      }),
  };
}
