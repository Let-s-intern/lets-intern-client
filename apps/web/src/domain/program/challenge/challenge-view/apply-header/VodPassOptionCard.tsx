'use client';

import { twMerge } from '@/lib/twMerge';
import { Check } from 'lucide-react';

export interface VodPassOption {
  title: string;
  checked: boolean;
  months: number;
  maxMonths: number;
  /** 추가 월 가격을 내려주지 않는 서버면 1개월만 판다 */
  canSelectMonths: boolean;
  additionalMonthPrice: number;
  /** 고른 개월 수 기준 총액 */
  price: number;
  /** 고른 개월 수 기준 총 이용일수 */
  durationDays: number;
  onCheck: (checked: boolean) => void;
  onChangeMonths: (months: number) => void;
}

const STEPPER_BUTTON_CLASS =
  'flex h-7 w-7 items-center justify-center rounded-xs border border-neutral-80 bg-white text-xsmall14 font-bold text-neutral-10 disabled:cursor-not-allowed disabled:text-neutral-60';

/**
 * 데스크톱 신청 영역의 VOD 이용권 추가 (선택). 플랜 카드와 같은 문법:
 * 연한 유형 색 면 안에 흰 카드, 고르면 유형 색 테두리
 */
function VodPassOptionCard({
  vodPass,
  compact = false,
}: {
  vodPass: VodPassOption;
  /** 따라오는 패널처럼 좁은 곳. 안내 문구를 한마디로 줄여 가격과 한 줄에 둔다 */
  compact?: boolean;
}) {
  const {
    title,
    checked,
    months,
    maxMonths,
    canSelectMonths,
    additionalMonthPrice,
    price,
    durationDays,
    onCheck,
    onChangeMonths,
  } = vodPass;

  return (
    <div
      className={twMerge(
        'flex flex-col gap-2 rounded-md bg-[var(--apply-tint,#F5F6FF)] px-4',
        compact ? 'py-4' : 'py-5',
      )}
    >
      <p className="text-xsmall16 font-bold text-neutral-0">
        VOD 이용권 추가 (선택)
      </p>
      <div
        className={twMerge(
          'overflow-hidden rounded-xs border bg-white',
          checked
            ? 'border-[color:var(--apply-accent,#4D55F5)]'
            : 'border-transparent hover:border-neutral-70',
        )}
      >
        <button
          type="button"
          role="checkbox"
          aria-checked={checked}
          onClick={() => onCheck(!checked)}
          className="challenge_vod_pass_option flex w-full items-start gap-3 px-3.5 py-3 text-left"
        >
          <span
            className={twMerge(
              'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-xxs border-2',
              checked
                ? 'border-[color:var(--apply-accent,#4D55F5)] bg-[var(--apply-accent,#4D55F5)]'
                : 'border-neutral-80',
            )}
          >
            {checked && <Check size={14} strokeWidth={3} color="white" />}
          </span>
          <span className="min-w-0 flex-1">
            {/* 폭이 모자라면 가격이 아랫줄 오른쪽으로 내려간다 */}
            <span className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
              <span
                className={twMerge(
                  'flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1',
                  compact && 'w-full',
                )}
              >
                <span className="break-keep text-xsmall14 font-semibold text-neutral-10">
                  {title}
                </span>
                <span className="shrink-0 rounded-full bg-neutral-95 px-2 py-0.5 text-xxsmall12 text-neutral-30">
                  {durationDays}일
                </span>
              </span>
              {compact && (
                <span className="text-xxsmall12 text-neutral-40">
                  결제 즉시 시작
                </span>
              )}
              <span className="ml-auto shrink-0 text-xsmall16 font-bold text-neutral-0">
                +{price.toLocaleString()}원
              </span>
            </span>
            {!compact && (
              <span className="mt-1 block break-keep text-xxsmall12 leading-5 text-neutral-40">
                결제 즉시 이용이 시작됩니다. 이용 중인 이용권이 있으면 종료 후
                이어서 시작됩니다
              </span>
            )}
          </span>
        </button>
        {checked && canSelectMonths && (
          <div
            className={twMerge(
              'flex items-center justify-between gap-3 border-t border-neutral-90 px-3.5 py-3',
              compact && 'flex-wrap gap-y-2',
            )}
          >
            <span className="min-w-0 text-xxsmall12 text-neutral-30">
              <span className="block text-xsmall14 font-medium text-neutral-10">
                이용 기간
              </span>
              {!compact && (
                <>
                  {additionalMonthPrice > 0 &&
                    `2개월부터 매월 +${additionalMonthPrice.toLocaleString()}원 · `}
                  최대 {maxMonths}개월
                </>
              )}
            </span>
            <span className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                aria-label="이용 개월 수 줄이기"
                className={STEPPER_BUTTON_CLASS}
                disabled={months <= 1}
                onClick={() => onChangeMonths(months - 1)}
              >
                -
              </button>
              <span
                className="min-w-[2.75rem] text-center text-xsmall14 font-semibold"
                aria-live="polite"
              >
                {months}개월
              </span>
              <button
                type="button"
                aria-label="이용 개월 수 늘리기"
                className={STEPPER_BUTTON_CLASS}
                disabled={months >= maxMonths}
                onClick={() => onChangeMonths(months + 1)}
              >
                +
              </button>
            </span>
            {/* 좁은 패널에서는 스테퍼 옆에 다 못 들어가 아래에 두 줄로 둔다 */}
            {compact && (
              <span className="w-full whitespace-nowrap text-xxsmall12 text-neutral-30">
                {additionalMonthPrice > 0 && (
                  <span className="block">
                    2개월부터 매월 +{additionalMonthPrice.toLocaleString()}원
                  </span>
                )}
                <span className="block">최대 {maxMonths}개월</span>
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default VodPassOptionCard;
