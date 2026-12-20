import { resolveChallengeThumbnail } from '../challengeThumbnail';

interface ChallengeThumbnailProps {
  /** 서버가 주는 챌린지 구분. 없으면 제목으로 가린다 */
  challengeType?: string | null;
  title: string;
  displayTitle: string;
  /** 어드민에서 올린 썸네일. 있으면 이것을 그대로 쓴다 */
  uploadedSrc?: string | null;
}

/**
 * 챌린지 썸네일. 어드민에서 올린 썸네일이 있으면 그것을, 없으면 유형별 기본 이미지에(필요하면) 제목을 얹는다.
 * 얹는 위치·크기는 어드민 생성기(1146×860 캔버스, x 80, 기준선 746.5, 84px)를 비율로 옮겼다
 */
const ChallengeThumbnail = ({
  challengeType,
  title,
  displayTitle,
  uploadedSrc,
}: ChallengeThumbnailProps) => {
  const resolved = uploadedSrc
    ? null
    : resolveChallengeThumbnail(title, displayTitle, challengeType);
  const src = uploadedSrc || resolved?.src;
  if (!src) return null;
  return (
    <div className="relative h-full w-full [container-type:inline-size]">
      {/* 썸네일 출처가 여러 버킷이라 next/image 도메인 설정에 묶지 않는다 */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" className="h-full w-full object-cover" />
      {resolved?.overlayTitle && (
        <span
          className="absolute whitespace-nowrap font-bold leading-none text-white"
          style={{
            left: '6.98%',
            bottom: `${((860 - 746.5) / 860) * 100}%`,
            fontSize: '7.33cqw',
            letterSpacing: '-0.022em',
            textShadow: `0 0 1.75cqw ${resolved.shadowColor}`,
          }}
        >
          {resolved.overlayTitle}
        </span>
      )}
    </div>
  );
};

export default ChallengeThumbnail;
