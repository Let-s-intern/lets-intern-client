import Header from '@/domain/admin/ui/header/Header';
import Heading from '@/domain/admin/ui/heading/Heading';
import { challengeTypes } from '@/utils/convert';
import { useGetChallengeDefaultThumbnails } from './challengeDefaultThumbnailApi';
import DefaultThumbnailRow from './DefaultThumbnailRow';

/** 썸네일 관리. 챌린지 구분마다 기본 썸네일 한 장을 등록한다 */
const DefaultThumbnailPage = () => {
  const {
    data: thumbnails,
    isLoading,
    isError,
  } = useGetChallengeDefaultThumbnails();

  return (
    <div className="mx-3 mb-40 mt-3">
      <Header>
        <Heading>썸네일 관리</Heading>
      </Header>
      <p className="mt-3 text-xsmall14 text-neutral-30">
        챌린지를 만들 때 썸네일을 비워 두면 여기 등록한 이미지가 들어갑니다.
        이미 만든 챌린지는 바뀌지 않습니다.
        <br />
        4:3 비율로, 기간이나 기수가 적히지 않은 이미지를 올려 주세요. 같은
        구분의 챌린지에 모두 쓰입니다.
      </p>

      {isLoading && (
        <p className="py-10 text-xsmall14 text-neutral-40">불러오는 중…</p>
      )}
      {isError && (
        <p className="py-10 text-xsmall14 text-neutral-40">
          기본 썸네일을 불러오지 못했습니다. 새로고침해 주세요.
        </p>
      )}
      {thumbnails && (
        <ul className="mt-5 max-w-3xl divide-y divide-neutral-85 border-y border-neutral-85">
          {challengeTypes.map((challengeType) => (
            <DefaultThumbnailRow
              key={challengeType}
              challengeType={challengeType}
              thumbnail={thumbnails[challengeType]}
            />
          ))}
        </ul>
      )}
    </div>
  );
};

export default DefaultThumbnailPage;
