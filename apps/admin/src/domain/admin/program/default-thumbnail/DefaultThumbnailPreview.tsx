import { ChallengeType } from '@/schema';
import { useGetChallengeDefaultThumbnails } from './challengeDefaultThumbnailApi';

/** 챌린지 생성 화면에서 썸네일을 비워 두면 들어갈 이미지를 미리 보여 준다 */
const DefaultThumbnailPreview = ({
  challengeType,
}: {
  challengeType: ChallengeType;
}) => {
  const { data: thumbnails } = useGetChallengeDefaultThumbnails();
  if (!thumbnails) return null;
  const thumbnail = thumbnails[challengeType];

  return (
    <div className="flex h-fit flex-col gap-3 rounded-xxs border border-neutral-85 px-6 py-4">
      <p className="text-xsmall14 text-neutral-30">
        {thumbnail
          ? '썸네일을 비워 두면 이 기본 썸네일이 들어갑니다.'
          : '이 구분은 기본 썸네일이 없습니다. 썸네일 관리에서 등록할 수 있습니다.'}
      </p>
      {thumbnail && (
        <img
          src={thumbnail}
          alt="기본 썸네일"
          className="aspect-[4/3] w-full rounded-xs object-cover"
        />
      )}
    </div>
  );
};

export default DefaultThumbnailPreview;
