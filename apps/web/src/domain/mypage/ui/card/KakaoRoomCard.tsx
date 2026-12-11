import { getKakaoRoom, SEMINAR_ROOM_ID } from '@/data/kakaoRooms';

interface KakaoRoomCardProps {
  className?: string;
}

const room = getKakaoRoom(SEMINAR_ROOM_ID);

/** 마이페이지 무료 세미나 톡방 카드. 데스크톱은 사이드바 배너 아래, 모바일은 페이지 내용 아래에 둔다 */
const KakaoRoomCard = ({ className }: KakaoRoomCardProps) => {
  return (
    <a
      href={room.link}
      target="_blank"
      rel="noopener noreferrer"
      className={`group flex items-center gap-3 rounded-xs border border-neutral-80 bg-white p-3.5 transition-colors hover:border-[#F5DC00] ${className ?? ''}`}
    >
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[#FEE500]">
        <img
          src="/icons/kakao-talk-bubble.svg"
          alt=""
          aria-hidden
          className="w-6"
        />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="break-keep text-xsmall14 font-semibold text-neutral-0">
          {room.name}
        </span>
        <span className="mt-0.5 break-keep text-xxsmall12 text-neutral-40">
          새 세미나 소식을 가장 먼저 받아보세요
        </span>
      </span>
      <span className="shrink-0 rounded-full bg-[#FEE500] px-2.5 py-1 text-xxsmall12 font-semibold text-[#191919] transition-[filter] group-hover:brightness-95">
        참여
      </span>
    </a>
  );
};

export default KakaoRoomCard;
