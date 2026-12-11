import { ChevronRight } from 'lucide-react';

import OgonggoLogo from '@/common/layout/header/OgonggoLogo';

import { AiChatOgonggoSite, AiChatOgonggoSiteJob } from '../types/aiChat';

/** 오늘의 공고 브랜드 색. 헤더 서비스 토글과 같다 */
const OGONGGO_BLUE = '#4A76FF';

type SiteClickHandler = (
  site: AiChatOgonggoSite,
  href: string,
  position: number,
) => void;

const JobCard = ({
  job,
  onClick,
}: {
  job: AiChatOgonggoSiteJob;
  onClick: () => void;
}) => (
  <a
    href={job.href}
    target="_blank"
    rel="noopener noreferrer"
    onClick={onClick}
    className="flex w-[128px] shrink-0 snap-start flex-col rounded-sm border border-transparent bg-[#F5F7FF] p-2.5 transition-colors hover:border-[#4A76FF] md:w-auto md:min-w-0 md:flex-1"
  >
    {job.logoUrl ? (
      <img
        src={job.logoUrl}
        alt=""
        aria-hidden
        className="h-8 w-8 rounded-xs border border-neutral-90 bg-white object-contain p-0.5"
      />
    ) : (
      <span
        aria-hidden
        className="flex h-8 w-8 items-center justify-center rounded-xs bg-white text-xsmall14 font-semibold text-[#4A76FF]"
      >
        {job.companyName.slice(0, 1)}
      </span>
    )}
    <span className="mt-2 truncate text-xxsmall12 text-neutral-45">
      {job.companyName}
    </span>
    <span className="mt-0.5 line-clamp-2 min-h-[2.5rem] text-xsmall14 font-medium leading-5 text-neutral-10">
      {job.title}
    </span>
    <span
      className={`mt-2 self-start rounded-xxs px-1.5 py-0.5 text-xxsmall12 font-semibold ${
        job.deadlineLabel === '상시'
          ? 'bg-neutral-95 text-neutral-40'
          : 'bg-[#EEF3FF] text-[#4A76FF]'
      }`}
    >
      {job.deadlineLabel}
    </span>
  </a>
);

/**
 * 채용공고를 찾는 질문의 답변 아래, 오늘의 공고 추천.
 * 흰 카드 안에 오공고 머리(모집 중 공고 수, 더 보기)와 첫 화면 앞쪽 공고 카드를 나란히 둔다.
 * 모바일은 공고 카드를 가로로 넘긴다. 머리는 position 0, 공고 카드는 1부터 클릭 로그에 남긴다
 */
const OgonggoSiteCard = ({
  site,
  onClick,
}: {
  site: AiChatOgonggoSite;
  onClick: SiteClickHandler;
}) => (
  <div className="ai_chat_ogonggo_site w-full max-w-[400px] rounded-md border border-neutral-85 bg-white p-3">
    <a
      href={site.href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => onClick(site, site.href, 0)}
      className="group flex items-center gap-2.5"
    >
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[#EEF3FF]">
        <OgonggoLogo className="h-[13px] w-7" style={{ color: OGONGGO_BLUE }} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-xsmall14 font-semibold text-neutral-0">
          오늘의 공고
        </span>
        <span className="truncate text-xxsmall12 text-neutral-40">
          {site.openCount
            ? `공고 ${site.openCount.toLocaleString('ko-KR')}건 모집 중`
            : '인턴·신입 공고를 매일 모아 봐요'}
        </span>
      </span>
      <span
        className="flex shrink-0 items-center text-xxsmall12 font-semibold group-hover:underline"
        style={{ color: OGONGGO_BLUE }}
      >
        더 보기
        <ChevronRight size={14} aria-hidden />
      </span>
    </a>
    {site.jobs.length > 0 && (
      <ul className="-mx-3 mt-3 flex snap-x gap-2 overflow-x-auto px-3 md:mx-0 md:overflow-visible md:px-0">
        {site.jobs.map((job, index) => (
          <li key={job.href} className="flex md:min-w-0 md:flex-1">
            <JobCard
              job={job}
              onClick={() => onClick(site, job.href, index + 1)}
            />
          </li>
        ))}
      </ul>
    )}
  </div>
);

export default OgonggoSiteCard;
