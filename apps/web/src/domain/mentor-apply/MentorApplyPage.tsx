import Link from 'next/link';

import { pageTitleClassName, primaryButtonClassName } from './ui/styles';

/**
 * `/mentor-apply` 페이지 껍데기.
 * 모집을 쉬는 동안 신청서 대신 재오픈 안내를 보인다. 다시 열 때는 `MentorApplyFlow` 를 그린다
 */
export default function MentorApplyPage() {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col items-center gap-6 px-4 py-24 text-center text-zinc-900 sm:px-6 sm:py-32">
      <h1 className={pageTitleClassName}>1월에 다시 오픈될 예정이에요</h1>
      <p className="text-sm text-zinc-600">
        지금은 멘토 신청을 받지 않아요. 이미 신청하셨다면 신청 현황을 확인할 수
        있어요.
      </p>
      <Link
        href="/mentor-apply/status"
        className={`${primaryButtonClassName} px-6 py-3`}
      >
        신청 현황 조회
      </Link>
    </div>
  );
}
