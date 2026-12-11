import OgonggoLogo from '@/common/layout/header/OgonggoLogo';

import { AiChatOgonggoSite } from '../types/aiChat';

/** 오늘의 공고 브랜드 색. 헤더 서비스 토글과 같다 */
const OGONGGO_BLUE = '#4A76FF';

/**
 * 채용공고를 찾는 질문의 답변 아래, 오늘의 공고 첫 화면 추천.
 * 톡방 카드와 같은 크기·구성이고, 오공고 파란색은 로고와 버튼에만 쓴다
 */
const OgonggoSiteCard = ({
  site,
  onClick,
}: {
  site: AiChatOgonggoSite;
  onClick: (site: AiChatOgonggoSite) => void;
}) => (
  <a
    href={site.href}
    target="_blank"
    rel="noopener noreferrer"
    onClick={() => onClick(site)}
    className="ai_chat_ogonggo_site group flex w-full max-w-[400px] items-center gap-3 rounded-sm border border-neutral-85 bg-white p-3 transition-colors hover:border-[#4A76FF]"
  >
    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xs bg-[#EEF3FF] md:h-16 md:w-16 md:rounded-[14px]">
      <OgonggoLogo
        className="h-[15px] w-8 md:h-[19px] md:w-10"
        style={{ color: OGONGGO_BLUE }}
      />
    </span>
    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
      <span className="truncate text-xxsmall12 font-medium text-neutral-45">
        렛츠커리어 채용공고
      </span>
      <span className="truncate text-xsmall14 font-semibold text-neutral-0">
        오늘의 공고
      </span>
      <span className="truncate text-xxsmall12 text-neutral-40">
        {site.openCount
          ? `공고 ${site.openCount.toLocaleString('ko-KR')}건 모집 중`
          : '인턴·신입 공고를 매일 모아 봐요'}
      </span>
    </span>
    <span
      className="shrink-0 self-center rounded-full px-3 py-1.5 text-xxsmall12 font-semibold text-white transition-[filter] group-hover:brightness-95"
      style={{ backgroundColor: OGONGGO_BLUE }}
    >
      공고 보기
    </span>
  </a>
);

export default OgonggoSiteCard;
