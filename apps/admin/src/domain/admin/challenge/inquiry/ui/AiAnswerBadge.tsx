/**
 * AI 가 남긴 문의 답변 표시 (LC-3689).
 *
 * 어드민 화면에만 쓴다. 수강생 화면과 수강생 API 에는 이 표시가 없다.
 */
const AiAnswerBadge = () => (
  <span className="rounded-xxs bg-primary-10 px-2 py-0.5 text-xxsmall12 font-medium text-primary">
    AI 답변
  </span>
);

export default AiAnswerBadge;
