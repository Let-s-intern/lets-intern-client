import ChallengeThumbnail from './catalog/ui/ChallengeThumbnail';

/**
 * 결제·결제 결과 화면의 챌린지 썸네일. 어드민에서 올린 썸네일을 쓰고,
 * 없으면 유형별 기본 썸네일을 쓴다
 */
const OrderChallengeThumbnail = ({
  title,
  challengeType,
  uploadedSrc,
}: {
  title: string;
  challengeType?: string | null;
  uploadedSrc?: string | null;
}) => (
  <ChallengeThumbnail
    challengeType={challengeType}
    title={title}
    uploadedSrc={uploadedSrc}
  />
);

export default OrderChallengeThumbnail;
