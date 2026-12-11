import { BriefcaseBusiness, ChevronRight } from 'lucide-react';

import { AiChatJobLink } from '../types/aiChat';

const CardHead = ({ jobLink }: { jobLink: AiChatJobLink }) => (
  <>
    {jobLink.logoUrl ? (
      <img
        src={jobLink.logoUrl}
        alt=""
        aria-hidden
        className="h-8 w-8 shrink-0 rounded-xs border border-neutral-90 bg-white object-contain p-1"
      />
    ) : (
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xs bg-primary-5 text-primary">
        <BriefcaseBusiness size={16} aria-hidden />
      </span>
    )}
    <span className="flex min-w-0 flex-1 flex-col">
      <span className="text-xxsmall12 text-neutral-45">오공고 채용공고</span>
      <span className="truncate text-xsmall14 font-semibold text-neutral-10">
        {jobLink.company} 모집 중 {jobLink.count}건
      </span>
    </span>
  </>
);

/**
 * 기업명 검색 답변 아래, 오공고에서 모집 중인 그 회사 공고. 공고 줄은 상세로 간다.
 * 오공고 검색 결과에는 다른 회사 공고도 섞이므로, 카드에 다 못 보여 줄 때만 머리에 "전체 보기"를 둔다.
 * 답변보다 눈에 띄지 않게 흰 바탕과 옅은 테두리만 쓴다
 */
const OgonggoJobCard = ({
  jobLink,
  onClick,
}: {
  jobLink: AiChatJobLink;
  onClick: (jobLink: AiChatJobLink, href: string, position: number) => void;
}) => {
  const hasMore = jobLink.count > jobLink.jobs.length;

  return (
    <div className="w-full max-w-[400px] overflow-hidden rounded-md border border-neutral-85 bg-white">
      {hasMore ? (
        <a
          href={jobLink.href}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => onClick(jobLink, jobLink.href, 0)}
          className="ai_chat_ogonggo flex items-center gap-2.5 px-3.5 py-3 transition-colors hover:bg-neutral-95"
        >
          <CardHead jobLink={jobLink} />
          <span className="flex shrink-0 items-center text-xxsmall12 font-medium text-neutral-40">
            전체 보기
            <ChevronRight size={14} aria-hidden />
          </span>
        </a>
      ) : (
        <div className="flex items-center gap-2.5 px-3.5 py-3">
          <CardHead jobLink={jobLink} />
        </div>
      )}
      <ul className="border-t border-neutral-90">
        {jobLink.jobs.map((job, index) => (
          <li key={job.href}>
            <a
              href={job.href}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => onClick(jobLink, job.href, index + 1)}
              className="flex items-center gap-2 px-3.5 py-2.5 transition-colors hover:bg-neutral-95"
            >
              <span className="min-w-0 flex-1 truncate text-xxsmall12 text-neutral-20 md:text-xsmall14">
                {!job.title.includes(job.companyName) && (
                  <span className="mr-1.5 text-neutral-45">
                    {job.companyName}
                  </span>
                )}
                {job.title}
              </span>
              <span className="shrink-0 rounded-xxs bg-neutral-95 px-1.5 py-0.5 text-xxsmall12 font-medium text-neutral-40">
                {job.deadlineLabel}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default OgonggoJobCard;
