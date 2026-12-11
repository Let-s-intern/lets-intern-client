import Image from 'next/image';

import { getKakaoRoom, JUDY_ROOM_ID } from '@/domain/community/data/kakaoRooms';

interface KakaoRoomCardProps {
  className?: string;
}

const room = getKakaoRoom(JUDY_ROOM_ID);

/** 마이페이지 쥬디 톡방 카드. 데스크톱은 사이드바 배너 아래, 모바일은 페이지 내용 아래에 둔다 */
const KakaoRoomCard = ({ className }: KakaoRoomCardProps) => {
  return (
    <a
      href={room.link}
      target="_blank"
      rel="noopener noreferrer"
      className={`flex flex-col gap-3 rounded-xs border border-neutral-80 bg-white p-4 ${className ?? ''}`}
    >
      <div className="flex items-start gap-2.5">
        <Image
          src="/icons/kakao-circle.svg"
          alt=""
          width={28}
          height={28}
          className="flex-shrink-0"
        />
        <div className="min-w-0">
          <p className="break-keep text-xsmall14 font-semibold text-neutral-0">
            {room.name}
          </p>
          <p className="mt-0.5 break-keep text-xxsmall12 text-neutral-40">
            취업 고민은 톡방에서 바로 물어보세요
          </p>
        </div>
      </div>
      <span className="self-end text-xxsmall12 font-medium text-primary">
        톡방 들어가기 →
      </span>
    </a>
  );
};

export default KakaoRoomCard;
