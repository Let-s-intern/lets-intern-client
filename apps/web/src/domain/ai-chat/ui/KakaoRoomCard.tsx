import { AiChatRoom } from '../types/aiChat';

/**
 * AI 검색이 함께 추천하는 카카오톡 오픈채팅방. 추천 목록의 상품 카드와 같은 크기·테두리를 쓰고,
 * 썸네일은 카카오톡 앱 아이콘처럼 노란 둥근 사각형에 TALK 말풍선을 둔다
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
    className="ai_chat_room group flex items-center gap-3 rounded-sm border border-neutral-85 bg-white p-3 transition-colors hover:border-[#F5DC00]"
    onClick={() => onClick(room)}
    data-url={room.link}
    data-text={room.name}
  >
    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xs bg-[#FEE500] md:h-16 md:w-16 md:rounded-[14px]">
      <img
        src="/icons/kakao-talk-bubble.svg"
        alt=""
        aria-hidden
        className="w-7 md:w-9"
      />
    </span>
    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
      <span className="truncate text-xxsmall12 font-medium text-neutral-45">
        카카오톡 오픈채팅 · 무료
      </span>
      <span className="truncate text-xsmall14 font-semibold text-neutral-0">
        {room.name}
      </span>
      <span className="truncate text-xxsmall12 text-neutral-40">
        {room.subtitle}
      </span>
    </span>
    <span className="shrink-0 self-center rounded-full bg-[#FEE500] px-3 py-1.5 text-xxsmall12 font-semibold text-[#191919] transition-[filter] group-hover:brightness-95">
      참여하기
    </span>
  </a>
);

export default KakaoRoomCard;
