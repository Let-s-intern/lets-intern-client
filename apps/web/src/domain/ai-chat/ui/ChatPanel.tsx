import { ArrowUp, Sparkles } from 'lucide-react';
import { FormEvent, ReactNode, useEffect, useRef, useState } from 'react';

import { AI_CHAT_QUERY_MAX_LENGTH } from '../constants/aiChat';
import {
  AiChatItem,
  AiChatJobLink,
  AiChatOgonggoSite,
  AiChatResponse,
  AiChatRoom,
  AiChatTurn,
} from '../types/aiChat';
import AnswerLinks from './AnswerLinks';
import MarkdownText from './MarkdownText';
import PanelView from './PanelView';

/** 키워드 대체 응답은 AI 답변이 없어서 고정 문구로 채운다 */
function getAnswerText(result: AiChatResponse) {
  if (result.answer) return result.answer;
  if (result.ogonggoSite) {
    return '채용공고는 렛츠커리어의 채용공고 서비스 **오늘의 공고**에서 매일 모아 볼 수 있어요. 아래에서 바로 확인해 보세요.';
  }
  return result.panel
    ? '관련된 프로그램을 찾아봤어요. 오른쪽 목록을 확인해 보세요.'
    : '딱 맞는 답을 찾지 못했어요. 지금 고민을 조금 더 자세히 말해 주세요.';
}

/**
 * 답변 아래에 띄울 톡방. 추천 패널이 있으면 톡방은 추천 목록 안에 들어가므로 여기서는 띄우지 않는다.
 * 바로 앞 답변과 같은 톡방이면 다시 띄우지 않는다
 */
function getVisibleRoom(turns: AiChatTurn[], index: number) {
  if (turns[index].result?.panel?.type === 'recommend') return null;
  const room = turns[index].result?.room ?? null;
  const previous = turns
    .slice(0, index)
    .filter((turn) => turn.status === 'done')
    .at(-1);
  return room && previous?.result?.room?.id === room.id ? null : room;
}

const AssistantBubble = ({ children }: { children: ReactNode }) => (
  <div className="flex items-start gap-2">
    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-white">
      <Sparkles size={14} />
    </span>
    <div className="max-w-[85%] rounded-md rounded-tl-none bg-white px-4 py-3 text-xsmall14 text-neutral-10 md:text-xsmall16">
      {children}
    </div>
  </div>
);

const ChatPanel = ({
  turns,
  isPending,
  onAsk,
  onItemClick,
  onRoomClick,
  onJobLinkClick,
  onOgonggoSiteClick,
}: {
  turns: AiChatTurn[];
  isPending: boolean;
  onAsk: (query: string) => void;
  onItemClick: (turn: AiChatTurn, item: AiChatItem, position: number) => void;
  onRoomClick: (turn: AiChatTurn, room: AiChatRoom) => void;
  onJobLinkClick: (
    turn: AiChatTurn,
    jobLink: AiChatJobLink,
    href: string,
    position: number,
  ) => void;
  onOgonggoSiteClick: (
    turn: AiChatTurn,
    site: AiChatOgonggoSite,
    href: string,
    position: number,
  ) => void;
}) => {
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  const lastTurnRef = useRef<HTMLDivElement>(null);

  // 새 질문·답변이 오면 마지막 질문이 대화창 위쪽에 오도록 스크롤한다.
  // 맨 아래로 내리면 모바일에서 답변 아래 붙는 긴 패널 때문에 답변 시작을 지나쳐 버린다
  useEffect(() => {
    const container = scrollRef.current;
    const lastTurn = lastTurnRef.current;
    if (!container || !lastTurn) return;
    container.scrollTo({
      // 스크롤 영역이 relative 라 offsetTop 은 영역 안 기준 위치다
      top: lastTurn.offsetTop - 16,
      behavior: 'smooth',
    });
  }, [turns]);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isPending) return;
    onAsk(trimmed);
    setInput('');
  };

  return (
    <div className="flex h-full min-h-0 flex-col rounded-md border border-primary-15 bg-primary-5">
      <div
        ref={scrollRef}
        className="relative flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 py-4 md:px-5"
      >
        {turns.map((turn, index) => (
          <div
            key={turn.id}
            ref={index === turns.length - 1 ? lastTurnRef : undefined}
            className="flex flex-col gap-4"
          >
            <div className="ml-auto max-w-[85%] whitespace-pre-line rounded-md rounded-tr-none bg-primary px-4 py-3 text-xsmall14 text-white md:text-xsmall16">
              {turn.query}
            </div>
            {turn.status === 'pending' && (
              <AssistantBubble>
                <span className="animate-pulse text-primary">
                  답변을 준비하고 있어요…
                </span>
              </AssistantBubble>
            )}
            {turn.status === 'error' && (
              <AssistantBubble>
                <span className="text-system-error">
                  답변을 가져오지 못했어요. 잠시 후 다시 시도해 주세요.
                </span>
              </AssistantBubble>
            )}
            {turn.status === 'done' && turn.result && (
              <AssistantBubble>
                <MarkdownText text={getAnswerText(turn.result)} />
              </AssistantBubble>
            )}
            {turn.status === 'done' && turn.result && (
              <AnswerLinks
                room={getVisibleRoom(turns, index)}
                jobLink={turn.result.jobLink ?? null}
                ogonggoSite={turn.result.ogonggoSite ?? null}
                onRoomClick={(room) => onRoomClick(turn, room)}
                onJobLinkClick={(jobLink, href, position) =>
                  onJobLinkClick(turn, jobLink, href, position)
                }
                onOgonggoSiteClick={(site, href, position) =>
                  onOgonggoSiteClick(turn, site, href, position)
                }
              />
            )}
            {/* 모바일은 오른쪽 패널 대신 답변 바로 아래에 추천·비교·상세를 보여준다 */}
            {turn.status === 'done' && turn.result?.panel && (
              <div className="min-w-0 pl-9 md:hidden">
                <PanelView
                  panel={turn.result.panel}
                  onItemClick={(item, position) =>
                    onItemClick(turn, item, position)
                  }
                  room={turn.result.room}
                  onRoomClick={(room) => onRoomClick(turn, room)}
                />
              </div>
            )}
          </div>
        ))}
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2 border-t border-primary-15 px-3 py-3 md:px-4"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          maxLength={AI_CHAT_QUERY_MAX_LENGTH}
          placeholder="이어서 물어보세요"
          aria-label="이어서 질문하기"
          className="min-w-0 flex-1 rounded-full bg-white px-4 py-2.5 text-xsmall14 text-neutral-0 outline-none placeholder:text-neutral-50 md:text-xsmall16"
        />
        <button
          type="submit"
          disabled={!input.trim() || isPending}
          aria-label="보내기"
          className="ai_chat_follow_up flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-white disabled:opacity-40"
        >
          <ArrowUp size={18} />
        </button>
      </form>
    </div>
  );
};

export default ChatPanel;
