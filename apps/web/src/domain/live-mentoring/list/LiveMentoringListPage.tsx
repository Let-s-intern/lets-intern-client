'use client';

import { useState } from 'react';

import {
  type LiveMentorSort,
  useLiveMentorInfiniteListQuery,
} from '@/api/live-mentoring/liveMentoring';
import type { LiveMentoringCategory } from '@/api/live-mentoring/liveMentoringSchema';
import { useFilterProgramCategoryGroupsQuery } from '@/api/program-category/programCategory';
import AiChat from '@/domain/ai-chat/AiChat';
import LiveMentoringFilterSideBar from './LiveMentoringFilterSideBar';
import LoadMoreSentinel from './LoadMoreSentinel';
import MentorCard from './MentorCard';
import MentoringCurationSection from './MentoringCurationSection';
import { resolveMentoringKeywords } from './mentoringKeywords';
import SortSelect from './SortSelect';

/** 탐색 입력창 아래 예시 질문 */
const AI_SUGGESTIONS = [
  '현직자에게 자소서 첨삭을 받고 싶어요',
  '대기업 면접을 앞두고 있어요',
  '마케팅 직무 커피챗을 하고 싶어요',
];

/**
 * 1대1 라이브 멘토링 카탈로그 (PRD §5 S1).
 *
 * 프로그램 목록의 `catalog=mentoring` 탭 본문으로 렌더된다.
 * 좌측 멘토링 전용 필터 + 그리드 + 정렬. 12개씩 무한 스크롤로 이어 붙인다.
 */
const LiveMentoringListPage = () => {
  const [categories, setCategories] = useState<LiveMentoringCategory[]>([]);
  const [sort, setSort] = useState<LiveMentorSort>('LATEST');
  const [selectedKeywords, setSelectedKeywords] = useState<string[]>([]);

  const { data: categoryGroups } = useFilterProgramCategoryGroupsQuery();
  const keywords = resolveMentoringKeywords(categoryGroups ?? []);
  const programCategoryIds = keywords
    .filter((keyword) => selectedKeywords.includes(keyword.label))
    .flatMap((keyword) => keyword.categoryIds);

  // 서버가 `one-indexed-parameters: true` 라 page 는 1부터 이어 받는다
  const {
    data,
    isLoading,
    isError,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useLiveMentorInfiniteListQuery({ categories, sort, programCategoryIds });
  const openings = data?.pages.flatMap((page) => page.openingList) ?? [];

  const handleToggleCategory = (category: LiveMentoringCategory) => {
    setCategories((prev) =>
      prev.includes(category)
        ? prev.filter((c) => c !== category)
        : [...prev, category],
    );
  };

  const handleToggleKeyword = (label: string) => {
    setSelectedKeywords((prev) =>
      prev.includes(label) ? prev.filter((l) => l !== label) : [...prev, label],
    );
  };

  const handleSortChange = (next: LiveMentorSort) => {
    setSort(next);
  };

  return (
    <div className="flex flex-col gap-8 md:gap-10">
      <section className="flex flex-col items-center">
        <h2 className="text-center text-small20 font-bold text-neutral-0 md:text-medium24">
          어떤 멘토의 도움이 필요하세요?
        </h2>
        <p className="mt-2 hidden break-keep text-center text-xsmall14 text-neutral-30 md:block">
          상황을 알려주시면 맞는 멘토링과 추천 이유를 함께 보여드려요.
        </p>
        <AiChat
          placement="mentoring_catalog"
          placeholder="현직자에게 이력서 피드백을 받고 싶어요"
          submitLabel="추천받기"
          suggestions={AI_SUGGESTIONS}
        />
      </section>

      <div className="flex flex-col gap-8 lg:flex-row lg:gap-16">
        <LiveMentoringFilterSideBar
          selected={categories}
          onToggle={handleToggleCategory}
          keywords={keywords}
          selectedKeywords={selectedKeywords}
          onToggleKeyword={handleToggleKeyword}
        />

        <main className="flex min-w-0 flex-1 flex-col gap-5 md:gap-6">
          <MentoringCurationSection />
          <div className="flex items-center justify-end">
            <SortSelect value={sort} onChange={handleSortChange} />
          </div>

          {isError ? (
            <p className="py-20 text-center text-neutral-40">
              멘토 목록을 불러오지 못했습니다.
            </p>
          ) : isLoading ? (
            <p className="py-20 text-center text-neutral-40">불러오는 중…</p>
          ) : openings.length > 0 ? (
            <>
              {/* 카드가 grid-rows-subgrid 로 행 높이를 공유하므로 래퍼 없이 직속 자식으로 둔다 */}
              <div className="grid grid-cols-2 gap-x-5 gap-y-8 md:grid-cols-4 md:gap-y-11">
                {openings.map((opening) => (
                  <MentorCard key={opening.openingId} opening={opening} />
                ))}
              </div>
              {hasNextPage && !isFetchingNextPage && (
                <LoadMoreSentinel
                  key={openings.length}
                  onVisible={() => fetchNextPage()}
                />
              )}
              {isFetchingNextPage && (
                <p className="py-6 text-center text-neutral-40">불러오는 중…</p>
              )}
            </>
          ) : (
            <p className="py-20 text-center text-neutral-40">
              해당 조건의 멘토가 없습니다.
            </p>
          )}
        </main>
      </div>
    </div>
  );
};

export default LiveMentoringListPage;
