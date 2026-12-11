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

const JobRow = ({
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
    className="flex items-center gap-3 px-4 py-2.5 transition-colors hover:bg-[#F5F8FF]"
  >
    {job.logoUrl ? (
      <img
        src={job.logoUrl}
        alt=""
        aria-hidden
        className="h-9 w-9 shrink-0 rounded-xs border border-neutral-90 bg-white object-contain p-1"
      />
    ) : (
      <span
        aria-hidden
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xs bg-[#EEF3FF] text-xsmall14 font-semibold text-[#4A76FF]"
      >
        {job.companyName.slice(0, 1)}
      </span>
    )}
    <span className="flex min-w-0 flex-1 flex-col">
      <span className="truncate text-xxsmall12 text-neutral-45">
        {job.companyName}
      </span>
      <span className="truncate text-xsmall14 font-medium text-neutral-10">
        {job.title}
      </span>
    </span>
    <span
      className={`shrink-0 rounded-xxs px-1.5 py-0.5 text-xxsmall12 font-semibold ${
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
 * 채용공고를 찾는 질문의 답변 아래, 오늘의 공고 추천 카드.
 * 파란 머리에 모집 중 공고 수, 가운데 첫 화면 앞쪽 공고, 아래 전체 보기 버튼을 둔다.
 * 머리와 버튼은 position 0, 공고 줄은 1부터 클릭 로그에 남긴다
 */
const OgonggoSiteCard = ({
  site,
  onClick,
}: {
  site: AiChatOgonggoSite;
  onClick: SiteClickHandler;
}) => (
  <div className="ai_chat_ogonggo_site w-full max-w-[400px] overflow-hidden rounded-md border border-neutral-85 bg-white">
    <a
      href={site.href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => onClick(site, site.href, 0)}
      className="block px-4 pb-4 pt-3.5 text-white transition-[filter] hover:brightness-105"
      style={{
        backgroundImage: `linear-gradient(135deg, ${OGONGGO_BLUE} 0%, #7C9CFF 100%)`,
      }}
    >
      <span className="flex items-center gap-2.5">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xs bg-white">
          <OgonggoLogo
            className="h-[15px] w-8"
            style={{ color: OGONGGO_BLUE }}
          />
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="text-xsmall14 font-semibold">오늘의 공고</span>
          <span className="truncate text-xxsmall12 text-white/80">
            렛츠커리어가 만든 채용공고 모음
          </span>
        </span>
        <ChevronRight
          size={18}
          className="shrink-0 text-white/80"
          aria-hidden
        />
      </span>
      <span className="mt-3 block text-small18 font-bold">
        {site.openCount
          ? `공고 ${site.openCount.toLocaleString('ko-KR')}건 모집 중`
          : '인턴·신입 공고를 매일 모아요'}
      </span>
      <span className="mt-0.5 block text-xxsmall12 text-white/80">
        매일 새로 올라오는 인턴·신입 공고를 한곳에서 확인해 보세요
      </span>
    </a>
    {site.jobs.length > 0 && (
      <ul className="py-1.5">
        {site.jobs.map((job, index) => (
          <li key={job.href}>
            <JobRow
              job={job}
              onClick={() => onClick(site, job.href, index + 1)}
            />
          </li>
        ))}
      </ul>
    )}
    <a
      href={site.href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => onClick(site, site.href, 0)}
      className="flex items-center justify-center gap-0.5 border-t border-neutral-90 py-3 text-xsmall14 font-semibold transition-colors hover:bg-[#F5F8FF]"
      style={{ color: OGONGGO_BLUE }}
    >
      오늘의 공고에서 더 보기
      <ChevronRight size={16} aria-hidden />
    </a>
  </div>
);

export default OgonggoSiteCard;
