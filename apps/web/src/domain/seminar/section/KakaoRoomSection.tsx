import {
  getKakaoRoom,
  SEMINAR_ROOM_ID,
} from '@/domain/community/data/kakaoRooms';

const room = getKakaoRoom(SEMINAR_ROOM_ID);

/**
 * 무료 세미나 톡방 안내. 세미나 목록 바로 아래에 둔다. 정적 RSC.
 */
const KakaoRoomSection = () => {
  return (
    <section className="w-full px-5 pb-16 md:pb-24">
      <div className="mx-auto flex w-full max-w-[1120px] flex-col items-center gap-4 rounded-md border border-neutral-80 bg-white px-6 py-6 md:flex-row md:justify-between md:gap-6 md:px-8">
        <div className="flex items-center gap-3">
          <img
            src="/icons/kakao-circle.svg"
            alt=""
            aria-hidden
            className="h-7 w-7 shrink-0"
          />
          <div className="flex flex-col gap-1 break-keep text-center md:text-left">
            <p className="text-xsmall16 font-bold text-neutral-0 md:text-small18">
              {room.name}
            </p>
            <p className="text-xxsmall12 text-neutral-45 md:text-xsmall14">
              새 세미나 소식을 톡방에서 가장 먼저 받아보세요
            </p>
          </div>
        </div>
        <a
          href={room.link}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-[44px] shrink-0 items-center rounded-xs bg-neutral-0 px-5 py-3 text-xsmall14 font-semibold text-neutral-100 md:text-xsmall16"
        >
          톡방 들어가기
        </a>
      </div>
    </section>
  );
};

export default KakaoRoomSection;
