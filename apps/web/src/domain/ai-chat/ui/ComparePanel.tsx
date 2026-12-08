import { CalendarDays, ChevronRight, Clock } from 'lucide-react';
import Link from 'next/link';

import { twMerge } from '@/lib/twMerge';

import { AI_CHAT_KIND_LABEL } from '../constants/aiChat';
import { AiChatItem, AiChatItemClickHandler } from '../types/aiChat';
import { formatPeriod, formatWon } from '../utils/format';
import ItemThumbnail from './ItemThumbnail';

/** 가장 싼 항목에 표시를 달기 위한 최저 판매가 */
function getLowestPrice(items: AiChatItem[]) {
  const prices = items
    .map((item) => item.price?.selling)
    .filter((p): p is number => p != null);
  return prices.length >= 2 ? Math.min(...prices) : null;
}

function getDiscountRate(price: AiChatItem['price']) {
  if (!price?.original) return null;
  return Math.round((1 - price.selling / price.original) * 100);
}

const InfoRow = ({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) => (
  <div className="flex items-start gap-1.5 text-xxsmall12">
    <span className="mt-px shrink-0 text-neutral-45">{icon}</span>
    <span className="w-7 shrink-0 text-neutral-45">{label}</span>
    <span className="font-medium text-neutral-20">{value}</span>
  </div>
);

const CompareCard = ({
  item,
  isLowest,
  isCarousel,
  onClick,
}: {
  item: AiChatItem;
  isLowest: boolean;
  /** 3개 이상이면 데스크톱도 가로 스와이프라 폭을 고정한다 */
  isCarousel: boolean;
  onClick: () => void;
}) => {
  const discountRate = getDiscountRate(item.price);

  return (
    <li
      className={twMerge(
        'flex w-[220px] shrink-0 snap-start flex-col overflow-hidden rounded-md border border-neutral-85 bg-white',
        !isCarousel && 'md:w-auto md:min-w-0',
        isLowest && 'border-primary-40',
      )}
    >
      <ItemThumbnail item={item} size="lg" className="aspect-[4/3] w-full" />
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center gap-1.5">
          <span className="text-xxsmall12 font-semibold text-primary">
            {AI_CHAT_KIND_LABEL[item.kind] ?? item.kind}
          </span>
          {isLowest && (
            <span className="rounded-full bg-primary-10 px-1.5 py-0.5 text-xxsmall10 font-semibold text-primary">
              최저가
            </span>
          )}
        </div>
        <h4 className="mt-1 line-clamp-2 min-h-10 text-xsmall14 font-semibold text-neutral-0">
          {item.title}
        </h4>

        <div className="mt-3">
          {item.price ? (
            <>
              {item.price.original && (
                <span className="text-xxsmall12 text-neutral-50 line-through">
                  {formatWon(item.price.original)}
                </span>
              )}
              <div className="flex items-baseline gap-1.5">
                {discountRate != null && discountRate > 0 && (
                  <span className="text-small18 font-bold text-system-error">
                    {discountRate}%
                  </span>
                )}
                <span className="text-small18 font-bold text-neutral-0">
                  {formatWon(item.price.selling)}
                </span>
              </div>
              {item.price.note && (
                <p className="mt-0.5 text-xxsmall12 text-neutral-45">
                  {item.price.note}
                </p>
              )}
            </>
          ) : (
            <span className="text-xsmall14 text-neutral-45">
              가격은 상세에서 확인해 주세요
            </span>
          )}
        </div>

        <div className="mt-3 flex flex-col gap-1.5 border-t border-neutral-85 pt-3">
          <InfoRow
            icon={<CalendarDays size={13} />}
            label="모집"
            value={formatPeriod(item.recruit) ?? '상시'}
          />
          <InfoRow
            icon={<Clock size={13} />}
            label="진행"
            value={
              formatPeriod(item.schedule) ??
              (item.kind === 'LIVE_MENTORING'
                ? '멘토와 일정 선택'
                : item.kind === 'MEMBERSHIP'
                  ? '결제일부터 이용'
                  : '구매 후 바로')
            }
          />
        </div>

        {item.description && (
          <p className="mt-3 line-clamp-3 text-xxsmall12 text-neutral-35">
            {item.description}
          </p>
        )}

        <div className="mt-auto pt-4">
          <Link
            href={item.href}
            className="ai_chat_compare_cta flex items-center justify-center gap-0.5 rounded-sm bg-primary px-3 py-2.5 text-xsmall14 font-semibold text-white hover:bg-primary-hover"
            onClick={onClick}
            data-url={item.href}
            data-text={item.title}
          >
            바로가기
            <ChevronRight size={16} />
          </Link>
        </div>
      </div>
    </li>
  );
};

const ComparePanel = ({
  items,
  onItemClick,
}: {
  items: AiChatItem[];
  onItemClick: AiChatItemClickHandler;
}) => {
  const lowest = getLowestPrice(items);
  const isCarousel = items.length >= 3;

  return (
    <div className="flex min-h-0 flex-col md:h-full">
      <div className="flex items-end justify-between gap-2">
        <h3 className="text-xsmall16 font-bold text-neutral-0 md:text-small18">
          한눈에 비교하기
        </h3>
        {isCarousel && (
          <span className="flex items-center gap-0.5 text-xxsmall12 text-neutral-45">
            {items.length}개 · 옆으로 넘겨 보세요
            <ChevronRight size={14} />
          </span>
        )}
      </div>
      {/*
        모바일은 항상 가로 스와이프.
        데스크톱은 2개면 2열 그리드(행 높이는 내용만큼, 넘치면 세로 스크롤),
        3개 이상이면 2열에 다 담기지 않아 가로 스와이프로 한 줄에 둔다.
        행 높이를 내용만큼(auto-rows-max) 두지 않으면 카드가 패널 높이에 맞춰 눌려 아래가 잘린다.
      */}
      <ul
        className={twMerge(
          'mt-3 flex snap-x gap-3 overflow-x-auto pb-1 md:min-h-0 md:flex-1',
          isCarousel
            ? 'md:overflow-y-hidden md:pb-2'
            : 'md:grid md:auto-rows-max md:grid-cols-2 md:overflow-y-auto md:overflow-x-visible',
        )}
      >
        {items.map((item, index) => (
          <CompareCard
            key={item.key}
            item={item}
            isLowest={lowest != null && item.price?.selling === lowest}
            isCarousel={isCarousel}
            onClick={() => onItemClick(item, index)}
          />
        ))}
      </ul>
    </div>
  );
};

export default ComparePanel;
