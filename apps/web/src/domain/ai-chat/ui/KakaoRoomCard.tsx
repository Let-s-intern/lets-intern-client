import { ChevronRight } from 'lucide-react';

import { AiChatRoom } from '../types/aiChat';

/**
 * AI 검색이 함께 추천하는 카카오톡 오픈채팅방. 추천 목록의 상품 카드와 같은 크기·테두리를 쓰고,
 * 카카오 노란색은 썸네일에만 써서 상품보다 튀지 않게 한다
 */
const KakaoRoomCard = ({
  room,
  onClick,
}: {
  room: AiChatRoom;
  onClick: (room: AiChatRoom) => void;
}) => (
  <a
    href={room.link}
    target="_blank"
    rel="noopener noreferrer"
    className="ai_chat_room group flex items-center gap-3 rounded-sm border border-neutral-85 bg-white p-3 transition-colors hover:border-primary"
    onClick={() => onClick(room)}
    data-url={room.link}
    data-text={room.name}
  >
    <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xs bg-[#FEE500]">
      <img src="/icons/kakao-icon.svg" alt="" aria-hidden className="w-7" />
    </span>
    <span className="flex min-w-0 flex-1 flex-col gap-1">
      <span className="flex items-center gap-1.5">
        <span className="text-xxsmall12 font-semibold text-neutral-40">
          카카오톡 오픈채팅
        </span>
        <span className="rounded-xxs bg-neutral-95 px-1.5 py-0.5 text-xxsmall12 font-medium text-neutral-40">
          무료
        </span>
      </span>
      <span className="line-clamp-2 text-xsmall14 font-semibold text-neutral-0">
        {room.name}
      </span>
      <span className="line-clamp-1 text-xxsmall12 text-neutral-40">
        {room.subtitle}
      </span>
    </span>
    <span className="flex shrink-0 items-center self-center rounded-full border border-neutral-80 py-1 pl-2.5 pr-1.5 text-xxsmall12 font-semibold text-neutral-20 transition-colors group-hover:border-primary group-hover:text-primary">
      참여하기
      <ChevronRight size={14} aria-hidden />
    </span>
  </a>
);

export default KakaoRoomCard;
