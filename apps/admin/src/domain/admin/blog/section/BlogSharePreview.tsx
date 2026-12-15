interface BlogSharePreviewProps {
  title: string;
  /** 실제로 저장될 메타 디스크립션 (비웠으면 본문 앞부분) */
  description: string;
  thumbnail: string;
}

/**
 * 링크를 카카오톡·SNS 에 붙였을 때의 미리보기(오픈그래프).
 * 웹 블로그 상세가 og:title=제목, og:description=메타 디스크립션, og:image=썸네일로 내보낸다.
 * 앱마다 자르는 길이가 조금씩 달라 대략의 모양만 보여 준다
 */
const BlogSharePreview = ({
  title,
  description,
  thumbnail,
}: BlogSharePreviewProps) => (
  <div className="rounded-md border border-neutral-80 bg-white px-4 py-3">
    <span className="text-xsmall14 font-semibold text-neutral-0">
      링크 공유 미리보기
    </span>
    <div className="mt-2 overflow-hidden rounded-xs border border-neutral-90">
      {thumbnail ? (
        <img
          src={thumbnail}
          alt="공유 썸네일"
          className="aspect-[1.91/1] w-full object-cover"
        />
      ) : (
        <div className="flex aspect-[1.91/1] w-full items-center justify-center bg-neutral-95 text-xxsmall12 text-neutral-40">
          썸네일이 없으면 이미지 없이 보입니다
        </div>
      )}
      <div className="flex flex-col gap-0.5 px-3 py-2">
        <p className="line-clamp-1 text-xsmall14 font-semibold text-neutral-0">
          {title || '제목을 입력하세요'}
        </p>
        <p className="line-clamp-2 text-xxsmall12 text-neutral-30">
          {description || '본문을 쓰면 앞부분이 설명으로 들어갑니다'}
        </p>
        <p className="text-xxsmall12 text-neutral-40">letscareer.co.kr</p>
      </div>
    </div>
  </div>
);

export default BlogSharePreview;
