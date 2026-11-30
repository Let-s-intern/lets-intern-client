import {
  ChallengeQuestionItem,
  useAnswerQuestionMutation,
  useChallengeQuestionQuery,
} from '@/api/challenge-question/challengeQuestion';
import EditorApp from '@/common/lexical/EditorApp';
import AiAnswerNotice from '@/domain/admin/challenge/inquiry/ui/AiAnswerNotice';
import { ApiError } from '@letscareer/api';
import { isAxiosError } from 'axios';
import { useRef } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';

// 공용 axios 는 응답 오류를 ApiError 로 다시 포장하지만, 토큰 오류 등 일부는 axios 오류 그대로다
const getErrorStatus = (error: unknown) => {
  if (error instanceof ApiError) return error.status;
  if (isAxiosError(error)) return error.response?.status;
  return undefined;
};

const ChallengeInquiryAnswerPage = () => {
  const { challengeId, questionId } = useParams<{
    challengeId: string;
    questionId: string;
  }>();
  const navigate = useNavigate();
  const location = useLocation();

  const stateQuestion = location.state?.question as
    | ChallengeQuestionItem
    | undefined;

  const {
    data: question,
    error,
    isError,
    isPlaceholderData,
  } = useChallengeQuestionQuery(
    Number(challengeId),
    Number(questionId),
    stateQuestion,
  );

  // 입력창을 건드리기 전에는 null 이다. 저장할 때 서버에 달린 답변을 그대로 보낸다
  const answerRef = useRef<string | null>(null);

  const { mutate: saveAnswer, isPending } = useAnswerQuestionMutation();

  const handleSave = () => {
    if (!challengeId || !questionId) return;
    saveAnswer(
      {
        challengeId: Number(challengeId),
        questionId: Number(questionId),
        answer: answerRef.current ?? question?.answer ?? '',
      },
      { onSuccess: () => navigate('/challenge/inquiry') },
    );
  };

  if (!question) {
    if (isError) {
      return (
        <div className="px-12 pt-6 text-sm text-red-500">
          <p>
            {getErrorStatus(error) === 404
              ? '문의를 찾을 수 없습니다. 삭제됐거나 주소가 잘못됐습니다.'
              : '문의를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.'}
          </p>
          <Link
            to="/challenge/inquiry"
            className="mt-2 inline-block text-gray-600 underline"
          >
            목록으로
          </Link>
        </div>
      );
    }
    return (
      <div className="px-12 pt-6 text-sm text-gray-500">
        문의를 불러오는 중입니다.
      </div>
    );
  }

  return (
    <div className="px-12 pt-6">
      <header className="mb-6 px-3">
        <h1 className="text-2xl font-semibold">챌린지 1:1 문의 - 답변하기</h1>
      </header>

      <section className="rounded mb-6 border border-gray-200 bg-gray-50 px-6 py-4">
        <p className="mb-3 text-base font-semibold">{question.title}</p>
        <ul className="space-y-1 text-xsmall14 text-gray-600">
          <li>· {question.challengeTitle}</li>
          <li>· {question.userName}</li>
          {question.challengePricePlanType && (
            <li>· {question.challengePricePlanType}</li>
          )}
          {(question.wishJob || question.wishCompany) && (
            <li>
              ·{' '}
              {[question.wishJob, question.wishCompany]
                .filter(Boolean)
                .join(' | ')}
            </li>
          )}
        </ul>
      </section>

      <section className="mb-6">
        <p className="mb-1 text-xsmall14 font-medium text-gray-700">
          문의 내용
        </p>
        <div className="rounded whitespace-pre-wrap border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800">
          {question.content}
        </div>

        {question.imageUrls?.length > 0 && (
          <ul className="mt-2 flex flex-wrap gap-2">
            {question.imageUrls.map((url) => (
              <li key={url}>
                <a
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  title="원본 보기"
                >
                  <img
                    src={url}
                    alt="첨부 이미지"
                    className="rounded h-28 w-28 border border-gray-200 object-cover"
                  />
                </a>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mb-8">
        <p className="mb-1 text-xsmall14 font-medium text-gray-700">답변</p>
        {question.answeredByAi && (
          <AiAnswerNotice answeredAt={question.answeredAt} />
        )}
        {/* 목록에서 넘긴 값은 오래됐을 수 있어, 서버 값이 확정된 뒤에 그린다 */}
        {!isPlaceholderData && (
          <EditorApp
            key={question.id}
            initialEditorStateJsonString={question.answer ?? undefined}
            onChange={(jsonString) => {
              answerRef.current = jsonString;
            }}
          />
        )}
      </section>

      <footer className="flex justify-end gap-3">
        <button
          className="rounded border border-gray-300 px-5 py-2 text-sm text-gray-600 hover:bg-gray-50"
          onClick={() => navigate('/challenge/inquiry')}
        >
          리스트로 돌아가기
        </button>
        <button
          className="rounded bg-primary px-5 py-2 text-sm text-white disabled:opacity-50"
          disabled={isPending || isPlaceholderData}
          onClick={handleSave}
        >
          저장
        </button>
      </footer>
    </div>
  );
};

export default ChallengeInquiryAnswerPage;
