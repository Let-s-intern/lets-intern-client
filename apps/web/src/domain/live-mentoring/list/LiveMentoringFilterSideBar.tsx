import type { LiveMentoringCategory } from '@/api/live-mentoring/liveMentoringSchema';
import { CATEGORY_LABELS, CATEGORY_FILTER_ORDER } from '../constants';
import type { MentoringKeyword } from './mentoringKeywords';

interface LiveMentoringFilterSideBarProps {
  selected: LiveMentoringCategory[];
  onToggle: (category: LiveMentoringCategory) => void;
  /** 노출할 키워드. 비어 있으면 키워드 묶음을 그리지 않는다 */
  keywords: MentoringKeyword[];
  selectedKeywords: string[];
  onToggleKeyword: (label: string) => void;
}

interface CheckItemProps {
  label: string;
  checked: boolean;
  onClick: () => void;
}

const CheckItem = ({ label, checked, onClick }: CheckItemProps) => (
  <div
    onClick={onClick}
    className="flex cursor-pointer items-center gap-1 md:gap-3"
  >
    <img
      className="w-6 shrink-0"
      src={`/icons/${checked ? 'checkbox-fill.svg' : 'checkbox-fill-none.svg'}`}
      alt="체크박스"
    />
    <span className="whitespace-nowrap text-xsmall16 text-neutral-35">
      {label}
    </span>
  </div>
);

/**
 * 1대1 라이브 멘토링 전용 필터 사이드바.
 *
 * 프로그램 쪽 `FilterSideBar` 는 관심 직무·커리어 단계·프로그램 유형을 다루는데,
 * 멘토링에는 멘토링 유형(멘토가 고르는 카테고리)과 키워드(어드민이 붙이는 노출 분류)
 * 두 축만 노출한다. (직무·커리어 단계는 `live_mentoring_opening` 에 컬럼 자체가 없다.)
 *
 * 데스크탑은 좌측 열, 모바일은 목록 위 가로 배치로 같은 마크업을 재사용한다.
 */
const LiveMentoringFilterSideBar = ({
  selected,
  onToggle,
  keywords,
  selectedKeywords,
  onToggleKeyword,
}: LiveMentoringFilterSideBarProps) => (
  <aside className="flex w-full shrink-0 flex-col gap-6 lg:w-auto lg:min-w-[161px] lg:gap-10">
    <div>
      <h2 className="text-1-semibold mb-3 text-neutral-0 lg:mb-5">
        멘토링 유형
      </h2>
      <div className="flex flex-wrap gap-x-4 gap-y-3 lg:flex-col">
        {CATEGORY_FILTER_ORDER.map((category) => (
          <CheckItem
            key={category}
            label={CATEGORY_LABELS[category]}
            checked={selected.includes(category)}
            onClick={() => onToggle(category)}
          />
        ))}
      </div>
    </div>

    {keywords.length > 0 && (
      <div>
        <h2 className="text-1-semibold mb-3 text-neutral-0 lg:mb-5">키워드</h2>
        <div className="flex flex-wrap gap-x-4 gap-y-3 lg:flex-col">
          {keywords.map(({ label }) => (
            <CheckItem
              key={label}
              label={label}
              checked={selectedKeywords.includes(label)}
              onClick={() => onToggleKeyword(label)}
            />
          ))}
        </div>
      </div>
    )}
  </aside>
);

export default LiveMentoringFilterSideBar;
