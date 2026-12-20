import ChallengeThumbnail from './catalog/ui/ChallengeThumbnail';

/**
 * 챌린지 제목에서 `Ver.` 가 든 대괄호와 뒤의 `N기 …` 만 뗀다
 * (예: "[인턴 Ver.] 포트폴리오 챌린지 58기" → "포트폴리오 챌린지")
 */
const getChallengeDisplayTitle = (title: string) =>
  title
    .replace(/\s*\[[^\]]*\bver\b[^\]]*\]\s*/gi, ' ')
    .replace(/\s*\d+기(\s.*)?$/, '')
    .trim() || title;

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
    displayTitle={getChallengeDisplayTitle(title)}
    uploadedSrc={uploadedSrc}
  />
);

export default OrderChallengeThumbnail;
