import { ChevronRight } from 'lucide-react';
import Link from 'next/link';

import { AI_CHAT_KIND_LABEL } from '../constants/aiChat';
import {
  AiChatItem,
  AiChatItemClickHandler,
  AiChatRoom,
} from '../types/aiChat';
import ItemThumbnail from './ItemThumbnail';
import KakaoRoomCard from './KakaoRoomCard';
import ProgramMeta from './ProgramMeta';

const RecommendPanel = ({
  items,
  onItemClick,
  room = null,
  onRoomClick,
}: {
  items: AiChatItem[];
  onItemClick: AiChatItemClickHandler;
  /** 추천 목록 맨 아래에 함께 보여 줄 톡방 */
  room?: AiChatRoom | null;
  onRoomClick?: (room: AiChatRoom) => void;
}) => {
  // 프로그램을 먼저, 블로그는 맨 뒤로. 같은 종류 안에서는 관련도 순서를 유지한다
  const sorted = [
    ...items.filter((item) => item.kind !== 'BLOG'),
    ...items.filter((item) => item.kind === 'BLOG'),
  ];

  return (
    <div className="flex min-h-0 flex-col md:h-full">
      <h3 className="text-xsmall16 font-bold text-neutral-0 md:text-small18">
        추천 프로그램
      </h3>
      <ul className="mt-3 flex min-h-0 flex-col gap-2.5 md:flex-1 md:overflow-y-auto">
        {sorted.map((item, index) => (
          <li key={item.key}>
            <Link
              href={item.href}
              className="ai_chat_recommend flex gap-3 rounded-sm border border-neutral-85 bg-white p-3 transition-colors hover:border-primary"
              onClick={() => onItemClick(item, index)}
              data-url={item.href}
              data-text={item.title}
            >
              <ItemThumbnail
                item={item}
                size="sm"
                className="h-16 w-16 shrink-0 rounded-xs"
              />
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="text-xxsmall12 font-semibold text-primary">
                  {AI_CHAT_KIND_LABEL[item.kind] ?? item.kind}
                </span>
                <span className="line-clamp-2 text-xsmall14 font-semibold text-neutral-0">
                  {item.title}
                </span>
                {item.kind === 'BLOG' || item.kind === 'MAGNET' ? (
                  <span className="line-clamp-1 text-xxsmall12 text-neutral-40">
                    {item.description}
                  </span>
                ) : (
                  <ProgramMeta item={item} />
                )}
              </div>
              <span className="flex shrink-0 items-center self-center text-xxsmall12 font-semibold text-primary">
                바로가기
                <ChevronRight size={14} />
              </span>
            </Link>
          </li>
        ))}
        {room && (
          <li>
            <KakaoRoomCard room={room} onClick={(r) => onRoomClick?.(r)} />
          </li>
        )}
      </ul>
    </div>
  );
};

export default RecommendPanel;
