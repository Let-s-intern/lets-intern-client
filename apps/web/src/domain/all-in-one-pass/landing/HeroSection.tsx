'use client';

import { ArrowRight } from 'lucide-react';
import LandingCountdown from './LandingCountdown';
import type { LandingDescription } from './landingContent';

interface Props {
  passTitle: string;
  hero: LandingDescription['hero'];
  periodDays: number | null;
  deadline: string | null;
  ctaText: string;
  ctaDisabled: boolean;
  onStart: () => void;
  /** 없으면 「혜택 먼저 보기」를 숨긴다(혜택 섹션이 없는 자유 템플릿) */
  onScrollToBenefit?: () => void;
}

/** 시안 1 — 히어로. 좌: 카피+CTA / 우: 선착순 모집 카드(카운트다운). */
export default function HeroSection({
  passTitle,
  hero,
  periodDays,
  deadline,
  ctaText,
  ctaDisabled,
  onStart,
  onScrollToBenefit,
}: Props) {
  const badge = periodDays
    ? `구매 시점부터 ${periodDays}일 이용 가능`
    : '구매 즉시 이용 가능';

  // 어드민 미입력 시 패스명·기간으로 기본 카피 채움.
  const title = hero.title?.trim()
    ? hero.title
    : periodDays
      ? `${passTitle} ${periodDays}일 간의 혜택`
      : `${passTitle}로 누리는 취준 혜택`;
  const description = hero.description?.trim()
    ? hero.description
    : '자소서·포트폴리오부터 인적성·면접까지,\n취준에 필요한 모든 준비를 하나의 패스로 끝내세요.';

  return (
    <section className="bg-gradient-to-br from-white/30 to-[#3378E0]/30">
      <div className="mx-auto flex w-full max-w-[1000px] flex-col gap-8 px-5 py-14 md:flex-row md:items-center md:gap-12 md:px-0 md:py-20">
        <div className="md:gap-15 flex flex-1 flex-col gap-8 md:min-h-[445px] md:justify-between">
          <div className="flex flex-col gap-4 md:gap-8">
            <span className="mb-4 w-fit rounded-full bg-static-100 px-5 py-2 text-xxsmall12 font-semibold text-[#F36D32] md:mb-0 md:px-6 md:py-3 md:text-xsmall14">
              {badge}
            </span>
            <h1 className="whitespace-pre-line text-xlarge28 font-extrabold leading-[38px] text-neutral-0 md:text-[44px] md:leading-[62px]">
              {title}
            </h1>
            <p className="whitespace-pre-line text-xsmall14 text-neutral-35 md:text-small20">
              {description}
            </p>
          </div>
          <div className="flex flex-col items-center gap-3 md:flex-row md:gap-5">
            <button
              type="button"
              onClick={onStart}
              disabled={ctaDisabled}
              className="w-full rounded-sm bg-[#F36D32] px-4 py-3 text-xsmall16 font-semibold text-neutral-100 hover:bg-[#E15D28] disabled:cursor-not-allowed disabled:bg-[#F9B68F] disabled:hover:bg-[#F9B68F] md:w-[280px] md:px-6 md:py-5 md:text-small20"
            >
              {ctaText}
            </button>
            {onScrollToBenefit && (
              <button
                type="button"
                onClick={onScrollToBenefit}
                className="flex w-full items-center justify-center gap-1 px-4 py-3 text-center text-xsmall16 font-semibold text-[#4A76FF] md:w-[280px] md:px-9 md:py-5 md:text-small20"
              >
                혜택 먼저 보기
                <ArrowRight size={18} />
              </button>
            )}
          </div>
        </div>

        <div className="flex w-full shrink-0 flex-col gap-1.5 rounded-[28px] bg-white p-5 shadow-[0_8px_30px_rgba(0,0,0,0.06)] md:w-[360px] md:px-[30px] md:py-6">
          <p className="text-xsmall16 font-semibold text-[#F36D32]">
            🔥 선착순 100명 한정 모집
          </p>
          <p className="text-medium24 font-bold text-neutral-0 md:text-xlarge28">
            시즌 혜택 마감까지
          </p>
          <div className="mt-3">
            <LandingCountdown deadline={deadline} />
          </div>
          {hero.recruitFootnote && (
            <p className="mt-4 text-xsmall14 text-neutral-40">
              {hero.recruitFootnote}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
