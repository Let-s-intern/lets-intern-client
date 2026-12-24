'use client';

import { useMyMentorApplicationsQuery } from '@/api/mentor-application/mentorApplication';

import StatusResultCard from '../ui/StatusResultCard';

// 제목(신청 현황 조회)과 같은 왼쪽 정렬로 둔다
const messageClassName = 'text-sm text-zinc-600';

/** 회원 본인 신청 목록. 폼 없이 결과 카드만 최신순으로 보인다 */
export default function MyStatusSection() {
  const { data, isError } = useMyMentorApplicationsQuery();

  return (
    <div aria-live="polite">
      {isError ? (
        <p className={messageClassName}>
          조회하지 못했습니다. 잠시 후 다시 시도해주세요.
        </p>
      ) : data?.length === 0 ? (
        <div className="flex flex-col items-start gap-6 py-8">
          <p className={messageClassName}>아직 신청한 내역이 없습니다.</p>
          <button
            type="button"
            disabled
            className="cursor-not-allowed rounded-[6px] bg-[#cfcfcf] px-6 py-3 font-medium text-[#4c4f56]"
          >
            1월에 다시 오픈될 예정이에요
          </button>
        </div>
      ) : data ? (
        <ul className="flex flex-col gap-4">
          {data.map((application, index) => (
            <li key={`${application.submittedAt}-${index}`}>
              <StatusResultCard application={application} />
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
