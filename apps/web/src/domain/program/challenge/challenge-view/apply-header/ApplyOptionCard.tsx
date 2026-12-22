'use client';

import dayjs from '@/lib/dayjs';
import { twMerge } from '@/lib/twMerge';
import Link from 'next/link';
import { ReactNode, useEffect, useRef } from 'react';
import { useChallengeApplySheetStore } from '../../store/useChallengeApplySheetStore';

const optionClassName = (
  selected: boolean,
  disabled: boolean,
  className?: string,
) =>
  twMerge(
    'flex flex-1 flex-col items-start rounded-sm border bg-white px-4 py-3 text-left transition-colors',
    selected
      ? 'border-[color:var(--apply-accent,#4D55F5)] text-neutral-0'
      : 'border-transparent text-neutral-30 hover:border-neutral-70',
    disabled &&
      'cursor-not-allowed border-neutral-85 bg-neutral-95 text-neutral-60 ring-0 hover:border-neutral-85',
    className,
  );

const OptionButton = ({
  selected,
  onClick,
  disabled = false,
  className,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  disabled?: boolean;
  className?: string;
  children: ReactNode;
}) => (
  <button
    type="button"
    aria-pressed={selected}
    disabled={disabled}
    onClick={onClick}
    className={optionClassName(selected, disabled, className)}
  >
    {children}
  </button>
);

/**
 * 다른 페이지(버전·기수)로 가는 선택지. 링크로 두고 미리 받아 둬서 누를 때
 * 로딩 화면 없이 바로 바뀌게 하고, 스크롤 위치도 유지한다 (LC-3632).
 */
const OptionLink = ({
  selected,
  href,
  disabled = false,
  className,
  children,
}: {
  selected: boolean;
  href: string;
  disabled?: boolean;
  className?: string;
  children: ReactNode;
}) => {
  const keepScroll = useChallengeApplySheetStore(
    (state) => state.keepScrollOnNextPage,
  );
  if (selected || disabled) {
    return (
      <OptionButton
        selected={selected}
        disabled={disabled}
        onClick={() => {}}
        className={className}
      >
        {children}
      </OptionButton>
    );
  }
  return (
    <Link
      href={href}
      prefetch
      scroll={false}
      onClick={keepScroll}
      className={optionClassName(false, false, className)}
    >
      {children}
    </Link>
  );
};

