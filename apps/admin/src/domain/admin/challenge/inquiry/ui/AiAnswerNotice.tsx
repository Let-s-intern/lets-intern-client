import dayjs from '@/lib/dayjs';

import AiAnswerBadge from './AiAnswerBadge';

/**
 * 답변 화면에서 이미 달린 답변이 AI 답변임을 알리는 안내 (LC-3689).
 *
 * 서버는 사람이 저장하면 답변을 사람 답변으로 바꾼다. 내용을 그대로 두고 저장해도 같다.
 */
const AiAnswerNotice = ({ answeredAt }: { answeredAt?: string | null }) => (
  <div className="mb-2 flex flex-wrap items-center gap-2 text-xsmall14 text-gray-600">
    <AiAnswerBadge />
    {answeredAt && (
      <span>{dayjs(answeredAt).format('YYYY-MM-DD HH:mm')}에 등록됨</span>
    )}
    <span>저장하면 사람 답변으로 바뀝니다.</span>
  </div>
);

export default AiAnswerNotice;