const OptionGroup = ({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) => (
  <div className="flex flex-col gap-2">
    <p className="text-xsmall14 font-semibold text-neutral-30">{title}</p>
    {children}
  </div>
);

export type ApplyMode = 'LIVE' | 'TEMPLATE';

export interface StartDateOption {
  key: string;
  startDate: string;
  endDate: string;
  deadline: string | null;
  /** 버전 데이터가 없는 챌린지에서 제목 대괄호로 구분하는 태그 */
  tag: string | null;
  selected: boolean;
  href: string;
}

export interface TargetOption {
  key: string;
  label: string;
  selected: boolean;
  href: string;
  /** 있으면 페이지를 옮기지 않고 이 선택만 바꾼다 (가이드북 버전) */
  onSelect?: () => void;
}

/** 진행 방식 카드 위의 상품 유형 뱃지 */
const ModeBadge = ({ children }: { children: ReactNode }) => (
  <span className="mb-1.5 w-fit rounded-xxs bg-[var(--apply-tint,#F5F6FF)] px-1.5 py-0.5 text-xxsmall12 font-semibold text-[color:var(--apply-accent,#4D55F5)]">
    {children}
  </span>
);

/** 모집 마감까지 3일 이내면 마감 임박 */
const isClosingSoon = (deadline: string | null) => {
  if (!deadline) return false;
  const diff = dayjs(deadline).diff(dayjs(), 'day', true);
  return diff >= 0 && diff <= 3;
};

const formatDateWithDay = (date: string) =>
  dayjs(date).format('YYYY년 M월 D일 (dd)');

interface Props {
  /** 연결된 가이드북이 있을 때만 진행 방식을 고를 수 있다 */
  showModeSelect: boolean;
  mode: ApplyMode;
  onChangeMode: (mode: ApplyMode) => void;
  targetOptions: TargetOption[];
  startDateOptions: StartDateOption[];
}

function ApplyOptionCard({
  showModeSelect,
  mode,
  onChangeMode,
  targetOptions,
  startDateOptions,
}: Props) {
  // 템플릿(가이드북)은 기수·챌린지 버전과 무관해 시작일과 챌린지 버전을 고를 수 없게 한다.
  // 가이드북 버전(onSelect)은 가이드북 모드에서도 고를 수 있다
  const isTemplate = mode === 'TEMPLATE';

  // 선택된 시작일 카드가 처음부터 보이게 한다. 페이지가 세로로 움직이지 않도록 scrollIntoView 대신 가로 스크롤만 옮긴다.
  // 줄에 relative 를 줘 카드 offsetLeft 가 줄 기준이 된다
  const startDateRowRef = useRef<HTMLDivElement>(null);
  const selectedStartIndex = startDateOptions.findIndex(
    (option) => option.selected,
  );
  useEffect(() => {
    const row = startDateRowRef.current;
    const card = row?.children[selectedStartIndex] as HTMLElement | undefined;
    if (!row || !card) return;
    if (card.offsetLeft + card.offsetWidth > row.clientWidth) {
      row.scrollLeft = card.offsetLeft;
    }
  }, [selectedStartIndex]);

  return (
    <div className="flex h-full flex-col gap-5 rounded-md bg-[var(--apply-tint,#F5F6FF)] px-4 py-5 md:px-5">
      {showModeSelect && (
        <OptionGroup title="진행 방식">
          <div className="flex flex-col gap-2.5 md:flex-row md:gap-4">
            <OptionButton
              selected={mode === 'LIVE'}
              onClick={() => onChangeMode('LIVE')}
            >
              <ModeBadge>챌린지</ModeBadge>
              <span className="text-xsmall16 font-bold">
                매일 미션으로 완성하기
              </span>
              <span className="mt-1.5 text-xxsmall12 text-neutral-40">
                미션과 피드백으로 꾸준히
              </span>
            </OptionButton>
            <OptionButton
              selected={mode === 'TEMPLATE'}
              onClick={() => onChangeMode('TEMPLATE')}
            >
              <ModeBadge>가이드북</ModeBadge>
              <span className="text-xsmall16 font-bold">
                가이드 따라 완성하기
              </span>
              <span className="mt-1.5 text-xxsmall12 text-neutral-40">
                내 속도에 맞춰 혼자서
              </span>
            </OptionButton>
          </div>
        </OptionGroup>
      )}

      {targetOptions.length > 1 && (
        <OptionGroup title="현재 나의 상황">
          <div className="flex flex-col gap-2.5 md:flex-row md:gap-4">
            {targetOptions.map((option) =>
              option.onSelect ? (
                <OptionButton
                  key={option.key}
                  selected={option.selected}
                  onClick={option.onSelect}
                >
                  <span className="text-xsmall16 font-bold">
                    {option.label}
                  </span>
                </OptionButton>
              ) : (
                <OptionLink
                  key={option.key}
                  selected={option.selected}
                  href={option.href}
                  disabled={isTemplate}
                >
                  <span className="text-xsmall16 font-bold">
                    {option.label}
                  </span>
                </OptionLink>
              ),
            )}
          </div>
        </OptionGroup>
      )}

      {startDateOptions.length > 0 && (
        <OptionGroup title="챌린지 시작일">
          {/* 모집 중인 기수가 많아도 패널이 길어지지 않게 고정 너비 카드를 한 줄로 가로 스크롤한다 */}
          <div
            ref={startDateRowRef}
            className="relative flex snap-x snap-mandatory gap-2.5 overflow-x-auto lg:gap-3"
          >
            {startDateOptions.map((option) => (
              <OptionLink
                key={option.key}
                selected={option.selected}
                href={option.href}
                disabled={isTemplate}
                className="w-[220px] flex-none snap-start px-3.5"
              >
                <span className="flex w-full items-center justify-between gap-2">
                  <span className="text-xxsmall12 text-neutral-40">
                    {option.tag ? `시작일 · ${option.tag}` : '시작일'}
                  </span>
                  {isClosingSoon(option.deadline) && (
                    <span className="shrink-0 rounded-xxs bg-[#FFEFED] px-1.5 py-0.5 text-xxsmall10 font-medium text-system-error">
                      마감 임박
                    </span>
                  )}
                </span>
                <span className="mt-2.5 whitespace-nowrap text-xsmall16 font-bold">
                  {formatDateWithDay(option.startDate)}
                </span>
                <span className="mt-1 whitespace-nowrap text-xxsmall12 text-neutral-40">
                  {dayjs(option.endDate).format('YYYY년 M월 D일')} 종료
                </span>
              </OptionLink>
            ))}
          </div>
        </OptionGroup>
      )}
    </div>
  );
}

export default ApplyOptionCard;
